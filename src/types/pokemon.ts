// These interfaces describe only the PokéAPI fields used by the application.
export interface PokemonListResponse {
  count: number
  next: string | null
  previous: string | null
  results: Array<{ name: string; url: string }>
}

export interface PokemonType {
  slot: number
  type: { name: string; url: string }
}

export interface PokemonStat {
  base_stat: number
  stat: { name: string; url: string }
}

export interface PokemonAbility {
  ability: { name: string; url: string }
  is_hidden: boolean
}

export interface PokemonDetails {
  id: number
  name: string
  height: number
  weight: number
  sprites: {
    front_default: string | null
    front_shiny: string | null
    other?: { 'official-artwork'?: { front_default: string | null; front_shiny: string | null } }
  }
  types: PokemonType[]
  stats: PokemonStat[]
  abilities: PokemonAbility[]
}

export interface PokemonSpecies {
  flavor_text_entries: Array<{ flavor_text: string; language: { name: string } }>
  evolution_chain: { url: string }
}

export interface EvolutionNode {
  species: { name: string; url: string }
  evolves_to: EvolutionNode[]
}

export interface EvolutionChainResponse {
  chain: EvolutionNode
}

export interface EvolutionEntry {
  name: string
  id: number
  image: string | null
  stage: number
}
