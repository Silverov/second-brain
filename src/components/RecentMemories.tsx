'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';

interface Memory {
  date: string;
  filename: string;
  preview: string;
  tags: string[];
}

export function RecentMemories() {
  const [memories, setMemories] = useState<Memory[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchMemories() {
      try {
        const res = await fetch('/api/memories?limit=5');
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

  // Demo data for initial display
  const demoMemories: Memory[] = [
    {
      date: '2026-02-13',
      filename: '2026-02-13.md',
      preview: 'AppTweak API работает! Нашли правильный base URL. Начали строить App Store Monitor skill...',
      tags: ['api', 'appstore', 'skill'],
    },
    {
      date: '2026-02-12',
      filename: '2026-02-12.md',
      preview: 'Создали Telegram канал @nick_kobe_ai. Настроили систему публикации блог-постов...',
      tags: ['telegram', 'blog', 'channel'],
    },
    {
      date: '2026-02-11',
      filename: '2026-02-11.md',
      preview: 'Kanban Mini App задеплоен на Vercel. Исправили overflow и интеграцию с Notion...',
      tags: ['miniapp', 'vercel', 'notion'],
    },
  ];

  const displayMemories = memories.length > 0 ? memories : demoMemories;

  return (
    <div className="glass rounded-2xl p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold flex items-center gap-2">
          <span>🧠</span>
          Recent Memories
        </h2>
        <Link 
          href="/memories"
          className="text-sm text-[var(--primary)] hover:text-[var(--primary-hover)] transition-colors"
        >
          View all →
        </Link>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="animate-pulse bg-[var(--card)] rounded-xl h-24" />
          ))}
        </div>
      ) : (
        <div className="space-y-3">
          {displayMemories.map((memory) => (
            <Link
              key={memory.filename}
              href={`/memories/${memory.filename.replace('.md', '')}`}
              className="block bg-[var(--card)] hover:bg-[var(--card-hover)] rounded-xl p-4 transition-all duration-200 hover:scale-[1.01] group"
            >
              <div className="flex items-start justify-between mb-2">
                <span className="text-sm font-medium text-[var(--primary)]">
                  {new Date(memory.date).toLocaleDateString('ru-RU', {
                    day: 'numeric',
                    month: 'short',
                  })}
                </span>
                <span className="text-xs text-[var(--muted)] group-hover:text-[var(--foreground)] transition-colors">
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
      )}
    </div>
  );
}
