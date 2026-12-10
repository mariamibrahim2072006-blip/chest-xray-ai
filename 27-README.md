# chest-xray-ai — CCS course project

Three-class chest X-ray classifier (normal / bacterial pneumonia / viral pneumonia) with a
bilingual Arabic + English site whose model runs entirely in the browser.

**Live site: https://mariamibrahim2072006-blip.github.io/chest-xray-ai/**

Pages: `index.html` (the tool), `results.html` (evaluation and model comparison),
`model.html` (specification), `credits.html` (image source and licence, also in `CREDITS.md`).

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

**How to read the headline number.** 78.3% is a patient-level result: it is the stricter,
harder measurement, and it is not evidence that this model beats an earlier version of the
project that was measured on an image-level split. The quantised copy that runs in the browser
scores 78.0% on the same 673 images.

## Data source and licence

- **Original dataset:** Kermany J. et al., *Large Dataset of Labeled Optical Coherence Tomography
  (OCT) and Chest X-Ray Images*, Mendeley Data, DOI [10.17632/rscbjbr9sj.3](https://doi.org/10.17632/rscbjbr9sj.3),
  licence **CC BY 4.0** (verified through the DataCite record for that DOI).
- **The copy used here:** [`opencampus/chest-xray-pneumonia-3class-balanced`](https://huggingface.co/datasets/opencampus/chest-xray-pneumonia-3class-balanced)
  on Hugging Face, itself **CC BY 4.0**, derived from the Kaggle mirror
  `paultimothymooney/chest-xray-pneumonia` of the dataset above.
- **Changes made:** images converted to grayscale, letterboxed to 128x128 and normalised for
  training; the nine example images on the results page and the samples on the demo page are
  adapted further by resizing to 224x224 and adding a computed CAM attention map.
- **Attribution:** the dataset credit and licence are shown on the site itself, under the example
  gallery on `results.html` and under the samples on `demo.html`. The adapted example images are
  redistributed under the same CC BY 4.0 terms with that attribution.

If you reuse this repository, keep the attribution above with the images.

## Model comparison (added Dec 2026)

Three architectures, identical protocol: patient-level split (3121/673/673), 12 epochs, the
augmentation in `training_train.py`, seed 42, evaluated on the same 673 test images.

| run | parameters | accuracy | macro F1 |
|---|---|---|---|
| `base_small` | 23,376 | 74.44% | 0.7389 |
| `ccs_v2r` | 347,448 | 80.39% | 0.7979 |
| `deep6` | 624,024 | 77.71% | 0.7727 |

Reproduce (each run is resumable; the second argument is the split, the third the epoch count):

```
python3 training_prep.py                     # cache + splits (run once per shard, see START)
CH=16,32,64                     python3 training_train.py base_small patient 12 100000
CH=24,48,96,128,160             python3 training_train.py ccs_v2r    patient 12 100000
CH=24,48,96,128,160,192         python3 training_train.py deep6      patient 12 100000
python3 training_export.py <run-name>        # per-run metrics, int8 export, gallery
```

Confusion matrices for all three runs are on the results page.

### Confidence threshold

The threshold is chosen on the validation split: the lowest threshold at which the shipped int8
model is at least 90% accurate on the images it answers. That gives **0.70**.
On the 673 test images the model then answers **473** of them (70.3%) at **86.3%** accuracy and
declines **200** (29.7%). Measured with the exact int8 weights in `assets/js/model-data.js`.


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
- `assets/js/compare-data.js` — the three comparison runs and the confidence threshold.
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
