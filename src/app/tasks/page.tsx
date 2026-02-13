'use client';

import { useState, useEffect } from 'react';

interface Task {
  id: string;
  title: string;
  status: string;
  priority?: string;
  dueDate?: string;
  tags?: string[];
}

const statusColors: Record<string, string> = {
  'To Do': 'bg-gray-500',
  'In Progress': 'bg-blue-500',
  'Done': 'bg-green-500',
  'Blocked': 'bg-red-500',
};

const priorityIcons: Record<string, string> = {
  'High': '🔴',
  'Medium': '🟡',
  'Low': '🟢',
};

export default function TasksPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState<string | null>(null);

  useEffect(() => {
    async function fetchTasks() {
      try {
        const res = await fetch('/api/tasks');
        if (res.ok) {
          const data = await res.json();
          setTasks(data.tasks);
        }
      } catch (error) {
        console.error('Failed to fetch tasks:', error);
      } finally {
        setLoading(false);
      }
    }
    fetchTasks();
  }, []);

  // Demo tasks
  const demoTasks: Task[] = [
    { id: '1', title: 'Запустить Second Brain', status: 'In Progress', priority: 'High', tags: ['project'] },
    { id: '2', title: 'App Store Monitor skill', status: 'In Progress', priority: 'Medium', tags: ['skill'] },
    { id: '3', title: 'Блог-пост про nightly builds', status: 'To Do', priority: 'Low', tags: ['content'] },
    { id: '4', title: 'Интеграция Notion API', status: 'Done', priority: 'High', tags: ['api'] },
    { id: '5', title: 'Kanban Mini App v4', status: 'Done', priority: 'Medium', tags: ['miniapp'] },
  ];

  const displayTasks = tasks.length > 0 ? tasks : demoTasks;

  const filteredTasks = activeFilter
    ? displayTasks.filter(t => t.status === activeFilter)
    : displayTasks;

  const statusCounts = displayTasks.reduce((acc, task) => {
    acc[task.status] = (acc[task.status] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const statuses = ['To Do', 'In Progress', 'Done', 'Blocked'];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold gradient-text">Tasks</h1>
          <p className="text-[var(--muted)] mt-1">
            Задачи из Notion и локальные
          </p>
        </div>
        <button className="px-4 py-2 rounded-xl bg-[var(--primary)] text-white hover:bg-[var(--primary-hover)] transition-colors flex items-center gap-2">
          <span>➕</span>
          New Task
        </button>
      </div>

      {/* Status Filters */}
      <div className="flex gap-3 flex-wrap">
        <button
          onClick={() => setActiveFilter(null)}
          className={`px-4 py-2 rounded-xl transition-all ${
            !activeFilter
              ? 'bg-[var(--primary)] text-white'
              : 'bg-[var(--card)] hover:bg-[var(--card-hover)]'
          }`}
        >
          All ({displayTasks.length})
        </button>
        {statuses.map((status) => (
          <button
            key={status}
            onClick={() => setActiveFilter(status)}
            className={`px-4 py-2 rounded-xl transition-all flex items-center gap-2 ${
              activeFilter === status
                ? 'bg-[var(--primary)] text-white'
                : 'bg-[var(--card)] hover:bg-[var(--card-hover)]'
            }`}
          >
            <span className={`w-2 h-2 rounded-full ${statusColors[status]}`} />
            {status} ({statusCounts[status] || 0})
          </button>
        ))}
      </div>

      {/* Kanban View */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="animate-pulse glass rounded-xl h-64" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {statuses.filter(s => s !== 'Blocked').map((status) => (
            <div key={status} className="glass rounded-2xl p-4">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-semibold flex items-center gap-2">
                  <span className={`w-3 h-3 rounded-full ${statusColors[status]}`} />
                  {status}
                </h2>
                <span className="text-sm text-[var(--muted)]">
                  {displayTasks.filter(t => t.status === status).length}
                </span>
              </div>

              <div className="space-y-3 max-h-[60vh] overflow-y-auto">
                {displayTasks
                  .filter(t => t.status === status)
                  .map((task) => (
                    <div
                      key={task.id}
                      className="bg-[var(--card)] hover:bg-[var(--card-hover)] rounded-xl p-4 transition-all cursor-pointer hover:scale-[1.02]"
                    >
                      <div className="flex items-start justify-between mb-2">
                        <span className="font-medium">{task.title}</span>
                        {task.priority && (
                          <span title={task.priority}>
                            {priorityIcons[task.priority]}
                          </span>
                        )}
                      </div>
                      
                      {task.tags && task.tags.length > 0 && (
                        <div className="flex gap-1 flex-wrap">
                          {task.tags.map((tag) => (
                            <span
                              key={tag}
                              className="text-xs px-2 py-0.5 rounded-full bg-[var(--primary)]/20 text-[var(--primary)]"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      )}

                      {task.dueDate && (
                        <p className="text-xs text-[var(--muted)] mt-2">
                          📅 {new Date(task.dueDate).toLocaleDateString('ru-RU')}
                        </p>
                      )}
                    </div>
                  ))}

                {displayTasks.filter(t => t.status === status).length === 0 && (
                  <div className="text-center py-8 text-[var(--muted)]">
                    <p>No tasks</p>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Notion Connection Status */}
      <div className="glass rounded-xl p-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="text-2xl">📔</span>
          <div>
            <p className="font-medium">Notion Integration</p>
            <p className="text-sm text-[var(--muted)]">
              {tasks.length > 0 ? 'Connected' : 'Using demo data'}
            </p>
          </div>
        </div>
        <div className={`w-3 h-3 rounded-full ${tasks.length > 0 ? 'bg-[var(--success)]' : 'bg-[var(--warning)]'} animate-pulse`} />
      </div>
    </div>
  );
}
