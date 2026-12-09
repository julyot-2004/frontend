// frontend/src/features/attestations/components/QRCodeBadge.jsx

import { useEffect, useState } from 'react'
import QRCode from 'qrcode'
import { getVerifyUrl } from '@/utils/verifyUrl'

export default function QRCodeBadge({
  value,           
  size = 110,
  label,
}) {
  const [dataUrl, setDataUrl] = useState('')
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!value) {
      setDataUrl('')
      return
    }

    let cancelled = false
    const verifyUrl = getVerifyUrl(value)

    QRCode.toDataURL(verifyUrl, {
      margin: 0,
      width: size * 2,
      color: { dark: '#0f2c5c', light: '#ffffff' },
      errorCorrectionLevel: 'H',
    })
      .then((url) => {
        if (!cancelled) setDataUrl(url)
      })
      .catch((err) => {
        if (!cancelled) {
          console.error('QRCodeBadge generation error:', err)
          setError(err.message)
        }
      })

    return () => {
      cancelled = true
    }
  }, [value, size])

  if (error) {
    return (
      <div style={{ fontSize: 10, color: '#8b1a1a', textAlign: 'center' }}>
        QR error
      </div>
    )
  }

  if (!dataUrl) return null

  return (
    <div style={{ textAlign: 'center', display: 'inline-block' }}>
      <img
        src={dataUrl}
        alt="QR Code"
        width={size}
        height={size}
        style={{ display: 'block', margin: '0 auto' }}
      />
      {label && (
        <p style={{ fontSize: 9, marginTop: 4, color: '#0f2c5c' }}>{label}</p>
      )}
    </div>
  )
}