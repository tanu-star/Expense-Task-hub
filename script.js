// ========================================
// COMPLETE APP WITH AUTHENTICATION
// ========================================

// ===== Variables =====
let currentUser = null;
let users = JSON.parse(localStorage.getItem('users')) || {};
let expenses = [];
let tasks = [];
let currentExpenseFilter = 'all';
let currentTaskFilter = 'all';
let currentLanguage = localStorage.getItem('language') || 'en';
let currentCountry = localStorage.getItem('country') || 'us';
let currentCurrency = { symbol: '$', code: 'USD', name: 'USD $' };

// ===== Currency Map =====
const currencyMap = {
    us: { symbol: '$', code: 'USD', name: 'USD $' },
    gb: { symbol: '£', code: 'GBP', name: 'GBP £' },
    in: { symbol: '₹', code: 'INR', name: '₹ INR' },
    eu: { symbol: '€', code: 'EUR', name: '€ EUR' },
    jp: { symbol: '¥', code: 'JPY', name: '¥ JPY' },
    cn: { symbol: '¥', code: 'CNY', name: '¥ CNY' },
    br: { symbol: 'R$', code: 'BRL', name: 'R$ BRL' },
    ca: { symbol: '$', code: 'CAD', name: 'CAD $' },
    au: { symbol: '$', code: 'AUD', name: 'AUD $' },
    ae: { symbol: 'د.إ', code: 'AED', name: 'د.إ AED' }
};

// ===== Translations =====
const translations = {
    en: {
        "welcome.subtitle": "Manage your finances and tasks in one place",
        "welcome.language": "Select Language",
        "welcome.country": "Select Your Country",
        "welcome.button": "Get Started",
        "tabs.expenses": "Expenses",
        "tabs.tasks": "Tasks",
        "expense.addnew": "Add New Expense",
        "expense.amount": "Amount",
        "expense.description": "Description",
        "expense.category": "Select Category",
        "expense.addbtn": "Add Expense",
        "expense.total": "Total Spent",
        "expense.transactions": "Transactions",
        "expense.recent": "Recent Expenses",
        "expense.empty": "No expenses yet. Add your first expense!",
        "task.addnew": "Add New Task",
        "task.title": "Task Title",
        "task.priority": "Select Priority",
        "task.addbtn": "Add Task",
        "task.pending": "Pending",
        "task.completed": "Completed",
        "task.your": "Your Tasks",
        "task.empty": "No tasks yet. Add your first task!",
        "filter.all": "All"
    },
    es: {
        "welcome.subtitle": "Administra finanzas y tareas en un lugar",
        "welcome.language": "Seleccionar Idioma",
        "welcome.country": "Seleccionar País",
        "welcome.button": "Comenzar",
        "tabs.expenses": "Gastos",
        "tabs.tasks": "Tareas",
        "expense.addnew": "Agregar Gasto",
        "task.addnew": "Nueva Tarea",
        "task.pending": "Pendientes",
        "task.completed": "Completadas"
    },
    hi: {
        "welcome.subtitle": "अपने वित्त और कार्य एक ही जगह पर प्रबंधित करें",
        "welcome.language": "भाषा चुनें",
        "welcome.country": "देश चुनें",
        "welcome.button": "शुरू करें",
        "tabs.expenses": "खर्च",
        "tabs.tasks": "कार्य",
        "task.pending": "लंबित",
        "task.completed": "पूर्ण"
    }
};

// ===== Category Icons =====
const categoryIcons = {
    food: '🍔',
    transport: '🚌',
    shopping: '🛍️',
    bills: '📄',
    entertainment: '🎬',
    health: '💊',
    other: '📦'
};

// ===== DOM Elements =====
const loginScreen = document.getElementById('login-screen');
const settingsScreen = document.getElementById('settings-screen');
const mainApp = document.getElementById('main-app');
const loginForm = document.getElementById('login-form');
const signupForm = document.getElementById('signup-form');
const expenseForm = document.getElementById('expense-form');
const taskForm = document.getElementById('task-form');
const expenseList = document.getElementById('expense-list');
const taskList = document.getElementById('task-list');
const themeToggle = document.getElementById('theme-toggle');
const tabBtns = document.querySelectorAll('.tab-btn');
const tabContents = document.querySelectorAll('.tab-content');
const taskFilterBtns = document.querySelectorAll('.filter-btn');

