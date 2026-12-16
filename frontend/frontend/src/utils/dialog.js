/* Custom Arabic dialogs, used instead of alert() and confirm() ("localhost says") */

const css = `
  .app-dialog {
    direction: rtl;
    font-family: 'Cairo', sans-serif;
    width: min(92vw, 380px);
    border: none;
    border-top: 4px solid #F5420A;
    border-radius: 16px;
    padding: 24px;
    text-align: center;
    background: #fff;
    color: #111;
    box-shadow: 0 25px 60px rgba(0,0,0,0.3);
  }
  .app-dialog::backdrop { background: rgba(0,0,0,0.55); }
  .app-dialog h3 { margin: 0 0 8px; font-size: 1.3rem; }
  .app-dialog p  { margin: 0 0 20px; color: #555; line-height: 1.8; }
  .app-dialog div { display: flex; gap: 10px; }
  .app-dialog button {
    flex: 1;
    font-family: 'Cairo', sans-serif;
    font-weight: 700;
    border-radius: 9px;
    border: 1px solid #ddd;
    padding: 10px;
    background: #fff;
    cursor: pointer;
  }
  .app-dialog button.primary { background: #111; border-color: #111; color: #fff; }
`;

const openDialog = ({ title, message, buttons }) =>
  new Promise((resolve) => {
    if (!document.getElementById("app-dialog-styles")) {
      const style = document.createElement("style");
      style.id = "app-dialog-styles";
      style.textContent = css;
      document.head.appendChild(style);
    }

    const dialog = document.createElement("dialog");
    dialog.className = "app-dialog";
    dialog.dataset.message = message;

    // textContent (not innerHTML), so server text can never inject code
    const heading = document.createElement("h3");
    heading.textContent = title;
    const text = document.createElement("p");
    text.textContent = message;
    const actions = document.createElement("div");

    let result = false;
    for (const { label, value, primary } of buttons) {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = label;
      if (primary) button.className = "primary";
      button.onclick = () => {
        result = value;
        dialog.close();
      };
      actions.appendChild(button);
    }

    dialog.append(heading, text, actions);
    dialog.addEventListener("close", () => {
      dialog.remove();
      resolve(result);
    });
    document.body.appendChild(dialog);
    dialog.showModal(); // always appears above your other popups
  });

/* ── Turn any error into an Arabic explanation ── */
const knownErrors = [
  [/file size too large|file too large/i, "حجم الملف كبير جداً. اختر ملفاً أصغر."],
  [/format .* not allowed|invalid image/i, "صيغة الملف غير مدعومة. استعمل JPG أو PNG."],
  [/unexpected field|too many files/i, "عدد الملفات أو اسم حقل الملف غير صحيح."],
  [/api_key|api key|cloud_name|signature/i, "خطأ في إعدادات خدمة رفع الصور (Cloudinary)."],
  [/duplicate entry/i, "هذا العنصر موجود مسبقاً."],
  [/cannot be null|doesn't have a default/i, "هناك حقل مطلوب لم يتم ملؤه."],
  [/data too long/i, "النص المدخل طويل جداً."],
  [/foreign key/i, "لا يمكن تنفيذ العملية لأن العنصر مرتبط ببيانات أخرى."],
];

const statusErrors = {
  400: "البيانات المرسلة غير صحيحة.",
  401: "انتهت الجلسة. يرجى تسجيل الدخول من جديد.",
  403: "ليست لديك صلاحية للقيام بهذه العملية.",
  404: "العنصر المطلوب غير موجود.",
  413: "حجم الملف كبير جداً. اختر ملفاً أصغر.",
  500: "حدث خطأ في الخادم. حاول مرة أخرى.",
};

export const getErrorMessage = (error) => {
  if (typeof error === "string") return error;

  if (!error?.response) {
    if (error?.code === "ECONNABORTED") return "استغرق الخادم وقتاً طويلاً. حاول مرة أخرى.";
    return "تعذر الاتصال بالخادم. تحقق من الإنترنت ومن تشغيل الخادم.";
  }

  const { status, data } = error.response;
  const serverMessage = data?.message || "";

  // the server already answered in Arabic
  if (/[\u0600-\u06FF]/.test(serverMessage)) return serverMessage;

  const known = knownErrors.find(([pattern]) => pattern.test(serverMessage));
  if (known) return known[1];

  return statusErrors[status] || `حدث خطأ غير متوقع (رمز ${status}).`;
};

export const showError = (error, context) => {
  const reason = getErrorMessage(error);
  const message = context ? `${context}: ${reason}` : reason;

  // don't stack the same message twice
  const open = [...document.querySelectorAll(".app-dialog")];
  if (open.some((d) => d.dataset.message === message)) return Promise.resolve();

  return openDialog({
    title: "حدث خطأ",
    message,
    buttons: [{ label: "حسناً", value: true, primary: true }],
  });
};

export const confirmAction = (message) =>
  openDialog({
    title: "تأكيد الحذف",
    message,
    buttons: [
      { label: "إلغاء", value: false },
      { label: "نعم، احذف", value: true, primary: true },
    ],
  });

export const showSuccess = (message) =>
  openDialog({
    title: "تم بنجاح ✓",
    message,
    buttons: [{ label: "حسناً", value: true, primary: true }],
  });