import os, sys, json, time, math
import numpy as np, torch, torch.nn as nn, torch.nn.functional as F
torch.set_num_threads(1)
D="/tmp/proj/data"; CKPT="/tmp/proj/model.pt"; LOG="/tmp/proj/train_log.jsonl"
BUDGET=float(sys.argv[1]) if len(sys.argv)>1 else 100
EPOCHS=int(sys.argv[2]) if len(sys.argv)>2 else 14
SIZE=128

def load(name):
    x=np.load(f"{D}/{name}_x.npy").astype(np.float32)/255.0
    y=np.load(f"{D}/{name}_y.npy")
    return torch.from_numpy(x).unsqueeze(1), torch.from_numpy(y)

class Net(nn.Module):
    def __init__(s, ch=(16,32,64,96)):
        super().__init__()
        def blk(i,o): return nn.Sequential(nn.Conv2d(i,o,3,padding=1,bias=False), nn.BatchNorm2d(o), nn.ReLU(inplace=True), nn.MaxPool2d(2))
        s.b1=blk(1,ch[0]); s.b2=blk(ch[0],ch[1]); s.b3=blk(ch[1],ch[2]); s.b4=blk(ch[2],ch[3])
        s.drop=nn.Dropout(0.2); s.fc=nn.Linear(ch[3],3)
    def forward(s,x):
        x=s.b4(s.b3(s.b2(s.b1(x))))
        x=x.mean(dim=(2,3))
        return s.fc(s.drop(x))

def augment(xb):
    b=xb.shape[0]; dev=xb.device
    flip=torch.rand(b,1,1,1)<0.5
    xb=torch.where(flip, torch.flip(xb,[3]), xb)
    # random shift via pad+crop
    mx=8
    dx=int(torch.randint(-mx,mx+1,(1,)).item()); dy=int(torch.randint(-mx,mx+1,(1,)).item())
    xb=torch.roll(xb,(dy,dx),(2,3))
    # brightness / contrast
    gain=0.85+0.3*torch.rand(b,1,1,1); bias=-0.1+0.2*torch.rand(b,1,1,1)
    xb=xb*gain+bias
    # random erasing (one box per sample, p=0.25)
    p=torch.rand(b)
    for i in range(b):
        if p[i]<0.25:
            h=int(torch.randint(12,32,(1,)).item()); w=int(torch.randint(12,32,(1,)).item())
            y0=int(torch.randint(0,SIZE-h,(1,)).item()); x0=int(torch.randint(0,SIZE-w,(1,)).item())
            xb[i,0,y0:y0+h,x0:x0+w]=float(torch.rand(1))*0.6
    return xb.clamp(0,1)

def norm(x): return (x-0.485)/0.229

xtr,ytr=load("train"); xva,yva=load("val")
net=Net(); opt=torch.optim.Adam(net.parameters(), lr=1.5e-3, weight_decay=1e-4)
start_ep=0; hist=[]
if os.path.exists(CKPT):
    st=torch.load(CKPT, weights_only=False)
    net.load_state_dict(st["model"]); opt.load_state_dict(st["opt"]); start_ep=st["epoch"]; hist=st.get("hist",[])
    print("resumed from epoch", start_ep, flush=True)

crit=nn.CrossEntropyLoss()
t0=time.time(); bs=32
@torch.no_grad()
def evaluate():
    net.eval(); correct=0; tot=0; loss=0.0
    for i in range(0,len(xva),64):
        xb=norm(xva[i:i+64]); yb=yva[i:i+64]
        out=net(xb); loss+=crit(out,yb).item()*len(yb)
        correct+=(out.argmax(1)==yb).sum().item(); tot+=len(yb)
    net.train(); return correct/tot, loss/tot
for ep in range(start_ep, EPOCHS):
    lr=2e-4+0.5*(1.5e-3-2e-4)*(1+math.cos(math.pi*ep/EPOCHS))
    for g in opt.param_groups: g["lr"]=lr
    perm=torch.randperm(len(xtr)); run=0.0; n=0
    for i in range(0,len(perm),bs):
        if time.time()-t0>BUDGET:
            torch.save({"model":net.state_dict(),"opt":opt.state_dict(),"epoch":ep,"hist":hist}, CKPT)
            print(f"time budget hit mid-epoch {ep}, saved", flush=True); sys.exit(0)
        idx=perm[i:i+bs]
        xb=norm(augment(xtr[idx])); yb=ytr[idx]
        out=net(xb); l=crit(out,yb)
        opt.zero_grad(); l.backward(); opt.step()
        run+=l.item()*len(yb); n+=len(yb)
    lr=2e-4+0.5*(1.5e-3-2e-4)*(1+math.cos(math.pi*(ep+1)/EPOCHS))
    for g in opt.param_groups: g["lr"]=lr
    va,vl=evaluate()
    rec={"epoch":ep+1,"train_loss":round(run/n,4),"val_loss":round(vl,4),"val_acc":round(va,4),"lr":round(opt.param_groups[0]["lr"],6),"sec":round(time.time()-t0,1)}
    hist.append(rec); open(LOG,"a").write(json.dumps(rec)+"\n")
    print(json.dumps(rec), flush=True)
    torch.save({"model":net.state_dict(),"opt":opt.state_dict(),"epoch":ep+1,"hist":hist}, CKPT)
print("training complete", flush=True)
