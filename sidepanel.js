// sidepanel.js
// Theme management
const body = document.body;
const themeBtn = document.getElementById('themeBtn');
const savedTheme = localStorage.getItem('theme') || 'light';
body.className = savedTheme;

themeBtn.addEventListener('click', () => {
  const newTheme = body.classList.contains('light') ? 'dark' : 'light';
  body.className = newTheme;
  localStorage.setItem('theme', newTheme);
});

// Language list
const languages = [
  { code: 'darija', name: 'Darija (Moroccan Arabic)' },
  { code: 'arabic', name: 'Arabic' },
  { code: 'english', name: 'English' },
  { code: 'french', name: 'French' },
  { code: 'spanish', name: 'Spanish' },
  { code: 'german', name: 'German' },
  { code: 'italian', name: 'Italian' },
  { code: 'portuguese', name: 'Portuguese' },
  { code: 'russian', name: 'Russian' },
  { code: 'chinese', name: 'Chinese (Simplified)' },
  { code: 'chinese-traditional', name: 'Chinese (Traditional)' },
  { code: 'japanese', name: 'Japanese' },
  { code: 'korean', name: 'Korean' },
  { code: 'hindi', name: 'Hindi' },
  { code: 'bengali', name: 'Bengali' },
  { code: 'urdu', name: 'Urdu' },
  { code: 'turkish', name: 'Turkish' },
  { code: 'dutch', name: 'Dutch' },
  { code: 'polish', name: 'Polish' },
  { code: 'swedish', name: 'Swedish' },
  { code: 'norwegian', name: 'Norwegian' },
  { code: 'danish', name: 'Danish' },
  { code: 'finnish', name: 'Finnish' },
  { code: 'greek', name: 'Greek' },
  { code: 'hebrew', name: 'Hebrew' },
  { code: 'thai', name: 'Thai' },
  { code: 'vietnamese', name: 'Vietnamese' },
  { code: 'indonesian', name: 'Indonesian' },
  { code: 'malay', name: 'Malay' },
  { code: 'tagalog', name: 'Tagalog' },
  { code: 'swahili', name: 'Swahili' },
  { code: 'persian', name: 'Persian (Farsi)' },
  { code: 'romanian', name: 'Romanian' },
  { code: 'czech', name: 'Czech' },
  { code: 'hungarian', name: 'Hungarian' },
  { code: 'ukrainian', name: 'Ukrainian' },
  { code: 'catalan', name: 'Catalan' },
  { code: 'croatian', name: 'Croatian' },
  { code: 'serbian', name: 'Serbian' },
  { code: 'slovak', name: 'Slovak' },
  { code: 'bulgarian', name: 'Bulgarian' },
  { code: 'lithuanian', name: 'Lithuanian' },
  { code: 'latvian', name: 'Latvian' },
  { code: 'estonian', name: 'Estonian' },
  { code: 'icelandic', name: 'Icelandic' },
  { code: 'maltese', name: 'Maltese' },
  { code: 'albanian', name: 'Albanian' },
  { code: 'macedonian', name: 'Macedonian' },
  { code: 'slovenian', name: 'Slovenian' },
  { code: 'armenian', name: 'Armenian' },
  { code: 'georgian', name: 'Georgian' },
  { code: 'azerbaijani', name: 'Azerbaijani' },
  { code: 'kazakh', name: 'Kazakh' },
  { code: 'uzbek', name: 'Uzbek' },
  { code: 'nepali', name: 'Nepali' },
  { code: 'sinhala', name: 'Sinhala' },
  { code: 'tamil', name: 'Tamil' },
  { code: 'telugu', name: 'Telugu' },
  { code: 'marathi', name: 'Marathi' },
  { code: 'gujarati', name: 'Gujarati' },
  { code: 'kannada', name: 'Kannada' },
  { code: 'malayalam', name: 'Malayalam' },
  { code: 'punjabi', name: 'Punjabi' },
  { code: 'amharic', name: 'Amharic' },
  { code: 'hausa', name: 'Hausa' },
  { code: 'yoruba', name: 'Yoruba' },
  { code: 'zulu', name: 'Zulu' }
];

// ============================================
// AUTHENTICATION SYSTEM - UPDATED
// ============================================

const API_CONFIG = {
  baseUrl: 'http://localhost:8080/translation-service',
  credentials: null
};

// DOM Elements for auth
const loginBtn = document.getElementById('loginBtn');
const logoutBtn = document.getElementById('logoutBtn');
const authStatus = document.getElementById('authStatus');
const connectionStatus = document.getElementById('connectionStatus');

