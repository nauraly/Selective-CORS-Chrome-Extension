// =============================================================================
// English translations — default / fallback language
// =============================================================================

const EN = {
  // --- Popup ---
  popupHeading: '🛡️ CORS Unblocker',
  popupToggleTitle: 'Enable / disable extension',
  popupStatusOn: 'Enabled',
  popupStatusOff: 'Disabled',
  popupDomains_zero: '0 domains',
  popupDomains_one: '1 domain',
  popupDomains_other: '${count} domains',
  popupOptionsBtn: '⚙️ Settings',

  // --- Options ---
  optionsTitle: 'Selective CORS Unblocker — Settings',
  optionsHeading: '🛡️ Selective CORS Unblocker',
  optionsSubtitle:
    'Configure the domains on which you want to unblock CORS. The extension will only add CORS headers on responses from these domains. Supports wildcards like *.example.com.',
  optionsInputPlaceholder: 'e.g. api.myservice.com or *.example.com',
  optionsAddBtn: 'Add domain',
  optionsSectionTitle: 'Configured domains',
  optionsEmptyState: 'No domains configured. Add one above to get started.',
  optionsExportBtn: '📤 Export JSON',
  optionsImportBtn: '📥 Import JSON',
  optionsClearAllBtn: '🗑️ Clear all',
  optionsFooter: 'Changes are saved automatically.',
  optionsLanguageLabel: 'Language:',

  // --- Search ---
  searchPlaceholder: 'Search domains…',
  noSearchResults: 'No domains match your search.',

  // --- Clear-all modal ---
  clearModalTitle: 'Clear all domains',
  clearModalBody: 'Are you sure? This will permanently remove all ${count} configured domain(s). This action cannot be undone.',
  clearModalConfirm: 'Yes, clear all',
  clearModalCancel: 'Cancel',

  // --- Validation ---
  validationInvalidFormat:
    'Invalid format. Use a domain like "api.example.com" or "*.example.com".',
  validationDuplicate: 'This domain is already in the list.',

  // --- Export / Import ---
  exportSuccess: '${count} domain(s) exported to JSON file.',
  importSuccess: '${count} domain(s) imported.',
  importSkippedSummary: '${invalid} invalid and ${dupes} duplicate domain(s) skipped.',
  importInvalidFile: 'Invalid file. Expected a JSON file with a "domains" array.',
  importNoValidDomains: 'No valid domains found in the file.',

  // --- Toast messages ---
  toastAdded: '"${domain}" added',
  toastRemoved: '"${domain}" removed',
  toastAllRemoved: 'All domains removed',
  toastNoDomainsExport: 'No domains to export',
  toastImported: '${count} domain(s) imported',

  // --- Branding ---
  branding: 'Created by Nauraly.com',
  brandingUrl: 'https://nauraly.com',

  // --- aria / misc ---
  removeDomainAria: 'Remove ${domain}',
};
