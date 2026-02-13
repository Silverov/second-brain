'use client';

const actions = [
  {
    icon: '📝',
    label: 'New Memory',
    description: 'Добавить запись',
    color: 'primary',
    action: '/memories/new',
  },
  {
    icon: '🔍',
    label: 'Search All',
    description: 'Поиск по всему',
    color: 'secondary',
    action: '/search',
  },
  {
    icon: '✅',
    label: 'Add Task',
    description: 'Новая задача',
    color: 'accent',
    action: '/tasks/new',
  },
  {
    icon: '📊',
    label: 'Analytics',
    description: 'Статистика',
    color: 'success',
    action: '/analytics',
  },
];

const colorStyles = {
  primary: 'hover:border-[var(--primary)] hover:shadow-[0_0_20px_rgba(139,92,246,0.3)]',
  secondary: 'hover:border-[var(--secondary)] hover:shadow-[0_0_20px_rgba(6,182,212,0.3)]',
  accent: 'hover:border-[var(--accent)] hover:shadow-[0_0_20px_rgba(244,114,182,0.3)]',
  success: 'hover:border-[var(--success)] hover:shadow-[0_0_20px_rgba(34,197,94,0.3)]',
};

export function QuickActions() {
  return (
    <div className="glass rounded-2xl p-6">
      <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
        <span>⚡</span>
        Quick Actions
      </h2>

      <div className="space-y-3">
        {actions.map((action) => (
          <button
            key={action.label}
            onClick={() => window.location.href = action.action}
            className={`w-full flex items-center gap-4 p-4 rounded-xl bg-[var(--card)] border border-transparent transition-all duration-200 hover:scale-[1.02] ${colorStyles[action.color as keyof typeof colorStyles]}`}
          >
            <div className="w-10 h-10 rounded-lg bg-[var(--card-hover)] flex items-center justify-center text-xl">
              {action.icon}
            </div>
            <div className="text-left">
              <p className="font-medium">{action.label}</p>
              <p className="text-xs text-[var(--muted)]">{action.description}</p>
            </div>
          </button>
        ))}
      </div>

      {/* AI Status */}
      <div className="mt-6 p-4 rounded-xl bg-gradient-to-br from-[var(--primary)]/20 to-[var(--secondary)]/20 border border-[var(--primary)]/30">
        <div className="flex items-center gap-3 mb-2">
          <span className="text-2xl">🐍</span>
          <div>
            <p className="font-medium">Коби</p>
            <p className="text-xs text-[var(--muted)]">AI Assistant</p>
          </div>
        </div>
        <p className="text-sm text-[var(--muted)]">
          Готов помочь с любыми задачами
        </p>
      </div>
    </div>
  );
}
