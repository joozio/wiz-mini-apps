'use client';

import { useState } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';

interface CaseResult {
  name: string;
  value: string;
  description: string;
}

function toTitleCase(text: string): string {
  return text.toLowerCase().replace(/\b\w/g, (char) => char.toUpperCase());
}

function toSentenceCase(text: string): string {
  return text.toLowerCase().replace(/(^\s*\w|[.!?]\s*\w)/g, (char) => char.toUpperCase());
}

function toCamelCase(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-zA-Z0-9]+(.)/g, (_, char) => char.toUpperCase())
    .replace(/^[A-Z]/, (char) => char.toLowerCase());
}

function toPascalCase(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-zA-Z0-9]+(.)/g, (_, char) => char.toUpperCase())
    .replace(/^[a-z]/, (char) => char.toUpperCase());
}

function toSnakeCase(text: string): string {
  return text
    .replace(/([a-z])([A-Z])/g, '$1_$2')
    .replace(/[\s\-]+/g, '_')
    .toLowerCase();
}

function toKebabCase(text: string): string {
  return text
    .replace(/([a-z])([A-Z])/g, '$1-$2')
    .replace(/[\s_]+/g, '-')
    .toLowerCase();
}

function toConstantCase(text: string): string {
  return text
    .replace(/([a-z])([A-Z])/g, '$1_$2')
    .replace(/[\s\-]+/g, '_')
    .toUpperCase();
}

function toAlternatingCase(text: string): string {
  return text
    .split('')
    .map((char, i) => (i % 2 === 0 ? char.toLowerCase() : char.toUpperCase()))
    .join('');
}

function toInverseCase(text: string): string {
  return text
    .split('')
    .map((char) => {
      if (char === char.toUpperCase()) return char.toLowerCase();
      return char.toUpperCase();
    })
    .join('');
}

export default function CaseConverter() {
  const { t } = useLanguage();
  const [text, setText] = useState('');
  const [copied, setCopied] = useState<string | null>(null);

  const cases: CaseResult[] = text.trim() ? [
    { name: 'UPPERCASE', value: text.toUpperCase(), description: t('miniApp_caseConverter_descUppercase') },
    { name: 'lowercase', value: text.toLowerCase(), description: t('miniApp_caseConverter_descLowercase') },
    { name: 'Title Case', value: toTitleCase(text), description: t('miniApp_caseConverter_descTitle') },
    { name: 'Sentence case', value: toSentenceCase(text), description: t('miniApp_caseConverter_descSentence') },
    { name: 'camelCase', value: toCamelCase(text), description: 'firstWordLowerRestUpper' },
    { name: 'PascalCase', value: toPascalCase(text), description: 'AllWordsCapitalized' },
    { name: 'snake_case', value: toSnakeCase(text), description: 'words_with_underscores' },
    { name: 'kebab-case', value: toKebabCase(text), description: 'words-with-dashes' },
    { name: 'CONSTANT_CASE', value: toConstantCase(text), description: 'UPPER_WITH_UNDERSCORES' },
    { name: 'aLtErNaTiNg', value: toAlternatingCase(text), description: 'eVeRy OtHeR lEtTeR' },
    { name: 'InVeRsE cAsE', value: toInverseCase(text), description: t('miniApp_caseConverter_descInverse') },
  ] : [];

  const handleCopy = async (value: string, name: string) => {
    await navigator.clipboard.writeText(value);
    setCopied(name);
    setTimeout(() => setCopied(null), 1500);
  };

  const handleClear = () => {
    setText('');
  };

  return (
    <div>
      <div className="text-center mb-8">
        <div className="text-4xl mb-4">🔠</div>
        <h1 className="text-2xl text-white mb-2">{t('miniApp_caseConverter_name')}</h1>
        <p className="text-gray-400">
          {t('miniApp_caseConverter_subtitle')}
        </p>
      </div>

      {/* Input Area */}
      <div className="mb-6">
        <div className="flex justify-between items-center mb-2">
          <label className="text-gray-400 text-sm">{t('miniApp_caseConverter_inputLabel')}</label>
          {text && (
            <button
              onClick={handleClear}
              className="text-gray-500 text-xs hover:text-cyan-400 transition-colors"
            >
              {t('miniApp_common_clear')}
            </button>
          )}
        </div>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={t('miniApp_caseConverter_placeholder')}
          className="w-full h-32 bg-gray-900 border border-gray-700 p-4 text-white placeholder-gray-500 focus:border-cyan-400 focus:outline-none resize-none font-mono"
          autoFocus
        />
      </div>

      {/* Results */}
      {cases.length > 0 && (
        <div className="space-y-3">
          {cases.map((caseResult) => (
            <div
              key={caseResult.name}
              className="border border-gray-700 p-4 hover:border-gray-600 transition-colors"
            >
              <div className="flex justify-between items-start gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-cyan-400 text-sm font-mono">{caseResult.name}</span>
                    <span className="text-gray-500 text-xs">— {caseResult.description}</span>
                  </div>
                  <div className="text-white font-mono text-sm break-all bg-gray-900/50 p-2 rounded">
                    {caseResult.value}
                  </div>
                </div>
                <button
                  onClick={() => handleCopy(caseResult.value, caseResult.name)}
                  className={`shrink-0 border px-3 py-1.5 text-sm transition-colors ${
                    copied === caseResult.name
                      ? 'border-green-500 text-green-400'
                      : 'border-gray-700 text-gray-400 hover:border-cyan-400 hover:text-cyan-400'
                  }`}
                >
                  {copied === caseResult.name ? t('miniApp_common_copied') : t('miniApp_common_copy')}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Empty State */}
      {!text.trim() && (
        <div className="border border-gray-800 border-dashed p-8 text-center">
          <p className="text-gray-500">
            {t('miniApp_caseConverter_emptyState')}
          </p>
        </div>
      )}

      {/* Quick Tips */}
      <div className="mt-8 text-gray-500 text-xs">
        <p className="mb-1">{t('miniApp_caseConverter_tipsTitle')}</p>
        <ul className="list-disc list-inside space-y-1">
          <li>{t('miniApp_caseConverter_tip1')}</li>
          <li>{t('miniApp_caseConverter_tip2')}</li>
          <li>{t('miniApp_caseConverter_tip3')}</li>
          <li>{t('miniApp_caseConverter_tip4')}</li>
        </ul>
      </div>
    </div>
  );
}
