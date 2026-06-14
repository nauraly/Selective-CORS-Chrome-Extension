// =============================================================================
// Selective CORS Unblocker - Options Page Logic
// Copyright (c) 2024 Nauraly.com — https://nauraly.com
// =============================================================================

const STORAGE_KEY = 'corsDomains';

// --- DOM elements ---
const domainInput = document.getElementById('domainInput');
const addBtn = document.getElementById('addBtn');
const validationMsg = document.getElementById('validationMsg');
const domainList = document.getElementById('domainList');
const domainCount = document.getElementById('domainCount');
const searchInput = document.getElementById('searchInput');
const noSearchResults = document.getElementById('noSearchResults');
const clearAllBtn = document.getElementById('clearAllBtn');
const exportBtn = document.getElementById('exportBtn');
const importBtn = document.getElementById('importBtn');
const importFileInput = document.getElementById('importFileInput');
const langSelect = document.getElementById('langSelect');
const clearModal = document.getElementById('clearModal');
const clearModalTitle = document.getElementById('clearModalTitle');
const clearModalBody = document.getElementById('clearModalBody');
const clearModalConfirm = document.getElementById('clearModalConfirm');
const clearModalCancel = document.getElementById('clearModalCancel');
const brandingLink = document.getElementById('brandingLink');

// --- Domain validation (IDN-aware, Unicode-safe) ---
// Matches full-qualified domain names including internationalised labels.
//   - Optional " *."  wildcard prefix
//   - Labels: 1-63 Unicode letters/digits, may contain hyphens (not at edges)
//   - TLD:    at least 2 Unicode letters
const DOMAIN_REGEX =
  /^(?:[*][.])?(?:[\p{L}\p{N}](?:[\p{L}\p{N}-]{0,61}[\p{L}\p{N}])?[.])+[\p{L}]{2,}$/u;

function isValidDomain(domain) {
  // Normalise first (lower-case, strip protocol / path / port)
  const d = normalizeDomain(domain);
  return DOMAIN_REGEX.test(d);
}

