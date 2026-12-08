import { useEffect, useId, useMemo } from 'react'

/** Captura o elige una foto, con vista previa. */
export function PhotoInput({
  value,
  onChange,
  label = 'Foto (opcional)',
}: {
  value: File | null
  onChange: (file: File | null) => void
  label?: string
}) {
  const id = useId()
  const preview = useMemo(() => (value ? URL.createObjectURL(value) : null), [value])
  useEffect(() => () => {
    if (preview) URL.revokeObjectURL(preview)
  }, [preview])

  return (
    <div className="flex flex-col gap-2">
      <span className="font-bold">{label}</span>
      {preview ? (
        <div className="relative">
          <img src={preview} alt="Vista previa de la foto" className="max-h-64 w-full rounded-xl object-cover" />
          <button
            type="button"
            onClick={() => onChange(null)}
            className="absolute right-2 top-2 min-h-10 rounded-lg bg-surface/90 px-3 font-bold"
          >
            Quitar
          </button>
        </div>
      ) : (
        <label
          htmlFor={id}
          className="flex min-h-24 cursor-pointer items-center justify-center rounded-xl border-2 border-dashed border-line bg-surface font-bold text-brand-700"
        >
          Tomar o elegir foto
        </label>
      )}
      <input
        id={id}
        type="file"
        accept="image/*"
        capture="environment"
        className="sr-only"
        onChange={(e) => onChange(e.target.files?.[0] ?? null)}
      />
    </div>
  )
}
