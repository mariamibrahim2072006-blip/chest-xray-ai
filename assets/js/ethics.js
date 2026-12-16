/* Ethics and limitations page. Written for this project; the dataset facts are the ones
   the repository records (Kermany et al., CC BY 4.0, via the balanced three-class copy). */
(function () {
  var C = {
    ar: {
      kick: "الأخلاقيات والحدود", ttl: "إيه اللي المشروع ده بيعمله، وإيه اللي مش مسموح يعمله",
      lede: "المشروع ده مشروع مادة، بيتعلّم من صور أشعة صدر، وبيشتغل في المتصفح. الصفحة دي بتحدد حدوده بوضوح.",
      blocks: [
        { h: "المشروع ده إيه", p: [
          "مشروع تعليمي لمادة العلوم المعرفية الحسابية (CCS): موديل تعلّم عميق بيفرّق بين رئة سليمة والتهاب رئوي بكتيري والتهاب رئوي فيروسي من صورة أشعة صدر.",
          "الهدف منه إنه يوضّح خط الأنابيب كامل: بيانات، تقسيم، تدريب، تقييم، وواجهة تجريب. مش الهدف إنه يشتغل في مستشفى."
        ]},
        { h: "اللي ممنوع تمامًا", list: [
          "<b>مش جهاز طبي</b>: مش معتمد من أي جهة، ومعدّل الخطأ بتاعه عالي جدًا لأي استخدام سريري.",
          "<b>مش بديل عن الطبيب</b>: أي نتيجة منه مش تشخيص، ومايتبنيش عليها قرار علاج.",
          "<b>مايتنشرش كأداة فحص</b> ولا في أي مسار طبي حقيقي، ولا يتقدّم لمريض على إنه رأي طبي.",
          "<b>مايتدربش تاني على بيانات مرضى حقيقية</b> من غير موافقة أخلاقية ولجنة مراجعة."
        ]},
        { h: "البيانات والترخيص", p: [
          "الصور من داتا سيت Chest X-Ray Images (Pneumonia) لـ Kermany وزملائه، منشورة على Mendeley Data برقم DOI 10.17632/rscbjbr9sj.3 وبرخصة CC BY 4.0.",
          "النسخة المستخدمة هي opencampus/chest-xray-pneumonia-3class-balanced على Hugging Face، برضه CC BY 4.0، ومشتقة من نسخة Kaggle لنفس الداتا سيت.",
          "التعديلات اللي اتعملت: تحويل لرمادي، letterbox إلى 128×128، وتطبيع. الصور المعروضة على الموقع معدّلة كمان بإضافة خريطة انتباه. كل ده تحت نفس الترخيص مع ذكر المصدر."
        ]},
        { h: "التحيز والحدود", list: [
          "<b>مصدر واحد</b>: الداتا سيت من مستشفى واحد ومجموعة مرضى واحدة (أطفال في الغالب)، فالموديل بيتعلم خصائص المستشفى نفسه، مش المرض بس.",
          "<b>مش تمثيلي لمصر</b>: ولا لسكان المنطقة، ولا لأجهزة الأشعة المستخدمة هنا. الأداء على صور من مستشفى تاني ممكن يقل بشكل كبير.",
          "<b>صور أمامية فقط</b>: الوضعيات الجانبية والأشعة المقطعية والتصوير بجودة مختلفة خارج نطاق المشروع.",
          "<b>الفيروسي أضعف فئة</b>: الاستدعاء 69% في الموديل الرابع و52% في الموديل اللي في المتصفح، وده أوضح تحيز في النتايج.",
          "<b>مفيش بيانات عن المريض</b>: ولا سن ولا تاريخ مرضي ولا أعراض، والموديل بيقرا الصورة لوحدها."
        ]},
        { h: "حدود القياس", p: [
          "التقسيم على مستوى المريض (3121 تدريب / 673 تحقق / 673 اختبار، صفر مرضى مشتركين)، لأن الصور فيها أكثر من صورة لنفس المريض، والتقسيم العشوائي بينفّخ الأرقام.",
          "الدقة الكلية 78.0% للموديل اللي في المتصفح و80.8% للموديل الرابع على نفس الصور، ودي أرقام متواضعة عن قصد: هي الأرقام اللي نقدر ندافع عنها.",
          "عتبة الثقة بتختار على التحقق: الموديل بيرد على 70% من الصور بدقة 86% (المتصفح)، أو على 66% بدقة 90% (الموديل الرابع). الباقي بيتقال عليه «مش واثق».",
          "المعايرة مقاسة بـ ECE: 0.031 للموديل اللي في المتصفح و0.083 للموديل الرابع، يعني ثقة الموديل الرابع أعلى من دقته الفعلية شوية."
        ]},
        { h: "الخصوصية", p: [
          "الصور بتتعالج جوّه المتصفح: مفيش رفع لأي سيرفر، ومفيش تخزين، والصورة بتفضل على جهاز المستخدم.",
          "الموقع نفسه ثابت (ملفات HTML وJS) ومفيش فيه أي تتبع أو إعلانات."
        ]},
        { h: "التوثيق والتكرار", p: [
          "كل رقم على الموقع مكتوب من تشغيل حقيقي: سكربتات التجهيز والتدريب والتقييم موجودة في المستودع مع بذرة ثابتة (42) وتقسيم محفوظ، فأي حد يقدر يعيد التشغيل ويوصل لنفس النتيجة.",
          "الملف ده جزء من التسليم: أي تعديل على الموديل لازم يتحدّث معاه الرقم على صفحة التقييم."
        ]}
      ]
    },
    en: {
      kick: "Ethics and limits", ttl: "What this project does, and what it must never be used for",
      lede: "A course project that learns from chest X-rays and runs in the browser. This page states its limits plainly.",
      blocks: [
        { h: "What it is", p: [
          "A teaching project for Computational Cognitive Science: a deep model that separates a normal chest from bacterial and viral pneumonia in a chest X-ray.",
          "Its purpose is to show the full pipeline, data, split, training, evaluation and a demo interface. It is not built to run in a hospital."
        ]},
        { h: "Never allowed", list: [
          "<b>Not a medical device</b>: not approved by any regulator, and its error rate is far too high for any clinical use.",
          "<b>Not a substitute for a doctor</b>: an output is not a diagnosis and no treatment decision may rest on it.",
          "<b>Never published as a screening tool</b> or placed in any real clinical pathway, and never shown to a patient as medical advice.",
          "<b>No retraining on real patient data</b> without ethical approval and review board sign-off."
        ]},
        { h: "Data and licence", p: [
          "Images come from the Chest X-Ray Images (Pneumonia) dataset by Kermany et al., published on Mendeley Data under DOI 10.17632/rscbjbr9sj.3 with a CC BY 4.0 licence.",
          "The copy used is opencampus/chest-xray-pneumonia-3class-balanced on Hugging Face, also CC BY 4.0, derived from the Kaggle mirror of the same dataset.",
          "Changes made: grayscale, letterbox to 128x128, normalisation. The images shown on the site are adapted further with a computed attention map. All of it stays under the same licence with attribution."
        ]},
        { h: "Bias and limitations", list: [
          "<b>Single source</b>: the dataset comes from one hospital and one patient group (mostly children), so the model can learn that hospital's own characteristics, not only the disease.",
          "<b>Not representative of Egypt</b> or the region, or of the imaging equipment used here. Accuracy on another hospital's images can drop sharply.",
          "<b>Frontal views only</b>: lateral views, CT and different image quality are outside the project's scope.",
          "<b>Viral is the weakest class</b>: recall is 69% for the fourth model and 52% for the browser model, the clearest bias in the results.",
          "<b>No patient metadata</b>: no age, history or symptoms; the model reads the image alone."
        ]},
        { h: "Measurement limits", p: [
          "The split is patient-level (3121 train / 673 validation / 673 test, zero patients shared), because patients appear in several images and a random split inflates the numbers.",
          "Overall accuracy is 78.0% for the browser model and 80.8% for the fourth model on the same images. These are deliberately modest numbers: they are the ones we can defend.",
          "The confidence threshold is picked on validation: the model answers 70% of images at 86% accuracy (browser) or 66% at 90% (fourth model). The rest is reported as not confident.",
          "Calibration is measured by ECE: 0.031 for the browser model and 0.083 for the fourth model, so the fourth model's stated confidence runs slightly ahead of its real accuracy."
        ]},
        { h: "Privacy", p: [
          "Images are processed inside the browser: nothing is uploaded, nothing is stored, and the image stays on the user's device.",
          "The site itself is static HTML and JavaScript, with no tracking and no ads."
        ]},
        { h: "Documentation and reproducibility", p: [
          "Every number on the site is written from a real run: the preparation, training and evaluation scripts ship in the repository with a fixed seed (42) and a saved split, so anyone can reproduce them.",
          "This page is part of the deliverable: any change to a model must come with the updated number on the evaluation page."
        ]}
      ]
    }
  };
  function render() {
    var l = SITE.lang(), d = C[l];
    document.getElementById("kick").textContent = d.kick;
    document.getElementById("ttl").textContent = d.ttl;
    document.getElementById("lede").textContent = d.lede;
    var out = "";
    d.blocks.forEach(function (b) {
      out += '<section class="card"><h2>' + b.h + "</h2>";
      if (b.p) b.p.forEach(function (p) { out += '<p class="note">' + p + "</p>"; });
      if (b.list) {
        out += '<ul class="list-plain">';
        b.list.forEach(function (li) { out += "<li>" + li + "</li>"; });
        out += "</ul>";
      }
      out += "</section>";
    });
    document.getElementById("body").innerHTML = out;
  }
  render();
  SITE.onLang(render);
})();
