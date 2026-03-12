'use client';

import { useState, useCallback } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';

type HashType = 'MD5' | 'SHA-1' | 'SHA-256' | 'SHA-512';

// MD5 implementation (Web Crypto doesn't support it)
function md5(string: string): string {
  function rotateLeft(x: number, n: number) {
    return (x << n) | (x >>> (32 - n));
  }

  function addUnsigned(x: number, y: number) {
    const x4 = x & 0x80000000;
    const y4 = y & 0x80000000;
    const x8 = x & 0x40000000;
    const y8 = y & 0x40000000;
    const result = (x & 0x3FFFFFFF) + (y & 0x3FFFFFFF);
    if (x8 & y8) return result ^ 0x80000000 ^ x4 ^ y4;
    if (x8 | y8) {
      if (result & 0x40000000) return result ^ 0xC0000000 ^ x4 ^ y4;
      else return result ^ 0x40000000 ^ x4 ^ y4;
    }
    return result ^ x4 ^ y4;
  }

  function f(x: number, y: number, z: number) { return (x & y) | (~x & z); }
  function g(x: number, y: number, z: number) { return (x & z) | (y & ~z); }
  function h(x: number, y: number, z: number) { return x ^ y ^ z; }
  function i(x: number, y: number, z: number) { return y ^ (x | ~z); }

  function ff(a: number, b: number, c: number, d: number, x: number, s: number, ac: number) {
    a = addUnsigned(a, addUnsigned(addUnsigned(f(b, c, d), x), ac));
    return addUnsigned(rotateLeft(a, s), b);
  }
  function gg(a: number, b: number, c: number, d: number, x: number, s: number, ac: number) {
    a = addUnsigned(a, addUnsigned(addUnsigned(g(b, c, d), x), ac));
    return addUnsigned(rotateLeft(a, s), b);
  }
  function hh(a: number, b: number, c: number, d: number, x: number, s: number, ac: number) {
    a = addUnsigned(a, addUnsigned(addUnsigned(h(b, c, d), x), ac));
    return addUnsigned(rotateLeft(a, s), b);
  }
  function ii(a: number, b: number, c: number, d: number, x: number, s: number, ac: number) {
    a = addUnsigned(a, addUnsigned(addUnsigned(i(b, c, d), x), ac));
    return addUnsigned(rotateLeft(a, s), b);
  }

  function wordToHex(value: number) {
    let hex = '';
    for (let i = 0; i <= 3; i++) {
      const byte = (value >>> (i * 8)) & 255;
      hex += ('0' + byte.toString(16)).slice(-2);
    }
    return hex;
  }

  // UTF-8 encode using TextEncoder (replaces deprecated unescape)
  const encoder = new TextEncoder();
  const bytes = encoder.encode(string);
  const message = Array.from(bytes).map(b => String.fromCharCode(b)).join('');

  const wordArray: number[] = [];
  const messageLength = message.length;

  for (let i = 0; i < messageLength; i++) {
    const wordIndex = i >>> 2;
    wordArray[wordIndex] = (wordArray[wordIndex] || 0) | (message.charCodeAt(i) << ((i % 4) * 8));
  }

  const bitLength = messageLength * 8;
  wordArray[bitLength >>> 5] |= 0x80 << (bitLength % 32);
  wordArray[(((bitLength + 64) >>> 9) << 4) + 14] = bitLength;

  let a = 0x67452301, b = 0xEFCDAB89, c = 0x98BADCFE, d = 0x10325476;

  for (let k = 0; k < wordArray.length; k += 16) {
    const aa = a, bb = b, cc = c, dd = d;
    const x = wordArray.slice(k, k + 16);
    for (let j = 0; j < 16; j++) x[j] = x[j] || 0;

    a = ff(a, b, c, d, x[0], 7, 0xD76AA478);  d = ff(d, a, b, c, x[1], 12, 0xE8C7B756);
    c = ff(c, d, a, b, x[2], 17, 0x242070DB); b = ff(b, c, d, a, x[3], 22, 0xC1BDCEEE);
    a = ff(a, b, c, d, x[4], 7, 0xF57C0FAF);  d = ff(d, a, b, c, x[5], 12, 0x4787C62A);
    c = ff(c, d, a, b, x[6], 17, 0xA8304613); b = ff(b, c, d, a, x[7], 22, 0xFD469501);
    a = ff(a, b, c, d, x[8], 7, 0x698098D8);  d = ff(d, a, b, c, x[9], 12, 0x8B44F7AF);
    c = ff(c, d, a, b, x[10], 17, 0xFFFF5BB1); b = ff(b, c, d, a, x[11], 22, 0x895CD7BE);
    a = ff(a, b, c, d, x[12], 7, 0x6B901122); d = ff(d, a, b, c, x[13], 12, 0xFD987193);
    c = ff(c, d, a, b, x[14], 17, 0xA679438E); b = ff(b, c, d, a, x[15], 22, 0x49B40821);

    a = gg(a, b, c, d, x[1], 5, 0xF61E2562);  d = gg(d, a, b, c, x[6], 9, 0xC040B340);
    c = gg(c, d, a, b, x[11], 14, 0x265E5A51); b = gg(b, c, d, a, x[0], 20, 0xE9B6C7AA);
    a = gg(a, b, c, d, x[5], 5, 0xD62F105D);  d = gg(d, a, b, c, x[10], 9, 0x02441453);
    c = gg(c, d, a, b, x[15], 14, 0xD8A1E681); b = gg(b, c, d, a, x[4], 20, 0xE7D3FBC8);
    a = gg(a, b, c, d, x[9], 5, 0x21E1CDE6);  d = gg(d, a, b, c, x[14], 9, 0xC33707D6);
    c = gg(c, d, a, b, x[3], 14, 0xF4D50D87);  b = gg(b, c, d, a, x[8], 20, 0x455A14ED);
    a = gg(a, b, c, d, x[13], 5, 0xA9E3E905); d = gg(d, a, b, c, x[2], 9, 0xFCEFA3F8);
    c = gg(c, d, a, b, x[7], 14, 0x676F02D9);  b = gg(b, c, d, a, x[12], 20, 0x8D2A4C8A);

    a = hh(a, b, c, d, x[5], 4, 0xFFFA3942);  d = hh(d, a, b, c, x[8], 11, 0x8771F681);
    c = hh(c, d, a, b, x[11], 16, 0x6D9D6122); b = hh(b, c, d, a, x[14], 23, 0xFDE5380C);
    a = hh(a, b, c, d, x[1], 4, 0xA4BEEA44);  d = hh(d, a, b, c, x[4], 11, 0x4BDECFA9);
    c = hh(c, d, a, b, x[7], 16, 0xF6BB4B60);  b = hh(b, c, d, a, x[10], 23, 0xBEBFBC70);
    a = hh(a, b, c, d, x[13], 4, 0x289B7EC6); d = hh(d, a, b, c, x[0], 11, 0xEAA127FA);
    c = hh(c, d, a, b, x[3], 16, 0xD4EF3085);  b = hh(b, c, d, a, x[6], 23, 0x04881D05);
    a = hh(a, b, c, d, x[9], 4, 0xD9D4D039);  d = hh(d, a, b, c, x[12], 11, 0xE6DB99E5);
    c = hh(c, d, a, b, x[15], 16, 0x1FA27CF8); b = hh(b, c, d, a, x[2], 23, 0xC4AC5665);

    a = ii(a, b, c, d, x[0], 6, 0xF4292244);  d = ii(d, a, b, c, x[7], 10, 0x432AFF97);
    c = ii(c, d, a, b, x[14], 15, 0xAB9423A7); b = ii(b, c, d, a, x[5], 21, 0xFC93A039);
    a = ii(a, b, c, d, x[12], 6, 0x655B59C3); d = ii(d, a, b, c, x[3], 10, 0x8F0CCC92);
    c = ii(c, d, a, b, x[10], 15, 0xFFEFF47D); b = ii(b, c, d, a, x[1], 21, 0x85845DD1);
    a = ii(a, b, c, d, x[8], 6, 0x6FA87E4F);  d = ii(d, a, b, c, x[15], 10, 0xFE2CE6E0);
    c = ii(c, d, a, b, x[6], 15, 0xA3014314);  b = ii(b, c, d, a, x[13], 21, 0x4E0811A1);
    a = ii(a, b, c, d, x[4], 6, 0xF7537E82);  d = ii(d, a, b, c, x[11], 10, 0xBD3AF235);
    c = ii(c, d, a, b, x[2], 15, 0x2AD7D2BB);  b = ii(b, c, d, a, x[9], 21, 0xEB86D391);

    a = addUnsigned(a, aa); b = addUnsigned(b, bb);
    c = addUnsigned(c, cc); d = addUnsigned(d, dd);
  }

  return wordToHex(a) + wordToHex(b) + wordToHex(c) + wordToHex(d);
}

