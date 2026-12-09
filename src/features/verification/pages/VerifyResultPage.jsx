
import { useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import {
  CheckCircle2,
  XCircle,
  AlertTriangle,
  ArrowLeft,
  Calendar,
  User,
  FileText,
  ShieldCheck,
  Hash,
  Building2,
  GraduationCap,
  Copy,
  Check,
  Fingerprint,
  Clock,
  Printer,
  Lock,
  Globe,
  BadgeCheck,
  Award,
  BookOpen,
} from 'lucide-react'

import Card from '@/components/ui/Card.jsx'
import Button from '@/components/ui/Button.jsx'
import Spinner from '@/components/ui/Spinner.jsx'
import { verificationApi } from '@/services/verification.api'
import { formatDate } from '@/utils/formatDate'
import { useLanguage } from '@/i18n/LanguageContext.jsx'

// ═══════════════════════════════════════════════════════════════
// CONFIG
// ═══════════════════════════════════════════════════════════════

const statusConfig = {
  SUCCESS: { icon: CheckCircle2, kind: 'success' },
  REVOKED: { icon: AlertTriangle, kind: 'danger' },
  INVALID: { icon: XCircle, kind: 'danger' },
}

const statusStyles = {
  success: {
    iconWrap: 'bg-emerald-600 text-white',
    dot: 'bg-emerald-600 dark:bg-emerald-500',
    chipText: 'text-emerald-700 dark:text-emerald-300',
    chipBorder: 'border-emerald-200 dark:border-emerald-900',
    chipBg: 'bg-emerald-50 dark:bg-emerald-950/40',
    title: 'text-emerald-700 dark:text-emerald-300',
  },
  danger: {
    iconWrap: 'bg-rose-600 text-white',
    dot: 'bg-rose-600 dark:bg-rose-500',
    chipText: 'text-rose-700 dark:text-rose-300',
    chipBorder: 'border-rose-200 dark:border-rose-900',
    chipBg: 'bg-rose-50 dark:bg-rose-950/40',
    title: 'text-rose-700 dark:text-rose-300',
  },
}

export default function VerifyResultPage() {
  const { code } = useParams()
  const { t } = useLanguage()
  const [copied, setCopied] = useState(false)

  const {
    data: result,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ['verify', code],
    queryFn: async () => {
      const res = await verificationApi.verifyByCode(code)
      return res.data.data
    },
    retry: false,
    staleTime: 0,
  })

  const copyNumber = () => {
    if (!result?.details?.attestationNumber) return
    navigator.clipboard?.writeText(result.details.attestationNumber)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  // ─── Loading ───
  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] w-full flex-col items-center justify-center gap-4 bg-[#f7f6f2] dark:bg-slate-950">
        <Spinner size="lg" />
        <p className="text-xs font-medium tracking-wide text-slate-500 dark:text-slate-400">
          Vérification en cours…
        </p>
      </div>
    )
  }

  // ─── Safe result ───
  const safeResult =
    isError || !result
      ? {
          status: 'INVALID',
          title: t('result.notFound'),
          message: t('result.notFoundMessage'),
          details: null,
        }
      : result

  const cfg = statusConfig[safeResult.status] || statusConfig.INVALID
  const isSuccess = safeResult.status === 'SUCCESS'
  const style = statusStyles[cfg.kind]
  const Icon = cfg.icon
  const details = safeResult.details

  // ─── Labels par statut ───
  const subLabel = isSuccess
    ? t('result.verified')
    : safeResult.status === 'REVOKED'
      ? t('result.attention')
      : t('result.failed')

  // ─── Details items ───
  const detailItems = details
    ? [
        {
          icon: Hash,
          label: t('result.attestationNumber'),
          value: details.attestationNumber,
          copyable: true,
        },
        {
          icon: User,
          label: t('result.student'),
          value: details.student,
        },
        {
          icon: Hash,
          label: t('result.matricule'),
          value: details.matricule || '—',
          copyable: true,
        },
        {
          icon: GraduationCap,
          label: t('result.formation'),
          value: details.formation || '—',
        },
        {
          icon: BadgeCheck,
          label: t('result.level'),
          value: details.diploma || details.level || '—',
        },
        {
          icon: BookOpen,
          label: t('result.domaine'),
          value: details.domaine || '—',
        },
        {
          icon: Award,
          label: t('result.mention'),
          value: details.mention || '—',
        },
        {
          icon: Building2,
          label: t('result.establishment'),
          value: details.establishment || '—',
        },
        {
          icon: Calendar,
          label: t('result.academicYear'),
          value: details.academicYear || '—',
        },
        {
          icon: Clock,
          label: t('result.issueDate'),
          value: formatDate(details.issueDate),
        },
      ]
    : []

  return (
    <div className="m-0 w-full min-w-0 max-w-none bg-[#f7f6f2] px-4 py-7 text-[#202b38] dark:bg-slate-950 dark:text-white sm:px-6 lg:px-[2cm]">

      {/* Ligne institutionnelle supérieure */}
      <div className="mb-7 h-1 w-full bg-[#b58b45]" />

      {/* ─── En-tête et navigation ─── */}
      <div className="mb-8 w-full">

        <Link
          to="/verify"
          className="group inline-flex items-center gap-2 rounded-md text-xs font-semibold text-slate-500 transition-colors hover:text-[#a47a35] dark:text-slate-400 dark:hover:text-[#d8b779]"
        >
          <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
          {t('result.newVerification')}
        </Link>

        <div className="mt-7 border-b border-[#dedbd2] pb-7 dark:border-slate-800">

          <div className="mb-4 flex items-center gap-3">
            <span className="h-[2px] w-9 bg-[#b58b45]" />

            <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#a47a35]">
              Résultat de vérification
            </span>
          </div>

          <div className="flex flex-wrap items-end justify-between gap-5">

            <div>
              <h1 className="font-serif text-3xl font-semibold leading-tight tracking-tight text-[#24374b] dark:text-white sm:text-4xl">
                Contrôle d'authenticité
              </h1>

              <p className="mt-3 max-w-2xl text-sm leading-7 text-[#69737c] dark:text-slate-400">
                Consultez le résultat du contrôle et les informations
                associées à votre attestation scolaire.
              </p>
            </div>

            <div className="flex items-center gap-2 rounded-md border-l-2 border-[#b58b45] py-1 pl-4">
              <ShieldCheck className="h-5 w-5 text-[#a47a35]" />

              <div>
                <p className="text-xs font-bold text-[#24374b] dark:text-white">
                  Vérification numérique
                </p>
                <p className="mt-1 text-[10px] text-slate-500 dark:text-slate-400">
                  Contrôle sécurisé du document
                </p>
              </div>
            </div>

          </div>
        </div>
      </div>

      {/* ─── Contenu principal ─── */}
      <div
        className={`grid w-full min-w-0 grid-cols-1 items-start gap-6 ${
          details
            ? 'lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.6fr)]'
            : 'lg:grid-cols-1'
        }`}
      >

        {/* ═══════════ PANNEAU DE STATUT ═══════════ */}
        <Card className="!overflow-hidden !rounded-lg !border !border-[#dedbd2] !bg-white !p-0 !shadow-sm dark:!border-slate-800 dark:!bg-slate-900">

          <div className="h-1 w-full bg-[#b58b45]" />

          <div className="p-5 text-center sm:p-8">

            <div className="mb-6">
              <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#a47a35]">
                État du document
              </span>
            </div>

            {/* Status chip arrondi */}
            <div
              className={`mb-6 inline-flex items-center gap-2 rounded-full border px-4 py-2 text-[10px] font-bold uppercase tracking-wider ${style.chipBorder} ${style.chipBg} ${style.chipText}`}
            >
              <span
                className={`h-2 w-2 rounded-full ${style.dot}`}
                aria-hidden="true"
              />
              {subLabel}
            </div>

            {/* Status icon */}
            <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full border border-[#dedbd2] bg-[#fbfaf7] dark:border-slate-700 dark:bg-slate-950">
              <div
                className={`flex h-14 w-14 items-center justify-center rounded-full ${style.iconWrap}`}
              >
                <Icon
                  className="h-8 w-8"
                  strokeWidth={1.9}
                  aria-hidden="true"
                />
              </div>
            </div>

            <h2
              className={`mb-3 font-serif text-2xl font-semibold leading-tight tracking-tight sm:text-3xl ${style.title}`}
            >
              {safeResult.title}
            </h2>

            <p className="mx-auto max-w-sm text-sm leading-7 text-slate-600 dark:text-slate-400">
              {safeResult.message}
            </p>

            {/* Feature chips */}
            {isSuccess && (
              <div className="mt-6 flex flex-wrap justify-center gap-2">
                {[
                  {
                    label: t('verify.features.signature'),
                    icon: Fingerprint,
                  },
                  {
                    label: t('verify.features.hashDesc'),
                    icon: Hash,
                  },
                  {
                    label: 'Actif',
                    icon: CheckCircle2,
                  },
                ].map(({ label, icon: I }) => (
                  <span
                    key={label}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#dedbd2] bg-[#fbfaf7] px-3 py-2 text-[10px] font-medium text-slate-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300"
                  >
                    <I
                      className="h-3.5 w-3.5 text-[#a47a35]"
                      strokeWidth={2.2}
                      aria-hidden="true"
                    />
                    {label}
                  </span>
                ))}
              </div>
            )}

            {/* Actions */}
            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">

              {isSuccess && (
                <Button
                  variant="secondary"
                  className="!h-10 !w-full !rounded-md !border !border-[#dedbd2] !bg-[#fbfaf7] !text-[#24374b] hover:!bg-[#f0ece2] dark:!border-slate-700 dark:!bg-slate-800 dark:!text-white sm:!w-auto"
                  onClick={() => window.print()}
                >
                  <Printer className="h-4 w-4" aria-hidden="true" />
                  {t('result.print')}
                </Button>
              )}

              <Link to="/verify" className="w-full sm:w-auto">
                <Button className="!h-10 !w-full !rounded-md !bg-[#24374b] !text-white hover:!bg-[#344e68] sm:!w-auto">
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  {t('result.newVerification')}
                </Button>
              </Link>

            </div>
          </div>

          {/* Trust footer */}
          {isSuccess && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-b-lg border-t border-[#dedbd2] bg-[#fbfaf7] px-5 py-4 dark:border-slate-800 dark:bg-slate-950 sm:px-7">

              <div className="flex items-center gap-2 text-[10px] text-slate-500 dark:text-slate-400">
                <Lock
                  className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400"
                  aria-hidden="true"
                />
                <span>{t('verify.endToEndEncryption')}</span>
              </div>

              <div className="flex items-center gap-2 text-[10px] text-slate-500 dark:text-slate-400">
                <Globe
                  className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400"
                  aria-hidden="true"
                />
                <span>{t('verify.internationalStandard')}</span>
              </div>

            </div>
          )}
        </Card>

        {/* ═══════════ DETAILS PANEL ═══════════ */}
        {details && (
          <Card className="!overflow-hidden !rounded-lg !border !border-[#dedbd2] !bg-white !p-0 !shadow-sm dark:!border-slate-800 dark:!bg-slate-900">

            {/* Header */}
            <div className="border-b border-[#dedbd2] bg-[#fbfaf7] px-5 py-5 dark:border-slate-800 dark:bg-slate-950">

              <div className="flex items-center justify-between gap-4">

                <div className="flex min-w-0 items-center gap-3">

                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md bg-[#24374b] text-[#d8b779]">
                    <FileText
                      className="h-5 w-5"
                      strokeWidth={2}
                      aria-hidden="true"
                    />
                  </div>

                  <div className="min-w-0">
                    <h2 className="text-sm font-bold text-[#24374b] dark:text-white sm:text-base">
                      {t('result.details')}
                    </h2>

                    <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                      {t('result.detailsSubtitle')}
                    </p>
                  </div>

                </div>

                <span className={`hidden shrink-0 items-center gap-2 rounded-full border px-3 py-2 text-[9px] font-bold uppercase tracking-wider ${style.chipBorder} ${style.chipBg} ${style.chipText} sm:inline-flex`}>
                  <ShieldCheck className="h-3.5 w-3.5" />
                  {subLabel}
                </span>

              </div>
            </div>

            {/* Details grid */}
            <dl className="grid grid-cols-1 gap-3 p-5 sm:grid-cols-2 sm:p-7">
              {detailItems.map(({ icon: I, label, value, copyable }) => (
                <div
                  key={label}
                  className="flex min-w-0 items-start gap-3 rounded-md border border-[#e5e1d8] bg-[#fbfaf7] p-3.5 transition-colors hover:border-[#c8ae80] dark:border-slate-800 dark:bg-slate-950/50 dark:hover:border-slate-600"
                >

                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-[#f0ece2] text-[#a47a35] dark:bg-slate-800 dark:text-[#d8b779]">
                    <I
                      className="h-4 w-4"
                      strokeWidth={2.1}
                      aria-hidden="true"
                    />
                  </div>

                  <div className="min-w-0 flex-1">
                    <dt className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                      {label}
                    </dt>

                    <dd className="mt-1.5 break-words text-[13px] font-semibold leading-relaxed text-[#24374b] dark:text-slate-100">
                      {value}
                    </dd>
                  </div>

                  {copyable && (
                    <button
                      type="button"
                      onClick={copyNumber}
                      className="shrink-0 self-start rounded-md border border-[#dedbd2] bg-white p-2 text-slate-500 transition-colors hover:border-[#b58b45] hover:bg-[#f7f3e9] hover:text-[#a47a35] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#b58b45] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400 dark:hover:bg-slate-800"
                      aria-label="Copier la valeur"
                    >
                      {copied ? (
                        <Check
                          className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400"
                          strokeWidth={2.6}
                          aria-hidden="true"
                        />
                      ) : (
                        <Copy
                          className="h-3.5 w-3.5"
                          strokeWidth={2.2}
                          aria-hidden="true"
                        />
                      )}
                    </button>
                  )}

                </div>
              ))}
            </dl>

            {/* Hash block */}
            {isSuccess && details.currentHash && (
              <div className="px-5 pb-6 sm:px-7">

                <div className="rounded-md border border-[#dedbd2] bg-[#f7f6f2] p-4 dark:border-slate-800 dark:bg-slate-950">

                  <div className="flex flex-wrap items-center justify-between gap-3">

                    <div className="flex items-center gap-2">
                      <Hash
                        className="h-4 w-4 text-[#a47a35]"
                        aria-hidden="true"
                      />

                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#24374b] dark:text-slate-300">
                        SHA-256
                      </span>
                    </div>

                    <span className="inline-flex items-center gap-1.5 rounded-full text-[10px] font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                      <span
                        className="h-1.5 w-1.5 rounded-full bg-emerald-600 dark:bg-emerald-500"
                        aria-hidden="true"
                      />
                      {t('result.verified')}
                    </span>

                  </div>

                  <p className="mt-3 break-all rounded-md bg-white/70 p-2 font-mono text-[11px] leading-relaxed text-slate-700 dark:bg-slate-900 dark:text-slate-300">
                    {details.currentHash}
                  </p>

                </div>
              </div>
            )}

            {/* Footer */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-b-lg border-t border-[#dedbd2] bg-[#fbfaf7] px-5 py-4 dark:border-slate-800 dark:bg-slate-950 sm:px-7">

              <div className="flex flex-wrap items-center gap-3">

                <InlineTrust icon={ShieldCheck} label="Ed25519" />

                <span
                  className="h-3 w-px bg-[#dedbd2] dark:bg-slate-700"
                  aria-hidden="true"
                />

                <InlineTrust icon={Hash} label="SHA-256" />

                <span
                  className="h-3 w-px bg-[#dedbd2] dark:bg-slate-700"
                  aria-hidden="true"
                />

                <InlineTrust icon={BadgeCheck} label="ISO 27001" />

              </div>

              <div className="flex items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                <Clock className="h-3.5 w-3.5 text-[#a47a35]" aria-hidden="true" />
                <span>{t('verify.lessThan200ms')}</span>
              </div>

            </div>
          </Card>
        )}

      </div>

      {/* ─── Signature technique ─── */}
      <div className="mt-8 flex w-full flex-wrap items-center justify-center gap-3 border-t border-[#dedbd2] pt-6 text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400 dark:border-slate-800 dark:text-slate-500">

        <span>SHA-256</span>

        <span className="h-3 w-px bg-[#dedbd2] dark:bg-slate-700" />

        <span>Ed25519</span>

        <span className="h-3 w-px bg-[#dedbd2] dark:bg-slate-700" />

        <span className="inline-flex items-center gap-2">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
          Vérification sécurisée
        </span>

      </div>
    </div>
  )
}

/* Garanties de confiance */
function InlineTrust({ icon: I, label }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-[10px] font-medium text-slate-500 dark:text-slate-400">
      <I
        className="h-3.5 w-3.5 shrink-0 text-[#a47a35]"
        strokeWidth={2.2}
        aria-hidden="true"
      />
      <span>{label}</span>
    </span>
  )
}