function normalizeDomain(input) {
  let cleaned = input.trim().toLowerCase();
  cleaned = cleaned.replace(/^https?:\/\//, '');
  cleaned = cleaned.split('/')[0];
  cleaned = cleaned.split('?')[0];
  cleaned = cleaned.split('#')[0];
  cleaned = cleaned.split(':')[0];
  return cleaned;
}

// --- Persistence ---

async function getDomains() {
  const result = await chrome.storage.sync.get(STORAGE_KEY);
  return result[STORAGE_KEY] || [];
}

async function saveDomains(domains) {
  await chrome.storage.sync.set({ [STORAGE_KEY]: domains });
}

// --- Rendering ---

function renderDomainItem(domain, index) {
  const item = document.createElement('div');
  item.className = 'domain-item';

  const text = document.createElement('span');
  text.className = 'domain-text';
  text.textContent = domain;

  const removeBtn = document.createElement('button');
  removeBtn.className = 'remove-btn';
  removeBtn.innerHTML = '&#x2715;';
  removeBtn.setAttribute('data-i18n-aria', 'removeDomainAria');
  removeBtn.setAttribute('aria-label', `Remove ${domain}`);
  removeBtn.addEventListener('click', () => removeDomain(index));

  item.appendChild(text);
  item.appendChild(removeBtn);
  return item;
}

function renderDomainList(domains) {
  domainList.innerHTML = '';
  noSearchResults.style.display = 'none';

  if (domains.length === 0) {
    const empty = document.createElement('p');
    empty.className = 'empty-state';
    empty.setAttribute('data-i18n', 'optionsEmptyState');
    empty.textContent = getMessage('optionsEmptyState');
    domainList.appendChild(empty);
  } else {
    domains.forEach((domain, index) => {
      domainList.appendChild(renderDomainItem(domain, index));
    });
  }

  domainCount.textContent = domains.length;
}

async function refreshUI() {
  const domains = await getDomains();
  renderDomainList(domains);
  filterDomains();
  await translateDOM();
  // Update branding link with translated text & URL
  const lang = await getLanguage();
  brandingLink.textContent = getMessage('branding', {}, lang);
  brandingLink.href = getMessage('brandingUrl', {}, lang);
}

// --- Actions ---

async function addDomain(domain) {
  const normalized = normalizeDomain(domain);
  const lang = await getLanguage();

  if (!isValidDomain(normalized)) {
    domainInput.classList.add('error');
    validationMsg.textContent = getMessage('validationInvalidFormat', {}, lang);
    return;
  }

  const domains = await getDomains();
  if (domains.includes(normalized)) {
    domainInput.classList.add('error');
    validationMsg.textContent = getMessage('validationDuplicate', {}, lang);
    return;
  }

  domains.push(normalized);
  domains.sort();
  await saveDomains(domains);
  domainInput.value = '';
  domainInput.classList.remove('error');
  validationMsg.textContent = '';
  await refreshUI();
  showToast(getMessage('toastAdded', { domain: normalized }, lang));
}

async function removeDomain(index) {
  const domains = await getDomains();
  const removed = domains[index];
  domains.splice(index, 1);
  await saveDomains(domains);
  await refreshUI();
  const lang = await getLanguage();
  showToast(getMessage('toastRemoved', { domain: removed }, lang));
}

// ---------------------------------------------------------------------------
// Search / filter
// ---------------------------------------------------------------------------

function filterDomains() {
  const query = searchInput.value.trim().toLowerCase();
  const items = domainList.querySelectorAll('.domain-item');
  const emptyState = domainList.querySelector('.empty-state');
  let visibleCount = 0;

  items.forEach((item) => {
    const domain = item.querySelector('.domain-text').textContent.toLowerCase();
    if (!query || domain.includes(query)) {
      item.style.display = '';
      visibleCount++;
    } else {
      item.style.display = 'none';
    }
  });

  // Show/hide "no results" message (only when we have domains but none visible)
  if (items.length > 0 && visibleCount === 0) {
    noSearchResults.style.display = 'block';
  } else {
    noSearchResults.style.display = 'none';
  }

  // Hide empty-state when filtering
  if (emptyState) {
    emptyState.style.display = query ? 'none' : '';
  }
}

searchInput.addEventListener('input', filterDomains);

// ---------------------------------------------------------------------------
// Clear-all modal
// ---------------------------------------------------------------------------

async function showClearModal() {
  const domains = await getDomains();
  if (domains.length === 0) return;

  const lang = await getLanguage();
  clearModalTitle.textContent = getMessage('clearModalTitle', {}, lang);
  clearModalBody.textContent = getMessage('clearModalBody', { count: domains.length }, lang);
  clearModalConfirm.textContent = getMessage('clearModalConfirm', {}, lang);
  clearModalCancel.textContent = getMessage('clearModalCancel', {}, lang);
  clearModal.showModal();
}

clearAllBtn.addEventListener('click', showClearModal);

clearModalCancel.addEventListener('click', () => clearModal.close());

clearModal.addEventListener('click', (e) => {
  if (e.target === clearModal) clearModal.close();
});

clearModalConfirm.addEventListener('click', async () => {
  clearModal.close();
  const domains = await getDomains();
  if (domains.length === 0) return;
  await saveDomains([]);
  searchInput.value = '';
  await refreshUI();
  const lang = await getLanguage();
  showToast(getMessage('toastAllRemoved', {}, lang));
});

// ---------------------------------------------------------------------------
// Export → JSON file download
// ---------------------------------------------------------------------------

async function exportDomains() {
  const domains = await getDomains();
  const lang = await getLanguage();
  if (domains.length === 0) {
    showToast(getMessage('toastNoDomainsExport', {}, lang));
    return;
  }

  const payload = {
    version: 1,
    exportedAt: new Date().toISOString(),
    domains: domains,
  };

  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);

  const a = document.createElement('a');
  a.href = url;
  a.download = 'cors-unblocker-domains.json';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);

  showToast(getMessage('exportSuccess', { count: domains.length }, lang));
}

