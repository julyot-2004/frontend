// src/features/students/pages/StudentFormModal.jsx
import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  User, Mail, Phone, Hash, Calendar, MapPin, GraduationCap,
  Globe, Home, Save, X, BookMarked, Loader2, AlertCircle,
} from 'lucide-react'
import toast from 'react-hot-toast'
import Modal from '@/components/ui/Modal.jsx'
import Input from '@/components/ui/Input.jsx'
import Button from '@/components/ui/Button.jsx'
import { studentApi } from '@/services/student.api'
import { useSound } from '@/hooks/useSound'
import { LEVELS, PARCOURS, getParcoursForLevel } from '@/utils/constants'

const MAX_DATE_OF_BIRTH = '2010-12-31'
const PHONE_PREFIX = '+261 '
const PHONE_MAX_DIGITS = 9


const schema = z.object({
  matricule: z.string().min(3, 'Au moins 3 caractères'),
  firstName: z.string().min(2, 'Au moins 2 caractères'),
  lastName: z.string().min(2, 'Au moins 2 caractères'),
  gender: z.enum(['M', 'F', '']).optional().or(z.literal('')),

  dateOfBirth: z
    .string()
    .optional()
    .or(z.literal(''))
    .refine(
      (val) => !val || val <= MAX_DATE_OF_BIRTH,
      { message: 'La date de naissance doit être au plus le 31/12/2010' }
    ),

  placeOfBirth: z.string().optional().or(z.literal('')),
  email: z.string().email("Format d'email invalide").optional().or(z.literal('')),

  phone: z
    .string()
    .optional()
    .or(z.literal(''))
    .refine(
      (val) => {
        if (!val) return true
        const trimmed = val.trim()
        if (trimmed === '' || trimmed === '+261') return true
        if (!trimmed.startsWith('+261')) return false
        const digits = trimmed.replace(/^\+261\s*/, '').replace(/\D/g, '')
        if (digits.length === 0) return true
        return digits.length <= PHONE_MAX_DIGITS
      },
      { message: 'Le numéro ne doit pas dépasser 9 chiffres après +261' }
    ),

  level: z.enum(['L3', 'M2', '']).optional().or(z.literal('')),
  parcours: z.enum(['GL', 'BD', 'IRS', 'SEIoT', '']).optional().or(z.literal('')),
  address: z.string().optional().or(z.literal('')),
  nationality: z.string().optional().or(z.literal('')),
})

const EMPTY = {
  matricule: '',
  firstName: '', lastName: '', gender: '',
  dateOfBirth: '', placeOfBirth: '', email: '',
  phone: PHONE_PREFIX,
  level: '', parcours: '',
  address: '', nationality: '',
}


function SectionLabel({ label }) {
  return (
    <div className="col-span-full flex items-center gap-2">
      <span className="text-[9px] font-semibold uppercase tracking-widest text-slate-400 dark:text-slate-500">
        {label}
      </span>
      <div className="h-px flex-1 bg-slate-200 dark:bg-slate-800" aria-hidden="true" />
    </div>
  )
}

function translateBackendError(msg) {
  if (!msg) return 'Une erreur est survenue'
  const m = String(msg).toLowerCase()

  if (m.includes('unique constraint') || m.includes('duplicate entry')) {
    if (m.includes('email')) return 'Cet email est déjà utilisé par un autre étudiant'
    if (m.includes('matricule')) return 'Ce matricule est déjà utilisé'
    return 'Cette valeur existe déjà dans la base de données'
  }
  if (m.includes('invalid') || m.includes('validation')) {
    return 'Données invalides, veuillez vérifier les champs'
  }
  if (m.includes('foreign key') || m.includes('not found')) {
    return 'Élément introuvable ou invalide'
  }
  if (m.includes('network error') || m.includes('failed to fetch')) {
    return 'Erreur de connexion au serveur. Vérifiez votre connexion.'
  }
  if (m.includes('server') || m.includes('internal')) {
    return 'Erreur interne du serveur. Veuillez réessayer.'
  }
  if (m.includes('timeout')) {
    return 'Le serveur met trop de temps à répondre. Veuillez réessayer.'
  }
  if (/[àâäéèêëïîôöùûüç]/i.test(msg) ||
      m.includes('requis') || m.includes('invalide') ||
      m.includes('caractères') || m.includes('doit')) {
    return msg
  }
  return "Une erreur est survenue lors de l'enregistrement"
}

