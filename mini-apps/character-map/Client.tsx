'use client';

import { useState, useMemo } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';

interface CharacterCategory {
  name: string;
  ranges: Array<{ start: number; end: number }>;
}

const categories: CharacterCategory[] = [
  {
    name: 'Arrows',
    ranges: [{ start: 0x2190, end: 0x21FF }],
  },
  {
    name: 'Math Symbols',
    ranges: [{ start: 0x2200, end: 0x22FF }],
  },
  {
    name: 'Box Drawing',
    ranges: [{ start: 0x2500, end: 0x257F }],
  },
  {
    name: 'Block Elements',
    ranges: [{ start: 0x2580, end: 0x259F }],
  },
  {
    name: 'Geometric Shapes',
    ranges: [{ start: 0x25A0, end: 0x25FF }],
  },
  {
    name: 'Miscellaneous Symbols',
    ranges: [{ start: 0x2600, end: 0x26FF }],
  },
  {
    name: 'Dingbats',
    ranges: [{ start: 0x2700, end: 0x27BF }],
  },
  {
    name: 'Currency',
    ranges: [{ start: 0x20A0, end: 0x20CF }],
  },
  {
    name: 'Punctuation',
    ranges: [{ start: 0x2000, end: 0x206F }],
  },
  {
    name: 'Superscripts & Subscripts',
    ranges: [{ start: 0x2070, end: 0x209F }],
  },
  {
    name: 'Number Forms',
    ranges: [{ start: 0x2150, end: 0x218F }],
  },
  {
    name: 'Greek',
    ranges: [{ start: 0x0370, end: 0x03FF }],
  },
  {
    name: 'Latin Extended',
    ranges: [{ start: 0x0100, end: 0x017F }],
  },
  {
    name: 'Musical Symbols',
    ranges: [{ start: 0x1D100, end: 0x1D1FF }],
  },
];

function getCharactersFromRanges(ranges: Array<{ start: number; end: number }>): string[] {
  const chars: string[] = [];
  for (const range of ranges) {
    for (let code = range.start; code <= range.end; code++) {
      try {
        const char = String.fromCodePoint(code);
        // Skip control characters and unassigned
        if (char.trim() && !char.match(/[\p{Cc}\p{Cn}]/u)) {
          chars.push(char);
        }
      } catch {
        // Invalid code point
      }
    }
  }
  return chars;
}

