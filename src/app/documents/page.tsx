'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';

interface Document {
  name: string;
  path: string;
  type: 'file' | 'directory';
  size?: number;
  modified?: string;
}

const docCategories = [
  { id: 'root', label: 'Root Files', icon: '📁', path: '' },
  { id: 'content', label: 'Content', icon: '✍️', path: 'content' },
  { id: 'projects', label: 'Projects', icon: '🚀', path: 'projects' },
  { id: 'skills', label: 'Skills', icon: '🎯', path: 'skills' },
  { id: 'scripts', label: 'Scripts', icon: '⚙️', path: 'scripts' },
];

export default function DocumentsPage() {
  const [documents, setDocuments] = useState<Document[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState('root');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    async function fetchDocs() {
      try {
        const category = docCategories.find(c => c.id === activeCategory);
        const res = await fetch(`/api/documents?path=${category?.path || ''}`);
        if (res.ok) {
          const data = await res.json();
          setDocuments(data.documents);
        }
      } catch (error) {
        console.error('Failed to fetch documents:', error);
      } finally {
        setLoading(false);
      }
    }
    setLoading(true);
    fetchDocs();
  }, [activeCategory]);

  const filteredDocs = documents.filter(doc =>
    doc.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const mdFiles = filteredDocs.filter(d => d.name.endsWith('.md'));
  const otherFiles = filteredDocs.filter(d => d.type === 'file' && !d.name.endsWith('.md'));
  const directories = filteredDocs.filter(d => d.type === 'directory');

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold gradient-text">Documents</h1>
        <p className="text-[var(--muted)] mt-1">
          Все файлы и документы workspace
        </p>
      </div>

      {/* Categories */}
      <div className="flex gap-2 overflow-x-auto pb-2">
        {docCategories.map((category) => (
          <button
            key={category.id}
            onClick={() => setActiveCategory(category.id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl whitespace-nowrap transition-all ${
              activeCategory === category.id
                ? 'bg-[var(--primary)] text-white'
                : 'bg-[var(--card)] hover:bg-[var(--card-hover)]'
            }`}
          >
            <span>{category.icon}</span>
            <span>{category.label}</span>
          </button>
        ))}
      </div>

      {/* Search */}
      <div className="glass rounded-xl p-4">
        <input
          type="text"
          placeholder="🔍 Поиск файлов..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full bg-[var(--card)] border border-[var(--border)] rounded-xl px-4 py-3 text-[var(--foreground)] placeholder-[var(--muted)] focus:outline-none focus:border-[var(--primary)] transition-colors"
        />
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="animate-pulse glass rounded-xl h-24" />
          ))}
        </div>
      ) : (
        <div className="space-y-6">
          {/* Directories */}
          {directories.length > 0 && (
            <div>
              <h2 className="text-lg font-semibold mb-3 flex items-center gap-2">
                <span>📂</span>
                Folders
              </h2>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                {directories.map((dir) => (
                  <button
                    key={dir.path}
                    onClick={() => {
                      // Navigate into directory
                      const newPath = dir.path.replace('/home/onstructor/clawd/', '');
                      const categoryId = docCategories.find(c => c.path === newPath)?.id;
                      if (categoryId) {
                        setActiveCategory(categoryId);
                      }
                    }}
                    className="flex items-center gap-3 p-4 rounded-xl bg-[var(--card)] hover:bg-[var(--card-hover)] transition-all hover:scale-[1.02]"
                  >
                    <span className="text-2xl">📁</span>
                    <span className="font-medium truncate">{dir.name}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Markdown Files */}
          {mdFiles.length > 0 && (
            <div>
              <h2 className="text-lg font-semibold mb-3 flex items-center gap-2">
                <span>📝</span>
                Markdown Files
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {mdFiles.map((doc) => (
                  <Link
                    key={doc.path}
                    href={`/documents/${encodeURIComponent(doc.path)}`}
                    className="flex items-center gap-4 p-4 rounded-xl glass hover:border-[var(--primary)] border border-transparent transition-all hover:scale-[1.01]"
                  >
                    <div className="w-12 h-12 rounded-lg bg-[var(--primary)]/20 flex items-center justify-center text-xl">
                      📄
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium truncate">{doc.name}</p>
                      <p className="text-xs text-[var(--muted)] truncate">
                        {doc.path.replace('/home/onstructor/clawd/', '')}
                      </p>
                    </div>
                    {doc.size && (
                      <span className="text-xs text-[var(--muted)]">
                        {(doc.size / 1024).toFixed(1)}KB
                      </span>
                    )}
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Other Files */}
          {otherFiles.length > 0 && (
            <div>
              <h2 className="text-lg font-semibold mb-3 flex items-center gap-2">
                <span>📎</span>
                Other Files
              </h2>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                {otherFiles.map((doc) => (
                  <div
                    key={doc.path}
                    className="flex items-center gap-3 p-3 rounded-xl bg-[var(--card)]"
                  >
                    <span className="text-xl">
                      {doc.name.endsWith('.json') ? '📊' :
                       doc.name.endsWith('.ts') || doc.name.endsWith('.tsx') ? '💻' :
                       doc.name.endsWith('.sh') ? '⚙️' : '📄'}
                    </span>
                    <span className="text-sm truncate">{doc.name}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {filteredDocs.length === 0 && (
            <div className="text-center py-12 text-[var(--muted)]">
              <p className="text-4xl mb-2">📭</p>
              <p>No documents found</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
