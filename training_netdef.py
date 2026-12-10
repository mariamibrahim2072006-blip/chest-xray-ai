import torch, torch.nn as nn

class Net(nn.Module):
    """Small VGG-style CNN: (conv 3x3 -> BN -> ReLU -> maxpool) x N, GAP, FC.

    Only conv/BN/ReLU/maxpool are used so the trained weights can be folded and
    re-implemented exactly in plain JavaScript for in-browser inference.
    """
    def __init__(self, ch=(24, 48, 96, 128, 160), drop=0.3, classes=3):
        super().__init__()
        def blk(i, o):
            return nn.Sequential(nn.Conv2d(i, o, 3, padding=1, bias=False),
                                 nn.BatchNorm2d(o), nn.ReLU(inplace=True), nn.MaxPool2d(2))
        layers, prev = [], 1
        for c in ch:
            layers.append(blk(prev, c)); prev = c
        self.blocks = nn.ModuleList(layers)
        self.drop = nn.Dropout(drop)
        self.fc = nn.Linear(prev, classes)

    def forward(self, x):
        for b in self.blocks:
            x = b(x)
        x = x.mean(dim=(2, 3))
        return self.fc(self.drop(x))
