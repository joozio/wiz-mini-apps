'use client';

import { useState, useCallback } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';

const LOREM_WORDS = [
  'lorem', 'ipsum', 'dolor', 'sit', 'amet', 'consectetur', 'adipiscing', 'elit',
  'sed', 'do', 'eiusmod', 'tempor', 'incididunt', 'ut', 'labore', 'et', 'dolore',
  'magna', 'aliqua', 'enim', 'ad', 'minim', 'veniam', 'quis', 'nostrud',
  'exercitation', 'ullamco', 'laboris', 'nisi', 'aliquip', 'ex', 'ea', 'commodo',
  'consequat', 'duis', 'aute', 'irure', 'in', 'reprehenderit', 'voluptate',
  'velit', 'esse', 'cillum', 'fugiat', 'nulla', 'pariatur', 'excepteur', 'sint',
  'occaecat', 'cupidatat', 'non', 'proident', 'sunt', 'culpa', 'qui', 'officia',
  'deserunt', 'mollit', 'anim', 'id', 'est', 'laborum', 'ac', 'ante', 'bibendum',
  'blandit', 'congue', 'cras', 'cursus', 'dapibus', 'dictum', 'dignissim',
  'donec', 'dui', 'egestas', 'elementum', 'euismod', 'facilisis', 'fames',
  'faucibus', 'felis', 'fermentum', 'feugiat', 'finibus', 'gravida', 'habitant',
  'hendrerit', 'iaculis', 'imperdiet', 'integer', 'interdum', 'justo', 'lacinia',
  'lacus', 'laoreet', 'lectus', 'leo', 'libero', 'ligula', 'lobortis', 'luctus',
  'maecenas', 'massa', 'mattis', 'mauris', 'maximus', 'metus', 'mi', 'morbi',
  'nam', 'nec', 'neque', 'nibh', 'nullam', 'nunc', 'odio', 'orci', 'ornare',
  'pellentesque', 'pharetra', 'phasellus', 'placerat', 'porta', 'porttitor',
  'posuere', 'praesent', 'pretium', 'proin', 'pulvinar', 'purus', 'quam',
  'rhoncus', 'risus', 'rutrum', 'sagittis', 'sapien', 'scelerisque', 'semper',
  'sollicitudin', 'suscipit', 'tellus', 'tincidunt', 'tortor', 'tristique',
  'turpis', 'ultrices', 'ultricies', 'urna', 'varius', 'vehicula', 'vel',
  'vestibulum', 'vitae', 'vivamus', 'viverra', 'volutpat', 'vulputate'
];

type OutputType = 'paragraphs' | 'sentences' | 'words';

