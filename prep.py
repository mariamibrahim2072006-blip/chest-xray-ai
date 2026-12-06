import os, json, random
import numpy as np
from PIL import Image
CLASSES=["NORMAL","BACTERIAL_PNEUMONIA","VIRAL_PNEUMONIA"]
ROOT="/tmp/dataset"; SIZE=128
items=[]
for split in ["train","val","unseen"]:
    for ci,c in enumerate(CLASSES):
        d=os.path.join(ROOT,split,c)
        if not os.path.isdir(d): continue
        for f in sorted(os.listdir(d)):
            if f.lower().endswith(('.jpeg','.jpg','.png')): items.append((os.path.join(d,f),ci))
print("total images", len(items), flush=True)
rng=random.Random(42)
by={0:[],1:[],2:[]}
for p,ci in items: by[ci].append(p)
splits={"train":[],"val":[],"test":[]}
for ci in range(3):
    lst=by[ci]; rng.shuffle(lst); n=len(lst)
    n_val=int(round(n*0.15)); n_test=int(round(n*0.15))
    splits["test"] += [(p,ci) for p in lst[:n_test]]
    splits["val"] += [(p,ci) for p in lst[n_test:n_test+n_val]]
    splits["train"] += [(p,ci) for p in lst[n_test+n_val:]]
out="/tmp/proj/data"; os.makedirs(out, exist_ok=True)
def load(p):
    im=Image.open(p).convert("L").resize((SIZE,SIZE), Image.BILINEAR)
    return np.asarray(im, dtype=np.uint8)
for name,rows in splits.items():
    rng.shuffle(rows)
    x=np.zeros((len(rows),SIZE,SIZE),dtype=np.uint8); y=np.zeros(len(rows),dtype=np.int64)
    for i,(p,ci) in enumerate(rows):
        try: x[i]=load(p); y[i]=ci
        except Exception as e: print("skip",p,e)
    np.save(f"{out}/{name}_x.npy", x); np.save(f"{out}/{name}_y.npy", y)
    print(name, x.shape, np.bincount(y).tolist(), flush=True)
json.dump({"classes":CLASSES,"size":SIZE}, open(f"{out}/meta.json","w"))
