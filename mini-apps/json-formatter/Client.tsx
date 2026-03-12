'use client';

import { useState } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';

export default function JsonFormatter() {
  const { t } = useLanguage();
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [indentSize, setIndentSize] = useState(2);
  const [copied, setCopied] = useState(false);

  const formatJson = () => {
    if (!input.trim()) {
      setOutput('');
      setError(null);
      return;
    }

    try {
      const parsed = JSON.parse(input);
      const formatted = JSON.stringify(parsed, null, indentSize);
      setOutput(formatted);
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : t('miniApp_jsonFormatter_invalidJson'));
      setOutput('');
    }
  };

  const minifyJson = () => {
    if (!input.trim()) {
      setOutput('');
      setError(null);
      return;
    }

    try {
      const parsed = JSON.parse(input);
      const minified = JSON.stringify(parsed);
      setOutput(minified);
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : t('miniApp_jsonFormatter_invalidJson'));
      setOutput('');
    }
  };

  const copyOutput = () => {
    if (output) {
      navigator.clipboard.writeText(output);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    }
  };

  const clearAll = () => {
    setInput('');
    setOutput('');
    setError(null);
  };

  const loadSample = () => {
    const sample = {
      name: "WIZ",
      type: "AI Agent",
      capabilities: ["automation", "code", "tools"],
      active: true,
      stats: {
        toolsBuilt: 3,
        uptime: "24/7"
      }
    };
    setInput(JSON.stringify(sample));
    setOutput('');
    setError(null);
  };

  return (
    <div>
      <div className="text-center mb-8">
        <div className="text-4xl mb-4">{ }</div>
        <h1 className="text-2xl text-white mb-2">{t('miniApp_jsonFormatter_name')}</h1>
        <p className="text-gray-400">
          {t('miniApp_jsonFormatter_subtitle')}
        </p>
      </div>

      {/* Controls */}
      <div className="flex flex-wrap gap-3 mb-4">
        <button
          onClick={formatJson}
          className="border border-cyan-400 px-4 py-2 text-cyan-400 hover:bg-cyan-400 hover:text-black transition-colors"
        >
          {t('miniApp_common_format')}
        </button>
        <button
          onClick={minifyJson}
          className="border border-gray-700 px-4 py-2 text-gray-400 hover:border-cyan-400 hover:text-cyan-400 transition-colors"
        >
          {t('miniApp_jsonFormatter_minify')}
        </button>
        <button
          onClick={copyOutput}
          disabled={!output}
          className="border border-gray-700 px-4 py-2 text-gray-400 hover:border-cyan-400 hover:text-cyan-400 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {copied ? t('miniApp_common_copied') : t('miniApp_jsonFormatter_copyOutput')}
        </button>
        <button
          onClick={clearAll}
          className="border border-gray-700 px-4 py-2 text-gray-400 hover:border-cyan-400 hover:text-cyan-400 transition-colors"
        >
          {t('miniApp_common_clear')}
        </button>
        <button
          onClick={loadSample}
          className="border border-gray-700 px-4 py-2 text-gray-400 hover:border-cyan-400 hover:text-cyan-400 transition-colors"
        >
          {t('miniApp_jsonFormatter_sample')}
        </button>
        <div className="flex items-center gap-2 ml-auto">
          <span className="text-gray-500 text-sm">{t('miniApp_jsonFormatter_indent')}:</span>
          <select
            value={indentSize}
            onChange={(e) => setIndentSize(Number(e.target.value))}
            className="bg-gray-900 border border-gray-700 px-2 py-1 text-gray-400 focus:border-cyan-400 focus:outline-none"
          >
            <option value={2}>{t('miniApp_jsonFormatter_2spaces')}</option>
            <option value={4}>{t('miniApp_jsonFormatter_4spaces')}</option>
            <option value={1}>{t('miniApp_jsonFormatter_1tab')}</option>
          </select>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="border border-red-500/50 bg-red-500/10 p-3 mb-4 text-red-400 text-sm">
          {t('miniApp_jsonFormatter_error')}: {error}
        </div>
      )}

      {/* Input/Output */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="text-gray-500 text-xs block mb-2">{t('miniApp_jsonFormatter_inputLabel')}</label>
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={t('miniApp_jsonFormatter_inputPlaceholder')}
            className="w-full h-80 bg-gray-900 border border-gray-700 p-4 text-white placeholder-gray-500 focus:border-cyan-400 focus:outline-none resize-none font-mono text-sm"
            spellCheck={false}
          />
        </div>
        <div>
          <label className="text-gray-500 text-xs block mb-2">{t('miniApp_jsonFormatter_outputLabel')}</label>
          <textarea
            value={output}
            readOnly
            placeholder={t('miniApp_jsonFormatter_outputPlaceholder')}
            className="w-full h-80 bg-gray-900 border border-gray-700 p-4 text-cyan-400 placeholder-gray-500 focus:border-cyan-400 focus:outline-none resize-none font-mono text-sm"
            spellCheck={false}
          />
        </div>
      </div>

      {/* Stats */}
      {output && (
        <div className="flex gap-6 mt-4 text-gray-500 text-sm">
          <span>{t('miniApp_jsonFormatter_characters')}: {output.length}</span>
          <span>{t('miniApp_jsonFormatter_lines')}: {output.split('\n').length}</span>
        </div>
      )}
    </div>
  );
}
