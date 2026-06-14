// =============================================================================
// Russian translations
// =============================================================================

const RU = {
  popupHeading: '🛡️ CORS Unblocker',
  popupToggleTitle: 'Включить / отключить расширение',
  popupStatusOn: 'Включено',
  popupStatusOff: 'Отключено',
  popupDomains_zero: '0 доменов',
  popupDomains_one: '1 домен',
  popupDomains_other: '${count} доменов',
  popupOptionsBtn: '⚙️ Настройки',

  optionsTitle: 'Selective CORS Unblocker — Настройки',
  optionsHeading: '🛡️ Selective CORS Unblocker',
  optionsSubtitle:
    'Настройте домены, для которых вы хотите разблокировать CORS. Расширение будет добавлять заголовки CORS только для ответов с этих доменов. Поддерживаются wildcard, например *.example.com.',
  optionsInputPlaceholder: 'напр. api.myservice.com или *.example.com',
  optionsAddBtn: 'Добавить домен',
  optionsSectionTitle: 'Настроенные домены',
  optionsEmptyState: 'Нет настроенных доменов. Добавьте один выше, чтобы начать.',
  optionsExportBtn: '📤 Экспорт JSON',
  optionsImportBtn: '📥 Импорт JSON',
  optionsClearAllBtn: '🗑️ Очистить всё',
  optionsFooter: 'Изменения сохраняются автоматически.',
  optionsLanguageLabel: 'Язык:',

  searchPlaceholder: 'Поиск доменов…',
  noSearchResults: 'Нет доменов, соответствующих поиску.',

  clearModalTitle: 'Очистить все домены',
  clearModalBody: 'Вы уверены? Это навсегда удалит все ${count} настроенных доменов. Это действие нельзя отменить.',
  clearModalConfirm: 'Да, очистить всё',
  clearModalCancel: 'Отмена',

  validationInvalidFormat:
    'Неверный формат. Используйте домен вида "api.example.com" или "*.example.com".',
  validationDuplicate: 'Этот домен уже в списке.',

  exportSuccess: '${count} домен(ов) экспортировано в JSON-файл.',
  importSuccess: '${count} домен(ов) импортировано.',
  importSkippedSummary: 'Пропущено: ${invalid} неверных и ${dupes} повторяющихся.',
  importInvalidFile: 'Неверный файл. Ожидается JSON с массивом "domains".',
  importNoValidDomains: 'В файле не найдено допустимых доменов.',

  toastAdded: '"${domain}" добавлен',
  toastRemoved: '"${domain}" удалён',
  toastAllRemoved: 'Все домены удалены',
  toastNoDomainsExport: 'Нет доменов для экспорта',
  toastImported: '${count} домен(ов) импортировано',

  branding: 'Создано Nauraly.com',
  brandingUrl: 'https://nauraly.com',

  removeDomainAria: 'Удалить ${domain}',
};
