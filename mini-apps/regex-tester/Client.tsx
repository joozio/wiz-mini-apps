'use client';

import { useState, useCallback, useMemo } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';

interface CommonPattern {
  name: string;
  pattern: string;
  description: string;
}

const commonPatterns: CommonPattern[] = [
  { name: 'Email', pattern: '^[\\w.-]+@[\\w.-]+\\.[a-zA-Z]{2,}$', description: 'Standard email format' },
  { name: 'URL', pattern: '^https?:\\/\\/[\\w.-]+(?:\\.[\\w.-]+)+[\\w.,@?^=%&:/~+#-]*$', description: 'HTTP/HTTPS URLs' },
  { name: 'Phone (US)', pattern: '^\\+?1?[-.\\s]?\\(?\\d{3}\\)?[-.\\s]?\\d{3}[-.\\s]?\\d{4}$', description: 'US phone numbers' },
  { name: 'IPv4', pattern: '^(?:(?:25[0-5]|2[0-4]\\d|[01]?\\d\\d?)\\.){3}(?:25[0-5]|2[0-4]\\d|[01]?\\d\\d?)$', description: 'IPv4 addresses' },
  { name: 'Date (ISO)', pattern: '^\\d{4}-(?:0[1-9]|1[0-2])-(?:0[1-9]|[12]\\d|3[01])$', description: 'YYYY-MM-DD format' },
  { name: 'Hex Color', pattern: '^#?([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$', description: '#FFF or #FFFFFF' },
  { name: 'UUID', pattern: '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$', description: 'UUID v4 format' },
  { name: 'Slug', pattern: '^[a-z0-9]+(?:-[a-z0-9]+)*$', description: 'URL-friendly slugs' },
];

interface MatchGroup {
  text: string;
  index: number;
  groups: string[];
}

