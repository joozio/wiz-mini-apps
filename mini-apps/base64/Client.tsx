'use client';

import { useState, useCallback } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';

type Mode = 'encode' | 'decode';

export default function Base64Tool() {
  const { t } = useLanguage();
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [mode, setMode] = useState<Mode>('encode');
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const handleConvert = useCallback(() => {
    setError(null);

    if (!input.trim()) {
      setOutput('');
      return;
    }

    try {
      if (mode === 'encode') {
        // Encode: text to base64 using TextEncoder for proper UTF-8 handling
        const encoder = new TextEncoder();
        const bytes = encoder.encode(input);
        const binary = Array.from(bytes).map(b => String.fromCharCode(b)).join('');
        const encoded = btoa(binary);
        setOutput(encoded);
      } else {
        // Decode: base64 to text using TextDecoder for proper UTF-8 handling
        const binary = atob(input.trim());
        const bytes = new Uint8Array(binary.length);
        for (let i = 0; i < binary.length; i++) {
          bytes[i] = binary.charCodeAt(i);
        }
        const decoder = new TextDecoder();
        const decoded = decoder.decode(bytes);
        setOutput(decoded);
      }
    } catch {
      setError(mode === 'decode' ? t('miniApp_base64_invalidBase64') : t('miniApp_base64_failedEncode'));
      setOutput('');
    }
  }, [input, mode, t]);

  const handleInputChange = useCallback((value: string) => {
    setInput(value);
    setError(null);
  }, []);

  const handleModeChange = useCallback((newMode: Mode) => {
    setMode(newMode);
    setInput('');
    setOutput('');
    setError(null);
  }, []);

  const handleSwap = useCallback(() => {
    if (output) {
      setInput(output);
      setOutput('');
      setMode(mode === 'encode' ? 'decode' : 'encode');
      setError(null);
    }
  }, [output, mode]);

  const handleCopy = useCallback(async () => {
    if (output) {
      await navigator.clipboard.writeText(output);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    }
  }, [output]);

  const handleClear = useCallback(() => {
    setInput('');
    setOutput('');
    setError(null);
  }, []);

  return (
    <div>
      <div className="text-center mb-8">
        <div className="text-4xl mb-4">🔐</div>
        <h1 className="text-2xl text-white mb-2">{t('miniApp_base64_name')}</h1>
        <p className="text-gray-400">
          {t('miniApp_base64_desc')}
        </p>
      </div>

      {/* Mode Toggle */}
      <div className="flex border border-gray-700 mb-6">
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

      {/* Input */}
      <div className="mb-4">
        <div className="flex justify-between items-center mb-2">
          <label className="text-gray-500 text-xs">
            {mode === 'encode' ? t('miniApp_base64_textInput') : t('miniApp_base64_base64Input')}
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
          onChange={(e) => handleInputChange(e.target.value)}
          placeholder={mode === 'encode' ? t('miniApp_base64_encodePlaceholder') : t('miniApp_base64_decodePlaceholder')}
          className="w-full h-32 bg-gray-900 border border-gray-700 px-4 py-3 text-white font-mono text-sm resize-none focus:border-cyan-400 focus:outline-none"
        />
      </div>

      {/* Convert Button */}
      <div className="flex gap-2 mb-4">
        <button
          onClick={handleConvert}
          className="flex-1 bg-cyan-400 text-black px-4 py-3 hover:bg-cyan-300 transition-colors font-medium"
        >
          {mode === 'encode' ? `${t('miniApp_common_encode')} →` : `${t('miniApp_common_decode')} →`}
        </button>
        {output && (
          <button
            onClick={handleSwap}
            className="border border-gray-700 px-4 py-3 text-gray-400 hover:border-cyan-400 hover:text-cyan-400 transition-colors"
            title={t('miniApp_base64_swapTitle')}
          >
            ⇄
          </button>
        )}
      </div>

      {/* Error */}
      {error && (
        <div className="border border-red-500/50 bg-red-500/10 px-4 py-3 mb-4">
          <p className="text-red-400 text-sm">{error}</p>
        </div>
      )}

      {/* Output */}
      <div className="mb-4">
        <div className="flex justify-between items-center mb-2">
          <label className="text-gray-500 text-xs">
            {mode === 'encode' ? t('miniApp_base64_base64Output') : t('miniApp_base64_textOutput')}
          </label>
          {output && (
            <button
              onClick={handleCopy}
              className="text-cyan-400 hover:text-white text-xs transition-colors"
            >
              {copied ? t('miniApp_common_copied') : t('miniApp_common_copy')}
            </button>
          )}
        </div>
        <textarea
          value={output}
          readOnly
          placeholder={t('miniApp_base64_outputPlaceholder')}
          className="w-full h-32 bg-gray-900 border border-gray-700 px-4 py-3 text-white font-mono text-sm resize-none"
        />
      </div>

      {/* Stats */}
      {output && (
        <div className="flex gap-6 text-gray-500 text-xs mb-6">
          <span>{t('miniApp_base64_inputChars')}: {input.length}</span>
          <span>{t('miniApp_base64_outputChars')}: {output.length}</span>
          {mode === 'encode' && (
            <span>{t('miniApp_base64_sizeIncrease')}: {Math.round((output.length / input.length - 1) * 100)}%</span>
          )}
        </div>
      )}

      {/* Info */}
      <div className="mt-6 text-gray-500 text-xs space-y-1">
        <p>{t('miniApp_base64_infoDesc')}</p>
        <ul className="list-disc list-inside ml-2">
          <li>{t('miniApp_base64_infoUse1')}</li>
          <li>{t('miniApp_base64_infoUse2')}</li>
          <li>{t('miniApp_base64_infoUse3')}</li>
        </ul>
        <p className="mt-2">{t('miniApp_base64_infoPrivacy')}</p>
      </div>
    </div>
  );
}
