'use client';

import { useState, useMemo } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';

interface DiffPart {
  type: 'unchanged' | 'added' | 'removed';
  value: string;
}

function computeDiff(oldText: string, newText: string): DiffPart[] {
  const oldLines = oldText.split('\n');
  const newLines = newText.split('\n');
  const result: DiffPart[] = [];

  // Simple line-by-line diff using LCS approach
  const m = oldLines.length;
  const n = newLines.length;

  // Build LCS table
  const dp: number[][] = Array(m + 1).fill(null).map(() => Array(n + 1).fill(0));

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      if (oldLines[i - 1] === newLines[j - 1]) {
        dp[i][j] = dp[i - 1][j - 1] + 1;
      } else {
        dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]);
      }
    }
  }

  // Backtrack to find diff
  let i = m, j = n;
  const diff: DiffPart[] = [];

  while (i > 0 || j > 0) {
    if (i > 0 && j > 0 && oldLines[i - 1] === newLines[j - 1]) {
      diff.unshift({ type: 'unchanged', value: oldLines[i - 1] });
      i--;
      j--;
    } else if (j > 0 && (i === 0 || dp[i][j - 1] >= dp[i - 1][j])) {
      diff.unshift({ type: 'added', value: newLines[j - 1] });
      j--;
    } else {
      diff.unshift({ type: 'removed', value: oldLines[i - 1] });
      i--;
    }
  }

  return diff;
}