// Encode credentials for Basic Auth
function getAuthHeader() {
  if (!API_CONFIG.credentials) {
    throw new Error('Not authenticated');
  }
  const { username, password } = API_CONFIG.credentials;
  const encoded = btoa(`${username}:${password}`);
  return `Basic ${encoded}`;
}

// Test if credentials are valid
async function testCredentials(username, password) {
  try {
    const url = `${API_CONFIG.baseUrl}/rest/translate?text=test&to=english`;
    const encoded = btoa(`${username}:${password}`);

    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Authorization': `Basic ${encoded}`,
        'Content-Type': 'application/json'
      }
    });

    return response.ok;
  } catch (error) {
    console.error('Connection test failed:', error);
    return false;
  }
}

// Save credentials
async function saveCredentials(username, password, remember) {
  const credentials = { username, password };

  if (remember) {
    await chrome.storage.local.set({ credentials });
  }

  API_CONFIG.credentials = credentials;
}

// Load saved credentials on startup
async function loadSavedCredentials() {
  try {
    const result = await chrome.storage.local.get('credentials');
    if (result.credentials) {
      API_CONFIG.credentials = result.credentials;

      // Auto-fill the form
      document.getElementById('username').value = result.credentials.username || '';
      document.getElementById('password').value = result.credentials.password || '';

      // Test the saved credentials
      const isValid = await testCredentials(
        result.credentials.username,
        result.credentials.password
      );

      if (isValid) {
        showAuthStatus('Logged in with saved credentials', 'success');
        updateUIForLoggedInState(true);
      } else {
        showAuthStatus('Saved credentials expired. Please login again.', 'error');
        await clearCredentials();
      }
    }
  } catch (error) {
    console.error('Failed to load credentials:', error);
  }
}

// Clear credentials
async function clearCredentials() {
  API_CONFIG.credentials = null;
  await chrome.storage.local.remove('credentials');
  updateUIForLoggedInState(false);
  showAuthStatus('Logged out', 'info');
}

// Update UI based on login state
function updateUIForLoggedInState(isLoggedIn) {
  if (isLoggedIn) {
    loginBtn.style.display = 'none';
    logoutBtn.style.display = 'block';
    connectionStatus.innerHTML = '<i class="fas fa-circle connected"></i> Connected';
    connectionStatus.classList.add('connected');

    // Enable translate tab
    document.querySelector('[data-tab="translate"]').disabled = false;
  } else {
    loginBtn.style.display = 'block';
    logoutBtn.style.display = 'none';
    connectionStatus.innerHTML = '<i class="fas fa-circle"></i> Not connected';
    connectionStatus.classList.remove('connected');

    // Disable translate tab if not logged in
    document.querySelector('[data-tab="translate"]').disabled = true;
  }
}

// Show auth status messages
function showAuthStatus(message, type = 'info') {
  authStatus.textContent = message;
  authStatus.className = `auth-status ${type}`;
  authStatus.style.display = 'block';

  setTimeout(() => {
    authStatus.style.display = 'none';
  }, type === 'error' ? 5000 : 3000);
}

// Login function
async function login() {
  const username = document.getElementById('username').value.trim();
  const password = document.getElementById('password').value;
  const remember = document.getElementById('rememberMe').checked;

  if (!username || !password) {
    showAuthStatus('Please enter both username and password', 'error');
    return;
  }

  loginBtn.disabled = true;
  loginBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Logging in...';

  try {
    // Test credentials
    const isValid = await testCredentials(username, password);

    if (isValid) {
      // Save credentials
      await saveCredentials(username, password, remember);

      // Update UI
      updateUIForLoggedInState(true);
      showAuthStatus('Login successful!', 'success');

      // Switch to translate tab after successful login
      setTimeout(() => {
        document.querySelector('[data-tab="translate"]').click();
      }, 1000);
    } else {
      showAuthStatus('Invalid credentials or service unavailable', 'error');
      await clearCredentials();
    }
  } catch (error) {
    console.error('Login error:', error);
    showAuthStatus('Connection error: ' + error.message, 'error');
  } finally {
    loginBtn.disabled = false;
    loginBtn.innerHTML = '<i class="fas fa-sign-in-alt"></i> Login';
  }
}

// Logout function
async function logout() {
  await clearCredentials();
  document.getElementById('username').value = '';
  document.getElementById('password').value = '';
}

// Event listeners for auth
loginBtn.addEventListener('click', login);
logoutBtn.addEventListener('click', logout);

// Also allow pressing Enter in password field to login
document.getElementById('password').addEventListener('keypress', (e) => {
  if (e.key === 'Enter') {
    login();
  }
});

