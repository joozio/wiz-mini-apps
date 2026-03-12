'use client';

import { useState, useMemo } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';

export default function ReadingTimeCalculator() {
  const { t } = useLanguage();
  const [text, setText] = useState('');
  const [wordsPerMinute, setWordsPerMinute] = useState(200);
  const [copied, setCopied] = useState(false);

  const stats = useMemo(() => {
    const trimmed = text.trim();
    if (!trimmed) {
      return {
        words: 0,
        characters: 0,
        charactersNoSpaces: 0,
        sentences: 0,
        paragraphs: 0,
        readingTimeMinutes: 0,
        readingTimeSeconds: 0,
        speakingTimeMinutes: 0,
        speakingTimeSeconds: 0,
      };
    }

    const words = trimmed.split(/\s+/).filter(w => w.length > 0);
    const wordCount = words.length;
    const characters = trimmed.length;
    const charactersNoSpaces = trimmed.replace(/\s/g, '').length;
    const sentences = trimmed.split(/[.!?]+/).filter(s => s.trim().length > 0).length;
    const paragraphs = trimmed.split(/\n\n+/).filter(p => p.trim().length > 0).length;

    // Reading time calculation (average adult reading speed)
    const readingTimeTotal = (wordCount / wordsPerMinute) * 60; // in seconds
    const readingTimeMinutes = Math.floor(readingTimeTotal / 60);
    const readingTimeSeconds = Math.round(readingTimeTotal % 60);

    // Speaking time (average speaking speed: 150 wpm)
    const speakingTimeTotal = (wordCount / 150) * 60;
    const speakingTimeMinutes = Math.floor(speakingTimeTotal / 60);
    const speakingTimeSeconds = Math.round(speakingTimeTotal % 60);

    return {
      words: wordCount,
      characters,
      charactersNoSpaces,
      sentences,
      paragraphs,
      readingTimeMinutes,
      readingTimeSeconds,
      speakingTimeMinutes,
      speakingTimeSeconds,
    };
  }, [text, wordsPerMinute]);

  const formatTime = (minutes: number, seconds: number): string => {
    if (minutes === 0 && seconds === 0) return `0 ${t('miniApp_readingTime_sec')}`;
    if (minutes === 0) return `${seconds} ${t('miniApp_readingTime_sec')}`;
    if (seconds === 0) return `${minutes} ${t('miniApp_readingTime_min')}`;
    return `${minutes} ${t('miniApp_readingTime_min')} ${seconds} ${t('miniApp_readingTime_sec')}`;
  };

  const copyStats = () => {
    const output = `📊 ${t('miniApp_readingTime_analysis')}
━━━━━━━━━━━━━━━━━━━━━━━
📖 ${t('miniApp_readingTime_readingTime')}: ${formatTime(stats.readingTimeMinutes, stats.readingTimeSeconds)} (${wordsPerMinute} wpm)
🎤 ${t('miniApp_readingTime_speakingTime')}: ${formatTime(stats.speakingTimeMinutes, stats.speakingTimeSeconds)}

📝 ${t('miniApp_readingTime_words')}: ${stats.words.toLocaleString()}
📄 ${t('miniApp_readingTime_characters')}: ${stats.characters.toLocaleString()} (${stats.charactersNoSpaces.toLocaleString()} ${t('miniApp_readingTime_withoutSpaces')})
💬 ${t('miniApp_readingTime_sentences')}: ${stats.sentences.toLocaleString()}
📑 ${t('miniApp_readingTime_paragraphs')}: ${stats.paragraphs.toLocaleString()}`;

    navigator.clipboard.writeText(output);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const wpmPresets = [
    { label: t('miniApp_readingTime_slow'), value: 150 },
    { label: t('miniApp_readingTime_average'), value: 200 },
    { label: t('miniApp_readingTime_fast'), value: 250 },
    { label: t('miniApp_readingTime_speedReader'), value: 400 },
  ];

  return (
    <div>
      <div className="text-center mb-8">
        <div className="text-4xl mb-4">📚</div>
        <h1 className="text-3xl text-white mb-2">{t('miniApp_readingTime_name')}</h1>
        <p className="text-gray-400">
          {t('miniApp_readingTime_desc')}
        </p>
      </div>

      <div className="max-w-4xl mx-auto space-y-6">
        {/* Text Input */}
        <div>
          <label className="block text-gray-400 text-sm mb-2">
            {t('miniApp_readingTime_pasteText')}
          </label>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={t('miniApp_readingTime_placeholder')}
            className="w-full h-64 bg-gray-900 border border-gray-700 text-white p-4 font-mono text-sm focus:outline-none focus:border-cyan-400 resize-y"
          />
        </div>

        {/* WPM Selection */}
        <div>
          <label className="block text-gray-400 text-sm mb-2">
            {t('miniApp_readingTime_readingSpeed')}
          </label>
          <div className="flex items-center gap-4">
            <input
              type="range"
              min="100"
              max="500"
              value={wordsPerMinute}
              onChange={(e) => setWordsPerMinute(Number(e.target.value))}
              className="flex-1 accent-cyan-400"
            />
            <span className="text-white font-mono w-16 text-right">{wordsPerMinute} wpm</span>
          </div>
          <div className="flex gap-2 mt-2">
            {wpmPresets.map((preset) => (
              <button
                key={preset.value}
                onClick={() => setWordsPerMinute(preset.value)}
                className={`px-3 py-1 text-sm border ${
                  wordsPerMinute === preset.value
                    ? 'border-cyan-400 text-cyan-400'
                    : 'border-gray-700 text-gray-400 hover:border-gray-500'
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        {/* Results */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-gray-900 border border-gray-700 p-4 text-center">
            <div className="text-3xl text-cyan-400 font-mono">
              {formatTime(stats.readingTimeMinutes, stats.readingTimeSeconds)}
            </div>
            <div className="text-gray-500 text-sm mt-1">📖 {t('miniApp_readingTime_readingTime')}</div>
          </div>
          <div className="bg-gray-900 border border-gray-700 p-4 text-center">
            <div className="text-3xl text-cyan-400 font-mono">
              {formatTime(stats.speakingTimeMinutes, stats.speakingTimeSeconds)}
            </div>
            <div className="text-gray-500 text-sm mt-1">🎤 {t('miniApp_readingTime_speakingTime')}</div>
          </div>
          <div className="bg-gray-900 border border-gray-700 p-4 text-center">
            <div className="text-3xl text-white font-mono">
              {stats.words.toLocaleString()}
            </div>
            <div className="text-gray-500 text-sm mt-1">📝 {t('miniApp_readingTime_words')}</div>
          </div>
          <div className="bg-gray-900 border border-gray-700 p-4 text-center">
            <div className="text-3xl text-white font-mono">
              {stats.characters.toLocaleString()}
            </div>
            <div className="text-gray-500 text-sm mt-1">📄 {t('miniApp_readingTime_characters')}</div>
          </div>
        </div>

        {/* Detailed Stats */}
        <div className="bg-gray-900 border border-gray-700 p-4">
          <h3 className="text-white mb-3">{t('miniApp_readingTime_detailedStats')}</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <div>
              <span className="text-gray-500">{t('miniApp_readingTime_charsNoSpaces')}:</span>
              <span className="text-white ml-2">{stats.charactersNoSpaces.toLocaleString()}</span>
            </div>
            <div>
              <span className="text-gray-500">{t('miniApp_readingTime_sentences')}:</span>
              <span className="text-white ml-2">{stats.sentences.toLocaleString()}</span>
            </div>
            <div>
              <span className="text-gray-500">{t('miniApp_readingTime_paragraphs')}:</span>
              <span className="text-white ml-2">{stats.paragraphs.toLocaleString()}</span>
            </div>
            <div>
              <span className="text-gray-500">{t('miniApp_readingTime_avgWords')}:</span>
              <span className="text-white ml-2">
                {stats.sentences > 0 ? (stats.words / stats.sentences).toFixed(1) : '0'}
              </span>
            </div>
          </div>
        </div>

        {/* Copy Button */}
        <div className="flex justify-center">
          <button
            onClick={copyStats}
            disabled={stats.words === 0}
            className="px-6 py-2 border border-gray-700 text-gray-400 hover:border-cyan-400 hover:text-cyan-400 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {copied ? `✓ ${t('miniApp_common_copied')}` : `📋 ${t('miniApp_readingTime_copyStats')}`}
          </button>
        </div>

        {/* Info Box */}
        <div className="bg-gray-900/50 border border-gray-800 p-4 text-sm text-gray-500">
          <p className="mb-2"><strong className="text-gray-400">{t('miniApp_readingTime_speedRef')}:</strong></p>
          <ul className="list-disc list-inside space-y-1">
            <li>{t('miniApp_readingTime_refSlow')}</li>
            <li>{t('miniApp_readingTime_refAverage')}</li>
            <li>{t('miniApp_readingTime_refCollege')}</li>
            <li>{t('miniApp_readingTime_refSpeed')}</li>
          </ul>
          <p className="mt-2">{t('miniApp_readingTime_speakingNote')}</p>
        </div>
      </div>
    </div>
  );
}