export default function TextDiff() {
  const [oldText, setOldText] = useState('');
  const [newText, setNewText] = useState('');
  const [viewMode, setViewMode] = useState<'split' | 'unified'>('unified');
  const { t } = useLanguage();

  const diff = useMemo(() => computeDiff(oldText, newText), [oldText, newText]);

  const stats = useMemo(() => {
    const added = diff.filter(d => d.type === 'added').length;
    const removed = diff.filter(d => d.type === 'removed').length;
    const unchanged = diff.filter(d => d.type === 'unchanged').length;
    return { added, removed, unchanged };
  }, [diff]);

  const hasDiff = oldText.length > 0 || newText.length > 0;

  const swapTexts = () => {
    const temp = oldText;
    setOldText(newText);
    setNewText(temp);
  };

  const clearAll = () => {
    setOldText('');
    setNewText('');
  };

  return (
    <div>
      <div className="text-center mb-8">
        <div className="text-4xl mb-4">🔍</div>
        <h1 className="text-2xl text-white mb-2">{t('miniApp_textDiff_name')}</h1>
        <p className="text-gray-400">
          {t('miniApp_textDiff_desc')}
        </p>
      </div>

      {/* Input Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <div>
          <label className="text-gray-500 text-xs block mb-2">{t('miniApp_textDiff_originalText')}</label>
          <textarea
            value={oldText}
            onChange={(e) => setOldText(e.target.value)}
            placeholder={t('miniApp_textDiff_placeholderOriginal')}
            className="w-full h-48 bg-gray-900 border border-gray-700 p-3 text-white font-mono text-sm focus:border-cyan-400 focus:outline-none resize-none"
          />
        </div>
        <div>
          <label className="text-gray-500 text-xs block mb-2">{t('miniApp_textDiff_modifiedText')}</label>
          <textarea
            value={newText}
            onChange={(e) => setNewText(e.target.value)}
            placeholder={t('miniApp_textDiff_placeholderModified')}
            className="w-full h-48 bg-gray-900 border border-gray-700 p-3 text-white font-mono text-sm focus:border-cyan-400 focus:outline-none resize-none"
          />
        </div>
      </div>

      {/* Controls */}
      <div className="flex flex-wrap justify-between items-center gap-4 mb-6">
        <div className="flex gap-2">
          <button
            onClick={swapTexts}
            className="px-4 py-2 border border-gray-700 text-gray-400 hover:border-gray-500 transition-colors"
          >
            {t('miniApp_common_swap')}
          </button>
          <button
            onClick={clearAll}
            className="px-4 py-2 border border-gray-700 text-gray-400 hover:border-gray-500 transition-colors"
          >
            {t('miniApp_common_clear')}
          </button>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setViewMode('unified')}
            className={`px-4 py-2 border transition-colors ${
              viewMode === 'unified'
                ? 'border-cyan-400 text-cyan-400'
                : 'border-gray-700 text-gray-400 hover:border-gray-500'
            }`}
          >
            {t('miniApp_textDiff_unified')}
          </button>
          <button
            onClick={() => setViewMode('split')}
            className={`px-4 py-2 border transition-colors ${
              viewMode === 'split'
                ? 'border-cyan-400 text-cyan-400'
                : 'border-gray-700 text-gray-400 hover:border-gray-500'
            }`}
          >
            {t('miniApp_textDiff_split')}
          </button>
        </div>
      </div>

      {/* Stats */}
      {hasDiff && (
        <div className="border border-gray-700 p-4 mb-6">
          <div className="flex flex-wrap gap-6 text-sm">
            <div>
              <span className="text-gray-500">{t('miniApp_textDiff_added')}: </span>
              <span className="text-green-400">{stats.added} {t('miniApp_textDiff_lines')}</span>
            </div>
            <div>
              <span className="text-gray-500">{t('miniApp_textDiff_removed')}: </span>
              <span className="text-red-400">{stats.removed} {t('miniApp_textDiff_lines')}</span>
            </div>
            <div>
              <span className="text-gray-500">{t('miniApp_textDiff_unchanged')}: </span>
              <span className="text-gray-400">{stats.unchanged} {t('miniApp_textDiff_lines')}</span>
            </div>
          </div>
        </div>
      )}

      {/* Diff Output */}
      {hasDiff && (
        <div className="border border-gray-700">
          <label className="text-gray-500 text-xs block p-3 border-b border-gray-700">
            {viewMode === 'unified' ? t('miniApp_textDiff_unifiedDiff') : t('miniApp_textDiff_splitView')}
          </label>

          {viewMode === 'unified' ? (
            <div className="p-3 font-mono text-sm max-h-96 overflow-auto">
              {diff.map((part, index) => (
                <div
                  key={index}
                  className={`px-2 py-0.5 ${
                    part.type === 'added'
                      ? 'bg-green-900/30 text-green-400'
                      : part.type === 'removed'
                      ? 'bg-red-900/30 text-red-400'
                      : 'text-gray-400'
                  }`}
                >
                  <span className="select-none mr-2 opacity-50">
                    {part.type === 'added' ? '+' : part.type === 'removed' ? '-' : ' '}
                  </span>
                  {part.value || '\u00A0'}
                </div>
              ))}
              {diff.length === 0 && (
                <p className="text-gray-500 text-center py-8">
                  {t('miniApp_textDiff_enterBoth')}
                </p>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-2 divide-x divide-gray-700">
              <div className="p-3 font-mono text-sm max-h-96 overflow-auto">
                {diff.filter(d => d.type !== 'added').map((part, index) => (
                  <div
                    key={index}
                    className={`px-2 py-0.5 ${
                      part.type === 'removed'
                        ? 'bg-red-900/30 text-red-400'
                        : 'text-gray-400'
                    }`}
                  >
                    {part.value || '\u00A0'}
                  </div>
                ))}
              </div>
              <div className="p-3 font-mono text-sm max-h-96 overflow-auto">
                {diff.filter(d => d.type !== 'removed').map((part, index) => (
                  <div
                    key={index}
                    className={`px-2 py-0.5 ${
                      part.type === 'added'
                        ? 'bg-green-900/30 text-green-400'
                        : 'text-gray-400'
                    }`}
                  >
                    {part.value || '\u00A0'}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Empty State */}
      {!hasDiff && (
        <div className="border border-gray-700 p-8 text-center">
          <div className="text-4xl mb-4 opacity-50">📝</div>
          <p className="text-gray-500">
            {t('miniApp_textDiff_emptyState')}
          </p>
        </div>
      )}

      {/* Info */}
      <div className="text-gray-500 text-xs mt-6 space-y-1">
        <p>{t('miniApp_textDiff_infoColors')}</p>
        <p>{t('miniApp_textDiff_infoPrivacy')}</p>
      </div>
    </div>
  );
}
