// src/components/ui/ConfirmActionModal.jsx

import { useEffect, useState } from 'react'

import {
  AlertTriangle,
  CheckCircle2,
  PenTool,
  Send,
  Rocket,
  Ban,
  X,
} from 'lucide-react'

import Modal from '@/components/ui/Modal.jsx'
import Button from '@/components/ui/Button.jsx'
import { cn } from '@/utils/cn'

const ACTION_PRESETS = {
  validate: {
    icon: CheckCircle2,
    tone: 'emerald',
    defaultTitle: 'Valider cette attestation ?',
    defaultDescription:
      "Les données seront confirmées et l'attestation pourra être signée.",
    confirmLabel: 'Valider',
    requireReason: false,
  },

  sign: {
    icon: PenTool,
    tone: 'blue',
    defaultTitle: 'Signer cette attestation ?',
    defaultDescription:
      'Une signature numérique Ed25519 sera appliquée. Cette action est définitive.',
    confirmLabel: 'Signer',
    requireReason: false,
  },

  deliver: {
    icon: Send,
    tone: 'purple',
    defaultTitle: 'Délivrer cette attestation ?',
    defaultDescription:
      "L'attestation sera envoyée au bénéficiaire et prête à être activée.",
    confirmLabel: 'Délivrer',
    requireReason: false,
  },

  activate: {
    icon: Rocket,
    tone: 'emerald',
    defaultTitle: 'Activer cette attestation ?',
    defaultDescription:
      "L'attestation deviendra vérifiable publiquement via QR code et numéro.",
    confirmLabel: 'Activer',
    requireReason: false,
  },

  archive: {
    icon: Ban,
    tone: 'amber',
    defaultTitle: 'Archiver cette attestation ?',
    defaultDescription:
      "L'attestation sera archivée et ne sera plus modifiable.",
    confirmLabel: 'Archiver',
    requireReason: false,
  },

  revoke: {
    icon: Ban,
    tone: 'rose',
    defaultTitle: 'Révoquer cette attestation ?',
    defaultDescription:
      "Cette action est IRRÉVERSIBLE. L'attestation ne sera plus valide lors des vérifications. Un motif est obligatoire.",
    confirmLabel: 'Révoquer',
    requireReason: true,
    reasonLabel: 'Motif de la révocation',
    reasonPlaceholder:
      'Ex: Erreur administrative, émission incorrecte...',
    reasonMinLength: 3,
  },
}


const TONES = {
  emerald: {
    iconBg: 'bg-[#19324e]',
    iconShadow: 'shadow-sm',
    text: 'text-[#a47a35] dark:text-[#d8b779]',
    border: 'border-[#b58b45]/40',
    bg: 'bg-[#f0ece2] dark:bg-slate-800',
  },

  blue: {
    iconBg: 'bg-[#19324e]',
    iconShadow: 'shadow-sm',
    text: 'text-[#a47a35] dark:text-[#d8b779]',
    border: 'border-[#b58b45]/40',
    bg: 'bg-[#f0ece2] dark:bg-slate-800',
  },

  purple: {
    iconBg: 'bg-[#19324e]',
    iconShadow: 'shadow-sm',
    text: 'text-[#a47a35] dark:text-[#d8b779]',
    border: 'border-[#b58b45]/40',
    bg: 'bg-[#f0ece2] dark:bg-slate-800',
  },

  amber: {
    iconBg: 'bg-[#b58b45]',
    iconShadow: 'shadow-sm',
    text: 'text-[#8b7652] dark:text-[#d8b779]',
    border: 'border-[#b58b45]/40',
    bg: 'bg-[#f8f3e8] dark:bg-slate-800',
  },

  rose: {
    iconBg: 'bg-rose-600',
    iconShadow: 'shadow-sm',
    text: 'text-rose-700 dark:text-rose-300',
    border: 'border-rose-300 dark:border-rose-900',
    bg: 'bg-rose-50 dark:bg-rose-950/30',
  },
}


