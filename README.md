# chest-xray-ai — CCS course project

Three-class chest X-ray classifier (Normal / Bacterial pneumonia / Viral pneumonia) plus a
bilingual (Arabic + English) dashboard that runs the trained model entirely in the browser.

**Live demo:** https://mariamibrahim2072006-blip.github.io/chest-xray-ai/

## Results (held-out test set, n = 640)
| Class | Precision | Recall | F1 |
|---|---|---|---|
| Normal | 95.0% | 92.0% | 0.936 |
| Bacterial pneumonia | 69.0% | 90.0% | 0.778 |
| Viral pneumonia | 75.0% | 52.0% | 0.616 |

Overall accuracy 79.1%, macro F1 0.777, ROC AUC 0.991 / 0.906 / 0.867.
78,771 parameters, 14 epochs, ~26 s per epoch on a single CPU core.

## Files
- `index.html` — the whole dashboard: weights, sample images and inference code in one file. No server, no internet needed.
- `model.json` — exported weights (batch-norm folded into the convolutions).
- `metrics.json`, `gallery.json` — evaluation results and test-set examples shown in the page.
- `runtime.js` — the inference engine (conv / ReLU / max-pool / GAP / softmax) in plain JavaScript; verified against PyTorch to 3e-6.
- `app.js`, `styles.css`, `template.html` — dashboard UI (Arabic RTL + English).
- `prep.py`, `train.py`, `export.py`, `netdef.py` — dataset preparation, training and export scripts.
- `report.pdf` — the written project report.

## Dataset
`opencampus/chest-xray-pneumonia-3class-balanced` on Hugging Face, 4,263 images,
re-split 70/15/15 with a fixed seed. Grayscale 128x128, mean 0.485 / std 0.229.

## Reproduce
```
pip install torch numpy pillow
python prep.py        # images -> numpy arrays
python train.py 100 14
python export.py      # metrics + model.json for the browser
```
