"""Train the chest X-ray classifier. Resumable: run it again and it continues
from the checkpoint, so a long run can be split over several short invocations.

  python3 train.py <run-name> <split:random|patient> <epochs> <budget-seconds>
"""
import os, sys, json, time, math
import numpy as np, torch, torch.nn as nn, torch.nn.functional as F

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from training_netdef import Net

torch.set_num_threads(1)
D = "/tmp/proj/data"
RUN = sys.argv[1] if len(sys.argv) > 1 else "run"
SPLIT = sys.argv[2] if len(sys.argv) > 2 else "patient"
EPOCHS = int(sys.argv[3]) if len(sys.argv) > 3 else 24
BUDGET = float(sys.argv[4]) if len(sys.argv) > 4 else 95
CH = tuple(int(v) for v in os.environ.get("CH", "24,48,96,128,160").split(","))
BS = int(os.environ.get("BS", "32"))
LR = float(os.environ.get("LR", "2e-3"))
SEED = int(os.environ.get("SEED", "42"))
RD = "/tmp/proj/runs/" + RUN
os.makedirs(RD, exist_ok=True)
CKPT = RD + "/model.pt"
LOG = RD + "/train_log.jsonl"

x = np.load(D + "/x_u8.npy").astype(np.float32) / 255.0
y = np.load(D + "/y.npy")
splits = json.load(open(D + "/splits.json"))[SPLIT]

def take(part):
    idx = splits[part]
    return torch.from_numpy(x[idx]).unsqueeze(1), torch.from_numpy(y[idx])

xtr, ytr = take("train"); xva, yva = take("val"); xte, yte = take("test")
MEAN = float(xtr.mean()); STD = float(xtr.std())

def norm(t):
    return (t - MEAN) / STD

def augment(xb):
    b = xb.shape[0]
    flip = torch.rand(b, 1, 1, 1) < 0.5
    xb = torch.where(flip, torch.flip(xb, [3]), xb)
    # random affine: rotation +-10deg, scale 0.92-1.08, translate +-6%
    ang = (torch.rand(b) * 2 - 1) * (10 * math.pi / 180)
    sc = 0.92 + torch.rand(b) * 0.16
    tx = (torch.rand(b) * 2 - 1) * 0.06
    ty = (torch.rand(b) * 2 - 1) * 0.06
    cos, sin = torch.cos(ang) / sc, torch.sin(ang) / sc
    theta = torch.stack([torch.stack([cos, -sin, tx], 1), torch.stack([sin, cos, ty], 1)], 1)
    grid = F.affine_grid(theta, xb.shape, align_corners=False)
    xb = F.grid_sample(xb, grid, padding_mode="zeros", align_corners=False)
    gain = 0.9 + 0.2 * torch.rand(b, 1, 1, 1)
    bias = -0.08 + 0.16 * torch.rand(b, 1, 1, 1)
    xb = xb * gain + bias
    p = torch.rand(b)
    for i in range(b):
        if p[i] < 0.25:
            h = int(torch.randint(10, 28, (1,)).item()); w = int(torch.randint(10, 28, (1,)).item())
            y0 = int(torch.randint(0, xb.shape[2] - h, (1,)).item()); x0 = int(torch.randint(0, xb.shape[3] - w, (1,)).item())
            xb[i, 0, y0:y0 + h, x0:x0 + w] = float(torch.rand(1)) * 0.6
    return xb.clamp(0, 1)

torch.manual_seed(SEED)
net = Net(ch=CH)
opt = torch.optim.AdamW(net.parameters(), lr=LR, weight_decay=1e-4)
crit = nn.CrossEntropyLoss(label_smoothing=0.05)
start_ep, best = 0, -1.0
hist = []
if os.path.exists(CKPT):
    st = torch.load(CKPT, weights_only=False)
    net.load_state_dict(st["model"]); opt.load_state_dict(st["opt"])
    start_ep = st["epoch"]; best = st.get("best", -1.0); hist = st.get("hist", [])
    print("resumed at epoch", start_ep, "best val macroF1", round(best, 4), flush=True)

@torch.no_grad()
def evaluate(xs, ys):
    net.eval()
    out = []
    for i in range(0, len(xs), 64):
        out.append(net(norm(xs[i:i + 64])))
    logits = torch.cat(out)
    pred = logits.argmax(1).numpy()
    yy = ys.numpy()
    f1s = []
    for c in range(3):
        tp = int(((pred == c) & (yy == c)).sum()); fp = int(((pred == c) & (yy != c)).sum()); fn = int(((pred != c) & (yy == c)).sum())
        pr = tp / (tp + fp) if tp + fp else 0.0; rc = tp / (tp + fn) if tp + fn else 0.0
        f1s.append(2 * pr * rc / (pr + rc) if pr + rc else 0.0)
    net.train()
    return float((pred == yy).mean()), float(np.mean(f1s))

def _save(obj, path):
    tmp = path + ".tmp"
    torch.save(obj, tmp)
    os.replace(tmp, path)

t0 = time.time()
for ep in range(start_ep, EPOCHS):
    lr = 2e-4 + 0.5 * (LR - 2e-4) * (1 + math.cos(math.pi * ep / EPOCHS))
    for g in opt.param_groups:
        g["lr"] = lr
    perm = torch.randperm(len(xtr))
    run_loss, nseen = 0.0, 0
    for i in range(0, len(perm), BS):
        if time.time() - t0 > BUDGET:
            _save({"model": net.state_dict(), "opt": opt.state_dict(), "epoch": ep,
                   "best": best, "hist": hist, "mean": MEAN, "std": STD, "ch": CH}, CKPT)
            print("budget hit inside epoch", ep + 1, "- saved", flush=True)
            sys.exit(0)
        idx = perm[i:i + BS]
        xb = norm(augment(xtr[idx])); yb = ytr[idx]
        out = net(xb); l = crit(out, yb)
        opt.zero_grad(); l.backward(); opt.step()
        run_loss += l.item() * len(yb); nseen += len(yb)
    va, vf1 = evaluate(xva, yva)
    rec = {"epoch": ep + 1, "train_loss": round(run_loss / nseen, 4), "val_acc": round(va, 4),
           "val_macro_f1": round(vf1, 4), "lr": round(lr, 6), "sec": round(time.time() - t0, 1)}
    hist.append(rec)
    open(LOG, "a").write(json.dumps(rec) + "\n")
    print(json.dumps(rec), flush=True)
    if vf1 > best:
        best = vf1
        _save({"model": net.state_dict(), "opt": opt.state_dict(), "epoch": ep + 1, "best": best,
               "hist": hist, "mean": MEAN, "std": STD, "ch": CH, "val_acc": va, "val_macro_f1": vf1}, CKPT + ".best")
    _save({"model": net.state_dict(), "opt": opt.state_dict(), "epoch": ep + 1, "best": best,
           "hist": hist, "mean": MEAN, "std": STD, "ch": CH}, CKPT)
print("training complete", flush=True)
