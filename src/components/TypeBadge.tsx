import type { CSSProperties } from 'react'
import { typeColors } from '../utils/pokemon'

export function TypeBadge({ name }: { name: string }) {
  return <span className="type-badge" style={{ '--type-color': typeColors[name] ?? '#8b8b8b' } as CSSProperties}>{name}</span>
}
