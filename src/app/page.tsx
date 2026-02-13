import { StatsCard } from '@/components/StatsCard';
import { RecentMemories } from '@/components/RecentMemories';
import { QuickActions } from '@/components/QuickActions';

export default function Dashboard() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold gradient-text">Dashboard</h1>
          <p className="text-[var(--muted)] mt-1">
            Твой второй мозг — все знания в одном месте
          </p>
        </div>
        <div className="text-right">
          <p className="text-sm text-[var(--muted)]">Сегодня</p>
          <p className="text-lg font-semibold">
            {new Date().toLocaleDateString('ru-RU', { 
              weekday: 'long', 
              day: 'numeric', 
              month: 'long' 
            })}
          </p>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard
          icon="🧠"
          label="Memories"
          value="47"
          change="+3 сегодня"
          color="primary"
        />
        <StatsCard
          icon="📄"
          label="Documents"
          value="23"
          change="MEMORY.md обновлён"
          color="secondary"
        />
        <StatsCard
          icon="✅"
          label="Tasks"
          value="12"
          change="5 активных"
          color="accent"
        />
        <StatsCard
          icon="🔍"
          label="Searches"
          value="156"
          change="за неделю"
          color="success"
        />
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Memories */}
        <div className="lg:col-span-2">
          <RecentMemories />
        </div>

        {/* Quick Actions */}
        <div>
          <QuickActions />
        </div>
      </div>

      {/* Knowledge Graph Placeholder */}
      <div className="glass rounded-2xl p-6">
        <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
          <span>🕸️</span>
          Knowledge Graph
        </h2>
        <div className="h-64 rounded-xl bg-[var(--card)] flex items-center justify-center border border-[var(--border)]">
          <div className="text-center">
            <div className="text-4xl mb-2 animate-float">🧬</div>
            <p className="text-[var(--muted)]">Визуализация связей между знаниями</p>
            <p className="text-sm text-[var(--muted)]">Coming soon...</p>
          </div>
        </div>
      </div>
    </div>
  );
}
