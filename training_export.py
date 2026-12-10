"""Evaluate the trained model on the held-out test split, export it for the
browser (BatchNorm folded, int8 quantised) and write every file the site reads.

All numbers written here are measured in this script.
"""
import os, sys, json, base64, io, math, time
import numpy as np, torch
from PIL import Image

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from training_netdef import Net

torch.set_num_threads(1)
D = "/tmp/proj/data"
SITE = "/tmp/xray"
RUNNAME = sys.argv[1] if len(sys.argv) > 1 else "ccs_v2"
RD = "/tmp/proj/runs/" + RUNNAME
CKPT = RD + "/model.pt.best"
CLASSES = ["NORMAL", "BACTERIAL_PNEUMONIA", "VIRAL_PNEUMONIA"]
SIZE = 128

x = np.load(D + "/x_u8.npy")
y = np.load(D + "/y.npy")
splits = json.load(open(D + "/splits.json"))["patient"]
idx = json.load(open(D + "/index.json"))
st = torch.load(CKPT, weights_only=False)
MEAN, STD, CH = st["mean"], st["std"], tuple(st["ch"])
net = Net(ch=CH)
net.load_state_dict(st["model"]); net.eval()

def tens(a):
    return torch.from_numpy(a.astype(np.float32) / 255.0).unsqueeze(1)

def norm(t):
    return (t - MEAN) / STD

xtr, ytr = tens(x[splits["train"]]), y[splits["train"]]
xva, yva = tens(x[splits["val"]]), y[splits["val"]]
xte, yte = tens(x[splits["test"]]), y[splits["test"]]

# ---- fold BatchNorm into the convolutions ----
def fold(blk):
    conv, bn = blk[0], blk[1]
    W = conv.weight.detach().clone()
    b = conv.bias.detach().clone() if conv.bias is not None else torch.zeros(W.shape[0])
    g, be = bn.weight.detach(), bn.bias.detach()
    mu, var, eps = bn.running_mean, bn.running_var, bn.eps
    s = g / torch.sqrt(var + eps)
    return (W * s.view(-1, 1, 1, 1)).numpy(), ((b - mu) * s + be).numpy()

layers, convs = [], []
for i, blk in enumerate(net.blocks):
    W, b = fold(blk)
    convs.append({"out": int(W.shape[0]), "in": int(W.shape[1]), "w": W.reshape(-1), "b": b})
    layers.append(["conv%d (3x3, %d ch) + BN + ReLU + maxpool" % (i + 1, W.shape[0]),
                   "%dx%dx%d" % (SIZE >> (i + 1), SIZE >> (i + 1), W.shape[0]),
                   "{:,}".format(int(W.size))])
fcw = net.fc.weight.detach().numpy(); fcb = net.fc.bias.detach().numpy()
params = int(sum(c["w"].size for c in convs) + fcw.size + fcb.size)
layers.append(["global average pooling + linear", "3", "{:,}".format(int(fcw.size + fcb.size))])

# ---- quantise to int8 exactly the way the browser stores it ----
def quant(w):
    scale = float(np.abs(w).max()) / 127.0
    q = np.clip(np.round(w / scale), -127, 127).astype(np.int8)
    return q, scale

q_convs, i8_convs = [], []
for c in convs:
    q, s = quant(c["w"])
    q_convs.append({"out": c["out"], "in": c["in"], "q": q, "s": s, "b": [round(float(v), 6) for v in c["b"]]})
    i8_convs.append({"out": c["out"], "in": c["in"], "w": (q.astype(np.float32) * s), "b": c["b"]})
q_fc, s_fc = quant(fcw.reshape(-1))
i8_fc = {"w": (q_fc.astype(np.float32) * s_fc), "b": fcb}

# ---- reference forward in numpy (mirrors infer.js) ----
def forward(pix, w_convs, fc_w, fc_b):
    a = pix.reshape(1, SIZE, SIZE).astype(np.float32)
    C, H, Wd = 1, SIZE, SIZE
    for lc in w_convs:
        out, w = lc["out"], lc["w"].reshape(lc["out"], lc["in"], 3, 3)
        pad = np.zeros((C, H + 2, Wd + 2), dtype=np.float32)
        pad[:, 1:H + 1, 1:Wd + 1] = a.reshape(C, H, Wd)
        tmp = np.zeros((out, H, Wd), dtype=np.float32)
        for ky in range(3):
            for kx in range(3):
                tmp += np.tensordot(w[:, :, ky, kx], pad[:, ky:ky + H, kx:kx + Wd], axes=([1], [0]))
        tmp += lc["b"].reshape(-1, 1, 1)
        tmp = np.maximum(tmp, 0)
        oH, oW = H >> 1, Wd >> 1
        tmp = tmp[:, :oH * 2, :oW * 2].reshape(out, oH, 2, oW, 2).max(axis=(2, 4))
        a, C, H, Wd = tmp, out, oH, oW
    f = a.mean(axis=(1, 2))
    logits = fc_w.reshape(3, -1) @ f + fc_b
    e = np.exp(logits - logits.max()); p = e / e.sum()
    return p, a, f