// Initialize authentication on load
document.addEventListener('DOMContentLoaded', async () => {
  // Load saved credentials
  await loadSavedCredentials();

  // Update tabs to require auth for translate tab
  const translateTab = document.querySelector('[data-tab="translate"]');
  translateTab.addEventListener('click', (e) => {
    if (!API_CONFIG.credentials) {
      e.preventDefault();
      showAuthStatus('Please login first to use translation', 'error');
      document.querySelector('[data-tab="auth"]').click();
    }
  });
});

// Searchable dropdown functionality
const dropdownHeader = document.getElementById('dropdownHeader');
const dropdownContent = document.getElementById('dropdownContent');
const dropdownArrow = document.getElementById('dropdownArrow');
const selectedLangSpan = document.getElementById('selectedLang');
const langSearch = document.getElementById('langSearch');
const langList = document.getElementById('langList');
const toLang = document.getElementById('toLang');

let selectedLanguage = languages[0];

// Initialize language list
function renderLanguages(filter = '') {
  const filtered = languages.filter(lang =>
    lang.name.toLowerCase().includes(filter.toLowerCase())
  );

  if (filtered.length === 0) {
    langList.innerHTML = '<div class="no-results">No languages found</div>';
    return;
  }

  langList.innerHTML = filtered.map(lang => `
    <div class="dropdown-item ${lang.code === selectedLanguage.code ? 'selected' : ''}" data-code="${lang.code}">
      ${lang.name}
    </div>
  `).join('');

  // Add click handlers
  document.querySelectorAll('.dropdown-item').forEach(item => {
    item.addEventListener('click', () => {
      selectedLanguage = languages.find(l => l.code === item.dataset.code);
      selectedLangSpan.textContent = selectedLanguage.name;
      toLang.value = selectedLanguage.code;
      closeDropdown();
    });
  });
}

function openDropdown() {
  dropdownContent.classList.add('show');
  dropdownHeader.classList.add('open');
  dropdownArrow.classList.add('open');
  langSearch.value = '';
  langSearch.focus();
  renderLanguages();
}

function closeDropdown() {
  dropdownContent.classList.remove('show');
  dropdownHeader.classList.remove('open');
  dropdownArrow.classList.remove('open');
}

dropdownHeader.addEventListener('click', (e) => {
  if (dropdownContent.classList.contains('show')) {
    closeDropdown();
  } else {
    openDropdown();
  }
});

langSearch.addEventListener('input', (e) => {
  renderLanguages(e.target.value);
});

langSearch.addEventListener('click', (e) => {
  e.stopPropagation();
});

// Close dropdown when clicking outside
document.addEventListener('click', (e) => {
  if (!e.target.closest('.language-dropdown')) {
    closeDropdown();
  }
});

// Initialize
renderLanguages();
toLang.value = selectedLanguage.code;

// Tab management
const tabs = document.querySelectorAll('.tab');
const tabContents = document.querySelectorAll('.tab-content');

tabs.forEach(tab => {
  tab.addEventListener('click', () => {
    tabs.forEach(t => t.classList.remove('active'));
    tabContents.forEach(c => c.classList.remove('active'));
    tab.classList.add('active');
    document.getElementById(`${tab.dataset.tab}-tab`).classList.add('active');
    if (tab.dataset.tab === 'history') loadHistory();
  });
});

// Help modal
const helpModal = document.getElementById('helpModal');
const helpBtn = document.getElementById('helpBtn');
const closeHelp = document.getElementById('closeHelp');

helpBtn.addEventListener('click', () => helpModal.style.display = 'block');
closeHelp.addEventListener('click', () => helpModal.style.display = 'none');
helpModal.addEventListener('click', (e) => {
  if (e.target === helpModal) helpModal.style.display = 'none';
});

// Translation logic
const inputText = document.getElementById('inputText');
const translateBtn = document.getElementById('translateBtn');
const resultContainer = document.getElementById('resultContainer');
const result = document.getElementById('result');
const status = document.getElementById('status');
const autoDetect = document.getElementById('autoDetect');
const clearInputBtn = document.getElementById('clearInputBtn');
const copyBtn = document.getElementById('copyBtn');

// Clear input button
clearInputBtn.addEventListener('click', () => {
  inputText.value = '';
  resultContainer.classList.remove('show');
  inputText.focus();
});

// Copy button
copyBtn.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(result.textContent);
    copyBtn.innerHTML = '<i class="fas fa-check"></i> Copied';
    copyBtn.classList.add('copied');
    setTimeout(() => {
      copyBtn.innerHTML = '<i class="far fa-copy"></i> Copy';
      copyBtn.classList.remove('copied');
    }, 2000);
  } catch (err) {
    showStatus('Failed to copy');
  }
});

