import type { EvolutionChainResponse, PokemonDetails, PokemonListResponse, PokemonSpecies } from '../types/pokemon'
import { getPokemonIdFromUrl } from '../utils/pokemon'

const API_BASE = 'https://pokeapi.co/api/v2'
let pokemonIndexPromise: Promise<PokemonListResponse> | undefined

async function fetchJson<T>(url: string): Promise<T> {
  const response = await fetch(url)
  if (!response.ok) throw new Error(`PokéAPI request failed (${response.status})`)
  return response.json() as Promise<T>
}

export async function fetchPokemonPage(offset: number): Promise<{ count: number; pokemon: PokemonDetails[] }> {
  const page = await fetchJson<PokemonListResponse>(`${API_BASE}/pokemon?limit=20&offset=${offset}`)
  // The list endpoint has names and URLs only, so fetch each entry's detail concurrently.
  const pokemon = await Promise.all(page.results.map((entry) => fetchJson<PokemonDetails>(entry.url)))
  return { count: page.count, pokemon }
}

export function fetchPokemon(name: string): Promise<PokemonDetails> {
  return fetchJson<PokemonDetails>(`${API_BASE}/pokemon/${encodeURIComponent(name.toLowerCase())}`)
}

export async function fetchPokemonSpecies(id: number): Promise<PokemonSpecies> {
  return fetchJson<PokemonSpecies>(`${API_BASE}/pokemon-species/${id}`)
}

export function fetchEvolutionChain(url: string): Promise<EvolutionChainResponse> {
  return fetchJson<EvolutionChainResponse>(url)
}

export async function fetchTypeNames(): Promise<string[]> {
  const response = await fetchJson<{ results: Array<{ name: string }> }>(`${API_BASE}/type`)
  return response.results.map((type) => type.name).filter((name) => name !== 'unknown' && name !== 'shadow')
}

async function fetchPokemonIndex(): Promise<PokemonListResponse> {
  // Cache the lightweight global index so searches work beyond the visible page.
  pokemonIndexPromise ??= fetchJson<PokemonListResponse>(`${API_BASE}/pokemon?limit=2000&offset=0`)
  return pokemonIndexPromise
}

export async function fetchFilteredPokemonPage(
  query: string,
  selectedType: string,
  offset: number,
): Promise<{ count: number; pokemon: PokemonDetails[] }> {
  const index = await fetchPokemonIndex()
  let names = index.results

  if (selectedType) {
    const typeResponse = await fetchJson<{ pokemon: Array<{ pokemon: { name: string } }> }>(`${API_BASE}/type/${selectedType}`)
    const matchingNames = new Set(typeResponse.pokemon.map(({ pokemon }) => pokemon.name))
    names = names.filter(({ name }) => matchingNames.has(name))
  }

  const normalizedQuery = query.trim().toLowerCase().replace(/^#/, '')
  if (normalizedQuery) {
    names = names.filter(({ name, url }) => {
      const id = getPokemonIdFromUrl(url)
      return name.includes(normalizedQuery) || String(id) === normalizedQuery
    })
  }

  const results = names.slice(offset, offset + 20)
  // The index contains names and URLs only, so load the visible matching details concurrently.
  const pokemon = await Promise.all(results.map(({ url }) => fetchJson<PokemonDetails>(url)))
  return { count: names.length, pokemon }
}
