// =============================================================================
// Spanish translations
// =============================================================================

const ES = {
  popupHeading: '🛡️ CORS Unblocker',
  popupToggleTitle: 'Activar / desactivar extensión',
  popupStatusOn: 'Activado',
  popupStatusOff: 'Desactivado',
  popupDomains_zero: '0 dominios',
  popupDomains_one: '1 dominio',
  popupDomains_other: '${count} dominios',
  popupOptionsBtn: '⚙️ Configuración',

  optionsTitle: 'Selective CORS Unblocker — Configuración',
  optionsHeading: '🛡️ Selective CORS Unblocker',
  optionsSubtitle:
    'Configura los dominios sobre los que quieres desbloquear CORS. La extensión solo añadirá cabeceras CORS en las respuestas de estos dominios. Soporta wildcards como *.ejemplo.com.',
  optionsInputPlaceholder: 'ej. api.miservicio.com o *.ejemplo.com',
  optionsAddBtn: 'Añadir dominio',
  optionsSectionTitle: 'Dominios configurados',
  optionsEmptyState: 'No hay dominios configurados. Añade uno arriba para empezar.',
  optionsExportBtn: '📤 Exportar JSON',
  optionsImportBtn: '📥 Importar JSON',
  optionsClearAllBtn: '🗑️ Limpiar todo',
  optionsFooter: 'Los cambios se guardan automáticamente.',
  optionsLanguageLabel: 'Idioma:',

  searchPlaceholder: 'Buscar dominios…',
  noSearchResults: 'Ningún dominio coincide con la búsqueda.',

  clearModalTitle: 'Limpiar todos los dominios',
  clearModalBody: '¿Estás seguro? Esto eliminará permanentemente los ${count} dominio(s) configurados. Esta acción no se puede deshacer.',
  clearModalConfirm: 'Sí, limpiar todo',
  clearModalCancel: 'Cancelar',

  validationInvalidFormat:
    'Formato inválido. Usa un dominio como "api.ejemplo.com" o "*.ejemplo.com".',
  validationDuplicate: 'Este dominio ya está en la lista.',

  exportSuccess: '${count} dominio(s) exportados a archivo JSON.',
  importSuccess: '${count} dominio(s) importados.',
  importSkippedSummary: '${invalid} inválidos y ${dupes} duplicados omitidos.',
  importInvalidFile: 'Archivo inválido. Se esperaba un JSON con un array "domains".',
  importNoValidDomains: 'No se encontraron dominios válidos en el archivo.',

  toastAdded: '"${domain}" añadido',
  toastRemoved: '"${domain}" eliminado',
  toastAllRemoved: 'Todos los dominios eliminados',
  toastNoDomainsExport: 'No hay dominios para exportar',
  toastImported: '${count} dominio(s) importados',

  branding: 'Creado por Nauraly.com',
  brandingUrl: 'https://nauraly.com',

  removeDomainAria: 'Eliminar ${domain}',
};
