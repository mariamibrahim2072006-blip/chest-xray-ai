import torch, torch.nn as nn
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
