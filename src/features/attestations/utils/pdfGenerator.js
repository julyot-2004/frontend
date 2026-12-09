import { toPng } from 'html-to-image'
import jsPDF from 'jspdf'

/**
 * Mamorona PDF avy amin'ny element DOM
 */
export async function generateAttestationPDF(
  element,
  filename = 'attestation.pdf'
) {
  if (!element) throw new Error('Element PDF tsy hita')

  // 1. Andraso ny fonts
  if (document.fonts && document.fonts.ready) {
    try {
      await document.fonts.ready
    } catch (e) {
      console.warn('Fonts timeout:', e)
    }
  }

  // 2. Force load fonts Google
  if (document.fonts && document.fonts.load) {
    try {
      await Promise.all([
        document.fonts.load('700 1em Cinzel'),
        document.fonts.load('400 1em "Cormorant Garamond"'),
        document.fonts.load('400 1em "Great Vibes"'),
        document.fonts.load('600 1em Inter'),
      ])
    } catch (e) {
      console.warn('Some fonts failed:', e)
    }
  }

  // 3. Andraso (QR image + layout)
  await new Promise((r) => setTimeout(r, 800))

  // 4. Alaina ny sary PNG
  let dataUrl
  try {
    dataUrl = await toPng(element, {
      quality: 0.98,
      pixelRatio: 2,
      backgroundColor: '#fbf7ee',
      cacheBust: true,
      skipFonts: false,
      width: 1123,
      height: 794,
      style: {
        transform: 'none',
        opacity: '1',
        margin: '0',
        position: 'static',
        left: '0',
        top: '0',
      },
    })
  } catch (err) {
    console.error('html-to-image error:', err)
    throw new Error("Tsy afaka maka sary avy amin'ny template")
  }

  if (!dataUrl || dataUrl === 'data:,') {
    throw new Error('Sary foana (empty data URL)')
  }

  // 5. Foronina ny PDF
  const pdf = new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: 'a4',
    compress: true,
  })

  const pdfWidth = pdf.internal.pageSize.getWidth()
  const pdfHeight = pdf.internal.pageSize.getHeight()

  pdf.addImage(dataUrl, 'PNG', 0, 0, pdfWidth, pdfHeight, undefined, 'FAST')
  pdf.save(filename)
}

/**
 * Impression (print dialog)
 */
export function printAttestation(element) {
  if (!element) return

  const win = window.open('', '_blank')
  if (!win) {
    alert('Mila mamela popup ianao hamoaka ny impression')
    return
  }

  const styles = Array.from(document.styleSheets)
    .map((sheet) => {
      try {
        return Array.from(sheet.cssRules).map((r) => r.cssText).join('\n')
      } catch (e) {
        return ''
      }
    })
    .join('\n')

  win.document.write(`
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="UTF-8" />
        <title>Impression Attestation</title>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
        <link href="https://fonts.googleapis.com/css2?family=Cinzel:wght@400;500;600;700&family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;0,700;1,400;1,500&family=Great+Vibes&family=Inter:wght@400;500;600&display=swap" rel="stylesheet" />
        <style>
          @page { size: A4 landscape; margin: 0; }
          html, body { margin: 0; padding: 0; background: #fff; }
          ${styles}
        </style>
      </head>
      <body>${element.outerHTML}</body>
    </html>
  `)
  win.document.close()
  win.focus()
  setTimeout(() => win.print(), 1200)
}

/**
 * Fallback — mampiasa print dialog
 */
export function downloadViaPrint(element, filename = 'attestation.pdf') {
  if (!element) return

  const win = window.open('', '_blank')
  if (!win) {
    alert('Mila mamela popup ianao hamoaka ny impression')
    return
  }

  const styles = Array.from(document.styleSheets)
    .map((sheet) => {
      try {
        return Array.from(sheet.cssRules).map((r) => r.cssText).join('\n')
      } catch (e) {
        return ''
      }
    })
    .join('\n')

  win.document.write(`
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="UTF-8" />
        <title>${filename}</title>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
        <link href="https://fonts.googleapis.com/css2?family=Cinzel:wght@400;500;600;700&family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;0,700;1,400;1,500&family=Great+Vibes&family=Inter:wght@400;500;600&display=swap" rel="stylesheet" />
        <style>
          @page { size: A4 landscape; margin: 0; }
          html, body { margin: 0; padding: 0; background: #fff; }
          ${styles}
        </style>
      </head>
      <body>${element.outerHTML}</body>
    </html>
  `)
  win.document.close()
  win.focus()
  setTimeout(() => win.print(), 1200)
}