// ===== Initialize =====
document.addEventListener('DOMContentLoaded', () => {
    // Check if user already logged in
    const savedUser = localStorage.getItem('currentUser');
    if (savedUser && users[savedUser]) {
        loadUserData(savedUser);
        showMainApp();
    } else {
        showLoginScreen();
    }
    
    loadTheme();
    renderExpenses();
    renderTasks();
    updateSummary();
    setDefaultDate();
    updateCurrencyBadge();
    applyTranslations();
});

// ===== Show Login Screen =====
function showLoginScreen() {
    if(loginScreen) loginScreen.style.display = 'flex';
    if(settingsScreen) settingsScreen.style.display = 'none';
    if(mainApp) mainApp.style.display = 'none';
}

// ===== Show Settings Screen =====
function showSettingsScreen() {
    if(loginScreen) loginScreen.style.display = 'none';
    if(settingsScreen) settingsScreen.style.display = 'flex';
    if(mainApp) mainApp.style.display = 'none';
}

// ===== Show Main App =====
function showMainApp() {
    if(loginScreen) loginScreen.style.display = 'none';
    if(settingsScreen) settingsScreen.style.display = 'none';
    if(mainApp) mainApp.style.display = 'block';
    
    // Load user data
    const savedUser = localStorage.getItem('currentUser');
    const userSettings = localStorage.getItem('settings_' + savedUser);
    if (userSettings) {
        const settings = JSON.parse(userSettings);
        currentLanguage = settings.language || 'en';
        currentCountry = settings.country || 'us';
        currentCurrency = currencyMap[currentCountry];
    }
    
    renderExpenses();
    renderTasks();
    updateSummary();
    updateCurrencyBadge();
    applyTranslations();
}

// ===== Toggle Login/Signup Forms =====
function showForm(formName) {
    const btnLogin = document.getElementById('btn-login');
    const btnSignup = document.getElementById('btn-signup');
    const loginFormDiv = document.getElementById('login-form');
    const signupFormDiv = document.getElementById('signup-form');
    
    if (!loginFormDiv || !signupFormDiv) return;
    
    if (formName === 'login') {
        if(btnLogin) btnLogin.classList.add('active');
        if(btnSignup) btnSignup.classList.remove('active');
        loginFormDiv.style.display = 'block';
        signupFormDiv.style.display = 'none';
    } else {
        if(btnSignup) btnSignup.classList.add('active');
        if(btnLogin) btnLogin.classList.remove('active');
        signupFormDiv.style.display = 'block';
        loginFormDiv.style.display = 'none';
    }
}

// ===== Sign Up =====
if (signupForm) {
    signupForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const username = document.getElementById('signup-username').value.trim();
        const password = document.getElementById('signup-password').value;
        const confirm = document.getElementById('signup-confirm').value;
        const errorMsg = document.getElementById('signup-error');
        
        if (!username || !password) {
            if(errorMsg) errorMsg.textContent = 'Please fill all fields!';
            return;
        }
        
        if (password.length < 4) {
            if(errorMsg) errorMsg.textContent = 'Password must be at least 4 characters!';
            return;
        }
        
        if (password !== confirm) {
            if(errorMsg) errorMsg.textContent = 'Passwords do not match!';
            return;
        }
        
        if (users[username]) {
            if(errorMsg) errorMsg.textContent = 'Username already exists!';
            return;
        }
        
        // Create new user
        users[username] = { password: password };
        localStorage.setItem('users', JSON.stringify(users));
        
        // Initialize user data
        localStorage.setItem('expenses_' + username, JSON.stringify([]));
        localStorage.setItem('tasks_' + username, JSON.stringify([]));
        
        // Go to settings
        currentUser = username;
        const newUserName = document.getElementById('new-user-name');
        if(newUserName) newUserName.textContent = username;
        
        showSettingsScreen();
    });
}

