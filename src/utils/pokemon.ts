import type { EvolutionEntry, EvolutionNode, PokemonDetails } from '../types/pokemon'

// Keep type colors in one place so cards and detail badges stay consistent.
export const typeColors: Record<string, string> = {
  normal: '#a8a77a', fire: '#ee8130', water: '#6390f0', electric: '#f7d02c',
  grass: '#7ac74c', ice: '#96d9d6', fighting: '#c22e28', poison: '#a33ea1',
  ground: '#e2bf65', flying: '#a98ff3', psychic: '#f95587', bug: '#a6b91a',
  rock: '#b6a136', ghost: '#735797', dragon: '#6f35fc', dark: '#705746',
  steel: '#b7b7ce', fairy: '#d685ad',
}

export function formatPokemonId(id: number): string {
  return `#${String(id).padStart(3, '0')}`
}

export function getPokemonImage(pokemon: PokemonDetails): string | null {
  return pokemon.sprites.other?.['official-artwork']?.front_default ?? pokemon.sprites.front_default
}

export function getPokemonShinyImage(pokemon: PokemonDetails): string | null {
  return pokemon.sprites.other?.['official-artwork']?.front_shiny ?? pokemon.sprites.front_shiny
}

export function getPokemonIdFromUrl(url: string): number {
  const match = url.match(/\/(?:pokemon|pokemon-species)\/(\d+)\/?$/)
  return match ? Number(match[1]) : 0
}

// Recursion visits every child node, preserving all branches in an evolution tree.
export function flattenEvolutionChain(node: EvolutionNode, entries: EvolutionEntry[] = [], stage = 0): EvolutionEntry[] {
  const id = getPokemonIdFromUrl(node.species.url)
  entries.push({
    name: node.species.name,
    id,
    image: id ? `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png` : null,
    stage,
  })
  node.evolves_to.forEach((child) => flattenEvolutionChain(child, entries, stage + 1))
  return entries
}

export function groupEvolutionStages(entries: EvolutionEntry[]): EvolutionEntry[][] {
  const stages: EvolutionEntry[][] = []
  entries.forEach((entry) => { (stages[entry.stage] ??= []).push(entry) })
  return stages
}
