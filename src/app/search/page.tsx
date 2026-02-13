'use client';

import { useState } from 'react';
import Link from 'next/link';

interface SearchResult {
  type: 'memory' | 'document' | 'task';
  title: string;
  path: string;
  snippet: string;
  score: number;
}

export default function SearchPage() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  async function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    if (!query.trim()) return;

    setLoading(true);
    setSearched(true);

    try {
      const res = await fetch(`/api/search?q=${encodeURIComponent(query)}`);
      if (res.ok) {
        const data = await res.json();
        setResults(data.results);
      }
    } catch (error) {
      console.error('Search failed:', error);
    } finally {
      setLoading(false);
    }
  }

  const typeIcons = {
    memory: '🧠',
    document: '📄',
    task: '✅',
  };

  const typeColors = {
    memory: 'text-[var(--primary)]',
    document: 'text-[var(--secondary)]',
    task: 'text-[var(--success)]',
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold gradient-text">Search</h1>
        <p className="text-[var(--muted)] mt-1">
          Поиск по всему Second Brain
        </p>
      </div>

      {/* Search Form */}
      <form onSubmit={handleSearch} className="glass rounded-2xl p-6">
        <div className="flex gap-3">
          <input
            type="text"
            placeholder="🔍 Что ищем? (memories, documents, tasks...)"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="flex-1 bg-[var(--card)] border border-[var(--border)] rounded-xl px-4 py-3 text-lg text-[var(--foreground)] placeholder-[var(--muted)] focus:outline-none focus:border-[var(--primary)] transition-colors"
            autoFocus
          />
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-3 rounded-xl bg-[var(--primary)] text-white hover:bg-[var(--primary-hover)] transition-colors disabled:opacity-50 flex items-center gap-2"
          >
            {loading ? (
              <>
                <span className="animate-spin">⏳</span>
                Searching...
              </>
            ) : (
              <>
                <span>🔍</span>
                Search
              </>
            )}
          </button>
        </div>

        {/* Quick filters */}
        <div className="flex gap-2 mt-4">
          <button
            type="button"
            onClick={() => setQuery(query + ' type:memory')}
            className="px-3 py-1 rounded-full text-sm bg-[var(--card)] hover:bg-[var(--card-hover)] transition-colors"
          >
            🧠 Memories
          </button>
          <button
            type="button"
            onClick={() => setQuery(query + ' type:document')}
            className="px-3 py-1 rounded-full text-sm bg-[var(--card)] hover:bg-[var(--card-hover)] transition-colors"
          >
            📄 Documents
          </button>
          <button
            type="button"
            onClick={() => setQuery(query + ' type:task')}
            className="px-3 py-1 rounded-full text-sm bg-[var(--card)] hover:bg-[var(--card-hover)] transition-colors"
          >
            ✅ Tasks
          </button>
        </div>
      </form>

      {/* Results */}
      {loading && (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="animate-pulse glass rounded-xl h-24" />
          ))}
        </div>
      )}

      {!loading && searched && results.length === 0 && (
        <div className="glass rounded-2xl p-12 text-center">
          <div className="text-6xl mb-4">🔍</div>
          <h2 className="text-xl font-semibold mb-2">Ничего не найдено</h2>
          <p className="text-[var(--muted)]">
            Попробуй другой запрос или проверь правописание
          </p>
        </div>
      )}

      {!loading && results.length > 0 && (
        <div className="space-y-4">
          <p className="text-[var(--muted)]">
            Найдено {results.length} результатов
          </p>

          {results.map((result, index) => (
            <Link
              key={`${result.path}-${index}`}
              href={result.type === 'memory' 
                ? `/memories/${result.path.replace('.md', '').split('/').pop()}`
                : `/documents/${encodeURIComponent(result.path)}`
              }
              className="block glass rounded-xl p-5 hover:border-[var(--primary)] border border-transparent transition-all hover:scale-[1.01]"
            >
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-lg bg-[var(--card)] flex items-center justify-center text-2xl shrink-0">
                  {typeIcons[result.type]}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className={`text-xs font-medium ${typeColors[result.type]}`}>
                      {result.type.toUpperCase()}
                    </span>
                    <span className="text-xs text-[var(--muted)]">
                      Score: {(result.score * 100).toFixed(0)}%
                    </span>
                  </div>
                  <h3 className="font-semibold mb-1">{result.title}</h3>
                  <p className="text-sm text-[var(--muted)] line-clamp-2">
                    {result.snippet}
                  </p>
                  <p className="text-xs text-[var(--muted)] mt-2 truncate">
                    📁 {result.path}
                  </p>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}

      {/* Recent Searches Placeholder */}
      {!searched && (
        <div className="glass rounded-2xl p-6">
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <span>🕐</span>
            Suggestions
          </h2>
          <div className="flex flex-wrap gap-2">
            {['AI курс', 'Notion', 'баскетбол', 'AppTweak', 'blog', 'kanban', 'Feelz'].map((term) => (
              <button
                key={term}
                onClick={() => {
                  setQuery(term);
                }}
                className="px-3 py-2 rounded-lg bg-[var(--card)] hover:bg-[var(--card-hover)] transition-colors text-sm"
              >
                {term}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
