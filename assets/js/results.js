/* Results page: every panel is rendered from the run's own metrics file. */
(function () {
  var M = window.__METRICS, G = window.__GALLERY || [];
  function $(id) { return document.getElementById(id); }

  function renderFactline() {
    $("factline").textContent = SITE.t("factline").replace("{{n}}", SITE.fmt(M.n_test));
  }

  function renderStats() {
    $("mAcc").textContent = SITE.pct(M.accuracy);
    $("mF1").textContent = SITE.pct(M.macro_f1);
    $("mTest").textContent = SITE.fmt(M.n_test);
    var aucs = M.roc.map(function (r) { return r.auc; });
    $("mAuc").textContent = Math.min.apply(null, aucs).toFixed(3) + "–" + Math.max.apply(null, aucs).toFixed(3);
  }

  function renderCM() {
    var cm = M.confusion, tb = $("cmTable");
    var html = "<tr><th></th>";
    for (var j = 0; j < 3; j++) html += "<th>" + SITE.cname(j) + "</th>";
    html += "</tr>";
    var maxv = 1;
    for (var i = 0; i < 3; i++) for (var j2 = 0; j2 < 3; j2++) if (cm[i][j2] > maxv) maxv = cm[i][j2];
    for (var r = 0; r < 3; r++) {
      html += "<tr><th>" + SITE.cname(r) + "</th>";
      for (var c = 0; c < 3; c++) {
        var v = cm[r][c], a = 0.1 + 0.8 * (v / maxv);
        var bg = r === c ? "rgba(15,111,104," + a.toFixed(2) + ")" : "rgba(160,29,29," + a.toFixed(2) + ")";
        var fg = a > 0.45 ? "#fff" : "#0e1726";
        html += '<td style="background:' + bg + ';color:' + fg + '">' + SITE.fmt(v) + "</td>";
      }
      html += "</tr>";
    }
    tb.innerHTML = html;
  }

  function renderPerClass() {
    var tb = $("pcTable");
    var html = "<tr><th>" + SITE.t("class_tbl") + '</th><th class="num">' + SITE.t("precision") +
      '</th><th class="num">' + SITE.t("recall") + '</th><th class="num">' + SITE.t("f1") +
      '</th><th class="num">' + SITE.t("support") + "</th></tr>";
    M.per_class.forEach(function (pc, i) {
      html += "<tr><td><b>" + SITE.cname(i) + '</b></td><td class="num"><span class="v">' + (pc.precision * 100).toFixed(1) +
        '%</span></td><td class="num"><span class="v">' + (pc.recall * 100).toFixed(1) +
        '%</span></td><td class="num"><span class="v">' + (pc.f1 * 100).toFixed(1) +
        '%</span></td><td class="num"><span class="v">' + SITE.fmt(pc.support) + "</span></td></tr>";
    });
    tb.innerHTML = html;
  }

  function renderROC() {
    var svg = $("rocChart"), W = 340, H = 220, pad = 30;
    var s = '<rect x="0" y="0" width="340" height="220" fill="#fff"/>';
    s += '<line x1="' + pad + '" y1="' + (H - pad) + '" x2="' + (W - pad) + '" y2="' + (H - pad) + '" stroke="#e2e6ec"/>';
    s += '<line x1="' + pad + '" y1="' + pad + '" x2="' + pad + '" y2="' + (H - pad) + '" stroke="#e2e6ec"/>';
    s += '<line x1="' + pad + '" y1="' + (H - pad) + '" x2="' + (W - pad) + '" y2="' + pad + '" stroke="#cdd5df" stroke-dasharray="3 3"/>';
    var cols = ["#0f6f68", "#a01d1d", "#3f3d9e"];
    M.roc.forEach(function (rc, i) {
      var pts = rc.fpr.map(function (f, k) {
        var x = pad + f * (W - 2 * pad), y = (H - pad) - rc.tpr[k] * (H - 2 * pad);
        return x.toFixed(1) + "," + y.toFixed(1);
      }).join(" ");
      s += '<polyline fill="none" stroke="' + cols[i] + '" stroke-width="1.8" points="' + pts + '"/>';
    });
    s += '<text x="' + (W / 2) + '" y="' + (H - 6) + '" font-size="9.5" fill="#6b7684" text-anchor="middle">False positive rate</text>';
    s += '<text x="10" y="' + (H / 2) + '" font-size="9.5" fill="#6b7684" transform="rotate(-90 10 ' + (H / 2) + ')" text-anchor="middle">True positive rate</text>';
    svg.innerHTML = s;
    var leg = $("rocLegend"); leg.innerHTML = "";
    M.roc.forEach(function (rc, i) {
      var sp = document.createElement("span");
      sp.innerHTML = '<i class="sq" style="background:' + cols[i] + '"></i>' + SITE.cname(i) + " · " + rc.auc.toFixed(3);
      leg.appendChild(sp);
    });
  }

  function renderCurve() {
    var cv = M.curve; if (!cv || !cv.length) return;
    var svg = $("curveChart"), W = 340, H = 220, pad = 30;
    var maxL = Math.max.apply(null, cv.map(function (r) { return r.train_loss; }));
    var s = '<rect x="0" y="0" width="340" height="220" fill="#fff"/>';
    s += '<line x1="' + pad + '" y1="' + (H - pad) + '" x2="' + (W - pad) + '" y2="' + (H - pad) + '" stroke="#e2e6ec"/>';
    s += '<line x1="' + pad + '" y1="' + pad + '" x2="' + pad + '" y2="' + (H - pad) + '" stroke="#e2e6ec"/>';
    function pts(key, max) {
      return cv.map(function (r, i) {
        var x = pad + (cv.length === 1 ? 0.5 : i / (cv.length - 1)) * (W - 2 * pad);
        var y = (H - pad) - (r[key] / max) * (H - 2 * pad);
        return x.toFixed(1) + "," + y.toFixed(1);
      }).join(" ");
    }
    s += '<polyline fill="none" stroke="#a01d1d" stroke-width="1.8" points="' + pts("train_loss", maxL) + '"/>';
    s += '<polyline fill="none" stroke="#0f6f68" stroke-width="1.8" stroke-dasharray="5 4" points="' + pts("val_acc", 1) + '"/>';
    s += '<text x="' + (W / 2) + '" y="' + (H - 6) + '" font-size="9.5" fill="#6b7684" text-anchor="middle">epoch</text>';
    svg.innerHTML = s;
    $("curveLegend").innerHTML =
      '<span><i style="background:#a01d1d"></i>' + SITE.t("legTrain") + "</span>" +
      '<span><i style="background:#0f6f68"></i>' + SITE.t("legVal") + "</span>";
  }

  function renderGallery() {
    var box = $("gal"); box.innerHTML = "";
    G.forEach(function (item) {
      var d = document.createElement("div"); d.className = "gcard";
      d.title = SITE.t("cam_lbl");
      d.innerHTML = '<img src="' + item.img + '" alt="">' +
        '<div class="cap"><b>' + SITE.cname(item.pred) + "</b><span>" +
        (item.probs[item.pred] * 100).toFixed(1) + "% · " + SITE.t("true_lbl") + ": " + SITE.cname(item.true) + "</span></div>";
      var img = d.querySelector("img");
      var showingCam = false;
      d.addEventListener("click", function () {
        showingCam = !showingCam;
        img.src = showingCam ? item.cam : item.img;
      });
      box.appendChild(d);
    });
  }

  var CMP = window.__COMPARE || null;

  function tri(pc) {
    return '<span class="v">' + pc.precision.toFixed(2) + " / " + pc.recall.toFixed(2) + " / " + pc.f1.toFixed(2) + "</span>";
  }

  function renderCompare() {
    if (!CMP) return;
    var h = "<tr><th>" + SITE.t("col_model") + '</th><th class="num">' + SITE.t("col_params") +
      '</th><th class="num">' + SITE.t("col_acc") + '</th><th class="num">' + SITE.t("col_f1") + "</th>";
    for (var i = 0; i < 3; i++) h += '<th class="num pc">' + SITE.cname(i) + "</th>";
    h += "</tr>";
    CMP.models.forEach(function (m) {
      h += '<tr><td class="model"><span class="lbl-long">' + m.label[SITE.lang()] + '</span><span class="lbl-short">' + (m.short ? m.short[SITE.lang()] : m.label[SITE.lang()]) + "</span></td>" +
        '<td class="num"><span class="v">' + SITE.fmt(m.params) + "</span></td>" +
        '<td class="num"><span class="v">' + SITE.pct(m.accuracy) + "</span></td>" +
        '<td class="num"><span class="v">' + m.macro_f1.toFixed(3) + "</span></td>";
      m.per_class.forEach(function (pc) { h += '<td class="num pc">' + tri(pc) + "</td>"; });
      h += "</tr>";
    });
    $("cmpTable").innerHTML = h;
  }

  function renderCMs() {
    if (!CMP) return;
    var box = $("cms"); box.innerHTML = "";
    CMP.models.forEach(function (m) {
      var cm = m.confusion, maxv = 1;
      cm.forEach(function (r) { r.forEach(function (v) { if (v > maxv) maxv = v; }); });
      var h = "<h3>" + m.label[SITE.lang()] + '</h3><table class="cm"><tr><th></th>';
      for (var j = 0; j < 3; j++) h += "<th>" + SITE.t("sh" + j) + "</th>";
      h += "</tr>";
      for (var i = 0; i < 3; i++) {
        h += "<tr><th>" + SITE.t("sh" + i) + "</th>";
        for (var c = 0; c < 3; c++) {
          var v = cm[i][c], a = 0.1 + 0.8 * (v / maxv);
          var bg = i === c ? "rgba(15,111,104," + a.toFixed(2) + ")" : "rgba(160,29,29," + a.toFixed(2) + ")";
          var fg = a > 0.45 ? "#fff" : "#0e1726";
          h += '<td style="background:' + bg + ";color:" + fg + '">' + SITE.fmt(v) + "</td>";
        }
        h += "</tr>";
      }
      var d = document.createElement("div");
      d.className = "cmblock";
      d.innerHTML = h + "</table>";
      box.appendChild(d);
    });
  }

  function renderUncertain() {
    if (!CMP || !CMP.uncertain) return;
    var u = CMP.uncertain;
    $("uncStats").innerHTML =
      '<div class="stat"><b><span class="v">' + u.threshold.toFixed(2) + "</span></b><span>" + SITE.t("unc_thr") + "</span></div>" +
      '<div class="stat"><b><span class="v">' + SITE.pct(u.coverage) + "</span></b><span>" + SITE.t("unc_cov") + "</span></div>" +
      '<div class="stat"><b><span class="v">' + SITE.pct(u.answered_accuracy) + "</span></b><span>" + SITE.t("unc_acc") + "</span></div>" +
      '<div class="stat"><b><span class="v">' + SITE.fmt(u.n_below) + "</span></b><span>" + SITE.t("unc_below") + "</span></div>";
  }

  function render() {
    if (!M) return;
    renderFactline(); renderStats(); renderCM(); renderPerClass(); renderROC(); renderCurve(); renderGallery();
    renderCompare(); renderCMs(); renderUncertain();
  }
  SITE.onLang(render);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", render); else render();
})();
