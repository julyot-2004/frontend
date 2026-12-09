// src/features/attestations/pages/AttestationPreviewPage.jsx

import { useRef, useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import {
  ArrowLeft, Download, Printer, Maximize2, X,
  Image as ImageIcon, ZoomIn, ZoomOut, Palette, ChevronDown,
} from 'lucide-react'
import toast from 'react-hot-toast'
import Button from '@/components/ui/Button.jsx'
import Card from '@/components/ui/Card.jsx'
import Spinner from '@/components/ui/Spinner.jsx'
import AttestationTemplate from '@/features/attestations/components/AttestationTemplate.jsx'
import LogoUploader from '@/features/attestations/components/LogoUploader.jsx'
import TemplateSelectorModal from '@/features/attestations/components/TemplateSelectorModal.jsx'
import {
  DEFAULT_TEMPLATE_ID,
  getTemplateById,
} from '@/features/attestations/templates/templateRegistry'
import {
  generateAttestationPDF,
  printAttestation,
} from '@/features/attestations/utils/pdfGenerator.js'
import { attestationApi } from '@/services/attestation.api'
import { formatDate } from '@/utils/formatDate'

export default function AttestationPreviewPage() {
  const { id } = useParams()
  const diplomaRef = useRef(null)
  const wrapperRef = useRef(null)

  const [downloading, setDownloading] = useState(false)
  const [scale, setScale] = useState(0.6)
  const [fullscreen, setFullscreen] = useState(false)
  const [showLogoPanel, setShowLogoPanel] = useState(false)
  const [showTemplateModal, setShowTemplateModal] = useState(false)

  const [logoLeftUrl, setLogoLeftUrl] = useState(() => {
    try { return localStorage.getItem('diploma-logo-left') || '' } catch { return '' }
  })
  const [logoRightUrl, setLogoRightUrl] = useState(() => {
    try { return localStorage.getItem('diploma-logo-right') || '' } catch { return '' }
  })
  const [templateId, setTemplateId] = useState(() => {
    try { return localStorage.getItem('diploma-template') || DEFAULT_TEMPLATE_ID } catch { return DEFAULT_TEMPLATE_ID }
  })

  const { data: attestation, isLoading, isError } = useQuery({
    queryKey: ['attestation', id],
    queryFn: async () => {
      const res = await attestationApi.get(id)
      return res.data.data
    },
    enabled: !!id,
    retry: 1,
  })

  const handleLogoLeftChange = (url) => {
    setLogoLeftUrl(url)
    try {
      if (url) localStorage.setItem('diploma-logo-left', url)
      else localStorage.removeItem('diploma-logo-left')
    } catch {}
  }

  const handleLogoRightChange = (url) => {
    setLogoRightUrl(url)
    try {
      if (url) localStorage.setItem('diploma-logo-right', url)
      else localStorage.removeItem('diploma-logo-right')
    } catch {}
  }

  const handleTemplateChange = (newId) => {
    setTemplateId(newId)
    try { localStorage.setItem('diploma-template', newId) } catch {}
  }

  useEffect(() => {
    const compute = () => {
      if (!wrapperRef.current) return
      const w = wrapperRef.current.clientWidth
      const s = Math.min(1, (w - 32) / 1123)
      setScale(s)
    }
    compute()
    window.addEventListener('resize', compute)
    return () => window.removeEventListener('resize', compute)
  }, [fullscreen])

  const buildPdfData = (att) => {
    if (!att) return null
    return {
      attestationNumber: att.attestationNumber,
      verificationCode: att.verificationCode,
      status: att.status,
      formation: att.formation,
      level: att.level,
      diploma: att.diploma,
      domaine: att.domaine,
      mention1: att.mention1,
      parcours: att.parcours,
      mention: att.mention,
      academicYear: att.academicYear,
      establishment: att.establishment,
      directorName: att.directorName,
      presidentName: att.presidentName,
      issueDate: formatDate(att.issueDate || att.createdAt),
      student: {
        firstName: att.student?.firstName || '',
        lastName: att.student?.lastName || '',
        matricule: att.student?.matricule || '',
        dateOfBirth: att.student?.dateOfBirth ? formatDate(att.student.dateOfBirth) : '—',
        placeOfBirth: att.student?.placeOfBirth || '—',
      },
    }
  }

  const pdfData = buildPdfData(attestation)

  const handleDownload = async () => {
    if (!diplomaRef.current) {
      toast.error('Template PDF non disponible')
      return
    }
    setDownloading(true)
    const toastId = toast.loading('Génération du PDF…')
    try {
      await generateAttestationPDF(diplomaRef.current, `${attestation.attestationNumber}.pdf`)
      toast.success('PDF téléchargé', { id: toastId })
    } catch (err) {
      console.error(err)
      toast.error('Erreur lors de la génération', { id: toastId })
    } finally {
      setDownloading(false)
    }
  }

  const handlePrint = () => {
    if (!diplomaRef.current) return
    printAttestation(diplomaRef.current)
    toast.success("Ouverture de la fenêtre d'impression…")
  }

  const handleZoomIn = () => setScale((s) => Math.min(1.5, +(s + 0.1).toFixed(2)))
  const handleZoomOut = () => setScale((s) => Math.max(0.3, +(s - 0.1).toFixed(2)))

  const currentTemplate = getTemplateById(templateId)

  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Spinner size="lg" />
      </div>
    )
  }

  if (isError || !attestation || !pdfData) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4">
        <div className="text-center">
          <p className="text-lg font-semibold text-slate-900 dark:text-white">Attestation introuvable</p>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Le document demandé n'existe pas ou a été supprimé.
          </p>
        </div>
        <Link to="/admin/attestations">
          <Button>
            <ArrowLeft className="h-4 w-4" />
            Retour aux attestations
          </Button>
        </Link>
      </div>
    )
  }

  const studentName = `${attestation.student?.firstName || ''} ${attestation.student?.lastName || ''}`.trim()

  return (
    <div className="w-full space-y-5">

      {/* TEMPLATE PDF HIDDEN */}
      <div
        style={{
          position: 'fixed', top: 0, left: '-20000px',
          width: '1123px', height: '794px', opacity: 1,
          pointerEvents: 'none', zIndex: 9999, overflow: 'hidden',
          background: '#ffffff',
        }}
        aria-hidden="true"
      >
        <AttestationTemplate
          ref={diplomaRef}
          data={pdfData}
          logoLeftUrl={logoLeftUrl}
          logoRightUrl={logoRightUrl}
          templateId={templateId}
        />
      </div>

      {/* HEADER */}
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex items-start gap-2">
          <Link
            to={`/admin/attestations/${id}`}
            className="mt-1 rounded-md border border-slate-200 bg-white p-2 text-slate-600 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400 dark:hover:bg-slate-800"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-white">
              Aperçu de l'attestation
            </h1>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              {attestation.attestationNumber} • {studentName}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button variant="secondary" onClick={() => setShowLogoPanel(!showLogoPanel)}>
            <ImageIcon className="h-4 w-4" />
            Logos
          </Button>
          <Button variant="secondary" onClick={() => setShowTemplateModal(true)}>
            <Palette className="h-4 w-4" />
            Modèles
          </Button>
          <Button variant="secondary" onClick={handlePrint}>
            <Printer className="h-4 w-4" />
            Imprimer
          </Button>
          <Button onClick={handleDownload} loading={downloading}>
            {!downloading && <Download className="h-4 w-4" />}
            Télécharger PDF
          </Button>
        </div>
      </div>

      {/* LOGOS PANEL */}
      {showLogoPanel && (
        <Card className="relative !rounded-lg border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-col items-start gap-6 lg:flex-row lg:items-center">
            <div className="min-w-0 flex-1">
              <div className="mb-2 flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-md bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400">
                  <ImageIcon className="h-4 w-4" strokeWidth={2.2} />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Logos du diplôme</h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">Uploadez vos logos — mise à jour en direct</p>
                </div>
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-6">
              <LogoUploader label="Logo gauche" currentUrl={logoLeftUrl} onChange={handleLogoLeftChange} onClear={() => handleLogoLeftChange('')} />
              <LogoUploader label="Logo droit" currentUrl={logoRightUrl} onChange={handleLogoRightChange} onClear={() => handleLogoRightChange('')} />
            </div>
            <button
              onClick={() => setShowLogoPanel(false)}
              className="absolute right-3 top-3 rounded-md border border-slate-200 bg-white p-1.5 text-slate-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </Card>
      )}

      {/* PREVIEW AREA */}
      <Card className="overflow-hidden !rounded-lg border border-slate-200 bg-white !p-0 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between gap-3 border-b border-slate-200 px-4 py-3 dark:border-slate-800">
          <span className="text-[11px] font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Aperçu en direct · Format A4 Paysage
          </span>
          <div className="flex items-center gap-1.5">
            <button onClick={handleZoomOut} className="rounded-md border border-slate-200 bg-white p-1.5 text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400">
              <ZoomOut className="h-3.5 w-3.5" />
            </button>
            <span className="min-w-[44px] text-center text-xs font-medium tabular-nums text-slate-600 dark:text-slate-400">
              {Math.round(scale * 100)}%
            </span>
            <button onClick={handleZoomIn} className="rounded-md border border-slate-200 bg-white p-1.5 text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400">
              <ZoomIn className="h-3.5 w-3.5" />
            </button>
            <button onClick={() => setFullscreen(true)} className="rounded-md border border-slate-200 bg-white p-1.5 text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400">
              <Maximize2 className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <div ref={wrapperRef} className="relative overflow-auto bg-slate-100 p-4 dark:bg-slate-950" style={{ minHeight: 500 }}>
          <div style={{ width: 1123 * scale, height: 794 * scale }}>
            <div style={{ width: 1123, height: 794, transform: `scale(${scale})`, transformOrigin: 'top left' }}>
              <AttestationTemplate
                data={pdfData}
                logoLeftUrl={logoLeftUrl}
                logoRightUrl={logoRightUrl}
                templateId={templateId}
              />
            </div>
          </div>
        </div>
      </Card>

      {/* Info cards */}
      <div className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-3">
        <div className="rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Format</p>
          <p className="font-medium text-slate-900 dark:text-white">A4 Paysage • 297 × 210 mm</p>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Sécurité</p>
          <p className="font-medium text-slate-900 dark:text-white">Ed25519 • SHA-256</p>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Vérification</p>
          <p className="font-medium text-slate-900 dark:text-white">Code {attestation.verificationCode}</p>
        </div>
      </div>

      {/* TEMPLATE MODAL */}
      <TemplateSelectorModal
        open={showTemplateModal}
        onClose={() => setShowTemplateModal(false)}
        value={templateId}
        onChange={handleTemplateChange}
      />

      {/* FULLSCREEN */}
      {fullscreen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-auto bg-slate-950/95 p-4">
          <button
            onClick={() => setFullscreen(false)}
            className="fixed right-6 top-6 z-10 rounded-md border border-slate-700 bg-slate-900 p-2.5 text-slate-200"
          >
            <X className="h-5 w-5" />
          </button>
          <div
            style={{
              width: 1123 * Math.min((window.innerWidth - 48) / 1123, (window.innerHeight - 48) / 794),
              height: 794 * Math.min((window.innerWidth - 48) / 1123, (window.innerHeight - 48) / 794),
            }}
          >
            <div
              style={{
                width: 1123, height: 794,
                transform: `scale(${Math.min((window.innerWidth - 48) / 1123, (window.innerHeight - 48) / 794)})`,
                transformOrigin: 'top left',
              }}
            >
              <AttestationTemplate
                data={pdfData}
                logoLeftUrl={logoLeftUrl}
                logoRightUrl={logoRightUrl}
                templateId={templateId}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  )
}