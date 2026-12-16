/* Evaluation page: every figure is rendered from eval-data.js, which was written by the
   evaluation run itself (eval.py) on the 673 held-out test images. */
(function () {
  var E = window.__EVAL;
  var D = E.detail, B = D.browser, T = D.tl_mnv3;
  var COLS = ["#0f6f68", "#a01d1d", "#3f3d9e"];
  function $(id) { return document.getElementById(id); }
  function set(id, v) { var e = $(id); if (e) e.textContent = v; }

  var TXT = {
    ar: {
      kick: "التقييم الكامل", ttl: "كل رقم على الصفحة دي مقاس على 673 صورة اختبار",
      lede: "تقسيم على مستوى المريض، صفر مرضى مشتركين مع التدريب. الموديل الرابع (تعلّم انتقالي) اتدرب واتقاس في نفس الجلسة اللي كتبت الملف ده.",
      s1: "دقة الموديل الرابع", s1l: "على صور الاختبار",
      s2: "Macro F1", s2l: "الموديل الرابع",
      s3: "ECE", s3l: "خطأ المعايرة · أقل = أوثق",
      s4: "المعاملات", s4l: "MobileNetV3-Small",
      cmpT: "أربعة موديلات، نفس الاختبار", cmpN: "673 صورة · 12 حقبة · نفس التقسيم ونفس التحسين",
      colM: "الموديل", colP: "المعاملات", colA: "الدقة", colF: "Macro F1", colS: "القياس",
      bMeas: "مقاس هنا", bDoc: "موثّق", bBrowser: "في المتصفح",
      cmpNote: "الأرقام الثلاثة الأولى من تشغيلات المشروع الأصلية على نفس الصور. الموديل الرابع اتدرب واتقاس الآن بنفس البروتوكول.",
      cmT: "مصفوفة الالتباس لكل موديل", cmN: "الصفوف = الحقيقي · الأعمدة = التوقع",
      rocT1: "ROC · الموديل في المتصفح", rocT2: "ROC · الموديل الرابع",
      calT1: "المعايرة · الموديل في المتصفح", calT2: "المعايرة · الموديل الرابع",
      calN: "العمود الفاتح = الثقة اللي الموديل قالها · العمود الغامق = الدقة الفعلية في نفس الشريحة.",
      ece: "ECE", binA: "الثقة", binB: "الدقة الفعلية", binC: "صور",
      thrT: "عتبة الثقة: الكمية مقابل الدقة", thrN: "نسبة الصور اللي الموديل بيرد عليها، والدقة وسط اللي رد عليهم",
      thrT1: "العتبة", thrC: "نسبة الإجابة", thrA: "الدقة عند الإجابة", thrN2: "صور",
      cov: "نسبة الإجابة", accA: "الدقة عند الإجابة",
      cvT: "منحنى تدريب الموديل الرابع", cvN: "خسارة التدريب و Macro F1 على التحقق، 12 حقبة",
      cvL1: "خسارة التدريب", cvL2: "Macro F1 (تحقق)",
      thrPicked: "العتبة المختارة على التحقق", auc: "AUC"
    },
    en: {
      kick: "Full evaluation", ttl: "Every number on this page was measured on 673 test images",
      lede: "Patient-level split, zero patients shared with training. The fourth model (transfer learning) was trained and measured in the same run that wrote this file.",
      s1: "Fourth-model accuracy", s1l: "on the test images",
      s2: "Macro F1", s2l: "fourth model",
      s3: "ECE", s3l: "calibration error · lower is better",
      s4: "Parameters", s4l: "MobileNetV3-Small",
      cmpT: "Four models, one test set", cmpN: "673 images · 12 epochs · same split and augmentation",
      colM: "Model", colP: "Parameters", colA: "Accuracy", colF: "Macro F1", colS: "Source",
      bMeas: "measured here", bDoc: "documented", bBrowser: "in the browser",
      cmpNote: "The first three rows are the project's original runs on the same images. The fourth model was trained and measured now, with the same protocol.",
      cmT: "Confusion matrix for each model", cmN: "rows = true · columns = predicted",
      rocT1: "ROC · browser model", rocT2: "ROC · fourth model",
      calT1: "Calibration · browser model", calT2: "Calibration · fourth model",
      calN: "Light bar = the confidence the model claimed · dark bar = the accuracy it actually reached in that band.",
      ece: "ECE", binA: "Confidence", binB: "Actual accuracy", binC: "images",
      thrT: "Confidence threshold: coverage against accuracy", thrN: "The share of images the model answers, and its accuracy on the ones it answers",
      thrT1: "Threshold", thrC: "Answered", thrA: "Accuracy when answered", thrN2: "images",
      cov: "Answered", accA: "Accuracy when answered",
      cvT: "Fourth-model training curve", cvN: "Training loss and validation macro F1, 12 epochs",
      cvL1: "Training loss", cvL2: "Macro F1 (validation)",
      thrPicked: "Threshold picked on validation", auc: "AUC"
    }
  };
  function t(k) { var l = SITE.lang(); return (TXT[l] && TXT[l][k]) || k; }
  function pct(v) { return (v * 100).toFixed(1) + "%"; }
  function nf(v) { return SITE.fmt(v); }

  function renderText() {
    ["kick", "ttl", "lede"].forEach(function (k) { set(k, t(k)); });
    set("s1", pct(T.test.accuracy)); set("s1l", t("s1l"));
    set("s2", T.test.macro_f1.toFixed(3)); set("s2l", t("s2l"));
    set("s3", T.test.ece.toFixed(3)); set("s3l", t("s3l"));
    set("s4", (T.params / 1e6).toFixed(2) + "M"); set("s4l", t("s4l"));
    set("cmpT", t("cmpT")); set("cmpN", t("cmpN")); set("cmpNote", t("cmpNote"));
    set("cmT", t("cmT")); set("cmN", t("cmN"));
    set("rocT1", t("rocT1")); set("rocT2", t("rocT2"));
    set("calT1", t("calT1")); set("calT2", t("calT2"));
    set("calN1", t("calN")); set("calN2", t("calN"));
    set("thrT", t("thrT")); set("thrN", t("thrN"));
    set("cvT", t("cvT")); set("cvN", t("cvN"));
  }

  function renderCmp() {
    var h = "<tr><th>" + t("colM") + '</th><th class="num">' + t("colP") + '</th><th class="num">' +
      t("colA") + '</th><th class="num">' + t("colF") + '</th><th>' + t("colS") + "</th></tr>";
    E.models.slice().sort(function (a, b) { return b.accuracy - a.accuracy; }).forEach(function (m) {
      var badge = m.key === "tl_mnv3" ? '<span class="badge gold">' + t("bMeas") + "</span>"
        : '<span class="badge">' + t("bDoc") + "</span>";
      var extra = m.browser ? ' <span class="badge">' + t("bBrowser") + "</span>" : "";
      h += "<tr><td class=\"model\">" + (m.label[SITE.lang()] || m.label.en) + "</td>" +
        '<td class="num"><span class="v">' + nf(m.params) + "</span></td>" +
        '<td class="num"><span class="v">' + pct(m.accuracy) + "</span></td>" +
        '<td class="num"><span class="v">' + m.macro_f1.toFixed(3) + "</span></td>" +
        "<td>" + badge + extra + "</td></tr>";
    });
    $("cmpTable2").innerHTML = h;
  }

  function cmHTML(cm, title) {
    var maxv = 1, i, j;
    for (i = 0; i < 3; i++) for (j = 0; j < 3; j++) if (cm[i][j] > maxv) maxv = cm[i][j];
    var h = "<h3>" + title + "</h3><table class=\"cm\"><tr><th class=\"corner\"></th>";
    for (j = 0; j < 3; j++) h += "<th>" + SITE.t("sh" + j) + "</th>";
    h += "</tr>";
    for (i = 0; i < 3; i++) {
      h += "<tr><th>" + SITE.t("sh" + i) + "</th>";
      for (j = 0; j < 3; j++) {
        var v = cm[i][j], a = 0.08 + 0.72 * (v / maxv);
        var bg = i === j ? "rgba(15,111,104," + a.toFixed(2) + ")" : "rgba(160,29,29," + (a * 0.9).toFixed(2) + ")";
        var fg = a > 0.42 ? "#fff" : "#0e1726";
        h += '<td style="background:' + bg + ";color:" + fg + '">' + nf(v) + "</td>";
      }
      h += "</tr>";
    }
    return h + "</table>";
  }
  function renderCM() {
    var box = $("cms2"); box.innerHTML = "";
    E.models.forEach(function (m) {
      var d = document.createElement("div"); d.className = "cmblock";
      d.innerHTML = cmHTML(m.confusion, (m.short[SITE.lang()] || m.short.en) + " · " + pct(m.accuracy));
      box.appendChild(d);
    });
  }

  function axes(W, H, pad, xl, yl) {
    var s = "";
    for (var g = 0; g <= 4; g++) {
      var y = pad + (H - 2 * pad) * g / 4;
      s += '<line x1="' + pad + '" y1="' + y.toFixed(1) + '" x2="' + (W - pad) + '" y2="' + y.toFixed(1) + '" stroke="#f1f3f6"/>';
    }
    s += '<line x1="' + pad + '" y1="' + (H - pad) + '" x2="' + (W - pad) + '" y2="' + (H - pad) + '" stroke="#e2e6ec"/>';
    s += '<line x1="' + pad + '" y1="' + pad + '" x2="' + pad + '" y2="' + (H - pad) + '" stroke="#e2e6ec"/>';
    s += '<text x="' + (W / 2) + '" y="' + (H - 7) + '" font-size="9.5" fill="#6d7885" text-anchor="middle">' + xl + "</text>";
    s += '<text x="11" y="' + (H / 2) + '" font-size="9.5" fill="#6d7885" transform="rotate(-90 11 ' + (H / 2) + ')" text-anchor="middle">' + yl + "</text>";
    return s;
  }

  function renderROC(el, legendEl, roc) {
    var W = 340, H = 230, pad = 34;
    var s = axes(W, H, pad, "FPR", "TPR");
    s += '<line x1="' + pad + '" y1="' + (H - pad) + '" x2="' + (W - pad) + '" y2="' + pad + '" stroke="#cdd5df" stroke-dasharray="3 3"/>';
    roc.forEach(function (rc, i) {
      var pts = rc.fpr.map(function (f, k) {
        return (pad + f * (W - 2 * pad)).toFixed(1) + "," + ((H - pad) - rc.tpr[k] * (H - 2 * pad)).toFixed(1);
      }).join(" ");
      s += '<polyline fill="none" stroke="' + COLS[i] + '" stroke-width="1.9" stroke-linejoin="round" points="' + pts + '"/>';
    });
    $(el).innerHTML = s;
    var leg = $(legendEl); leg.innerHTML = "";
    roc.forEach(function (rc, i) {
      var sp = document.createElement("span");
      sp.innerHTML = '<i class="sq" style="background:' + COLS[i] + '"></i>' + SITE.cname(i) + " · " + t("auc") + " " + rc.auc.toFixed(3);
      leg.appendChild(sp);
    });
  }

  function renderCal(el, legendEl, bins) {
    var W = 340, H = 230, pad = 34, bw = (W - 2 * pad) / bins.length;
    var s = axes(W, H, pad, t("binA"), t("binB"));
    s += '<line x1="' + pad + '" y1="' + (H - pad) + '" x2="' + (W - pad) + '" y2="' + pad + '" stroke="#cdd5df" stroke-dasharray="3 3"/>';
    bins.forEach(function (b, i) {
      if (!b.n) return;
      var x = pad + i * bw + bw * 0.12, w = bw * 0.34;
      var yc = (H - pad) - b.conf * (H - 2 * pad), ya = (H - pad) - b.acc * (H - 2 * pad);
      s += '<rect x="' + x.toFixed(1) + '" y="' + yc.toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + ((H - pad) - yc).toFixed(1) + '" fill="#cfd8e3" rx="1.5"/>';
      s += '<rect x="' + (x + w + 1).toFixed(1) + '" y="' + ya.toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + ((H - pad) - ya).toFixed(1) + '" fill="#0f6f68" rx="1.5"/>';
    });
    $(el).innerHTML = s;
    var leg = $(legendEl);
    leg.innerHTML = '<span><i class="sq" style="background:#cfd8e3"></i>' + t("binA") + '</span><span><i class="sq" style="background:#0f6f68"></i>' + t("binB") + "</span>";
  }

  function renderThr() {
    var W = 640, H = 250, pad = 40;
    var tab = T.threshold_table, s = "";
    var maxAcc = 1;
    s += axes(W, H, pad, t("thrT1"), t("accA"));
    // coverage bars
    var n = tab.length, bw = (W - 2 * pad) / n;
    tab.forEach(function (r, i) {
      var x = pad + i * bw + bw * 0.15, h = r.coverage * (H - 2 * pad);
      s += '<rect x="' + x.toFixed(1) + '" y="' + ((H - pad) - h).toFixed(1) + '" width="' + (bw * 0.7).toFixed(1) + '" height="' + h.toFixed(1) + '" fill="#eef4f4" rx="1.5"/>';
    });
    // accuracy line
    var pts = [];
    tab.forEach(function (r, i) {
      if (r.acc === null) return;
      pts.push((pad + i * bw + bw / 2).toFixed(1) + "," + ((H - pad) - r.acc * (H - 2 * pad)).toFixed(1));
    });
    s += '<polyline fill="none" stroke="#0f6f68" stroke-width="2" points="' + pts.join(" ") + '"/>';
    // chosen threshold marker
    var idx = 0, bestd = 9;
    tab.forEach(function (r, i) { var d = Math.abs(r.t - (T.thr || 0.9)); if (d < bestd) { bestd = d; idx = i; } });
    var mx = pad + idx * bw + bw / 2;
    s += '<line x1="' + mx.toFixed(1) + '" y1="' + pad + '" x2="' + mx.toFixed(1) + '" y2="' + (H - pad) + '" stroke="#a8854f" stroke-width="1.4" stroke-dasharray="4 3"/>';
    s += '<text x="' + (mx + 6).toFixed(1) + '" y="' + (pad + 12) + '" font-size="10" fill="#7d6234">' + (T.thr || 0.9) + "</text>";
    $("thrChart").innerHTML = s;
    $("thrL").innerHTML = '<span><i class="sq" style="background:#eef4f4"></i>' + t("cov") + '</span><span><i style="background:#0f6f68"></i>' + t("accA") + '</span><span><i style="background:#a8854f"></i>' + t("thrPicked") + " · " + (T.thr || 0.9) + "</span>";
    var h = "<tr><th>" + t("thrT1") + '</th><th class="num">' + t("thrC") + '</th><th class="num">' + t("thrA") + '</th><th class="num">' + t("thrN2") + "</th></tr>";
    [0.5, 0.6, 0.7, 0.8, 0.9].forEach(function (tv) {
      var r = tab.reduce(function (a, b) { return Math.abs(b.t - tv) < Math.abs(a.t - tv) ? b : a; });
      h += '<tr><td><span class="v">' + r.t.toFixed(2) + '</span></td><td class="num"><span class="v">' + pct(r.coverage) +
        '</span></td><td class="num"><span class="v">' + (r.acc === null ? "—" : pct(r.acc)) +
        '</span></td><td class="num"><span class="v">' + nf(r.n) + "</span></td></tr>";
    });
    $("thrTable").innerHTML = h;
  }

  function renderCurve() {
    var cv = T.curve || []; if (!cv.length) return;
    var W = 640, H = 240, pad = 40, s = "";
    var maxL = Math.max.apply(null, cv.map(function (r) { return r.train_loss; }));
    s += axes(W, H, pad, "epoch", t("cvL1"));
    function line(key, maxv, col) {
      var pts = cv.map(function (r, i) {
        var x = pad + (W - 2 * pad) * (i / Math.max(1, cv.length - 1));
        return x.toFixed(1) + "," + ((H - pad) - (r[key] / maxv) * (H - 2 * pad)).toFixed(1);
      }).join(" ");
      return '<polyline fill="none" stroke="' + col + '" stroke-width="2" points="' + pts + '"/>';
    }
    s += line("train_loss", maxL, "#a01d1d");
    s += line("val_macro_f1", 1, "#0f6f68");
    $("curve2").innerHTML = s;
    $("cvL").innerHTML = '<span><i style="background:#a01d1d"></i>' + t("cvL1") + '</span><span><i style="background:#0f6f68"></i>' + t("cvL2") + "</span>";
  }

  function renderAll() {
    renderText(); renderCmp(); renderCM();
    renderROC("roc1", "rocL1", B.test.roc);
    renderROC("roc2", "rocL2", T.test.roc);
    renderCal("cal1", "calL1", B.test.bins);
    renderCal("cal2", "calL2", T.test.bins);
    renderThr(); renderCurve();
  }
  renderAll();
  SITE.onLang(renderAll);
})();