export default function RegexTester() {
  const [pattern, setPattern] = useState('');
  const [testString, setTestString] = useState('');
  const [flags, setFlags] = useState({ g: true, i: false, m: false, s: false });
  const [copied, setCopied] = useState<'pattern' | 'test' | null>(null);
  const { t } = useLanguage();

  const flagString = useMemo(() => {
    return Object.entries(flags)
      .filter(([, enabled]) => enabled)
      .map(([flag]) => flag)
      .join('');
  }, [flags]);

  const result = useMemo(() => {
    if (!pattern) {
      return { valid: true, error: null, matches: [], matchCount: 0 };
    }

    try {
      const regex = new RegExp(pattern, flagString);
      const matches: MatchGroup[] = [];

      if (flags.g) {
        let match;
        while ((match = regex.exec(testString)) !== null) {
          matches.push({
            text: match[0],
            index: match.index,
            groups: match.slice(1),
          });
          // Prevent infinite loops on zero-width matches
          if (match.index === regex.lastIndex) {
            regex.lastIndex++;
          }
        }
      } else {
        const match = regex.exec(testString);
        if (match) {
          matches.push({
            text: match[0],
            index: match.index,
            groups: match.slice(1),
          });
        }
      }

      return {
        valid: true,
        error: null,
        matches,
        matchCount: matches.length,
      };
    } catch (e) {
      return {
        valid: false,
        error: e instanceof Error ? e.message : t('miniApp_regexTester_invalidRegex'),
        matches: [],
        matchCount: 0,
      };
    }
  }, [pattern, testString, flagString, flags.g, t]);

  const highlightedText = useMemo(() => {
    if (!testString || !result.valid || result.matches.length === 0) {
      return null;
    }

    const parts: { text: string; isMatch: boolean; matchIndex: number }[] = [];
    let lastIndex = 0;

    result.matches.forEach((match, idx) => {
      if (match.index > lastIndex) {
        parts.push({ text: testString.slice(lastIndex, match.index), isMatch: false, matchIndex: -1 });
      }
      parts.push({ text: match.text, isMatch: true, matchIndex: idx });
      lastIndex = match.index + match.text.length;
    });

    if (lastIndex < testString.length) {
      parts.push({ text: testString.slice(lastIndex), isMatch: false, matchIndex: -1 });
    }

    return parts;
  }, [testString, result.valid, result.matches]);

  const handleCopy = useCallback(async (type: 'pattern' | 'test', value: string) => {
    if (value) {
      await navigator.clipboard.writeText(value);
      setCopied(type);
      setTimeout(() => setCopied(null), 1500);
    }
  }, []);

  const handleLoadPattern = useCallback((p: CommonPattern) => {
    setPattern(p.pattern);
  }, []);

  const toggleFlag = useCallback((flag: keyof typeof flags) => {
    setFlags(prev => ({ ...prev, [flag]: !prev[flag] }));
  }, []);

  const handleClear = useCallback(() => {
    setPattern('');
    setTestString('');
  }, []);

  return (
    <div>
      <div className="text-center mb-8">
        <div className="text-4xl mb-4">🔎</div>
        <h1 className="text-2xl text-white mb-2">{t('miniApp_regexTester_name')}</h1>
        <p className="text-gray-400">
          {t('miniApp_regexTester_desc')}
        </p>
      </div>

      {/* Pattern Input */}
      <div className="mb-4">
        <div className="flex justify-between items-center mb-2">
          <label className="text-gray-500 text-xs">{t('miniApp_regexTester_pattern')}</label>
          <div className="flex gap-2">
            <button
              onClick={handleClear}
              className="text-gray-500 hover:text-gray-400 text-xs"
            >
              {t('miniApp_common_clear')}
            </button>
            <button
              onClick={() => handleCopy('pattern', pattern)}
              className="text-cyan-400 hover:text-white text-xs transition-colors"
            >
              {copied === 'pattern' ? t('miniApp_common_copied') : t('miniApp_common_copy')}
            </button>
          </div>
        </div>
        <div className="flex border border-gray-700 focus-within:border-cyan-400">
          <span className="px-3 py-3 bg-gray-900 text-gray-500 font-mono">/</span>
          <input
            type="text"
            value={pattern}
            onChange={(e) => setPattern(e.target.value)}
            placeholder={t('miniApp_regexTester_placeholderPattern')}
            className="flex-1 bg-gray-900 px-2 py-3 text-white font-mono text-sm focus:outline-none"
          />
          <span className="px-3 py-3 bg-gray-900 text-gray-500 font-mono">/{flagString}</span>
        </div>
        {!result.valid && result.error && (
          <p className="text-red-400 text-xs mt-2">{result.error}</p>
        )}
      </div>

      {/* Flags */}
      <div className="mb-6">
        <label className="text-gray-500 text-xs block mb-2">{t('miniApp_regexTester_flags')}</label>
        <div className="flex gap-2">
          {([
            { key: 'g', label: t('miniApp_regexTester_flagGlobal'), desc: t('miniApp_regexTester_flagGlobalDesc') },
            { key: 'i', label: t('miniApp_regexTester_flagCaseInsensitive'), desc: t('miniApp_regexTester_flagCaseInsensitiveDesc') },
            { key: 'm', label: t('miniApp_regexTester_flagMultiline'), desc: t('miniApp_regexTester_flagMultilineDesc') },
            { key: 's', label: t('miniApp_regexTester_flagDotall'), desc: t('miniApp_regexTester_flagDotallDesc') },
          ] as const).map(({ key, label, desc }) => (
            <button
              key={key}
              onClick={() => toggleFlag(key)}
              className={`px-3 py-2 text-xs border transition-colors ${
                flags[key]
                  ? 'border-cyan-400 bg-cyan-400/10 text-cyan-400'
                  : 'border-gray-700 text-gray-500 hover:border-gray-500'
              }`}
              title={desc}
            >
              {label} ({key})
            </button>
          ))}
        </div>
      </div>

      {/* Test String Input */}
      <div className="mb-4">
        <div className="flex justify-between items-center mb-2">
          <label className="text-gray-500 text-xs">{t('miniApp_regexTester_testString')}</label>
          <button
            onClick={() => handleCopy('test', testString)}
            className="text-cyan-400 hover:text-white text-xs transition-colors"
          >
            {copied === 'test' ? t('miniApp_common_copied') : t('miniApp_common_copy')}
          </button>
        </div>
        <textarea
          value={testString}
          onChange={(e) => setTestString(e.target.value)}
          placeholder={t('miniApp_regexTester_placeholderTest')}
          className="w-full h-32 bg-gray-900 border border-gray-700 px-4 py-3 text-white font-mono text-sm resize-none focus:border-cyan-400 focus:outline-none"
        />
      </div>

      {/* Match Results */}
      <div className="mb-6">
        <div className="flex justify-between items-center mb-2">
          <label className="text-gray-500 text-xs">{t('miniApp_regexTester_matchResults')}</label>
          <span className="text-xs text-gray-500">
            {result.matchCount} {result.matchCount === 1 ? t('miniApp_regexTester_match') : t('miniApp_regexTester_matches')}
          </span>
        </div>

        {/* Highlighted Text */}
        {highlightedText && highlightedText.length > 0 ? (
          <div className="bg-gray-900 border border-gray-700 px-4 py-3 font-mono text-sm whitespace-pre-wrap break-all">
            {highlightedText.map((part, idx) => (
              <span
                key={idx}
                className={part.isMatch ? 'bg-cyan-400/30 text-cyan-400 border-b-2 border-cyan-400' : 'text-white'}
                title={part.isMatch ? `${t('miniApp_regexTester_matchLabel')} ${part.matchIndex + 1}` : undefined}
              >
                {part.text}
              </span>
            ))}
          </div>
        ) : (
          <div className="bg-gray-900 border border-gray-700 px-4 py-3 font-mono text-sm text-gray-500">
            {testString ? t('miniApp_regexTester_noMatches') : t('miniApp_regexTester_enterTestString')}
          </div>
        )}
      </div>

      {/* Match Groups */}
      {result.matches.length > 0 && (
        <div className="mb-6">
          <label className="text-gray-500 text-xs block mb-2">{t('miniApp_regexTester_matchDetails')}</label>
          <div className="space-y-2">
            {result.matches.map((match, idx) => (
              <div key={idx} className="bg-gray-900 border border-gray-700 px-4 py-3">
                <div className="flex justify-between items-start">
                  <div>
                    <span className="text-gray-500 text-xs">{t('miniApp_regexTester_matchLabel')} {idx + 1}</span>
                    <p className="text-cyan-400 font-mono text-sm break-all">&quot;{match.text}&quot;</p>
                  </div>
                  <span className="text-gray-500 text-xs">{t('miniApp_regexTester_index')}: {match.index}</span>
                </div>
                {match.groups.length > 0 && (
                  <div className="mt-2 pt-2 border-t border-gray-800">
                    <span className="text-gray-500 text-xs">{t('miniApp_regexTester_captureGroups')}:</span>
                    <div className="mt-1 space-y-1">
                      {match.groups.map((group, gIdx) => (
                        <div key={gIdx} className="flex gap-2 text-xs">
                          <span className="text-gray-500">${gIdx + 1}:</span>
                          <span className="text-yellow-400 font-mono">&quot;{group ?? ''}&quot;</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Common Patterns */}
      <div className="mb-6">
        <label className="text-gray-500 text-xs block mb-2">{t('miniApp_regexTester_commonPatterns')}</label>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
          {commonPatterns.map((p) => (
            <button
              key={p.name}
              onClick={() => handleLoadPattern(p)}
              className="border border-gray-700 px-3 py-2 text-left hover:border-cyan-400 transition-colors"
              title={p.description}
            >
              <span className="text-white text-xs block">{p.name}</span>
              <span className="text-gray-500 text-[10px]">{p.description}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Info */}
      <div className="text-gray-500 text-xs space-y-1">
        <p>{t('miniApp_regexTester_tips')}:</p>
        <ul className="list-disc list-inside ml-2">
          <li>{t('miniApp_regexTester_tipCaptureGroups')}</li>
          <li>{t('miniApp_regexTester_tipEscape')}</li>
          <li>{t('miniApp_regexTester_tipCommonPatterns')}</li>
          <li>{t('miniApp_regexTester_tipPrivacy')}</li>
        </ul>
      </div>
    </div>
  );
}