export default function ConfirmActionModal({
  open,
  onClose,
  onConfirm,
  action = 'validate',
  title,
  description,
  itemName,
  loading = false,
  preset: customPreset,
}) {
  const preset =
    customPreset ||
    ACTION_PRESETS[action] ||
    ACTION_PRESETS.validate

  const tone = TONES[preset.tone] || TONES.emerald
  const Icon = preset.icon

  const [reason, setReason] = useState('')
  const [reasonError, setReasonError] = useState('')


  useEffect(() => {
    if (open) {
      setReason('')
      setReasonError('')
    }
  }, [open])

  
  const handleConfirm = () => {
    if (preset.requireReason) {
      const trimmed = reason.trim()

      if (
        trimmed.length <
        (preset.reasonMinLength || 3)
      ) {
        setReasonError(
          `Motif requis (min ${preset.reasonMinLength || 3} caractères)`
        )
        return
      }

      onConfirm(trimmed)
    } else {
      onConfirm()
    }
  }



  const confirmButtonClass =
    preset.tone === 'rose'
      ? `
        !rounded-none
        !border-rose-600
        !bg-rose-600
        !text-white
        hover:!border-rose-700
        hover:!bg-rose-700
      `
      : preset.tone === 'amber'
        ? `
          !rounded-none
          !border-[#dedbd2]
          !bg-[#f0ece2]
          !text-[#24374b]
          hover:!border-[#b58b45]
          hover:!bg-[#e8e0d1]
          dark:!border-slate-700
          dark:!bg-slate-800
          dark:!text-slate-200
          dark:hover:!bg-slate-700
        `
        : `
          !rounded-none
          !border-[#d8b779]
          !bg-[#d8b779]
          !text-[#19324e]
          hover:!border-[#e5ca91]
          hover:!bg-[#e5ca91]
        `


  return (
    <Modal
      open={open}
      onClose={loading ? undefined : onClose}
      title=""
      size="md"
      footer={null}
    >

      <div className="relative">


        {!loading && (

          <button
            type="button"
            onClick={onClose}
            className="
              absolute -right-2 -top-2 z-10
              flex h-9 w-9 items-center justify-center
              border border-[#dedbd2]
              bg-white text-slate-500
              transition-all duration-200
              hover:border-[#b58b45]
              hover:bg-[#f8f3e8]
              hover:text-[#a47a35]
              focus:outline-none
              focus-visible:ring-2
              focus-visible:ring-[#b58b45]
              dark:border-slate-700
              dark:bg-slate-900
              dark:text-slate-400
              dark:hover:bg-slate-800
              dark:hover:text-[#d8b779]
            "
            aria-label="Fermer"
            title="Fermer"
          >
            <X className="h-4 w-4" />
          </button>

        )}


        <div className="
          flex flex-col items-center
          border-b border-[#eeeae1]
          pb-5 pt-3 text-center
          dark:border-slate-800
        ">

          {/* Icône */}
          <div
            className={cn(
              'mb-4 flex h-14 w-14',
              'items-center justify-center',
              'border border-white/20',
              'text-white',
              tone.iconBg,
              tone.iconShadow
            )}
          >
            <Icon
              className="h-6 w-6"
              strokeWidth={2.2}
            />
          </div>

          {/* Petit indicateur */}
          <div className="
            mb-2 flex items-center gap-2
          ">

            <span className="h-[2px] w-5 bg-[#b58b45]" />

            <span className="
              text-[9px] font-bold
              uppercase tracking-[0.18em]
              text-[#a47a35] dark:text-[#d8b779]
            ">
              Confirmation d'action
            </span>

            <span className="h-[2px] w-5 bg-[#b58b45]" />

          </div>

          {/* Titre */}
          <h3 className="
            text-base font-bold
            leading-tight tracking-tight
            text-[#24374b] dark:text-white
          ">
            {title || preset.defaultTitle}
          </h3>

          {/* Description */}
          {(description || preset.defaultDescription) && (

            <p className="
              mt-2 max-w-sm
              text-xs leading-relaxed
              text-slate-500 dark:text-slate-400
            ">
              {description || preset.defaultDescription}
            </p>

          )}

          {/* Nom de l'attestation */}
          {itemName && (

            <div
              className={cn(
                'mt-4 max-w-full break-all',
                'border px-3 py-2',
                'font-mono text-[11px] font-bold',
                tone.border,
                tone.bg,
                tone.text
              )}
            >
              {itemName}
            </div>

          )}

        </div>

      
        {preset.requireReason && (

          <div className="
            mt-4 border border-[#dedbd2]
            bg-[#fbfaf7] p-4
            dark:border-slate-800
            dark:bg-slate-950/50
          ">

            <label
              htmlFor="confirm-action-reason"
              className="
                mb-2 flex items-center gap-2
                text-[10px] font-bold
                uppercase tracking-wider
                text-[#24374b]
                dark:text-slate-200
              "
            >

              <AlertTriangle className="
                h-3.5 w-3.5
                text-rose-600 dark:text-rose-400
              " />

              {preset.reasonLabel || 'Motif'}

              <span className="text-rose-600">*</span>

            </label>

            <textarea
              id="confirm-action-reason"
              value={reason}
              onChange={(e) => {
                setReason(e.target.value)

                if (reasonError) {
                  setReasonError('')
                }
              }}
              placeholder={
                preset.reasonPlaceholder ||
                'Saisir le motif...'
              }
              rows={3}
              disabled={loading}
              aria-invalid={!!reasonError}
              aria-describedby={
                reasonError
                  ? 'confirm-action-reason-error'
                  : undefined
              }
              className={cn(
                `
                  min-h-[90px] w-full resize-none
                  border bg-white px-3 py-2.5
                  text-xs text-[#24374b]
                  placeholder:text-slate-400
                  transition-colors
                  focus:outline-none focus:ring-2
                  dark:bg-slate-900
                  dark:text-slate-100
                  dark:placeholder:text-slate-500
                  disabled:cursor-not-allowed
                  disabled:opacity-60
                `,
                reasonError
                  ? `
                    border-rose-500
                    focus:border-rose-500
                    focus:ring-rose-500/15
                    dark:border-rose-500
                  `
                  : `
                    border-[#dedbd2]
                    hover:border-[#b58b45]
                    focus:border-[#b58b45]
                    focus:ring-[#b58b45]/15
                    dark:border-slate-700
                    dark:focus:border-[#b58b45]
                  `
              )}
              autoFocus
            />

            {/* Erreur de validation */}
            {reasonError && (

              <p
                id="confirm-action-reason-error"
                className="
                  mt-2 flex items-center gap-1.5
                  text-[10px] font-semibold
                  text-rose-600 dark:text-rose-400
                "
              >
                <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                {reasonError}
              </p>

            )}

            {/* Indication */}
            <p className="
              mt-2 text-[9px]
              text-slate-400 dark:text-slate-500
            ">
              Minimum {preset.reasonMinLength || 3} caractères.
            </p>

          </div>

        )}

 

        <div className="
          mt-5 flex flex-col-reverse
          items-stretch justify-end gap-2
          sm:flex-row sm:items-center
        ">

          {/* Annuler */}
          <Button
            type="button"
            variant="secondary"
            onClick={onClose}
            disabled={loading}
            className="
              w-full !rounded-none
              !border-[#dedbd2]
              !bg-white !text-slate-600
              hover:!border-[#b58b45]
              hover:!bg-[#f8f3e8]
              hover:!text-[#a47a35]
              dark:!border-slate-700
              dark:!bg-slate-900
              dark:!text-slate-300
              dark:hover:!bg-slate-800
              sm:w-auto
            "
          >
            Annuler
          </Button>

          {/* Confirmer */}
          <Button
            type="button"
            variant={
              preset.tone === 'rose'
                ? 'danger'
                : preset.tone === 'amber'
                  ? 'secondary'
                  : 'primary'
            }
            onClick={handleConfirm}
            loading={loading}
            className={cn(
              'w-full transition-colors',
              confirmButtonClass,
              'sm:w-auto'
            )}
          >
            {!loading && (
              <Icon className="h-4 w-4" />
            )}

            {preset.confirmLabel || 'Confirmer'}
          </Button>

        </div>


        {preset.tone === 'rose' && (

          <div className="
            mt-4 flex items-start gap-2.5
            border border-rose-200
            bg-rose-50 p-3
            dark:border-rose-900
            dark:bg-rose-950/30
          ">

            <AlertTriangle className="
              mt-0.5 h-4 w-4 shrink-0
              text-rose-600 dark:text-rose-400
            " />

            <p className="
              text-[10px] leading-relaxed
              text-rose-700 dark:text-rose-300
            ">
              Cette action est définitive et ne peut pas être annulée.
            </p>

          </div>

        )}

      </div>

    </Modal>
  )
}