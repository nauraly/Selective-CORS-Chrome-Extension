// =============================================================================
// Chinese (Simplified) translations
// =============================================================================

const ZH = {
  popupHeading: '🛡️ CORS 解锁器',
  popupToggleTitle: '启用 / 禁用扩展',
  popupStatusOn: '已启用',
  popupStatusOff: '已禁用',
  popupDomains_zero: '0 个域名',
  popupDomains_one: '1 个域名',
  popupDomains_other: '${count} 个域名',
  popupOptionsBtn: '⚙️ 设置',

  optionsTitle: 'Selective CORS Unblocker — 设置',
  optionsHeading: '🛡️ Selective CORS Unblocker',
  optionsSubtitle: '配置您想要解锁 CORS 的域名。扩展程序只会为这些域名的响应添加 CORS 头部。支持通配符如 *.example.com。',
  optionsInputPlaceholder: '例如：api.myservice.com 或 *.example.com',
  optionsAddBtn: '添加域名',
  optionsSectionTitle: '已配置的域名',
  optionsEmptyState: '尚未配置域名。请在上方添加一个域名开始。',
  optionsExportBtn: '📤 导出 JSON',
  optionsImportBtn: '📥 导入 JSON',
  optionsClearAllBtn: '🗑️ 全部清除',
  optionsFooter: '更改会自动保存。',
  optionsLanguageLabel: '语言：',

  searchPlaceholder: '搜索域名…',
  noSearchResults: '没有匹配的域名。',

  clearModalTitle: '清除所有域名',
  clearModalBody: '确定吗？这将永久移除所有 ${count} 个已配置的域名。此操作无法撤销。',
  clearModalConfirm: '是的，全部清除',
  clearModalCancel: '取消',

  validationInvalidFormat: '格式无效。请使用类似 "api.example.com" 或 "*.example.com" 的域名。',
  validationDuplicate: '该域名已在列表中。',

  exportSuccess: '已导出 ${count} 个域名到 JSON 文件。',
  importSuccess: '已导入 ${count} 个域名。',
  importSkippedSummary: '已跳过 ${invalid} 个无效和 ${dupes} 个重复域名。',
  importInvalidFile: '文件无效。期望包含 "domains" 数组的 JSON 文件。',
  importNoValidDomains: '文件中未找到有效域名。',

  toastAdded: '"${domain}" 已添加',
  toastRemoved: '"${domain}" 已移除',
  toastAllRemoved: '已移除所有域名',
  toastNoDomainsExport: '没有可导出的域名',
  toastImported: '已导入 ${count} 个域名',

  branding: '由 Nauraly.com 创建',
  brandingUrl: 'https://nauraly.com',

  removeDomainAria: '移除 ${domain}',
};
