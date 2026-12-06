import { useEffect, useState } from 'react'
import { EmptyState, ErrorState } from '../components/States'
import { PokemonCard } from '../components/PokemonCard'
import { ThemeToggle } from '../components/ThemeToggle'
import { fetchFilteredPokemonPage, fetchPokemonPage, fetchTypeNames } from '../services/pokemonApi'
import type { PokemonDetails } from '../types/pokemon'

export function HomePage() {
  const [pokemon, setPokemon] = useState<PokemonDetails[]>([])
  const [types, setTypes] = useState<string[]>([])
  const [query, setQuery] = useState('')
  const [debouncedQuery, setDebouncedQuery] = useState('')
  const [selectedType, setSelectedType] = useState('')
  const [offset, setOffset] = useState(0)
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Delay API work until typing pauses, keeping search responsive without fetching on every keystroke.
  useEffect(() => {
    const timeoutId = window.setTimeout(() => setDebouncedQuery(query), 250)
    return () => window.clearTimeout(timeoutId)
  }, [query])

  // Effects load the current result page and type options; cleanup ignores stale responses.
  useEffect(() => {
    let active = true
    async function loadPage() {
      await Promise.resolve()
      if (!active) return
      setLoading(true)
      setError('')
      try {
        const hasFilters = Boolean(debouncedQuery.trim() || selectedType)
        const page = hasFilters
          ? await fetchFilteredPokemonPage(debouncedQuery, selectedType, offset)
          : await fetchPokemonPage(offset)
        if (active) { setPokemon(page.pokemon); setTotal(page.count) }
      } catch {
        if (active) setError('We could not load Pokémon. Check your connection and try again.')
      } finally { if (active) setLoading(false) }
    }
    void loadPage()
    return () => { active = false }
  }, [offset, debouncedQuery, selectedType])

  useEffect(() => { fetchTypeNames().then(setTypes).catch(() => setTypes([])) }, [])

  return <main className="page-shell">
    <header className="topbar"><a href="/" className="brand"><img src="/pokeball.svg" alt="" /><span>Pokédex</span></a><div className="topbar-actions"><span className="topbar-note">Gotta catch ’em all</span><ThemeToggle /></div></header>
    <section className="hero"><div><p className="eyebrow">THE COMPLETE FIELD GUIDE</p><h1>Discover your next<br /><span>favorite Pokémon.</span></h1><p className="hero-copy">Explore the world of Pokémon, one discovery at a time.</p></div><div className="hero-orb" aria-hidden="true"><img src="/pokeball.svg" alt="" /></div></section>
    <section className="catalog" aria-label="Pokémon catalog">
      <div className="catalog-heading"><div><p className="eyebrow">THE POKÉDEX</p><h2>Pokémon <span className="result-count">{total.toLocaleString('en-US')}</span></h2></div><div className="filters">
        <label className="search-box"><span aria-hidden="true">⌕</span><input aria-label="Search by name or ID" placeholder="Search by name or ID..." value={query} onChange={(event) => { setQuery(event.target.value); setOffset(0) }} /></label>
        <select aria-label="Filter by type" value={selectedType} onChange={(event) => { setSelectedType(event.target.value); setOffset(0) }}><option value="">All types</option>{types.map((type) => <option key={type} value={type}>{type[0].toUpperCase() + type.slice(1)}</option>)}</select>
      </div></div>
      {loading ? <div className="pokemon-grid">{Array.from({ length: 8 }, (_, index) => <div className="skeleton-card" key={index}><div /><span /><span /></div>)}</div> : error ? <ErrorState message={error} /> : pokemon.length === 0 ? <EmptyState title="No Pokémon found" message="Try a different name, ID, or type." /> : <div className="pokemon-grid">{pokemon.map((item) => <PokemonCard key={item.id} pokemon={item} />)}</div>}
      <div className="pagination"><span>Showing {total === 0 ? 0 : offset + 1}–{Math.min(offset + pokemon.length, total)} of {total.toLocaleString('en-US')}</span><div><button type="button" disabled={offset === 0 || loading} onClick={() => setOffset(Math.max(0, offset - 20))}>← Previous</button><button type="button" disabled={offset + 20 >= total || loading} onClick={() => setOffset(offset + 20)}>Next →</button></div></div>
    </section>
    <footer className="footer"><span>Made for curious trainers.</span><span>Data provided by PokéAPI</span></footer>
  </main>
}
