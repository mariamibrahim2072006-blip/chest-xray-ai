/* Model page: specification tables, all values from the run files. */
(function () {
  var M = window.__METRICS || {}, R = window.__RUN || {}, AR = window.__ARCH || {}, F = window.__FILL || {};
  function $(id) { return document.getElementById(id); }

  function rows(host, list) {
    host.innerHTML = list.map(function (p) {
      return "<tr><td>" + p[0] + '</td><td><span class="v">' + p[1] + "</span></td></tr>";
    }).join("");
  }

  function kv(host, list) {
    host.innerHTML = list.map(function (p) {
      return "<div><span>" + p[0] + "</span><b>" + p[1] + "</b></div>";
    }).join("");
  }

  function render() {
    var T = SITE.t;
    $("facts").innerHTML =
      '<div class="stat"><b>' + F.total + '</b><span>' + T("f_total") + '</span></div>' +
      '<div class="stat"><b>' + F.classes + '</b><span>' + T("f_classes") + '</span></div>' +
      '<div class="stat"><b>' + F.patients + '</b><span>' + T("f_patients") + '</span></div>' +
      '<div class="stat"><b style="direction:ltr;unicode-bidi:isolate">' + F.splitsum + '</b><span>' + T("f_split") + '</span></div>';

    rows($("dsTable"), [
      [T("ds_normal"), F.pc0],
      [T("ds_bact"), F.pc1],
      [T("ds_viral"), F.pc2],
      [T("f_patients"), F.patients],
      [T("ds_multi"), F.multi]
    ]);

    rows($("splitTable"), [
      [T("sp_train"), F.train],
      [T("sp_val"), F.val],
      [T("sp_test"), F.test],
      [T("sp_shared"), "0"]
    ]);

    rows($("preTable"), [
      [T("pre_gray"), T("val_yes")],
      [T("pre_letter"), "128 × 128"],
      [T("pre_mean"), F.mean],
      [T("pre_std"), F.std]
    ]);

    rows($("augTable"), [
      [T("aug_flip"), "50%"],
      [T("aug_rot"), "±10°"],
      [T("aug_scale"), "0.92 – 1.08"],
      [T("aug_trans"), "±6%"],
      [T("aug_bright"), T("val_random")],
      [T("aug_erase"), "25%"]
    ]);

    var tb = $("archTable");
    var html = "<tr><th>" + T("tbl_layer") + '</th><th class="num">' + T("tbl_out") + '</th><th class="num">' + T("tbl_params") + "</th></tr>";
    (AR.layers || []).forEach(function (l) {
      html += "<tr><td>" + l[0] + '</td><td class="num"><span class="v">' + l[1] + '</span></td><td class="num"><span class="v">' + l[2] + "</span></td></tr>";
    });
    html += "<tr><td><b>" + T("tbl_total") + '</b></td><td class="num"></td><td class="num"><b><span class="v">' + AR.total + "</span></b></td></tr>";
    tb.innerHTML = html;

    kv($("trainKv"), [
      [T("k_opt"), "AdamW"],
      [T("k_lr"), F.lr],
      [T("k_wd"), F.wd],
      [T("k_bs"), F.bs],
      [T("k_ep"), F.epochs],
      [T("k_seed"), String(R.seed || "")],
      [T("k_input"), "1 × 128 × 128"],
      [T("k_params"), R.params]
    ]);

    kv($("browserKv"), [
      [T("bk1"), F.test],
      [T("bk2"), F.floatacc],
      [T("bk3"), F.int8acc],
      [T("bk4"), F.filesize]
    ]);
  }
  SITE.onLang(render);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", render); else render();
})();
