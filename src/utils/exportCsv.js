// src/utils/exportCsv.js

/**
 * Convertit un tableau en CSV et déclenche le téléchargement.
 *
 * @param {Array<Object>} rows       - Données
 * @param {Array<{key,label,get}>} cols - Colonnes
 * @param {string} filename          - Nom fichier (sans extension)
 */
export function exportToCsv(rows, cols, filename = 'export') {
    if (!rows || rows.length === 0) {
      throw new Error('Aucune donnée à exporter')
    }
  
    const escape = (val) => {
      if (val === null || val === undefined) return ''
      const str = String(val)
      if (/[";\n\r]/.test(str)) {
        return `"${str.replace(/"/g, '""')}"`
      }
      return str
    }
  
    const header = cols.map((c) => escape(c.label)).join(';')
    const lines = rows.map((row) =>
      cols
        .map((c) => {
          const value = typeof c.get === 'function' ? c.get(row) : row[c.key]
          return escape(value)
        })
        .join(';')
    )
  
    // BOM UTF-8 pour Excel
    const BOM = '\uFEFF'
    const csv = BOM + [header, ...lines].join('\r\n')
  
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    const date = new Date().toISOString().slice(0, 10)
  
    link.href = url
    link.download = `${filename}_${date}.csv`
    document.body.appendChild(link)
    link.click()
    link.remove()
    URL.revokeObjectURL(url)
  }
  
  /**
   * Format date FR (JJ/MM/AAAA)
   */
  export function formatDateFr(value) {
    if (!value) return ''
    try {
      const d = new Date(value)
      if (isNaN(d.getTime())) return ''
      return d.toLocaleDateString('fr-FR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
      })
    } catch {
      return ''
    }
  }