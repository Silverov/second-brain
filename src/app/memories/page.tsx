'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';

interface Memory {
  date: string;
  filename: string;
  preview: string;
  tags: string[];
}

export default function MemoriesPage() {
  const [memories, setMemories] = useState<Memory[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');

  useEffect(() => {
    async function fetchMemories() {
      try {
        const res = await fetch('/api/memories?limit=50');
        if (res.ok) {
          const data = await res.json();
          setMemories(data.memories);
        }
      } catch (error) {
        console.error('Failed to fetch memories:', error);
      } finally {
        setLoading(false);
      }
    }
    fetchMemories();
  }, []);

  const filteredMemories = memories.filter(m => 
    filter === '' || 
    m.preview.toLowerCase().includes(filter.toLowerCase()) ||
    m.tags.some(t => t.toLowerCase().includes(filter.toLowerCase()))
  );

  // Group by month
  const groupedByMonth = filteredMemories.reduce((acc, memory) => {
    const month = memory.date.slice(0, 7); // YYYY-MM
    if (!acc[month]) acc[month] = [];
    acc[month].push(memory);
    return acc;
  }, {} as Record<string, Memory[]>);

  const formatMonth = (month: string) => {
    const date = new Date(month + '-01');
    return date.toLocaleDateString('ru-RU', { month: 'long', year: 'numeric' });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold gradient-text">Memories</h1>
          <p className="text-[var(--muted)] mt-1">
            Daily notes и воспоминания
          </p>
        </div>
        <Link
          href="/memories/memory"
          className="px-4 py-2 rounded-xl bg-[var(--primary)] text-white hover:bg-[var(--primary-hover)] transition-colors"
        >
          📖 MEMORY.md
        </Link>
      </div>

      {/* Search/Filter */}
      <div className="glass rounded-xl p-4">
        <input
          type="text"
          placeholder="🔍 Поиск по воспоминаниям..."
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="w-full bg-[var(--card)] border border-[var(--border)] rounded-xl px-4 py-3 text-[var(--foreground)] placeholder-[var(--muted)] focus:outline-none focus:border-[var(--primary)] transition-colors"
        />
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        <div className="glass rounded-xl p-4 text-center">
          <p className="text-2xl font-bold">{memories.length}</p>
          <p className="text-sm text-[var(--muted)]">Total memories</p>
        </div>
        <div className="glass rounded-xl p-4 text-center">
          <p className="text-2xl font-bold">{Object.keys(groupedByMonth).length}</p>
          <p className="text-sm text-[var(--muted)]">Months</p>
        </div>
        <div className="glass rounded-xl p-4 text-center">
          <p className="text-2xl font-bold">
            {[...new Set(memories.flatMap(m => m.tags))].length}
          </p>
          <p className="text-sm text-[var(--muted)]">Unique tags</p>
        </div>
      </div>

      {/* Timeline */}
      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="animate-pulse glass rounded-xl h-32" />
          ))}
        </div>
      ) : (
        <div className="space-y-6">
          {Object.entries(groupedByMonth).map(([month, monthMemories]) => (
            <div key={month}>
              <h2 className="text-lg font-semibold mb-3 flex items-center gap-2">
                <span className="text-[var(--primary)]">📅</span>
                {formatMonth(month)}
                <span className="text-sm text-[var(--muted)]">
                  ({monthMemories.length} записей)
                </span>
              </h2>
              
              <div className="space-y-3 pl-4 border-l-2 border-[var(--border)]">
                {monthMemories.map((memory) => (
                  <Link
                    key={memory.filename}
                    href={`/memories/${memory.filename.replace('.md', '')}`}
                    className="block glass rounded-xl p-4 transition-all duration-200 hover:scale-[1.01] hover:border-[var(--primary)] border border-transparent"
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <span className="w-3 h-3 rounded-full bg-[var(--primary)]" />
                        <span className="font-medium">
                          {new Date(memory.date).toLocaleDateString('ru-RU', {
                            weekday: 'short',
                            day: 'numeric',
                            month: 'short',
                          })}
                        </span>
                      </div>
                      <span className="text-xs text-[var(--muted)]">
                        {memory.filename}
                      </span>
                    </div>
                    <p className="text-sm text-[var(--muted)] line-clamp-2 mb-2">
                      {memory.preview}
                    </p>
                    <div className="flex gap-2 flex-wrap">
                      {memory.tags.map((tag) => (
                        <span
                          key={tag}
                          className="text-xs px-2 py-0.5 rounded-full bg-[var(--primary)]/20 text-[var(--primary)]"
                        >
                          #{tag}
                        </span>
                      ))}
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