// Auto-detect setting
const savedAutoDetect = localStorage.getItem('autoDetect') === 'true';
autoDetect.checked = savedAutoDetect;

autoDetect.addEventListener('change', (e) => {
  localStorage.setItem('autoDetect', e.target.checked);
  if (e.target.checked) {
    chrome.runtime.sendMessage({ action: 'enableAutoDetect' });
    showStatus('Auto-detect enabled', 2000);
  } else {
    chrome.runtime.sendMessage({ action: 'disableAutoDetect' });
    showStatus('Auto-detect disabled', 2000);
  }
});

// Listen for selected text from background script
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'selectedText') {
    inputText.value = request.text;
    showStatus('Text captured', 1500);
  }
});

// Initialize auto-detect state on load
if (savedAutoDetect) {
  chrome.runtime.sendMessage({ action: 'enableAutoDetect' });
}

function showStatus(message, duration = 2000) {
  status.textContent = message;
  status.style.display = 'inline-block';
  setTimeout(() => status.style.display = 'none', duration);
}

translateBtn.addEventListener('click', translate);

async function translate() {
  // Check if logged in
  if (!API_CONFIG.credentials) {
    showAuthStatus('Please login first', 'error');
    document.querySelector('[data-tab="auth"]').click();
    return;
  }

  const text = inputText.value.trim();
  const to = toLang.value;

  if (!text) {
    showStatus('Please enter some text');
    return;
  }

  translateBtn.disabled = true;
  translateBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Translating...';
  resultContainer.classList.remove('show');

  try {
    const url = `${API_CONFIG.baseUrl}/rest/translate?text=${encodeURIComponent(text)}&to=${to}`;

    const res = await fetch(url, {
      method: 'GET',
      headers: {
        'Authorization': getAuthHeader(),
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      }
    });

    if (res.status === 401) {
      showStatus('Session expired. Please login again.');
      await clearCredentials();
      updateUIForLoggedInState(false);
      document.querySelector('[data-tab="auth"]').click();
      return;
    }

    if (res.status === 403) {
      throw new Error('Access forbidden. Your user may not have the correct role.');
    }

    if (!res.ok) {
      throw new Error(`HTTP error! status: ${res.status}`);
    }

    const data = await res.json();

    if (data.translation) {
      result.textContent = data.translation;
      resultContainer.classList.add('show');
      saveToHistory(text, data.translation, to);
      showStatus('Translation complete', 1500);
    } else {
      result.textContent = 'Error: No translation received';
      resultContainer.classList.add('show');
    }
  } catch (error) {
    console.error('Translation error:', error);
    result.textContent = `Error: ${error.message}`;
    resultContainer.classList.add('show');
    showStatus('Translation failed');
  } finally {
    translateBtn.disabled = false;
    translateBtn.innerHTML = '<i class="fas fa-exchange-alt"></i> Translate';
  }
}

// History management
function saveToHistory(original, translation, lang) {
  let history = JSON.parse(localStorage.getItem('translationHistory') || '[]');
  history.unshift({ original, translation, lang, timestamp: Date.now() });
  history = history.slice(0, 20);
  localStorage.setItem('translationHistory', JSON.stringify(history));
}

function loadHistory() {
  const history = JSON.parse(localStorage.getItem('translationHistory') || '[]');
  const historyList = document.getElementById('historyList');
  const clearBtn = document.getElementById('clearHistory');

  if (history.length === 0) {
    historyList.innerHTML = '<div class="empty-state">No translation history yet</div>';
    clearBtn.style.display = 'none';
    return;
  }

  clearBtn.style.display = 'block';
  historyList.innerHTML = history.map((item, index) => `
    <div class="history-item" data-index="${index}">
      <div class="history-original">${escapeHtml(item.original)}</div>
      <div class="history-translation">→ ${escapeHtml(item.translation)}</div>
    </div>
  `).join('');

  document.querySelectorAll('.history-item').forEach(item => {
    item.addEventListener('click', () => {
      const index = parseInt(item.dataset.index);
      const historyItem = history[index];
      inputText.value = historyItem.original;
      toLang.value = historyItem.lang;
      tabs[0].click();
    });
  });
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

document.getElementById('clearHistory').addEventListener('click', () => {
  if (confirm('Clear all translation history?')) {
    localStorage.removeItem('translationHistory');
    loadHistory();
    showStatus('History cleared', 1500);
  }
});

// Keyboard shortcuts
document.addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
    translate();
  } else if (e.key === 'Escape') {
    inputText.value = '';
    resultContainer.classList.remove('show');
  }
});
