import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs/promises';
import path from 'path';

const BASE_DIR = '/home/onstructor/clawd';

interface Document {
  name: string;
  path: string;
  type: 'file' | 'directory';
  size?: number;
  modified?: string;
}

const IGNORE_PATTERNS = [
  'node_modules',
  '.git',
  '.next',
  '__pycache__',
  '.env',
  '.secrets',
  'dist',
  'build',
  '.cache',
  '.turbo',
];

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const subPath = searchParams.get('path') || '';
  
  const targetDir = path.join(BASE_DIR, subPath);

  try {
    const entries = await fs.readdir(targetDir, { withFileTypes: true });
    
    const documents: Document[] = await Promise.all(
      entries
        .filter(entry => !IGNORE_PATTERNS.some(p => entry.name.includes(p)))
        .filter(entry => !entry.name.startsWith('.'))
        .map(async (entry) => {
          const fullPath = path.join(targetDir, entry.name);
          const stats = await fs.stat(fullPath).catch(() => null);
          
          return {
            name: entry.name,
            path: fullPath,
            type: entry.isDirectory() ? 'directory' as const : 'file' as const,
            size: stats?.size,
            modified: stats?.mtime.toISOString(),
          };
        })
    );

    // Sort: directories first, then alphabetically
    documents.sort((a, b) => {
      if (a.type !== b.type) return a.type === 'directory' ? -1 : 1;
      return a.name.localeCompare(b.name);
    });

    return NextResponse.json({ documents });
  } catch (error) {
    console.error('Error reading documents:', error);
    return NextResponse.json({ error: 'Failed to read documents', documents: [] }, { status: 500 });
  }
}
