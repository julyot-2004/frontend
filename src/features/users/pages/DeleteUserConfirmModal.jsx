import { AlertTriangle } from 'lucide-react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import Modal from '@/components/ui/Modal.jsx'
import Button from '@/components/ui/Button.jsx'
import { userApi } from '@/services/user.api'

export default function DeleteUserConfirmModal({ open, onClose, user }) {
  const queryClient = useQueryClient()

  const mutation = useMutation({
    mutationFn: () => userApi.remove(user.id),
    onSuccess: () => {
      toast.success('Utilisateur supprimé')
      queryClient.invalidateQueries({ queryKey: ['users'] })
      onClose()
    },
    onError: (err) => {
      toast.error(
        err.response?.data?.message || 'Erreur lors de la suppression'
      )
    },
  })

  if (!user) return null

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Confirmer la suppression"
      size="sm"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Annuler
          </Button>
          <Button
            variant="danger"
            loading={mutation.isPending}
            onClick={() => mutation.mutate()}
          >
            Supprimer
          </Button>
        </>
      }
    >
      <div className="flex gap-4">
        <div className="w-12 h-12 rounded-full bg-red-100 dark:bg-red-900/40 flex items-center justify-center flex-shrink-0">
          <AlertTriangle className="h-6 w-6 text-red-600 dark:text-red-400" />
        </div>
        <div>
          <p className="text-sm text-gray-700 dark:text-gray-300">
            Voulez-vous vraiment supprimer l'utilisateur :
          </p>
          <p className="font-semibold text-gray-900 dark:text-gray-100 mt-2">
            {user.firstName} {user.lastName}
          </p>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
            {user.email}
          </p>
          <p className="text-xs text-red-600 dark:text-red-400 mt-3">
            Cette action est irréversible.
          </p>
        </div>
      </div>
    </Modal>
  )
}