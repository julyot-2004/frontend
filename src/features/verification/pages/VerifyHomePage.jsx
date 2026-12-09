import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  QrCode,
  Hash,
  ShieldCheck,
  Search,
  ArrowRight,
  Lock,
  Fingerprint,
  CheckCircle2,
  Zap,
  BadgeCheck,
  AlertCircle,
  FileCheck2,
  Building2,
  GraduationCap,
  XCircle,
  AlertTriangle,
  Clock,
  Users,
  Coins,
  X,
} from 'lucide-react'
import { Html5Qrcode } from 'html5-qrcode' // ⭐ Import ho an'ny scanner

import Button from '@/components/ui/Button.jsx'
import Input from '@/components/ui/Input.jsx'
import CookieConsent from '@/components/ui/CookieConsent.jsx'
import { useLanguage } from '@/i18n/LanguageContext.jsx'

const VERIFY_BACKGROUND = '/images/verification-background.webp'
const VERIFY = '/images/verification-hero-background.png'

export default function VerifyHomePage() {
  const navigate = useNavigate()
  const { t } = useLanguage()

  const [number, setNumber] = useState('')
  const [code, setCode] = useState('')
  const [error, setError] = useState('')
  
  // ⭐ State ho an'ny Scanner
  const [isScannerOpen, setIsScannerOpen] = useState(false)

  const hasInput = number.trim() || code.trim()

  const handleSubmit = (e) => {
    e.preventDefault()
    setError('')

    const attNumber = number.trim().toUpperCase()
    const verCode = code.trim().toUpperCase()
    const query = attNumber || verCode

    if (!query) {
      setError("Veuillez saisir un numéro d'attestation ou un code de vérification.")
      return
    }

    if (attNumber && attNumber.length < 4) {
      setError("Le numéro d'attestation semble incomplet.")
      return
    }

    if (verCode && verCode.length < 6) {
      setError('Le code de vérification semble incomplet.')
      return
    }

    navigate(`/verify/${encodeURIComponent(query)}`)
  }

  return (
    <div className="w-full min-w-0 overflow-x-clip bg-[#f7f8fa] text-[#24374b] dark:bg-slate-950 dark:text-white">

      {/* Ligne institutionnelle */}
      <div className="h-1 w-full bg-[#b58b45]" />

      {/* HERO */}
      <header className="relative left-1/2 w-screen -translate-x-1/2 overflow-hidden bg-[#19324e] text-white">

        <img
          src={VERIFY_BACKGROUND}
          alt=""
          aria-hidden="true"
          className="absolute inset-y-0 right-0 h-full w-full object-cover object-center sm:w-[70%] lg:w-[65%]"
        />

        <div className="absolute inset-0 bg-gradient-to-r from-[#19324e] via-[#19324e]/95 via-45% to-[#19324e]/30" />

        <div className="relative z-10 mx-auto w-full px-4 pb-12 pt-7 sm:px-6 lg:px-[2cm]">

          <nav
            aria-label="Fil d'Ariane"
            className="mb-8 flex flex-wrap items-center gap-2 text-[11px] text-slate-300 sm:text-xs"
          >
            <span>Accueil</span>
            <span className="text-[#d8b779]">/</span>
            <span>Formation</span>
            <span className="text-[#d8b779]">/</span>
            <span>Évaluation et diplômes</span>
            <span className="text-[#d8b779]">/</span>
            <span className="font-semibold text-[#e6c98e]">
              Vérifier une attestation
            </span>
          </nav>

          <div className="grid min-h-[190px] items-center gap-8 lg:grid-cols-[1fr_300px]">

            <div className="max-w-3xl">

              <div className="mb-4 flex items-center gap-3">
                <span className="h-[2px] w-8 bg-[#d8b779]" />

                <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#e4c78d]">
                  Évaluation et diplômes
                </span>
              </div>

              <h1 className="font-serif text-3xl font-bold leading-tight tracking-tight text-white sm:text-4xl lg:text-[48px]">
                {t('verify.title')}
              </h1>

              <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-200 sm:text-base">
                {t('verify.description')}
              </p>

            </div>

            <div className="hidden border-l-2 border-[#d8b779] py-2 pl-5 lg:block">

              <p className="font-serif text-xl font-semibold text-[#e6c98e]">
                La confiance numérique
              </p>

              <p className="mt-3 text-xs leading-6 text-slate-200">
                Un service public de vérification permettant de confirmer
                l'authenticité et la validité des attestations scolaires.
              </p>

              <div className="mt-4 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-wider text-emerald-300">
                <CheckCircle2 className="h-4 w-4" />
                Vérification sécurisée
              </div>

            </div>

          </div>

        </div>

        <div className="absolute bottom-0 left-0 h-[3px] w-28 bg-[#d8b779]" />

      </header>

      {/* CONTENU PRINCIPAL */}
      <main className="mx-auto w-full px-4 pb-12 pt-7 sm:px-6 lg:px-[2cm]">

        {/* PRÉSENTATION */}
        <section className="mb-9 grid items-center gap-7 lg:grid-cols-[1.05fr_0.95fr]">

          <div>

            <SectionLabel>
              <Building2 className="h-4 w-4" />
              Service de vérification officiel
            </SectionLabel>

            <h2 className="mt-3 max-w-xl font-serif text-2xl font-bold leading-tight text-[#19324e] dark:text-white sm:text-[30px]">
              Un contrôle fiable de vos attestations en quelques secondes
            </h2>

            <p className="mt-4 text-sm leading-7 text-slate-600 dark:text-slate-300">
              Les attestations scolaires délivrées par l'établissement
              disposent d'un identifiant unique et d'un mécanisme de
              vérification sécurisé.
            </p>

            <p className="mt-3 text-sm leading-7 text-slate-600 dark:text-slate-300">
              Les employeurs, administrations, universités et autres
              organismes peuvent vérifier gratuitement l'authenticité
              d'un document sans avoir besoin de créer un compte.
            </p>

            <div className="mt-5 flex flex-wrap gap-x-5 gap-y-3">
              <Feature icon={CheckCircle2} label="Vérification gratuite" />
              <Feature icon={ShieldCheck} label="Contrôle sécurisé" />
              <Feature icon={Zap} label="Résultat rapide" />
            </div>

          </div>

          {/* Carte institutionnelle */}
          <div className="relative min-h-[250px] overflow-hidden rounded-lg border border-[#294965] bg-[#19324e] text-white shadow-sm">

            <img
              src={VERIFY}
              alt=""
              aria-hidden="true"
              className="absolute inset-0 h-full w-full object-cover object-center opacity-30"
            />

            <div className="absolute inset-0 bg-gradient-to-r from-[#19324e] via-[#19324e]/90 to-[#19324e]/55" />

            <div className="relative z-10 flex min-h-[250px] flex-col justify-center p-7 sm:p-9">

              <div className="mb-5 flex items-center gap-3">

                <div className="flex h-12 w-12 items-center justify-center rounded-md border border-[#d8b779]/50 bg-[#d8b779]/10 text-[#e4c78d]">
                  <GraduationCap className="h-7 w-7" />
                </div>

                <span className="text-xs font-bold uppercase tracking-wider text-[#e4c78d]">
                  Portail officiel
                </span>

              </div>

              <h3 className="font-serif text-2xl font-bold">
                La confiance numérique
              </h3>

              <p className="mt-3 max-w-md text-sm leading-6 text-slate-200">
                Une solution numérique dédiée à la confiance,
                à la transparence et à la sécurité documentaire.
              </p>

              <div className="mt-5 h-[2px] w-14 bg-[#d8b779]" />

            </div>

            <ShieldCheck className="absolute bottom-5 right-5 h-24 w-24 text-white/10" />

          </div>

        </section>

        {/* STATISTIQUES */}
        <section className="mb-10 rounded-lg border border-[#dce4ed] bg-white/90 px-5 py-6 shadow-sm dark:border-slate-800 dark:bg-slate-900/70 sm:px-7">

          <div className="mb-6 text-center">

            <SectionLabel className="justify-center">
              Notre service
            </SectionLabel>

            <h2 className="mt-2 font-serif text-xl font-bold text-[#19324e] dark:text-white sm:text-2xl">
              La vérification en quelques chiffres
            </h2>

          </div>

          <div className="grid grid-cols-2 gap-5 sm:grid-cols-4">

            <StatItem icon={Zap} value="< 5 s" label="Temps de vérification" />
            <StatItem icon={Clock} value="24h/24" label="Disponibilité du service" />
            <StatItem icon={Users} value="100 %" label="Accès public" />
            <StatItem icon={Coins} value="0 Fmg" label="Coût de vérification" />

          </div>

        </section>

        {/* FORMULAIRE DE VÉRIFICATION */}
        <section
          aria-labelledby="verify-form-title"
          className="mb-11 w-full scroll-mt-8"
        >

          <div className="mb-5">

            <SectionLabel>
              Vérification en ligne
            </SectionLabel>

            <h2
              id="verify-form-title"
              className="mt-2 font-serif text-2xl font-bold text-[#19324e] dark:text-white sm:text-3xl"
            >
              Vérifier une attestation
            </h2>

            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600 dark:text-slate-400">
              Saisissez le numéro de votre attestation ou son code de
              vérification pour consulter immédiatement son statut.
            </p>

          </div>

          <div className="grid w-full grid-cols-1 items-stretch overflow-hidden rounded-lg border border-[#dce4ed] bg-white shadow-[0_8px_25px_-18px_rgba(15,23,42,0.3)] dark:border-slate-800 dark:bg-slate-900 lg:grid-cols-[minmax(0,1fr)_245px]">

            {/* FORMULAIRE */}
            <div className="min-w-0">

              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#dce4ed] bg-[#f1f6fb] px-4 py-4 dark:border-slate-800 dark:bg-slate-950/60 sm:px-6">

                <div className="flex items-center gap-3">

                  <div className="flex h-10 w-10 items-center justify-center rounded-md bg-[#19324e] text-[#e4c78d]">
                    <Fingerprint className="h-5 w-5" />
                  </div>

                  <div>
                    <h3 className="text-sm font-bold text-[#19324e] dark:text-white">
                      Identification du document
                    </h3>

                    <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                      Informations figurant sur votre attestation
                    </p>
                  </div>

                </div>

                <span className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-400">
                  <span className="h-2 w-2 rounded-full bg-emerald-500" />
                  {t('verify.online')}
                </span>

              </div>

              <form
                onSubmit={handleSubmit}
                className="space-y-5 p-4 sm:p-6"
                noValidate
              >

                <div className="grid grid-cols-1 items-end gap-4 lg:grid-cols-[minmax(0,1fr)_45px_minmax(0,1fr)]">

                  <div className="min-w-0">
                    <Input
                      id="attestation-number"
                      label={t('verify.inputNumber')}
                      placeholder="ATT-2025-000123"
                      icon={Hash}
                      value={number}
                      onChange={(e) => {
                        setNumber(e.target.value)
                        if (error) setError('')
                      }}
                      autoComplete="off"
                      autoFocus
                      aria-describedby="attestation-number-hint"
                    />

                    <p
                      id="attestation-number-hint"
                      className="mt-2 text-[11px] text-slate-500 dark:text-slate-400"
                    >
                      Format : <span className="font-mono font-semibold text-[#294965] dark:text-blue-300">ATT-AAAA-NNNNNN</span>
                    </p>
                  </div>

                  <div
                    className="flex items-center justify-center gap-3 lg:h-12 lg:gap-0"
                    aria-hidden="true"
                  >
                    <div className="h-px flex-1 bg-slate-200 dark:bg-slate-700 lg:hidden" />

                    <span className="text-[11px] font-bold text-[#b58b45]">
                      {t('verify.or')}
                    </span>

                    <div className="h-px flex-1 bg-slate-200 dark:bg-slate-700 lg:hidden" />
                  </div>

                  <div className="min-w-0">
                    <Input
                      id="verification-code"
                      label={t('verify.inputCode')}
                      placeholder="A1B2-C3D4-E5F6"
                      icon={ShieldCheck}
                      value={code}
                      onChange={(e) => {
                        setCode(e.target.value)
                        if (error) setError('')
                      }}
                      autoComplete="off"
                      aria-describedby="verification-code-hint"
                    />

                    <p
                      id="verification-code-hint"
                      className="mt-2 text-[11px] text-slate-500 dark:text-slate-400"
                    >
                      Format : <span className="font-mono font-semibold text-[#294965] dark:text-blue-300">XXXX-XXXX-XXXX</span>
                    </p>
                  </div>

                </div>

                {error && (
                  <div
                    role="alert"
                    className="flex items-start gap-3 rounded-md border border-red-200 bg-red-50 px-4 py-3 dark:border-red-900 dark:bg-red-950/30"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600 dark:text-red-400" />

                    <p className="text-xs leading-5 text-red-700 dark:text-red-300">
                      {error}
                    </p>
                  </div>
                )}

                <Button
                  type="submit"
                  disabled={!hasInput}
                  className="!h-11 !w-full !rounded-md !bg-[#19324e] !text-sm !font-bold !text-white shadow-sm transition-colors hover:!bg-[#294965] disabled:!opacity-50"
                  aria-label={t('verify.button')}
                >
                  <Search className="h-4 w-4" />
                  <span>{t('verify.button')}</span>
                  <ArrowRight className="h-4 w-4" />
                </Button>

                <div className="flex items-center justify-center gap-2 text-center text-[10px] text-slate-500 dark:text-slate-400">
                  <Lock className="h-3.5 w-3.5 shrink-0 text-[#294965] dark:text-blue-300" />
                  Vos informations sont utilisées uniquement pour la vérification.
                </div>

              </form>
            </div>

            {/* SCANNER QR */}
            <div className="flex flex-col items-center justify-center border-t border-[#dce4ed] bg-[#eff5fb] px-5 py-7 text-center dark:border-slate-800 dark:bg-slate-950/70 lg:border-l lg:border-t-0">

              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-lg border border-[#c8d8e8] bg-white text-[#19324e] shadow-sm dark:border-slate-700 dark:bg-slate-900 dark:text-[#d8b779]">
                <QrCode className="h-11 w-11" strokeWidth={1.5} />
              </div>

              <h3 className="font-serif text-lg font-bold text-[#19324e] dark:text-white">
                Scanner QR
              </h3>

              <p className="mt-2 text-xs leading-5 text-slate-600 dark:text-slate-400">
                Accédez directement à la page de vérification grâce au QR code
                imprimé sur votre attestation.
              </p>

              <button
                type="button"
                onClick={() => setIsScannerOpen(true)}
                className="mt-5 inline-flex h-10 w-full items-center justify-center gap-2 rounded-md border border-[#294965] bg-white px-4 text-xs font-bold text-[#19324e] transition-colors hover:bg-[#e3edf7] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#294965] dark:border-slate-700 dark:bg-slate-900 dark:text-blue-300 dark:hover:bg-slate-800"
              >
                {t('verify.scanQr')}
                <ArrowRight className="h-4 w-4" />
              </button>

              <p className="mt-4 text-[10px] leading-5 text-slate-500 dark:text-slate-500">
                {t('verify.scanQrDesc')}
              </p>

            </div>

          </div>
        </section>

        {/* PROCÉDURE + SÉCURITÉ */}
        <section className="mb-11 grid items-stretch gap-5 lg:grid-cols-[minmax(0,1fr)_280px]">

          <div className="min-w-0 rounded-lg border border-[#dce4ed] bg-white p-5 dark:border-slate-800 dark:bg-slate-900 sm:p-6">

            <SectionLabel>
              Procédure
            </SectionLabel>

            <h2 className="mt-2 font-serif text-xl font-bold text-[#19324e] dark:text-white sm:text-2xl">
              Comment vérifier une attestation ?
            </h2>

            <p className="mt-2 text-xs leading-6 text-slate-500 dark:text-slate-400">
              Le processus de vérification est simple et accessible à tous.
            </p>

            <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-3 sm:gap-3">

              <ProcessStep
                number="01"
                icon={QrCode}
                title="Identifier"
                description="Scanner le QR code ou saisir le numéro d'attestation ou le code de vérification."
              />

              <ProcessStep
                number="02"
                icon={ShieldCheck}
                title="Contrôler"
                description="Le système contrôle l'existence du document, son intégrité et sa signature numérique."
              />

              <ProcessStep
                number="03"
                icon={FileCheck2}
                title="Consulter"
                description="Le résultat indique le statut et les informations du document."
              />

            </div>
          </div>

          {/* Sécurité */}
          <div className="relative flex flex-col justify-between overflow-hidden rounded-lg border border-[#294965] bg-[#19324e] p-6 text-white sm:p-7">

            <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full border border-white/10" />

            <div className="relative z-10">

              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-md border border-[#d8b779]/40 bg-[#d8b779]/10 text-[#e4c78d]">
                <ShieldCheck className="h-7 w-7" />
              </div>

              <h3 className="font-serif text-xl font-bold leading-snug">
                La protection et l'intégrité des attestations au cœur du système.
              </h3>

              <p className="mt-3 text-xs leading-6 text-slate-300">
                Chaque document bénéficie de mécanismes cryptographiques
                permettant de contrôler son authenticité.
              </p>

            </div>

            <div className="relative z-10 mt-6 border-t border-white/15 pt-5">

              <div className="grid grid-cols-2 gap-4">

                <div>
                  <p className="font-serif text-lg font-bold text-[#e4c78d]">
                    SHA-256
                  </p>

                  <p className="mt-1 text-[10px] text-slate-300">
                    Empreinte numérique
                  </p>
                </div>

                <div>
                  <p className="font-serif text-lg font-bold text-[#e4c78d]">
                    Ed25519
                  </p>

                  <p className="mt-1 text-[10px] text-slate-300">
                    Signature sécurisée
                  </p>
                </div>

              </div>

            </div>

          </div>
        </section>

        {/* RÉSULTATS POSSIBLES */}
        <section className="mb-10">

          <SectionLabel>
            Interprétation des résultats
          </SectionLabel>

          <h2 className="mt-2 font-serif text-xl font-bold text-[#19324e] dark:text-white sm:text-2xl">
            Les résultats possibles
          </h2>

          <p className="mb-6 mt-2 max-w-2xl text-xs leading-6 text-slate-500 dark:text-slate-400">
            Après le contrôle, comparez toujours les informations affichées
            avec celles figurant sur le document original.
          </p>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">

            <ResultMeaning
              icon={CheckCircle2}
              tone="success"
              title="Authentique et valide"
              description="L'attestation a été émise par l'établissement indiqué et sa signature numérique est valide."
            />

            <ResultMeaning
              icon={XCircle}
              tone="danger"
              title="Révoquée"
              description="L'attestation a été annulée par l'établissement émetteur. Elle ne doit plus être considérée comme valide."
            />

            <ResultMeaning
              icon={AlertTriangle}
              tone="warning"
              title="Introuvable ou invalide"
              description="Aucune attestation correspondante n'a été trouvée, ou les contrôles de sécurité n'ont pas été validés."
            />

          </div>
        </section>

        {/* GARANTIES TECHNIQUES */}
        <section
          aria-label="Garanties de sécurité"
          className="flex flex-wrap items-center justify-center gap-x-7 gap-y-4 border-t border-[#dce4ed] py-6 text-[11px] text-slate-500 dark:border-slate-800 dark:text-slate-400"
        >

          <InlineTrust icon={Zap} label={t('verify.lessThan200ms')} />
          <InlineTrust icon={BadgeCheck} label={t('verify.ed25519')} />
          <InlineTrust icon={CheckCircle2} label={t('verify.available24h')} />
          <InlineTrust icon={ShieldCheck} label={t('verify.100Infalsifiable')} />

        </section>

        <div className="flex flex-wrap items-center justify-center gap-3 text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400 dark:text-slate-600">

          <span>SHA-256</span>
          <span className="h-3 w-px bg-slate-200 dark:bg-slate-700" />
          <span>Ed25519</span>
          <span className="h-3 w-px bg-slate-200 dark:bg-slate-700" />

          <span className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            {t('verify.online')}
          </span>

        </div>

      </main>

      <CookieConsent />

      {/* ⭐ MODAL SCANNER QR */}
      {isScannerOpen && (
        <QRScannerModal 
          onClose={() => setIsScannerOpen(false)} 
          onResult={(decodedText) => {
            setIsScannerOpen(false)
            // Raha ny QR dia manondro URL feno (ohatra: https://site.com/verify/ATT-2026-XXXX)
            // dia esorina ny farany (ny numero)
            let query = decodedText
            if (decodedText.includes('/verify/')) {
              query = decodedText.split('/verify/')[1]
            }
            navigate(`/verify/${encodeURIComponent(query)}`)
          }}
        />
      )}
    </div>
  )
}

/* COMPOSANTS SECONDAIRES */

function SectionLabel({ children, className = '' }) {
  return (
    <div className={`flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.16em] text-[#294965] dark:text-blue-300 ${className}`}>
      <span className="h-[2px] w-7 bg-[#b58b45]" />
      {children}
    </div>
  )
}

function Feature({ icon: Icon, label }) {
  return (
    <span className="inline-flex items-center gap-2 text-[11px] font-semibold text-slate-600 dark:text-slate-400">
      <Icon className="h-4 w-4 shrink-0 text-[#294965] dark:text-blue-300" />
      {label}
    </span>
  )
}

function StatItem({ icon: Icon, value, label }) {
  return (
    <div className="flex min-w-0 items-center gap-3 rounded-md border-l-2 border-[#294965] bg-[#f5f8fc] py-2 pl-3 dark:border-blue-400 dark:bg-slate-950/40 sm:pl-4">

      <Icon className="hidden h-7 w-7 shrink-0 text-[#294965] dark:text-blue-300 sm:block" strokeWidth={1.8} />

      <div className="min-w-0">
        <p className="font-serif text-xl font-bold text-[#19324e] dark:text-white sm:text-2xl">
          {value}
        </p>

        <p className="mt-1 text-[10px] leading-4 text-slate-500 dark:text-slate-400 sm:text-xs">
          {label}
        </p>
      </div>

    </div>
  )
}

function ProcessStep({ number, icon: Icon, title, description }) {
  return (
    <article className="flex gap-3 border-t border-[#dce4ed] pt-4 dark:border-slate-800 sm:block sm:border-t-0 sm:pt-0">

      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-blue-200 bg-[#eff5fb] font-bold text-[#19324e] dark:border-slate-700 dark:bg-slate-800 dark:text-blue-300">
        <span className="text-xs">{number}</span>
      </div>

      <div className="min-w-0 sm:mt-4">

        <div className="mb-1 flex items-center justify-between sm:mb-3">
          <h3 className="text-sm font-bold text-[#19324e] dark:text-white">
            {title}
          </h3>

          <Icon className="h-5 w-5 text-[#294965] dark:text-blue-300 sm:hidden" />
        </div>

        <p className="text-xs leading-5 text-slate-500 dark:text-slate-400">
          {description}
        </p>

      </div>
    </article>
  )
}

function ResultMeaning({ icon: Icon, tone, title, description }) {
  const tones = {
    success: {
      icon: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300',
      border: 'border-emerald-200 dark:border-emerald-900/70',
    },
    danger: {
      icon: 'bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-300',
      border: 'border-red-200 dark:border-red-900/70',
    },
    warning: {
      icon: 'bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300',
      border: 'border-amber-200 dark:border-amber-900/70',
    },
  }

  const style = tones[tone] || tones.success

  return (
    <article className={`flex gap-4 rounded-lg border bg-white p-4 transition-colors hover:border-[#9bb4ce] dark:bg-slate-900 ${style.border}`}>

      <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-md ${style.icon}`}>
        <Icon className="h-5 w-5" strokeWidth={2} />
      </div>

      <div>
        <h3 className="text-sm font-bold text-[#19324e] dark:text-white">
          {title}
        </h3>

        <p className="mt-2 text-xs leading-5 text-slate-500 dark:text-slate-400">
          {description}
        </p>
      </div>

    </article>
  )
}

function InlineTrust({ icon: Icon, label }) {
  return (
    <span className="inline-flex items-center gap-2">
      <Icon className="h-3.5 w-3.5 shrink-0 text-[#294965] dark:text-blue-300" strokeWidth={2.2} />
      <span>{label}</span>
    </span>
  )
}


/* ⭐ MODAL SCANNER QR (Misy fanamboarana CSS) */
function QRScannerModal({ onClose, onResult }) {
  useEffect(() => {
    const html5QrCode = new Html5Qrcode("qr-reader")
    let isMounted = true

    const startScanner = async () => {
      try {
        await html5QrCode.start(
          { facingMode: "environment" }, 
          {
            fps: 10,
            qrbox: { width: 250, height: 250 },
            aspectRatio: 1.0,
          },
          (decodedText) => {
            if (isMounted) {
              html5QrCode.stop().then(() => {
                html5QrCode.clear()
                onResult(decodedText)
              }).catch(err => console.error("Erreur arrêt scanner", err))
            }
          },
          (errorMessage) => {
            // Ignore
          }
        )
      } catch (err) {
        console.error("Erreur d'accès à la caméra:", err)
        alert("Impossible d'accéder à la caméra. Vérifiez les permissions.")
        onClose()
      }
    }

    startScanner()

    return () => {
      isMounted = false
      if (html5QrCode.isScanning) {
        html5QrCode.stop().then(() => html5QrCode.clear()).catch(console.error)
      }
    }
  }, [onResult, onClose])

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md overflow-hidden rounded-lg bg-white shadow-2xl dark:bg-slate-900">
        
        {/* Header Modal */}
        <div className="flex items-center justify-between border-b border-slate-200 p-4 dark:border-slate-800">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            Scanner le QR Code
          </h3>
          <button
            onClick={onClose}
            className="rounded-md p-1 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Camera View */}
        <div className="relative bg-black">
          {/* ⭐ NY CSS MANAFOANA NY CANVAS SY NY SHADED REGION */}
          <style>{`
            #qr-reader {
              position: relative;
              width: 100%;
              aspect-ratio: 1 / 1;
              overflow: hidden;
              background: #000;
            }
            #qr-reader video {
              position: absolute !important;
              top: 0;
              left: 0;
              width: 100% !important;
              height: 100% !important;
              object-fit: cover !important;
              z-index: 1;
            }
            #qr-reader canvas {
              display: none !important;
            }
            #qr-reader__scan_region {
              display: none !important;
            }
            #qr-reader__dashboard {
              display: none !important;
            }
          `}</style>
          <div id="qr-reader" className="w-full" />
        </div>

        {/* Footer Modal */}
        <div className="border-t border-slate-200 p-4 text-center dark:border-slate-800">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Positionnez le QR code à l'intérieur du cadre.
          </p>
        </div>
      </div>
    </div>
  )
}