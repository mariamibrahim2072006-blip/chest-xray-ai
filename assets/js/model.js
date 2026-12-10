/* Model page: sections written once, numbers pulled from the run files. */
(function () {
  var M = window.__METRICS || {}, R = window.__RUN || {}, DS = window.__DATASET || {}, AR = window.__ARCH || {};
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s); }

  var TXT = {
    ar: {
      f_total: "إجمالي الصور", f_classes: "فئات التشخيص", f_patients: "عدد المرضى", f_split: "تقسيم البيانات",
      d1: ["مصدر الداتا", "الداتا سيت متاح على Hugging Face باسم opencampus/chest-xray-pneumonia-3class-balanced، وهو نسخة متوازنة من صور أشعة صدر بثلاث فئات: رئة سليمة، التهاب رئوي بكتيري، والتهاب رئوي فيروسي."],
      d2: ["الأحجام", "{{total}} صورة موزعة بالتساوي: {{pc0}} سليمة، {{pc1}} بكتيري، {{pc2}} فيروسي. الصور لأطفال من مصدر واحد، وده محدودية لازم تتذكر."],
      d3: ["عدد المرضى", "الصور بتاعة {{patients}} مريض، وفيه {{multi}} مريض عندهم أكتر من صورة ({{multiImgs}} صورة). الفكرة دي هي أساس طريقة التقسيم اللي تحت."],
      s1: ["ليه التقسيم على مستوى المريض", "التقسيم العشوائي على مستوى الصورة بيخلي صور نفس المريض تظهر في التدريب والاختبار في نفس الوقت، فالموديل بيحفظ المريض بدل ما يتعلم النمط. في تقسيم عشوائي على نفس الداتا بيظهر {{leak}} مريض في التدريب والاختبار مع بعض."],
      s2: ["التقسيم المستخدم", "قسّمنا على مستوى المريض بنفس النسب: {{train}} صورة تدريب، {{val}} تحقق، {{test}} اختبار، وكل مريض في مجموعة واحدة بس. عدد المرضى المشتركين بين التدريب والاختبار: صفر."],
      s3: ["ليه ده يفرق في الأرقام", "أي رقم اتقاس بتقسيم عشوائي على مستوى الصورة بيكون أعلى من الحقيقة، لأن جزء من \"النجاح\" هو تعرّف على المريض مش على المرض. عشان كده رقم المشروع هنا أقل من الأرقام الشائعة على نفس الداتا، لكنه رقم نقدر ندافع عنه."],
      p1: ["تحويل لرمادي", "الصورة بتتحول لرمادي، لأن اللون مش فيه معلومة إضافية في أشعة الصدر."],
      p2: ["Letterbox إلى 128×128", "بنكبّر الصورة مع الحفاظ على النسبة، ونحطها في نص مربع 128×128 بخلفية سوداء. نفس الخطوة بالحرف بتتنفذ في المتصفح بـ canvas، فاللي الموديل شافه في التدريب هو اللي بيشوفه وقت التشغيل."],
      p3: ["معايرة القيم", "بعد القسمة على 255، بنطرح متوسط الداتا ({{mean}}) ونقسم على الانحراف المعياري ({{std}})، والمتوسط والانحراف محسوبين من مجموعة التدريب بس. نفس الثابتين محفوظين جوه ملف الموديل اللي بيشتغل في المتصفح."],
      a1: ["إزاي بنولّد صور التدريب", "كل صورة بتتدخل التدريب بعد مجموعة تحويلات عشوائية، وده بيقلل الحفظ ويخلي الموديل أصلب قدام الصور الجديدة."],
      a2: ["التحويلات", "قلب أفقي (50%)، دوران ±10 درجات، تكبير/تصغير 0.92–1.08، إزاحة ±6%، تغيير سطوع وتباين، ومسح مستطيل عشوائي (25%)."],
      t1: ["المُحسِّن", "AdamW بمعدل تعلّم {{lr}}، وزن تناقص {{wd}}، وجدول جيبي (cosine) بينزل لـ 2e-4."],
      t2: ["الدُفعات والحقبات", "دفعة {{bs}} صورة، {{epochs}} حقبة، دالة الخسارة CrossEntropy مع label smoothing 0.05."],
      t3: ["اختيار الموديل", "بنحفظ الموديل اللي عنده أعلى macro F1 على مجموعة التحقق، مش آخر حقبة، والاختبار بيتقاس عليه بعد كده مرة واحدة."],
      t4: ["الأجهزة", "التدريب اتعمل على معالج واحد (CPU) بدون كارت شاشة، بإجمالي {{secs}} ثانية للتدريب."],
      e1: ["مجموعة الاختبار", "{{test}} صورة لمرضى ما دخلوش التدريب ولا التحقق نهائيًا."],
      e2: ["المقاييس", "الدقة الكلية، و Precision/Recall/F1 لكل فئة، ومصفوفة الالتباس، ومنحنى ROC ومساحة تحته لكل فئة (one-vs-rest)."],
      e3: ["شفافية الأرقام", "كل رقم في صفحة النتائج متولّد من ملف المقاييس اللي كتبه سكربت التقييم بعد التدريب، ومفيش رقم مكتوب بالإيد."],
      b1: ["دمج BatchNorm", "طبقات الـ BatchNorm بتتدمج جوه الالتفافات (fold) فبتتحول لالتفاف واحد بأوزان وانحياز، وده بيسرّع الحساب ومش بيغيّر النتيجة."],
      b2: ["ضغط الأوزان", "الأوزان بتتحول لـ int8 بمقياس لكل مصفوفة، فحجم ملف الموديل بيصغر لربع حجمه تقريبًا مع فرق بسيط في الدقة."],
      b3: ["إعادة كتابة الشبكة بـ JavaScript", "الـ forward pass مكتوب بالإيد بـ JavaScript: التفاف 3×3 بحشو أصفار، ReLU، تجميع 2×2، متوسط عام، و softmax ثلاثي. مفيش مكتبة تعلّم آلي ولا سيرفر."],
      b4: ["خريطة الانتباه", "الـ CAM بتتحسب من مخرجات آخر بلوك مضروبة في أوزان الطبقة الأخيرة للفئة المتوقعة، وبتوريك المناطق اللي الموديل اعتمد عليها."],
      bk1: "صور الاختبار", bk2: "دقة الموديل الأصلي (float)", bk3: "دقة النسخة المضغوطة (int8)", bk4: "حجم ملف الأوزان",
      l1: ["مش جهاز طبي", "المشروع تعليمي، ومخرجاته مش تشخيص ولا بديل عن رأي الطبيب."],
      l2: ["تحيّز المصدر", "الداتا من مصدر واحد ولأطفال، فالأداء على بالغين أو مستشفى تاني مش مضمون. التحقق الخارجي خطوة لازمة قبل أي استخدام حقيقي."],
      l3: ["حدود الدقة", "128×128 بتحافظ على الشكل العام للرئة لكن بتضيّع تفاصيل دقيقة. فيروسي/بكتيري أصعب فرق في الأشعة العادية، وهو أكتر خلط في المصفوفة."],
      l4: ["الخصوصية", "الموديل بيشتغل بالكامل في المتصفح، والصورة مش بتترفع لأي سيرفر."]
    },
    en: {
      f_total: "Images", f_classes: "Diagnosis classes", f_patients: "Patients", f_split: "Split",
      d1: ["Source", "The dataset is published on Hugging Face as opencampus/chest-xray-pneumonia-3class-balanced, a balanced three-class chest X-ray set: normal, bacterial pneumonia and viral pneumonia."],
      d2: ["Size", "{{total}} images, evenly distributed: {{pc0}} normal, {{pc1}} bacterial, {{pc2}} viral. The images come from a single paediatric source, which is a real limitation."],
      d3: ["Patients", "The images belong to {{patients}} patients, and {{multi}} of them have more than one image ({{multiImgs}} images). That fact drives the split below."],
      s1: ["Why split by patient", "A random image-level split lets images of the same patient sit in training and test at the same time, so the model can memorise the patient instead of the pattern. On this dataset a random split puts {{leak}} patients in both training and test."],
      s2: ["The split used", "Patient-level, same proportions: {{train}} training images, {{val}} validation, {{test}} test, and every patient lands in exactly one split. Patients shared between training and test: zero."],
      s3: ["Why it matters for the numbers", "Any figure measured with an image-level random split is higher than the truth, because part of the apparent success is patient recognition rather than disease recognition. That is why this project reports a lower number than the commonly quoted ones on the same data, and why it is one we can defend."],
      p1: ["Grayscale", "The image is converted to grayscale; colour carries no extra information in a chest X-ray."],
      p2: ["Letterbox to 128×128", "The image is scaled with its aspect ratio kept and centred in a 128×128 black square. The browser runs exactly the same step with canvas, so the model sees at inference what it saw in training."],
      p3: ["Normalisation", "After dividing by 255, the training-set mean ({{mean}}) is subtracted and the result divided by the standard deviation ({{std}}), both computed on the training split only. The same constants ship inside the model file that runs in the browser."],
      a1: ["How training images are generated", "Every image enters training through a set of random transforms, which reduces memorisation and makes the model steadier on new images."],
      a2: ["The transforms", "Horizontal flip (50%), rotation ±10°, scale 0.92–1.08, translation ±6%, brightness and contrast jitter, and a random erasing box (25%)."],
      t1: ["Optimiser", "AdamW at learning rate {{lr}} with weight decay {{wd}} and a cosine schedule down to 2e-4."],
      t2: ["Batches and epochs", "Batch of {{bs}}, {{epochs}} epochs, cross-entropy loss with label smoothing 0.05."],
      t3: ["Model selection", "The checkpoint with the best validation macro F1 is kept, not the last epoch, and the test set is measured on it once afterwards."],
      t4: ["Hardware", "Training ran on a single CPU core with no GPU, {{secs}} seconds in total."],
      e1: ["Test set", "{{test}} images of patients that appear in neither training nor validation."],
      e2: ["Metrics", "Overall accuracy, per-class precision/recall/F1, the confusion matrix, and one-vs-rest ROC curves with their area under the curve."],
      e3: ["Honest numbers", "Every figure on the results page is generated from the metrics file written by the evaluation script after training. Nothing is typed in by hand."],
      b1: ["BatchNorm folding", "BatchNorm layers are folded into their convolutions, so each block becomes one convolution with its own weights and bias. It speeds up the maths and does not change the result."],
      b2: ["Weight quantisation", "Weights are stored as int8 with one scale per matrix, which shrinks the model file to roughly a quarter with a small accuracy cost."],
      b3: ["The network rewritten in JavaScript", "The forward pass is plain JavaScript: 3×3 convolution with zero padding, ReLU, 2×2 max pooling, global average pooling and a three-way softmax. No ML library and no server."],
      b4: ["Attention map", "The CAM comes from the last block's activations weighted by the final layer's weights for the predicted class, and shows the regions the model relied on."],
      bk1: "Test images", bk2: "Full-precision accuracy", bk3: "Quantised (int8) accuracy", bk4: "Weights file size",
      l1: ["Not a medical device", "This is an educational project. Its output is not a diagnosis and not a substitute for a doctor."],
      l2: ["Source bias", "The data is from a single paediatric source, so performance on adults or another hospital is not guaranteed. External validation is a necessary next step."],
      l3: ["Resolution limits", "128×128 keeps the overall lung shape but loses fine detail. Viral versus bacterial is the hardest distinction on a plain X-ray, and it is the largest cell off the diagonal in the matrix."],
      l4: ["Privacy", "The model runs entirely in the browser; no image is uploaded to any server."]
    }
  };

  function T(k) { var d = TXT[SITE.lang()]; return d[k] || TXT.en[k]; }
  var LBL = {
    ar: { opt: "المُحسِّن", lr: "معدل التعلّم", wd: "وزن التناقص", bs: "حجم الدفعة", ep: "الحقبات", seed: "البذرة", input: "المدخل", params: "عدد المعاملات" },
    en: { opt: "Optimiser", lr: "Learning rate", wd: "Weight decay", bs: "Batch size", ep: "Epochs", seed: "Seed", input: "Input", params: "Parameters" }
  };
  function L(k) { return (LBL[SITE.lang()] || LBL.en)[k]; }
  function fill(tpl) {
    return String(tpl).replace(/\{\{(\w+)\}\}/g, function (_, k) {
      var v = window.__FILL && window.__FILL[k];
      return v === undefined ? "" : v;
    });
  }
  function steps(host, list) {
    host.innerHTML = "";
    list.forEach(function (pair) {
      var d = document.createElement("div"); d.className = "step";
      d.innerHTML = "<h3>" + esc(pair[0]) + "</h3><p>" + esc(fill(pair[1])) + "</p>";
      host.appendChild(d);
    });
  }
  function kv(host, list) {
    host.innerHTML = "";
    list.forEach(function (pair) {
      var d = document.createElement("div");
      d.innerHTML = "<span>" + esc(pair[0]) + "</span><b>" + esc(pair[1]) + "</b>";
      host.appendChild(d);
    });
  }

  function render() {
    var f = window.__FILL || {};
    $("facts").innerHTML =
      '<div class="stat"><b>' + esc(f.total) + '</b><span>' + T("f_total") + '</span></div>' +
      '<div class="stat"><b>' + esc(f.classes) + '</b><span>' + T("f_classes") + '</span></div>' +
      '<div class="stat"><b>' + esc(f.patients) + '</b><span>' + T("f_patients") + '</span></div>' +
      '<div class="stat"><b style="direction:ltr;unicode-bidi:isolate">' + esc(f.splitsum) + '</b><span>' + T("f_split") + '</span></div>';
    steps($("dataBody"), [T("d1"), T("d2"), T("d3")]);
    steps($("splitBody"), [T("s1"), T("s2"), T("s3")]);
    steps($("preBody"), [T("p1"), T("p2"), T("p3")]);
    steps($("augBody"), [T("a1"), T("a2")]);
    steps($("trainBody"), [T("t1"), T("t2"), T("t3"), T("t4")]);
    steps($("evalBody"), [T("e1"), T("e2"), T("e3")]);
    steps($("browserBody"), [T("b1"), T("b2"), T("b3"), T("b4")]);
    steps($("limitsBody"), [T("l1"), T("l2"), T("l3"), T("l4")]);
    kv($("trainKv"), [
      [L("opt"), "AdamW"], [L("lr"), R.lr || ""], [L("wd"), R.wd || ""],
      [L("bs"), esc(R.batch || "")], [L("ep"), esc(R.epochs || "")], [L("seed"), esc(R.seed || "")],
      [L("input"), "1 × 128 × 128"], [L("params"), esc(R.params || "")]
    ]);
    kv($("browserKv"), [
      [T("bk1"), esc(f.test)], [T("bk2"), esc(f.floatacc)], [T("bk3"), esc(f.int8acc)], [T("bk4"), esc(f.filesize)]
    ]);
    var tb = $("archTable");
    var html = "<tr><th>" + SITE.t("tbl_layer") + "</th><th>" + SITE.t("tbl_out") + "</th><th>" + SITE.t("tbl_params") + "</th></tr>";
    (AR.layers || []).forEach(function (l) {
      html += "<tr><td>" + esc(l[0]) + "</td><td>" + esc(l[1]) + "</td><td>" + esc(l[2]) + "</td></tr>";
    });
    html += "<tr><td><b>" + SITE.t("tbl_total") + "</b></td><td></td><td><b>" + esc(AR.total) + "</b></td></tr>";
    tb.innerHTML = html;
  }
  SITE.onLang(render);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", render); else render();
})();
