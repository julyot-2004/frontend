// src/features/students/pages/DuplicateStudentModal.jsx
import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Copy, Hash, X, Info } from 'lucide-react'
import toast from 'react-hot-toast'
import Modal from '@/components/ui/Modal.jsx'
import Input from '@/components/ui/Input.jsx'
import Button from '@/components/ui/Button.jsx'
import { studentApi } from '@/services/student.api'
import { useSound } from '@/hooks/useSound'

// ═══════════════════════════════════════════════════════════════
// VALIDATION
// ═══════════════════════════════════════════════════════════════

const schema = z.object({
  matricule: z.string().min(3, 'Au moins 3 caractères'),
})

const EMPTY = { matricule: '' }

// ═══════════════════════════════════════════════════════════════
// MODAL
// ═══════════════════════════════════════════════════════════════

export default function DuplicateStudentModal({ open, onClose, student }) {
  const queryClient = useQueryClient()
  const { play } = useSound()

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: EMPTY,
  })

  // Pré-remplir avec un matricule suggéré
  useEffect(() => {
    if (!open || !student) return
    const suffix = String(Date.now()).slice(-5)
    reset({
      matricule: `${student.matricule}-C${suffix}`,
    })
  }, [open, student, reset])

  const mutation = useMutation({
    mutationFn: (data) => studentApi.duplicate(student.id, data.matricule),
    onSuccess: () => {
      play('success')
      toast.success('Étudiant dupliqué ✅')
      queryClient.invalidateQueries({ queryKey: ['students'] })
      onClose()
    },
    onError: (err) => {
      play('error')
      toast.error(
        err.response?.data?.message || 'Erreur lors de la duplication'
      )
    },
  })

  const onSubmit = (data) => mutation.mutate(data)

  const handleClose = () => {
    if (mutation.isPending) return
    play('click')
    onClose()
  }

  if (!student) return null

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title="Dupliquer l'étudiant"
      size="md"
      footer={
        <>
          <Button
            variant="secondary"
            type="button"
            onClick={handleClose}
            disabled={mutation.isPending}
          >
            <X className="h-4 w-4" />
            Annuler
          </Button>
          <Button
            type="submit"
            form="duplicate-form"
            loading={mutation.isPending}
          >
            <Copy className="h-4 w-4" />
            Dupliquer
          </Button>
        </>
      }
    >
      <form
        id="duplicate-form"
        onSubmit={handleSubmit(onSubmit)}
        className="space-y-5"
      >
        {/* ═══════════════════════════════════════════════════════ */}
        {/* SOURCE                                                  */}
        {/* ═══════════════════════════════════════════════════════ */}
        <div className="rounded-2xl border border-indigo-200/70 dark:border-indigo-900/50 bg-indigo-50/60 dark:bg-indigo-500/[0.06] p-4">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-md shadow-indigo-500/25">
              <Copy className="h-4 w-4" strokeWidth={2.2} />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[11px] font-semibold uppercase tracking-widest text-indigo-700 dark:text-indigo-300">
                Source
              </p>
              <p className="mt-1 text-[13.5px] font-semibold text-indigo-900 dark:text-indigo-200 truncate">
                {student.firstName} {student.lastName}
              </p>
              <p className="mt-0.5 font-mono text-[11.5px] text-indigo-700/80 dark:text-indigo-400 truncate">
                {student.matricule}
              </p>
              {student.formation && (
                <p className="mt-0.5 text-[11.5px] text-indigo-600/80 dark:text-indigo-400 truncate">
                  {student.formation}
                  {student.level ? ` · ${student.level}` : ''}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* ═══════════════════════════════════════════════════════ */}
        {/* NOUVEAU MATRICULE                                       */}
        {/* ═══════════════════════════════════════════════════════ */}
        <Input
          label="Nouveau matricule *"
          placeholder="STU-2026-0002"
          icon={Hash}
          error={errors.matricule?.message}
          autoFocus
          {...register('matricule')}
        />

        {/* ═══════════════════════════════════════════════════════ */}
        {/* INFO                                                    */}
        {/* ═══════════════════════════════════════════════════════ */}
        <div className="flex gap-2.5 rounded-xl bg-gray-50/80 dark:bg-dark-800/40 p-3">
          <Info className="h-4 w-4 shrink-0 text-gray-400 dark:text-dark-500 mt-0.5" />
          <p className="text-[11.5px] text-gray-500 dark:text-gray-400 leading-relaxed">
            Le nouvel étudiant aura les mêmes informations
            (nom, formation, niveau…) mais un{' '}
            <span className="font-semibold text-gray-700 dark:text-gray-300">
              matricule différent
            </span>
            . L'email n'est pas copié pour éviter les doublons.
          </p>
        </div>
      </form>
    </Modal>
  )
}