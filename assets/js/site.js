/* Shared UI: language, navigation state, class names, small helpers. */
(function () {
  var CLS = ["NORMAL", "BACTERIAL_PNEUMONIA", "VIRAL_PNEUMONIA"];
  var CLASSNAME = {
    ar: { NORMAL: "رئة سليمة", BACTERIAL_PNEUMONIA: "التهاب رئوي بكتيري", VIRAL_PNEUMONIA: "التهاب رئوي فيروسي" },
    en: { NORMAL: "Normal", BACTERIAL_PNEUMONIA: "Bacterial pneumonia", VIRAL_PNEUMONIA: "Viral pneumonia" }
  };
  var I18N = {
    ar: {
      brand: "تشخيص أشعة الصدر",
      nav_home: "الرئيسية", nav_demo: "جرّب الموديل", nav_model: "طريقة العمل", nav_results: "النتائج",
      foot1: "مشروع مادة CCS · كلية الذكاء الاصطناعي، جامعة الدلتا للعلوم والتكنولوجيا",
      foot2: "أداة تعليمية لعرض المشروع، مش جهاز طبي ومش بديل عن تشخيص الطبيب.",
      /* home */
      title: "تشخيص أشعة الصدر بالذكاء الاصطناعي",
      lede: "موديل تعلّم عميق يفرّق بين الرئة السليمة والالتهاب الرئوي البكتيري والفيروسي من صورة أشعة صدر واحدة، ويعمل بالكامل داخل المتصفح.",
      badge1: "3 فئات تشخيص", badge2: "يعمل في المتصفح بدون سيرفر", badge3: "تقييم على مرضى لم يرهم الموديل",
      cta_demo: "جرّب الموديل بنفسك", cta_results: "شوف النتائج الكاملة",
      stat_images: "صورة أشعة في الداتا سيت", stat_acc: "دقة الموديل على بيانات الاختبار",
      stat_f1: "متوسط F1", stat_params: "عدد معاملات الشبكة",
      what_title: "إيه اللي موجود في الموقع",
      what_hint: "ثلاث صفحات: تجربة الموديل، شرح طريقة عمله، ونتائج التقييم.",
      f1_t: "جرّب الموديل", f1_d: "ارفع صورة أو أكثر من صور أشعة الصدر، أو اختار صور من مجموعة الاختبار، وشوف التشخيص مع نسبة الثقة وخريطة الانتباه لكل صورة.", f1_go: "افتح صفحة التجربة ←",
      f2_t: "طريقة عمل الموديل", f2_d: "الداتا سيت، خطوات التجهيز والتقسيم، معمارية الشبكة، إعدادات التدريب، وطريقة تشغيل الموديل جوه المتصفح بالتفصيل.", f2_go: "افتح الشرح ←",
      f3_t: "النتائج والتقييم", f3_d: "مصفوفة الالتباس، الدقة لكل فئة، منحنى ROC ومساحة تحت المنحنى، منحنى التدريب، وأمثلة من مجموعة الاختبار بخريطة انتباه حقيقية.", f3_go: "افتح النتائج ←",
      pipe_title: "الطريق من الصورة للتشخيص",
      pipe_hint: "أربع خطوات، كلها موثّقة في صفحات الموقع.",
      p1_t: "الداتا سيت", p1_d: "صور أشعة صدر بثلاث فئات، مقسومة على مستوى المريض.",
      p2_t: "التجهيز", p2_d: "تحويل لرمادي، قص وتكبير 128×128، ومعايرة القيم.",
      p3_t: "الشبكة", p3_d: "شبكة التفافات صغيرة مدرّبة من الصفر على المعالج.",
      p4_t: "التشغيل", p4_d: "أوزان مضغوطة تعمل بـ JavaScript داخل المتصفح.",
      /* demo */
      demo_title: "جرّب الموديل بنفسك",
      demo_lede: "ارفع صورة واحدة أو عدة صور مع بعض. كل صورة بتتحلل لوحدها، والنتيجة بتظهر مع نسبة الثقة وخريطة الانتباه. الموديل بيشتغل جوه المتصفح، مفيش صور بتطلع من جهازك.",
      up_title: "رفع الصور",
      dropHint: "اسحب صور الأشعة هنا أو اضغط للاختيار",
      dropSub: "JPG أو PNG · يمكن اختيار أكثر من صورة مع بعض",
      samplesTitle: "أو اضغط على صورة من مجموعة الاختبار لإضافتها:",
      clear: "مسح الكل", count: "عدد الصور", analysed: "تم تحليلها",
      flagged: "التهاب رئوي", normal: "سليمة",
      analysing: "جاري التحليل...",
      conf: "الثقة", trueLbl: "الحقيقي", predLbl: "التوقع", correct: "صح", wrong: "غلط",
      camIn: "الصورة بعد المعالجة", camOut: "خريطة الانتباه (CAM)",
      camNote: "المناطق الحمراء هي اللي الموديل اعتمد عليها في القرار.",
      resTitle: "النتيجة", noImage: "لسه مفيش صورة", noImageSub: "ارفع صورة أشعة وهتظهر النتيجة هنا",
      errImg: "مش قادر أقرا الصورة دي، جرّب صورة تانية.",
      remove: "إزالة", showCam: "خريطة الانتباه", hideCam: "إخفاء الخريطة",
      demo_note: "الأمثلة اللي من مجموعة الاختبار بتظهر كمان التشخيص الحقيقي للتأكد من النتيجة.",
      timeLbl: "زمن التحليل",
      /* model page */
      model_title: "طريقة عمل الموديل",
      model_lede: "كل خطوة من الداتا سيت لحد التشخيص اللي بتشوفه على الشاشة، بالأرقام الحقيقية من التشغيل اللي بنى الموديل ده.",
      s_data_t: "الداتا سيت", s_split_t: "التقسيم", s_pre_t: "التجهيز", s_aug_t: "التحسين الصناعي (Augmentation)",
      s_arch_t: "معمارية الشبكة", s_train_t: "التدريب", s_eval_t: "التقييم", s_browser_t: "التشغيل في المتصفح",
      arch_title: "معمارية الشبكة", arch_hint: "شبكة التفافات صغيرة (VGG-style) مدرّبة من الصفر: كل بلوك = التفاف 3×3 + BatchNorm + ReLU + MaxPool 2×2، وبعدهم Global Average Pooling وطبقة خطية بثلاث مخرجات.",
      tbl_layer: "الطبقة", tbl_out: "حجم الخرج", tbl_params: "عدد المعاملات", tbl_total: "الإجمالي",
      training_title: "إعدادات التدريب", eval_title: "بروتوكول التقييم",
      browser_title: "إزاي الموديل بيشتغل جوه المتصفح",
      limits_title: "الحدود والاستخدام المسؤول",
      /* results */
      results_title: "النتائج والتقييم",
      results_lede: "كل رقم في الصفحة دي جه من تشغيل حقيقي على مجموعة اختبار منفصلة، موثّق في صندوق التشغيل أسفل الصفحة.",
      cm_title: "مصفوفة الالتباس", cm_note: "الصفوف = التشخيص الحقيقي، الأعمدة = توقع الموديل.",
      pc_title: "الدقة لكل فئة", pc_detail: "تفصيل المقاييس لكل فئة", macroF1: "متوسط F1", accLbl: "الدقة الكلية",
      roc_title: "منحنى ROC (فئة مقابل الباقي)", roc_hint: "كل منحنى بيوضح قدرة الموديل على تمييز فئة واحدة عن الفئتين التانيتين.",
      curve_title: "منحنى التدريب", legTrain: "خسارة التدريب", legVal: "دقة التحقق",
      gal_title: "أمثلة من مجموعة الاختبار", gal_hint: "اضغط على أي صورة تشوف خريطة الانتباه بتاعتها (Grad-CAM).",
      precision: "Precision", recall: "Recall", f1: "F1", support: "عدد الصور", auc: "AUC",
      run_title: "التشغيل اللي أنتج الأرقام دي",
      read_title: "إزاي تقرا الرقم ده",
      read_body: "الدقة {{acc}} محسوبة على تقسيم على مستوى المريض: كل مريض في مجموعة واحدة بس، ومفيش مريض ظاهر في التدريب والاختبار مع بعض. التقسيم العشوائي على مستوى الصورة بيخلي نفس المريض يظهر في الناحيتين، فبيرفع الرقم من غير ما يبقى الموديل أحسن فعلاً. الرقم ده أدق وأصعب من رقم تقسيم عشوائي، ومش دليل إن الموديل بقى أحسن من نسخة قديمة اتقاست بطريقة تانية. النسخة المضغوطة اللي بتشتغل في المتصفح بتسجل {{i8}} على نفس {{n}} صورة.",
      credit_title: "مصدر الصور والترخيص",
      credit_body: "الصور من داتا سيت Chest X-Ray Images (Pneumonia) لـ Kermany وزملائه، منشورة على Mendeley Data برقم DOI {{doi}} وبرخصة CC BY 4.0، عن طريق النسخة المتوازنة ثلاثية الفئات {{hf}} (برضه CC BY 4.0). الصور اتعدلت هنا: تحويل لرمادي، قص وتكبير إلى 128×128، وخريطة انتباه (CAM) متحسبة على الصورة.",
      err_analysis: "تحليل الأخطاء", err_hint: "أكتر خلط بيحصل بين الالتهاب الفيروسي والبكتيري، وده متوقع لأن الصورتين متشابهين في الأشعة العادية.",
      class_tbl: "الفئة"
    },
    en: {
      brand: "Chest X-ray AI",
      nav_home: "Home", nav_demo: "Try the model", nav_model: "How it works", nav_results: "Results",
      foot1: "CCS course project · Faculty of AI, Delta University for Science and Technology",
      foot2: "Educational project demo. Not a medical device and not a substitute for a doctor's diagnosis.",
      title: "Chest X-Ray AI Diagnosis",
      lede: "A deep learning model that separates normal lungs from bacterial and viral pneumonia in a single chest X-ray, running entirely inside the browser.",
      badge1: "3 diagnosis classes", badge2: "Runs in the browser, no server", badge3: "Evaluated on patients it never saw",
      cta_demo: "Try the model yourself", cta_results: "See the full results",
      stat_images: "X-ray images in the dataset", stat_acc: "Model accuracy on the test set",
      stat_f1: "Macro F1", stat_params: "Network parameters",
      what_title: "What is in this site",
      what_hint: "Three pages: try the model, how it works, and the evaluation results.",
      f1_t: "Try the model", f1_d: "Upload one or several chest X-rays, or pick images from the test set, and see the diagnosis with its confidence and attention map for each image.", f1_go: "Open the demo →",
      f2_t: "How the model works", f2_d: "The dataset, the preparation and splitting steps, the network architecture, the training setup, and how the model runs inside the browser.", f2_go: "Open the explanation →",
      f3_t: "Results and evaluation", f3_d: "Confusion matrix, per-class scores, ROC curves and AUC, the training curve, and test-set examples with real attention maps.", f3_go: "Open the results →",
      pipe_title: "From image to diagnosis",
      pipe_hint: "Four steps, each documented on this site.",
      p1_t: "Dataset", p1_d: "Chest X-rays in three classes, split by patient.",
      p2_t: "Preprocessing", p2_d: "Grayscale, letterbox to 128×128, normalise.",
      p3_t: "Network", p3_d: "A small CNN trained from scratch on CPU.",
      p4_t: "Inference", p4_d: "Folded, quantised weights running in JavaScript.",
      demo_title: "Try the model yourself",
      demo_lede: "Upload one image or several at once. Each image is analysed on its own, and the result appears with its confidence and attention map. The model runs in your browser, so no image leaves your device.",
      up_title: "Upload images",
      dropHint: "Drop chest X-rays here, or click to choose",
      dropSub: "JPG or PNG · you can select several images at once",
      samplesTitle: "Or click a test-set image to add it:",
      clear: "Clear all", count: "Images", analysed: "analysed",
      flagged: "pneumonia", normal: "normal",
      analysing: "Analysing...",
      conf: "confidence", trueLbl: "true", predLbl: "predicted", correct: "correct", wrong: "wrong",
      camIn: "Processed input", camOut: "Attention map (CAM)",
      camNote: "Red areas are the regions the model relied on for its decision.",
      resTitle: "Result", noImage: "No image yet", noImageSub: "Upload an X-ray and the prediction appears here",
      errImg: "Could not read that image. Try another one.",
      remove: "Remove", showCam: "Attention map", hideCam: "Hide map",
      demo_note: "Images taken from the test set also show the true diagnosis, so you can check the prediction.",
      timeLbl: "Analysis time",
      model_title: "How the model works",
      model_lede: "Every step from the dataset to the diagnosis on screen, with the real numbers from the run that produced this model.",
      s_data_t: "Dataset", s_split_t: "Splitting", s_pre_t: "Preprocessing", s_aug_t: "Augmentation",
      s_arch_t: "Architecture", s_train_t: "Training", s_eval_t: "Evaluation", s_browser_t: "In-browser inference",
      arch_title: "Network architecture", arch_hint: "A small VGG-style CNN trained from scratch: each block is conv 3×3 + BatchNorm + ReLU + 2×2 max pool, followed by global average pooling and a 3-way linear layer.",
      tbl_layer: "Layer", tbl_out: "Output shape", tbl_params: "Parameters", tbl_total: "Total",
      training_title: "Training setup", eval_title: "Evaluation protocol",
      browser_title: "How the model runs in the browser",
      limits_title: "Limits and responsible use",
      results_title: "Results and evaluation",
      results_lede: "Every number on this page comes from a real run on a held-out test set, recorded in the run box at the bottom of the page.",
      cm_title: "Confusion matrix", cm_note: "Rows are the true diagnosis, columns are the model's prediction.",
      pc_title: "Per-class scores", pc_detail: "Per-class metrics", macroF1: "Macro F1", accLbl: "Overall accuracy",
      roc_title: "ROC curves (one class vs the rest)", roc_hint: "Each curve shows how well the model separates one class from the other two.",
      curve_title: "Training curve", legTrain: "Training loss", legVal: "Validation accuracy",
      gal_title: "Examples from the test set", gal_hint: "Click an image to see its Grad-CAM attention map.",
      precision: "Precision", recall: "Recall", f1: "F1", support: "Support", auc: "AUC",
      run_title: "The run behind these numbers",
      read_title: "How to read this number",
      read_body: "The {{acc}} is measured on a patient-level split: every patient sits in exactly one split, so no patient appears in both training and test. A random image-level split would put the same patient on both sides and raise the number without the model being any better. This figure is the stricter and harder one, and it is not evidence that the model beats an earlier version measured a different way. The quantised copy that runs in the browser scores {{i8}} on the same {{n}} images.",
      credit_title: "Image source and licence",
      credit_body: "The images come from the Chest X-Ray Images (Pneumonia) dataset by Kermany et al., published on Mendeley Data under DOI {{doi}} with a CC BY 4.0 licence, via the balanced three-class copy {{hf}} (also CC BY 4.0). The images are adapted here: converted to grayscale, letterboxed to 128×128, with a CAM attention map computed over them.",
      err_analysis: "Error analysis", err_hint: "The most frequent confusion is between viral and bacterial pneumonia, which is expected because the two look alike on a plain chest X-ray.",
      class_tbl: "Class"
    }
  };
  var lang = "ar";
  var DOI = "10.17632/rscbjbr9sj.3";
  var HF = "opencampus/chest-xray-pneumonia-3class-balanced";
  function creditHTML() {
    var body = t("credit_body")
      .replace("{{doi}}", '<a href="https://doi.org/' + DOI + '" target="_blank" rel="noopener">' + DOI + "</a>")
      .replace("{{hf}}", '<a href="https://huggingface.co/datasets/' + HF + '" target="_blank" rel="noopener">' + HF + "</a>");
    return '<b>' + t("credit_title") + ":</b> " + body;
  }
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
    document.querySelectorAll("[data-credit]").forEach(function (el) {
      el.innerHTML = creditHTML();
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
  function init() {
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
