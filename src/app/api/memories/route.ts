import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs/promises';
import path from 'path';

const MEMORY_DIR = process.env.MEMORY_DIR || '/home/onstructor/clawd/memory';
const MEMORY_FILE = process.env.MEMORY_FILE || '/home/onstructor/clawd/MEMORY.md';

interface Memory {
  date: string;
  filename: string;
  preview: string;
  tags: string[];
  content?: string;
}

function extractTags(content: string): string[] {
  const tags: string[] = [];
  
  // Extract hashtags
  const hashtagMatches = content.match(/#[a-zA-Zа-яА-Я0-9_-]+/g);
  if (hashtagMatches) {
    tags.push(...hashtagMatches.map(t => t.slice(1).toLowerCase()));
  }
  
  // Extract from headers
  const headerMatches = content.match(/^##\s+(.+)/gm);
  if (headerMatches) {
    headerMatches.slice(0, 3).forEach(h => {
      const cleaned = h.replace(/^##\s+/, '').toLowerCase().replace(/[^\w\s]/g, '');
      if (cleaned.length < 20) tags.push(cleaned);
    });
  }
  
  return [...new Set(tags)].slice(0, 5);
}

function extractPreview(content: string): string {
  // Skip headers and get first meaningful paragraph
  const lines = content.split('\n').filter(line => {
    const trimmed = line.trim();
    return trimmed && !trimmed.startsWith('#') && !trimmed.startsWith('-') && trimmed.length > 20;
  });
  
  return lines[0]?.slice(0, 150) + '...' || 'No preview available';
}

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const limit = parseInt(searchParams.get('limit') || '10');
  const includeContent = searchParams.get('content') === 'true';

  try {
    const files = await fs.readdir(MEMORY_DIR);
    const mdFiles = files
      .filter(f => f.endsWith('.md') && /^\d{4}-\d{2}-\d{2}\.md$/.test(f))
      .sort((a, b) => b.localeCompare(a)) // Sort descending (newest first)
      .slice(0, limit);

    const memories: Memory[] = await Promise.all(
      mdFiles.map(async (filename) => {
        const content = await fs.readFile(path.join(MEMORY_DIR, filename), 'utf-8');
        const date = filename.replace('.md', '');
        
        const memory: Memory = {
          date,
          filename,
          preview: extractPreview(content),
          tags: extractTags(content),
        };
        
        if (includeContent) {
          memory.content = content;
        }
        
        return memory;
      })
    );

    return NextResponse.json({ memories });
  } catch (error) {
    console.error('Error reading memories:', error);
    return NextResponse.json({ error: 'Failed to read memories', memories: [] }, { status: 500 });
  }
}
