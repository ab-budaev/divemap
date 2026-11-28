import { useEffect, useRef, useState, type FormEvent } from 'react'

import { geocode, type SearchResult } from './geocoder'
import { parseCoordinates } from './coordinates'

type SearchState =
  | { kind: 'idle' }
  | { kind: 'loading' }
  | { kind: 'results'; results: SearchResult[] }
  | { kind: 'empty' }
  | { kind: 'error' }

interface SearchBoxProps {
  onSearchSelect: (result: SearchResult) => void
}

export function SearchBox({ onSearchSelect }: SearchBoxProps) {
  const [query, setQuery] = useState('')
  const [state, setState] = useState<SearchState>({ kind: 'idle' })
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== '/' || event.metaKey || event.ctrlKey || event.altKey) {
        return
      }
      const target = event.target as HTMLElement
      if (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement) {
        return
      }
      event.preventDefault()
      inputRef.current?.focus()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    const text = query.trim()
    if (!text) {
      return
    }
    const coordinates = parseCoordinates(text)
    if (coordinates) {
      setState({ kind: 'results', results: [{ title: text, coordinates }] })
      return
    }
    setState({ kind: 'loading' })
    try {
      const results = await geocode(text)
      setState(results.length > 0 ? { kind: 'results', results } : { kind: 'empty' })
    } catch {
      setState({ kind: 'error' })
    }
  }

  const handleSelect = (result: SearchResult) => {
    setState({ kind: 'idle' })
    onSearchSelect(result)
  }

  return (
    <div className="sidebar-search">
      <form
        className="sidebar-search-form"
        onSubmit={(event) => {
          void handleSubmit(event)
        }}
      >
        <div className="sidebar-search-field">
          <input
            type="search"
            ref={inputRef}
            autoFocus
            value={query}
            placeholder="Найти место"
            aria-label="Поиск места"
            onChange={(event) => setQuery(event.target.value)}
          />
          {query === '' && (
            <kbd className="search-hotkey" aria-hidden="true">
              /
            </kbd>
          )}
        </div>
      </form>
      {state.kind === 'loading' && <p className="search-message">Ищем…</p>}
      {state.kind === 'empty' && <p className="search-message">Ничего не найдено</p>}
      {state.kind === 'error' && (
        <p className="search-message search-message--error" role="alert">
          Поиск временно недоступен. Попробуйте ещё раз.
        </p>
      )}
      {state.kind === 'results' && (
        <ul className="search-results">
          {state.results.map((result) => (
            <li key={`${result.title} ${result.coordinates.join(' ')}`}>
              <button type="button" onClick={() => handleSelect(result)}>
                {result.title}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
