/* Shared: language switch, class names, number formatting, dataset credit. */
(function () {
  var CLS = ["NORMAL", "BACTERIAL_PNEUMONIA", "VIRAL_PNEUMONIA"];
  var CLASSNAME = {
    ar: { NORMAL: "رئة سليمة", BACTERIAL_PNEUMONIA: "التهاب رئوي بكتيري", VIRAL_PNEUMONIA: "التهاب رئوي فيروسي" },
    en: { NORMAL: "Normal", BACTERIAL_PNEUMONIA: "Bacterial pneumonia", VIRAL_PNEUMONIA: "Viral pneumonia" }
  };
  var I18N = {
    ar: {
      brand: "أشعة الصدر",
      nav_tool: "الأداة", nav_results: "النتائج", nav_model: "الموديل",
      notice: "مشروع تعليمي، مش جهاز طبي ومش بديل عن تشخيص الطبيب.",
      /* tool */
      tool_title: "تصنيف أشعة الصدر",
      drop_hint: "اسحب صورة الأشعة هنا أو اضغط للاختيار",
      drop_sub: "JPG أو PNG · يمكن اختيار أكثر من صورة",
      samples_lbl: "أمثلة", count_lbl: "الصور", clear: "مسح الكل",
      analysing: "جاري التحليل...", errImg: "مش قادر أقرا الصورة دي.",
      true_lbl: "الحقيقي", cam_lbl: "CAM", remove: "إزالة",
      /* results */
      accLbl: "الدقة الكلية", macroF1: "متوسط F1", testImages: "صور الاختبار", aucLbl: "AUC · فئة مقابل الباقي",
      factline: "تقسيم على مستوى المريض · {{n}} صورة اختبار · صفر مرضى مشتركين مع التدريب",
      cm_title: "مصفوفة الالتباس · الموديل في المتصفح", cm_corner: "الحقيقي ↓ / التوقع →",
      pc_detail: "لكل فئة · الموديل في المتصفح", class_tbl: "الفئة",
      precision: "Precision", recall: "Recall", f1: "F1", support: "صور",
      roc_title: "ROC · فئة مقابل الباقي", curve_title: "منحنى التدريب",
      legTrain: "خسارة التدريب", legVal: "دقة التحقق",
      gal_title: "أمثلة من مجموعة الاختبار",
      cmp_title: "مقارنة الموديلات", cmp_note: "نفس 673 صورة اختبار · 12 حقبة · P / R / F1",
      cm_all_title: "مصفوفة الالتباس", unc_title: "الحد الأدنى للثقة",
      unc_thr: "الحد", unc_cov: "نسبة الإجابة", unc_acc: "الدقة عند الإجابة", unc_below: "صور تحت الحد",
      col_model: "الموديل", col_params: "المعاملات", col_acc: "الدقة", col_f1: "Macro F1",
      sh0: "سليمة", sh1: "بكتيري", sh2: "فيروسي",
      uncertain: "غير واثق", uncertain_hint: "الثقة أقل من الحد، راجع طبيب.",
      /* model */
      sec_dataset: "الداتا سيت", sec_split: "التقسيم", sec_pre: "التجهيز",
      sec_aug: "التحسين", sec_arch: "المعمارية", sec_train: "التدريب", sec_browser: "التشغيل في المتصفح",
      f_total: "صور", f_classes: "فئات", f_patients: "مرضى", f_split: "تدريب / تحقق / اختبار",
      ds_normal: "سليمة", ds_bact: "بكتيري", ds_viral: "فيروسي",
      ds_multi: "مرضى عندهم أكثر من صورة",
      sp_train: "تدريب", sp_val: "تحقق", sp_test: "اختبار",
      sp_shared: "مرضى مشتركين بين التدريب والاختبار",
      pre_gray: "تحويل لرمادي", pre_letter: "Letterbox", pre_mean: "المتوسط (تدريب)", pre_std: "الانحراف (تدريب)",
      aug_flip: "قلب أفقي", aug_rot: "دوران", aug_scale: "تكبير", aug_trans: "إزاحة",
      aug_bright: "سطوع وتباين", aug_erase: "مسح عشوائي",
      val_yes: "نعم", val_random: "عشوائي",
      tbl_layer: "الطبقة", tbl_out: "الخرج", tbl_params: "المعاملات", tbl_total: "الإجمالي",
      k_opt: "المُحسِّن", k_lr: "معدل التعلّم", k_wd: "وزن التناقص", k_bs: "حجم الدفعة",
      k_ep: "الحقبات", k_seed: "البذرة", k_input: "المدخل", k_params: "المعاملات",
      bk1: "صور الاختبار", bk2: "دقة float", bk3: "دقة int8", bk4: "حجم الأوزان",
      /* credit */
      credits_link: "مصدر الصور والترخيص", credits_title: "مصدر الصور والترخيص",
      nav_eval: "التقييم", nav_ethics: "الأخلاقيات"
    },
    en: {
      brand: "Chest X-ray",
      nav_tool: "Tool", nav_results: "Results", nav_model: "Model",
      notice: "Educational project. Not a medical device and not a substitute for a doctor's diagnosis.",
      tool_title: "Chest X-ray classification",
      drop_hint: "Drop an X-ray here, or click to choose",
      drop_sub: "JPG or PNG · several images allowed",
      samples_lbl: "Examples", count_lbl: "Images", clear: "Clear all",
      analysing: "Analysing...", errImg: "Could not read that image.",
      true_lbl: "true", cam_lbl: "CAM", remove: "Remove",
      accLbl: "Overall accuracy", macroF1: "Macro F1", testImages: "Test images", aucLbl: "AUC · one class vs rest",
      factline: "Patient-level split · {{n}} test images · 0 patients shared with training",
      cm_title: "Confusion matrix · browser model", cm_corner: "true ↓ / predicted →",
      pc_detail: "Per class · browser model", class_tbl: "Class",
      precision: "Precision", recall: "Recall", f1: "F1", support: "Images",
      roc_title: "ROC · one class vs rest", curve_title: "Training curve",
      legTrain: "training loss", legVal: "validation accuracy",
      gal_title: "Test-set examples",
      cmp_title: "Model comparison", cmp_note: "Same 673 test images · 12 epochs · P / R / F1",
      cm_all_title: "Confusion matrices", unc_title: "Confidence threshold",
      unc_thr: "Threshold", unc_cov: "Answered", unc_acc: "Accuracy when answered", unc_below: "Below threshold",
      col_model: "Model", col_params: "Parameters", col_acc: "Accuracy", col_f1: "Macro F1",
      sh0: "Normal", sh1: "Bact", sh2: "Viral",
      uncertain: "Not confident", uncertain_hint: "Below the confidence threshold. Refer to a specialist.",
      sec_dataset: "Dataset", sec_split: "Split", sec_pre: "Preprocessing",
      sec_aug: "Augmentation", sec_arch: "Architecture", sec_train: "Training", sec_browser: "In the browser",
      f_total: "images", f_classes: "classes", f_patients: "patients", f_split: "train / val / test",
      ds_normal: "Normal", ds_bact: "Bacterial", ds_viral: "Viral",
      ds_multi: "Patients with more than one image",
      sp_train: "Training", sp_val: "Validation", sp_test: "Test",
      sp_shared: "Patients shared between training and test",
      pre_gray: "Grayscale", pre_letter: "Letterbox", pre_mean: "Mean (training set)", pre_std: "Std (training set)",
      aug_flip: "Horizontal flip", aug_rot: "Rotation", aug_scale: "Scale", aug_trans: "Translation",
      aug_bright: "Brightness and contrast", aug_erase: "Random erasing",
      val_yes: "yes", val_random: "random",
      tbl_layer: "Layer", tbl_out: "Output", tbl_params: "Parameters", tbl_total: "Total",
      k_opt: "Optimiser", k_lr: "Learning rate", k_wd: "Weight decay", k_bs: "Batch size",
      k_ep: "Epochs", k_seed: "Seed", k_input: "Input", k_params: "Parameters",
      bk1: "Test images", bk2: "float accuracy", bk3: "int8 accuracy", bk4: "Weights file",
      credits_link: "Image credits and licence", credits_title: "Image credits and licence",
      nav_eval: "Evaluation", nav_ethics: "Ethics"
    }
  };
  var lang = "ar";
  var listeners = [];
  function t(k) { return (I18N[lang] && I18N[lang][k]) || k; }
  function cname(i) { return CLASSNAME[lang][CLS[i]]; }
  function fmt(n) { return Number(n).toLocaleString("en-US"); }
  function pct(v, d) { return (v * 100).toFixed(d === undefined ? 1 : d) + "%"; }
  function apply() {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      var k = el.getAttribute("data-i18n");
      if (I18N[lang][k]) el.textContent = I18N[lang][k];
    });
    var lb = document.getElementById("langLabel");
    if (lb) lb.textContent = lang === "ar" ? "English" : "العربية";
    listeners.forEach(function (fn) { try { fn(lang); } catch (e) { } });
  }
  function setLang(l) {
    lang = l;
    try { localStorage.setItem("ccs_lang", l); } catch (e) { }
    apply();
  }
  function navScroll() {
    var hdr = document.querySelector(".hdr"); if (!hdr) return;
    var last = window.scrollY;
    window.addEventListener("scroll", function () {
      var y = window.scrollY;
      if (y > last && y > 120) hdr.classList.add("hide");
      else if (y < last - 4) hdr.classList.remove("hide");
      last = y;
    }, { passive: true });
  }
  function init() {
    navScroll();
    var qs = new URLSearchParams(location.search);
    var stored = null;
    try { stored = localStorage.getItem("ccs_lang"); } catch (e) { }
    if (qs.get("lang") === "en" || qs.get("lang") === "ar") lang = qs.get("lang");
    else if (stored === "en" || stored === "ar") lang = stored;
    var btn = document.getElementById("langBtn");
    if (btn) btn.addEventListener("click", function () { setLang(lang === "ar" ? "en" : "ar"); });
    apply();
  }
  window.SITE = {
    t: t, cname: cname, fmt: fmt, pct: pct, CLS: CLS,
    lang: function () { return lang; },
    setLang: setLang,
    onLang: function (fn) { listeners.push(fn); },
    init: init
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
