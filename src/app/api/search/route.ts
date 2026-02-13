import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs/promises';
import path from 'path';

const BASE_DIR = '/home/onstructor/clawd';
const MEMORY_DIR = path.join(BASE_DIR, 'memory');

interface SearchResult {
  type: 'memory' | 'document' | 'task';
  title: string;
  path: string;
  snippet: string;
  score: number;
}

async function searchDirectory(
  dir: string,
  query: string,
  type: 'memory' | 'document',
  results: SearchResult[],
  depth = 0
): Promise<void> {
  if (depth > 3) return; // Limit recursion depth

  try {
    const entries = await fs.readdir(dir, { withFileTypes: true });

    for (const entry of entries) {
      // Skip hidden and ignored directories
      if (entry.name.startsWith('.') || 
          ['node_modules', '.git', '.next', 'dist', 'build'].includes(entry.name)) {
        continue;
      }

      const fullPath = path.join(dir, entry.name);

      if (entry.isDirectory()) {
        await searchDirectory(fullPath, query, 'document', results, depth + 1);
      } else if (entry.name.endsWith('.md')) {
        try {
          const content = await fs.readFile(fullPath, 'utf-8');
          const lowerContent = content.toLowerCase();
          const lowerQuery = query.toLowerCase();

          if (lowerContent.includes(lowerQuery)) {
            // Calculate simple relevance score
            const matches = (lowerContent.match(new RegExp(lowerQuery, 'g')) || []).length;
            const score = Math.min(matches / 10, 1);

            // Extract snippet around first match
            const matchIndex = lowerContent.indexOf(lowerQuery);
            const start = Math.max(0, matchIndex - 50);
            const end = Math.min(content.length, matchIndex + query.length + 100);
            let snippet = content.slice(start, end).replace(/\n/g, ' ').trim();
            if (start > 0) snippet = '...' + snippet;
            if (end < content.length) snippet = snippet + '...';

            results.push({
              type,
              title: entry.name.replace('.md', ''),
              path: fullPath.replace(BASE_DIR + '/', ''),
              snippet,
              score,
            });
          }
        } catch {
          // Skip unreadable files
        }
      }
    }
  } catch {
    // Skip unreadable directories
  }
}

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const query = searchParams.get('q') || '';

  if (!query.trim()) {
    return NextResponse.json({ results: [] });
  }

  const results: SearchResult[] = [];

  // Search memories
  await searchDirectory(MEMORY_DIR, query, 'memory', results);

  // Search MEMORY.md
  try {
    const memoryMd = await fs.readFile(path.join(BASE_DIR, 'MEMORY.md'), 'utf-8');
    if (memoryMd.toLowerCase().includes(query.toLowerCase())) {
      const matchIndex = memoryMd.toLowerCase().indexOf(query.toLowerCase());
      const start = Math.max(0, matchIndex - 50);
      const end = Math.min(memoryMd.length, matchIndex + query.length + 100);
      let snippet = memoryMd.slice(start, end).replace(/\n/g, ' ').trim();
      if (start > 0) snippet = '...' + snippet;
      if (end < memoryMd.length) snippet = snippet + '...';

      results.push({
        type: 'memory',
        title: 'MEMORY.md (Long-term)',
        path: 'MEMORY.md',
        snippet,
        score: 0.9,
      });
    }
  } catch {
    // Skip if not readable
  }

  // Search other documents
  await searchDirectory(BASE_DIR, query, 'document', results);

  // Remove duplicates and sort by score
  const uniqueResults = results.reduce((acc, result) => {
    const existing = acc.find(r => r.path === result.path);
    if (!existing || existing.score < result.score) {
      return [...acc.filter(r => r.path !== result.path), result];
    }
    return acc;
  }, [] as SearchResult[]);

  uniqueResults.sort((a, b) => b.score - a.score);

  return NextResponse.json({ results: uniqueResults.slice(0, 20) });
}