function buildPayload(data) {
  const payload = {
    matricule: data.matricule,
    firstName: data.firstName,
    lastName: data.lastName,
  }

  const optionalFields = [
    'gender', 'dateOfBirth', 'placeOfBirth',
    'email', 'phone',
    'level', 'parcours',
    'address', 'nationality',
  ]

  optionalFields.forEach((field) => {
    const value = data[field]
    if (value === '' || value === null || value === undefined) return

    if (field === 'phone') {
      const trimmed = String(value).trim()
      if (trimmed === '' || trimmed === '+261') return
      const digits = trimmed.replace(/^\+261\s*/, '').replace(/\D/g, '')
      if (digits.length === 0) return
    }

    payload[field] = value
  })

  return payload
}


export default function StudentFormModal({ open, onClose, student = null }) {
  const isEdit = !!student
  const queryClient = useQueryClient()
  const { play } = useSound()

  const manualEmailErrorRef = useRef(false)
  const [submitError, setSubmitError] = useState('')

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    setError,
    clearErrors,
    control,
    formState: { errors, isDirty },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: EMPTY,
  })

  const {
    data: nextMatriculeData,
    isFetching: isMatriculeFetching,
    refetch: refetchNextMatricule,
  } = useQuery({
    queryKey: ['students-next-matricule'],
    queryFn: async () => {
      const res = await studentApi.nextMatricule()
      return res.data.data.matricule
    },
    enabled: open && !isEdit,
    staleTime: 0,
    refetchOnMount: 'always',
  })

  const { data: allStudents = [] } = useQuery({
    queryKey: ['students-list-for-email-check'],
    queryFn: async () => {
      const res = await studentApi.list({ limit: 1000 })
      return res.data.data.data || []
    },
    enabled: open,
    staleTime: 5000,
  })

  const selectedLevel = watch('level')
  const selectedParcours = watch('parcours')
  const watchedEmail = watch('email')

  const availableParcours = selectedLevel
    ? getParcoursForLevel(selectedLevel)
    : []

  useEffect(() => {
    if (!open || isEdit) return
    if (nextMatriculeData) {
      setValue('matricule', nextMatriculeData, { shouldDirty: false })
    }
  }, [nextMatriculeData, open, isEdit, setValue])


  useEffect(() => {
    if (!open) return
    if (student) {
      reset({
        matricule: student.matricule || '',
        firstName: student.firstName || '',
        lastName: student.lastName || '',
        gender: student.gender || '',
        dateOfBirth: student.dateOfBirth
          ? new Date(student.dateOfBirth).toISOString().slice(0, 10)
          : '',
        placeOfBirth: student.placeOfBirth || '',
        email: student.email || '',
        phone: student.phone || PHONE_PREFIX,
        level: student.level || '',
        parcours: student.parcours || '',
        address: student.address || '',
        nationality: student.nationality || '',
      })
    } else {
      reset(EMPTY)
      refetchNextMatricule()
    }
    manualEmailErrorRef.current = false
    setSubmitError('')
  }, [open, student, reset, refetchNextMatricule])


  useEffect(() => {
    if (!open) return

    if (!watchedEmail || !watchedEmail.trim()) {
      if (manualEmailErrorRef.current) {
        clearErrors('email')
        manualEmailErrorRef.current = false
      }
      return
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(watchedEmail)) return

    const emailLower = watchedEmail.toLowerCase().trim()
    const exists = (allStudents || []).find(
      (s) =>
        s.email &&
        s.email.toLowerCase() === emailLower &&
        s.id !== student?.id
    )

    if (exists && !manualEmailErrorRef.current) {
      setError('email', {
        type: 'manual',
        message: 'Cet email est déjà utilisé par un autre étudiant',
      })
      manualEmailErrorRef.current = true
    } else if (!exists && manualEmailErrorRef.current) {
      clearErrors('email')
      manualEmailErrorRef.current = false
    }
  }, [watchedEmail, allStudents, open, student, setError, clearErrors])


  useEffect(() => {
    if (!selectedLevel) return
    if (selectedParcours && !availableParcours.includes(selectedParcours)) {
      setValue('parcours', '', { shouldDirty: true })
    }
  }, [selectedLevel, availableParcours, selectedParcours, setValue])


  const mutation = useMutation({
    mutationFn: async (data) => {
      const payload = buildPayload(data)
      await new Promise((resolve) => setTimeout(resolve, 800))
      return isEdit
        ? studentApi.update(student.id, payload)
        : studentApi.create(payload)
    },
    onSuccess: () => {
      toast.success(isEdit ? 'Étudiant modifié' : 'Étudiant créé')
      play('success')
      setSubmitError('')
      queryClient.invalidateQueries({ queryKey: ['students'] })
      queryClient.invalidateQueries({ queryKey: ['students-list-for-email-check'] })
      queryClient.invalidateQueries({ queryKey: ['students-next-matricule'] })
      onClose()
    },
    onError: (err) => {
      play('error')
      const rawMsg = err.response?.data?.message || ''
      const frMsg = translateBackendError(rawMsg)
      const lowerMsg = (rawMsg || '').toLowerCase()

      if (lowerMsg.includes('email')) {
        setError('email', { type: 'manual', message: frMsg })
        manualEmailErrorRef.current = true
        setSubmitError('')
        return
      }
      if (lowerMsg.includes('matricule')) {
        setError('matricule', { type: 'manual', message: frMsg })
        setSubmitError('')
        return
      }
      setSubmitError(frMsg)
    },
  })

  const onSubmit = (data) => {
    setSubmitError('')

    if (data.email && data.email.trim()) {
      const emailLower = data.email.toLowerCase().trim()
      const exists = (allStudents || []).find(
        (s) => s.email && s.email.toLowerCase() === emailLower && s.id !== student?.id
      )
      if (exists) {
        setError('email', {
          type: 'manual',
          message: 'Cet email est déjà utilisé par un autre étudiant',
        })
        manualEmailErrorRef.current = true
        return
      }
    }

    mutation.mutate(data)
  }

  const handleClose = () => {
    if (mutation.isPending) return
    if (isDirty) {
      if (
        !window.confirm(
          'Des modifications non enregistrées seront perdues. Continuer ?'
        )
      ) {
        return
      }
    }
    play('click')
    setSubmitError('')
    onClose()
  }

  return (
    <>
      <Modal
        open={open}
        onClose={handleClose}
        title={isEdit ? "Modifier l'étudiant" : 'Nouvel étudiant'}
        size="xl"
        overlayClassName="!py-16 sm:!py-24"
        headerClassName="!px-3 !py-1"
        bodyClassName="!px-3 !py-1.5 max-h-[40vh] overflow-y-auto"
        footerClassName="!px-3 !py-1"
        footerSticky
        footer={
          <>
            <Button
              variant="secondary"
              type="button"
              onClick={handleClose}
              disabled={mutation.isPending}
              className="!h-6 w-full !px-2 !text-[10.5px] sm:w-auto"
            >
              <X className="h-2.5 w-2.5" aria-hidden="true" />
              Annuler
            </Button>
            <Button
              type="submit"
              form="student-form"
              disabled={mutation.isPending}
              className="!h-6 w-full !px-2 !text-[10.5px] sm:w-auto min-w-[120px]"
            >
              {!mutation.isPending && (
                <Save className="h-2.5 w-2.5" aria-hidden="true" />
              )}
              {isEdit ? 'Enregistrer' : 'Créer'}
            </Button>
          </>
        }
      >
        <form
          id="student-form"
          onSubmit={handleSubmit(onSubmit)}
          className="space-y-1.5"
          noValidate
        >
          {submitError && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-md border border-red-300 bg-red-50 px-3 py-2 dark:border-red-900 dark:bg-red-950/40"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600 dark:text-red-400" />
              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-semibold text-red-800 dark:text-red-300">
                  Erreur
                </p>
                <p className="mt-0.5 text-[11px] leading-relaxed text-red-700 dark:text-red-300">
                  {submitError}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSubmitError('')}
                className="shrink-0 rounded p-0.5 text-red-500 hover:bg-red-100 dark:text-red-400 dark:hover:bg-red-950/60"
                aria-label="Fermer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          )}

          <div className="grid grid-cols-1 gap-x-2 gap-y-1.5 sm:grid-cols-2 lg:grid-cols-3">
            {/* ─── IDENTITÉ ─── */}
            <SectionLabel label="Identité" />

            {/* ⭐ MATRICULE AUTO-GÉNÉRÉ */}
            <Input
              label="Matricule *"
              placeholder={
                isMatriculeFetching ? 'Génération...' : 'ETUD-001'
              }
              icon={Hash}
              error={errors.matricule?.message}
              autoComplete="off"
              disabled={isMatriculeFetching && !isEdit}
              {...register('matricule')}
            />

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
            <div className="min-w-0">
              <label htmlFor="field-gender" className="label-base">Genre</label>
              <select id="field-gender" {...register('gender')} className="input-base">
                <option value="">— Non précisé —</option>
                <option value="M">Masculin</option>
                <option value="F">Féminin</option>
              </select>
            </div>

            {/* ─── NAISSANCE ─── */}
            <SectionLabel label="Naissance" />

            <Input
              label="Date de naissance"
              type="date"
              max={MAX_DATE_OF_BIRTH}
              error={errors.dateOfBirth?.message}
              autoComplete="bday"
              {...register('dateOfBirth')}
            />
            <Input
              label="Lieu de naissance"
              placeholder="Antananarivo"
              icon={MapPin}
              error={errors.placeOfBirth?.message}
              {...register('placeOfBirth')}
            />
            <Input
              label="Nationalité"
              placeholder="Malgache"
              icon={Globe}
              error={errors.nationality?.message}
              autoComplete="country-name"
              {...register('nationality')}
            />
            <Input
              label="Adresse"
              placeholder="Analakely, Antananarivo"
              icon={Home}
              error={errors.address?.message}
              autoComplete="street-address"
              {...register('address')}
            />

            {/* ─── CONTACT ─── */}
            <SectionLabel label="Contact" />

            <Input
              label="Email"
              type="email"
              placeholder="etudiant@exemple.mg"
              icon={Mail}
              error={errors.email?.message}
              autoComplete="email"
              {...register('email')}
            />

            {/* ⭐ Téléphone +261 tsy azo fafana */}
            <Controller
              control={control}
              name="phone"
              render={({ field, fieldState }) => {
                const displayValue = field.value || PHONE_PREFIX
                return (
                  <Input
                    label="Téléphone"
                    type="tel"
                    placeholder="+261 34 11 11 111"
                    icon={Phone}
                    error={fieldState.error?.message}
                    autoComplete="tel"
                    value={displayValue}
                    onChange={(e) => {
                      const raw = e.target.value
                      let afterPrefix = raw
                      if (raw.startsWith('+261')) {
                        afterPrefix = raw.replace(/^\+261\s*/, '')
                      }
                      const digits = afterPrefix
                        .replace(/\D/g, '')
                        .slice(0, PHONE_MAX_DIGITS)
                      field.onChange(PHONE_PREFIX + digits)
                    }}
                    onBlur={field.onBlur}
                    name={field.name}
                    ref={field.ref}
                  />
                )
              }}
            />

            {/* ─── PARCOURS ACADÉMIQUE ─── */}
            <SectionLabel label="Parcours académique" />

            <div className="min-w-0">
              <label htmlFor="field-level" className="label-base">
                <GraduationCap className="inline h-3.5 w-3.5 mr-1 -mt-0.5" />
                Niveau
              </label>
              <select
                id="field-level"
                {...register('level')}
                className="input-base"
              >
                <option value="">— Sélectionner —</option>
                {LEVELS.map((l) => (
                  <option key={l.value} value={l.value}>
                    {l.label}
                  </option>
                ))}
              </select>
              {errors.level && (
                <p className="mt-0.5 text-[10px] text-rose-600 dark:text-rose-400">
                  {errors.level.message}
                </p>
              )}
            </div>

            <div className="min-w-0">
              <label htmlFor="field-parcours" className="label-base">
                <BookMarked className="inline h-3.5 w-3.5 mr-1 -mt-0.5" />
                Parcours
              </label>
              <select
                id="field-parcours"
                {...register('parcours')}
                className="input-base"
                disabled={!selectedLevel || mutation.isPending}
              >
                <option value="">
                  {selectedLevel
                    ? '— Sélectionner —'
                    : "— Choisir un niveau d'abord —"}
                </option>
                {availableParcours.map((pValue) => {
                  const p = PARCOURS.find((x) => x.value === pValue)
                  return (
                    <option key={pValue} value={pValue}>
                      {p?.label || pValue}
                    </option>
                  )
                })}
              </select>
              {errors.parcours && (
                <p className="mt-0.5 text-[10px] text-rose-600 dark:text-rose-400">
                  {errors.parcours.message}
                </p>
              )}
              {selectedLevel && availableParcours.length > 0 && (
                <p className="mt-0.5 text-[9.5px] text-slate-400 dark:text-slate-500">
                  {availableParcours.length} parcours disponible
                  {availableParcours.length > 1 ? 's' : ''} en {selectedLevel}
                </p>
              )}
            </div>
          </div>

          <p className="text-[9.5px] text-slate-400 dark:text-slate-500">
            <span className="text-slate-500 dark:text-slate-400">*</span> Champs obligatoires
          </p>
        </form>
      </Modal>

      {mutation.isPending &&
        createPortal(
          <div className="fixed inset-0 z-[9999] flex flex-col items-center justify-center gap-5 bg-slate-900/70 backdrop-blur-sm">
            <Loader2
              className="h-12 w-12 animate-spin text-[#d8b779]"
              strokeWidth={2.5}
            />
            <div className="text-center">
              <p className="text-sm font-bold text-white">
                {isEdit ? 'Enregistrement...' : 'Création...'}
              </p>
              <p className="mt-1 text-xs text-slate-300">
                Veuillez patienter un instant
              </p>
            </div>
          </div>,
          document.body
        )}
    </>
  )
}