function capitalize(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

function generateSentence(minWords: number = 5, maxWords: number = 15): string {
  const length = Math.floor(Math.random() * (maxWords - minWords + 1)) + minWords;
  const words: string[] = [];

  for (let i = 0; i < length; i++) {
    words.push(LOREM_WORDS[Math.floor(Math.random() * LOREM_WORDS.length)]);
  }

  return capitalize(words.join(' ')) + '.';
}

function generateParagraph(minSentences: number = 4, maxSentences: number = 8): string {
  const length = Math.floor(Math.random() * (maxSentences - minSentences + 1)) + minSentences;
  const sentences: string[] = [];

  for (let i = 0; i < length; i++) {
    sentences.push(generateSentence());
  }

  return sentences.join(' ');
}

function generateWords(count: number): string {
  const words: string[] = [];

  for (let i = 0; i < count; i++) {
    words.push(LOREM_WORDS[Math.floor(Math.random() * LOREM_WORDS.length)]);
  }

  return capitalize(words.join(' ')) + '.';
}

function generateLorem(type: OutputType, count: number, startWithLorem: boolean): string {
  let result: string[] = [];

  switch (type) {
    case 'paragraphs':
      for (let i = 0; i < count; i++) {
        result.push(generateParagraph());
      }
      break;
    case 'sentences':
      for (let i = 0; i < count; i++) {
        result.push(generateSentence());
      }
      break;
    case 'words':
      result.push(generateWords(count));
      break;
  }

  let output = type === 'paragraphs' ? result.join('\n\n') : result.join(' ');

  if (startWithLorem) {
    output = 'Lorem ipsum dolor sit amet, ' + output.charAt(0).toLowerCase() + output.slice(1);
  }

  return output;
}

export default function LoremIpsumGenerator() {
  const { t } = useLanguage();
  const [outputType, setOutputType] = useState<OutputType>('paragraphs');
  const [count, setCount] = useState(3);
  const [startWithLorem, setStartWithLorem] = useState(true);
  const [output, setOutput] = useState('');
  const [copied, setCopied] = useState(false);

  const handleGenerate = useCallback(() => {
    const text = generateLorem(outputType, count, startWithLorem);
    setOutput(text);
    setCopied(false);
  }, [outputType, count, startWithLorem]);

  const handleCopy = useCallback(async () => {
    if (!output) return;
    await navigator.clipboard.writeText(output);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }, [output]);

  const getWordCount = (text: string): number => {
    return text.trim().split(/\s+/).filter(w => w.length > 0).length;
  };

  const getCharCount = (text: string): number => {
    return text.length;
  };

  return (
    <div>
      <div className="text-center mb-8">
        <div className="text-4xl mb-4">📜</div>
        <h1 className="text-2xl text-white mb-2">{t('miniApp_loremIpsum_name')}</h1>
        <p className="text-gray-400">
          {t('miniApp_loremIpsum_desc')}
        </p>
      </div>

      {/* Controls */}
      <div className="border border-gray-700 p-4 mb-6">
        {/* Output Type */}
        <div className="mb-4">
          <label className="text-gray-500 text-xs mb-2 block">{t('miniApp_common_generate').toUpperCase()}</label>
          <div className="grid grid-cols-3 gap-2">
            {(['paragraphs', 'sentences', 'words'] as OutputType[]).map((type) => (
              <button
                key={type}
                onClick={() => setOutputType(type)}
                className={`px-3 py-2 text-sm border transition-colors capitalize ${
                  outputType === type
                    ? 'border-cyan-400 text-cyan-400 bg-cyan-400/10'
                    : 'border-gray-700 text-gray-400 hover:border-gray-600'
                }`}
              >
                {t(`miniApp_loremIpsum_${type}` as any)}
              </button>
            ))}
          </div>
        </div>

        {/* Count */}
        <div className="mb-4">
          <div className="flex justify-between items-center mb-2">
            <label className="text-gray-500 text-xs">
              {t('miniApp_loremIpsum_numberOf')} {t(`miniApp_loremIpsum_${outputType}` as any).toUpperCase()}
            </label>
            <span className="text-cyan-400 font-mono">{count}</span>
          </div>
          <input
            type="range"
            min="1"
            max={outputType === 'words' ? 500 : outputType === 'sentences' ? 20 : 10}
            value={count}
            onChange={(e) => setCount(Number(e.target.value))}
            className="w-full bg-gray-900 border border-gray-700 focus:border-cyan-400"
          />
        </div>

        {/* Start with Lorem */}
        <div className="mb-4">
          <label className="flex items-center cursor-pointer">
            <input
              type="checkbox"
              checked={startWithLorem}
              onChange={(e) => setStartWithLorem(e.target.checked)}
              className="w-4 h-4 bg-gray-900 border border-gray-700 rounded accent-cyan-400"
            />
            <span className="ml-2 text-gray-400 text-sm">{t('miniApp_loremIpsum_startWithLorem')}</span>
          </label>
        </div>

        {/* Generate Button */}
        <button
          onClick={handleGenerate}
          className="w-full bg-cyan-400 text-black px-4 py-2 hover:bg-cyan-300 transition-colors font-medium"
        >
          {t('miniApp_loremIpsum_generateButton')}
        </button>
      </div>

      {/* Output */}
      {output && (
        <div className="border border-gray-700 p-4 mb-6">
          <div className="flex justify-between items-start mb-4">
            <p className="text-gray-500 text-xs">{t('miniApp_loremIpsum_generatedText')}</p>
            <button
              onClick={handleCopy}
              className="text-gray-500 hover:text-cyan-400 transition-colors"
            >
              {copied ? (
                <span className="text-cyan-400 text-sm">{t('miniApp_common_copied')}</span>
              ) : (
                <span className="text-sm">{t('miniApp_common_copy')}</span>
              )}
            </button>
          </div>

          <div className="bg-gray-900/50 p-4 border border-gray-800 max-h-80 overflow-y-auto">
            <p className="text-gray-300 whitespace-pre-wrap leading-relaxed">
              {output}
            </p>
          </div>

          <div className="flex gap-4 mt-4 pt-4 border-t border-gray-700/50">
            <div className="text-gray-500 text-xs">
              {t('miniApp_loremIpsum_words')}: <span className="text-cyan-400">{getWordCount(output)}</span>
            </div>
            <div className="text-gray-500 text-xs">
              {t('miniApp_loremIpsum_characters')}: <span className="text-cyan-400">{getCharCount(output)}</span>
            </div>
          </div>
        </div>
      )}

      {/* Empty State */}
      {!output && (
        <div className="border border-gray-700 p-8 text-center">
          <p className="text-gray-500">{t('miniApp_loremIpsum_emptyState')}</p>
        </div>
      )}

      {/* Info */}
      <div className="mt-6 text-gray-500 text-xs">
        <p>{t('miniApp_loremIpsum_infoText')}</p>
      </div>
    </div>
  );
}
