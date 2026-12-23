// MoneyMate - Income & Expense Tracker
// Transactions are saved in the browser using localStorage.

const STORAGE_KEY = "moneymate_transactions_v1";
let transactions = loadTransactions();

const form = document.getElementById("transactionForm");
const descriptionInput = document.getElementById("description");
const amountInput = document.getElementById("amount");
const typeInput = document.getElementById("type");
const categoryInput = document.getElementById("category");
const dateInput = document.getElementById("date");
const transactionList = document.getElementById("transactionList");
const searchInput = document.getElementById("searchInput");
const filterType = document.getElementById("filterType");

const today = new Date();
dateInput.value = formatDateForInput(today);
document.getElementById("todayLabel").textContent = today.toLocaleDateString("en-IN", {
  weekday: "short", day: "numeric", month: "short", year: "numeric"
});

function formatDateForInput(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function loadTransactions() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch (error) {
    console.error("Could not load saved transactions:", error);
    return [];
  }
}

function saveTransactions() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
}

function formatCurrency(amount) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency", currency: "INR", minimumFractionDigits: 2
  }).format(amount);
}

function formatDisplayDate(dateString) {
  return new Date(`${dateString}T00:00:00`).toLocaleDateString("en-IN", {
    day: "numeric", month: "short", year: "numeric"
  });
}

function showError(field, message) {
  document.getElementById(`${field}Error`).textContent = message;
}

function clearErrors() {
  ["description", "amount"].forEach((field) => showError(field, ""));
}