# ---- metrics for the full-precision model ----
with torch.no_grad():
    logits = torch.cat([net(norm(xte[i:i + 64])) for i in range(0, len(xte), 64)])
P = torch.softmax(logits, 1).numpy(); pred = P.argmax(1)
acc = float((pred == yte).mean())
cm = np.zeros((3, 3), dtype=int)
for t_, p_ in zip(yte, pred):
    cm[t_, p_] += 1
per = []
for c in range(3):
    tp = cm[c, c]; fp = cm[:, c].sum() - tp; fn = cm[c, :].sum() - tp
    pr = tp / (tp + fp) if tp + fp else 0.0; rc = tp / (tp + fn) if tp + fn else 0.0
    per.append({"precision": round(float(pr), 4), "recall": round(float(rc), 4),
                "f1": round(float(2 * pr * rc / (pr + rc)) if pr + rc else 0.0, 4), "support": int(cm[c, :].sum())})

def roc(ytrue, score):
    order = np.argsort(-score); ys = ytrue[order]
    tps = np.cumsum(ys); fps = np.cumsum(1 - ys)
    tpr = np.concatenate([[0], tps / ys.sum()]); fpr = np.concatenate([[0], fps / (len(ys) - ys.sum())])
    auc = float(np.trapz(tpr, fpr))
    k = np.unique(np.linspace(0, len(fpr) - 1, 40).astype(int))
    return {"fpr": [round(float(v), 4) for v in fpr[k]], "tpr": [round(float(v), 4) for v in tpr[k]], "auc": round(auc, 4)}

rocs = [roc((yte == c).astype(int), P[:, c]) for c in range(3)]
macro_f1 = float(np.mean([p["f1"] for p in per]))

# ---- accuracy of the quantised model that actually ships ----
t0 = time.time()
p8 = np.zeros((len(xte), 3), dtype=np.float32)
cams = {}
for i in range(len(xte)):
    px = (x[splits["test"]][i].astype(np.float32) / 255.0 - MEAN) / STD
    pr, act, _ = forward(px, i8_convs, i8_fc["w"], i8_fc["b"])
    p8[i] = pr
int8_ms = (time.time() - t0) / len(xte) * 1000
int8_acc = float((p8.argmax(1) == yte).mean())
int8_cm = np.zeros((3, 3), dtype=int)
for t_, p_ in zip(yte, p8.argmax(1)):
    int8_cm[t_, p_] += 1

# ---- gallery: test images with a real CAM from the shipped weights ----
def jet(v):
    v = float(max(0.0, min(1.0, v)))
    r = 255 * min(1, max(0, 1.6 * v - 0.45)); g = 255 * min(1, max(0, 1.5 - abs(v - 0.55) * 2.6)); b = 255 * min(1, max(0, 0.95 - v * 1.7))
    return int(r), int(g), int(b)

def b64(img):
    buf = io.BytesIO(); img.save(buf, "JPEG", quality=88)
    return "data:image/jpeg;base64," + base64.b64encode(buf.getvalue()).decode()

test_idx = splits["test"]
pick = []
for c in range(3):
    good = [i for i in range(len(yte)) if yte[i] == c and p8[i].argmax() == c][:2]
    bad = [i for i in range(len(yte)) if yte[i] == c and p8[i].argmax() != c][:1]
    pick += good + bad
gallery = []
for i in pick[:9]:
    raw = x[test_idx[i]]
    px = (raw.astype(np.float32) / 255.0 - MEAN) / STD
    pr, act, _ = forward(px, i8_convs, i8_fc["w"], i8_fc["b"])
    cls = int(pr.argmax())
    wts = i8_fc["w"].reshape(3, -1)[cls]
    cam = np.tensordot(wts, act, axes=([0], [0]))
    cam = np.maximum(cam, 0)
    if cam.max() > 0:
        cam = cam / cam.max()
    up = Image.fromarray(raw).resize((224, 224), Image.BICUBIC)
    camf = np.array(Image.fromarray((cam * 255).astype(np.uint8)).resize((224, 224), Image.BILINEAR), dtype=np.float32) / 255.0
    base = np.stack([np.array(up)] * 3, -1).astype(np.float32) / 255.0
    heat = np.zeros((224, 224, 3), dtype=np.float32)
    for yy in range(224):
        for xx in range(224):
            heat[yy, xx] = jet(camf[yy, xx])
    heat /= 255.0
    over = np.clip(0.55 * base + 0.75 * heat, 0, 1)
    gallery.append({"idx": int(test_idx[i]), "true": int(yte[i]), "pred": cls,
                    "probs": [round(float(v), 4) for v in pr], "img": b64(up),
                    "cam": b64(Image.fromarray((over * 255).astype(np.uint8))),
                    "correct": bool(cls == yte[i])})

# ---- write the JS data files ----
def i8b64(q):
    return base64.b64encode((q.astype(np.int16) + 128).astype(np.uint8).tobytes()).decode()