// SHA hashing via Web Crypto API
async function sha(algorithm: 'SHA-1' | 'SHA-256' | 'SHA-512', message: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(message);
  const hashBuffer = await crypto.subtle.digest(algorithm, data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

const hashInfoBits: Record<HashType, number> = {
  'MD5': 128,
  'SHA-1': 160,
  'SHA-256': 256,
  'SHA-512': 512,
};

const hashDescKeys: Record<HashType, string> = {
  'MD5': 'miniApp_hashGenerator_descMD5',
  'SHA-1': 'miniApp_hashGenerator_descSHA1',
  'SHA-256': 'miniApp_hashGenerator_descSHA256',
  'SHA-512': 'miniApp_hashGenerator_descSHA512',
};

export default function HashGenerator() {
  const { t } = useLanguage();
  const [input, setInput] = useState('');
  const [hashes, setHashes] = useState<Record<HashType, string>>({
    'MD5': '',
    'SHA-1': '',
    'SHA-256': '',
    'SHA-512': '',
  });
  const [copied, setCopied] = useState<HashType | null>(null);
  const [selectedTypes, setSelectedTypes] = useState<Set<HashType>>(new Set(['MD5', 'SHA-256']));
  const [isGenerating, setIsGenerating] = useState(false);

  const generateHashes = useCallback(async () => {
    if (!input) {
      setHashes({ 'MD5': '', 'SHA-1': '', 'SHA-256': '', 'SHA-512': '' });
      return;
    }

    setIsGenerating(true);
    const newHashes: Record<HashType, string> = { 'MD5': '', 'SHA-1': '', 'SHA-256': '', 'SHA-512': '' };

    try {
      // Generate all selected hashes
      if (selectedTypes.has('MD5')) {
        newHashes['MD5'] = md5(input);
      }
      if (selectedTypes.has('SHA-1')) {
        newHashes['SHA-1'] = await sha('SHA-1', input);
      }
      if (selectedTypes.has('SHA-256')) {
        newHashes['SHA-256'] = await sha('SHA-256', input);
      }
      if (selectedTypes.has('SHA-512')) {
        newHashes['SHA-512'] = await sha('SHA-512', input);
      }
      setHashes(newHashes);
    } catch (err) {
      console.error('Hash generation failed:', err);
    }
    setIsGenerating(false);
  }, [input, selectedTypes]);

  const handleCopy = useCallback(async (type: HashType) => {
    const hash = hashes[type];
    if (hash) {
      await navigator.clipboard.writeText(hash);
      setCopied(type);
      setTimeout(() => setCopied(null), 1500);
    }
  }, [hashes]);

  const toggleHashType = useCallback((type: HashType) => {
    setSelectedTypes(prev => {
      const newSet = new Set(prev);
      if (newSet.has(type)) {
        if (newSet.size > 1) newSet.delete(type);
      } else {
        newSet.add(type);
      }
      return newSet;
    });
  }, []);

  const handleClear = useCallback(() => {
    setInput('');
    setHashes({ 'MD5': '', 'SHA-1': '', 'SHA-256': '', 'SHA-512': '' });
  }, []);

  const copyAll = useCallback(async () => {
    const lines = (Object.keys(hashes) as HashType[])
      .filter(type => selectedTypes.has(type) && hashes[type])
      .map(type => `${type}: ${hashes[type]}`)
      .join('\n');
    if (lines) {
      await navigator.clipboard.writeText(lines);
      setCopied('MD5'); // Just to trigger the visual feedback
      setTimeout(() => setCopied(null), 1500);
    }
  }, [hashes, selectedTypes]);

  return (
    <div>
      <div className="text-center mb-8">
        <div className="text-4xl mb-4">#️⃣</div>
        <h1 className="text-2xl text-white mb-2">{t('miniApp_hashGenerator_name')}</h1>
        <p className="text-gray-400">
          {t('miniApp_hashGenerator_subtitle')}
        </p>
      </div>

      {/* Hash Type Selection */}
      <div className="mb-6">
        <label className="text-gray-500 text-xs mb-2 block">{t('miniApp_hashGenerator_algorithmsLabel')}</label>
        <div className="flex flex-wrap gap-2">
          {(Object.keys(hashInfoBits) as HashType[]).map(type => (
            <button
              key={type}
              onClick={() => toggleHashType(type)}
              className={`px-4 py-2 text-sm transition-colors ${
                selectedTypes.has(type)
                  ? 'bg-cyan-400 text-black font-medium'
                  : 'border border-gray-700 text-gray-400 hover:border-gray-500'
              }`}
            >
              {type}
            </button>
          ))}
        </div>
      </div>

      {/* Input */}
      <div className="mb-4">
        <div className="flex justify-between items-center mb-2">
          <label className="text-gray-500 text-xs">{t('miniApp_hashGenerator_inputLabel')}</label>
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
          placeholder={t('miniApp_hashGenerator_placeholder')}
          className="w-full h-32 bg-gray-900 border border-gray-700 px-4 py-3 text-white font-mono text-sm resize-none focus:border-cyan-400 focus:outline-none"
        />
        <div className="text-gray-500 text-xs mt-1">
          {input.length} {t('miniApp_hashGenerator_characters')} · {new TextEncoder().encode(input).length} {t('miniApp_hashGenerator_bytes')}
        </div>
      </div>

      {/* Generate Button */}
      <button
        onClick={generateHashes}
        disabled={isGenerating}
        className="w-full bg-cyan-400 text-black px-4 py-3 hover:bg-cyan-300 transition-colors font-medium mb-6 disabled:opacity-50"
      >
        {isGenerating ? t('miniApp_hashGenerator_generating') : t('miniApp_hashGenerator_generateBtn')}
      </button>

      {/* Results */}
      <div className="space-y-4">
        {(Object.keys(hashInfoBits) as HashType[])
          .filter(type => selectedTypes.has(type))
          .map(type => (
            <div key={type} className="border border-gray-800 p-4">
              <div className="flex justify-between items-start mb-2">
                <div>
                  <span className="text-cyan-400 font-medium">{type}</span>
                  <span className="text-gray-500 text-xs ml-2">({hashInfoBits[type]} bits)</span>
                </div>
                {hashes[type] && (
                  <button
                    onClick={() => handleCopy(type)}
                    className="text-cyan-400 hover:text-white text-xs transition-colors"
                  >
                    {copied === type ? t('miniApp_common_copied') : t('miniApp_common_copy')}
                  </button>
                )}
              </div>
              <div className="bg-gray-900 p-3 font-mono text-sm text-white break-all min-h-[2.5rem]">
                {hashes[type] || <span className="text-gray-500">{t('miniApp_hashGenerator_hashPlaceholder')}</span>}
              </div>
              <div className="text-gray-500 text-xs mt-2">
                {t(hashDescKeys[type])}
              </div>
            </div>
          ))}
      </div>

      {/* Copy All */}
      {Object.values(hashes).some(h => h) && (
        <button
          onClick={copyAll}
          className="w-full border border-gray-700 text-gray-400 px-4 py-2 mt-4 hover:border-cyan-400 hover:text-cyan-400 transition-colors text-sm"
        >
          {t('miniApp_hashGenerator_copyAll')}
        </button>
      )}

      {/* Info */}
      <div className="mt-6 text-gray-500 text-xs space-y-1">
        <p>{t('miniApp_hashGenerator_infoTitle')}</p>
        <ul className="list-disc list-inside ml-2">
          <li>{t('miniApp_hashGenerator_infoChecksum')}</li>
          <li>{t('miniApp_hashGenerator_infoPassword')}</li>
          <li>{t('miniApp_hashGenerator_infoSignature')}</li>
          <li>{t('miniApp_hashGenerator_infoDedup')}</li>
        </ul>
        <p className="mt-2">{t('miniApp_hashGenerator_infoPrivacy')}</p>
      </div>
    </div>
  );
}