// ---------------------------------------------------------------------------
// Import ← JSON file
// ---------------------------------------------------------------------------

importBtn.addEventListener('click', () => {
  importFileInput.value = '';   // allow re-importing the same file
  importFileInput.click();
});

importFileInput.addEventListener('change', async (e) => {
  const file = e.target.files[0];
  if (!file) return;

  const lang = await getLanguage();

  let json;
  try {
    const text = await file.text();
    json = JSON.parse(text);
  } catch (_) {
    showToast(getMessage('importInvalidFile', {}, lang));
    return;
  }

  // Accept old format (plain array) and new format ({ domains: [...] })
  const rawDomains = Array.isArray(json) ? json : (json.domains || []);

  if (!Array.isArray(rawDomains) || rawDomains.length === 0) {
    showToast(getMessage('importNoValidDomains', {}, lang));
    return;
  }

  // Validate every candidate, collect stats
  const currentDomains = await getDomains();
  const newDomains = [];
  let invalidCount = 0;
  let dupesCount = 0;

  for (const raw of rawDomains) {
    if (typeof raw !== 'string') { invalidCount++; continue; }
    const d = normalizeDomain(raw);
    if (!d || !isValidDomain(d)) { invalidCount++; continue; }
    if (currentDomains.includes(d) || newDomains.includes(d)) { dupesCount++; continue; }
    newDomains.push(d);
  }

  if (newDomains.length === 0) {
    const msg = invalidCount > 0 || dupesCount > 0
      ? getMessage('importSkippedSummary', { invalid: invalidCount, dupes: dupesCount }, lang)
      : getMessage('importNoValidDomains', {}, lang);
    showToast(msg);
    return;
  }

  const merged = [...currentDomains, ...newDomains].sort();
  await saveDomains(merged);
  await refreshUI();

  let toast = getMessage('importSuccess', { count: newDomains.length }, lang);
  if (invalidCount > 0 || dupesCount > 0) {
    toast += ' ' + getMessage('importSkippedSummary', { invalid: invalidCount, dupes: dupesCount }, lang);
  }
  showToast(toast);
});

// --- Toast ---

function showToast(message) {
  const existing = document.querySelector('.toast');
  if (existing) existing.remove();

  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = message;
  document.body.appendChild(toast);

  setTimeout(() => {
    toast.classList.add('fade-out');
    toast.addEventListener('animationend', () => toast.remove());
  }, 2000);
}

// --- Language selector ---

function populateLangSelect() {
  langSelect.innerHTML = '';
  getSupportedLanguages().forEach((lang) => {
    const opt = document.createElement('option');
    opt.value = lang.code;
    opt.textContent = lang.name;
    langSelect.appendChild(opt);
  });
}

async function initLangSelect() {
  populateLangSelect();
  const current = await getLanguage();
  langSelect.value = current;
}

langSelect.addEventListener('change', async () => {
  await setLanguage(langSelect.value);
  const domains = await getDomains();
  const lang = await getLanguage();
  document.querySelectorAll('.remove-btn').forEach((btn, i) => {
    if (i < domains.length) {
      btn.setAttribute('aria-label', getMessage('removeDomainAria', { domain: domains[i] }, lang));
    }
  });
  await refreshUI();
});

// --- Event listeners ---

addBtn.addEventListener('click', () => {
  const value = domainInput.value.trim();
  if (value) addDomain(value);
});

domainInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    const value = domainInput.value.trim();
    if (value) addDomain(value);
  }
  domainInput.classList.remove('error');
  validationMsg.textContent = '';
});

exportBtn.addEventListener('click', exportDomains);

// --- Initialisation ---
(async () => {
  await initLangSelect();
  await refreshUI();
})();
