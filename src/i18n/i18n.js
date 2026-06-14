// =============================================================================
// Selective CORS Unblocker — i18n module
// Copyright (c) 2024 Nauraly.com — https://nauraly.com
// =============================================================================

const STORAGE_LANG_KEY = 'language';

/** All supported language bundles (loaded via <script> tags). */
const BUNDLES = {
  en: EN,
  es: ES,
  zh: ZH,
  hi: HI,
  ru: RU,
};

const SUPPORTED_LANGUAGES = [
  { code: 'en', name: 'English' },
  { code: 'es', name: 'Español' },
  { code: 'zh', name: '中文' },
  { code: 'hi', name: 'हिन्दी' },
  { code: 'ru', name: 'Русский' },
];

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

/**
 * Retrieve a translated string.
 * Supports `${var}` placeholders.
 *
 * @param {string} key - Translation key.
 * @param {object} [placeholders] - Optional key/value replacements.
 * @param {string} [lang] - Language code; falls back to stored/default.
 * @returns {string}
 */
function getMessage(key, placeholders = {}, lang = null) {
  // Resolve language on-demand (safe for pages without storage access)
  const code = lang || _cachedLang || 'en';
  const bundle = BUNDLES[code] || BUNDLES['en'];
  let msg = bundle[key];

  if (msg === undefined) {
    // Fallback to English
    msg = (BUNDLES['en'] && BUNDLES['en'][key]) || key;
  }

  // Replace placeholders
  for (const [k, v] of Object.entries(placeholders)) {
    msg = msg.replace('${' + k + '}', v);
  }

  return msg;
}

/**
 * Plural-aware convenience wrapper.
 * Chooses key_zero / key_one / key_other based on count.
 */
function getPlural(key, count, placeholders = {}, lang = null) {
  const all = { ...placeholders, count };
  if (count === 0) return getMessage(key + '_zero', all, lang);
  if (count === 1) return getMessage(key + '_one', all, lang);
  return getMessage(key + '_other', all, lang);
}

/**
 * Persist the selected language and reload-dependent UI.
 */
async function setLanguage(code) {
  _cachedLang = code;
  try {
    await chrome.storage.sync.set({ [STORAGE_LANG_KEY]: code });
  } catch (_) {
    // storage may not be available in all contexts
  }
}

/**
 * Return the currently active language code.
 */
async function getLanguage() {
  if (_cachedLang) return _cachedLang;
  try {
    const result = await chrome.storage.sync.get(STORAGE_LANG_KEY);
    _cachedLang = result[STORAGE_LANG_KEY] || 'en';
  } catch (_) {
    _cachedLang = 'en';
  }
  return _cachedLang;
}

/** Return the supported languages array. */
function getSupportedLanguages() {
  return SUPPORTED_LANGUAGES;
}

// ---------------------------------------------------------------------------
// DOM helpers (optional – call from your page after DOM ready)
// ---------------------------------------------------------------------------

/**
 * Translate every element that carries a [data-i18n] attribute.
 * Supports data-i18n-placeholder for input/textarea placeholders.
 */
async function translateDOM(root = document) {
  const lang = await getLanguage();

  // Text content & aria-labels
  root.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.getAttribute('data-i18n');
    el.textContent = getMessage(key, {}, lang);
  });

  // aria-label
  root.querySelectorAll('[data-i18n-aria]').forEach((el) => {
    const key = el.getAttribute('data-i18n-aria');
    el.setAttribute('aria-label', getMessage(key, {}, lang));
  });

  // title
  root.querySelectorAll('[data-i18n-title]').forEach((el) => {
    const key = el.getAttribute('data-i18n-title');
    el.setAttribute('title', getMessage(key, {}, lang));
  });

  // Placeholders
  root.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
    const key = el.getAttribute('data-i18n-placeholder');
    el.setAttribute('placeholder', getMessage(key, {}, lang));
  });

  // document title
  const titleEl = root.querySelector('title');
  if (titleEl && titleEl.hasAttribute('data-i18n')) {
    document.title = getMessage(titleEl.getAttribute('data-i18n'), {}, lang);
  }
}

// ---------------------------------------------------------------------------
// Internal cache
// ---------------------------------------------------------------------------

let _cachedLang = null;
