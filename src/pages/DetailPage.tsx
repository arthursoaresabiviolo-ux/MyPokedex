import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { EmptyState, ErrorState, LoadingState } from '../components/States'
import { TypeBadge } from '../components/TypeBadge'
import { ThemeToggle } from '../components/ThemeToggle'
import { fetchEvolutionChain, fetchPokemon, fetchPokemonSpecies } from '../services/pokemonApi'
import type { EvolutionEntry, PokemonDetails } from '../types/pokemon'
import { flattenEvolutionChain, formatPokemonId, getPokemonImage, getPokemonShinyImage, groupEvolutionStages } from '../utils/pokemon'

const statLabels: Record<string, string> = { hp: 'HP', attack: 'Attack', defense: 'Defense', 'special-attack': 'Sp. Atk', 'special-defense': 'Sp. Def', speed: 'Speed' }

export function DetailPage() {
  const { name = '' } = useParams()
  const [pokemon, setPokemon] = useState<PokemonDetails | null>(null)
  const [description, setDescription] = useState('')
  const [evolutions, setEvolutions] = useState<EvolutionEntry[]>([])
  const [showShiny, setShowShiny] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // useEffect coordinates the dependent API flow: Pokémon, species, then its evolution chain.
  useEffect(() => {
    let active = true
    async function loadDetails() {
      try {
        await Promise.resolve()
        if (!active) return
        setLoading(true); setError(''); setPokemon(null); setEvolutions([])
        const details = await fetchPokemon(name)
        const species = await fetchPokemonSpecies(details.id)
        const entry = species.flavor_text_entries.find((item) => item.language.name === 'en')
        const chain = await fetchEvolutionChain(species.evolution_chain.url)
        if (active) {
          setPokemon(details)
          setDescription(entry?.flavor_text.replace(/[\n\f]/g, ' ') ?? 'No Pokédex description is available.')
          setEvolutions(flattenEvolutionChain(chain.chain))
        }
      } catch {
        if (active) setError(`We could not find “${name}”. Check the spelling and try again.`)
      } finally { if (active) setLoading(false) }
    }
    void loadDetails()
    return () => { active = false }
  }, [name])

  if (loading) return <main className="page-shell detail-shell"><header className="topbar"><Link to="/" className="brand"><img src="/pokeball.svg" alt="" /><span>Pokédex</span></Link><ThemeToggle /></header><LoadingState label="Loading Pokémon details..." /></main>
  if (error || !pokemon) return <main className="page-shell detail-shell"><header className="topbar"><Link to="/" className="brand"><img src="/pokeball.svg" alt="" /><span>Pokédex</span></Link><ThemeToggle /></header>{error ? <ErrorState message={error} /> : <EmptyState title="Pokémon unavailable" message="Return to the Pokédex to keep exploring." />}<Link className="back-link" to="/">← Back to Pokédex</Link></main>

  return <main className="page-shell detail-shell">
    <header className="topbar"><Link to="/" className="brand"><img src="/pokeball.svg" alt="" /><span>Pokédex</span></Link><div className="topbar-actions"><Link className="back-link" to="/">← All Pokémon</Link><ThemeToggle /></div></header>
    <section className="detail-hero"><div className="detail-copy"><p className="eyebrow">{formatPokemonId(pokemon.id)} · POKÉMON</p><h1>{pokemon.name}</h1><div className="type-list">{pokemon.types.map(({ type }) => <TypeBadge key={type.name} name={type.name} />)}</div><p className="description">{description}</p><div className="physical"><div><span>Height</span><strong>{(pokemon.height / 10).toFixed(1)} m</strong></div><div><span>Weight</span><strong>{(pokemon.weight / 10).toFixed(1)} kg</strong></div><div><span>Abilities</span><strong>{pokemon.abilities.map(({ ability }) => ability.name.replace('-', ' ')).join(', ')}</strong></div></div></div><div className="detail-art"><span className="detail-id">{formatPokemonId(pokemon.id)}</span><img src={showShiny ? getPokemonShinyImage(pokemon) ?? getPokemonImage(pokemon) ?? '/pokeball.svg' : getPokemonImage(pokemon) ?? '/pokeball.svg'} alt={`${pokemon.name}${showShiny ? ' shiny' : ''}`} /><button className={`shiny-toggle${showShiny ? ' is-active' : ''}`} type="button" onClick={() => setShowShiny((current) => !current)} aria-pressed={showShiny}><span aria-hidden="true">✦</span>{showShiny ? 'Shiny version' : 'View shiny'}</button></div></section>
    <section className="detail-lower"><div className="stats-panel"><p className="eyebrow">BY THE NUMBERS</p><h2>Base stats</h2><div className="stats-list">{pokemon.stats.map(({ base_stat, stat }) => <div className="stat-row" key={stat.name}><span>{statLabels[stat.name] ?? stat.name}</span><strong>{base_stat}</strong><div className="stat-track"><span style={{ width: `${Math.min((base_stat / 180) * 100, 100)}%` }} /></div></div>)}</div></div><div className="evolution-panel"><p className="eyebrow">THE JOURNEY</p><h2>Evolution chain</h2>{evolutions.length ? <div className="evolution-stages">{groupEvolutionStages(evolutions).map((stage, stageIndex, allStages) => <div className="evolution-stage" key={stageIndex}><div className="evolution-stage-items">{stage.map((item) => <Link className={`evolution-item${item.name === pokemon.name ? ' is-current' : ''}`} to={`/pokemon/${item.name}`} key={`${item.id}-${item.name}`}><div className="evolution-art"><img src={item.image ?? '/pokeball.svg'} alt={item.name} loading="lazy" /></div><span>{item.name}</span><small>{formatPokemonId(item.id)}</small></Link>)}</div>{stageIndex < allStages.length - 1 && <span className="evolution-arrow" aria-hidden="true">→</span>}</div>)}</div> : <p className="muted">No evolution data available.</p>}</div></section>
    <footer className="footer"><span>Made for curious trainers.</span><span>Data provided by PokéAPI</span></footer>
  </main>
}
