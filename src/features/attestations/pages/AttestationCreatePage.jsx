// src/features/attestations/pages/AttestationCreatePage.jsx

import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'

import {
  ArrowLeft,
  Save,
  User,
  GraduationCap,
  FileText,
  Calendar,
  Building2,
  BadgeCheck,
  Hash,
  Info,
  CheckCircle2,
  BookMarked,
  ShieldCheck,
  Fingerprint,
  Clock,
  AlertCircle,
} from 'lucide-react'

import toast from 'react-hot-toast'

import Card from '@/components/ui/Card.jsx'
import Input from '@/components/ui/Input.jsx'
import Button from '@/components/ui/Button.jsx'

import { attestationApi } from '@/services/attestation.api'
import { studentApi } from '@/services/student.api'

import {
  LEVELS,
  PARCOURS,
  getParcoursForLevel,
} from '@/utils/constants'

const ATTESTATION_BACKGROUND = '/images/verification-hero-background.png'

function SectionHeader({ icon: Icon, title, description }) {
  return (
    <div className="mb-5 flex items-center gap-3 border-b border-[#eeeae1] pb-4 dark:border-slate-800">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center border border-[#b58b45]/30 bg-[#f0ece2] text-[#a47a35] dark:border-[#b58b45]/30 dark:bg-slate-800 dark:text-[#d8b779]">
        <Icon className="h-5 w-5" strokeWidth={2.2} />
      </div>
      <div className="min-w-0">
        <h2 className="text-sm font-bold text-[#24374b] dark:text-white">
          {title}
        </h2>
        <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
          {description}
        </p>
      </div>
    </div>
  )
}

function FieldLabel({ htmlFor, icon: Icon, children }) {
  return (
    <label
      htmlFor={htmlFor}
      className="mb-2 block text-[11px] font-bold uppercase tracking-wider text-[#24374b] dark:text-slate-300"
    >
      {Icon && (
        <Icon className="mr-1.5 inline h-3.5 w-3.5 -translate-y-0.5 text-[#a47a35] dark:text-[#d8b779]" />
      )}
      {children}
    </label>
  )
}

function FieldError({ children }) {
  if (!children) return null
  return (
    <p className="mt-1.5 flex items-center gap-1.5 text-[10px] font-medium text-rose-600 dark:text-rose-400">
      <AlertCircle className="h-3 w-3 shrink-0" />
      {children}
    </p>
  )
}

function InfoBadge({ children }) {
  return (
    <span className="inline-flex items-center border border-[#b58b45]/40 bg-[#f8f3e8] px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-[#8b7652] dark:border-[#b58b45]/30 dark:bg-slate-800 dark:text-[#d8b779]">
      {children}
    </span>
  )
}

function SummaryItem({ icon: Icon, label, desc }) {
  return (
    <li className="flex min-w-0 items-start gap-3 border border-[#dedbd2] bg-white p-3 transition-colors hover:border-[#b58b45] dark:border-slate-800 dark:bg-slate-900 dark:hover:border-[#b58b45]/50">
      <div className="flex h-8 w-8 shrink-0 items-center justify-center border border-[#b58b45]/30 bg-[#f0ece2] text-[#a47a35] dark:border-[#b58b45]/30 dark:bg-slate-800 dark:text-[#d8b779]">
        <Icon className="h-4 w-4" strokeWidth={2.2} />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-[11px] font-bold text-[#24374b] dark:text-white">
          {label}
        </p>
        <p className="mt-1 break-words text-[10px] leading-relaxed text-slate-500 dark:text-slate-400">
          {desc}
        </p>
      </div>
    </li>
  )
}

export default function AttestationCreatePage() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const [selectedStudent, setSelectedStudent] = useState(null)

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isDirty },
  } = useForm({
    defaultValues: {
      studentId: '',
      academicYear: `${new Date().getFullYear()}-${new Date().getFullYear() + 1}`,
      level: '',
      parcours: '',
      diploma: 'Licence Professionnelle',
      domaine: "Sciences de l'Ingénieur",
      mention1: 'Informatique',
      mention: 'Bien',
      establishment: "iTeam University – Tunisie",
      directorName: 'Le Directeur',
      presidentName: 'Le Président',
      issueDate: new Date().toISOString().slice(0, 10),
    },
  })

  const selectedLevel = watch('level')
  const selectedParcours = watch('parcours')

  const availableParcours = selectedLevel
    ? getParcoursForLevel(selectedLevel)
    : []

  // ⭐ VAOVAO: Auto-fill ny "Niveau" rehefa misafidy Etudiant
  useEffect(() => {
    if (selectedStudent) {
      setValue('level', selectedStudent.level || '', { shouldValidate: true })
    } else {
      setValue('level', '', { shouldValidate: true })
    }
  }, [selectedStudent, setValue])

  // ⭐ VAOVAO: Auto-fill ny "Parcours" rehefa efa vonona ny "Niveau"
  useEffect(() => {
    if (selectedStudent && selectedLevel) {
      const availables = getParcoursForLevel(selectedLevel)
      if (selectedStudent.parcours && availables.includes(selectedStudent.parcours)) {
        setValue('parcours', selectedStudent.parcours, { shouldValidate: true })
      } else {
        setValue('parcours', '', { shouldValidate: true })
      }
    }
  }, [selectedStudent, selectedLevel, setValue])

  // Fitantanana raha manova "Niveau" amin'ny tanana
  useEffect(() => {
    if (!selectedLevel) return
    if (selectedParcours && !availableParcours.includes(selectedParcours)) {
      setValue('parcours', '', { shouldDirty: true })
    }
  }, [selectedLevel, availableParcours, selectedParcours, setValue])

  const { data: studentsData } = useQuery({
    queryKey: ['students-list'],
    queryFn: async () => {
      const res = await studentApi.list({ limit: 500 })
      return res.data.data.data || []
    },
  })

  const students = studentsData || []

  // ⭐ Nohavaozina: Maka ny Etudiant fotsiny fa tsy mameno intsony (ny useEffect no miandraikitra)
  const handleStudentChange = (e) => {
    const studentId = e.target.value
    setValue('studentId', studentId, { shouldValidate: true })
    const student = students.find((s) => s.id === studentId)
    setSelectedStudent(student || null)
  }

  const mutation = useMutation({
    mutationFn: (data) => attestationApi.create(data),
    onSuccess: (res) => {
      toast.success('Attestation créée en brouillon')
      queryClient.invalidateQueries({ queryKey: ['attestations'] })
      navigate(`/admin/attestations/${res.data.data.id}`)
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || 'Erreur lors de la création')
    },
  })

  const onSubmit = (data) => {
    if (!data.studentId) {
      toast.error('Veuillez sélectionner un étudiant')
      return
    }
    if (!data.level) {
      toast.error('Veuillez sélectionner un niveau')
      return
    }
    if (!data.parcours) {
      toast.error('Veuillez sélectionner un parcours')
      return
    }
    mutation.mutate(data)
  }

  const handleBack = () => navigate(-1)
  const handleCancel = () => navigate(-1)

  const selectedLevelLabel = selectedLevel
    ? LEVELS.find((l) => l.value === selectedLevel)?.label || selectedLevel
    : 'Non sélectionné'

  const selectedParcoursLabel = selectedParcours
    ? PARCOURS.find((p) => p.value === selectedParcours)?.label || selectedParcours
    : 'Non sélectionné'

  return (
    <div className="w-full min-w-0 space-y-6 text-[#24374b] dark:text-white">
      <div>
        <button
          type="button"
          onClick={handleBack}
          className="inline-flex items-center gap-2 border border-[#dedbd2] bg-white px-3 py-2 text-[11px] font-semibold text-slate-600 transition-all duration-200 hover:border-[#b58b45] hover:bg-[#f8f3e8] hover:text-[#a47a35] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-[#d8b779]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Retour aux attestations
        </button>
      </div>

      <header
        className="relative isolate overflow-hidden border-b-2 border-[#b58b45] bg-[#19324e] px-5 py-7 text-white shadow-sm sm:px-7 sm:py-8 lg:px-9"
        style={{
          backgroundImage: `
            linear-gradient(90deg, rgba(25, 50, 78, 0.97) 0%, rgba(25, 50, 78, 0.90) 55%, rgba(25, 50, 78, 0.66) 100%),
            url("${ATTESTATION_BACKGROUND}")
          `,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      >
        <div className="pointer-events-none absolute -right-16 -top-24 h-80 w-80 rounded-full border border-white/10" />
        <div className="pointer-events-none absolute -right-5 -top-14 h-60 w-60 rounded-full border border-white/10" />

        <div className="relative z-10 flex flex-col gap-6 xl:flex-row xl:items-center xl:justify-between">
          <div>
            <div className="mb-3 flex items-center gap-2">
              <span className="h-[2px] w-8 bg-[#d8b779]" />
              <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#e3c58c]">
                Administration scolaire
              </span>
            </div>
            <div className="flex items-center gap-3">
              <div className="hidden h-12 w-12 items-center justify-center border border-[#d8b779]/40 bg-white/5 text-[#e3c58c] sm:flex">
                <FileText className="h-7 w-7" />
              </div>
              <div>
                <h1 className="font-serif text-2xl font-bold tracking-tight text-white sm:text-3xl">
                  Nouvelle attestation
                </h1>
                <p className="mt-2 text-xs leading-6 text-slate-200 sm:text-sm">
                  Créez un brouillon avant de procéder à sa validation et à sa signature.
                </p>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3 border border-[#d8b779]/40 bg-white/5 px-4 py-3 backdrop-blur-sm">
            <div className="flex h-10 w-10 items-center justify-center border border-[#d8b779]/40 bg-[#d8b779] text-[#19324e]">
              <FileText className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[9px] font-bold uppercase tracking-widest text-[#e3c58c]">
                Étape 01
              </p>
              <p className="mt-1 text-xs font-bold text-white">
                Création du brouillon
              </p>
            </div>
          </div>
        </div>

        <div className="relative z-10 mt-6 flex flex-wrap items-center gap-4 border-t border-white/15 pt-4 text-[10px] text-slate-300">
          <span className="inline-flex items-center gap-2">
            <User className="h-3.5 w-3.5 text-[#d8b779]" />
            Informations étudiant
          </span>
          <span className="hidden h-3 w-px bg-white/20 sm:block" />
          <span className="inline-flex items-center gap-2">
            <GraduationCap className="h-3.5 w-3.5 text-[#d8b779]" />
            Informations académiques
          </span>
          <span className="hidden h-3 w-px bg-white/20 sm:block" />
          <span className="inline-flex items-center gap-2">
            <ShieldCheck className="h-3.5 w-3.5 text-[#d8b779]" />
            Signature après validation
          </span>
        </div>
      </header>

      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1fr)_300px] xl:grid-cols-[minmax(0,1fr)_320px]">
        <div className="min-w-0">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            
            <Card className="!overflow-hidden !rounded-none !border !border-[#dedbd2] !bg-white !p-0 !shadow-sm dark:!border-slate-800 dark:!bg-slate-900">
              <div className="border-b border-[#dedbd2] bg-[#fbfaf7] px-4 py-4 dark:border-slate-800 dark:bg-slate-950/50 sm:px-5">
                <SectionHeader icon={User} title="Informations étudiant" description="Identité et parcours de l'étudiant." />
              </div>

              <div className="space-y-5 p-4 sm:p-5">
                <div>
                  <FieldLabel htmlFor="field-student" icon={User}>Sélectionner un étudiant *</FieldLabel>
                  <select
                    id="field-student"
                    {...register('studentId', { required: 'Requis' })}
                    onChange={handleStudentChange}
                    className="h-12 w-full appearance-none border border-[#dedbd2] bg-white px-3 text-xs font-medium text-[#24374b] transition-colors hover:border-[#b58b45] focus:border-[#b58b45] focus:outline-none focus:ring-2 focus:ring-[#b58b45]/15 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                  >
                    <option value="">— Choisir un étudiant —</option>
                    {students.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.matricule} — {s.firstName} {s.lastName}
                        {s.level ? ` (${s.level} ${s.parcours || ''})` : ''}
                      </option>
                    ))}
                  </select>
                  <FieldError>{errors.studentId?.message}</FieldError>
                  <p className="mt-2 text-[10px] text-slate-400 dark:text-slate-500">
                    Sélectionnez l'étudiant auquel cette attestation sera associée.
                  </p>
                </div>

                {selectedStudent && (
                  <div className="border border-[#b58b45]/40 bg-[#fbfaf7] p-4 dark:border-[#b58b45]/30 dark:bg-slate-950/50">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center border border-[#b58b45]/40 bg-[#19324e] text-xs font-bold uppercase text-[#e5ca91] dark:bg-[#294965]">
                        {selectedStudent.firstName?.[0]}{selectedStudent.lastName?.[0]}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="text-sm font-bold text-[#24374b] dark:text-white">
                            {selectedStudent.firstName} {selectedStudent.lastName}
                          </p>
                          <InfoBadge>Étudiant sélectionné</InfoBadge>
                        </div>
                        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] text-slate-500 dark:text-slate-400">
                          <span className="inline-flex items-center gap-1.5"><Hash className="h-3 w-3 text-[#a47a35]" />{selectedStudent.matricule}</span>
                          {selectedStudent.level && <span className="inline-flex items-center gap-1.5"><GraduationCap className="h-3 w-3 text-[#a47a35]" />{selectedStudent.level}</span>}
                          {selectedStudent.parcours && <span className="inline-flex items-center gap-1.5"><BookMarked className="h-3 w-3 text-[#a47a35]" />{selectedStudent.parcours}</span>}
                          {selectedStudent.email && <span className="inline-flex items-center gap-1.5"><FileText className="h-3 w-3 text-[#a47a35]" />{selectedStudent.email}</span>}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                <div>
                  <div className="mb-4 flex items-center gap-2 border-b border-[#eeeae1] pb-3 dark:border-slate-800">
                    <GraduationCap className="h-4 w-4 text-[#a47a35]" />
                    <h3 className="text-[11px] font-bold uppercase tracking-wider text-[#24374b] dark:text-slate-200">
                      Parcours académique
                    </h3>
                  </div>

                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    {/* Niveau */}
                    <div className="min-w-0">
                      <FieldLabel htmlFor="field-level" icon={GraduationCap}>Niveau *</FieldLabel>
                      <select
                        id="field-level"
                        {...register('level', { required: 'Requis' })}
                        className={`h-12 w-full appearance-none border border-[#dedbd2] bg-white px-3 text-xs font-medium text-[#24374b] transition-colors hover:border-[#b58b45] focus:border-[#b58b45] focus:outline-none focus:ring-2 focus:ring-[#b58b45]/15 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 ${selectedStudent ? 'pointer-events-none bg-[#fbfaf7] dark:bg-slate-800 opacity-80' : ''}`}
                      >
                        <option value="">— Sélectionner —</option>
                        {LEVELS.map((l) => (
                          <option key={l.value} value={l.value}>{l.label}</option>
                        ))}
                      </select>
                      <FieldError>{errors.level?.message}</FieldError>
                    </div>

                    {/* Parcours */}
                    <div className="min-w-0">
                      <FieldLabel htmlFor="field-parcours" icon={BookMarked}>Parcours *</FieldLabel>
                      <select
                        id="field-parcours"
                        {...register('parcours', { required: 'Requis' })}
                        className={`h-12 w-full appearance-none border border-[#dedbd2] bg-white px-3 text-xs font-medium text-[#24374b] transition-colors hover:border-[#b58b45] focus:border-[#b58b45] focus:outline-none focus:ring-2 focus:ring-[#b58b45]/15 disabled:cursor-not-allowed disabled:bg-[#f7f5f0] disabled:text-slate-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:disabled:bg-slate-800 ${selectedStudent ? 'pointer-events-none bg-[#fbfaf7] dark:bg-slate-800 opacity-80' : ''}`}
                        disabled={!selectedLevel}
                      >
                        <option value="">
                          {selectedLevel ? '— Sélectionner —' : "— Choisir un niveau d'abord —"}
                        </option>
                        {availableParcours.map((pValue) => {
                          const p = PARCOURS.find((x) => x.value === pValue)
                          return <option key={pValue} value={pValue}>{p?.label || pValue}</option>
                        })}
                      </select>
                      <FieldError>{errors.parcours?.message}</FieldError>
                      
                      {selectedStudent && (
                        <p className="mt-2 flex items-center gap-1.5 text-[10px] font-medium text-emerald-600 dark:text-emerald-400">
                          <CheckCircle2 className="h-3 w-3" />
                          Rempli automatiquement selon le dossier étudiant.
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </Card>

            <Card className="!overflow-hidden !rounded-none !border !border-[#dedbd2] !bg-white !p-0 !shadow-sm dark:!border-slate-800 dark:!bg-slate-900">
              <div className="border-b border-[#dedbd2] bg-[#fbfaf7] px-4 py-4 dark:border-slate-800 dark:bg-slate-950/50 sm:px-5">
                <SectionHeader icon={GraduationCap} title="Informations académiques" description="Détails du cursus et de la délivrance de l'attestation." />
              </div>
              <div className="p-4 sm:p-5">
                <div className="mb-4 flex items-center gap-2 border-b border-[#eeeae1] pb-3 dark:border-slate-800">
                  <FileText className="h-4 w-4 text-[#a47a35]" />
                  <h3 className="text-[11px] font-bold uppercase tracking-wider text-[#24374b] dark:text-slate-200">
                    Détails de l'attestation
                  </h3>
                </div>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <Input label="Année académique *" placeholder="2025-2026" icon={Calendar} {...register('academicYear', { required: 'Requis' })} error={errors.academicYear?.message} />
                  <Input label="Établissement *" placeholder="iTEAM UNIVERSITY" icon={Building2} {...register('establishment', { required: 'Requis' })} error={errors.establishment?.message} />
                  <Input label="Date de délivrance" type="date" icon={Calendar} {...register('issueDate')} />
                  <Input label="Diplôme" placeholder="Licence en Informatique" icon={FileText} {...register('diploma')} />
                  <Input label="Domaine" placeholder="Sciences de l'Ingénieur" icon={Hash} {...register('domaine')} />
                  <Input label="Mention" placeholder="Bien" icon={BadgeCheck} {...register('mention')} />
                  <Input label="Mention (ligne)" placeholder="Informatique" icon={GraduationCap} {...register('mention1')} />
                  <Input label="Nom du Directeur" placeholder="Le Directeur" icon={User} {...register('directorName')} />
                  <Input label="Nom du Président" placeholder="Le Président" icon={User} {...register('presidentName')} />
                </div>
              </div>
            </Card>

            <div className="sticky bottom-4 z-10">
              <div className="border border-[#dedbd2] border-t-2 border-t-[#b58b45] bg-white p-4 shadow-lg dark:border-slate-800 dark:border-t-[#b58b45] dark:bg-slate-900">
                <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
                  <div className="flex items-start gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                    <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#a47a35]" />
                    <span>
                      {isDirty ? (
                        <span className="font-semibold text-amber-600 dark:text-amber-400">
                          Modifications non enregistrées
                        </span>
                      ) : (
                        <span>Remplissez les champs requis pour créer le brouillon.</span>
                      )}
                    </span>
                  </div>
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                    <Button type="button" variant="secondary" onClick={handleCancel} disabled={mutation.isPending} className="!h-10 !w-full !rounded-none !border-[#dedbd2] !bg-white !text-[#24374b] hover:!border-[#b58b45] hover:!bg-[#f8f3e8] dark:!border-slate-700 dark:!bg-slate-900 dark:!text-slate-300 sm:!w-auto">
                      Annuler
                    </Button>
                    <Button type="submit" loading={mutation.isPending} disabled={mutation.isPending} className="!h-10 !w-full !rounded-none !border-[#d8b779] !bg-[#d8b779] !px-4 !text-xs !font-bold !text-[#19324e] hover:!bg-[#e5ca91] sm:!w-auto">
                      <Save className="h-4 w-4" />
                      Enregistrer le brouillon
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </form>
        </div>

        <aside className="min-w-0 space-y-4 lg:sticky lg:top-6 lg:self-start">
          <Card className="!overflow-hidden !rounded-none !border !border-[#dedbd2] !bg-white !p-0 !shadow-sm dark:!border-slate-800 dark:!bg-slate-900">
            <div className="border-b border-[#dedbd2] bg-[#fbfaf7] px-4 py-4 dark:border-slate-800 dark:bg-slate-950/50">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center border border-[#b58b45]/30 bg-[#f0ece2] text-[#a47a35] dark:bg-slate-800 dark:text-[#d8b779]">
                  <FileText className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-[#24374b] dark:text-white">Récapitulatif</h3>
                  <p className="mt-1 text-[10px] text-slate-500 dark:text-slate-400">Informations du brouillon</p>
                </div>
              </div>
            </div>
            <div className="space-y-3 p-4">
              <SummaryItem icon={User} label="Identité étudiant" desc={selectedStudent ? `${selectedStudent.firstName} ${selectedStudent.lastName} · ${selectedStudent.matricule}` : 'Aucun étudiant sélectionné'} />
              <SummaryItem icon={GraduationCap} label="Niveau" desc={selectedLevelLabel} />
              <SummaryItem icon={BookMarked} label="Parcours" desc={selectedParcoursLabel} />
              <SummaryItem icon={Fingerprint} label="Signature Ed25519" desc="Après validation de l'attestation" />
            </div>
            <div className="border-t border-[#dedbd2] bg-[#fbfaf7] px-4 py-4 dark:border-slate-800 dark:bg-slate-950/50">
              <div className="flex items-center gap-2 text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                <Clock className="h-3.5 w-3.5 text-[#a47a35]" />
                Brouillon à créer
              </div>
              <div className="mt-3">
                <span className="inline-flex items-center gap-2 border border-[#b58b45]/40 bg-[#f8f3e8] px-2.5 py-1.5 text-[10px] font-bold uppercase tracking-wider text-[#8b7652] dark:border-[#b58b45]/30 dark:bg-slate-800 dark:text-[#d8b779]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#b58b45]" />
                  DRAFT
                </span>
              </div>
            </div>
          </Card>
        </aside>
      </div>
    </div>
  )
}