function validateForm() {
  clearErrors();
  let valid = true;
  if (!descriptionInput.value.trim()) {
    showError("description", "Please enter a description.");
    valid = false;
  }
  const amount = Number(amountInput.value);
  if (!amountInput.value || !Number.isFinite(amount) || amount <= 0) {
    showError("amount", "Enter an amount greater than zero.");
    valid = false;
  }
  if (!dateInput.value) {
    document.getElementById("formMessage").textContent = "Please select a date.";
    valid = false;
  }
  return valid;
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  document.getElementById("formMessage").textContent = "";
  if (!validateForm()) return;

  const transaction = {
    id: (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`,
    description: descriptionInput.value.trim(),
    amount: Number(amountInput.value),
    type: typeInput.value,
    category: categoryInput.value,
    date: dateInput.value
  };

  transactions.unshift(transaction);
  saveTransactions();
  renderApp();
  form.reset();
  dateInput.value = formatDateForInput(new Date());
  typeInput.value = "expense";
  document.getElementById("formMessage").textContent = "Transaction added successfully!";
  descriptionInput.focus();
});

function calculateTotals() {
  return transactions.reduce((totals, item) => {
    if (item.type === "income") totals.income += item.amount;
    else totals.expenses += item.amount;
    return totals;
  }, { income: 0, expenses: 0 });
}

function renderSummary() {
  const totals = calculateTotals();
  document.getElementById("totalIncome").textContent = formatCurrency(totals.income);
  document.getElementById("totalExpenses").textContent = formatCurrency(totals.expenses);
  document.getElementById("balance").textContent = formatCurrency(totals.income - totals.expenses);
}

function renderTransactions() {
  const query = searchInput.value.trim().toLowerCase();
  const selectedType = filterType.value;
  const visibleTransactions = transactions.filter((item) => {
    const matchesSearch = item.description.toLowerCase().includes(query) ||
      item.category.toLowerCase().includes(query);
    const matchesType = selectedType === "all" || item.type === selectedType;
    return matchesSearch && matchesType;
  });

  document.getElementById("transactionCount").textContent =
    `${transactions.length} ${transactions.length === 1 ? "transaction" : "transactions"}`;

  if (visibleTransactions.length === 0) {
    const message = transactions.length === 0
      ? ["No transactions yet", "Add your first transaction to see it here."]
      : ["No matching transactions", "Try another search or filter."];
    transactionList.innerHTML = `<div class="empty-state"><span class="empty-icon">◷</span><h3>${message[0]}</h3><p>${message[1]}</p></div>`;
    return;
  }

  transactionList.innerHTML = visibleTransactions.map((item) => {
    const isIncome = item.type === "income";
    const symbol = isIncome ? "↗" : "↘";
    const sign = isIncome ? "+" : "−";
    return `
      <article class="transaction-item">
        <span class="transaction-symbol ${item.type}" aria-hidden="true">${symbol}</span>
        <div class="transaction-info">
          <p class="transaction-title">${escapeHTML(item.description)}</p>
          <p class="transaction-meta">${escapeHTML(item.category)} · ${formatDisplayDate(item.date)}</p>
        </div>
        <div class="transaction-right">
          <span class="transaction-amount ${item.type}">${sign}${formatCurrency(item.amount)}</span>
          <button class="delete-button" type="button" data-delete-id="${escapeHTML(item.id)}" aria-label="Delete ${escapeHTML(item.description)}" title="Delete transaction">×</button>
        </div>
      </article>`;
  }).join("");
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[character]);
}

transactionList.addEventListener("click", (event) => {
  const deleteButton = event.target.closest("[data-delete-id]");
  if (!deleteButton) return;
  const id = deleteButton.dataset.deleteId;
  transactions = transactions.filter((item) => item.id !== id);
  saveTransactions();
  renderApp();
});

function renderCategorySummary() {
  const expensesByCategory = transactions
    .filter((item) => item.type === "expense")
    .reduce((totals, item) => {
      totals[item.category] = (totals[item.category] || 0) + item.amount;
      return totals;
    }, {});
  const entries = Object.entries(expensesByCategory).sort((a, b) => b[1] - a[1]);
  const container = document.getElementById("categorySummary");

  if (entries.length === 0) {
    container.innerHTML = '<p class="muted">Your category summary will appear when you add expenses.</p>';
    return;
  }

  const total = entries.reduce((sum, entry) => sum + entry[1], 0);
  container.innerHTML = entries.map(([category, amount]) => {
    const percentage = total ? (amount / total) * 100 : 0;
    return `<div class="category-row">
      <div class="category-line"><strong>${escapeHTML(category)}</strong><span>${formatCurrency(amount)}</span></div>
      <div class="progress-track" role="progressbar" aria-label="${escapeHTML(category)} expenses" aria-valuenow="${percentage.toFixed(0)}" aria-valuemin="0" aria-valuemax="100">
        <div class="progress-fill" style="width:${percentage}%"></div>
      </div>
    </div>`;
  }).join("");
}

function renderApp() {
  renderSummary();
  renderTransactions();
  renderCategorySummary();
}

searchInput.addEventListener("input", renderTransactions);
filterType.addEventListener("change", renderTransactions);

document.getElementById("clearAllButton").addEventListener("click", () => {
  if (transactions.length === 0) return;
  if (window.confirm("Are you sure you want to delete all transactions? This cannot be undone.")) {
    transactions = [];
    saveTransactions();
    renderApp();
  }
});

document.getElementById("exportButton").addEventListener("click", () => {
  if (transactions.length === 0) {
    window.alert("There are no transactions to export yet.");
    return;
  }
  const headings = ["Description", "Amount", "Type", "Category", "Date"];
  const rows = transactions.map((item) => [
    item.description, item.amount.toFixed(2), item.type, item.category, item.date
  ]);
  const csv = [headings, ...rows].map((row) =>
    row.map((value) => `"${String(value).replace(/"/g, '""')}"`).join(",")
  ).join("\r\n");
  const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "moneymate-transactions.csv";
  link.click();
  URL.revokeObjectURL(url);
});

document.getElementById("themeToggle").addEventListener("click", () => {
  document.body.classList.toggle("dark");
  const isDark = document.body.classList.contains("dark");
  document.getElementById("themeToggle").textContent = isDark ? "☀" : "☾";
  document.getElementById("themeToggle").setAttribute("aria-label", isDark ? "Switch to light theme" : "Switch to dark theme");
});

renderApp();