// ===== Sign In =====
if (loginForm) {
    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const username = document.getElementById('login-username').value.trim();
        const password = document.getElementById('login-password').value;
        const errorMsg = document.getElementById('login-error');
        
        if (!users[username]) {
            if(errorMsg) errorMsg.textContent = 'Username not found! Sign up first.';
            return;
        }
        
        if (users[username].password !== password) {
            if(errorMsg) errorMsg.textContent = 'Incorrect password!';
            return;
        }
        
        // Success - Load user
        currentUser = username;
        localStorage.setItem('currentUser', username);
        loadUserData(username);
        showMainApp();
    });
}

// ===== Load User Data =====
function loadUserData(username) {
    const userExpenses = localStorage.getItem('expenses_' + username);
    const userTasks = localStorage.getItem('tasks_' + username);
    
    expenses = userExpenses ? JSON.parse(userExpenses) : [];
    tasks = userTasks ? JSON.parse(userTasks) : [];
}

// ===== Save User Data =====
function saveUserData() {
    if (currentUser) {
        localStorage.setItem('expenses_' + currentUser, JSON.stringify(expenses));
        localStorage.setItem('tasks_' + currentUser, JSON.stringify(tasks));
    }
}

// ===== Settings Save =====
const saveSettingsBtn = document.getElementById('save-settings-btn');
if (saveSettingsBtn) {
    saveSettingsBtn.addEventListener('click', () => {
        currentLanguage = document.getElementById('language-select').value;
        currentCountry = document.getElementById('country-select').value;
        currentCurrency = currencyMap[currentCountry];
        
        localStorage.setItem('settings_' + currentUser, JSON.stringify({
            language: currentLanguage,
            country: currentCountry
        }));
        localStorage.setItem('currentUser', currentUser);
        
        showMainApp();
    });
}

// ===== Theme Toggle =====
if (themeToggle) {
    themeToggle.addEventListener('click', () => {
        const body = document.body;
        if (body.getAttribute('data-theme') === 'dark') {
            body.removeAttribute('data-theme');
            localStorage.setItem('theme', 'light');
            themeToggle.innerHTML = '<i class="fas fa-moon"></i>';
        } else {
            body.setAttribute('data-theme', 'dark');
            localStorage.setItem('theme', 'dark');
            themeToggle.innerHTML = '<i class="fas fa-sun"></i>';
        }
    });
}

function loadTheme() {
    const theme = localStorage.getItem('theme');
    if (theme === 'dark') {
        document.body.setAttribute('data-theme', 'dark');
        if(themeToggle) themeToggle.innerHTML = '<i class="fas fa-sun"></i>';
    }
}

function loadCurrency() {
    const saved = JSON.parse(localStorage.getItem('currency'));
    if (saved) {
        currentCurrency = saved;
    }
}

// ===== Tab Switching =====
tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        const tab = btn.dataset.tab;
        
        tabBtns.forEach(b => b.classList.remove('active'));
        tabContents.forEach(c => c.classList.remove('active'));
        
        btn.classList.add('active');
        document.getElementById(tab + '-section').classList.add('active');
    });
});

// ===== Expense Form =====
if (expenseForm) {
    expenseForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const expense = {
            id: Date.now(),
            amount: parseFloat(document.getElementById('expense-amount').value),
            category: document.getElementById('expense-category').value,
            description: document.getElementById('expense-desc').value,
            date: document.getElementById('expense-date').value
        };
        
        expenses.push(expense);
        saveUserData();
        renderExpenses();
        updateSummary();
        expenseForm.reset();
        setDefaultDate();
    });
}

