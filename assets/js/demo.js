/* Demo page: upload one or many images, classify each one in the browser. */
(function () {
  var RT = window.__RUNTIME, MODEL = window.__MODEL, GALLERY = window.__GALLERY || [];
  var items = [], seq = 0, busy = false;

  function toGray128(img) {
    var cv = document.createElement("canvas"); cv.width = 128; cv.height = 128;
    var ctx = cv.getContext("2d");
    ctx.fillStyle = "#000"; ctx.fillRect(0, 0, 128, 128);
    var w = img.width || img.naturalWidth, h = img.height || img.naturalHeight;
    var s = Math.min(128 / w, 128 / h), dw = w * s, dh = h * s;
    ctx.drawImage(img, (128 - dw) / 2, (128 - dh) / 2, dw, dh);
    var d = ctx.getImageData(0, 0, 128, 128).data, out = new Float32Array(128 * 128);
    for (var i = 0; i < 128 * 128; i++) {
      var lum = (0.299 * d[i * 4] + 0.587 * d[i * 4 + 1] + 0.114 * d[i * 4 + 2]) / 255;
      out[i] = (lum - MODEL.input.mean) / MODEL.input.std;
    }
    return { px: out, canvas: cv };
  }

  function drawPair(g, cam, cvIn, cvOut) {
    var ctx = cvIn.getContext("2d");
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(g.canvas, 0, 0);
    var x2 = cvOut.getContext("2d");
    x2.clearRect(0, 0, 128, 128);
    var S = 128 / cam.W;
    for (var y = 0; y < 128; y++) {
      for (var x = 0; x < 128; x++) {
        var fx = x / S - 0.5, fy = y / S - 0.5;
        var x0 = Math.max(0, Math.min(cam.W - 1, Math.floor(fx))), y0 = Math.max(0, Math.min(cam.H - 1, Math.floor(fy)));
        var x1 = Math.min(cam.W - 1, x0 + 1), y1 = Math.min(cam.H - 1, y0 + 1);
        var tx = Math.max(0, Math.min(1, fx - x0)), ty = Math.max(0, Math.min(1, fy - y0));
        var v00 = cam.m[y0 * cam.W + x0], v10 = cam.m[y0 * cam.W + x1], v01 = cam.m[y1 * cam.W + x0], v11 = cam.m[y1 * cam.W + x1];
        var v = (v00 * (1 - tx) + v10 * tx) * (1 - ty) + (v01 * (1 - tx) + v11 * tx) * ty;
        var c = RT.jet(v);
        x2.fillStyle = "rgba(" + c[0] + "," + c[1] + "," + c[2] + ",0.78)";
        x2.fillRect(x, y, 1, 1);
      }
    }
    x2.globalAlpha = 0.45; x2.imageSmoothingEnabled = true; x2.drawImage(g.canvas, 0, 0); x2.globalAlpha = 1;
  }

  function el(tag, cls, html) {
    var d = document.createElement(tag);
    if (cls) d.className = cls;
    if (html !== undefined) d.innerHTML = html;
    return d;
  }

  function card(it) {
    var c = el("div", "qcard");
    c.setAttribute("data-id", it.id);
    var head = el("div", "qhead");
    var thumb = el("img"); thumb.src = it.url; thumb.alt = "chest x-ray";
    var meta = el("div", "meta");
    var name = el("p", "fname"); name.textContent = it.name;
    var verdict = el("p", "verdict"); verdict.textContent = SITE.t("analysing");
    var conf = el("p", "conf"); conf.textContent = "";
    meta.appendChild(name); meta.appendChild(verdict); meta.appendChild(conf);
    var chip = el("span", "chip"); chip.style.visibility = "hidden";
    head.appendChild(thumb); head.appendChild(meta); head.appendChild(chip);
    c.appendChild(head);
    var bars = el("div", "bars");
    var cam = el("div", "camrow");
    var f1 = el("figure"), c1 = el("canvas"), cap1 = el("figcaption");
    c1.width = 128; c1.height = 128; cap1.textContent = SITE.t("camIn");
    f1.appendChild(c1); f1.appendChild(cap1);
    var f2 = el("figure"), c2 = el("canvas"), cap2 = el("figcaption");
    c2.width = 128; c2.height = 128; cap2.textContent = SITE.t("camOut");
    f2.appendChild(c2); f2.appendChild(cap2);
    cam.appendChild(f1); cam.appendChild(f2);
    var tools = el("div", "tools");
    var rm = el("button", "mini"); rm.textContent = SITE.t("remove");
    rm.addEventListener("click", function () { removeItem(it.id); });
    tools.appendChild(rm);
    c.appendChild(bars); c.appendChild(cam); c.appendChild(tools);
    it.el = { card: c, verdict: verdict, conf: conf, chip: chip, bars: bars, cam: cam, cvIn: c1, cvOut: c2, cap1: cap1, cap2: cap2 };
    return c;
  }

  function paint(it) {
    if (!it.el) return;
    var e = it.el;
    e.cap1.textContent = SITE.t("camIn"); e.cap2.textContent = SITE.t("camOut");
    if (it.status === "pending") {
      e.verdict.textContent = SITE.t("analysing"); e.conf.textContent = ""; e.chip.style.visibility = "hidden";
      return;
    }
    if (it.status === "error") {
      e.verdict.textContent = SITE.t("errImg"); e.chip.style.visibility = "hidden"; return;
    }
    e.verdict.textContent = SITE.cname(it.cls);
    e.conf.innerHTML = SITE.t("conf") + " " + (it.p[it.cls] * 100).toFixed(1) + "%<br><span style=\"font-size:11.5px\" dir=\"ltr\">" + (it.ms / 1000).toFixed(2) + " s</span>";
    e.chip.style.visibility = "visible";
    e.chip.className = "chip " + (it.cls === 0 ? "ok" : "bad");
    e.chip.textContent = SITE.t(it.cls === 0 ? "normal" : "flagged");
    var html = "";
    for (var i = 0; i < 3; i++) {
      html += '<div class="bar' + (i === it.cls ? " top" : "") + '"><div class="row"><span>' + SITE.cname(i) + '</span><span>' + (it.p[i] * 100).toFixed(1) + '%</span></div>' +
        '<div class="track"><div class="fill" style="width:' + (it.p[i] * 100).toFixed(1) + '%"></div></div></div>';
    }
    if (it.truth !== undefined && it.truth !== null) {
      html += '<p class="muted" style="font-size:12px;margin:2px 0 0">' + SITE.t("trueLbl") + ": " + SITE.cname(it.truth) + " · " +
        (it.truth === it.cls ? SITE.t("correct") : SITE.t("wrong")) + "</p>";
    }
    e.bars.innerHTML = html;
    drawPair(it.gray, it.cam, e.cvIn, e.cvOut);
  }

  function updateCounts() {
    var done = items.filter(function (i) { return i.status === "done"; });
    var abn = done.filter(function (i) { return i.cls !== 0; }).length;
    var txt = SITE.t("count") + ": " + SITE.fmt(items.length);
    if (done.length) txt += " · " + SITE.t("analysed") + ": " + SITE.fmt(done.length) + " · " + SITE.t("flagged") + ": " + SITE.fmt(abn);
    document.getElementById("queueCount").textContent = txt;
    document.getElementById("empty").style.display = items.length ? "none" : "block";
  }

  function render() {
    var q = document.getElementById("queue");
    items.forEach(function (it) {
      if (!it.el) q.appendChild(card(it));
      paint(it);
    });
    updateCounts();
  }

  function removeItem(id) {
    items = items.filter(function (i) {
      if (i.id !== id) return true;
      if (i.el && i.el.card.parentNode) i.el.card.parentNode.removeChild(i.el.card);
      if (i.owned) URL.revokeObjectURL(i.url);
      return false;
    });
    updateCounts();
  }

  function processQueue() {
    if (busy) return;
    var next = items.filter(function (i) { return i.status === "pending"; })[0];
    if (!next) { busy = false; return; }
    busy = true;
    setTimeout(function () {
      try {
        var g = toGray128(next.img);
        var t0 = performance.now();
        var r = RT.forward(g.px);
        var ms = Math.round(performance.now() - t0);
        var cls = r.p.indexOf(Math.max(r.p[0], r.p[1], r.p[2]));
        next.p = r.p; next.cls = cls; next.ms = ms; next.gray = g;
        next.cam = RT.camMap(r.act, cls);
        next.status = "done";
      } catch (err) {
        next.status = "error";
      }
      paint(next); updateCounts();
      busy = false; processQueue();
    }, 20);
  }

  function addImage(src, name, truth, owned) {
    var it = { id: ++seq, name: name, url: src, truth: truth, status: "pending", owned: !!owned };
    items.push(it);
    var img = new Image();
    img.onload = function () {
      it.img = img;
      var q = document.getElementById("queue");
      q.appendChild(card(it));
      paint(it); updateCounts(); processQueue();
    };
    img.onerror = function () {
      it.status = "error";
      var q = document.getElementById("queue");
      q.appendChild(card(it)); paint(it); updateCounts();
    };
    img.src = src;
  }

  function addFiles(files) {
    for (var i = 0; i < files.length; i++) {
      var f = files[i];
      if (!/^image\//.test(f.type) && !/\.(jpe?g|png|webp|bmp|gif)$/i.test(f.name)) continue;
      addImage(URL.createObjectURL(f), f.name || ("image " + (i + 1)), null, true);
    }
  }

  function renderSamples() {
    var box = document.getElementById("samples");
    box.innerHTML = "";
    GALLERY.forEach(function (item, k) {
      var b = document.createElement("button");
      b.title = SITE.cname(item.true);
      b.innerHTML = '<img src="' + item.img + '" alt="test-set example">';
      b.addEventListener("click", function () {
        addImage(item.img, SITE.t("nav_demo") + " · " + (k + 1), item.true, false);
      });
      box.appendChild(b);
    });
  }

  function init() {
    var drop = document.getElementById("drop"), file = document.getElementById("file");
    drop.addEventListener("click", function () { file.click(); });
    file.addEventListener("change", function () { if (file.files.length) addFiles(file.files); file.value = ""; });
    ["dragenter", "dragover"].forEach(function (ev) { drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.add("hot"); }); });
    ["dragleave", "drop"].forEach(function (ev) { drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.remove("hot"); }); });
    drop.addEventListener("drop", function (e) { if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files); });
    document.getElementById("clearBtn").addEventListener("click", function () {
      items.slice().forEach(function (i) { removeItem(i.id); });
    });
    renderSamples();
    SITE.onLang(function () {
      document.getElementById("clearBtn").textContent = SITE.t("clear");
      renderSamples();
      items.forEach(paint);
      updateCounts();
    });
    updateCounts();
    var qs = new URLSearchParams(location.search);
    if (qs.get("demo") !== null && GALLERY[+qs.get("demo")]) {
      var g = GALLERY[+qs.get("demo")];
      addImage(g.img, SITE.t("nav_demo") + " · " + (+qs.get("demo") + 1), g.true, false);
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
