// DOM Elements - Main App
const balance = document.getElementById('balance');
const money_plus = document.getElementById('money-plus');
const money_minus = document.getElementById('money-minus');
const list = document.getElementById('list');
const form = document.getElementById('form');
const text = document.getElementById('text');
const amount = document.getElementById('amount');
const category = document.getElementById('category');
const dateInput = document.getElementById('date');
const typeSelect = document.getElementById('type');

const budgetDisplay = document.getElementById('budget-display');
const budgetProgressBar = document.getElementById('budget-progress-bar');
const budgetSpentText = document.getElementById('budget-spent-text');
const budgetRemainingText = document.getElementById('budget-remaining-text');
const setBudgetBtn = document.getElementById('set-budget-btn');

const searchInput = document.getElementById('search-input');
const filterCategory = document.getElementById('filter-category');
const clearAllBtn = document.getElementById('clear-all-btn');

// DOM Elements - Top Bar & Theme & Auth
const themeToggleBtn = document.getElementById('theme-toggle-btn');
const userDisplayName = document.getElementById('user-display-name');
const authBtn = document.getElementById('auth-btn');
const adminPanelBtn = document.getElementById('admin-panel-btn');

// DOM Elements - Auth Modal
const authModal = document.getElementById('auth-modal');
const closeAuthModal = document.getElementById('close-auth-modal');
const tabLogin = document.getElementById('tab-login');
const tabRegister = document.getElementById('tab-register');
const loginForm = document.getElementById('login-form');
const registerForm = document.getElementById('register-form');

// Category Config
const categoryIcons = {
  Food: { icon: 'fa-utensils', color: '#f59e0b' },
  Housing: { icon: 'fa-house', color: '#8b5cf6' },
  Transport: { icon: 'fa-car', color: '#3b82f6' },
  Utilities: { icon: 'fa-bolt', color: '#eab308' },
  Shopping: { icon: 'fa-bag-shopping', color: '#ec4899' },
  Entertainment: { icon: 'fa-film', color: '#a855f7' },
  Salary: { icon: 'fa-briefcase', color: '#10b981' },
  Freelance: { icon: 'fa-laptop-code', color: '#14b8a6' },
  Investment: { icon: 'fa-chart-line', color: '#06b6d4' },
  Other: { icon: 'fa-tag', color: '#64748b' }
};

// ==========================================
// 1. THEME SWITCHER (Dark vs Light/Day Mode)
// ==========================================
function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  localStorage.setItem('theme', theme);
  if (themeToggleBtn) {
    themeToggleBtn.innerHTML = theme === 'light' 
      ? '<i class="fa-solid fa-sun" style="color: #f59e0b;"></i> Day' 
      : '<i class="fa-solid fa-moon"></i> Dark';
  }
}

function initTheme() {
  const savedTheme = localStorage.getItem('theme') || 'dark';
  applyTheme(savedTheme);
}

if (themeToggleBtn) {
  themeToggleBtn.addEventListener('click', () => {
    const activeTheme = document.documentElement.getAttribute('data-theme') || 'dark';
    const newTheme = activeTheme === 'dark' ? 'light' : 'dark';
    applyTheme(newTheme);
  });
}

// ==========================================
// 2. USER AUTHENTICATION & DATA ISOLATION
// ==========================================
let currentUser = JSON.parse(localStorage.getItem('currentUser')) || null;
let userAccounts = JSON.parse(localStorage.getItem('userAccounts')) || [];

// Ensure default Admin account exists
if (!userAccounts.some(u => u.username.toLowerCase() === 'admin')) {
  userAccounts.unshift({ username: 'admin', email: 'admin@system.local', password: 'admin123', role: 'admin' });
  localStorage.setItem('userAccounts', JSON.stringify(userAccounts));
}

let transactions = [];
let monthlyBudget = 1000;

function getUserStorageKey(suffix) {
  const username = currentUser ? currentUser.username : 'guest';
  return `${suffix}_${username}`;
}

function loadUserData() {
  const key = getUserStorageKey('transactions');
  const storedTx = localStorage.getItem(key);
  transactions = storedTx ? JSON.parse(storedTx) : [];

  const budgetKey = getUserStorageKey('monthlyBudget');
  const storedBudget = localStorage.getItem(budgetKey);
  monthlyBudget = storedBudget ? parseFloat(storedBudget) : 1000;
}

