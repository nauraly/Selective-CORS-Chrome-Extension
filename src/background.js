// =============================================================================
// Selective CORS Unblocker - Service Worker
// Copyright (c) 2024 Nauraly.com — https://nauraly.com
//
// Manages dynamic declarativeNetRequest rules based on domains configured
// by the user. Chrome DNR automatically matches subdomains, so wildcard
// domain prefixes (*.) are stripped when building rules.
// =============================================================================

const RULE_ID_BASE = 1000;
const STORAGE_KEYS = {
  DOMAINS: 'corsDomains',
  ENABLED: 'corsEnabled'
};

/**
 * Builds a declarativeNetRequest rule for a specific domain.
 * Wildcard prefix (*.) is stripped because Chrome DNR matches
 * subdomains automatically (example.com already covers *.example.com).
 * @param {string} domain - Domain for which CORS headers will be added.
 * @param {number} ruleId - Unique rule ID.
 * @returns {object} declarativeNetRequest rule.
 */
function buildRule(domain, ruleId) {
  // Strip *. wildcard prefix — Chrome DNR matches subdomains natively
  const cleanDomain = domain.replace(/^\*\./, '');

  return {
    id: ruleId,
    priority: 1,
    action: {
      type: 'modifyHeaders',
      responseHeaders: [
        { header: 'Access-Control-Allow-Origin', operation: 'set', value: '*' },
        {
          header: 'Access-Control-Allow-Methods',
          operation: 'set',
          value: 'GET, POST, PUT, DELETE, OPTIONS, PATCH, HEAD'
        },
        { header: 'Access-Control-Allow-Headers', operation: 'set', value: '*' },
        // NOTE: Access-Control-Allow-Credentials is NOT set because the CORS
        // spec forbids using it together with Access-Control-Allow-Origin: *.
        // Browsers will reject any response that combines credentials with a
        // wildcard origin.
        { header: 'Access-Control-Max-Age', operation: 'set', value: '86400' }
      ]
    },
    condition: {
      requestDomains: [cleanDomain],
      resourceTypes: [
        'xmlhttprequest',
        'script',
        'stylesheet',
        'image',
        'font',
        'media',
        'websocket'
      ]
    }
  };
}

/**
 * Syncs dynamic rules with the stored domain list.
 * @param {string[]} domains - List of configured domains.
 * @param {boolean} enabled - Whether the extension is enabled.
 */
async function syncRules(domains, enabled) {
  if (!enabled || !domains || domains.length === 0) {
    // Remove all dynamic rules
    const existingRules = await chrome.declarativeNetRequest.getDynamicRules();
    const ruleIdsToRemove = existingRules.map((r) => r.id);
    if (ruleIdsToRemove.length > 0) {
      await chrome.declarativeNetRequest.updateDynamicRules({
        removeRuleIds: ruleIdsToRemove
      });
    }
    return;
  }

  // Build rules for the current domains
  const newRules = domains.map((domain, index) =>
    buildRule(domain, RULE_ID_BASE + index)
  );

  // Get existing rules to replace all
  const existingRules = await chrome.declarativeNetRequest.getDynamicRules();
  const ruleIdsToRemove = existingRules.map((r) => r.id);

  await chrome.declarativeNetRequest.updateDynamicRules({
    removeRuleIds: ruleIdsToRemove,
    addRules: newRules
  });

  console.log(
    `[Selective CORS] ${newRules.length} rules synced for: ${domains.join(', ')}`
  );
}

/**
 * Loads configuration from storage and syncs rules.
 */
async function loadAndSync() {
  const result = await chrome.storage.sync.get([
    STORAGE_KEYS.DOMAINS,
    STORAGE_KEYS.ENABLED
  ]);
  const domains = result[STORAGE_KEYS.DOMAINS] || [];
  const enabled = result[STORAGE_KEYS.ENABLED] !== false; // default true
  await syncRules(domains, enabled);
}

// --- Listeners ---

// Install / update: load initial configuration
chrome.runtime.onInstalled.addListener(() => {
  console.log('[Selective CORS] Extension installed/updated');
  loadAndSync();
});

// Service worker startup
loadAndSync();

// Listen for storage changes to sync rules immediately
chrome.storage.onChanged.addListener((changes, areaName) => {
  if (areaName !== 'sync') return;

  const domainChange = changes[STORAGE_KEYS.DOMAINS];
  const enabledChange = changes[STORAGE_KEYS.ENABLED];

  if (domainChange || enabledChange) {
    const domains = domainChange ? domainChange.newValue : undefined;
    const enabled = enabledChange ? enabledChange.newValue : undefined;

    // Get the current value for whichever didn't change
    if (domains === undefined || enabled === undefined) {
      chrome.storage.sync.get([
        STORAGE_KEYS.DOMAINS,
        STORAGE_KEYS.ENABLED
      ]).then((result) => {
        syncRules(
          domains !== undefined ? domains : (result[STORAGE_KEYS.DOMAINS] || []),
          enabled !== undefined ? enabled : (result[STORAGE_KEYS.ENABLED] !== false)
        );
      });
    } else {
      syncRules(domains, enabled);
    }
  }
});
