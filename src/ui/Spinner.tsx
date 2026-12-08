export function Spinner({ label = 'Cargando…' }: { label?: string }) {
  return (
    <div role="status" className="flex items-center justify-center gap-3 p-6 text-muted">
      <span className="size-5 animate-spin rounded-full border-2 border-line border-t-brand-700" />
      <span>{label}</span>
    </div>
  )
}
