# chest-xray-ai — CCS course project

Three-class chest X-ray classifier (Normal / Bacterial pneumonia / Viral pneumonia) with a
bilingual Arabic + English dashboard that runs the trained model entirely in the browser.

**Live demo: https://mariamibrahim2072006-blip.github.io/chest-xray-ai/**

## Results (held-out test set, n = 640)
| Class | Precision | Recall | F1 |
|---|---|---|---|
| Normal | 95.0% | 92.0% | 0.936 |
| Bacterial pneumonia | 69.0% | 90.0% | 0.778 |
| Viral pneumonia | 75.0% | 52.0% | 0.616 |

Overall accuracy 79.1%, macro F1 0.777, ROC AUC 0.991 / 0.906 / 0.867.
78,771 parameters, 14 epochs, about 26 s per epoch on a single CPU core.

## What is in this repo
- `index.html` — the complete dashboard in one file: model weights, sample images and the
  inference code. Open it or use the live link; it needs no server and no internet.
- `prep.py`, `netdef.py` — dataset preparation (download, grayscale 128x128, stratified 70/15/15
  split) and the network definition.
- `metrics.json` — the full evaluation: accuracy, confusion matrix, per-class precision/recall/F1,
  ROC points and the training curve.

The training script, the exported float32 weights, the dashboard source files and the written
report are delivered with the project as a zip (`chest-xray-ai-project.zip`); they are too large
for GitHub's web upload from the machine that published this repo.

## How the model runs in the browser
PyTorch weights are folded (batch-norm merged into the convolutions) and exported, and the
forward pass is re-implemented in plain JavaScript: conv 3x3 with zero padding, ReLU, 2x2 max
pool, global average pooling and a 3-way softmax. It was checked against PyTorch on the same
images and agrees to 3e-6. The copy in `index.html` is quantized to int8 so the page stays
small: on an 80-image slice of the test set it scores 77.5% against 78.7% for the float model.

## Dataset
`opencampus/chest-xray-pneumonia-3class-balanced` on Hugging Face, 4,263 images.
Grayscale 128x128, mean 0.485 / std 0.229.

> Educational project demo. Not a medical device and not a substitute for a doctor's diagnosis.
