import os, json, base64, io, math
import numpy as np, torch, torch.nn as nn, torch.nn.functional as F
from PIL import Image
torch.set_num_threads(1)
D="/tmp/proj/data"; OUT="/tmp/proj/build"; os.makedirs(OUT, exist_ok=True)
CLASSES=["NORMAL","BACTERIAL_PNEUMONIA","VIRAL_PNEUMONIA"]; SIZE=128
exec(open('/tmp/proj/netdef.py').read())
st=torch.load('/tmp/proj/model.pt', weights_only=False)
net=Net(); net.load_state_dict(st["model"]); net.eval()
def load(name):
    x=np.load(f"{D}/{name}_x.npy").astype(np.float32)/255.0
    y=np.load(f"{D}/{name}_y.npy"); return torch.from_numpy(x).unsqueeze(1), torch.from_numpy(y)
xte,yte=load("test"); xva,yva=load("val"); xtr,ytr=load("train")
def norm(x): return (x-0.485)/0.229
@torch.no_grad()
def probs(x):
    return torch.cat([F.softmax(net(norm(x[i:i+64])),1) for i in range(0,len(x),64)])
P=probs(xte).numpy(); y=yte.numpy(); pred=P.argmax(1)
acc=float((pred==y).mean())
cm=np.zeros((3,3),dtype=int)
for t,p in zip(y,pred): cm[t,p]+=1
per=[]
for c in range(3):
    tp=cm[c,c]; fp=cm[:,c].sum()-tp; fn=cm[c,:].sum()-tp
    pr=tp/(tp+fp) if tp+fp else 0.0; rc=tp/(tp+fn) if tp+fn else 0.0
    f1=2*pr*rc/(pr+rc) if pr+rc else 0.0
    per.append({"precision":round(float(pr),4),"recall":round(float(rc),4),"f1":round(float(f1),4),"support":int(cm[c,:].sum())})
def roc(ytrue, score):
    order=np.argsort(-score); ys=ytrue[order]; ss=score[order]
    tps=np.cumsum(ys); fps=np.cumsum(1-ys); Pn=ys.sum(); Nn=len(ys)-Pn
    tpr=np.concatenate([[0],tps/Pn]); fpr=np.concatenate([[0],fps/Nn])
    auc=float(np.trapz(tpr,fpr))
    idx=np.unique(np.linspace(0,len(fpr)-1,40).astype(int))
    return {"fpr":[round(float(v),4) for v in fpr[idx]],"tpr":[round(float(v),4) for v in tpr[idx]],"auc":round(auc,4)}
rocs=[roc((y==c).astype(int), P[:,c]) for c in range(3)]
# ---- fold BN and export weights ----
def fold(block):
    conv, bn = block[0], block[1]
    W=conv.weight.detach().clone(); b=conv.bias.detach().clone() if conv.bias is not None else torch.zeros(W.shape[0])
    g=bn.weight.detach(); be=bn.bias.detach(); mu=bn.running_mean; var=bn.running_var; eps=bn.eps
    s=g/torch.sqrt(var+eps)
    W=W*s.view(-1,1,1,1); b=(b-mu)*s+be
    return W.numpy(), b.numpy()
convs=[]
for blk in [net.b1,net.b2,net.b3,net.b4]:
    W,b=fold(blk)
    convs.append({"out":int(W.shape[0]),"in":int(W.shape[1]),"w":[round(float(v),6) for v in W.reshape(-1)],"b":[round(float(v),6) for v in b]})
fcw=net.fc.weight.detach().numpy(); fcb=net.fc.bias.detach().numpy()
model={"input":{"size":SIZE,"mean":0.485,"std":0.229},"convs":convs,"poolAfter":[1,1,1,1],
       "fc":{"out":3,"in":int(fcw.shape[1]),"w":[round(float(v),6) for v in fcw.reshape(-1)],"b":[round(float(v),6) for v in fcb]},
       "classes":CLASSES}
