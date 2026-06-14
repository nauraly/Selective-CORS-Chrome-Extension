// =============================================================================
// Selective CORS Unblocker - Popup Logic
// Copyright (c) 2024 Nauraly.com — https://nauraly.com
// =============================================================================

const STORAGE_KEYS = {
  DOMAINS: 'corsDomains',
  ENABLED: 'corsEnabled'
};

// --- DOM elements ---
const enableToggle = document.getElementById('enableToggle');
const statusLabel = document.getElementById('statusLabel');
const domainCountEl = document.getElementById('domainCount');
const optionsBtn = document.getElementById('optionsBtn');

// --- State ---

async function loadState() {
  const result = await chrome.storage.sync.get([
    STORAGE_KEYS.DOMAINS,
    STORAGE_KEYS.ENABLED
  ]);
  return {
    domains: result[STORAGE_KEYS.DOMAINS] || [],
    enabled: result[STORAGE_KEYS.ENABLED] !== false
  };
}

async function setEnabled(enabled) {
  await chrome.storage.sync.set({ [STORAGE_KEYS.ENABLED]: enabled });
}

// --- Rendering ---

async function renderStatus(enabled) {
  enableToggle.checked = enabled;
  const lang = await getLanguage();
  if (enabled) {
    statusLabel.textContent = getMessage('popupStatusOn', {}, lang);
    statusLabel.className = 'status-badge status-on';
  } else {
    statusLabel.textContent = getMessage('popupStatusOff', {}, lang);
    statusLabel.className = 'status-badge status-off';
  }
}

async function renderCounter(domains) {
  const lang = await getLanguage();
  domainCountEl.textContent = getPlural('popupDomains', domains.length, {}, lang);
}

async function refreshUI() {
  const { domains, enabled } = await loadState();
  await translateDOM();          // static i18n first
  await renderStatus(enabled);   // then dynamic elements
  await renderCounter(domains);  // counter last (no data-i18n attribute)
}

// --- Event listeners ---

enableToggle.addEventListener('change', async () => {
  const enabled = enableToggle.checked;
  await setEnabled(enabled);
  await renderStatus(enabled);
});

optionsBtn.addEventListener('click', () => {
  chrome.runtime.openOptionsPage();
});

// --- Initialisation ---
refreshUI();
