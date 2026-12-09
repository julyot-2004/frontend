import { useState, useRef, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useNavigate, useLocation } from 'react-router-dom'
import toast from 'react-hot-toast'
import { useAuth } from '@/hooks/useAuth'
import ThemeToggle from '@/components/ui/ThemeToggle.jsx'
import {
  Mail, Lock, ShieldCheck, Hash, QrCode, ArrowRight,
  Award, GraduationCap, Fingerprint, CheckCircle2,
  Eye, EyeOff, Globe, AlertCircle,
} from 'lucide-react'

// ═══════════════════════════════════════════════════════════════
// VALIDATION
// ═══════════════════════════════════════════════════════════════

const schema = z.object({
  email: z.string().email('Email invalide'),
  password: z.string().min(6, 'Au moins 6 caractères'),
})

const LOGIN_BACKGROUND = '/images/verification-hero-background.png'


const TURNSTILE_SITE_KEY = import.meta.env.VITE_TURNSTILE_SITE_KEY || '0x4AAAAAAGfiwtCdFyIPlTaL'

export default function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  const turnstileRef = useRef(null)
  const widgetIdRef = useRef(null)
  const [turnstileToken, setTurnstileToken] = useState('')
  const [captchaError, setCaptchaError] = useState('')

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
  })

  // Cloudflare Turnstile — rendu explicite et nettoyage du widget
  useEffect(() => {
    let intervalId = null

    const renderWidget = () => {
      if (
        !window.turnstile ||
        !turnstileRef.current ||
        widgetIdRef.current !== null
      ) {
        return false
      }

      widgetIdRef.current = window.turnstile.render(turnstileRef.current, {
        sitekey: TURNSTILE_SITE_KEY,
        theme: 'light',
        size: window.matchMedia('(max-width: 360px)').matches
          ? 'compact'
          : 'flexible',
        callback: (token) => {
          setTurnstileToken(token)
          setCaptchaError('')
        },
        'expired-callback': () => {
          setTurnstileToken('')
        },
        'error-callback': () => {
          setTurnstileToken('')
          setCaptchaError('Erreur de vérification anti-robot. Veuillez réessayer.')
        },
      })

      return true
    }

    if (!renderWidget()) {
      intervalId = window.setInterval(() => {
        if (renderWidget() && intervalId !== null) {
          window.clearInterval(intervalId)
          intervalId = null
        }
      }, 100)
    }

    return () => {
      if (intervalId !== null) {
        window.clearInterval(intervalId)
      }

      if (widgetIdRef.current !== null && window.turnstile) {
        window.turnstile.remove(widgetIdRef.current)
        widgetIdRef.current = null
      }
    }
  }, [])

  const onSubmit = async (data) => {
    setCaptchaError('')

    // ⭐ VERIFY TURNSTILE (Double sécurité)
    if (!turnstileToken) {
      setCaptchaError('Veuillez compléter la vérification anti-robot.')
      return
    }

    setLoading(true)
    try {
      await login({ ...data, turnstileToken })
      toast.success('Connexion réussie')
      const from = location.state?.from?.pathname || '/admin'
      navigate(from, { replace: true })
    } catch (err) {
      toast.error(err.response?.data?.message || 'Identifiants invalides')
      
      // Reset Turnstile raha diso ny login (fiarovana)
      if (window.turnstile && widgetIdRef.current !== null) {
        window.turnstile.reset(widgetIdRef.current)
        setTurnstileToken('')
      }
    } finally {
      setLoading(false)
    }
  }

  // ⭐ Raha tsy mbola vita ny captcha, dia disabled ny bouton
  const isButtonDisabled = loading || !turnstileToken

  return (
    <div className="relative flex min-h-screen w-full flex-col overflow-x-hidden bg-[#fbfaf7] text-[#24374b] transition-colors duration-300 dark:bg-slate-950 dark:text-white lg:flex-row">

      <div className="absolute left-0 right-0 top-0 z-30 h-1 bg-[#b58b45]" />

      {/* PANNEAU GAUCHE */}
      <section
        className="relative isolate flex min-h-[300px] w-full flex-col justify-between overflow-hidden rounded-b-lg bg-[#19324e] px-4 pb-6 pt-8 text-white sm:min-h-[360px] sm:px-10 sm:pb-10 sm:pt-12 lg:min-h-screen lg:w-[58%] lg:rounded-none lg:px-12 lg:py-12 xl:px-16"
        style={{
          backgroundImage: `
            linear-gradient(135deg, rgba(25, 50, 78, 0.96) 0%, rgba(25, 50, 78, 0.88) 50%, rgba(25, 50, 78, 0.64) 100%),
            url("${LOGIN_BACKGROUND}")
          `,
          backgroundPosition: 'center',
          backgroundSize: 'cover',
          backgroundRepeat: 'no-repeat',
        }}
      >
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-b-lg bg-gradient-to-br from-[#142b45]/30 via-transparent to-[#10243a]/50 lg:rounded-none" />
        <div className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full border border-white/10" />
        <div className="pointer-events-none absolute -left-20 -top-20 h-72 w-72 rounded-full border border-white/10" />
        <div className="pointer-events-none absolute -bottom-48 -right-32 h-[480px] w-[480px] rounded-full border border-[#d8b779]/15" />

        <div className="relative z-10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-md border border-[#d8b779]/50 bg-[#d8b779]/10 text-[#e5ca91] shadow-lg backdrop-blur-sm">
              <GraduationCap className="h-7 w-7" strokeWidth={1.8} />
            </div>
            <div>
              <h2 className="text-lg font-bold tracking-tight text-white sm:text-xl">VerifEdu</h2>
              <p className="mt-0.5 text-[10px] font-medium uppercase tracking-[0.17em] text-[#d8b779]">
                Plateforme de confiance numérique
              </p>
            </div>
          </div>
          <span className="hidden items-center gap-2 rounded-md border border-white/20 px-3 py-2 text-[9px] font-bold uppercase tracking-wider text-[#e5ca91] sm:inline-flex">
            <ShieldCheck className="h-3.5 w-3.5" />
            Sécurisé
          </span>
        </div>

        <div className="relative z-10 my-7 max-w-2xl sm:my-10 lg:my-0">
          <div className="mb-4 flex items-center gap-3 sm:mb-5">
            <span className="h-[2px] w-9 rounded-full bg-[#d8b779]" />
            <span className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#e5ca91]">
              Administration scolaire
            </span>
          </div>

          <h1 className="font-serif text-3xl font-bold leading-[1.12] tracking-tight text-white sm:text-5xl xl:text-[58px]">
            Attestations
            <span className="mt-2 block text-[#e5ca91]">sécurisées</span>
            <span className="mt-2 block text-white">par cryptographie</span>
          </h1>

          <div className="my-5 h-[2px] w-16 rounded-full bg-[#b58b45] sm:my-6" />

          <p className="max-w-lg text-xs leading-6 text-slate-200 sm:text-base sm:leading-7">
            Gérez, générez, signez et vérifiez des attestations scolaires
            avec une infrastructure de confiance numérique reposant sur
            les technologies cryptographiques SHA-256 et Ed25519.
          </p>

          <div className="mt-5 grid grid-cols-1 gap-2 sm:mt-7 sm:grid-cols-3 lg:max-w-xl">
            <div className="flex items-center gap-2 text-[11px] text-slate-200">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-[#d8b779]" />
              Gestion sécurisée
            </div>
            <div className="flex items-center gap-2 text-[11px] text-slate-200">
              <ShieldCheck className="h-4 w-4 shrink-0 text-[#d8b779]" />
              Signature numérique
            </div>
            <div className="flex items-center gap-2 text-[11px] text-slate-200">
              <Fingerprint className="h-4 w-4 shrink-0 text-[#d8b779]" />
              Intégrité vérifiée
            </div>
          </div>
        </div>

        <div className="relative z-10 grid grid-cols-3 gap-2 sm:gap-3">
          <TechCard icon={ShieldCheck} name="Ed25519" description="Algorithme de signature" />
          <TechCard icon={Hash} name="SHA-256" description="Empreinte cryptographique" />
          <TechCard icon={QrCode} name="QR Code" description="Vérification des documents" />
        </div>

        <div className="relative z-10 mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-white/15 pt-4 sm:mt-7 sm:gap-3 sm:pt-5">
          <p className="text-[10px] text-slate-400">© {new Date().getFullYear()} VerifEdu · Madagascar</p>
          <div className="flex items-center gap-2 text-[10px] text-slate-300">
            <Globe className="h-3.5 w-3.5 text-[#d8b779]" />
            Confiance et transparence
          </div>
        </div>
      </section>

      {/* PANNEAU DROIT — FORMULAIRE */}
      <section className="relative flex min-h-[600px] w-full flex-1 items-center justify-center rounded-t-lg bg-[#fbfaf7] px-4 py-20 dark:bg-slate-950 sm:px-10 sm:py-16 lg:min-h-screen lg:w-[42%] lg:flex-none lg:rounded-l-lg lg:rounded-tr-none lg:px-10 xl:px-14">
        <div aria-hidden="true" className="pointer-events-none absolute right-0 top-0 h-80 w-80 rounded-full bg-[#b58b45]/[0.04] blur-3xl" />

        <div className="absolute right-4 top-5 z-20 sm:right-8 sm:top-8">
          <div className="flex h-10 items-center justify-center rounded-md border border-[#dedbd2] bg-white p-1 shadow-sm dark:border-slate-700 dark:bg-slate-900">
            <ThemeToggle compact />
          </div>
        </div>

        <div className="relative z-10 w-full min-w-0 max-w-[420px]">
          {/* Identité mobile */}
          <div className="mb-7 flex items-center gap-3 lg:hidden">
            <div className="flex h-11 w-11 items-center justify-center rounded-md border border-[#d8b779]/50 bg-[#19324e] text-[#e5ca91]">
              <GraduationCap className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#19324e] dark:text-white">VerifEdu</h2>
              <p className="text-[10px] font-medium uppercase tracking-wider text-[#a47a35]">Confiance numérique</p>
            </div>
          </div>

          {/* En-tête connexion */}
          <div className="mb-6 sm:mb-8">
            <div className="mb-5 flex items-center gap-3">
              <span className="h-[2px] w-8 rounded-full bg-[#b58b45]" />
              <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#a47a35]">
                Espace administration
              </span>
            </div>
            <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-md border border-[#d8b779]/50 bg-[#19324e] text-[#e5ca91] shadow-sm">
              <Award className="h-7 w-7" strokeWidth={1.6} />
            </div>
            <h2 className="font-serif text-2xl font-bold tracking-tight text-[#19324e] dark:text-white sm:text-3xl">
              Connexion administrateur
            </h2>
            <p className="mt-3 text-sm leading-6 text-slate-500 dark:text-slate-400">
              Accédez à votre espace de gestion des attestations scolaires.
            </p>
          </div>

          {/* Informations de sécurité */}
          <div className="mb-5 flex items-start gap-3 rounded-md border border-[#e8dfcd] bg-[#f8f4eb] p-3 dark:border-slate-800 dark:bg-slate-900 sm:mb-7 sm:p-3.5">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#a47a35] dark:text-[#d8b779]" />
            <div>
              <p className="text-xs font-bold text-[#19324e] dark:text-white">Accès sécurisé</p>
              <p className="mt-1 text-[11px] leading-5 text-slate-500 dark:text-slate-400">
                Cet espace est réservé au personnel administratif autorisé.
              </p>
            </div>
          </div>

          {/* FORMULAIRE */}
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 sm:space-y-5">
            {/* Email */}
            <div>
              <label htmlFor="admin-email" className="mb-2 block text-[11px] font-bold uppercase tracking-[0.12em] text-[#24374b] dark:text-slate-300">
                Adresse e-mail
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#a47a35] dark:text-[#d8b779]" />
                <input
                  id="admin-email"
                  type="email"
                  autoComplete="email"
                  {...register('email')}
                  aria-invalid={!!errors.email}
                  className={`
                    block h-12 w-full rounded-md border bg-white py-3 pl-11 pr-4 text-base font-medium sm:text-sm
                    text-[#24374b] placeholder:text-slate-400 transition-all duration-200
                    focus:outline-none focus:ring-2 dark:bg-slate-900 dark:text-white dark:placeholder:text-slate-500
                    ${errors.email ? 'border-red-400 focus:border-red-500 focus:ring-red-500/15 dark:border-red-500' : 'border-[#dedbd2] hover:border-[#c8ae80] focus:border-[#b58b45] focus:ring-[#b58b45]/15 dark:border-slate-700 dark:focus:border-[#b58b45]'}
                  `}
                  placeholder="admin@universite.fr"
                />
              </div>
              {errors.email && (
                <p className="mt-2 flex items-center gap-2 text-[11px] font-medium text-red-600 dark:text-red-400">
                  <span className="h-1.5 w-1.5 rounded-full bg-red-500" />
                  {errors.email.message}
                </p>
              )}
            </div>

         
            <div>
              <label htmlFor="admin-password" className="mb-2 block text-[11px] font-bold uppercase tracking-[0.12em] text-[#24374b] dark:text-slate-300">
                Mot de passe
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#a47a35] dark:text-[#d8b779]" />
                <input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  {...register('password')}
                  aria-invalid={!!errors.password}
                  className={`
                    block h-12 w-full rounded-md border bg-white py-3 pl-11 pr-12 text-base font-medium sm:text-sm
                    text-[#24374b] placeholder:text-slate-400 transition-all duration-200
                    focus:outline-none focus:ring-2 dark:bg-slate-900 dark:text-white dark:placeholder:text-slate-500
                    ${errors.password ? 'border-red-400 focus:border-red-500 focus:ring-red-500/15 dark:border-red-500' : 'border-[#dedbd2] hover:border-[#c8ae80] focus:border-[#b58b45] focus:ring-[#b58b45]/15 dark:border-slate-700 dark:focus:border-[#b58b45]'}
                  `}
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  aria-label={showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
                  aria-pressed={showPassword}
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-2.5 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-md text-slate-400 transition-colors hover:text-[#b58b45] focus:outline-none dark:text-slate-500 dark:hover:text-[#d8b779] sm:right-3.5"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {errors.password && (
                <p className="mt-2 flex items-center gap-2 text-[11px] font-medium text-red-600 dark:text-red-400">
                  <span className="h-1.5 w-1.5 rounded-full bg-red-500" />
                  {errors.password.message}
                </p>
              )}
            </div>

         
            <div>
              <div className="mb-2 flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#24374b] dark:text-slate-300">
               
                </span>
              </div>
              <div
                ref={turnstileRef}
                className="mx-auto flex w-full min-w-0 max-w-[340px] justify-center overflow-hidden"
              />
              
              {captchaError && (
                <p className="mt-2 flex items-center gap-2 text-[11px] font-medium text-red-600 dark:text-red-400">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                  {captchaError}
                </p>
              )}
            </div>

        
            <button
              type="submit"
              disabled={isButtonDisabled}
              className={`
                group mt-3 flex h-12 w-full items-center justify-center gap-3
                rounded-md border border-[#19324e] bg-[#19324e]
                text-sm font-bold text-white shadow-sm transition-all duration-200
                hover:border-[#294965] hover:bg-[#294965]
                focus:outline-none focus-visible:ring-2 focus-visible:ring-[#b58b45] focus-visible:ring-offset-2
                ${loading ? 'disabled:cursor-wait' : 'disabled:cursor-not-allowed'}
                disabled:opacity-50 
                dark:border-[#b58b45]/40 dark:bg-[#19324e] dark:hover:bg-[#294965]
              `}
            >
              <span>{loading ? 'Authentification…' : 'Se connecter'}</span>
              {!loading && <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />}
              {loading && (
                <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
                  <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" className="opacity-25" />
                  <path fill="currentColor" className="opacity-75" d="M4 12a8 8 0 018-8V0C5.4 0 0 5.4 0 12h4z" />
                </svg>
              )}
            </button>
          </form>

          {/* Footer formulaire */}
          <div className="mt-7 rounded-md border-t border-[#dedbd2] pt-5 dark:border-slate-800 sm:mt-9 sm:pt-6">
            <div className="flex items-center justify-center gap-2 text-[10px] font-semibold uppercase tracking-[0.13em] text-slate-500 dark:text-slate-400">
              <Lock className="h-3.5 w-3.5 text-[#a47a35]" />
              Authentification sécurisée
            </div>
            <p className="mt-4 text-center text-[11px] leading-6 text-slate-400 dark:text-slate-500">
              Plateforme de génération et de vérification des attestations scolaires.
            </p>
            <div className="mt-5 flex items-center justify-center gap-3 text-[9px] font-bold uppercase tracking-[0.17em] text-slate-400 dark:text-slate-600">
              <span>SHA-256</span>
              <span className="h-3 w-px bg-[#dedbd2] dark:bg-slate-700" />
              <span>Ed25519</span>
            </div>
          </div>

        </div>
      </section>
    </div>
  )
}

function TechCard({ icon: Icon, name, description }) {
  return (
    <div className="group min-w-0 rounded-md border border-white/15 bg-[#10263e]/75 p-2.5 backdrop-blur-md sm:p-4 transition-all duration-200 hover:border-[#d8b779]/60 hover:bg-[#10263e]/95">
      <Icon className="mb-2 h-4 w-4 text-[#d8b779] sm:mb-3 sm:h-5 sm:w-5 transition-transform duration-200 group-hover:scale-110" strokeWidth={1.9} />
      <p className="font-mono text-xs font-bold text-[#e5ca91] sm:text-sm">{name}</p>
      <p className="mt-1 break-words text-[9px] leading-4 text-slate-400 sm:text-[10px] sm:leading-5">{description}</p>
    </div>
  )
}