# Pokédex

A responsive Pokémon catalog built with React, strict TypeScript, Vite, React Router, and the native Fetch API. It uses PokéAPI v2 for Pokémon data.

## Features

- Browse Pokémon in pages of 20, with name and ID search across the full catalog.
- Filter search results by Pokémon type and paginate through matching results.
- View artwork, types, height, weight, abilities, base stats, and English Pokédex descriptions.
- Explore complete evolution chains, including branching evolutions, with clickable Pokémon artwork.
- Switch between regular and shiny artwork on the Pokémon detail page.
- Switch between light and dark themes; the selected theme is saved in local storage.
- Use dedicated loading, error, and empty states.

## Getting started

```bash
npm create vite@latest pokedex -- --template react-ts
cd pokedex
npm install
npm install react-router-dom
npm run dev
```

To create a production build, run `npm run build`. Deploy the generated `dist` directory to Cloudflare Pages. The `public/_redirects` file contains the SPA fallback required for detail routes.

## Project structure

```text
public/
├── _redirects
└── pokeball.svg
src/
├── assets/                 # Local static assets
├── components/             # Reusable interface components and theme provider
│   ├── PokemonCard.tsx
│   ├── States.tsx
│   ├── ThemeToggle.tsx
│   └── TypeBadge.tsx
├── pages/                  # Route-level screens
│   ├── DetailPage.tsx
│   └── HomePage.tsx
├── services/               # PokéAPI requests and response mapping
│   └── pokemonApi.ts
├── types/                  # TypeScript interfaces for API data
│   └── pokemon.ts
├── utils/                   # Formatting, image, type-color, and evolution helpers
│   └── pokemon.ts
├── App.css
├── index.css
└── main.tsx
```

## Data flow

The home page loads a 20-item API page for normal browsing. Search and type filtering use a cached catalog index to find matches across the full Pokédex, then request details for the visible results. The detail page loads the Pokémon, its species description, and its evolution chain in sequence. A recursive utility walks every evolution branch and groups entries by stage for display. Shiny artwork comes from the Pokémon sprite response when available.
