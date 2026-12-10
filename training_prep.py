"""Prepare the chest X-ray dataset for training.

Builds a 128x128 grayscale cache that matches the browser preprocessor exactly
(letterbox: scale so the long side fits 128, centre, pad with black), then writes
two splits:

  * random   - stratified image-level 70/15/15 split (what most student projects use)
  * patient  - the same proportions, but split by patient so no patient's images
               appear in more than one split

Filenames in this dataset carry a patient id for the pneumonia images
(personNNNN_...), so an image-level split lets the same patient leak between
train and test. The patient split is the honest one.
"""
import os, re, json, sys, random, collections
import numpy as np
from PIL import Image

CLASSES = ["NORMAL", "BACTERIAL_PNEUMONIA", "VIRAL_PNEUMONIA"]
SIZE = 128
ROOT = "/tmp/ds"
OUT = "/tmp/proj/data"
SHARD = 1200


def collect():
    files = []
    for dp, dn, fn in os.walk(ROOT):
        for f in sorted(fn):
            if f.lower().endswith((".jpeg", ".jpg", ".png")):
                files.append(os.path.join(dp, f))
    files.sort()
    rows = []
    for p in files:
        c = None
        for name in CLASSES:
            if "/%s/" % name in p:
                c = name
                break
        if c is None:
            continue
        b = os.path.basename(p)
        m = re.search(r"person(\d+)", b)
        pid = "person" + m.group(1) if m else "img:" + b
        rows.append({"path": p, "cls": CLASSES.index(c), "patient": pid})
    return rows


def letterbox(im):
    im = im.convert("L")
    w, h = im.size
    s = min(SIZE / w, SIZE / h)
    dw, dh = max(1, int(round(w * s))), max(1, int(round(h * s)))
    im = im.resize((dw, dh), Image.BICUBIC)
    out = Image.new("L", (SIZE, SIZE), 0)
    out.paste(im, ((SIZE - dw) // 2, (SIZE - dh) // 2))
    return out


def build_cache(rows):
    meta_path = os.path.join(OUT, "index.json")
    if os.path.exists(meta_path):
        print("cache exists")
        return
    n = len(rows)
    arr = np.zeros((n, SIZE, SIZE), dtype=np.uint8)
    start = int(os.environ.get("START", "0"))
    end = min(n, start + SHARD)
    for i in range(start, end):
        with Image.open(rows[i]["path"]) as im:
            arr[i] = np.asarray(letterbox(im), dtype=np.uint8)
    np.save(os.path.join(OUT, "shard_%05d_%05d.npy" % (start, end)), arr[start:end])
    print("wrote shard", start, end, "of", n)
    if end >= n:
        parts = []
        for f in sorted(os.listdir(OUT)):
            if f.startswith("shard_"):
                parts.append(np.load(os.path.join(OUT, f)))
        full = np.concatenate(parts, 0)
        np.save(os.path.join(OUT, "x_u8.npy"), full)
        np.save(os.path.join(OUT, "y.npy"), np.array([r["cls"] for r in rows], dtype=np.int64))
        with open(meta_path, "w") as fh:
            json.dump({"n": n, "classes": CLASSES, "size": SIZE,
                       "patients": [r["patient"] for r in rows],
                       "paths": [r["path"] for r in rows]}, fh)
        for f in os.listdir(OUT):
            if f.startswith("shard_"):
                os.remove(os.path.join(OUT, f))
        print("cache complete", full.shape)


def split_random(y, seed=42):
    rng = random.Random(seed)
    idx = {0: [], 1: [], 2: []}
    for i, c in enumerate(y):
        idx[c].append(i)
    tr, va, te = [], [], []
    for c in idx:
        lst = idx[c][:]
        rng.shuffle(lst)
        n = len(lst)
        n_va = int(round(n * 0.15))
        n_te = int(round(n * 0.15))
        va += lst[:n_va]
        te += lst[n_va:n_va + n_te]
        tr += lst[n_va + n_te:]
    return {"train": sorted(tr), "val": sorted(va), "test": sorted(te)}


def split_patient(rows, seed=42):
    rng = random.Random(seed)
    groups = collections.defaultdict(list)
    for i, r in enumerate(rows):
        groups[r["patient"]].append(i)
    by_cls = {0: [], 1: [], 2: []}
    for pid, idxs in groups.items():
        cls = collections.Counter(rows[i]["cls"] for i in idxs).most_common(1)[0][0]
        by_cls[cls].append((pid, idxs))
    tr, va, te = [], [], []
    for c in by_cls:
        lst = by_cls[c][:]
        rng.shuffle(lst)
        total = sum(len(v) for _, v in lst)
        target_va, target_te = total * 0.15, total * 0.15
        acc_va = acc_te = 0
        for pid, idxs in lst:
            if acc_te < target_te:
                te += idxs; acc_te += len(idxs)
            elif acc_va < target_va:
                va += idxs; acc_va += len(idxs)
            else:
                tr += idxs
    return {"train": sorted(tr), "val": sorted(va), "test": sorted(te)}


if __name__ == "__main__":
    rows = collect()
    build_cache(rows)
    if not os.path.exists(os.path.join(OUT, "x_u8.npy")):
        sys.exit(0)
    y = np.load(os.path.join(OUT, "y.npy"))
    sp = {"random": split_random(y), "patient": split_patient(rows)}
    with open(os.path.join(OUT, "splits.json"), "w") as fh:
        json.dump(sp, fh)
    for name, s in sp.items():
        print(name, {k: len(v) for k, v in s.items()},
              "class counts test", np.bincount(y[s["test"]]).tolist())
    # leakage check for the random split
    pats = [r["patient"] for r in rows]
    rand = sp["random"]
    tr_p = set(pats[i] for i in rand["train"])
    te_p = set(pats[i] for i in rand["test"])
    print("random split: patients in both train and test:", len(tr_p & te_p))
    print("patient split: patients in both train and test:", len(set(pats[i] for i in sp["patient"]["train"]) & set(pats[i] for i in sp["patient"]["test"])))
