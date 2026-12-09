import { forwardRef, useEffect, useState } from 'react'
import QRCode from 'qrcode'
import { getVerifyUrl } from '@/utils/verifyUrl'
import '@/features/attestations/styles/diploma.css'



const CornerOrnament = () => (
  <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M 8 8 L 8 38 M 8 8 L 38 8" stroke="#0f2c5c" strokeWidth="1.8" strokeLinecap="round" />
    <path d="M 14 14 Q 32 22 42 42 Q 22 32 14 14 Z" fill="#c9a227" fillOpacity="0.15" stroke="#c9a227" strokeWidth="0.8" />
    <circle cx="14" cy="14" r="2.8" fill="#c9a227" />
    <circle cx="22" cy="22" r="1.5" fill="#0f2c5c" />
    <circle cx="30" cy="30" r="1" fill="#c9a227" />
    <path d="M 38 8 Q 42 14 38 20 Q 34 14 38 8 Z" fill="#c9a227" fillOpacity="0.4" />
    <path d="M 8 38 Q 14 42 20 38 Q 14 34 8 38 Z" fill="#c9a227" fillOpacity="0.4" />
    <path d="M 40 40 L 46 46" stroke="#c9a227" strokeWidth="0.8" strokeDasharray="2 2" />
  </svg>
)


const ITEAMLogo = () => (
  <svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <path id="circlePath" d="M 100, 100 m -70, 0 a 70,70 0 1,1 140,0 a 70,70 0 1,1 -140,0" />
    </defs>
    <circle cx="100" cy="100" r="92" fill="#fff" stroke="#8b1a1a" strokeWidth="2" />
    <circle cx="100" cy="100" r="86" fill="none" stroke="#0f2c5c" strokeWidth="1.2" />
    <circle cx="100" cy="100" r="78" fill="none" stroke="#8b1a1a" strokeWidth="0.8" />
    <text fill="#0f2c5c" fontSize="10.5" fontWeight="700" letterSpacing="1.5" fontFamily="Times New Roman, serif">
      <textPath href="#circlePath" startOffset="2%">ITEAM UNIVERSITY</textPath>
    </text>
    <circle cx="18" cy="100" r="3" fill="#8b1a1a" />
    <circle cx="182" cy="100" r="3" fill="#8b1a1a" />
    <text x="100" y="48" textAnchor="middle" fontSize="14" fill="#8b1a1a">★</text>
    <circle cx="100" cy="100" r="58" fill="#fefefe" stroke="#0f2c5c" strokeWidth="1.5" />
    <rect x="30" y="88" width="140" height="30" fill="#8b1a1a" rx="3" />
    <text x="100" y="110" textAnchor="middle" fontSize="22" fontWeight="700" fill="#ffffff" fontFamily="Times New Roman, serif" letterSpacing="2">iTeam</text>
    <text x="100" y="140" textAnchor="middle" fontSize="6.5" fill="#0f2c5c" fontFamily="Times New Roman, serif" letterSpacing="0.8">UNIVERSITÉ</text>
    <text x="100" y="150" textAnchor="middle" fontSize="6" fill="#0f2c5c" fontFamily="Times New Roman, serif" letterSpacing="0.5">PRIVÉE</text>
    <text x="100" y="160" textAnchor="middle" fontSize="5.5" fill="#8b1a1a" fontFamily="Times New Roman, serif" letterSpacing="0.5">MADAGASCAR</text>
  </svg>
)



const AcademicSeal = () => (
  <svg viewBox="0 0 200 220" xmlns="http://www.w3.org/2000/svg">
    <circle cx="100" cy="110" r="85" fill="#fdfbf6" stroke="#0f2c5c" strokeWidth="3" />
    <circle cx="100" cy="110" r="75" fill="none" stroke="#c9a227" strokeWidth="1.5" strokeDasharray="4 4" />
    
  
    <g fill="#0f2c5c" opacity="0.8">
      <path d="M 50 140 Q 40 110 55 70 Q 65 90 60 120 Q 70 100 75 80 Q 80 110 70 140 Z" />
      <path d="M 150 140 Q 160 110 145 70 Q 135 90 140 120 Q 130 100 125 80 Q 120 110 130 140 Z" />
    </g>

   
    <path d="M 70 90 Q 100 80 100 100 Q 100 80 130 90 L 130 130 Q 100 120 100 140 Q 100 120 70 130 Z" fill="#0f2c5c" />
    <path d="M 100 100 L 100 140" stroke="#fdfbf6" strokeWidth="2" />
    
  
    <polygon points="100,50 103,60 113,60 105,66 108,76 100,70 92,76 95,66 87,60 97,60" fill="#c9a227" />

   
    <defs>
      <path id="sealTop" d="M 40, 110 a 60,60 0 1,1 120,0" />
      <path id="sealBottom" d="M 40, 110 a 60,60 0 1,0 120,0" />
    </defs>
    <text fontFamily="'Cinzel', serif" fontSize="10" fontWeight="700" fill="#0f2c5c" letterSpacing="2">
      <textPath href="#sealTop" startOffset="50%" textAnchor="middle">ITEAM UNIVERSITY</textPath>
    </text>
    <text fontFamily="'Cinzel', serif" fontSize="9" fontWeight="700" fill="#8b1a1a" letterSpacing="1.5">
      <textPath href="#sealBottom" startOffset="50%" textAnchor="middle">EXCELLENCE & INNOVATION</textPath>
    </text>
  </svg>
)