function renderExpenses() {
    if(!expenseList) return;
    expenseList.innerHTML = '';
    
    let filteredExpenses = expenses;
    if (currentExpenseFilter !== 'all') {
        filteredExpenses = expenses.filter(e => e.category === currentExpenseFilter);
    }
    
    filteredExpenses.sort((a, b) => new Date(b.date) - new Date(a.date));
    
    const noExpenses = document.getElementById('no-expenses');
    if (filteredExpenses.length === 0) {
        if(noExpenses) noExpenses.style.display = 'block';
    } else {
        if(noExpenses) noExpenses.style.display = 'none';
        
        filteredExpenses.forEach(expense => {
            const li = document.createElement('li');
            li.innerHTML = `
                <div class="item-left">
                    <div class="item-icon ${expense.category}">${categoryIcons[expense.category]}</div>
                    <div class="item-info">
                        <h4>${expense.description}</h4>
                        <span>${formatDate(expense.date)} • ${expense.category}</span>
                    </div>
                </div>
                <div class="item-right">
                    <strong>${currentCurrency.symbol}${expense.amount.toFixed(2)}</strong>
                    <button class="delete-btn" onclick="deleteExpense(${expense.id})">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            `;
            expenseList.appendChild(li);
        });
    }
}

function deleteExpense(id) {
    expenses = expenses.filter(e => e.id !== id);
    saveUserData();
    renderExpenses();
    updateSummary();
}

const expenseFilter = document.getElementById('expense-filter');
if (expenseFilter) {
    expenseFilter.addEventListener('change', (e) => {
        currentExpenseFilter = e.target.value;
        renderExpenses();
    });
}

// ===== Task Form =====
if (taskForm) {
    taskForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const task = {
            id: Date.now(),
            title: document.getElementById('task-title').value,
            priority: document.getElementById('task-priority').value,
            dueDate: document.getElementById('task-date').value,
            completed: false
        };
        
        tasks.push(task);
        saveUserData();
        renderTasks();
        updateSummary();
        taskForm.reset();
        setDefaultDate();
    });
}

function renderTasks() {
    if(!taskList) return;
    taskList.innerHTML = '';
    
    let filteredTasks = tasks;
    if (currentTaskFilter === 'pending') {
        filteredTasks = tasks.filter(t => !t.completed);
    } else if (currentTaskFilter === 'completed') {
        filteredTasks = tasks.filter(t => t.completed);
    }
    
    const noTasks = document.getElementById('no-tasks');
    if (filteredTasks.length === 0) {
        if(noTasks) noTasks.style.display = 'block';
    } else {
        if(noTasks) noTasks.style.display = 'none';
        
        filteredTasks.forEach(task => {
            const li = document.createElement('li');
            li.className = 'task-item ' + (task.completed ? 'completed' : '');
            li.innerHTML = `
                <div class="item-left">
                    <button class="check-btn ${task.completed ? 'completed' : ''}" onclick="toggleTask(${task.id})">
                        <i class="fas fa-check"></i>
                    </button>
                    <div class="item-info">
                        <h4>${task.title}</h4>
                        <span>
                            <span class="priority-badge ${task.priority}">${task.priority}</span>
                            - ${formatDate(task.dueDate)}
                        </span>
                    </div>
                </div>
                <div class="item-right">
                    <button class="delete-btn" onclick="deleteTask(${task.id})">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            `;
            taskList.appendChild(li);
        });
    }
}

function toggleTask(id) {
    const task = tasks.find(t => t.id === id);
    if (task) {
        task.completed = !task.completed;
        saveUserData();
        renderTasks();
        updateSummary();
    }
}

function deleteTask(id) {
    tasks = tasks.filter(t => t.id !== id);
    saveUserData();
    renderTasks();
    updateSummary();
}

// ===== Task Filter Buttons =====
taskFilterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        taskFilterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentTaskFilter = btn.dataset.filter;
        renderTasks();
    });
});

// ===== Update Summary =====
function updateSummary() {
    const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);
    document.getElementById('total-expenses').textContent = currentCurrency.symbol + totalExpenses.toFixed(2);
    document.getElementById('total-transactions').textContent = expenses.length;
    
    const pendingTasks = tasks.filter(t => !t.completed).length;
    const completedTasks = tasks.filter(t => t.completed).length;
    document.getElementById('pending-tasks').textContent = pendingTasks;
    document.getElementById('completed-tasks').textContent = completedTasks;
}

