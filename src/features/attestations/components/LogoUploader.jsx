import { useRef } from 'react'
import { Upload, X } from 'lucide-react'

export default function LogoUploader({
  label,
  currentUrl,
  onChange,
  onClear,
}) {
  const inputRef = useRef(null)

  const handleFile = (e) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (!file.type.startsWith('image/')) {
      alert('Format image (PNG, JPG, SVG)')
      return
    }

    if (file.size > 2 * 1024 * 1024) {
      alert('Taille de image inferieur 2 MB')
      return
    }

    const reader = new FileReader()
    reader.onload = (ev) => {
      onChange(ev.target.result)
    }
    reader.readAsDataURL(file)

    e.target.value = ''
  }

  return (
    <div className="space-y-2">
      <label className="text-[10px] font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-widest">
        {label}
      </label>

      {currentUrl ? (
        <div className="relative group w-24 h-24 rounded-xl border-2 border-gray-200 dark:border-dark-700 bg-white dark:bg-dark-900 p-2 flex items-center justify-center">
          <img
            src={currentUrl}
            alt="Preview"
            className="max-w-full max-h-full object-contain"
          />
          <button
            type="button"
            onClick={onClear}
            className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-red-500 hover:bg-red-600 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition shadow-lg"
            title="Supprimer"
          >
            <X className="h-3 w-3" />
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="w-24 h-24 rounded-xl border-2 border-dashed border-gray-300 dark:border-dark-700 hover:border-primary-500 dark:hover:border-primary-500 transition flex flex-col items-center justify-center gap-1 text-gray-400 dark:text-dark-500 hover:text-primary-600 dark:hover:text-primary-400 bg-white dark:bg-dark-900"
        >
          <Upload className="h-5 w-5" />
          <span className="text-[10px] font-medium">Upload</span>
        </button>
      )}

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        onChange={handleFile}
        className="hidden"
      />
    </div>
  )
}