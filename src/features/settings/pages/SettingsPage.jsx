// src/features/settings/pages/SettingsPage.jsx

import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useMutation, useQueryClient } from '@tanstack/react-query'

import {
  Settings,
  User,
  Lock,
  Bell,
  Shield,
  Palette,
  Save,
  Mail,
  Phone,
  CheckCircle2,
  AlertCircle,
  Key,
  Eye,
  EyeOff,
  Fingerprint,
  ShieldCheck,
  Clock,
  Database,
  Globe,
  Sun,
  Moon,
  Monitor,
  Volume2,
  VolumeX,
  Building2,
  ChevronRight,
  RefreshCw,
  UserRound,
  Info,
  FileText,
  Smartphone,
  Power,
} from 'lucide-react'

import toast from 'react-hot-toast'

import Card from '@/components/ui/Card.jsx'
import Button from '@/components/ui/Button.jsx'
import Input from '@/components/ui/Input.jsx'

import { useAuth } from '@/hooks/useAuth'
import { useTheme } from '@/context/ThemeContext.jsx'
import { useSound } from '@/hooks/useSound'

import { authApi } from '@/services/auth.api'
import { userApi } from '@/services/user.api'

// ═══════════════════════════════════════════════════════════════
// CONFIGURATION
// ═══════════════════════════════════════════════════════════════

const SETTINGS_BACKGROUND = '/images/verification-hero-background.png'

const TABS = [
  {
    id: 'profile',
    label: 'Profil',
    description: 'Informations personnelles',
    icon: User,
  },
  {
    id: 'password',
    label: 'Mot de passe',
    description: 'Sécurité du compte',
    icon: Lock,
  },
  {
    id: 'permissions',
    label: 'Permissions',
    description: 'Rôles et autorisations',
    icon: ShieldCheck,
  },
  {
    id: 'preferences',
    label: 'Préférences',
    description: 'Apparence et son',
    icon: Palette,
  },
  {
    id: 'system',
    label: 'Système',
    description: 'Informations techniques',
    icon: Settings,
  },
]

// ═══════════════════════════════════════════════════════════════
// SCHEMAS DE VALIDATION
// ═══════════════════════════════════════════════════════════════

const profileSchema = z.object({
  firstName: z.string().min(2, 'Au moins 2 caractères'),
  lastName: z.string().min(2, 'Au moins 2 caractères'),
  email: z.string().email('Email invalide'),
  phone: z.string().optional().or(z.literal('')),
})

const passwordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Requis'),

    newPassword: z
      .string()
      .min(8, 'Au moins 8 caractères')
      .regex(/[A-Z]/, 'Au moins 1 majuscule')
      .regex(/[a-z]/, 'Au moins 1 minuscule')
      .regex(/[0-9]/, 'Au moins 1 chiffre'),

    confirmPassword: z.string().min(1, 'Requis'),
  })
  .refine(
    (data) => data.newPassword === data.confirmPassword,
    {
      message: 'Les mots de passe ne correspondent pas',
      path: ['confirmPassword'],
    }
  )

// ═══════════════════════════════════════════════════════════════
// COMPOSANT : SECTION HEADER
// ═══════════════════════════════════════════════════════════════