function saveUserData() {
  const key = getUserStorageKey('transactions');
  localStorage.setItem(key, JSON.stringify(transactions));

  const budgetKey = getUserStorageKey('monthlyBudget');
  localStorage.setItem(budgetKey, monthlyBudget);
}

function updateAuthUI() {
  if (userDisplayName && authBtn) {
    if (currentUser) {
      userDisplayName.innerText = `Hi, ${currentUser.username}!`;
      authBtn.innerText = 'Logout';
      authBtn.classList.remove('btn-auth-action');
      authBtn.classList.add('btn-subtle');
    } else {
      userDisplayName.innerText = 'Welcome, Guest!';
      authBtn.innerText = 'Login';
      authBtn.classList.add('btn-auth-action');
      authBtn.classList.remove('btn-subtle');
    }
  }

  if (adminPanelBtn) {
    if (currentUser && currentUser.username.toLowerCase() === 'admin') {
      adminPanelBtn.style.display = 'inline-flex';
    } else {
      adminPanelBtn.style.display = 'none';
    }
  }
}

// Auth Modal Event Handlers
if (authBtn) {
  authBtn.addEventListener('click', () => {
    if (currentUser) {
      currentUser = null;
      localStorage.removeItem('currentUser');
      loadUserData();
      updateAuthUI();
      init();
    } else {
      if (authModal) authModal.style.display = 'flex';
    }
  });
}

if (closeAuthModal) {
  closeAuthModal.addEventListener('click', () => {
    if (authModal) authModal.style.display = 'none';
  });
}

if (tabLogin && tabRegister && loginForm && registerForm) {
  tabLogin.addEventListener('click', () => {
    tabLogin.classList.add('active');
    tabRegister.classList.remove('active');
    loginForm.style.display = 'block';
    registerForm.style.display = 'none';
  });

  tabRegister.addEventListener('click', () => {
    tabRegister.classList.add('active');
    tabLogin.classList.remove('active');
    loginForm.style.display = 'none';
    registerForm.style.display = 'block';
  });
}

if (loginForm) {
  loginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const uVal = document.getElementById('login-username').value.trim();
    const pVal = document.getElementById('login-password').value.trim();

    const matched = userAccounts.find(acc => acc.username.toLowerCase() === uVal.toLowerCase() && acc.password === pVal);
    if (matched) {
      currentUser = matched;
      localStorage.setItem('currentUser', JSON.stringify(currentUser));
      if (authModal) authModal.style.display = 'none';
      loginForm.reset();
      loadUserData();
      updateAuthUI();
      init();
    } else {
      alert('Invalid username or password');
    }
  });
}

if (registerForm) {
  registerForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const uVal = document.getElementById('reg-username').value.trim();
    const eVal = document.getElementById('reg-email').value.trim();
    const pVal = document.getElementById('reg-password').value.trim();

    if (userAccounts.some(acc => acc.username.toLowerCase() === uVal.toLowerCase())) {
      alert('Username already taken');
      return;
    }

    const newUser = { username: uVal, email: eVal, password: pVal, role: 'user' };
    userAccounts.push(newUser);
    localStorage.setItem('userAccounts', JSON.stringify(userAccounts));

    currentUser = newUser;
    localStorage.setItem('currentUser', JSON.stringify(currentUser));
    if (authModal) authModal.style.display = 'none';
    registerForm.reset();
    loadUserData();
    updateAuthUI();
    init();
  });
}

// ==========================================
// 3. MAIN EXPENSE TRACKER LOGIC
// ==========================================

function addTransaction(e) {
  e.preventDefault();

  const textVal = text ? text.value.trim() : '';
  const amountVal = amount ? parseFloat(amount.value) : 0;
  const categoryVal = category ? category.value : 'Other';
  const typeVal = typeSelect ? typeSelect.value : 'expense';
  const dateVal = dateInput ? dateInput.value : new Date().toISOString().split('T')[0];

  if (!amountVal || isNaN(amountVal) || amountVal <= 0) {
    alert('Please enter a valid amount');
    return;
  }

  const finalAmount = typeVal === 'expense' ? -Math.abs(amountVal) : Math.abs(amountVal);
  const description = textVal || `${categoryVal} (${typeVal === 'expense' ? 'Debit' : 'Credit'})`;

  const transaction = {
    id: Date.now(),
    text: description,
    amount: finalAmount,
    category: categoryVal,
    date: dateVal
  };

  transactions.push(transaction);
  saveUserData();
  init();

  if (form) form.reset();
  if (dateInput) dateInput.valueAsDate = new Date();
}

