'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const navItems = [
  { href: '/', label: 'Dashboard', icon: '🏠', description: 'Обзор системы' },
  { href: '/memories', label: 'Memories', icon: '🧠', description: 'Воспоминания' },
  { href: '/documents', label: 'Documents', icon: '📄', description: 'Документы' },
  { href: '/tasks', label: 'Tasks', icon: '✅', description: 'Задачи' },
  { href: '/search', label: 'Search', icon: '🔍', description: 'Поиск' },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="fixed left-0 top-0 h-screen w-64 glass border-r border-[var(--border)] flex flex-col z-50">
      {/* Logo */}
      <div className="p-6 border-b border-[var(--border)]">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[var(--primary)] to-[var(--secondary)] flex items-center justify-center text-xl">
            🐍
          </div>
          <div>
            <h1 className="font-bold text-lg gradient-text">Second Brain</h1>
            <p className="text-xs text-[var(--muted)]">Ник & Коби</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-2">
        {navItems.map((item) => {
          const isActive = pathname === item.href || 
            (item.href !== '/' && pathname.startsWith(item.href));
          
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group ${
                isActive
                  ? 'bg-[var(--primary)] text-white glow-primary'
                  : 'hover:bg-[var(--card-hover)] text-[var(--foreground)]'
              }`}
            >
              <span className={`text-xl ${isActive ? '' : 'group-hover:scale-110'} transition-transform`}>
                {item.icon}
              </span>
              <div>
                <span className="font-medium">{item.label}</span>
                <p className={`text-xs ${isActive ? 'text-white/70' : 'text-[var(--muted)]'}`}>
                  {item.description}
                </p>
              </div>
            </Link>
          );
        })}
      </nav>

      {/* Status */}
      <div className="p-4 border-t border-[var(--border)]">
        <div className="glass rounded-xl p-4">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-2 h-2 rounded-full bg-[var(--success)] animate-pulse-slow" />
            <span className="text-sm font-medium">Коби Online</span>
          </div>
          <p className="text-xs text-[var(--muted)]">
            AI Assistant активен
          </p>
        </div>
      </div>
    </aside>
  );
}
