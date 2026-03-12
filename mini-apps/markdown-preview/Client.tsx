'use client';

import { useState, useCallback, useMemo } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';

const EXAMPLE_MARKDOWN = `# Welcome to Markdown Preview

This is a **live preview** of your markdown content.

## Features

- Real-time rendering
- Common markdown syntax support
- Copy HTML output

### Code Example

\`\`\`javascript
const greeting = "Hello, World!";
console.log(greeting);
\`\`\`

### Links and Images

[Visit WIZ](https://wiz.jock.pl)

> This is a blockquote. Markdown makes writing structured content easy.

---

**Bold**, *italic*, and \`inline code\` are all supported.
`;

function parseMarkdown(markdown: string): string {
  let html = markdown;

  // Escape HTML characters first
  html = html
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

  // Code blocks (before other processing)
  html = html.replace(/```(\w*)\n([\s\S]*?)```/g, (_, lang, code) => {
    return `<pre class="code-block"><code>${code.trim()}</code></pre>`;
  });

  // Inline code
  html = html.replace(/`([^`]+)`/g, '<code class="inline-code">$1</code>');

  // Headers
  html = html.replace(/^### (.+)$/gm, '<h3>$1</h3>');
  html = html.replace(/^## (.+)$/gm, '<h2>$1</h2>');
  html = html.replace(/^# (.+)$/gm, '<h1>$1</h1>');

  // Bold and italic
  html = html.replace(/\*\*\*([^*]+)\*\*\*/g, '<strong><em>$1</em></strong>');
  html = html.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  html = html.replace(/\*([^*]+)\*/g, '<em>$1</em>');
  html = html.replace(/___([^_]+)___/g, '<strong><em>$1</em></strong>');
  html = html.replace(/__([^_]+)__/g, '<strong>$1</strong>');
  html = html.replace(/_([^_]+)_/g, '<em>$1</em>');

  // Strikethrough
  html = html.replace(/~~([^~]+)~~/g, '<del>$1</del>');

  // Links - sanitize href to prevent javascript: protocol XSS
  html = html.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, text, url) => {
    const safeUrl = url.trim().toLowerCase();
    if (safeUrl.startsWith('javascript:') || safeUrl.startsWith('data:') || safeUrl.startsWith('vbscript:')) {
      return text; // Strip dangerous protocols
    }
    return `<a href="${url}" target="_blank" rel="noopener noreferrer">${text}</a>`;
  });

  // Images - sanitize src to prevent javascript: protocol XSS
  html = html.replace(/!\[([^\]]*)\]\(([^)]+)\)/g, (_, alt, src) => {
    const safeSrc = src.trim().toLowerCase();
    if (safeSrc.startsWith('javascript:') || safeSrc.startsWith('data:text/html') || safeSrc.startsWith('vbscript:')) {
      return alt; // Strip dangerous protocols (allow safe data: images)
    }
    return `<img src="${src}" alt="${alt}" />`;
  });

  // Blockquotes
  html = html.replace(/^&gt; (.+)$/gm, '<blockquote>$1</blockquote>');

  // Horizontal rule
  html = html.replace(/^---$/gm, '<hr />');
  html = html.replace(/^\*\*\*$/gm, '<hr />');

  // Unordered lists
  html = html.replace(/^- (.+)$/gm, '<li>$1</li>');
  html = html.replace(/(<li>.*<\/li>\n?)+/g, '<ul>$&</ul>');

  // Ordered lists
  html = html.replace(/^\d+\. (.+)$/gm, '<li>$1</li>');

  // Paragraphs (wrap remaining text not in tags)
  const lines = html.split('\n');
  const result: string[] = [];
  let inParagraph = false;

  for (const line of lines) {
    const trimmed = line.trim();
    const isBlockElement = /^<(h[1-6]|ul|ol|li|blockquote|pre|hr|div)/.test(trimmed) ||
                          /<\/(h[1-6]|ul|ol|blockquote|pre)>$/.test(trimmed);

    if (trimmed === '') {
      if (inParagraph) {
        result.push('</p>');
        inParagraph = false;
      }
      result.push('');
    } else if (isBlockElement) {
      if (inParagraph) {
        result.push('</p>');
        inParagraph = false;
      }
      result.push(line);
    } else {
      if (!inParagraph) {
        result.push('<p>' + line);
        inParagraph = true;
      } else {
        result.push(line);
      }
    }
  }

  if (inParagraph) {
    result.push('</p>');
  }

  return result.join('\n');
}

export default function MarkdownPreview() {
  const { t } = useLanguage();
  const [markdown, setMarkdown] = useState(EXAMPLE_MARKDOWN);
  const [copiedMarkdown, setCopiedMarkdown] = useState(false);
  const [copiedHtml, setCopiedHtml] = useState(false);

  const htmlOutput = useMemo(() => parseMarkdown(markdown), [markdown]);

  const handleCopyMarkdown = useCallback(async () => {
    await navigator.clipboard.writeText(markdown);
    setCopiedMarkdown(true);
    setTimeout(() => setCopiedMarkdown(false), 1500);
  }, [markdown]);

  const handleCopyHtml = useCallback(async () => {
    await navigator.clipboard.writeText(htmlOutput);
    setCopiedHtml(true);
    setTimeout(() => setCopiedHtml(false), 1500);
  }, [htmlOutput]);

  const handleClear = useCallback(() => {
    setMarkdown('');
  }, []);

  const handleExample = useCallback(() => {
    setMarkdown(EXAMPLE_MARKDOWN);
  }, []);

  return (
    <div>
      <div className="text-center mb-8">
        <div className="text-4xl mb-4">📝</div>
        <h1 className="text-2xl text-white mb-2">{t('miniApp_markdownPreview_name')}</h1>
        <p className="text-gray-400">
          {t('miniApp_markdownPreview_desc')}
        </p>
      </div>

      {/* Actions */}
      <div className="flex gap-2 mb-4">
        <button
          onClick={handleExample}
          className="px-3 py-1 text-sm border border-gray-700 text-gray-400 hover:border-gray-600 transition-colors"
        >
          {t('miniApp_markdownPreview_loadExample')}
        </button>
        <button
          onClick={handleClear}
          className="px-3 py-1 text-sm border border-gray-700 text-gray-400 hover:border-gray-600 transition-colors"
        >
          {t('miniApp_common_clear')}
        </button>
      </div>

      {/* Editor and Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Markdown Input */}
        <div className="border border-gray-700">
          <div className="flex justify-between items-center p-3 border-b border-gray-700 bg-gray-900/50">
            <span className="text-gray-500 text-xs">{t('miniApp_markdownPreview_markdown')}</span>
            <button
              onClick={handleCopyMarkdown}
              className="text-gray-500 hover:text-cyan-400 transition-colors text-sm"
            >
              {copiedMarkdown ? t('miniApp_common_copied') : t('miniApp_common_copy')}
            </button>
          </div>
          <textarea
            value={markdown}
            onChange={(e) => setMarkdown(e.target.value)}
            placeholder={t('miniApp_markdownPreview_placeholder')}
            className="w-full h-96 p-4 bg-gray-900 text-gray-300 font-mono text-sm resize-none focus:outline-none"
            spellCheck={false}
          />
        </div>

        {/* Preview Output */}
        <div className="border border-gray-700">
          <div className="flex justify-between items-center p-3 border-b border-gray-700 bg-gray-900/50">
            <span className="text-gray-500 text-xs">{t('miniApp_markdownPreview_preview')}</span>
            <button
              onClick={handleCopyHtml}
              className="text-gray-500 hover:text-cyan-400 transition-colors text-sm"
            >
              {copiedHtml ? t('miniApp_common_copied') : t('miniApp_markdownPreview_copyHtml')}
            </button>
          </div>
          <div
            className="h-96 p-4 overflow-y-auto markdown-preview"
            dangerouslySetInnerHTML={{ __html: htmlOutput }}
          />
        </div>
      </div>

      {/* Stats */}
      <div className="flex gap-4 mt-4 pt-4 border-t border-gray-700/50">
        <div className="text-gray-500 text-xs">
          {t('miniApp_markdownPreview_characters')}: <span className="text-cyan-400">{markdown.length}</span>
        </div>
        <div className="text-gray-500 text-xs">
          {t('miniApp_markdownPreview_lines')}: <span className="text-cyan-400">{markdown.split('\n').length}</span>
        </div>
        <div className="text-gray-500 text-xs">
          {t('miniApp_markdownPreview_words')}: <span className="text-cyan-400">{markdown.trim().split(/\s+/).filter(w => w.length > 0).length}</span>
        </div>
      </div>

      {/* Styles for preview */}
      <style jsx global>{`
        .markdown-preview {
          color: #d1d5db;
          line-height: 1.6;
        }
        .markdown-preview h1 {
          color: white;
          font-size: 1.75rem;
          font-weight: 700;
          margin-bottom: 0.75rem;
          margin-top: 1rem;
          border-bottom: 1px solid #374151;
          padding-bottom: 0.5rem;
        }
        .markdown-preview h2 {
          color: white;
          font-size: 1.375rem;
          font-weight: 600;
          margin-bottom: 0.5rem;
          margin-top: 1rem;
        }
        .markdown-preview h3 {
          color: white;
          font-size: 1.125rem;
          font-weight: 600;
          margin-bottom: 0.5rem;
          margin-top: 0.75rem;
        }
        .markdown-preview p {
          margin-bottom: 0.75rem;
        }
        .markdown-preview a {
          color: #22d3ee;
          text-decoration: underline;
        }
        .markdown-preview a:hover {
          color: #67e8f9;
        }
        .markdown-preview strong {
          color: white;
          font-weight: 600;
        }
        .markdown-preview em {
          font-style: italic;
        }
        .markdown-preview ul, .markdown-preview ol {
          margin-left: 1.5rem;
          margin-bottom: 0.75rem;
        }
        .markdown-preview li {
          margin-bottom: 0.25rem;
        }
        .markdown-preview blockquote {
          border-left: 3px solid #22d3ee;
          padding-left: 1rem;
          margin: 0.75rem 0;
          color: #9ca3af;
          font-style: italic;
        }
        .markdown-preview hr {
          border: none;
          border-top: 1px solid #374151;
          margin: 1rem 0;
        }
        .markdown-preview .inline-code {
          background: #1f2937;
          padding: 0.125rem 0.375rem;
          border-radius: 0.25rem;
          font-family: monospace;
          font-size: 0.875em;
          color: #f472b6;
        }
        .markdown-preview .code-block {
          background: #111827;
          border: 1px solid #374151;
          padding: 1rem;
          margin: 0.75rem 0;
          overflow-x: auto;
          font-family: monospace;
          font-size: 0.875rem;
        }
        .markdown-preview .code-block code {
          color: #a5f3fc;
        }
        .markdown-preview img {
          max-width: 100%;
          border-radius: 0.25rem;
        }
        .markdown-preview del {
          text-decoration: line-through;
          color: #6b7280;
        }
      `}</style>

      {/* Info */}
      <div className="mt-6 text-gray-500 text-xs">
        <p>{t('miniApp_markdownPreview_infoText')}</p>
      </div>
    </div>
  );
}
