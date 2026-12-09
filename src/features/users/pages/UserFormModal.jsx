import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { User, Mail, Lock, Shield, UserCog } from 'lucide-react'
import toast from 'react-hot-toast'
import Modal from '@/components/ui/Modal.jsx'
import Input from '@/components/ui/Input.jsx'
import Button from '@/components/ui/Button.jsx'
import { userApi, ROLES, STATUSES } from '@/services/user.api'

// ═══════════════════════════════════════════════════════════════
// Validation — ✅ mifanaraka amin'ny validator backend
// ═══════════════════════════════════════════════════════════════
const baseSchema = {
  firstName: z.string().min(2, 'Au moins 2 caractères'),
  lastName:  z.string().min(2, 'Au moins 2 caractères'),
  email:     z.string().email('Email invalide'),
  role:      z.enum(['ADMIN', 'VERIFIER']),
  status:    z.enum(['ACTIVE', 'INACTIVE', 'SUSPENDED']),
}

const createSchema = z.object({
  ...baseSchema,
  password: z.string().min(6, 'Au moins 6 caractères'),
})

const updateSchema = z.object({
  ...baseSchema,
  password: z.string().optional().or(z.literal('')),
})

const EMPTY_VALUES = {
  firstName: '',
  lastName:  '',
  email:     '',
  role:      'ADMIN',
  status:    'ACTIVE',
  password:  '',
}

export default function UserFormModal({ open, onClose, user = null }) {
  const isEdit = !!user
  const queryClient = useQueryClient()

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(isEdit ? updateSchema : createSchema),
    defaultValues: EMPTY_VALUES,
  })

  useEffect(() => {
    if (!open) return
    if (user) {
      reset({
        firstName: user.firstName || '',
        lastName:  user.lastName  || '',
        email:     user.email     || '',
        role:      user.role      || 'ADMIN',
        status:    user.status    || 'ACTIVE',
        password:  '',
      })
    } else {
      reset(EMPTY_VALUES)
    }
  }, [open, user, reset])

  const mutation = useMutation({
    mutationFn: (data) => {
      // Raha modification ary tsy nasiana mot de passe vaovao → esorina
      const payload = { ...data }
      if (isEdit && !payload.password) delete payload.password
      return isEdit
        ? userApi.update(user.id, payload)
        : userApi.create(payload)
    },
    onSuccess: () => {
      toast.success(isEdit ? 'Utilisateur modifié ✅' : 'Utilisateur ajouté ✅')
      queryClient.invalidateQueries({ queryKey: ['users'] })
      onClose()
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || 'Une erreur est survenue')
    },
  })

  const onSubmit = (data) => mutation.mutate(data)

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEdit ? "Modifier l'utilisateur" : 'Ajouter un utilisateur'}
      size="lg"
      footer={
        <>
          <Button variant="secondary" type="button" onClick={onClose}>
            Annuler
          </Button>
          <Button type="submit" form="user-form" loading={mutation.isPending}>
            {isEdit ? 'Enregistrer' : "Ajouter l'utilisateur"}
          </Button>
        </>
      }
    >
      <form id="user-form" onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {/* ---------- Identité ---------- */}
        <div>
          <h4 className="text-[11px] font-semibold text-gray-500 dark:text-gray-400 mb-2.5 uppercase tracking-widest">
            Identité
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <Input
              label="Nom *"
              placeholder="RANDRIA"
              icon={User}
              error={errors.lastName?.message}
              {...register('lastName')}
            />
            <Input
              label="Prénom *"
              placeholder="Rado"
              icon={User}
              error={errors.firstName?.message}
              {...register('firstName')}
            />
            <Input
              label="Email *"
              type="email"
              placeholder="utilisateur@etablissement.mg"
              icon={Mail}
              error={errors.email?.message}
              {...register('email')}
            />
          </div>
        </div>

        {/* ---------- Rôle & Statut ---------- */}
        <div className="pt-3 border-t border-gray-100 dark:border-dark-800">
          <h4 className="text-[11px] font-semibold text-gray-500 dark:text-gray-400 mb-2.5 uppercase tracking-widest">
            Rôle & Statut
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className="label-base">
                <Shield className="inline h-3.5 w-3.5 mr-1 -mt-0.5" />
                Rôle *
              </label>
              <select {...register('role')} className="input-base">
                {ROLES.map((r) => (
                  <option key={r.value} value={r.value}>
                    {r.label}
                  </option>
                ))}
              </select>
              {errors.role && (
                <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                  {errors.role.message}
                </p>
              )}
            </div>

            <div>
              <label className="label-base">
                <UserCog className="inline h-3.5 w-3.5 mr-1 -mt-0.5" />
                Statut *
              </label>
              <select {...register('status')} className="input-base">
                {STATUSES.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </select>
              {errors.status && (
                <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                  {errors.status.message}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* ---------- Sécurité ---------- */}
        <div className="pt-3 border-t border-gray-100 dark:border-dark-800">
          <h4 className="text-[11px] font-semibold text-gray-500 dark:text-gray-400 mb-2.5 uppercase tracking-widest">
            Sécurité
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <Input
              label={isEdit ? 'Nouveau mot de passe' : 'Mot de passe *'}
              type="password"
              placeholder="••••••••"
              icon={Lock}
              error={errors.password?.message}
              {...register('password')}
            />
          </div>
          {isEdit && (
            <p className="mt-2 text-[11px] text-gray-400 dark:text-dark-500">
              Laissez vide pour conserver le mot de passe actuel.
            </p>
          )}
        </div>

        <p className="text-[11px] text-gray-400 dark:text-dark-500">
          * Champs obligatoires
        </p>
      </form>
    </Modal>
  )
}