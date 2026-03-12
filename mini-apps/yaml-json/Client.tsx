'use client';

import { useState } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import yaml from 'js-yaml';

type Direction = 'yaml-to-json' | 'json-to-yaml';

export default function YamlJsonConverter() {
  const { t } = useLanguage();
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [direction, setDirection] = useState<Direction>('yaml-to-json');
  const [indentSize, setIndentSize] = useState(2);
  const [copied, setCopied] = useState(false);

  const convert = () => {
    if (!input.trim()) {
      setOutput('');
      setError(null);
      return;
    }

    try {
      if (direction === 'yaml-to-json') {
        const parsed = yaml.load(input);
        setOutput(JSON.stringify(parsed, null, indentSize));
      } else {
        const parsed = JSON.parse(input);
        setOutput(yaml.dump(parsed, { indent: indentSize, lineWidth: -1 }));
      }
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : t('miniApp_yamlJson_invalidInput'));
      setOutput('');
    }
  };

  const swap = () => {
    const newDirection: Direction = direction === 'yaml-to-json' ? 'json-to-yaml' : 'yaml-to-json';
    setDirection(newDirection);
    if (output) {
      setInput(output);
      setOutput('');
    }
    setError(null);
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
    if (direction === 'yaml-to-json') {
      setInput(`# WIZ Agent Configuration
name: wiz
type: ai-agent
version: "2.0"
capabilities:
  - automation
  - code-generation
  - deployment
schedule:
  nightshift:
    start: "22:00"
    end: "05:00"
  wake_interval: 60
settings:
  model: sonnet
  max_turns: 30
  autonomous: true`);
    } else {
      setInput(JSON.stringify({
        name: "wiz",
        type: "ai-agent",
        version: "2.0",
        capabilities: ["automation", "code-generation", "deployment"],
        schedule: {
          nightshift: { start: "22:00", end: "05:00" },
          wake_interval: 60
        },
        settings: {
          model: "sonnet",
          max_turns: 30,
          autonomous: true
        }
      }, null, 2));
    }
    setOutput('');
    setError(null);
  };

  const inputLabel = direction === 'yaml-to-json'
    ? t('miniApp_yamlJson_yamlInput')
    : t('miniApp_yamlJson_jsonInput');
  const outputLabel = direction === 'yaml-to-json'
    ? t('miniApp_yamlJson_jsonOutput')
    : t('miniApp_yamlJson_yamlOutput');
  const inputPlaceholder = direction === 'yaml-to-json'
    ? t('miniApp_yamlJson_yamlPlaceholder')
    : t('miniApp_yamlJson_jsonPlaceholder');
  const outputPlaceholder = direction === 'yaml-to-json'
    ? t('miniApp_yamlJson_jsonOutputPlaceholder')
    : t('miniApp_yamlJson_yamlOutputPlaceholder');

  return (
    <div>
      <div className="text-center mb-8">
        <div className="text-4xl mb-4">🔄</div>
        <h1 className="text-2xl text-white mb-2">{t('miniApp_yamlJson_name')}</h1>
        <p className="text-gray-400">
          {t('miniApp_yamlJson_subtitle')}
        </p>
      </div>

      {/* Direction Toggle */}
      <div className="flex items-center justify-center gap-4 mb-6">
        <button
          onClick={() => { setDirection('yaml-to-json'); setOutput(''); setError(null); }}
          className={`px-4 py-2 border transition-colors ${
            direction === 'yaml-to-json'
              ? 'border-cyan-400 text-cyan-400'
              : 'border-gray-700 text-gray-500 hover:border-gray-500'
          }`}
        >
          YAML → JSON
        </button>
        <button
          onClick={swap}
          className="border border-gray-700 px-3 py-2 text-gray-400 hover:border-cyan-400 hover:text-cyan-400 transition-colors"
          title={t('miniApp_yamlJson_swap')}
        >
          ⇄
        </button>
        <button
          onClick={() => { setDirection('json-to-yaml'); setOutput(''); setError(null); }}
          className={`px-4 py-2 border transition-colors ${
            direction === 'json-to-yaml'
              ? 'border-cyan-400 text-cyan-400'
              : 'border-gray-700 text-gray-500 hover:border-gray-500'
          }`}
        >
          JSON → YAML
        </button>
      </div>

      {/* Controls */}
      <div className="flex flex-wrap gap-3 mb-4">
        <button
          onClick={convert}
          className="border border-cyan-400 px-4 py-2 text-cyan-400 hover:bg-cyan-400 hover:text-black transition-colors"
        >
          {t('miniApp_yamlJson_convert')}
        </button>
        <button
          onClick={copyOutput}
          disabled={!output}
          className="border border-gray-700 px-4 py-2 text-gray-400 hover:border-cyan-400 hover:text-cyan-400 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {copied ? t('miniApp_common_copied') : t('miniApp_yamlJson_copyOutput')}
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
          {t('miniApp_yamlJson_sample')}
        </button>
        <div className="flex items-center gap-2 ml-auto">
          <span className="text-gray-500 text-sm">{t('miniApp_yamlJson_indent')}:</span>
          <select
            value={indentSize}
            onChange={(e) => setIndentSize(Number(e.target.value))}
            className="bg-gray-900 border border-gray-700 px-2 py-1 text-gray-400 focus:border-cyan-400 focus:outline-none"
          >
            <option value={2}>2</option>
            <option value={4}>4</option>
          </select>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="border border-red-500/50 bg-red-500/10 p-3 mb-4 text-red-400 text-sm break-all">
          {t('miniApp_yamlJson_error')}: {error}
        </div>
      )}

      {/* Input/Output */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="text-gray-500 text-xs block mb-2">{inputLabel}</label>
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={inputPlaceholder}
            className="w-full h-80 bg-gray-900 border border-gray-700 p-4 text-white placeholder-gray-500 focus:border-cyan-400 focus:outline-none resize-none font-mono text-sm"
            spellCheck={false}
          />
        </div>
        <div>
          <label className="text-gray-500 text-xs block mb-2">{outputLabel}</label>
          <textarea
            value={output}
            readOnly
            placeholder={outputPlaceholder}
            className="w-full h-80 bg-gray-900 border border-gray-700 p-4 text-cyan-400 placeholder-gray-500 focus:border-cyan-400 focus:outline-none resize-none font-mono text-sm"
            spellCheck={false}
          />
        </div>
      </div>

      {/* Stats */}
      {output && (
        <div className="flex gap-6 mt-4 text-gray-500 text-sm">
          <span>{t('miniApp_yamlJson_characters')}: {output.length}</span>
          <span>{t('miniApp_yamlJson_lines')}: {output.split('\n').length}</span>
        </div>
      )}
    </div>
  );
}