export default function CharacterMap() {
  const { t } = useLanguage();
  const categoryLabels: Record<string, string> = {
    'Arrows': t('miniApp_characterMap_catArrows'),
    'Math Symbols': t('miniApp_characterMap_catMath'),
    'Box Drawing': t('miniApp_characterMap_catBox'),
    'Block Elements': t('miniApp_characterMap_catBlock'),
    'Geometric Shapes': t('miniApp_characterMap_catGeometric'),
    'Miscellaneous Symbols': t('miniApp_characterMap_catMisc'),
    'Dingbats': t('miniApp_characterMap_catDingbats'),
    'Currency': t('miniApp_characterMap_catCurrency'),
    'Punctuation': t('miniApp_characterMap_catPunctuation'),
    'Superscripts & Subscripts': t('miniApp_characterMap_catSuperSub'),
    'Number Forms': t('miniApp_characterMap_catNumbers'),
    'Greek': t('miniApp_characterMap_catGreek'),
    'Latin Extended': t('miniApp_characterMap_catLatin'),
    'Musical Symbols': t('miniApp_characterMap_catMusical'),
  };
  const [selectedCategory, setSelectedCategory] = useState<string>('Arrows');
  const [search, setSearch] = useState('');
  const [copied, setCopied] = useState<string | null>(null);
  const [recentChars, setRecentChars] = useState<string[]>([]);

  const characters = useMemo(() => {
    const category = categories.find(c => c.name === selectedCategory);
    if (!category) return [];
    return getCharactersFromRanges(category.ranges);
  }, [selectedCategory]);

  const filteredCharacters = useMemo(() => {
    if (!search.trim()) return characters;
    const searchLower = search.toLowerCase();
    return characters.filter(char => {
      const code = char.codePointAt(0);
      if (!code) return false;
      // Search by hex code
      const hex = code.toString(16).toUpperCase();
      if (hex.toLowerCase().includes(searchLower) || `U+${hex}`.toLowerCase().includes(searchLower)) {
        return true;
      }
      // Search by character itself
      if (char === search) return true;
      return false;
    });
  }, [characters, search]);

  const copyChar = async (char: string) => {
    try {
      await navigator.clipboard.writeText(char);
      setCopied(char);
      setTimeout(() => setCopied(null), 1500);

      // Add to recent (keep last 20, no duplicates)
      setRecentChars(prev => {
        const filtered = prev.filter(c => c !== char);
        return [char, ...filtered].slice(0, 20);
      });
    } catch {
      // Clipboard failed
    }
  };

  const getCharInfo = (char: string): { code: number; hex: string; html: string; css: string } => {
    const code = char.codePointAt(0) || 0;
    const hex = code.toString(16).toUpperCase().padStart(4, '0');
    return {
      code,
      hex: `U+${hex}`,
      html: `&#x${hex};`,
      css: `\\${hex}`,
    };
  };

  return (
    <div>
      <div className="text-center mb-8">
        <div className="text-4xl mb-4">🔤</div>
        <h1 className="text-2xl text-white mb-2">{t('miniApp_characterMap_name')}</h1>
        <p className="text-gray-400">
          {t('miniApp_characterMap_desc')}
        </p>
      </div>

      {/* Search */}
      <div className="mb-6">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={t('miniApp_characterMap_searchPlaceholder')}
          className="w-full bg-black border border-gray-700 p-3 text-white placeholder-gray-500 focus:border-cyan-400 focus:outline-none"
        />
      </div>

      {/* Category Tabs */}
      <div className="mb-6 flex flex-wrap gap-2">
        {categories.map(cat => (
          <button
            key={cat.name}
            onClick={() => setSelectedCategory(cat.name)}
            className={`px-3 py-1 text-sm border transition-colors ${
              selectedCategory === cat.name
                ? 'border-cyan-400 text-cyan-400 bg-cyan-400/10'
                : 'border-gray-700 text-gray-400 hover:border-gray-500'
            }`}
          >
            {categoryLabels[cat.name] || cat.name}
          </button>
        ))}
      </div>

      {/* Recent Characters */}
      {recentChars.length > 0 && (
        <div className="mb-6 border border-gray-700 p-4">
          <div className="text-gray-500 text-xs mb-2">{t('miniApp_characterMap_recent')}</div>
          <div className="flex flex-wrap gap-2">
            {recentChars.map((char, i) => (
              <button
                key={`${char}-${i}`}
                onClick={() => copyChar(char)}
                className={`w-10 h-10 border text-xl flex items-center justify-center transition-colors ${
                  copied === char
                    ? 'border-green-400 text-green-400 bg-green-400/10'
                    : 'border-gray-700 text-white hover:border-cyan-400'
                }`}
                title={getCharInfo(char).hex}
              >
                {char}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Character Grid */}
      <div className="border border-gray-700 p-4 mb-6">
        <div className="flex justify-between items-center mb-4">
          <div className="text-gray-500 text-xs">
            {(categoryLabels[selectedCategory] || selectedCategory).toUpperCase()} ({filteredCharacters.length} {t('miniApp_characterMap_characters')})
          </div>
          {copied && (
            <div className="text-green-400 text-xs">✓ {t('miniApp_common_copied')}</div>
          )}
        </div>

        {filteredCharacters.length === 0 ? (
          <div className="text-gray-500 text-center py-8">
            {t('miniApp_characterMap_noResults')}
          </div>
        ) : (
          <div className="grid grid-cols-8 sm:grid-cols-10 md:grid-cols-12 gap-1">
            {filteredCharacters.map((char, i) => {
              const info = getCharInfo(char);
              return (
                <button
                  key={`${char}-${i}`}
                  onClick={() => copyChar(char)}
                  className={`aspect-square border text-xl flex items-center justify-center transition-all group relative ${
                    copied === char
                      ? 'border-green-400 text-green-400 bg-green-400/10'
                      : 'border-gray-800 text-white hover:border-cyan-400 hover:bg-gray-900'
                  }`}
                  title={`${info.hex} - ${t('miniApp_characterMap_clickToCopy')}`}
                >
                  {char}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Selected Character Info */}
      {copied && (
        <div className="border border-cyan-400 p-4 mb-6 bg-cyan-400/5">
          <div className="text-center text-4xl mb-4">{copied}</div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            {(() => {
              const info = getCharInfo(copied);
              return (
                <>
                  <div>
                    <div className="text-gray-500 text-xs mb-1">UNICODE</div>
                    <code className="text-cyan-400">{info.hex}</code>
                  </div>
                  <div>
                    <div className="text-gray-500 text-xs mb-1">HTML</div>
                    <code className="text-cyan-400">{info.html}</code>
                  </div>
                  <div>
                    <div className="text-gray-500 text-xs mb-1">CSS</div>
                    <code className="text-cyan-400">{info.css}</code>
                  </div>
                  <div>
                    <div className="text-gray-500 text-xs mb-1">DECIMAL</div>
                    <code className="text-cyan-400">{info.code}</code>
                  </div>
                </>
              );
            })()}
          </div>
        </div>
      )}

      {/* Tips */}
      <div className="text-gray-500 text-xs space-y-1">
        <p>{t('miniApp_characterMap_tip1')}</p>
        <p>{t('miniApp_characterMap_tip2')}</p>
        <p>{t('miniApp_characterMap_tip3')}</p>
      </div>
    </div>
  );
}
