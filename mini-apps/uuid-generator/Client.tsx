'use client';

import { useState, useCallback } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';

function generateUUID(): string {
  // RFC 4122 version 4 UUID
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
}

interface GeneratedUUID {
  id: string;
  value: string;
  format: 'standard' | 'no-dashes' | 'uppercase';
}

export default function UUIDGenerator() {
  const { t } = useLanguage();
  const [uuids, setUuids] = useState<GeneratedUUID[]>([]);
  const [count, setCount] = useState(1);
  const [format, setFormat] = useState<'standard' | 'no-dashes' | 'uppercase'>('standard');
  const [copied, setCopied] = useState<string | null>(null);

  const formatUUID = useCallback((uuid: string, fmt: typeof format): string => {
    switch (fmt) {
      case 'no-dashes':
        return uuid.replace(/-/g, '');
      case 'uppercase':
        return uuid.toUpperCase();
      default:
        return uuid;
    }
  }, []);

  const handleGenerate = useCallback(() => {
    const newUuids: GeneratedUUID[] = [];
    for (let i = 0; i < count; i++) {
      const raw = generateUUID();
      newUuids.push({
        id: `${Date.now()}-${i}`,
        value: formatUUID(raw, format),
        format,
      });
    }
    setUuids(newUuids);
    setCopied(null);
  }, [count, format, formatUUID]);

  const handleCopy = useCallback(async (uuid: GeneratedUUID) => {
    await navigator.clipboard.writeText(uuid.value);
    setCopied(uuid.id);
    setTimeout(() => setCopied(null), 1500);
  }, []);

  const handleCopyAll = useCallback(async () => {
    const text = uuids.map(u => u.value).join('\n');
    await navigator.clipboard.writeText(text);
    setCopied('all');
    setTimeout(() => setCopied(null), 1500);
  }, [uuids]);

  return (
    <div>
      <div className="text-center mb-8">
        <div className="text-4xl mb-4">🔑</div>
        <h1 className="text-2xl text-white mb-2">{t('miniApp_uuidGenerator_name')}</h1>
        <p className="text-gray-400">
          {t('miniApp_uuidGenerator_subtitle')}
        </p>
      </div>

      {/* Controls */}
      <div className="border border-gray-700 p-4 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
          {/* Count */}
          <div>
            <label className="text-gray-500 text-xs block mb-1">{t('miniApp_uuidGenerator_count')}</label>
            <select
              value={count}
              onChange={(e) => setCount(Number(e.target.value))}
              className="w-full bg-gray-900 border border-gray-700 px-3 py-2 text-white focus:border-cyan-400 focus:outline-none"
            >
              {[1, 5, 10, 25, 50, 100].map((n) => (
                <option key={n} value={n}>{n}</option>
              ))}
            </select>
          </div>

          {/* Format */}
          <div>
            <label className="text-gray-500 text-xs block mb-1">{t('miniApp_uuidGenerator_format')}</label>
            <select
              value={format}
              onChange={(e) => setFormat(e.target.value as typeof format)}
              className="w-full bg-gray-900 border border-gray-700 px-3 py-2 text-white focus:border-cyan-400 focus:outline-none"
            >
              <option value="standard">{t('miniApp_uuidGenerator_standard')}</option>
              <option value="no-dashes">{t('miniApp_uuidGenerator_noDashes')}</option>
              <option value="uppercase">{t('miniApp_uuidGenerator_uppercase')}</option>
            </select>
          </div>

          {/* Generate Button */}
          <div className="flex items-end">
            <button
              onClick={handleGenerate}
              className="w-full bg-cyan-400 text-black px-4 py-2 hover:bg-cyan-300 transition-colors font-medium"
            >
              {t('miniApp_common_generate')}
            </button>
          </div>
        </div>

        {/* Format Example */}
        <p className="text-gray-500 text-xs">
          {t('miniApp_uuidGenerator_example')}: {formatUUID('550e8400-e29b-41d4-a716-446655440000', format)}
        </p>
      </div>

      {/* Results */}
      {uuids.length > 0 && (
        <div className="border border-gray-700">
          {/* Header */}
          <div className="flex justify-between items-center border-b border-gray-700 px-4 py-2">
            <span className="text-gray-500 text-sm">{uuids.length} UUID{uuids.length !== 1 ? 's' : ''} {t('miniApp_uuidGenerator_generated')}</span>
            <button
              onClick={handleCopyAll}
              className="text-cyan-400 hover:text-white text-sm transition-colors"
            >
              {copied === 'all' ? t('miniApp_common_copied') : t('miniApp_uuidGenerator_copyAll')}
            </button>
          </div>

          {/* UUIDs List */}
          <div className="max-h-96 overflow-y-auto">
            {uuids.map((uuid) => (
              <div
                key={uuid.id}
                className="flex items-center justify-between px-4 py-3 border-b border-gray-800 last:border-b-0 hover:bg-gray-900/50"
              >
                <code className="text-white font-mono text-sm break-all">{uuid.value}</code>
                <button
                  onClick={() => handleCopy(uuid)}
                  className="ml-4 text-gray-500 hover:text-cyan-400 transition-colors shrink-0"
                >
                  {copied === uuid.id ? (
                    <span className="text-cyan-400 text-sm">{t('miniApp_common_copied')}</span>
                  ) : (
                    <span className="text-sm">{t('miniApp_common_copy')}</span>
                  )}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Empty State */}
      {uuids.length === 0 && (
        <div className="border border-gray-700 p-8 text-center">
          <p className="text-gray-500">{t('miniApp_uuidGenerator_emptyState')}</p>
        </div>
      )}

      {/* Info */}
      <div className="mt-6 text-gray-500 text-xs">
        <p>{t('miniApp_uuidGenerator_info')}</p>
      </div>
    </div>
  );
}
