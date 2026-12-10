# chest-xray-ai — CCS course project

Three-class chest X-ray classifier (normal / bacterial pneumonia / viral pneumonia) with a
bilingual Arabic + English site whose model runs entirely in the browser.

**Live site: https://mariamibrahim2072006-blip.github.io/chest-xray-ai/**

Pages: `index.html` (overview), `demo.html` (try the model on one or several images),
`model.html` (dataset, splitting, preprocessing, architecture, training, in-browser inference),
`results.html` (evaluation).

## Results — run `ccs_v2`, measured on a held-out test set

Test set: 673 images of patients that appear in neither training nor validation.

| Class | Precision | Recall | F1 | Support |
|---|---|---|---|---|
| Normal | 86.2% | 97.3% | 0.914 | 224 |
| Bacterial pneumonia | 69.1% | 86.4% | 0.768 | 220 |
| Viral pneumonia | 82.1% | 52.0% | 0.636 | 229 |

Overall accuracy **78.3%**, macro F1 **0.773**,
ROC AUC 0.993, 0.908, 0.887 (one-vs-rest).
The int8 copy that ships to the browser scores **78.0%** on the same
673 images.

Confusion matrix (rows = true, columns = predicted):

|  | Normal | Bacterial | Viral |
|---|---|---|---|
| Normal | 218 | 2 | 4 |
| Bacterial | 8 | 190 | 22 |
| Viral | 27 | 83 | 119 |

## Why the numbers look different from most write-ups on this dataset

The dataset (4467 images, 2985 patients) contains several images of the same
patient: 781 patients have more than one image, covering 2263 images.
A random image-level split therefore puts the same patient in training and test — on this data it
shares **255 patients** between the two, and the model can partly memorise the patient
rather than the disease.

This project splits by patient: 3121 training images, 673 validation, 673 test,
with **zero** patients shared between splits. The test number is therefore lower than an
image-level split would produce, and it is the one we can defend.

## Training

- 347,451 parameters, 5 conv blocks (24/48/96/128/160 channels), input 128x128 grayscale.
- AdamW, lr 2e-3 with cosine decay, weight decay 1e-4, batch 32, label smoothing 0.05.
- 12 epochs on a single CPU core, about 106 s of training in total.
- Augmentation: horizontal flip, rotation +-10 deg, scale 0.92-1.08, translation +-6%,
  brightness/contrast jitter, random erasing.
- The checkpoint with the best validation macro F1 (epoch 10) is the one evaluated and exported.

## Files

- `index.html`, `demo.html`, `model.html`, `results.html` — the site.
- `assets/css/base.css`, `assets/css/site.css` — styles.
- `assets/js/model-data.js` — folded, int8-quantised weights (generated).
- `assets/js/metrics-data.js` — every number the site displays (generated).
- `assets/js/gallery-data.js` — test-set examples with their attention maps (generated).
- `assets/js/infer.js` — the forward pass and CAM in plain JavaScript.
- `assets/js/site.js`, `demo.js`, `results.js`, `model.js` — page logic and translations.
- `training_prep.py` — dataset download/cache, letterbox preprocessing, patient-level split.
- `training_netdef.py` — the network.
- `training_train.py` — resumable training (augmentation, cosine schedule, best-checkpoint selection).
- `training_export.py` — test evaluation, BatchNorm folding, int8 export, gallery, metrics files.

## How the model runs in the browser

BatchNorm is folded into the convolutions, the weights are quantised to int8 with one scale per
matrix, and the forward pass (conv 3x3 with zero padding, ReLU, 2x2 max pool, global average
pooling, 3-way softmax) is re-implemented in plain JavaScript. No server, no ML library, and the
image never leaves the device. The attention map is a CAM over the last block, weighted by the
final layer for the predicted class.

## Dataset

`opencampus/chest-xray-pneumonia-3class-balanced` on Hugging Face, 4467 images
(1489 normal, 1489 bacterial, 1489 viral),
grayscale letterboxed to 128x128, normalised with the training-set mean 0.3497 and std 0.2975.

> Educational project demo. Not a medical device and not a substitute for a doctor's diagnosis.
