'use client';

import { useState, useCallback, useMemo } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';

type Mode = 'encode' | 'decode';
type EncodeType = 'component' | 'full';

export default function URLEncoder() {
  const [input, setInput] = useState('');
  const [mode, setMode] = useState<Mode>('encode');
  const [encodeType, setEncodeType] = useState<EncodeType>('component');
  const [copied, setCopied] = useState(false);
  const { t } = useLanguage();

  const result = useMemo(() => {
    if (!input.trim()) {
      return { output: '', error: null };
    }

    try {
      if (mode === 'encode') {
        const output = encodeType === 'component'
          ? encodeURIComponent(input)
          : encodeURI(input);
        return { output, error: null };
      } else {
        const output = encodeType === 'component'
          ? decodeURIComponent(input)
          : decodeURI(input);
        return { output, error: null };
      }
    } catch (e) {
      return {
        output: '',
        error: e instanceof Error ? e.message : t('miniApp_urlEncoder_invalidInput'),
      };
    }
  }, [input, mode, encodeType, t]);

  const handleCopy = useCallback(async () => {
    if (result.output) {
      await navigator.clipboard.writeText(result.output);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    }
  }, [result.output]);

  const handleModeChange = useCallback((newMode: Mode) => {
    setMode(newMode);
    setInput('');
  }, []);

  const handleSwap = useCallback(() => {
    if (result.output) {
      setInput(result.output);
      setMode(mode === 'encode' ? 'decode' : 'encode');
    }
  }, [result.output, mode]);

  const handleClear = useCallback(() => {
    setInput('');
  }, []);

  // Show which characters changed
  const changedChars = useMemo(() => {
    if (!input || !result.output || result.error) return [];

    const changes: { from: string; to: string }[] = [];

    if (mode === 'encode') {
      // Find characters that got encoded
      for (let i = 0; i < input.length; i++) {
        const char = input[i];
        const encoded = encodeType === 'component'
          ? encodeURIComponent(char)
          : encodeURI(char);
        if (char !== encoded) {
          const existing = changes.find(c => c.from === char);
          if (!existing) {
            changes.push({ from: char, to: encoded });
          }
        }
      }
    }

    return changes.slice(0, 10); // Limit to 10 examples
  }, [input, result.output, result.error, mode, encodeType]);

  return (
    <div>
      <div className="text-center mb-8">
        <div className="text-4xl mb-4">🔗</div>
        <h1 className="text-2xl text-white mb-2">{t('miniApp_urlEncoder_name')}</h1>
        <p className="text-gray-400">
          {t('miniApp_urlEncoder_desc')}
        </p>
      </div>

      {/* Mode Toggle */}
      <div className="flex border border-gray-700 mb-4">
        <button
          onClick={() => handleModeChange('encode')}
          className={`flex-1 py-3 text-center transition-colors ${
            mode === 'encode'
              ? 'bg-cyan-400 text-black font-medium'
              : 'text-gray-400 hover:text-white'
          }`}
        >
          {t('miniApp_common_encode')}
        </button>
        <button
          onClick={() => handleModeChange('decode')}
          className={`flex-1 py-3 text-center transition-colors ${
            mode === 'decode'
              ? 'bg-cyan-400 text-black font-medium'
              : 'text-gray-400 hover:text-white'
          }`}
        >
          {t('miniApp_common_decode')}
        </button>
      </div>

      {/* Encode Type */}
      {mode === 'encode' && (
        <div className="mb-6">
          <label className="text-gray-500 text-xs block mb-2">{t('miniApp_urlEncoder_encodingType')}</label>
          <div className="flex gap-2">
            <button
              onClick={() => setEncodeType('component')}
              className={`flex-1 px-3 py-2 text-sm border transition-colors ${
                encodeType === 'component'
                  ? 'border-cyan-400 bg-cyan-400/10 text-cyan-400'
                  : 'border-gray-700 text-gray-500 hover:border-gray-500'
              }`}
            >
              <div>encodeURIComponent</div>
              <div className="text-[10px] text-gray-500 mt-1">{t('miniApp_urlEncoder_encodesAll')}</div>
            </button>
            <button
              onClick={() => setEncodeType('full')}
              className={`flex-1 px-3 py-2 text-sm border transition-colors ${
                encodeType === 'full'
                  ? 'border-cyan-400 bg-cyan-400/10 text-cyan-400'
                  : 'border-gray-700 text-gray-500 hover:border-gray-500'
              }`}
            >
              <div>encodeURI</div>
              <div className="text-[10px] text-gray-500 mt-1">{t('miniApp_urlEncoder_keepsStructure')}</div>
            </button>
          </div>
        </div>
      )}

      {/* Input */}
      <div className="mb-4">
        <div className="flex justify-between items-center mb-2">
          <label className="text-gray-500 text-xs">
            {mode === 'encode' ? t('miniApp_urlEncoder_textToEncode') : t('miniApp_urlEncoder_urlToDecode')}
          </label>
          <button
            onClick={handleClear}
            className="text-gray-500 hover:text-gray-400 text-xs"
          >
            {t('miniApp_common_clear')}
          </button>
        </div>
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={mode === 'encode'
            ? t('miniApp_urlEncoder_placeholderEncode')
            : t('miniApp_urlEncoder_placeholderDecode')}
          className="w-full h-32 bg-gray-900 border border-gray-700 px-4 py-3 text-white font-mono text-sm resize-none focus:border-cyan-400 focus:outline-none"
        />
      </div>

      {/* Error */}
      {result.error && (
        <div className="border border-red-500/50 bg-red-500/10 px-4 py-3 mb-4">
          <p className="text-red-400 text-sm">{result.error}</p>
        </div>
      )}

      {/* Output */}
      <div className="mb-4">
        <div className="flex justify-between items-center mb-2">
          <label className="text-gray-500 text-xs">
            {mode === 'encode' ? t('miniApp_urlEncoder_encodedOutput') : t('miniApp_urlEncoder_decodedOutput')}
          </label>
          <div className="flex gap-3">
            {result.output && (
              <>
                <button
                  onClick={handleSwap}
                  className="text-gray-500 hover:text-white text-xs transition-colors"
                  title={t('miniApp_urlEncoder_swapTitle')}
                >
                  ⇄ {t('miniApp_common_swap')}
                </button>
                <button
                  onClick={handleCopy}
                  className="text-cyan-400 hover:text-white text-xs transition-colors"
                >
                  {copied ? t('miniApp_common_copied') : t('miniApp_common_copy')}
                </button>
              </>
            )}
          </div>
        </div>
        <textarea
          value={result.output}
          readOnly
          placeholder={t('miniApp_urlEncoder_placeholderOutput')}
          className="w-full h-32 bg-gray-900 border border-gray-700 px-4 py-3 text-white font-mono text-sm resize-none"
        />
      </div>

      {/* Stats */}
      {result.output && (
        <div className="flex gap-6 text-gray-500 text-xs mb-6">
          <span>{t('miniApp_common_input')}: {input.length} {t('miniApp_urlEncoder_chars')}</span>
          <span>{t('miniApp_common_output')}: {result.output.length} {t('miniApp_urlEncoder_chars')}</span>
          {mode === 'encode' && input.length > 0 && (
            <span>
              {result.output.length > input.length
                ? `+${result.output.length - input.length} ${t('miniApp_urlEncoder_chars')}`
                : result.output.length < input.length
                ? `-${input.length - result.output.length} ${t('miniApp_urlEncoder_chars')}`
                : t('miniApp_urlEncoder_noChange')}
            </span>
          )}
        </div>
      )}

      {/* Changed Characters */}
      {changedChars.length > 0 && (
        <div className="mb-6">
          <label className="text-gray-500 text-xs block mb-2">{t('miniApp_urlEncoder_encodedChars')}</label>
          <div className="flex flex-wrap gap-2">
            {changedChars.map((change, idx) => (
              <div
                key={idx}
                className="bg-gray-900 border border-gray-700 px-3 py-1 text-xs font-mono"
              >
                <span className="text-yellow-400">&quot;{change.from}&quot;</span>
                <span className="text-gray-500 mx-2">→</span>
                <span className="text-cyan-400">{change.to}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Common Examples */}
      <div className="mb-6">
        <label className="text-gray-500 text-xs block mb-2">{t('miniApp_urlEncoder_tryThese')}</label>
        <div className="flex flex-wrap gap-2">
          {[
            'Hello World!',
            'price=10&qty=5',
            'https://example.com/search?q=hello world',
            'user@email.com',
            'data: {"name": "test"}',
          ].map((example) => (
            <button
              key={example}
              onClick={() => {
                setMode('encode');
                setInput(example);
              }}
              className="bg-gray-900 border border-gray-700 px-3 py-1 text-xs text-gray-400 hover:border-cyan-400 hover:text-white transition-colors"
            >
              {example.length > 25 ? example.slice(0, 25) + '...' : example}
            </button>
          ))}
        </div>
      </div>

      {/* Info */}
      <div className="text-gray-500 text-xs space-y-1">
        <p>{t('miniApp_urlEncoder_whenToUse')}:</p>
        <ul className="list-disc list-inside ml-2">
          <li><strong>encodeURIComponent</strong>: {t('miniApp_urlEncoder_infoComponent')}</li>
          <li><strong>encodeURI</strong>: {t('miniApp_urlEncoder_infoUri')}</li>
        </ul>
        <p className="mt-2">{t('miniApp_urlEncoder_infoPrivacy')}</p>
      </div>
    </div>
  );
}