// ===== Helper Functions =====
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function setDefaultDate() {
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('expense-date').value = today;
    document.getElementById('task-date').value = today;
}

function updateCurrencyBadge() {
    document.getElementById('currency-badge').textContent = currentCurrency.name;
}

function applyTranslations() {
    const lang = translations[currentLanguage] || translations.en;
    
    document.querySelectorAll('[data-i18n]').forEach(el => {
        const key = el.getAttribute('data-i18n');
        if (lang[key]) {
            el.textContent = lang[key];
        }
    });
    
    document.querySelectorAll('[data-placeholder]').forEach(el => {
        const key = el.getAttribute('data-placeholder');
        if (lang[key]) {
            el.placeholder = lang[key];
        }
    });
}

// ===== Logout =====
const logoutBtn = document.getElementById('logout-btn');
if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
        if (confirm('Are you sure you want to logout?')) {
            localStorage.removeItem('currentUser');
            
            expenses = [];
            tasks = [];
            
            showLoginScreen();
        }
    });
}

// ===== Category Detection (for Voice) =====
function detectCategory(text) {
    const lower = text.toLowerCase();
    
    if (lower.match(/food|burger|pizza|coffee|restaurant|lunch|dinner|zomato|swiggy|mcdonald/)) return 'food';
    if (lower.match(/uber|ola|taxi|bus|train|metro|petrol|fuel|auto/)) return 'transport';
    if (lower.match(/amazon|flipkart|shop|clothes|shoe|gift/)) return 'shopping';
    if (lower.match(/bill|electricity|water|rent|wifi|internet/)) return 'bills';
    if (lower.match(/movie|netflix|spotify|game|youtube/)) return 'entertainment';
    if (lower.match(/medicine|doctor|hospital|gym|health/)) return 'health';
    
    return 'other';
}

// ===== Priority Detection (for Voice) =====
function detectTaskPriority(text) {
    const lower = text.toLowerCase();
    
    if (lower.match(/urgent|important|asap|critical|emergency/)) return 'high';
    if (lower.match(/low|sometime|later|whenever/)) return 'low';
    
    return 'medium';
}

// ===== Voice Recognition =====
let recognition;
if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
    const SpeechAPI = window.SpeechRecognition || window.webkitSpeechRecognition;
    recognition = new SpeechAPI();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = 'en-US';
}

function startVoice(inputId, inputType) {
    if (!recognition) {
        alert('Voice not supported! Use Chrome.');
        return;
    }
    
    const inputField = document.getElementById(inputId);
    const voiceBtn = inputField.parentElement.querySelector('.voice-btn');
    
    if (!inputField || !voiceBtn) return;
    
    const target = { input: inputField, btn: voiceBtn, type: inputType };
    
    voiceBtn.classList.add('listening');
    voiceBtn.innerHTML = '<i class="fas fa-waveform"></i>';
    
    recognition.start();
    
    recognition.onresult = function(event) {
        const transcript = event.results[0][0].transcript;
        
        if (target.type === 'number') {
            target.input.value = transcript.replace(/[^0-9.]/g, '');
        } else {
            target.input.value = transcript;
            
            if (target.input.id === 'expense-desc') {
                document.getElementById('expense-category').value = detectCategory(transcript);
            }
            if (target.input.id === 'task-title') {
                document.getElementById('task-priority').value = detectTaskPriority(transcript);
            }
        }
        
        target.btn.classList.remove('listening');
        target.btn.classList.add('success');
        target.btn.innerHTML = '<i class="fas fa-check"></i>';
        
        setTimeout(() => {
            target.btn.classList.remove('success');
            target.btn.innerHTML = '<i class="fas fa-microphone"></i>';
        }, 1500);
    };
    
    recognition.onerror = function(event) {
        target.btn.classList.remove('listening');
        target.btn.innerHTML = '<i class="fas fa-microphone"></i>';
    };
    
    recognition.onend = function() {
        target.btn.classList.remove('listening');
        target.btn.innerHTML = '<i class="fas fa-microphone"></i>';
    };
}