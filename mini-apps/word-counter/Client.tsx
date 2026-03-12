'use client';

import { useState, useEffect } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';

interface Stats {
  characters: number;
  charactersNoSpaces: number;
  words: number;
  sentences: number;
  paragraphs: number;
  readingTime: string;
}

function calculateStats(text: string): Stats {
  const characters = text.length;
  const charactersNoSpaces = text.replace(/\s/g, '').length;
  const words = text.trim() === '' ? 0 : text.trim().split(/\s+/).length;
  const sentences = text.trim() === '' ? 0 : text.split(/[.!?]+/).filter(s => s.trim()).length;
  const paragraphs = text.trim() === '' ? 0 : text.split(/\n\n+/).filter(p => p.trim()).length;

  // Average reading speed: 200 words per minute
  const minutes = words / 200;
  let readingTime: string;
  if (minutes < 1) {
    readingTime = '< 1 min';
  } else if (minutes < 60) {
    readingTime = `${Math.ceil(minutes)} min`;
  } else {
    const hours = Math.floor(minutes / 60);
    const mins = Math.ceil(minutes % 60);
    readingTime = `${hours}h ${mins}m`;
  }

  return {
    characters,
    charactersNoSpaces,
    words,
    sentences,
    paragraphs,
    readingTime,
  };
}

export default function WordCounter() {
  const { t } = useLanguage();
  const [text, setText] = useState('');
  const [stats, setStats] = useState<Stats>(calculateStats(''));

  useEffect(() => {
    setStats(calculateStats(text));
  }, [text]);

  const handleClear = () => {
    setText('');
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(text);
  };

  return (
    <div>
      <div className="text-center mb-8">
        <div className="text-4xl mb-4">📝</div>
        <h1 className="text-2xl text-white mb-2">{t('miniApp_wordCounter_name')}</h1>
        <p className="text-gray-400">
          {t('miniApp_wordCounter_subtitle')}
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-3 md:grid-cols-6 gap-3 mb-6">
        <div className="border border-gray-700 p-3 text-center">
          <div className="text-2xl text-cyan-400">{stats.words}</div>
          <div className="text-gray-500 text-xs">{t('miniApp_wordCounter_words')}</div>
        </div>
        <div className="border border-gray-700 p-3 text-center">
          <div className="text-2xl text-cyan-400">{stats.characters}</div>
          <div className="text-gray-500 text-xs">{t('miniApp_wordCounter_chars')}</div>
        </div>
        <div className="border border-gray-700 p-3 text-center">
          <div className="text-2xl text-cyan-400">{stats.charactersNoSpaces}</div>
          <div className="text-gray-500 text-xs">{t('miniApp_wordCounter_noSpace')}</div>
        </div>
        <div className="border border-gray-700 p-3 text-center">
          <div className="text-2xl text-cyan-400">{stats.sentences}</div>
          <div className="text-gray-500 text-xs">{t('miniApp_wordCounter_sentences')}</div>
        </div>
        <div className="border border-gray-700 p-3 text-center">
          <div className="text-2xl text-cyan-400">{stats.paragraphs}</div>
          <div className="text-gray-500 text-xs">{t('miniApp_wordCounter_paragraphs')}</div>
        </div>
        <div className="border border-gray-700 p-3 text-center">
          <div className="text-2xl text-cyan-400">{stats.readingTime}</div>
          <div className="text-gray-500 text-xs">{t('miniApp_wordCounter_readTime')}</div>
        </div>
      </div>

      {/* Text Area */}
      <div className="mb-4">
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={t('miniApp_wordCounter_placeholder')}
          className="w-full h-64 bg-gray-900 border border-gray-700 p-4 text-white placeholder-gray-500 focus:border-cyan-400 focus:outline-none resize-none"
          autoFocus
        />
      </div>

      {/* Actions */}
      <div className="flex gap-3">
        <button
          onClick={handleClear}
          className="border border-gray-700 px-4 py-2 text-gray-400 hover:border-cyan-400 hover:text-cyan-400 transition-colors"
        >
          {t('miniApp_common_clear')}
        </button>
        <button
          onClick={handleCopy}
          className="border border-gray-700 px-4 py-2 text-gray-400 hover:border-cyan-400 hover:text-cyan-400 transition-colors"
        >
          {t('miniApp_wordCounter_copyText')}
        </button>
      </div>
    </div>
  );
}
