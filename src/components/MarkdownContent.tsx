'use client';

import { useMemo } from 'react';

interface Props {
  content: string;
}

export function MarkdownContent({ content }: Props) {
  const html = useMemo(() => {
    return parseMarkdown(content);
  }, [content]);

  return (
    <div 
      className="prose-invert max-w-none"
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

function parseMarkdown(md: string): string {
  let html = md;

  // Escape HTML
  html = html.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

  // Code blocks
  html = html.replace(/```(\w*)\n([\s\S]*?)```/g, (_, lang, code) => {
    return `<pre class="language-${lang || 'text'}"><code>${code.trim()}</code></pre>`;
  });

  // Inline code
  html = html.replace(/`([^`]+)`/g, '<code>$1</code>');

  // Headers
  html = html.replace(/^### (.+)$/gm, '<h3 class="text-lg font-semibold mt-6 mb-2">$1</h3>');
  html = html.replace(/^## (.+)$/gm, '<h2 class="text-xl font-semibold mt-8 mb-3 flex items-center gap-2"><span class="text-[var(--primary)]">▸</span>$1</h2>');
  html = html.replace(/^# (.+)$/gm, '<h1 class="text-2xl font-bold mb-4 gradient-text">$1</h1>');

  // Bold & Italic
  html = html.replace(/\*\*\*(.+?)\*\*\*/g, '<strong><em>$1</em></strong>');
  html = html.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
  html = html.replace(/\*(.+?)\*/g, '<em>$1</em>');

  // Strikethrough
  html = html.replace(/~~(.+?)~~/g, '<del class="text-[var(--muted)]">$1</del>');

  // Links
  html = html.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener" class="text-[var(--primary)] hover:text-[var(--primary-hover)] underline">$1</a>');

  // Images (simple handling)
  html = html.replace(/!\[([^\]]*)\]\(([^)]+)\)/g, '<img src="$2" alt="$1" class="rounded-lg max-w-full my-4" />');

  // Blockquotes
  html = html.replace(/^&gt; (.+)$/gm, '<blockquote class="border-l-4 border-[var(--primary)] pl-4 my-4 text-[var(--muted)] italic">$1</blockquote>');

  // Horizontal rule
  html = html.replace(/^---$/gm, '<hr class="border-[var(--border)] my-6" />');

  // Checkboxes
  html = html.replace(/^- \[x\] (.+)$/gm, '<div class="flex items-center gap-2 my-1"><span class="text-[var(--success)]">✓</span><span class="line-through text-[var(--muted)]">$1</span></div>');
  html = html.replace(/^- \[ \] (.+)$/gm, '<div class="flex items-center gap-2 my-1"><span class="text-[var(--muted)]">○</span><span>$1</span></div>');

  // Unordered lists
  html = html.replace(/^- (.+)$/gm, '<li class="ml-4 my-1 list-disc list-inside">$1</li>');
  
  // Ordered lists
  html = html.replace(/^\d+\. (.+)$/gm, '<li class="ml-4 my-1 list-decimal list-inside">$1</li>');

  // Wrap consecutive li elements in ul/ol
  html = html.replace(/(<li class="ml-4 my-1 list-disc[^>]*>.*?<\/li>\n?)+/g, '<ul class="my-3">$&</ul>');
  html = html.replace(/(<li class="ml-4 my-1 list-decimal[^>]*>.*?<\/li>\n?)+/g, '<ol class="my-3">$&</ol>');

  // Tags/hashtags
  html = html.replace(/#([a-zA-Zа-яА-Я0-9_-]+)/g, '<span class="text-[var(--primary)] bg-[var(--primary)]/10 px-1.5 py-0.5 rounded text-sm">#$1</span>');

  // Paragraphs (convert double newlines)
  html = html.replace(/\n\n/g, '</p><p class="my-3">');
  
  // Wrap in paragraph
  html = '<p class="my-3">' + html + '</p>';
  
  // Clean up empty paragraphs
  html = html.replace(/<p class="my-3"><\/p>/g, '');
  html = html.replace(/<p class="my-3">(<h[1-3])/g, '$1');
  html = html.replace(/(<\/h[1-3]>)<\/p>/g, '$1');
  html = html.replace(/<p class="my-3">(<ul|<ol|<blockquote|<pre|<hr)/g, '$1');
  html = html.replace(/(<\/ul>|<\/ol>|<\/blockquote>|<\/pre>)<\/p>/g, '$1');

  return html;
}
