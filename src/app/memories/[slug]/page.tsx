import fs from 'fs/promises';
import path from 'path';
import Link from 'next/link';
import { MarkdownContent } from '@/components/MarkdownContent';

const MEMORY_DIR = '/home/onstructor/clawd/memory';
const MEMORY_FILE = '/home/onstructor/clawd/MEMORY.md';

interface Props {
  params: Promise<{ slug: string }>;
}

export default async function MemoryPage({ params }: Props) {
  const { slug } = await params;
  
  let content = '';
  let title = '';
  let filepath = '';
  
  try {
    if (slug === 'memory') {
      // MEMORY.md (main memory file)
      content = await fs.readFile(MEMORY_FILE, 'utf-8');
      title = 'MEMORY.md';
      filepath = MEMORY_FILE;
    } else {
      // Daily memory file
      filepath = path.join(MEMORY_DIR, `${slug}.md`);
      content = await fs.readFile(filepath, 'utf-8');
      title = slug;
    }
  } catch {
    content = '# Not Found\n\nМемори файл не найден.';
    title = 'Error';
  }

  // Extract date for display
  const dateMatch = slug.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  const formattedDate = dateMatch
    ? new Date(slug).toLocaleDateString('ru-RU', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      })
    : null;

  // Get prev/next dates for navigation
  let prevDate: string | null = null;
  let nextDate: string | null = null;
  
  if (dateMatch) {
    const currentDate = new Date(slug);
    const prev = new Date(currentDate);
    prev.setDate(prev.getDate() - 1);
    const next = new Date(currentDate);
    next.setDate(next.getDate() + 1);
    
    prevDate = prev.toISOString().split('T')[0];
    nextDate = next.toISOString().split('T')[0];
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <Link 
            href="/memories"
            className="text-[var(--muted)] hover:text-[var(--foreground)] transition-colors mb-2 inline-flex items-center gap-1"
          >
            ← Back to Memories
          </Link>
          <h1 className="text-3xl font-bold gradient-text">{title}</h1>
          {formattedDate && (
            <p className="text-[var(--muted)] mt-1">{formattedDate}</p>
          )}
        </div>
        
        {/* Navigation */}
        {dateMatch && (
          <div className="flex gap-2">
            <Link
              href={`/memories/${prevDate}`}
              className="px-3 py-2 rounded-lg bg-[var(--card)] hover:bg-[var(--card-hover)] transition-colors text-sm"
            >
              ← Prev
            </Link>
            <Link
              href={`/memories/${nextDate}`}
              className="px-3 py-2 rounded-lg bg-[var(--card)] hover:bg-[var(--card-hover)] transition-colors text-sm"
            >
              Next →
            </Link>
          </div>
        )}
      </div>

      {/* File info */}
      <div className="glass rounded-xl p-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="text-2xl">📄</span>
          <div>
            <p className="font-medium">{slug === 'memory' ? 'MEMORY.md' : `${slug}.md`}</p>
            <p className="text-xs text-[var(--muted)]">{filepath}</p>
          </div>
        </div>
        <div className="text-right text-sm text-[var(--muted)]">
          {content.split('\n').length} lines
        </div>
      </div>

      {/* Content */}
      <div className="glass rounded-2xl p-8">
        <MarkdownContent content={content} />
      </div>
    </div>
  );
}

// Generate static params for known memory files
export async function generateStaticParams() {
  try {
    const files = await fs.readdir(MEMORY_DIR);
    const slugs = files
      .filter(f => f.endsWith('.md'))
      .map(f => ({ slug: f.replace('.md', '') }));
    
    slugs.push({ slug: 'memory' }); // Add MEMORY.md
    
    return slugs;
  } catch {
    return [{ slug: 'memory' }];
  }
}
