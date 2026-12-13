const state = JSON.parse(localStorage.getItem("bankAccount")) || {
  name: "",
  balance: 0,
  transactions: []
};

let operation = "deposit";

const $ = (selector) => document.querySelector(selector);
const accountForm = $("#accountForm");
const ownerName = $("#ownerName");
const accountName = $("#accountName");
const avatarInitial = $("#avatarInitial");
const balance = $("#balance");
const amount = $("#amount");
const transactionForm = $("#transactionForm");
const transactionButton = $("#transactionButton");
const historyBody = $("#historyBody");
const transactionCount = $("#transactionCount");
const historyLabel = $("#historyLabel");
const lastUpdated = $("#lastUpdated");
const message = $("#message");

function save() {
  localStorage.setItem("bankAccount", JSON.stringify(state));
}

function money(number) {
  return Number(number).toLocaleString("ar-EG", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
}

function dateText(date) {
  return new Date(date).toLocaleString("ar-EG", {
    dateStyle: "medium",
    timeStyle: "short"
  });
}

function showMessage(text, type) {
  message.textContent = text;
  message.className = `message ${type}`;
  message.hidden = false;
  clearTimeout(showMessage.timer);
  showMessage.timer = setTimeout(() => {
    message.hidden = true;
  }, 4000);
}

function render() {
  accountName.textContent = state.name || "لم يتم إنشاء حساب بعد";
  avatarInitial.textContent = state.name ? state.name[0] : "؟";
  ownerName.value = state.name;
  balance.textContent = money(state.balance);
  transactionCount.textContent = state.transactions.length;
  historyLabel.textContent = `${state.transactions.length} عملية`;
  lastUpdated.textContent = state.transactions[0]
    ? dateText(state.transactions[0].date)
    : "لم تبدأ أي عملية";

  if (state.transactions.length === 0) {
    historyBody.innerHTML = `
      <tr class="empty-row">
        <td colspan="4">
          <span class="empty-icon">▱</span>
          <strong>لا توجد عمليات بعد</strong>
          <span>نفّذ أول إيداع أو سحب ليظهر هنا.</span>
        </td>
      </tr>`;
    return;
  }

  historyBody.innerHTML = state.transactions.map((item) => {
    const deposit = item.type === "deposit";
    return `
      <tr>
        <td><span class="operation"><span class="operation-icon ${item.type}">${deposit ? "＋" : "−"}</span>${deposit ? "إيداع" : "سحب"}</span></td>
        <td>${dateText(item.date)}</td>
        <td><span class="${deposit ? "amount-positive" : "amount-negative"}">${deposit ? "+" : "−"}${money(item.amount)} ج.م</span></td>
        <td>${money(item.balance)} ج.م</td>
      </tr>`;
  }).join("");
}

accountForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const name = ownerName.value.trim();

  if (name.length < 2) {
    showMessage("اكتب اسمًا مكوّنًا من حرفين على الأقل.", "error");
    return;
  }

  state.name = name;
  save();
  render();
  showMessage("تم حفظ اسم الحساب بنجاح.", "success");
});

document.querySelectorAll(".tab").forEach((tab) => {
  tab.addEventListener("click", () => {
    operation = tab.dataset.type;
    document.querySelectorAll(".tab").forEach((button) => {
      const selected = button.dataset.type === operation;
      button.classList.toggle("is-active", selected);
      button.setAttribute("aria-selected", selected);
    });
    transactionButton.textContent = operation === "deposit" ? "تنفيذ الإيداع" : "تنفيذ السحب";
  });
});

transactionForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const value = Number(amount.value);

  if (!Number.isFinite(value) || value <= 0) {
    showMessage("أدخل مبلغًا صحيحًا أكبر من صفر.", "error");
    return;
  }

  if (operation === "withdraw" && value > state.balance) {
    showMessage("الرصيد الحالي لا يكفي لتنفيذ عملية السحب.", "error");
    return;
  }

  state.balance = operation === "deposit"
    ? state.balance + value
    : state.balance - value;

  state.transactions.unshift({
    type: operation,
    amount: value,
    balance: state.balance,
    date: new Date().toISOString()
  });

  save();
  render();
  transactionForm.reset();
  showMessage(operation === "deposit" ? "تم تنفيذ الإيداع بنجاح." : "تم تنفيذ السحب بنجاح.", "success");
});

render();
