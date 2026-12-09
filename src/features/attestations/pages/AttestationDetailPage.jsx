// src/features/attestations/pages/AttestationDetailPage.jsx
import { useParams, Link, useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { createPortal } from 'react-dom'
import {
  CheckCircle2, PenTool, QrCode, Download, Ban, FileText, ArrowLeft,
  Hash, User, GraduationCap, Building2, Calendar, ShieldCheck,
  Fingerprint, Copy, Check, BadgeCheck, Lock, Clock, Eye,
  Image as ImageIcon, Send, Rocket, Loader2,
} from 'lucide-react'
import { useState, useRef } from 'react'
import toast from 'react-hot-toast'
import Card from '@/components/ui/Card.jsx'
import Button from '@/components/ui/Button.jsx'
import Spinner from '@/components/ui/Spinner.jsx'
import ConfirmActionModal from '@/components/ui/ConfirmActionModal.jsx'
import AttestationTemplate from '@/features/attestations/components/AttestationTemplate.jsx'
import LogoUploader from '@/features/attestations/components/LogoUploader.jsx'
import { attestationApi } from '@/services/attestation.api'
import { formatDate } from '@/utils/formatDate'
import {
  LIFECYCLE,
  canTransition,
  getStatusLabel,
  getStatusIndex,
  isTerminal,
} from '@/utils/attestationLifecycle'
import {
  generateAttestationPDF,
  printAttestation,
} from '@/features/attestations/utils/pdfGenerator.js'

const statusChips = {
  ACTIVE: 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300',
  SIGNED: 'border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-900 dark:bg-blue-950/40 dark:text-blue-300',
  VALIDATED: 'border-indigo-200 bg-indigo-50 text-indigo-700 dark:border-indigo-900 dark:bg-indigo-950/40 dark:text-indigo-300',
  DELIVERED: 'border-purple-200 bg-purple-50 text-purple-700 dark:border-purple-900 dark:bg-purple-950/40 dark:text-purple-300',
  ARCHIVED: 'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-300',
  REVOKED: 'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300',
  DRAFT: 'border-slate-200 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300',
}

const statusDots = {
  ACTIVE: 'bg-emerald-600',
  SIGNED: 'bg-blue-600',
  VALIDATED: 'bg-indigo-600',
  DELIVERED: 'bg-purple-600',
  ARCHIVED: 'bg-amber-500',
  REVOKED: 'bg-rose-500',
  DRAFT: 'bg-slate-400',
}

export default function AttestationDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate() // ⭐ Nampidirina
  const queryClient = useQueryClient()
  const diplomaRef = useRef(null)
  const [downloading, setDownloading] = useState(false)
  const [copiedField, setCopiedField] = useState(null)

  const [confirmModal, setConfirmModal] = useState({
    open: false,
    action: null,
  })

  const openConfirm = (action) => setConfirmModal({ open: true, action })
  const closeConfirm = () => setConfirmModal({ open: false, action: null })

  // Logos
  const [logoLeftUrl, setLogoLeftUrl] = useState(() => {
    try { return localStorage.getItem('diploma-logo-left') || '' } catch { return '' }
  })
  const [logoRightUrl, setLogoRightUrl] = useState(() => {
    try { return localStorage.getItem('diploma-logo-right') || '' } catch { return '' }
  })
  const [templateId] = useState(() => {
    try { return localStorage.getItem('diploma-template') || 'classique' } catch { return 'classique' }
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

  // Fetch
  const { data: attestation, isLoading } = useQuery({
    queryKey: ['attestation', id],
    queryFn: async () => {
      const res = await attestationApi.get(id)
      return res.data.data
    },
    enabled: !!id,
  })

  // MUTATIONS (Misy chargement kely 800ms)
  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ['attestation', id] })
    queryClient.invalidateQueries({ queryKey: ['attestations'] })
  }

  const validateMutation = useMutation({
    mutationFn: async () => {
      await new Promise((resolve) => setTimeout(resolve, 800))
      return attestationApi.validate(id)
    },
    onSuccess: () => {
      toast.success('Attestation validée')
      invalidate()
      closeConfirm()
    },
    onError: (err) =>
      toast.error(err.response?.data?.message || 'Erreur de validation'),
  })

  const signMutation = useMutation({
    mutationFn: async () => {
      await new Promise((resolve) => setTimeout(resolve, 800))
      return attestationApi.sign(id)
    },
    onSuccess: () => {
      toast.success('Attestation signée')
      invalidate()
      closeConfirm()
    },
    onError: (err) =>
      toast.error(err.response?.data?.message || 'Erreur de signature'),
  })

  const deliverMutation = useMutation({
    mutationFn: async () => {
      await new Promise((resolve) => setTimeout(resolve, 800))
      return attestationApi.deliver(id)
    },
    onSuccess: () => {
      toast.success('Attestation délivrée')
      invalidate()
      closeConfirm()
    },
    onError: (err) =>
      toast.error(err.response?.data?.message || 'Erreur de délivrance'),
  })

  const activateMutation = useMutation({
    mutationFn: async () => {
      await new Promise((resolve) => setTimeout(resolve, 800))
      return attestationApi.activate(id)
    },
    onSuccess: () => {
      toast.success('Attestation activée')
      invalidate()
      closeConfirm()
    },
    onError: (err) =>
      toast.error(err.response?.data?.message || "Erreur d'activation"),
  })

  const archiveMutation = useMutation({
    mutationFn: async () => {
      await new Promise((resolve) => setTimeout(resolve, 800))
      return attestationApi.archive(id)
    },
    onSuccess: () => {
      toast.success('Attestation archivée')
      invalidate()
      closeConfirm()
    },
    onError: (err) =>
      toast.error(err.response?.data?.message || "Erreur d'archivage"),
  })

  const revokeMutation = useMutation({
    mutationFn: async (reason) => {
      await new Promise((resolve) => setTimeout(resolve, 800))
      return attestationApi.revoke(id, { reason })
    },
    onSuccess: () => {
      toast.success('Attestation révoquée')
      invalidate()
      closeConfirm()
    },
    onError: (err) =>
      toast.error(err.response?.data?.message || 'Erreur de révocation'),
  })

  const handleConfirmAction = (reason) => {
    switch (confirmModal.action) {
      case 'validate': validateMutation.mutate(); break
      case 'sign': signMutation.mutate(); break
      case 'deliver': deliverMutation.mutate(); break
      case 'activate': activateMutation.mutate(); break
      case 'archive': archiveMutation.mutate(); break
      case 'revoke': revokeMutation.mutate(reason); break
      default: break
    }
  }

  const isActionPending =
    validateMutation.isPending ||
    signMutation.isPending ||
    deliverMutation.isPending ||
    activateMutation.isPending ||
    archiveMutation.isPending ||
    revokeMutation.isPending

  // Download PDF
  const handleDownloadPDF = async () => {
    if (!diplomaRef.current) {
      toast.error('Template PDF non disponible')
      return
    }
    setDownloading(true)
    const t = toast.loading('Génération du PDF…')
    try {
      await generateAttestationPDF(
        diplomaRef.current,
        `${attestation.attestationNumber}.pdf`
      )
      toast.success('PDF téléchargé', { id: t })
    } catch (err) {
      console.error(err)
      toast.error('Erreur lors de la génération', { id: t })
    } finally {
      setDownloading(false)
    }
  }

  const handlePrint = () => {
    if (!diplomaRef.current) return
    printAttestation(diplomaRef.current)
    toast.success("Ouverture de la fenêtre d'impression…")
  }

  const copy = (field, value) => {
    navigator.clipboard?.writeText(value)
    setCopiedField(field)
    setTimeout(() => setCopiedField(null), 1500)
  }

  // Loading
  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Spinner size="lg" />
      </div>
    )
  }

  if (!attestation) {
    return (
      <div className="p-8 text-center">
        <p className="text-sm text-slate-500 dark:text-slate-400">Attestation introuvable</p>
        <Link to="/admin/attestations">
          <Button className="mt-4">Retour</Button>
        </Link>
      </div>
    )
  }

  // PDF data
  const pdfData = {
    attestationNumber: attestation.attestationNumber,
    verificationCode: attestation.verificationCode,
    status: attestation.status,
    formation: attestation.formation,
    level: attestation.level,
    diploma: attestation.diploma,
    domaine: attestation.domaine,
    mention1: attestation.mention1,
    parcours: attestation.parcours,
    mention: attestation.mention,
    academicYear: attestation.academicYear,
    establishment: attestation.establishment,
    directorName: attestation.directorName,
    presidentName: attestation.presidentName,
    issueDate: formatDate(attestation.issueDate || attestation.createdAt),
    student: {
      firstName: attestation.student?.firstName || '',
      lastName: attestation.student?.lastName || '',
      matricule: attestation.student?.matricule || '',
      dateOfBirth: attestation.student?.dateOfBirth
        ? formatDate(attestation.student.dateOfBirth)
        : '—',
      placeOfBirth: attestation.student?.placeOfBirth || '—',
    },
  }

  // ⭐ LIFECYCLE
  const currentStatus = attestation.status
  const currentStep = getStatusIndex(currentStatus)
  const chip = statusChips[currentStatus] || statusChips.DRAFT
  const dot = statusDots[currentStatus] || statusDots.DRAFT

  // ⭐ Transitions
  const canValidate = canTransition(currentStatus, 'VALIDATED')
  const canSign = canTransition(currentStatus, 'SIGNED')
  const canDeliver = canTransition(currentStatus, 'DELIVERED')
  const canActivate = canTransition(currentStatus, 'ACTIVE')
  const canArchive = canTransition(currentStatus, 'ARCHIVED')
  const canRevoke = canTransition(currentStatus, 'REVOKED')
  const isFinal = isTerminal(currentStatus)

  const studentName = `${attestation.student?.firstName || ''} ${attestation.student?.lastName || ''}`.trim()

  const details = [
    { icon: User, label: 'Étudiant', value: studentName || '—' },
    { icon: Hash, label: 'Matricule', value: attestation.student?.matricule || '—', copyable: true },
    { icon: BadgeCheck, label: 'Niveau', value: attestation.level || '—' },
    { icon: GraduationCap, label: 'Parcours', value: attestation.parcours || '—' },
    { icon: Calendar, label: 'Année académique', value: attestation.academicYear || '—' },
    { icon: Building2, label: 'Établissement', value: attestation.establishment || '—' },
    { icon: Clock, label: 'Date de délivrance', value: formatDate(attestation.issueDate || attestation.createdAt) },
    { icon: ShieldCheck, label: 'Code de vérification', value: attestation.verificationCode || '—', copyable: true },
  ]

  const actionBtn = (enabled) =>
    `group flex w-full items-center gap-3 rounded-md border p-3 text-left transition-colors ${
      enabled
        ? 'border-slate-200 bg-white hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:hover:bg-slate-800'
        : 'border-slate-200 bg-slate-50 opacity-40 cursor-not-allowed dark:border-slate-800 dark:bg-slate-800/40'
    }`

  const actionIcon = 'flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400'

  return (
    <div className="w-full space-y-5">

      {/* TEMPLATE PDF HIDDEN */}
      <div
        style={{
          position: 'fixed',
          top: 0,
          left: '-20000px',
          width: '1123px',
          height: '794px',
          opacity: 1,
          pointerEvents: 'none',
          zIndex: 9999,
          overflow: 'hidden',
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

      {/* BACK */}
      <div>
        <Link
          to="/admin/attestations"
          className="inline-flex items-center gap-2 text-xs font-medium text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Retour aux attestations
        </Link>
      </div>

      {/* HEADER */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 flex-1">
          <span className={`mb-3 inline-flex items-center gap-2 rounded-md border px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider ${chip}`}>
            <span className={`h-1.5 w-1.5 rounded-full ${dot}`} />
            {getStatusLabel(currentStatus)}
          </span>

          <h1 className="truncate font-mono text-2xl font-semibold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
            {attestation.attestationNumber}
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Attestation de{' '}
            <span className="font-medium text-slate-700 dark:text-slate-300">
              {studentName}
            </span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* ⭐ Nampiasa navigate fa tsy Link mba tsy hisy olana amin'ny click */}
          <button
            type="button"
            onClick={() => navigate(`/admin/attestations/${id}/preview`)}
            className="inline-flex items-center gap-2 rounded-md border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <Eye className="h-3.5 w-3.5" />
            Aperçu
          </button>

          <button
            onClick={handlePrint}
            className="inline-flex items-center gap-2 rounded-md border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <QrCode className="h-3.5 w-3.5" />
            Imprimer
          </button>
          <Button onClick={handleDownloadPDF} loading={downloading}>
            {!downloading && <Download className="h-4 w-4" />}
            Télécharger PDF
          </Button>
        </div>
      </div>

      {/* LOGOS */}
      <Card className="!rounded-lg border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col items-start gap-6 lg:flex-row lg:items-center">
          <div className="min-w-0 flex-1">
            <div className="mb-2 flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-md bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400">
                <ImageIcon className="h-4 w-4" strokeWidth={2.2} />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                  Logos du diplôme
                </h3>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Personnalisez les logos affichés en en-tête
                </p>
              </div>
            </div>
            <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
              Uploadez vos propres logos (PNG, JPG, SVG · max 2 MB).
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-6">
            <LogoUploader
              label="Logo gauche"
              currentUrl={logoLeftUrl}
              onChange={handleLogoLeftChange}
              onClear={() => handleLogoLeftChange('')}
            />
            <LogoUploader
              label="Logo droit"
              currentUrl={logoRightUrl}
              onChange={handleLogoRightChange}
              onClear={() => handleLogoRightChange('')}
            />
          </div>
        </div>
      </Card>

      {/* MAIN GRID */}
      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,340px)_minmax(0,1fr)]">
        {/* SIDEBAR */}
        <aside className="space-y-5 lg:sticky lg:top-6">
          <Card className="!rounded-lg border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
            <div className="mb-4 flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-md bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                <FileText className="h-3.5 w-3.5" strokeWidth={2.2} />
              </div>
              <div>
                <h3 className="text-sm font-semibold leading-tight text-slate-900 dark:text-white">
                  Actions
                </h3>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Gestion de l'attestation
                </p>
              </div>
            </div>

            <div className="space-y-2">
              {/* 1. VALIDER */}
              <button
                onClick={() => openConfirm('validate')}
                disabled={validateMutation.isPending || !canValidate}
                className={actionBtn(canValidate)}
                title={!canValidate ? 'Non autorisé dans ce statut' : ''}
              >
                <div className={actionIcon}>
                  <CheckCircle2 className="h-4 w-4" strokeWidth={2.2} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[13px] font-medium leading-tight text-slate-900 dark:text-white">
                    Valider
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Confirmer les données
                  </p>
                </div>
              </button>

              {/* 2. SIGNER */}
              <button
                onClick={() => openConfirm('sign')}
                disabled={signMutation.isPending || !canSign}
                className={actionBtn(canSign)}
              >
                <div className={actionIcon}>
                  <PenTool className="h-4 w-4" strokeWidth={2.2} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[13px] font-medium leading-tight text-slate-900 dark:text-white">
                    Signer
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Clé Ed25519
                  </p>
                </div>
              </button>

              {/* 3. DÉLIVRER */}
              <button
                onClick={() => openConfirm('deliver')}
                disabled={deliverMutation.isPending || !canDeliver}
                className={actionBtn(canDeliver)}
              >
                <div className={actionIcon}>
                  <Send className="h-4 w-4" strokeWidth={2.2} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[13px] font-medium leading-tight text-slate-900 dark:text-white">
                    Délivrer
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Envoyer au bénéficiaire
                  </p>
                </div>
              </button>

              {/* 4. ACTIVER */}
              <button
                onClick={() => openConfirm('activate')}
                disabled={activateMutation.isPending || !canActivate}
                className={actionBtn(canActivate)}
              >
                <div className={actionIcon}>
                  <Rocket className="h-4 w-4" strokeWidth={2.2} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[13px] font-medium leading-tight text-slate-900 dark:text-white">
                    Activer
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Rendre vérifiable
                  </p>
                </div>
              </button>

              {/* 5. ARCHIVER */}
              <button
                onClick={() => openConfirm('archive')}
                disabled={archiveMutation.isPending || !canArchive}
                className={actionBtn(canArchive)}
              >
                <div className={actionIcon}>
                  <FileText className="h-4 w-4" strokeWidth={2.2} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[13px] font-medium leading-tight text-slate-900 dark:text-white">
                    Archiver
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Retirer de la liste active
                  </p>
                </div>
              </button>

              {/* 6. RÉVOQUER */}
              <button
                onClick={() => openConfirm('revoke')}
                disabled={revokeMutation.isPending || !canRevoke}
                className={actionBtn(canRevoke)}
              >
                <div className={actionIcon}>
                  <Ban className="h-4 w-4" strokeWidth={2.2} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[13px] font-medium leading-tight text-slate-900 dark:text-white">
                    Révoquer
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Action irréversible
                  </p>
                </div>
              </button>

              {/* Message terminal */}
              {isFinal && (
                <div className="mt-3 rounded-md border border-slate-200 bg-slate-50 p-3 text-[11px] text-slate-500 dark:border-slate-800 dark:bg-slate-800/40 dark:text-slate-400">
                  Statut final — aucune action supplémentaire possible.
                </div>
              )}
            </div>
          </Card>

          {/* LIFECYCLE */}
          <Card className="!rounded-lg border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
            <div className="mb-4 flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-md bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                <Clock className="h-3.5 w-3.5" strokeWidth={2.2} />
              </div>
              <div>
                <h3 className="text-sm font-semibold leading-tight text-slate-900 dark:text-white">
                  Cycle de vie
                </h3>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Progression du document
                </p>
              </div>
            </div>

            <ol className="relative space-y-3">
              <div className="absolute bottom-2 left-[11px] top-2 w-px bg-slate-200 dark:bg-slate-700" />

              {LIFECYCLE.map((s, i) => {
                const done = i <= currentStep
                return (
                  <li key={s} className="relative flex items-center gap-3">
                    <span
                      className={`relative z-10 flex h-6 w-6 items-center justify-center rounded-full text-[10px] font-bold ${
                        done
                          ? 'bg-blue-600 text-white'
                          : 'border border-slate-200 bg-white text-slate-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-500'
                      }`}
                    >
                      {done ? <Check className="h-3 w-3" strokeWidth={3} /> : i + 1}
                    </span>
                    <p
                      className={`text-[13px] leading-tight ${
                        done
                          ? 'font-medium text-slate-900 dark:text-white'
                          : 'font-normal text-slate-400 dark:text-slate-500'
                      }`}
                    >
                      {getStatusLabel(s)}
                    </p>
                  </li>
                )
              })}

              {/* Cas spéciaux : ARCHIVED / REVOKED */}
              {(currentStatus === 'ARCHIVED' || currentStatus === 'REVOKED') && (
                <li className="relative flex items-center gap-3">
                  <span className="relative z-10 flex h-6 w-6 items-center justify-center rounded-full bg-rose-600 text-white text-[10px] font-bold">
                    <Check className="h-3 w-3" strokeWidth={3} />
                  </span>
                  <p className="text-[13px] font-medium text-rose-600 dark:text-rose-400">
                    {getStatusLabel(currentStatus)}
                  </p>
                </li>
              )}
            </ol>
          </Card>

          <div className="hidden items-center justify-center gap-3 text-[10.5px] font-semibold uppercase tracking-widest text-slate-400 dark:text-slate-500 lg:flex">
            <Lock className="h-3 w-3" />
            <span>Chiffré</span>
            <span className="h-3 w-px bg-slate-200 dark:bg-slate-700" />
            <span>Ed25519</span>
            <span className="h-3 w-px bg-slate-200 dark:bg-slate-700" />
            <span>SHA-256</span>
          </div>
        </aside>

        {/* MAIN COLUMN */}
        <div className="min-w-0 space-y-5">
          {/* Informations */}
          <Card className="!rounded-lg border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
            <div className="mb-5 flex items-center justify-between gap-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-md bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                  <FileText className="h-3.5 w-3.5" strokeWidth={2.2} />
                </div>
                <div>
                  <h2 className="text-sm font-semibold leading-tight text-slate-900 dark:text-white">
                    Informations
                  </h2>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Détails du document
                  </p>
                </div>
              </div>
              <span className="hidden items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-1 text-[10px] font-semibold uppercase tracking-widest text-slate-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400 sm:inline-flex">
                <ShieldCheck className="h-3 w-3 text-blue-600 dark:text-blue-400" />
                Certifié
              </span>
            </div>

            <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {details.map(({ icon: I, label, value, copyable }) => (
                <div
                  key={label}
                  className="flex items-start gap-3 rounded-md border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900"
                >
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                    <I className="h-3.5 w-3.5" strokeWidth={2.2} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <dt className="text-[10px] font-semibold uppercase tracking-widest text-slate-400 dark:text-slate-500">
                      {label}
                    </dt>
                    <dd className="mt-1 break-words text-[13px] font-medium leading-snug text-slate-900 dark:text-white">
                      {value}
                    </dd>
                  </div>
                  {copyable && (
                    <button
                      type="button"
                      onClick={() => copy(label, value)}
                      className="shrink-0 self-start rounded-md border border-slate-200 bg-white p-1.5 text-slate-500 transition-colors hover:bg-slate-50 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
                      aria-label="Copier"
                    >
                      {copiedField === label ? (
                        <Check className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" strokeWidth={2.6} />
                      ) : (
                        <Copy className="h-3.5 w-3.5" strokeWidth={2.2} />
                      )}
                    </button>
                  )}
                </div>
              ))}
            </dl>
          </Card>

          {/* Hash */}
          <Card className="!rounded-lg border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
            <div className="mb-4 flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-md bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                <Fingerprint className="h-3.5 w-3.5" strokeWidth={2.2} />
              </div>
              <div className="min-w-0 flex-1">
                <h2 className="text-sm font-semibold leading-tight text-slate-900 dark:text-white">
                  Empreinte cryptographique
                </h2>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Signature numérique SHA-256
                </p>
              </div>
              <span className="hidden items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-1 text-[10px] font-semibold uppercase tracking-widest text-slate-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400 sm:inline-flex">
                <ShieldCheck className="h-3 w-3 text-blue-600 dark:text-blue-400" />
                {attestation.signature ? 'Vérifié' : 'En attente'}
              </span>
            </div>

            <div className="rounded-md border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950">
              <div className="flex items-center gap-3">
                <div className="flex shrink-0 items-center gap-1.5 text-[10px] font-bold tracking-widest text-slate-500 dark:text-slate-400">
                  <Hash className="h-3 w-3" />
                  SHA-256
                </div>
                <div className="min-w-0 flex-1 truncate font-mono text-[12.5px] text-slate-700 dark:text-slate-300">
                  {attestation.currentHash || attestation.signature?.hash || '—'}
                </div>
                {(attestation.currentHash || attestation.signature?.hash) && (
                  <button
                    onClick={() =>
                      copy('hash', attestation.currentHash || attestation.signature?.hash)
                    }
                    className="shrink-0 rounded-md border border-slate-200 bg-white p-1.5 text-slate-500 transition-colors hover:bg-slate-50 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
                    aria-label="Copier le hash"
                  >
                    {copiedField === 'hash' ? (
                      <Check className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" strokeWidth={2.6} />
                    ) : (
                      <Copy className="h-3.5 w-3.5" strokeWidth={2.2} />
                    )}
                  </button>
                )}
              </div>
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-[11px] text-slate-500 dark:text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-3 w-3 text-blue-600 dark:text-blue-400" />
                {attestation.signature ? 'Signature vérifiée' : 'En attente de signature'}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Fingerprint className="h-3 w-3 text-slate-400" />
                Ed25519
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-3 w-3 text-slate-400" />
                {attestation.signedAt
                  ? `Signé le ${formatDate(attestation.signedAt)}`
                  : `Créé le ${formatDate(attestation.createdAt)}`}
              </span>
            </div>
          </Card>
        </div>
      </div>

      {/* MODAL CONFIRMATION */}
      <ConfirmActionModal
        open={confirmModal.open}
        onClose={closeConfirm}
        onConfirm={handleConfirmAction}
        action={confirmModal.action || 'validate'}
        itemName={attestation.attestationNumber}
        loading={isActionPending}
      />

      {/* ⭐ OVERLAY DE CHARGEMENT — VIA PORTAL */}
      {isActionPending &&
        createPortal(
          <div className="fixed inset-0 z-[9999] flex flex-col items-center justify-center gap-5 bg-slate-900/70 backdrop-blur-sm">
            <Loader2
              className="h-12 w-12 animate-spin text-[#d8b779]"
              strokeWidth={2.5}
            />
            <div className="text-center">
              <p className="text-sm font-bold text-white">
                {confirmModal.action === 'validate' && 'Validation en cours...'}
                {confirmModal.action === 'sign' && 'Signature en cours...'}
                {confirmModal.action === 'deliver' && 'Délivrance en cours...'}
                {confirmModal.action === 'activate' && 'Activation en cours...'}
                {confirmModal.action === 'archive' && 'Archivage en cours...'}
                {confirmModal.action === 'revoke' && 'Révocation en cours...'}
              </p>
              <p className="mt-1 text-xs text-slate-300">
                Veuillez patienter un instant
              </p>
            </div>
          </div>,
          document.body
        )}
    </div>
  )
}