function SectionHeader({
  icon: Icon,
  title,
  description,
  tone = 'blue',
}) {
  const tones = {
    blue: `
      border-[#b58b45]/30
      bg-[#f0ece2] text-[#a47a35]
      dark:border-[#b58b45]/30
      dark:bg-slate-800 dark:text-[#d8b779]
    `,

    emerald: `
      border-emerald-200
      bg-emerald-50 text-emerald-700
      dark:border-emerald-900
      dark:bg-emerald-950/40 dark:text-emerald-300
    `,

    amber: `
      border-amber-200
      bg-amber-50 text-amber-700
      dark:border-amber-900
      dark:bg-amber-950/40 dark:text-amber-300
    `,

    rose: `
      border-rose-200
      bg-rose-50 text-rose-700
      dark:border-rose-900
      dark:bg-rose-950/40 dark:text-rose-300
    `,

    violet: `
      border-[#b58b45]/30
      bg-[#f0ece2] text-[#a47a35]
      dark:border-[#b58b45]/30
      dark:bg-slate-800 dark:text-[#d8b779]
    `,
  }

  return (
    <div className="mb-5 flex items-start gap-3">

      <div className={`
        flex h-10 w-10 shrink-0
        items-center justify-center
        rounded-md border
        ${tones[tone] || tones.blue}
      `}>
        <Icon
          className="h-5 w-5"
          strokeWidth={2.2}
        />
      </div>

      <div className="min-w-0 flex-1">

        <h2 className="
          text-sm font-bold leading-tight
          text-[#24374b] dark:text-white
        ">
          {title}
        </h2>

        {description && (
          <p className="
            mt-1 text-[11px] leading-relaxed
            text-slate-500 dark:text-slate-400
          ">
            {description}
          </p>
        )}

      </div>

    </div>
  )
}

// ═══════════════════════════════════════════════════════════════
// COMPOSANT : BADGE D'INFORMATION
// ═══════════════════════════════════════════════════════════════

function InfoBadge({ children, tone = 'gold' }) {
  const tones = {
    gold: `
      border-[#b58b45]/40
      bg-[#f8f3e8] text-[#8b7652]
      dark:border-[#b58b45]/30
      dark:bg-slate-800 dark:text-[#d8b779]
    `,

    green: `
      border-emerald-200
      bg-emerald-50 text-emerald-700
      dark:border-emerald-900
      dark:bg-emerald-950/40 dark:text-emerald-300
    `,

    blue: `
      border-[#b58b45]/30
      bg-[#19324e] text-[#e5ca91]
      dark:border-[#b58b45]/30
      dark:bg-[#294965] dark:text-[#e5ca91]
    `,
  }

  return (
    <span className={`
      inline-flex items-center
      rounded-md border px-2.5 py-1
      text-[10px] font-bold uppercase tracking-wider
      ${tones[tone] || tones.gold}
    `}>
      {children}
    </span>
  )
}

// ═══════════════════════════════════════════════════════════════
// COMPOSANT : ITEM DE PERMISSION
// ═══════════════════════════════════════════════════════════════

function PermissionItem({ permission }) {
  return (
    <div className="
      flex min-w-0 items-center gap-3
      rounded-md
      border border-[#dedbd2] bg-white
      px-3 py-3 transition-colors
      hover:border-[#b58b45]
      dark:border-slate-800 dark:bg-slate-900
      dark:hover:border-[#b58b45]/50
    ">

      <div className="
        flex h-8 w-8 shrink-0
        items-center justify-center
        rounded-md
        border border-[#b58b45]/30
        bg-[#f0ece2] text-[#a47a35]
        dark:border-[#b58b45]/30
        dark:bg-slate-800 dark:text-[#d8b779]
      ">
        <CheckCircle2
          className="h-4 w-4"
          strokeWidth={2.4}
        />
      </div>

      <div className="min-w-0 flex-1">

        <p className="
          truncate font-mono text-[11px]
          font-semibold text-[#24374b]
          dark:text-slate-200
        ">
          {permission.name}
        </p>

        {permission.label && (
          <p className="
            mt-1 truncate text-[10px]
            text-slate-400 dark:text-slate-500
          ">
            {permission.label}
          </p>
        )}

      </div>

    </div>
  )
}

// ═══════════════════════════════════════════════════════════════
// TAB 1 — PROFIL
// ═══════════════════════════════════════════════════════════════

function ProfileTab() {
  const { user } = useAuth()
  const queryClient = useQueryClient()
  const { play } = useSound()

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm({
    resolver: zodResolver(profileSchema),

    defaultValues: {
      firstName: user?.firstName || '',
      lastName: user?.lastName || '',
      email: user?.email || '',
      phone: user?.phone || '',
    },
  })

  useEffect(() => {
    if (user) {
      reset({
        firstName: user.firstName || '',
        lastName: user.lastName || '',
        email: user.email || '',
        phone: user.phone || '',
      })
    }
  }, [user, reset])

  const mutation = useMutation({
    mutationFn: (data) => userApi.update(user.id, data),

    onSuccess: () => {
      play('success')

      toast.success('Profil mis à jour')

      queryClient.invalidateQueries({
        queryKey: ['me'],
      })
    },

    onError: (err) => {
      play('error')

      toast.error(
        err.response?.data?.message || 'Erreur'
      )
    },
  })

  const onSubmit = (data) => mutation.mutate(data)

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="space-y-6"
    >

      {/* En-tête */}
      <SectionHeader
        icon={User}
        title="Informations personnelles"
        description="Consultez et modifiez les informations de votre profil administrateur."
      />

      {/* Carte identité */}
      <div className="
        rounded-md
        border border-[#dedbd2]
        bg-[#fbfaf7] p-4
        dark:border-slate-800 dark:bg-slate-950/50
        sm:p-5
      ">

        <div className="
          flex flex-col gap-4
          sm:flex-row sm:items-center
        ">

          {/* Avatar */}
          <div className="
            flex h-16 w-16 shrink-0
            items-center justify-center
            rounded-md
            border border-[#b58b45]/50
            bg-[#19324e] text-xl font-bold
            uppercase text-[#e5ca91]
            dark:bg-[#294965]
          ">
            {user?.firstName?.[0]}
            {user?.lastName?.[0]}
          </div>

          {/* Identité */}
          <div className="min-w-0 flex-1">

            <p className="
              text-base font-bold
              text-[#24374b] dark:text-white
            ">
              {user?.firstName} {user?.lastName}
            </p>

            <p className="
              mt-1 truncate text-xs
              text-slate-500 dark:text-slate-400
            ">
              {user?.email}
            </p>

            <div className="mt-3 flex flex-wrap items-center gap-2">

              <InfoBadge tone="blue">
                {user?.roles?.[0]?.name || 'ADMIN'}
              </InfoBadge>

              <InfoBadge tone="green">
                <CheckCircle2 className="mr-1 h-3 w-3" />
                Actif
              </InfoBadge>

            </div>

          </div>

          {/* Statut */}
          <div className="
            hidden items-center gap-2
            border-l border-[#dedbd2]
            pl-5 text-[10px] font-semibold
            uppercase tracking-wider text-slate-400
            dark:border-slate-700 dark:text-slate-500
            md:flex
          ">
            <ShieldCheck className="h-4 w-4 text-[#a47a35]" />
            Compte administrateur
          </div>

        </div>

      </div>

      {/* Champs */}
      <div>

        <div className="
          mb-4 flex items-center gap-2
          border-b border-[#eeeae1] pb-3
          dark:border-slate-800
        ">

          <UserRound className="h-4 w-4 text-[#a47a35]" />

          <h3 className="
            text-xs font-bold uppercase
            tracking-wider text-[#24374b]
            dark:text-slate-200
          ">
            Coordonnées du compte
          </h3>

        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">

          <Input
            label="Nom *"
            placeholder="RAKOTO"
            icon={User}
            error={errors.lastName?.message}
            autoComplete="family-name"
            {...register('lastName')}
          />

          <Input
            label="Prénom *"
            placeholder="Jean"
            icon={User}
            error={errors.firstName?.message}
            autoComplete="given-name"
            {...register('firstName')}
          />

          <Input
            label="Email *"
            type="email"
            placeholder="admin@exemple.mg"
            icon={Mail}
            error={errors.email?.message}
            autoComplete="email"
            {...register('email')}
          />

          <Input
            label="Téléphone"
            type="tel"
            placeholder="+261 34 11 111 11"
            icon={Phone}
            error={errors.phone?.message}
            autoComplete="tel"
            {...register('phone')}
          />

        </div>

      </div>

      {/* Footer */}
      <div className="
        flex flex-col gap-3
        border-t border-[#dedbd2] pt-4
        dark:border-slate-800
        sm:flex-row sm:items-center
        sm:justify-between
      ">

        <p className="text-[11px]">

          {isDirty ? (

            <span className="
              inline-flex items-center gap-2
              font-semibold text-amber-600
              dark:text-amber-400
            ">
              <AlertCircle className="h-3.5 w-3.5" />
              Modifications non enregistrées
            </span>

          ) : (

            <span className="
              inline-flex items-center gap-2
              text-slate-500 dark:text-slate-400
            ">
              <CheckCircle2 className="h-3.5 w-3.5 text-[#a47a35]" />
              Aucune modification
            </span>

          )}

        </p>

        <Button
          type="submit"
          loading={mutation.isPending}
          disabled={!isDirty}
          className="
            !rounded-md !border-[#d8b779]
            !bg-[#d8b779] !text-[#19324e]
            hover:!bg-[#e5ca91]
          "
        >
          <Save className="h-4 w-4" />
          Enregistrer les modifications
        </Button>

      </div>

    </form>
  )
}

// ═══════════════════════════════════════════════════════════════
// TAB 2 — MOT DE PASSE
// ═══════════════════════════════════════════════════════════════

function PasswordTab() {
  const { play } = useSound()

  const [showCurrent, setShowCurrent] = useState(false)
  const [showNew, setShowNew] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(passwordSchema),

    defaultValues: {
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    },
  })

  const newPassword = watch('newPassword') || ''

  // Critères de robustesse
  const checks = {
    length: newPassword.length >= 8,
    upper: /[A-Z]/.test(newPassword),
    lower: /[a-z]/.test(newPassword),
    number: /[0-9]/.test(newPassword),
  }

  const mutation = useMutation({
    mutationFn: (data) =>
      authApi.changePassword(
        data.currentPassword,
        data.newPassword
      ),

    onSuccess: () => {
      play('success')

      toast.success('Mot de passe modifié')

      reset()
    },

    onError: (err) => {
      play('error')

      toast.error(
        err.response?.data?.message || 'Erreur'
      )
    },
  })

  const onSubmit = (data) => mutation.mutate(data)

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="space-y-6"
    >

      <SectionHeader
        icon={Lock}
        title="Changer le mot de passe"
        description="Renforcez la sécurité de votre compte administrateur."
        tone="amber"
      />

      {/* Information */}
      <div className="
        flex items-start gap-3
        rounded-md
        border border-[#b58b45]/30
        bg-[#fbfaf7] p-3
        dark:border-slate-700 dark:bg-slate-950/50
      ">

        <ShieldCheck className="
          mt-0.5 h-4 w-4 shrink-0
          text-[#a47a35] dark:text-[#d8b779]
        " />

        <p className="
          text-[11px] leading-relaxed
          text-slate-600 dark:text-slate-400
        ">
          Utilisez un mot de passe robuste comprenant des majuscules,
          des minuscules et des chiffres pour protéger votre accès administrateur.
        </p>

      </div>

      <div className="max-w-md space-y-4">

        {/* Mot de passe actuel */}
        <div className="relative">

          <Input
            label="Mot de passe actuel *"
            type={showCurrent ? 'text' : 'password'}
            placeholder="••••••••"
            icon={Lock}
            error={errors.currentPassword?.message}
            autoComplete="current-password"
            {...register('currentPassword')}
          />

          <button
            type="button"
            onClick={() => setShowCurrent((v) => !v)}
            className="
              absolute right-3 top-[34px]
              rounded-md
              text-slate-400 transition-colors
              hover:text-[#a47a35]
              dark:hover:text-[#d8b779]
            "
            tabIndex={-1}
            aria-label={
              showCurrent
                ? 'Masquer le mot de passe'
                : 'Afficher le mot de passe'
            }
          >
            {showCurrent ? (
              <EyeOff className="h-4 w-4" />
            ) : (
              <Eye className="h-4 w-4" />
            )}
          </button>

        </div>

        {/* Nouveau mot de passe */}
        <div className="relative">

          <Input
            label="Nouveau mot de passe *"
            type={showNew ? 'text' : 'password'}
            placeholder="••••••••"
            icon={Key}
            error={errors.newPassword?.message}
            autoComplete="new-password"
            {...register('newPassword')}
          />

          <button
            type="button"
            onClick={() => setShowNew((v) => !v)}
            className="
              absolute right-3 top-[34px]
              rounded-md
              text-slate-400 transition-colors
              hover:text-[#a47a35]
              dark:hover:text-[#d8b779]
            "
            tabIndex={-1}
            aria-label={
              showNew
                ? 'Masquer le nouveau mot de passe'
                : 'Afficher le nouveau mot de passe'
            }
          >
            {showNew ? (
              <EyeOff className="h-4 w-4" />
            ) : (
              <Eye className="h-4 w-4" />
            )}
          </button>

        </div>

        {/* Règles de sécurité */}
        <div className="
          rounded-md
          border border-[#dedbd2]
          bg-[#fbfaf7] p-4
          dark:border-slate-800 dark:bg-slate-950/50
        ">

          <div className="
            mb-3 flex items-center gap-2
            border-b border-[#e5dfd2] pb-3
            dark:border-slate-800
          ">

            <ShieldCheck className="h-4 w-4 text-[#a47a35]" />

            <p className="
              text-[10px] font-bold
              uppercase tracking-widest
              text-[#8b7652] dark:text-slate-400
            ">
              Règles de sécurité
            </p>

          </div>

          <ul className="space-y-2">

            <PasswordRule
              label="Au moins 8 caractères"
              ok={checks.length}
            />

            <PasswordRule
              label="Au moins 1 majuscule"
              ok={checks.upper}
            />

            <PasswordRule
              label="Au moins 1 minuscule"
              ok={checks.lower}
            />

            <PasswordRule
              label="Au moins 1 chiffre"
              ok={checks.number}
            />

          </ul>

        </div>

        {/* Confirmation */}
        <div className="relative">

          <Input
            label="Confirmer le mot de passe *"
            type={showConfirm ? 'text' : 'password'}
            placeholder="••••••••"
            icon={Key}
            error={errors.confirmPassword?.message}
            autoComplete="new-password"
            {...register('confirmPassword')}
          />

          <button
            type="button"
            onClick={() => setShowConfirm((v) => !v)}
            className="
              absolute right-3 top-[34px]
              rounded-md
              text-slate-400 transition-colors
              hover:text-[#a47a35]
              dark:hover:text-[#d8b779]
            "
            tabIndex={-1}
            aria-label={
              showConfirm
                ? 'Masquer la confirmation'
                : 'Afficher la confirmation'
            }
          >
            {showConfirm ? (
              <EyeOff className="h-4 w-4" />
            ) : (
              <Eye className="h-4 w-4" />
            )}
          </button>

        </div>

      </div>

      {/* Footer */}
      <div className="
        flex justify-end
        border-t border-[#dedbd2] pt-4
        dark:border-slate-800
      ">

        <Button
          type="submit"
          loading={mutation.isPending}
          className="
            !rounded-md !border-[#d8b779]
            !bg-[#d8b779] !text-[#19324e]
            hover:!bg-[#e5ca91]
          "
        >
          <Lock className="h-4 w-4" />
          Modifier le mot de passe
        </Button>

      </div>

    </form>
  )
}

// ═══════════════════════════════════════════════════════════════
// COMPOSANT : RÈGLE DU MOT DE PASSE
// ═══════════════════════════════════════════════════════════════

function PasswordRule({ label, ok }) {
  return (
    <li className="flex items-center gap-2.5">

      <span className={`
        flex h-5 w-5 shrink-0
        items-center justify-center
        rounded-md border
        ${
          ok
            ? `
              border-emerald-200 bg-emerald-50
              text-emerald-600
              dark:border-emerald-900
              dark:bg-emerald-950/40 dark:text-emerald-400
            `
            : `
              border-[#dedbd2] bg-white
              text-slate-400
              dark:border-slate-700
              dark:bg-slate-900 dark:text-slate-500
            `
        }
      `}>

        {ok ? (
          <CheckCircle2
            className="h-3 w-3"
            strokeWidth={3}
          />
        ) : (
          <span className="
            h-1.5 w-1.5 rounded-full bg-current
          " />
        )}

      </span>

      <span className={`
        text-[11px]
        ${
          ok
            ? 'font-semibold text-emerald-700 dark:text-emerald-300'
            : 'text-slate-500 dark:text-slate-400'
        }
      `}>
        {label}
      </span>

    </li>
  )
}

// ═══════════════════════════════════════════════════════════════
// TAB 3 — PERMISSIONS
// ═══════════════════════════════════════════════════════════════

function PermissionsTab() {
  const { user } = useAuth()

  const permissions = user?.permissions || []
  const roles = user?.roles || []

  // Grouper par catégorie
  const grouped = permissions.reduce((acc, p) => {
    const [cat] = p.split(':')

    if (!acc[cat]) {
      acc[cat] = []
    }

    acc[cat].push({
      name: p,
      label: getPermissionLabel(p),
    })

    return acc
  }, {})

  const total = permissions.length

  return (
    <div className="space-y-6">

      <SectionHeader
        icon={ShieldCheck}
        title="Mes permissions"
        description={`
          ${total} permission${total > 1 ? 's' : ''}
          attribuée${total > 1 ? 's' : ''} à votre compte.
        `}
        tone="emerald"
      />

      {/* Résumé des rôles */}
      <div className="
        rounded-md
        border border-[#dedbd2]
        bg-[#fbfaf7] p-4
        dark:border-slate-800 dark:bg-slate-950/50
      ">

        <div className="
          mb-3 flex items-center gap-2
          border-b border-[#e5dfd2] pb-3
          dark:border-slate-800
        ">

          <Fingerprint className="h-4 w-4 text-[#a47a35]" />

          <p className="
            text-[10px] font-bold
            uppercase tracking-widest
            text-[#8b7652] dark:text-slate-400
          ">
            Rôles attribués
          </p>

        </div>

        <div className="flex flex-wrap gap-2">

          {roles.length > 0 ? (

            roles.map((r) => (

              <InfoBadge
                key={r.name || r}
                tone="blue"
              >
                {r.label || r.name || r}
              </InfoBadge>

            ))

          ) : (

            <span className="
              text-[11px] text-slate-400
              dark:text-slate-500
            ">
              Aucun rôle
            </span>

          )}

        </div>

      </div>

      {/* Permissions par catégorie */}
      {Object.entries(grouped).length > 0 ? (

        <div className="space-y-5">

          {Object.entries(grouped).map(([cat, perms]) => (

            <div key={cat}>

              <div className="
                mb-3 flex items-center gap-2
              ">

                <div className="
                  flex h-7 w-7 shrink-0
                  items-center justify-center
                  rounded-md
                  border border-[#b58b45]/30
                  bg-[#f0ece2] text-[#a47a35]
                  dark:border-[#b58b45]/30
                  dark:bg-slate-800 dark:text-[#d8b779]
                ">
                  <ShieldCheck className="h-3.5 w-3.5" />
                </div>

                <h3 className="
                  text-[11px] font-bold
                  uppercase tracking-widest
                  text-[#24374b] dark:text-slate-300
                ">
                  {cat}
                </h3>

                <span className="
                  rounded-md
                  border border-[#e5dfd2]
                  bg-[#fbfaf7] px-2 py-1
                  text-[10px] font-semibold
                  text-slate-500
                  dark:border-slate-700
                  dark:bg-slate-800 dark:text-slate-400
                ">
                  {perms.length}
                </span>

                <div className="
                  h-px flex-1 bg-[#dedbd2]
                  dark:bg-slate-800
                " />

              </div>

              <div className="
                grid grid-cols-1 gap-2
                sm:grid-cols-2
              ">

                {perms.map((p) => (
                  <PermissionItem
                    key={p.name}
                    permission={p}
                  />
                ))}

              </div>

            </div>

          ))}

        </div>

      ) : (

        <div className="
          rounded-md
          border border-[#dedbd2]
          bg-white p-8 text-center
          dark:border-slate-800 dark:bg-slate-900
        ">

          <ShieldCheck className="
            mx-auto h-9 w-9
            text-[#b58b45]/50
          " />

          <p className="
            mt-3 text-sm font-bold
            text-[#24374b] dark:text-slate-200
          ">
            Aucune permission attribuée
          </p>

          <p className="
            mt-2 text-[11px]
            text-slate-500 dark:text-slate-400
          ">
            Contactez un Super Administrateur pour obtenir des permissions.
          </p>

        </div>

      )}

    </div>
  )
}

// ═══════════════════════════════════════════════════════════════
// LIBELLÉS DES PERMISSIONS
// ═══════════════════════════════════════════════════════════════

function getPermissionLabel(name) {
  const LABELS = {
    'audit:read': 'Consulter le journal d’audit',
    'audit:delete': 'Supprimer les logs',

    'user:read': 'Consulter les utilisateurs',
    'user:create': 'Créer un utilisateur',
    'user:update': 'Modifier un utilisateur',
    'user:delete': 'Supprimer un utilisateur',

    'student:read': 'Consulter les étudiants',
    'student:create': 'Créer un étudiant',
    'student:update': 'Modifier un étudiant',
    'student:delete': 'Supprimer un étudiant',

    'attestation:read': 'Consulter les attestations',
    'attestation:create': 'Créer une attestation',
    'attestation:sign': 'Signer une attestation',
    'attestation:revoke': 'Révoquer une attestation',

    'security:read': 'Consulter la sécurité',
    'security:update': 'Résoudre les événements',
    'security:delete': 'Supprimer les événements',

    'notification:read': 'Consulter les notifications',
  }

  return LABELS[name] || ''
}

// ═══════════════════════════════════════════════════════════════
// TAB 4 — PRÉFÉRENCES
// ═══════════════════════════════════════════════════════════════

function PreferencesTab() {
  const { theme, setTheme } = useTheme()

  const {
    enabled: soundEnabled,
    toggle: toggleSound,
    play,
  } = useSound()

  const THEMES = [
    {
      value: 'light',
      label: 'Clair',
      icon: Sun,
      description: 'Interface lumineuse',
    },

    {
      value: 'dark',
      label: 'Sombre',
      icon: Moon,
      description: 'Interface sombre',
    },

    {
      value: 'system',
      label: 'Système',
      icon: Monitor,
      description: 'Suit votre système',
    },
  ]

  return (
    <div className="space-y-6">

      {/* ═══════════════════════════════════════════════════════
          THÈME
      ═══════════════════════════════════════════════════════ */}

      <div>

        <SectionHeader
          icon={Palette}
          title="Apparence de l'interface"
          description="Personnalisez l'apparence de la plateforme."
          tone="violet"
        />

        <div className="
          grid grid-cols-1 gap-3
          sm:grid-cols-3
        ">

          {THEMES.map((t) => {
            const Icon = t.icon
            const active = theme === t.value

            return (

              <button
                key={t.value}
                type="button"
                onClick={() => {
                  play('click')

                  setTheme(t.value)

                  toast.success(
                    `Thème ${t.label.toLowerCase()} activé`
                  )
                }}
                className={`
                  relative flex flex-col
                  items-start gap-3
                  rounded-md border p-4 text-left
                  transition-all duration-200
                  ${
                    active
                      ? `
                        border-[#b58b45]
                        bg-[#fbfaf7]
                        ring-1 ring-[#b58b45]/20
                        dark:border-[#b58b45]
                        dark:bg-slate-800
                      `
                      : `
                        border-[#dedbd2] bg-white
                        hover:border-[#b58b45]
                        hover:bg-[#fbfaf7]
                        dark:border-slate-800
                        dark:bg-slate-900
                        dark:hover:border-[#b58b45]/60
                      `
                  }
                `}
                aria-pressed={active}
              >

                {/* Icône */}
                <div className={`
                  flex h-10 w-10 items-center justify-center
                  rounded-md border
                  ${
                    active
                      ? `
                        border-[#19324e]
                        bg-[#19324e] text-[#e5ca91]
                        dark:border-[#b58b45]
                        dark:bg-[#19324e]
                      `
                      : `
                        border-[#dedbd2]
                        bg-[#f7f5f0] text-slate-600
                        dark:border-slate-700
                        dark:bg-slate-800 dark:text-slate-300
                      `
                  }
                `}>
                  <Icon
                    className="h-5 w-5"
                    strokeWidth={2.2}
                  />
                </div>

                {/* Texte */}
                <div>

                  <p className={`
                    text-sm font-bold
                    ${
                      active
                        ? 'text-[#a47a35] dark:text-[#d8b779]'
                        : 'text-[#24374b] dark:text-white'
                    }
                  `}>
                    {t.label}
                  </p>

                  <p className="
                    mt-1 text-[11px]
                    text-slate-500 dark:text-slate-400
                  ">
                    {t.description}
                  </p>

                </div>

                {/* Statut actif */}
                {active && (

                  <div className="
                    mt-1 flex items-center gap-2
                    rounded-md
                    border-t border-[#e5dfd2]
                    pt-3 text-[10px] font-bold
                    uppercase tracking-wider
                    text-[#a47a35]
                    dark:border-slate-700
                    dark:text-[#d8b779]
                  ">

                    <CheckCircle2 className="h-3.5 w-3.5" />

                    Thème actif

                  </div>

                )}

              </button>

            )
          })}

        </div>

      </div>

      {/* ═══════════════════════════════════════════════════════
          SON
      ═══════════════════════════════════════════════════════ */}

      <div className="
        border-t border-[#dedbd2]
        pt-6 dark:border-slate-800
      ">

        <SectionHeader
          icon={soundEnabled ? Volume2 : VolumeX}
          title="Effets sonores"
          description="Activez ou désactivez les sons de l'interface."
          tone={soundEnabled ? 'emerald' : 'amber'}
        />

        <div className="
          flex flex-col gap-4
          rounded-md
          border border-[#dedbd2]
          bg-white p-4
          dark:border-slate-800 dark:bg-slate-900
          sm:flex-row sm:items-center
          sm:justify-between
        ">

          <div className="flex items-center gap-3">

            <div className="
              flex h-10 w-10 shrink-0
              items-center justify-center
              rounded-md
              border border-[#b58b45]/30
              bg-[#f0ece2] text-[#a47a35]
              dark:border-[#b58b45]/30
              dark:bg-slate-800 dark:text-[#d8b779]
            ">
              {soundEnabled ? (
                <Volume2 className="h-5 w-5" />
              ) : (
                <VolumeX className="h-5 w-5" />
              )}
            </div>

            <div>

              <p className="
                text-sm font-bold
                text-[#24374b] dark:text-white
              ">
                Effets sonores
              </p>

              <p className="
                mt-1 text-[11px]
                text-slate-500 dark:text-slate-400
              ">
                Sons lors des clics et des actions.
              </p>

            </div>

          </div>

          {/* Switch */}
          <button
            type="button"
            onClick={() => {
              if (!soundEnabled) {
                play('success')
              }

              toggleSound()
            }}
            className={`
              relative inline-flex h-7 w-12
              shrink-0 items-center rounded-full border
              transition-colors duration-200
              focus:outline-none
              focus-visible:ring-2
              focus-visible:ring-[#b58b45]
              ${
                soundEnabled
                  ? `
                    border-[#19324e]
                    bg-[#19324e]
                    dark:border-[#b58b45]
                  `
                  : `
                    border-[#dedbd2]
                    bg-slate-200
                    dark:border-slate-700
                    dark:bg-slate-700
                  `
              }
            `}
            aria-label={
              soundEnabled
                ? 'Désactiver le son'
                : 'Activer le son'
            }
            aria-pressed={soundEnabled}
          >

            <span className={`
              inline-block h-5 w-5
              transform rounded-full bg-white shadow-sm
              transition-transform duration-200
              ${
                soundEnabled
                  ? 'translate-x-6'
                  : 'translate-x-0.5'
              }
            `} />

          </button>

        </div>

        <div className="
          mt-3 flex items-center gap-2
          text-[10px] text-slate-400
          dark:text-slate-500
        ">

          <Info className="h-3.5 w-3.5" />

          <span>
            Cette préférence contrôle les effets sonores de l'interface.
          </span>

        </div>

      </div>

      {/* ═══════════════════════════════════════════════════════
          NOTIFICATIONS
      ═══════════════════════════════════════════════════════ */}

      <div className="
        border-t border-[#dedbd2]
        pt-6 dark:border-slate-800
      ">

        <SectionHeader
          icon={Bell}
          title="Notifications"
          description="Paramètres de notification."
        />

        <div className="
          flex items-start gap-3
          rounded-md
          border border-[#dedbd2]
          bg-[#fbfaf7] p-4
          dark:border-slate-800 dark:bg-slate-950/50
        ">

          <div className="
            flex h-9 w-9 shrink-0
            items-center justify-center
            rounded-md
            border border-[#b58b45]/30
            bg-[#f0ece2] text-[#a47a35]
            dark:bg-slate-800 dark:text-[#d8b779]
          ">
            <Bell className="h-4 w-4" />
          </div>

          <div className="min-w-0 flex-1">

            <div className="flex flex-wrap items-center gap-2">

              <p className="
                text-xs font-bold
                text-[#24374b] dark:text-white
              ">
                Gestion des notifications
              </p>

              <InfoBadge>
                À venir
              </InfoBadge>

            </div>

            <p className="
              mt-2 text-[11px] leading-relaxed
              text-slate-500 dark:text-slate-400
            ">
              Cette section sera disponible dans une prochaine version.
            </p>

          </div>

        </div>

      </div>

    </div>
  )
}

// ═══════════════════════════════════════════════════════════════
// TAB 5 — SYSTÈME
// ═══════════════════════════════════════════════════════════════

function SystemTab() {
  const { user } = useAuth()

  const systemInfo = [
    {
      icon: Database,
      label: 'Base de données',
      value: 'MySQL',
    },

    {
      icon: Shield,
      label: 'Chiffrement',
      value: 'Ed25519 + SHA-256',
    },

    {
      icon: Globe,
      label: 'Environnement',
      value: import.meta.env.MODE || 'development',
    },

    {
      icon: Clock,
      label: 'Dernière connexion',
      value: user?.lastLoginAt
        ? new Date(user.lastLoginAt).toLocaleString('fr-FR')
        : '—',
    },

    {
      icon: Fingerprint,
      label: 'Rôle',
      value: user?.roles?.[0]?.name || 'ADMIN',
    },

    {
      icon: Building2,
      label: 'Établissement',
      value: 'École Informatique',
    },
  ]

  return (
    <div className="space-y-6">

      <SectionHeader
        icon={Settings}
        title="Informations système"
        description="Consultez les informations techniques de la plateforme."
        tone="blue"
      />

      {/* ═══════════════════════════════════════════════════════
          INFORMATIONS TECHNIQUES
      ═══════════════════════════════════════════════════════ */}

      <div className="
        grid grid-cols-1 gap-3
        sm:grid-cols-2
      ">

        {systemInfo.map((item) => {
          const Icon = item.icon

          return (

            <div
              key={item.label}
              className="
                flex min-w-0 items-start gap-3
                rounded-md
                border border-[#dedbd2]
                bg-white p-4 transition-colors
                hover:border-[#b58b45]
                dark:border-slate-800
                dark:bg-slate-900
                dark:hover:border-[#b58b45]/50
              "
            >

              <div className="
                flex h-10 w-10 shrink-0
                items-center justify-center
                rounded-md
                border border-[#b58b45]/30
                bg-[#f0ece2] text-[#a47a35]
                dark:border-[#b58b45]/30
                dark:bg-slate-800 dark:text-[#d8b779]
              ">
                <Icon
                  className="h-5 w-5"
                  strokeWidth={2.2}
                />
              </div>

              <div className="min-w-0 flex-1">

                <p className="
                  text-[10px] font-bold
                  uppercase tracking-widest
                  text-slate-500 dark:text-slate-400
                ">
                  {item.label}
                </p>

                <p className="
                  mt-2 break-words text-xs
                  font-bold text-[#24374b]
                  dark:text-white
                ">
                  {item.value}
                </p>

              </div>

            </div>

          )
        })}

      </div>

      {/* ═══════════════════════════════════════════════════════
          SÉCURITÉ
      ═══════════════════════════════════════════════════════ */}

      <div className="
        border-t border-[#dedbd2]
        pt-6 dark:border-slate-800
      ">

        <SectionHeader
          icon={ShieldCheck}
          title="Sécurité du compte"
          description="État des mécanismes de sécurité."
          tone="emerald"
        />

        <div className="space-y-2">

          <SecurityItem
            icon={CheckCircle2}
            label="Mot de passe sécurisé"
            description="Votre mot de passe respecte les critères de sécurité."
            status="ok"
          />

          <SecurityItem
            icon={CheckCircle2}
            label="Compte vérifié"
            description="Votre adresse email est vérifiée."
            status="ok"
          />

          <SecurityItem
            icon={CheckCircle2}
            label="Signature numérique"
            description="Signature Ed25519 active sur votre compte."
            status="ok"
          />

          <SecurityItem
            icon={AlertCircle}
            label="Authentification à deux facteurs"
            description="Non activée — recommandée pour plus de sécurité."
            status="warning"
          />

        </div>

      </div>

      {/* ═══════════════════════════════════════════════════════
          ZONE SENSIBLE
      ═══════════════════════════════════════════════════════ */}

      <div className="
        border-t border-[#dedbd2]
        pt-6 dark:border-slate-800
      ">

        <SectionHeader
          icon={AlertCircle}
          title="Zone sensible"
          description="Actions liées à la sécurité de votre session."
          tone="rose"
        />

        <div className="
          rounded-md
          border border-rose-200
          bg-rose-50/50 p-4
          dark:border-rose-900/50
          dark:bg-rose-950/20
        ">

          <div className="
            flex flex-col gap-4
            sm:flex-row sm:items-center
            sm:justify-between
          ">

            <div className="flex min-w-0 items-start gap-3">

              <div className="
                flex h-9 w-9 shrink-0
                items-center justify-center
                rounded-md
                border border-rose-200
                bg-white text-rose-600
                dark:border-rose-900
                dark:bg-rose-950/50 dark:text-rose-400
              ">
                <Power className="h-4 w-4" />
              </div>

              <div className="min-w-0">

                <p className="
                  text-xs font-bold
                  text-rose-900 dark:text-rose-300
                ">
                  Déconnexion de toutes les sessions
                </p>

                <p className="
                  mt-1 text-[11px] leading-relaxed
                  text-rose-700/80
                  dark:text-rose-400/80
                ">
                  Toutes vos sessions actives seront fermées.
                </p>

              </div>

            </div>

            <Button
              variant="secondary"
              type="button"
              onClick={() => toast.error('Action non disponible')}
              className="
                !rounded-md !border-rose-200
                !bg-white !text-rose-600
                hover:!bg-rose-50
                dark:!border-rose-900
                dark:!bg-slate-900 dark:!text-rose-400
              "
            >
              <Power className="h-4 w-4" />
              Déconnecter
            </Button>

          </div>

        </div>

      </div>

      {/* Version */}
      <div className="
        flex flex-wrap items-center
        justify-between gap-3
        border-t border-[#dedbd2]
        pt-4 dark:border-slate-800
      ">

        <span className="
          inline-flex items-center gap-2
          text-[10px] font-semibold
          uppercase tracking-widest
          text-slate-400 dark:text-slate-500
        ">
          <FileText className="h-3.5 w-3.5 text-[#a47a35]" />
          Version de la plateforme
        </span>

        <span className="
          rounded-md
          border border-[#dedbd2]
          bg-[#fbfaf7] px-3 py-1.5
          font-mono text-[10px] font-bold
          text-[#8b7652]
          dark:border-slate-700
          dark:bg-slate-800 dark:text-[#d8b779]
        ">
          v1.0.0
        </span>

      </div>

    </div>
  )
}

// ═══════════════════════════════════════════════════════════════
// COMPOSANT : ÉTAT DE SÉCURITÉ
// ═══════════════════════════════════════════════════════════════

function SecurityItem({
  icon: Icon,
  label,
  description,
  status,
}) {
  const tones = {
    ok: `
      border-emerald-200
      bg-emerald-50 text-emerald-700
      dark:border-emerald-900
      dark:bg-emerald-950/40 dark:text-emerald-300
    `,

    warning: `
      border-amber-200
      bg-amber-50 text-amber-700
      dark:border-amber-900
      dark:bg-amber-950/40 dark:text-amber-300
    `,

    danger: `
      border-rose-200
      bg-rose-50 text-rose-700
      dark:border-rose-900
      dark:bg-rose-950/40 dark:text-rose-300
    `,
  }

  return (
    <div className="
      flex items-start gap-3
      rounded-md
      border border-[#dedbd2]
      bg-white p-3
      dark:border-slate-800 dark:bg-slate-900
    ">

      <div className={`
        flex h-9 w-9 shrink-0
        items-center justify-center
        rounded-md border
        ${tones[status] || tones.ok}
      `}>
        <Icon
          className="h-4 w-4"
          strokeWidth={2.4}
        />
      </div>

      <div className="min-w-0 flex-1">

        <p className="
          text-xs font-bold
          text-[#24374b] dark:text-white
        ">
          {label}
        </p>

        <p className="
          mt-1 text-[11px] leading-relaxed
          text-slate-500 dark:text-slate-400
        ">
          {description}
        </p>

      </div>

      <span className={`
        hidden shrink-0 items-center
        rounded-md border px-2 py-1 text-[9px]
        font-bold uppercase tracking-wider
        sm:inline-flex
        ${
          status === 'ok'
            ? `
              border-emerald-200 bg-emerald-50
              text-emerald-700
              dark:border-emerald-900
              dark:bg-emerald-950/40 dark:text-emerald-300
            `
            : status === 'warning'
              ? `
                border-amber-200 bg-amber-50
                text-amber-700
                dark:border-amber-900
                dark:bg-amber-950/40 dark:text-amber-300
              `
              : `
                border-rose-200 bg-rose-50
                text-rose-700
                dark:border-rose-900
                dark:bg-rose-950/40 dark:text-rose-300
              `
        }
      `}>
        {status === 'ok'
          ? 'Actif'
          : status === 'warning'
            ? 'À vérifier'
            : 'Alerte'}
      </span>

    </div>
  )
}

// ═══════════════════════════════════════════════════════════════
// PAGE PRINCIPALE
// ═══════════════════════════════════════════════════════════════

export default function SettingsPage() {
  const { play } = useSound()

  const [activeTab, setActiveTab] = useState('profile')

  const handleTabChange = (id) => {
    play('click')
    setActiveTab(id)
  }

  const activeTabConfig = TABS.find(
    (tab) => tab.id === activeTab
  )

  const ActiveIcon = activeTabConfig?.icon || Settings

  return (
    <div className="
      w-full min-w-0 space-y-6
      text-[#24374b] dark:text-white
    ">

      {/* ═══════════════════════════════════════════════════════
          HEADER INSTITUTIONNEL
      ═══════════════════════════════════════════════════════ */}

      <header
        className="
          relative isolate overflow-hidden
          border-b-2 border-[#b58b45]
          bg-[#19324e]
          px-5 py-7 text-white shadow-sm
          sm:px-7 sm:py-8 lg:px-9
        "
        style={{
          backgroundImage: `
            linear-gradient(
              90deg,
              rgba(25, 50, 78, 0.97) 0%,
              rgba(25, 50, 78, 0.90) 55%,
              rgba(25, 50, 78, 0.66) 100%
            ),
            url("${SETTINGS_BACKGROUND}")
          `,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      >

        {/* Décoration */}
        <div className="
          pointer-events-none absolute -right-16 -top-24
          h-80 w-80 rounded-full border border-white/10
        " />

        <div className="
          pointer-events-none absolute -right-5 -top-14
          h-60 w-60 rounded-full border border-white/10
        " />

        <div className="
          relative z-10 flex flex-col gap-6
          xl:flex-row xl:items-center xl:justify-between
        ">

          {/* Titre */}
          <div>

            <div className="mb-3 flex items-center gap-2">

              <span className="h-[2px] w-8 bg-[#d8b779]" />

              <span className="
                text-[10px] font-bold uppercase
                tracking-[0.2em] text-[#e3c58c]
              ">
                Administration scolaire
              </span>

            </div>

            <div className="flex items-center gap-3">

              <div className="
                hidden h-12 w-12 items-center justify-center
                rounded-md
                border border-[#d8b779]/40 bg-white/5
                text-[#e3c58c] sm:flex
              ">
                <Settings className="h-7 w-7" />
              </div>

              <div>

                <h1 className="
                  font-serif text-2xl font-bold
                  tracking-tight text-white sm:text-3xl
                ">
                  Paramètres
                </h1>

                <p className="
                  mt-2 text-xs leading-6
                  text-slate-200 sm:text-sm
                ">
                  Gérez votre profil, la sécurité et les préférences de votre compte.
                </p>

              </div>

            </div>

          </div>

          {/* Onglet actif */}
          <div className="
            flex items-center gap-3
            rounded-md
            border border-white/20
            bg-white/5 px-4 py-3
            backdrop-blur-sm
          ">

            <div className="
              flex h-9 w-9 items-center justify-center
              rounded-md
              border border-[#d8b779]/40
              bg-white/5 text-[#e3c58c]
            ">
              <ActiveIcon className="h-4 w-4" />
            </div>

            <div>

              <p className="
                text-[9px] font-bold uppercase
                tracking-widest text-[#e3c58c]
              ">
                Section sélectionnée
              </p>

              <p className="
                mt-1 text-xs font-bold text-white
              ">
                {activeTabConfig?.label || 'Paramètres'}
              </p>

            </div>

          </div>

        </div>

        {/* Bas du header */}
        <div className="
          relative z-10 mt-6 flex flex-wrap items-center
          gap-4 border-t border-white/15
          pt-4 text-[10px] text-slate-300
        ">

          <span className="inline-flex items-center gap-2">
            <User className="h-3.5 w-3.5 text-[#d8b779]" />
            Profil administrateur
          </span>

          <span className="hidden h-3 w-px bg-white/20 sm:block" />

          <span className="inline-flex items-center gap-2">
            <ShieldCheck className="h-3.5 w-3.5 text-[#d8b779]" />
            Configuration du compte
          </span>

          <span className="hidden h-3 w-px bg-white/20 sm:block" />

          <span className="inline-flex items-center gap-2">
            <Lock className="h-3.5 w-3.5 text-[#d8b779]" />
            Gestion sécurisée
          </span>

        </div>

      </header>

      {/* ═══════════════════════════════════════════════════════
          LAYOUT PRINCIPAL
      ═══════════════════════════════════════════════════════ */}

      <div className="
        grid grid-cols-1 gap-5
        lg:grid-cols-[250px_minmax(0,1fr)]
        xl:grid-cols-[270px_minmax(0,1fr)]
      ">

        {/* ═══════════════════════════════════════════════════════
            NAVIGATION DES ONGLETS
        ═══════════════════════════════════════════════════════ */}

        <aside className="min-w-0 lg:sticky lg:top-6 lg:self-start">

          <Card className="
            !rounded-lg !border
            !border-[#dedbd2] !bg-white
            !p-0 !shadow-sm
            dark:!border-slate-800 dark:!bg-slate-900
          ">

            {/* Header sidebar */}
            <div className="
              border-b border-[#dedbd2]
              bg-[#fbfaf7] px-4 py-4
              dark:border-slate-800
              dark:bg-slate-950/50
            ">

              <div className="flex items-center gap-2">

                <Settings className="
                  h-4 w-4 text-[#a47a35]
                " />

                <h2 className="
                  text-xs font-bold uppercase
                  tracking-widest
                  text-[#24374b] dark:text-white
                ">
                  Configuration
                </h2>

              </div>

              <p className="
                mt-1 text-[10px]
                text-slate-500 dark:text-slate-400
              ">
                Gestion de votre compte
              </p>

            </div>

            {/* Navigation */}
            <nav className="
              grid grid-cols-2 gap-1 p-2
              sm:grid-cols-3
              lg:grid-cols-1
            ">

              {TABS.map((tab) => {
                const Icon = tab.icon
                const active = activeTab === tab.id

                return (

                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => handleTabChange(tab.id)}
                    aria-current={active ? 'page' : undefined}
                    className={`
                      group relative flex min-w-0
                      items-center gap-2.5
                      rounded-md border px-3 py-3
                      text-left transition-all duration-200
                      ${
                        active
                          ? `
                            border-[#b58b45]
                            bg-[#19324e] text-white
                            dark:border-[#b58b45]
                            dark:bg-[#19324e]
                          `
                          : `
                            border-transparent
                            bg-white text-slate-600
                            hover:border-[#dedbd2]
                            hover:bg-[#fbfaf7]
                            dark:bg-slate-900
                            dark:text-slate-400
                            dark:hover:border-slate-700
                            dark:hover:bg-slate-800
                          `
                      }
                    `}
                  >

                    {/* Barre active */}
                    {active && (
                      <span className="
                        absolute bottom-2 left-0 top-2
                        w-[2px] bg-[#d8b779]
                      " />
                    )}

                    {/* Icône */}
                    <div className={`
                      flex h-9 w-9 shrink-0
                      items-center justify-center
                      rounded-md border transition-colors
                      ${
                        active
                          ? `
                            border-[#d8b779]/40
                            bg-white/5 text-[#e3c58c]
                          `
                          : `
                            border-[#dedbd2]
                            bg-[#fbfaf7] text-[#8b7652]
                            group-hover:border-[#b58b45]
                            dark:border-slate-700
                            dark:bg-slate-800
                            dark:text-slate-400
                          `
                      }
                    `}>
                      <Icon
                        className="h-4 w-4"
                        strokeWidth={2.2}
                      />
                    </div>

                    {/* Texte */}
                    <div className="min-w-0 flex-1">

                      <p className={`
                        truncate text-[11px] font-bold
                        ${
                          active
                            ? 'text-white'
                            : 'text-[#24374b] dark:text-slate-200'
                        }
                      `}>
                        {tab.label}
                      </p>

                      <p className={`
                        mt-1 hidden truncate text-[9px]
                        sm:block
                        ${
                          active
                            ? 'text-slate-300'
                            : 'text-slate-400 dark:text-slate-500'
                        }
                      `}>
                        {tab.description}
                      </p>

                    </div>

                    {/* Flèche */}
                    <ChevronRight className={`
                      hidden h-3.5 w-3.5 shrink-0
                      transition-transform sm:block
                      ${
                        active
                          ? 'text-[#d8b779]'
                          : 'text-slate-300 dark:text-slate-600'
                      }
                    `} />

                  </button>

                )
              })}

            </nav>

            {/* Footer sidebar */}
            <div className="
              hidden border-t border-[#dedbd2]
              bg-[#fbfaf7] px-4 py-3
              dark:border-slate-800
              dark:bg-slate-950/50
              lg:block
            ">

              <div className="
                flex items-center justify-between
                text-[9px] font-bold
                uppercase tracking-widest
                text-slate-400 dark:text-slate-500
              ">

                <span>Version</span>
                <span>v1.0.0</span>

              </div>

              <div className="
                mt-2 flex items-center gap-2
                text-[9px] text-slate-400
                dark:text-slate-500
              ">
                <ShieldCheck className="h-3 w-3 text-[#a47a35]" />
                Configuration sécurisée
              </div>

            </div>

          </Card>

        </aside>

        {/* ═══════════════════════════════════════════════════════
            CONTENU PRINCIPAL
        ═══════════════════════════════════════════════════════ */}

        <main className="min-w-0">

          <Card className="
            !overflow-hidden !rounded-lg
            !border !border-[#dedbd2]
            !bg-white !p-0 !shadow-sm
            dark:!border-slate-800 dark:!bg-slate-900
          ">

            {/* En-tête de la section active */}
            <div className="
              flex flex-wrap items-center
              justify-between gap-3
              border-b border-[#dedbd2]
              bg-[#fbfaf7] px-4 py-4
              dark:border-slate-800
              dark:bg-slate-950/50
              sm:px-6
            ">

              <div className="flex items-center gap-3">

                <div className="
                  flex h-10 w-10 shrink-0
                  items-center justify-center
                  rounded-md
                  border border-[#b58b45]/30
                  bg-[#f0ece2] text-[#a47a35]
                  dark:border-[#b58b45]/30
                  dark:bg-slate-800 dark:text-[#d8b779]
                ">
                  <ActiveIcon className="h-5 w-5" />
                </div>

                <div>

                  <h2 className="
                    text-sm font-bold
                    text-[#24374b] dark:text-white
                  ">
                    {activeTabConfig?.label || 'Paramètres'}
                  </h2>

                  <p className="
                    mt-1 text-[10px]
                    text-slate-500 dark:text-slate-400
                  ">
                    {activeTabConfig?.description}
                  </p>

                </div>

              </div>

              <span className="
                inline-flex items-center gap-2
                rounded-md
                border border-[#e5dfd2]
                bg-white px-3 py-2
                text-[9px] font-bold
                uppercase tracking-wider
                text-slate-500
                dark:border-slate-700
                dark:bg-slate-900 dark:text-slate-400
              ">
                <ShieldCheck className="h-3.5 w-3.5 text-[#a47a35]" />
                Administration
              </span>

            </div>

            {/* Contenu de l'onglet */}
            <div className="min-w-0 p-4 sm:p-6">

              {activeTab === 'profile' && (
                <ProfileTab />
              )}

              {activeTab === 'password' && (
                <PasswordTab />
              )}

              {activeTab === 'permissions' && (
                <PermissionsTab />
              )}

              {activeTab === 'preferences' && (
                <PreferencesTab />
              )}

              {activeTab === 'system' && (
                <SystemTab />
              )}

            </div>

          </Card>

        </main>

      </div>

    </div>
  )
}