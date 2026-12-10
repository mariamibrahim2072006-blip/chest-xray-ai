(function(root){
var MODEL=root.__MODEL;
function b64i8(s){var b=atob(s),o=new Int8Array(b.length);for(var i=0;i<b.length;i++)o[i]=b.charCodeAt(i)-128;return o;}
function deq(s,sc){var q=b64i8(s),w=new Float32Array(q.length);for(var i=0;i<q.length;i++)w[i]=q[i]*sc;return w;}
MODEL.convs.forEach(function(c){c.w=deq(c.wb64,c.ws);delete c.wb64;});MODEL.fc.w=deq(MODEL.fc.wb64,MODEL.fc.ws);delete MODEL.fc.wb64;

function convLayer(inp, C, H, W, layer){
  var out=layer.out, w=layer.w, b=layer.b;
  var outH=H>>1, outW=W>>1, tmp=new Float32Array(out*H*W), res=new Float32Array(out*outH*outW);
  for(var oc=0; oc<out; oc++){
    var wo=oc*C*9;
    for(var ic=0; ic<C; ic++){
      var wb=wo+ic*9, src=ic*H*W;
      for(var ky=0; ky<3; ky++){
        for(var kx=0; kx<3; kx++){
          var wv=w[wb+ky*3+kx];
          if(wv===0) continue;
          for(var y=0; y<H; y++){
            var sy=y+ky-1; if(sy<0||sy>=H) continue;
            var rowT=oc*H*W + y*W, rowS=src+sy*W;
            for(var x=0; x<W; x++){
              var sx=x+kx-1; if(sx<0||sx>=W) continue;
              tmp[rowT+x]+=wv*inp[rowS+sx];
            }
          }
        }
      }
    }
  }
  for(var o2=0; o2<out; o2++){
    var bv=b[o2], tt=o2*H*W, rr=o2*outH*outW;
    for(var yy=0; yy<outH; yy++){
      for(var xx=0; xx<outW; xx++){
        var m=-1e30;
        for(var dy=0; dy<2; dy++){
          for(var dx=0; dx<2; dx++){
            var v=tmp[tt+(yy*2+dy)*W+(xx*2+dx)]+bv;
            if(v<0) v=0;
            if(v>m) m=v;
          }
        }
        res[rr+yy*outW+xx]=m;
      }
    }
  }
  return {data:res, C:out, H:outH, W:outW};
}
function forward(pix){
  var x={data:pix, C:1, H:MODEL.input.size, W:MODEL.input.size};
  for(var i=0;i<MODEL.convs.length;i++) x=convLayer(x.data, x.C, x.H, x.W, MODEL.convs[i]);
  var C=x.C, HW=x.H*x.W, f=new Float32Array(C);
  for(var c=0;c<C;c++){ var s=0, off=c*HW; for(var j=0;j<HW;j++) s+=x.data[off+j]; f[c]=s/HW; }
  var logits=[0,0,0];
  for(var o=0;o<3;o++){ var acc=MODEL.fc.b[o]; for(var k=0;k<C;k++) acc+=MODEL.fc.w[o*C+k]*f[k]; logits[o]=acc; }
  var mx=Math.max(logits[0],logits[1],logits[2]), ex=[0,0,0], sum=0;
  for(var q=0;q<3;q++){ ex[q]=Math.exp(logits[q]-mx); sum+=ex[q]; }
  var p=[ex[0]/sum, ex[1]/sum, ex[2]/sum];
  return {p:p, feat:f, act:x};
}
function camMap(act, cls){
  var C=act.C, H=act.H, W=act.W, m=new Float32Array(H*W), mx=0;
  for(var y=0;y<H;y++) for(var x=0;x<W;x++){
    var s=0;
    for(var c=0;c<C;c++) s+=act.data[c*H*W+y*W+x]*MODEL.fc.w[cls*C+c];
    if(s<0) s=0;
    m[y*W+x]=s; if(s>mx) mx=s;
  }
  if(mx>0) for(var i=0;i<m.length;i++) m[i]/=mx;
  return {m:m,H:H,W:W};
}
function jet(v){
  v=Math.max(0,Math.min(1,v));
  var r=Math.round(255*Math.min(1,Math.max(0,1.6*v-0.45)));
  var g=Math.round(255*Math.min(1,Math.max(0,1.5-Math.abs(v-0.55)*2.6)));
  var b=Math.round(255*Math.min(1,Math.max(0,0.95-v*1.7)));
  return [r,g,b];
}


root.__RUNTIME={forward:forward,camMap:camMap,jet:jet};
})(typeof window!=='undefined'?window:globalThis);
