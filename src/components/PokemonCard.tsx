import { Link } from 'react-router-dom'
import type { PokemonDetails } from '../types/pokemon'
import { formatPokemonId, getPokemonImage } from '../utils/pokemon'
import { TypeBadge } from './TypeBadge'

export function PokemonCard({ pokemon }: { pokemon: PokemonDetails }) {
  return (
    <Link className="pokemon-card" to={`/pokemon/${pokemon.name}`}>
      <span className="card-number">{formatPokemonId(pokemon.id)}</span>
      <div className="card-art"><img src={getPokemonImage(pokemon) ?? '/pokeball.svg'} alt={pokemon.name} loading="lazy" /></div>
      <div className="card-info"><h2>{pokemon.name}</h2><div className="type-list">{pokemon.types.map(({ type }) => <TypeBadge key={type.name} name={type.name} />)}</div></div>
    </Link>
  )
}