const LogoBox = ({ url, fallback: Fallback }) => {
  if (url) {
    return (
      <div className="diploma-logo-circle">
        <img src={url} alt="Logo" crossOrigin="anonymous" className="diploma-logo-circle-img" />
      </div>
    )
  }
  return <Fallback />
}



const AttestationTemplate = forwardRef(function AttestationTemplate(
  { data, logoLeftUrl, logoRightUrl, templateId = 'classique' },
  ref
) {
  const [qrUrl, setQrUrl] = useState('')

  useEffect(() => {
    if (!data?.attestationNumber) return

    const verifyUrl = getVerifyUrl(data.attestationNumber)

    QRCode.toDataURL(verifyUrl, {
      margin: 0,
      width: 280,
      color: { dark: '#0f2c5c', light: '#ffffff' },
      errorCorrectionLevel: 'H',
    })
      .then(setQrUrl)
      .catch((err) => {
        console.error('QR generation error:', err)
        setQrUrl('')
      })
  }, [data?.attestationNumber])

  if (!data) return null

  const isRevoked = data.status === 'REVOKED'
  const studentFullName = `${data.student?.firstName || ''} ${data.student?.lastName || ''}`.trim()

  const diplomaTitle = data.diploma
    ? `DIPLOME DE ${data.diploma.toUpperCase()}`
    : `ATTESTATION DE ${data.level || 'REUSSITE'}`.toUpperCase()

  // ⭐ Novaina ho Antananarivo
  const placeDate = `Antananarivo, le ${data.issueDate || '___'}`

  return (
    <div
      ref={ref}
      className={`diploma-root diploma-template-${templateId}`}
      id="attestation-diploma"
    >
      {/* CADRES */}
      <div className="diploma-frame-outer" />
      <div className="diploma-frame-mid" />
      <div className="diploma-frame-inner" />

      {/* COINS */}
      <div className="diploma-corner tl"><CornerOrnament /></div>
      <div className="diploma-corner tr">
        <div style={{ transform: 'scaleX(-1)', width: '100%', height: '100%' }}><CornerOrnament /></div>
      </div>
      <div className="diploma-corner bl">
        <div style={{ transform: 'scaleY(-1)', width: '100%', height: '100%' }}><CornerOrnament /></div>
      </div>
      <div className="diploma-corner br">
        <div style={{ transform: 'scale(-1)', width: '100%', height: '100%' }}><CornerOrnament /></div>
      </div>

      {/* POINTS DORÉS */}
      <div className="diploma-corner-dot tl" />
      <div className="diploma-corner-dot tr" />
      <div className="diploma-corner-dot bl" />
      <div className="diploma-corner-dot br" />

      {/* REVOKED */}
      {isRevoked && <div className="diploma-revoked-banner">RÉVOQUÉ</div>}

      {/* CONTENU */}
      <div className="diploma-inner">
        <div className="diploma-header">
          <div className="diploma-logo-left">
            <LogoBox url={logoLeftUrl} fallback={ITEAMLogo} />
          </div>

          {/* TEXTE DU HEADER */}
          <div className="diploma-header-center">
            <h1 className="diploma-rep-title">ITEAM UNIVERSITY</h1>
            <p className="diploma-devise">Excellence • Innovation • Réussite</p>
            <p className="diploma-university">Établissement Privé d'Enseignement Supérieur</p>
          </div>

          <div className="diploma-logo-right">
            <LogoBox url={logoRightUrl} fallback={AcademicSeal} />
          </div>
        </div>

        <div className="diploma-divider">
          <div className="diploma-divider-line" />
          <div className="diploma-divider-diamond" />
          <div className="diploma-divider-line" />
        </div>

        <h2 className="diploma-main-title">{diplomaTitle}</h2>

        {/* TEXTE LÉGAL */}
        <p className="diploma-legal">
          Le Président de l'Université <span className="legal-highligh">iTeam</span>, 
          Vu l'ensemble des textes en vigueur portant création et organisation des 
          établissements privés d'enseignement supérieur, Vu les délibérations du 
          conseil scientifique et du jury d'évaluation, certifie que l'étudiant(e) 
          désigné(e) ci-dessous a satisfait à toutes les exigences académiques 
          requises pour l'obtention de ce diplôme.
        </p>

        <p className="diploma-conferred">Conféré à :</p>

        <div className="diploma-line">
          <span className="label label-italic">Nom :</span>
          <span className="diploma-student-name">{studentFullName}</span>
        </div>
        <div className="diploma-line">
          <span className="label label-italic">Né(e) le :</span>
          <span className="value value-blue">{data.student?.dateOfBirth || '—'}</span>
          <span className="label label-italic">à :</span>
          <span className="value value-blue">{data.student?.placeOfBirth || '—'}</span>
        </div>

        <p className="diploma-inscrit">
          Inscrit à l'<span className="blue">{data.establishment || "iTeam University"}</span>{' '}
          sous le Numéro : <span className="red-bold">{data.student?.matricule || '—'}</span> —
          Année Universitaire : <span className="red-bold">{data.academicYear || '—'}</span>
        </p>
        <p className="diploma-inscrit">
          Le Diplôme de : <span className="red-bold">{data.diploma || data.level || 'LICENCE PROFESSIONNELLE'}</span>{' '}
          — Domaine : <span className="blue">{data.domaine || "Sciences de l'Ingénieur"}</span>
        </p>

        <p className="diploma-inscrit">
          Mention : <span className="blue">{data.mention1 || data.formation || 'Informatique'}</span>{' '}
          — Parcours : <span className="blue">{data.parcours || 'Informatique'}</span>
        </p>

        <div className="diploma-mention-row">
          <span className="diploma-mention-label">Mention :</span>
          <span className="diploma-mention-value">{data.mention || 'Bien'}</span>
          <span className="diploma-mention-filler">pour jouir avec les droits et prérogatives qui y sont attachés</span>
        </div>

        <div className="diploma-signatures">
          <div className="diploma-signature">
            <div className="diploma-signature-title">Le Directeur Académique</div>
            <div className="diploma-signature-space" />
            <div className="diploma-signature-name">
              {data.directorName || 'Le Directeur'}
              <span className="role">Directeur de l\'iTeam University</span>
            </div>
          </div>

          <div className="diploma-signature">
            <div className="diploma-place-date">{placeDate}</div>
            <div className="diploma-signature-title">Le Président</div>
            <div className="diploma-signature-space" />
            <div className="diploma-signature-name">
              {data.presidentName || 'Le Président'}
              <span className="role">Président de l\'Université</span>
            </div>
          </div>
        </div>
      </div>

      {/* QR CODE */}
      <div
        style={{
          position: 'absolute',
          bottom: '50px',
          right: '85px',
          zIndex: 10,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '8px',
        }}
      >
        <div
          style={{
            background: '#ffffff',
            padding: '10px',
            borderRadius: '8px',
            border: '2px solid #0f2c5c',
            boxShadow: '0 6px 16px rgba(15, 44, 92, 0.15)',
          }}
        >
          {qrUrl && (
            <img
              src={qrUrl}
              alt="QR Code"
              style={{
                width: '110px',
                height: '110px',
                display: 'block',
              }}
              crossOrigin="anonymous"
            />
          )}
        </div>

        <div style={{ textAlign: 'center', lineHeight: 1.3, marginTop: '4px' }}>
          <p
            style={{
              fontSize: '10px',
              fontWeight: 'bold',
              fontFamily: "'Cinzel', 'Times New Roman', serif",
              color: '#0f2c5c',
              margin: 0,
              letterSpacing: '1px',
              textTransform: 'uppercase',
            }}
          >
            Scannez pour vérifier
          </p>
          <p
            style={{
              fontSize: '9px',
              color: '#8b6b1a',
              margin: '3px 0 0 0',
              fontStyle: 'italic',
              fontFamily: "'Cormorant Garamond', 'Times New Roman', serif",
            }}
          >
            Authenticité du document
          </p>
        </div>
      </div>

      {/* BANDE BAS */}
      <div className="diploma-bottom-band" style={{
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        background: 'linear-gradient(90deg, #0f2c5c 0%, #1a3d7c 50%, #0f2c5c 100%)',
        color: '#fff',
        padding: '8px 20px',
        fontFamily: "'Cinzel', 'Times New Roman', serif",
        fontSize: '11px',
        fontWeight: '600',
        letterSpacing: '2.5px',
        textAlign: 'center',
        textTransform: 'uppercase',
        zIndex: 6,
        borderTop: '3px double #c9a227',
      }}>
     
        ITEAM UNIVERSITY - ÉTABLISSEMENT PRIVÉ D'ENSEIGNEMENT SUPÉRIEUR
      </div>
    </div>
  )
})

export default AttestationTemplate  