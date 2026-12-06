export function LoadingState({ label = 'Loading Pokémon...' }: { label?: string }) {
  return <div className="state-panel" role="status"><span className="spinner" /><p>{label}</p></div>
}

export function ErrorState({ message }: { message: string }) {
  return <div className="state-panel error-state" role="alert"><span className="state-icon">!</span><h2>Something went wrong</h2><p>{message}</p></div>
}

export function EmptyState({ title, message }: { title: string; message: string }) {
  return <div className="state-panel"><span className="state-icon">⌕</span><h2>{title}</h2><p>{message}</p></div>
}
