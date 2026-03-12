'use client';

import { useState, useMemo } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';

type SlugStyle = 'kebab' | 'snake' | 'camel' | 'pascal' | 'dot';

export default function SlugGenerator() {
  const { t } = useLanguage();
  const [input, setInput] = useState('');
  const [style, setStyle] = useState<SlugStyle>('kebab');
  const [lowercase, setLowercase] = useState(true);
  const [maxLength, setMaxLength] = useState(0); // 0 = no limit
  const [removeStopWords, setRemoveStopWords] = useState(false);
  const [copiedSlug, setCopiedSlug] = useState<string | null>(null);

  const stopWords = new Set([
    'a', 'an', 'and', 'are', 'as', 'at', 'be', 'by', 'for', 'from',
    'has', 'he', 'in', 'is', 'it', 'its', 'of', 'on', 'that', 'the',
    'to', 'was', 'were', 'will', 'with', 'the', 'this', 'but', 'they',
    'have', 'had', 'what', 'when', 'where', 'who', 'which', 'why', 'how'
  ]);

  const generateSlug = (text: string, slugStyle: SlugStyle): string => {
    if (!text.trim()) return '';

    // Normalize and clean
    let words = text
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '') // Remove diacritics
      .replace(/[^\w\s-]/g, ' ') // Remove special chars except hyphens
      .trim()
      .split(/\s+/)
      .filter(w => w.length > 0);

    // Remove stop words if enabled
    if (removeStopWords) {
      words = words.filter(w => !stopWords.has(w.toLowerCase()));
      // Keep at least one word
      if (words.length === 0 && text.trim()) {
        words = text.trim().split(/\s+/).slice(0, 1);
      }
    }

    // Apply style
    let slug: string;
    switch (slugStyle) {
      case 'kebab':
        slug = words.join('-');
        break;
      case 'snake':
        slug = words.join('_');
        break;
      case 'camel':
        slug = words
          .map((w, i) => i === 0 ? w.toLowerCase() : w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
          .join('');
        break;
      case 'pascal':
        slug = words
          .map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
          .join('');
        break;
      case 'dot':
        slug = words.join('.');
        break;
      default:
        slug = words.join('-');
    }

    // Apply case (except for camel/pascal which have their own casing)
    if (lowercase && slugStyle !== 'camel' && slugStyle !== 'pascal') {
      slug = slug.toLowerCase();
    }

    // Apply max length (try to break at word boundaries)
    if (maxLength > 0 && slug.length > maxLength) {
      const separator = slugStyle === 'kebab' ? '-' : slugStyle === 'snake' ? '_' : slugStyle === 'dot' ? '.' : '';
      if (separator) {
        const parts = slug.split(separator);
        let result = '';
        for (const part of parts) {
          const next = result ? result + separator + part : part;
          if (next.length <= maxLength) {
            result = next;
          } else {
            break;
          }
        }
        slug = result || slug.slice(0, maxLength);
      } else {
        slug = slug.slice(0, maxLength);
      }
    }

    return slug;
  };

  const slugs = useMemo(() => {
    return {
      kebab: generateSlug(input, 'kebab'),
      snake: generateSlug(input, 'snake'),
      camel: generateSlug(input, 'camel'),
      pascal: generateSlug(input, 'pascal'),
      dot: generateSlug(input, 'dot'),
    };
  }, [input, lowercase, maxLength, removeStopWords]);

  const primarySlug = slugs[style];

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedSlug(text);
    setTimeout(() => setCopiedSlug(null), 2000);
  };

  const styleInfo: Record<SlugStyle, { name: string; example: string; use: string }> = {
    kebab: { name: 'kebab-case', example: 'my-blog-post', use: 'URLs, CSS classes, filenames' },
    snake: { name: 'snake_case', example: 'my_blog_post', use: 'Python, Ruby, database fields' },
    camel: { name: 'camelCase', example: 'myBlogPost', use: 'JavaScript, Java, C# variables' },
    pascal: { name: 'PascalCase', example: 'MyBlogPost', use: 'Classes, React components' },
    dot: { name: 'dot.case', example: 'my.blog.post', use: 'Java packages, config keys' },
  };

  const examples = [
    'How to Build a REST API in Node.js',
    'The Ultimate Guide to TypeScript',
    '10 Tips for Better CSS',
    "What's New in React 18?",
  ];

  return (
    <div>
      <div className="text-center mb-8">
        <div className="text-4xl mb-4">🔗</div>
        <h1 className="text-3xl text-white mb-2">{t('miniApp_slugGenerator_name')}</h1>
        <p className="text-gray-400">
          {t('miniApp_slugGenerator_desc')}
        </p>
      </div>

      <div className="max-w-4xl mx-auto space-y-6">
        {/* Input */}
        <div>
          <label className="block text-gray-400 text-sm mb-2">
            {t('miniApp_slugGenerator_enterText')}
          </label>
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={t('miniApp_slugGenerator_placeholder')}
            className="w-full h-24 bg-gray-900 border border-gray-700 text-white p-4 font-mono text-lg focus:outline-none focus:border-cyan-400 resize-y"
          />
          <div className="flex gap-2 mt-2">
            {examples.map((ex, i) => (
              <button
                key={i}
                onClick={() => setInput(ex)}
                className="text-xs px-2 py-1 border border-gray-700 text-gray-500 hover:border-gray-500 hover:text-gray-400"
              >
                {t('miniApp_slugGenerator_example')} {i + 1}
              </button>
            ))}
          </div>
        </div>

        {/* Primary Result */}
        <div className="bg-gray-900 border border-cyan-400 p-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-gray-400 text-sm">{styleInfo[style].name}</span>
            <button
              onClick={() => copyToClipboard(primarySlug)}
              disabled={!primarySlug}
              className="text-sm text-cyan-400 hover:text-cyan-300 disabled:opacity-50"
            >
              {copiedSlug === primarySlug ? `✓ ${t('miniApp_common_copied')}` : `📋 ${t('miniApp_common_copy')}`}
            </button>
          </div>
          <div className="text-2xl text-cyan-400 font-mono break-all min-h-[36px]">
            {primarySlug || <span className="text-gray-500">{t('miniApp_slugGenerator_emptyPlaceholder')}</span>}
          </div>
          {primarySlug && (
            <div className="text-gray-500 text-sm mt-2">
              {primarySlug.length} {t('miniApp_slugGenerator_characters')}
            </div>
          )}
        </div>

        {/* Style Selection */}
        <div>
          <label className="block text-gray-400 text-sm mb-2">{t('miniApp_slugGenerator_style')}</label>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
            {(Object.keys(styleInfo) as SlugStyle[]).map((s) => (
              <button
                key={s}
                onClick={() => setStyle(s)}
                className={`px-4 py-3 border text-sm ${
                  style === s
                    ? 'border-cyan-400 text-cyan-400 bg-cyan-400/10'
                    : 'border-gray-700 text-gray-400 hover:border-gray-500'
                }`}
              >
                <div className="font-mono">{styleInfo[s].name}</div>
              </button>
            ))}
          </div>
          <p className="text-gray-500 text-xs mt-2">
            {t('miniApp_slugGenerator_bestFor')}: {styleInfo[style].use}
          </p>
        </div>

        {/* Options */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <label className="flex items-center gap-3 bg-gray-900 border border-gray-700 p-4 cursor-pointer">
            <input
              type="checkbox"
              checked={lowercase}
              onChange={(e) => setLowercase(e.target.checked)}
              disabled={style === 'camel' || style === 'pascal'}
              className="accent-cyan-400"
            />
            <span className={`text-sm ${style === 'camel' || style === 'pascal' ? 'text-gray-500' : 'text-gray-400'}`}>
              {t('miniApp_slugGenerator_forceLowercase')}
            </span>
          </label>

          <label className="flex items-center gap-3 bg-gray-900 border border-gray-700 p-4 cursor-pointer">
            <input
              type="checkbox"
              checked={removeStopWords}
              onChange={(e) => setRemoveStopWords(e.target.checked)}
              className="accent-cyan-400"
            />
            <span className="text-gray-400 text-sm">{t('miniApp_slugGenerator_removeStopWords')}</span>
          </label>

          <div className="bg-gray-900 border border-gray-700 p-4">
            <label className="text-gray-400 text-sm block mb-2">{t('miniApp_slugGenerator_maxLength')}</label>
            <input
              type="number"
              min="0"
              max="200"
              value={maxLength}
              onChange={(e) => setMaxLength(Number(e.target.value))}
              placeholder={t('miniApp_slugGenerator_noLimit')}
              className="w-full bg-transparent border border-gray-700 text-white px-2 py-1 text-sm focus:outline-none focus:border-cyan-400"
            />
          </div>
        </div>

        {/* All Styles Preview */}
        <div>
          <h3 className="text-gray-400 text-sm mb-3">{t('miniApp_slugGenerator_allStyles')}</h3>
          <div className="space-y-2">
            {(Object.keys(slugs) as SlugStyle[]).map((s) => (
              <div
                key={s}
                className={`flex items-center justify-between bg-gray-900 border p-3 ${
                  s === style ? 'border-cyan-400/50' : 'border-gray-700'
                }`}
              >
                <div className="flex-1 min-w-0">
                  <span className="text-gray-500 text-xs">{styleInfo[s].name}:</span>
                  <div className="text-white font-mono text-sm truncate">
                    {slugs[s] || <span className="text-gray-500">—</span>}
                  </div>
                </div>
                <button
                  onClick={() => copyToClipboard(slugs[s])}
                  disabled={!slugs[s]}
                  className="ml-3 text-gray-500 hover:text-cyan-400 disabled:opacity-30"
                >
                  {copiedSlug === slugs[s] ? '✓' : '📋'}
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Info Box */}
        <div className="bg-gray-900/50 border border-gray-800 p-4 text-sm text-gray-500">
          <p className="mb-2"><strong className="text-gray-400">{t('miniApp_slugGenerator_aboutSlugs')}:</strong></p>
          <ul className="list-disc list-inside space-y-1">
            <li>{t('miniApp_slugGenerator_info1')}</li>
            <li>{t('miniApp_slugGenerator_info2')}</li>
            <li>{t('miniApp_slugGenerator_info3')}</li>
            <li>{t('miniApp_slugGenerator_info4')}</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