function removeTransaction(id) {
  transactions = transactions.filter(t => t.id !== id);
  saveUserData();
  init();
}

window.removeTransaction = removeTransaction;

function updateValues() {
  const amounts = transactions.map(t => parseFloat(t.amount));
  const total = amounts.reduce((acc, item) => (acc += item), 0).toFixed(2);
  const income = amounts.filter(item => item > 0).reduce((acc, item) => (acc += item), 0).toFixed(2);
  const expense = (amounts.filter(item => item < 0).reduce((acc, item) => (acc += item), 0) * -1).toFixed(2);

  if (balance) balance.innerText = `${total}`;
  if (money_plus) money_plus.innerText = `+${income}`;
  if (money_minus) money_minus.innerText = `-${expense}`;

  // Monthly Budget calculations
  if (budgetDisplay) budgetDisplay.innerText = `${monthlyBudget.toFixed(2)}`;
  const budgetSpent = parseFloat(expense);
  const budgetRemaining = monthlyBudget - budgetSpent;
  const percentSpent = Math.min(Math.round((budgetSpent / monthlyBudget) * 100), 100);

  if (budgetProgressBar) {
    budgetProgressBar.style.width = `${percentSpent}%`;
    if (percentSpent > 90) {
      budgetProgressBar.style.background = 'linear-gradient(90deg, #f43f5e 0%, #e11d48 100%)';
    } else if (percentSpent > 70) {
      budgetProgressBar.style.background = 'linear-gradient(90deg, #f59e0b 0%, #d97706 100%)';
    } else {
      budgetProgressBar.style.background = 'linear-gradient(90deg, #10b981 0%, #34d399 100%)';
    }
  }

  if (budgetSpentText) budgetSpentText.innerText = `${budgetSpent.toFixed(2)} spent`;
  if (budgetRemainingText) {
    budgetRemainingText.innerText = budgetRemaining >= 0 
      ? `${budgetRemaining.toFixed(2)} left` 
      : `${Math.abs(budgetRemaining).toFixed(2)} over budget!`;
    budgetRemainingText.style.color = budgetRemaining < 0 ? 'var(--danger)' : 'var(--text-secondary)';
  }
}

if (setBudgetBtn) {
  setBudgetBtn.addEventListener('click', () => {
    const input = prompt('Enter your target monthly spending budget:', monthlyBudget);
    if (input !== null) {
      const parsed = parseFloat(input);
      if (!isNaN(parsed) && parsed > 0) {
        monthlyBudget = parsed;
        saveUserData();
        updateValues();
      }
    }
  });
}

function init() {
  if (!list) return;
  list.innerHTML = '';

  const query = searchInput ? searchInput.value.toLowerCase().trim() : '';
  const selectedCat = filterCategory ? filterCategory.value : 'ALL';

  const filtered = transactions.filter(t => {
    const matchesQuery = t.text.toLowerCase().includes(query) || (t.category && t.category.toLowerCase().includes(query));
    const matchesCat = selectedCat === 'ALL' || t.category === selectedCat;
    return matchesQuery && matchesCat;
  });

  if (filtered.length === 0) {
    list.innerHTML = `<li class="empty-state">No transactions found</li>`;
  } else {
    filtered.forEach(t => {
      const sign = t.amount < 0 ? '-' : '+';
      const typeClass = t.amount < 0 ? 'minus' : 'plus';
      const catInfo = categoryIcons[t.category] || categoryIcons.Other;

      const item = document.createElement('li');
      item.classList.add(typeClass);

      item.innerHTML = `
        <div style="display: flex; align-items: center; gap: 12px;">
          <div style="width: 36px; height: 36px; border-radius: 10px; background: rgba(255,255,255,0.06); display: flex; align-items: center; justify-content: center; color: ${catInfo.color}">
            <i class="fa-solid ${catInfo.icon}"></i>
          </div>
          <div>
            <strong class="tx-title">${t.text}</strong>
            <small class="tx-date">${t.date || 'No Date'} • ${t.category}</small>
          </div>
        </div>
        <div class="transaction-actions">
          <span class="tx-amount ${typeClass}">${sign}${Math.abs(t.amount).toFixed(2)}</span>
          <button class="delete-btn" onclick="removeTransaction(${t.id})" title="Delete"><i class="fa-solid fa-xmark"></i></button>
        </div>
      `;

      list.appendChild(item);
    });
  }

  updateValues();
}

if (searchInput) searchInput.addEventListener('input', init);
if (filterCategory) filterCategory.addEventListener('change', init);