json.dump(model, open(f"{OUT}/model.json","w"))
print("params", sum(int(c["out"])*int(c["in"])*9 for c in convs)+int(fcw.size)+int(fcb.size), "acc", round(acc,4))
# ---- grad-cam gallery ----
acts={}; grads={}
def fwd_hook(m,i,o): acts['v']=o
def bwd_hook(m,gi,go): grads['v']=go[0]
h1=net.b4.register_forward_hook(fwd_hook); h2=net.b4.register_full_backward_hook(bwd_hook)
def gradcam(img_t, cls):
    net.zero_grad()
    out=net(norm(img_t.unsqueeze(0)).requires_grad_(True))
    out[0,cls].backward()
    A=acts['v'][0].detach(); G=grads['v'][0].detach()
    w=G.mean(dim=(1,2))
    cam=(w[:,None,None]*A).sum(0).clamp(min=0)
    cam=cam/(cam.max()+1e-8)
    cam=F.interpolate(cam[None,None],size=(SIZE,SIZE),mode='bilinear',align_corners=False)[0,0].numpy()
    return cam
def to_b64(im, fmt="JPEG"):
    buf=io.BytesIO(); im.save(buf, fmt, quality=88); return "data:image/jpeg;base64,"+base64.b64encode(buf.getvalue()).decode()
def overlay(raw_u8, cam):
    base=np.stack([raw_u8]*3,-1).astype(np.float32)/255.0
    heat=np.zeros((SIZE,SIZE,3),dtype=np.float32)
    t=cam
    heat[...,0]=np.clip(1.5-t,0,1)*0.9
    heat[...,1]=np.clip(1.5-np.abs(t-0.45)*2.4,0,1)*0.85
    heat[...,2]=np.clip(0.5-t*2,0,1)*0.9
    out=np.clip(0.55*base+0.75*heat,0,1)
    return Image.fromarray((out*255).astype(np.uint8))
raw=np.load(f"{D}/test_x.npy")
gallery=[]
pick=[]
for c in range(3):
    idx=np.where(y==c)[0]
    good=[i for i in idx if pred[i]==c][:2]; bad=[i for i in idx if pred[i]!=c][:1]
    pick += list(good)+list(bad)
for i in pick[:12]:
    img_t=torch.from_numpy(raw[i].astype(np.float32)/255.0).unsqueeze(0)
    cls=int(pred[i]); cam=gradcam(img_t, cls)
    up=Image.fromarray(raw[i]).resize((224,224), Image.BICUBIC)
    gallery.append({"idx":int(i),"true":int(y[i]),"pred":cls,
        "probs":[round(float(v),4) for v in P[i]],
        "img":to_b64(up),"cam":to_b64(overlay(raw[i],cam).resize((224,224),Image.BICUBIC)),
        "correct":bool(cls==y[i])})
h1.remove(); h2.remove()
# ---- parity check data for JS ----
parity={"images":[raw[i].astype(int).tolist() for i in pick[:3]],"probs":[[round(float(v),6) for v in P[i]] for i in pick[:3]]}
json.dump(parity, open(f"{OUT}/parity.json","w"))
log=[json.loads(l) for l in open('/tmp/proj/train_log.jsonl')]
metrics={"accuracy":round(acc,4),"n_test":int(len(y)),"n_train":int(len(ytr)),"n_val":int(len(yva)),
  "classes":CLASSES,"confusion":cm.tolist(),"per_class":per,"roc":rocs,
  "macro_f1":round(float(np.mean([p["f1"] for p in per])),4),
  "curve":log,"params":sum(int(c["out"])*int(c["in"])*9 for c in convs)+int(fcw.size)+int(fcb.size),
  "epochs":len(log)}
json.dump(metrics, open(f"{OUT}/metrics.json","w"))
json.dump(gallery, open(f"{OUT}/gallery.json","w"))
print(json.dumps({k:metrics[k] for k in ["accuracy","macro_f1","n_test","params"]}), [p["f1"] for p in per])
print("cm", cm.tolist())