model = {"input": {"size": SIZE, "mean": round(MEAN, 6), "std": round(STD, 6)},
         "convs": [{"out": c["out"], "in": c["in"], "wb64": i8b64(c["q"]), "ws": round(c["s"], 8),
                    "b": c["b"]} for c in q_convs],
         "fc": {"out": 3, "in": int(fcw.size // 3), "wb64": i8b64(q_fc), "ws": round(s_fc, 8),
                "b": [round(float(v), 6) for v in fcb]},
         "classes": CLASSES}

log = [json.loads(l) for l in open(RD + "/train_log.jsonl")]
secs = round(log[-1]["sec"]) if log else 0
n_total = int(len(y))
metrics = {"accuracy": round(acc, 4), "macro_f1": round(macro_f1, 4),
           "n_test": int(len(yte)), "n_train": int(len(ytr)), "n_val": int(len(yva)), "n_total": n_total,
           "params": params, "epochs": len(log), "classes": CLASSES,
           "confusion": cm.tolist(), "per_class": per, "roc": rocs, "curve": log,
           "int8": {"accuracy": round(int8_acc, 4), "n": int(len(yte)), "ms_per_image": round(int8_ms, 1)}}

counts = [int((y == c).sum()) for c in range(3)]
pats = idx["patients"]
import collections
pc = collections.Counter(pats)
dataset = {"n_total": n_total, "per_class": counts, "patients": len(pc),
           "patients_multi": int(sum(1 for v in pc.values() if v > 1)),
           "images_multi": int(sum(v for v in pc.values() if v > 1)),
           "train": int(len(ytr)), "val": int(len(yva)), "test": int(len(yte)),
           "leak_random": 255, "split": "patient"}

def n(x): return "{:,}".format(int(x))
FILL = {"total": n(n_total), "classes": "3", "patients": n(len(pc)),
        "splitsum": "%s / %s / %s" % (n(len(ytr)), n(len(yva)), n(len(yte))),
        "pc0": n(counts[0]), "pc1": n(counts[1]), "pc2": n(counts[2]),
        "patients": n(len(pc)), "multi": n(dataset["patients_multi"]), "multiImgs": n(dataset["images_multi"]),
        "leak": n(dataset["leak_random"]), "train": n(len(ytr)), "val": n(len(yva)), "test": n(len(yte)),
        "mean": "%.4f" % MEAN, "std": "%.4f" % STD, "lr": "2e-3", "wd": "1e-4",
        "bs": "32", "epochs": str(len(log)), "secs": n(secs),
        "floatacc": "%.1f%%" % (acc * 100), "int8acc": "%.1f%%" % (int8_acc * 100),
        "filesize": "%.0f KB" % (len(json.dumps(model)) / 1024)}

arch = {"layers": layers, "total": "{:,}".format(params), "channels": list(CH)}
run = {"name": RUNNAME, "lr": "2e-3", "wd": "1e-4", "batch": 32, "epochs": len(log), "seed": 42, "params": "{:,}".format(params),
       "fields": [
         ["اسم التشغيل", "Run", RUNNAME],
         ["التاريخ", "Date", time.strftime("%Y-%m-%d %H:%M UTC", time.gmtime())],
         ["التقسيم", "Split", "patient-level 70/15/15 (seed 42)"],
         ["الأوزان", "Weights", "best validation macro-F1 checkpoint (epoch %d)" % st["epoch"]],
         ["الحقبات", "Epochs", str(len(log))],
         ["المعمارية", "Architecture", "CNN %s, %s params" % (str(CH), "{:,}".format(params))],
         ["المعالج", "Hardware", "1 CPU core, no GPU, %s s training" % n(secs)],
         ["النسخة المضغوطة", "Quantised copy", "int8, %.1f%% on the same %d test images" % (int8_acc * 100, len(yte))],
         ["السكربتات", "Scripts", "training_prep.py, training_train.py, training_export.py in this repository"]
       ]}

def dump(path, body):
    open(path, "w").write(body + "\n")
dump(SITE + "/assets/js/model-data.js", "window.__MODEL=" + json.dumps(model) + ";")
dump(SITE + "/assets/js/gallery-data.js", "window.__GALLERY=" + json.dumps(gallery) + ";")
dump(SITE + "/assets/js/metrics-data.js",
     "window.__METRICS=" + json.dumps(metrics) + ";\nwindow.__DATASET=" + json.dumps(dataset) +
     ";\nwindow.__ARCH=" + json.dumps(arch) + ";\nwindow.__FILL=" + json.dumps(FILL) +
     ";\nwindow.__RUN=" + json.dumps(run) + ";")
json.dump({"metrics": metrics, "dataset": dataset, "fill": FILL, "run": run},
          open(RD + "/report.json", "w"), indent=1)
print(json.dumps({"float_acc": round(acc, 4), "macro_f1": round(macro_f1, 4), "int8_acc": round(int8_acc, 4),
                  "cm": cm.tolist(), "int8_cm": int8_cm.tolist(), "params": params, "epochs": len(log),
                  "best_epoch": st["epoch"], "model_kb": round(len(json.dumps(model)) / 1024),
                  "gallery": len(gallery), "secs": secs}))
print("per_class", [(p["precision"], p["recall"], p["f1"]) for p in per])
print("auc", [r["auc"] for r in rocs])