if (clearAllBtn) {
  clearAllBtn.addEventListener('click', () => {
    if (confirm('Are you sure you want to clear all transactions for this account?')) {
      transactions = [];
      saveUserData();
      init();
    }
  });
}

// PDF Export Handler
const exportPdfBtn = document.getElementById('export-pdf-btn');
if (exportPdfBtn) {
  exportPdfBtn.addEventListener('click', () => {
    if (typeof window.jspdf === 'undefined') {
      alert('PDF library not loaded');
      return;
    }
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(18);
    doc.text('Expense Tracker Statement', 14, 20);

    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    const userStr = currentUser ? currentUser.username : 'Guest';
    doc.text(`Account: ${userStr} | Generated: ${new Date().toLocaleDateString()}`, 14, 28);

    const tableData = transactions.map(t => [
      t.date || 'N/A',
      t.text,
      t.category || 'Other',
      t.amount < 0 ? 'Expense' : 'Income',
      Math.abs(t.amount).toFixed(2)
    ]);

    doc.autoTable({
      startY: 34,
      head: [['Date', 'Description', 'Category', 'Type', 'Amount']],
      body: tableData,
      theme: 'striped',
      headStyles: { fillColor: [59, 130, 246] }
    });

    doc.save(`statement_${userStr}_${Date.now()}.pdf`);
  });
}

// Admin Control Panel Logic
function initAdminPage() {
  initTheme();

  const totalUsersEl = document.getElementById('total-users');
  const totalTxEl = document.getElementById('total-tx');
  const totalSystemIncomeEl = document.getElementById('total-system-income');
  const userTableBodyEl = document.getElementById('user-table-body');
  const auditTableBodyEl = document.getElementById('audit-table-body');

  function renderAdmin() {
    const users = JSON.parse(localStorage.getItem('userAccounts')) || [];
    if (totalUsersEl) totalUsersEl.innerText = users.length;

    let allTx = [];
    let systemIncome = 0;

    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key.startsWith('transactions_')) {
        const username = key.replace('transactions_', '');
        const items = JSON.parse(localStorage.getItem(key)) || [];
        items.forEach(it => {
          allTx.push({ ...it, owner: username });
          if (it.amount > 0) systemIncome += parseFloat(it.amount);
        });
      }
    }

    if (totalTxEl) totalTxEl.innerText = allTx.length;
    if (totalSystemIncomeEl) totalSystemIncomeEl.innerText = `+${systemIncome.toFixed(2)}`;

    if (userTableBodyEl) {
      userTableBodyEl.innerHTML = '';
      users.forEach(u => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
          <td><strong>${u.username}</strong></td>
          <td>${u.email}</td>
          <td><span class="role-badge ${u.role === 'admin' ? 'admin' : 'user'}">${u.role}</span></td>
          <td>
            ${u.username.toLowerCase() !== 'admin' ? `<button class="btn-action-small" onclick="deleteUserAccount('${u.username}')">Delete</button>` : ''}
          </td>
        `;
        userTableBodyEl.appendChild(tr);
      });
    }

    if (auditTableBodyEl) {
      auditTableBodyEl.innerHTML = '';
      allTx.sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0));

      allTx.slice(0, 50).forEach(it => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
          <td><strong>${it.owner}</strong></td>
          <td>${it.date || 'N/A'}</td>
          <td>${it.text}</td>
          <td>${it.category || 'Other'}</td>
          <td><span style="color: ${it.amount < 0 ? 'var(--danger)' : 'var(--success)'}">${it.amount < 0 ? 'Expense' : 'Income'}</span></td>
          <td><strong>${Math.abs(it.amount).toFixed(2)}</strong></td>
        `;
        auditTableBodyEl.appendChild(tr);
      });
    }
  }

  window.deleteUserAccount = function(username) {
    if (confirm(`Are you sure you want to delete user account "${username}"?`)) {
      let users = JSON.parse(localStorage.getItem('userAccounts')) || [];
      users = users.filter(u => u.username !== username);
      localStorage.setItem('userAccounts', JSON.stringify(users));
      localStorage.removeItem(`transactions_${username}`);
      renderAdmin();
    }
  };

  renderAdmin();
}

window.initAdminPage = initAdminPage;

document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  loadUserData();
  updateAuthUI();

  if (list) {
    if (form) form.addEventListener('submit', addTransaction);
    if (dateInput && !dateInput.value) dateInput.valueAsDate = new Date();
    init();
  }
});
