/* Results page: every panel is rendered from the run's own metrics file. */
(function () {
  var M = window.__METRICS, G = window.__GALLERY || [], RUN = window.__RUN || {};
  function $(id) { return document.getElementById(id); }

  function renderStats() {
    $("mAcc").textContent = SITE.pct(M.accuracy);
    $("mF1").textContent = SITE.pct(M.macro_f1);
    $("mTest").textContent = SITE.fmt(M.n_test);
    var aucs = M.roc.map(function (r) { return r.auc; });
    $("mAuc").textContent = "AUC " + Math.min.apply(null, aucs).toFixed(3) + "–" + Math.max.apply(null, aucs).toFixed(3);
  }

  function renderCM() {
    var cm = M.confusion, tb = $("cmTable"), html = "<tr><th></th>";
    for (var j = 0; j < 3; j++) html += "<th>" + SITE.cname(j) + "</th>";
    html += "</tr>";
    var maxv = 1;
    for (var i = 0; i < 3; i++) for (var j2 = 0; j2 < 3; j2++) if (cm[i][j2] > maxv) maxv = cm[i][j2];
    for (var r = 0; r < 3; r++) {
      html += "<tr><th>" + SITE.cname(r) + "</th>";
      for (var c = 0; c < 3; c++) {
        var v = cm[r][c], a = 0.12 + 0.78 * (v / maxv);
        var bg = r === c ? "rgba(15,118,110," + a.toFixed(2) + ")" : "rgba(185,28,28," + a.toFixed(2) + ")";
        var fg = a > 0.5 ? "#fff" : "#0f172a";
        html += '<td style="background:' + bg + ';color:' + fg + '">' + SITE.fmt(v) + "</td>";
      }
      html += "</tr>";
    }
    tb.innerHTML = html;
    $("cmNote").textContent = SITE.t("cm_note");
  }

  function renderPerClass() {
    var box = $("perClass"); box.innerHTML = "";
    M.per_class.forEach(function (pc, i) {
      var d = document.createElement("div"); d.className = "bar";
      d.innerHTML = '<div class="row"><span>' + SITE.cname(i) + '</span><span>F1 ' + (pc.f1 * 100).toFixed(1) + '%</span></div>' +
        '<div class="track"><div class="fill" style="width:' + (pc.f1 * 100).toFixed(1) + '%"></div></div>';
      box.appendChild(d);
    });
    var tb = $("pcTable");
    var html = "<tr><th>" + SITE.t("class_tbl") + "</th><th>" + SITE.t("precision") + "</th><th>" + SITE.t("recall") + "</th><th>" + SITE.t("f1") + "</th><th>" + SITE.t("support") + "</th></tr>";
    M.per_class.forEach(function (pc, i) {
      html += "<tr><td><b>" + SITE.cname(i) + "</b></td><td>" + (pc.precision * 100).toFixed(1) + "%</td><td>" + (pc.recall * 100).toFixed(1) + "%</td><td>" + (pc.f1 * 100).toFixed(1) + "%</td><td>" + SITE.fmt(pc.support) + "</td></tr>";
    });
    tb.innerHTML = html;
  }

  function renderROC() {
    var svg = $("rocChart"), W = 340, H = 220, pad = 34;
    var s = '<rect x="0" y="0" width="340" height="220" fill="#fff"/>';
    s += '<line x1="' + pad + '" y1="' + (H - pad) + '" x2="' + (W - pad) + '" y2="' + (H - pad) + '" stroke="#dbe4ee"/>';
    s += '<line x1="' + pad + '" y1="' + pad + '" x2="' + pad + '" y2="' + (H - pad) + '" stroke="#dbe4ee"/>';
    s += '<line x1="' + pad + '" y1="' + (H - pad) + '" x2="' + (W - pad) + '" y2="' + pad + '" stroke="#cbd5e1" stroke-dasharray="4 4"/>';
    var cols = ["#0f766e", "#b45309", "#7c3aed"];
    M.roc.forEach(function (rc, i) {
      var pts = rc.fpr.map(function (f, k) {
        var x = pad + f * (W - 2 * pad), y = (H - pad) - rc.tpr[k] * (H - 2 * pad);
        return x.toFixed(1) + "," + y.toFixed(1);
      }).join(" ");
      s += '<polyline fill="none" stroke="' + cols[i] + '" stroke-width="2" points="' + pts + '"/>';
    });
    s += '<text x="' + (W / 2) + '" y="' + (H - 8) + '" font-size="10" fill="#5b6b7c" text-anchor="middle">False positive rate</text>';
    s += '<text x="12" y="' + (H / 2) + '" font-size="10" fill="#5b6b7c" transform="rotate(-90 12 ' + (H / 2) + ')" text-anchor="middle">True positive rate</text>';
    svg.innerHTML = s;
    var leg = $("rocLegend"); leg.innerHTML = "";
    M.roc.forEach(function (rc, i) {
      var sp = document.createElement("span");
      sp.innerHTML = '<span style="display:inline-block;width:10px;height:10px;border-radius:2px;background:' + cols[i] + ';margin-inline-end:5px"></span>' +
        SITE.cname(i) + " · AUC " + rc.auc.toFixed(3);
      leg.appendChild(sp);
    });
  }

  function renderCurve() {
    var cv = M.curve; if (!cv || !cv.length) return;
    var svg = $("curveChart"), W = 340, H = 220, pad = 34;
    var maxL = Math.max.apply(null, cv.map(function (r) { return r.train_loss; }));
    var s = '<rect x="0" y="0" width="340" height="220" fill="#fff"/>';
    s += '<line x1="' + pad + '" y1="' + (H - pad) + '" x2="' + (W - pad) + '" y2="' + (H - pad) + '" stroke="#dbe4ee"/>';
    s += '<line x1="' + pad + '" y1="' + pad + '" x2="' + pad + '" y2="' + (H - pad) + '" stroke="#dbe4ee"/>';
    function pts(key, max) {
      return cv.map(function (r, i) {
        var x = pad + (cv.length === 1 ? 0.5 : i / (cv.length - 1)) * (W - 2 * pad);
        var y = (H - pad) - (r[key] / max) * (H - 2 * pad);
        return x.toFixed(1) + "," + y.toFixed(1);
      }).join(" ");
    }
    s += '<polyline fill="none" stroke="#b91c1c" stroke-width="2" points="' + pts("train_loss", maxL) + '"/>';
    s += '<polyline fill="none" stroke="#0f766e" stroke-width="2" stroke-dasharray="5 4" points="' + pts("val_acc", 1) + '"/>';
    s += '<text x="' + (W / 2) + '" y="' + (H - 8) + '" font-size="10" fill="#5b6b7c" text-anchor="middle">epoch</text>';
    svg.innerHTML = s;
  }

  function renderGallery() {
    var box = $("gal"); box.innerHTML = "";
    G.forEach(function (item) {
      var d = document.createElement("div"); d.className = "gcard";
      d.innerHTML = '<img src="' + item.img + '" alt="test-set chest x-ray"><span class="tag ' + (item.correct ? "ok" : "no") + '">' +
        (item.correct ? SITE.t("correct") : SITE.t("wrong")) + "</span>" +
        '<div class="cap">' + SITE.t("trueLbl") + ": " + SITE.cname(item.true) + "<br>" + SITE.t("predLbl") + ": " + SITE.cname(item.pred) + " · " + (item.probs[item.pred] * 100).toFixed(1) + "%</div>";
      var img = d.querySelector("img");
      var showingCam = false;
      d.addEventListener("click", function () {
        showingCam = !showingCam;
        img.src = showingCam ? item.cam : item.img;
        d.classList.toggle("cam", showingCam);
      });
      box.appendChild(d);
    });
  }

  function renderRun() {
    var li = SITE.lang() === "ar" ? 0 : 1;
    var rows = (RUN.fields || []).map(function (f) {
      return "<p><b>" + f[li] + ":</b> " + f[2] + "</p>";
    }).join("");
    $("runbox").innerHTML = rows;
  }

  function renderReadNote() {
    var el = document.querySelector('[data-i18n="read_body"]');
    if (!el || !M.int8) return;
    el.textContent = SITE.t("read_body")
      .replace("{{acc}}", SITE.pct(M.accuracy))
      .replace("{{i8}}", SITE.pct(M.int8.accuracy))
      .replace("{{n}}", SITE.fmt(M.n_test));
  }

  function render() {
    if (!M) return;
    renderReadNote();
    renderStats(); renderCM(); renderPerClass(); renderROC(); renderCurve(); renderGallery(); renderRun();
  }
  SITE.onLang(render);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", render); else render();
})();
