'use client';

import { useState } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';

interface Preset {
  name: string;
  ratio: string;
  width: number;
  height: number;
  description: string;
}

const presets: Preset[] = [
  { name: '16:9', ratio: '16:9', width: 16, height: 9, description: 'HD Video, YouTube, TV' },
  { name: '4:3', ratio: '4:3', width: 4, height: 3, description: 'Classic TV, iPad' },
  { name: '1:1', ratio: '1:1', width: 1, height: 1, description: 'Square, Instagram' },
  { name: '21:9', ratio: '21:9', width: 21, height: 9, description: 'Ultrawide, Cinema' },
  { name: '9:16', ratio: '9:16', width: 9, height: 16, description: 'Vertical Video, Stories' },
  { name: '3:2', ratio: '3:2', width: 3, height: 2, description: '35mm Film, DSLR' },
  { name: '5:4', ratio: '5:4', width: 5, height: 4, description: 'Large Format Photo' },
  { name: '2:1', ratio: '2:1', width: 2, height: 1, description: 'Univisium, Twitter Header' },
  { name: 'A4', ratio: '√2:1', width: 1.414, height: 1, description: 'Paper Size (Portrait)' },
  { name: 'Golden', ratio: 'φ:1', width: 1.618, height: 1, description: 'Golden Ratio' },
];

function gcd(a: number, b: number): number {
  a = Math.abs(Math.round(a));
  b = Math.abs(Math.round(b));
  while (b) {
    const t = b;
    b = a % b;
    a = t;
  }
  return a;
}

function simplifyRatio(w: number, h: number): string {
  if (!w || !h) return '—';
  const divisor = gcd(w, h);
  const sw = Math.round(w / divisor);
  const sh = Math.round(h / divisor);
  return `${sw}:${sh}`;
}

export default function AspectRatio() {
  const { t } = useLanguage();
  const [width, setWidth] = useState<string>('1920');
  const [height, setHeight] = useState<string>('1080');
  const [newWidth, setNewWidth] = useState<string>('');
  const [newHeight, setNewHeight] = useState<string>('');
  const [lockWidth, setLockWidth] = useState<boolean>(true);
  const [copied, setCopied] = useState<string | null>(null);

  const currentRatio = simplifyRatio(Number(width), Number(height));
  const aspectValue = Number(width) && Number(height) ? (Number(width) / Number(height)).toFixed(4) : '—';
  const calculatedFromWidth = newWidth && Number(width) && Number(height)
    ? Math.round(Number(newWidth) * Number(height) / Number(width)).toString()
    : '';
  const calculatedFromHeight = newHeight && Number(width) && Number(height)
    ? Math.round(Number(newHeight) * Number(width) / Number(height)).toString()
    : '';
  const effectiveNewWidth = lockWidth ? newWidth : calculatedFromHeight;
  const effectiveNewHeight = lockWidth ? calculatedFromWidth : newHeight;

  const applyPreset = (preset: Preset) => {
    // Calculate dimensions that match the preset ratio with similar scale to current
    const currentArea = Number(width) * Number(height);
    const presetArea = preset.width * preset.height;
    const scale = Math.sqrt(currentArea / presetArea);

    setWidth(Math.round(preset.width * scale).toString());
    setHeight(Math.round(preset.height * scale).toString());
  };

  const swapDimensions = () => {
    setWidth(height);
    setHeight(width);
    setNewWidth(newHeight);
    setNewHeight(newWidth);
  };

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopied(label);
    setTimeout(() => setCopied(null), 1500);
  };

  return (
    <div>
      <div className="text-center mb-8">
        <div className="text-4xl mb-4">📐</div>
        <h1 className="text-2xl text-white mb-2">{t('miniApp_aspectRatio_name')}</h1>
        <p className="text-gray-400">
          {t('miniApp_aspectRatio_subtitle')}
        </p>
      </div>

      {/* Current Dimensions */}
      <div className="border border-gray-700 p-4 mb-6">
        <label className="text-gray-500 text-xs block mb-3">{t('miniApp_aspectRatio_currentDimensions')}</label>
        <div className="flex gap-4 items-center flex-wrap">
          <div>
            <label className="text-gray-500 text-xs block mb-1">{t('miniApp_aspectRatio_width')}</label>
            <input
              type="number"
              value={width}
              onChange={(e) => setWidth(e.target.value)}
              className="w-28 bg-gray-900 border border-gray-700 p-2 text-cyan-400 font-mono focus:border-cyan-400 focus:outline-none"
              placeholder="1920"
            />
          </div>
          <div className="text-gray-500 pt-5">×</div>
          <div>
            <label className="text-gray-500 text-xs block mb-1">{t('miniApp_aspectRatio_height')}</label>
            <input
              type="number"
              value={height}
              onChange={(e) => setHeight(e.target.value)}
              className="w-28 bg-gray-900 border border-gray-700 p-2 text-cyan-400 font-mono focus:border-cyan-400 focus:outline-none"
              placeholder="1080"
            />
          </div>
          <button
            onClick={swapDimensions}
            className="border border-gray-700 px-3 py-2 text-gray-400 hover:border-cyan-400 hover:text-cyan-400 transition-colors mt-5"
            title={t('miniApp_aspectRatio_swapDimensions')}
          >
            ⇄
          </button>
        </div>
      </div>

      {/* Calculated Ratio */}
      <div className="border border-gray-700 p-4 mb-6">
        <label className="text-gray-500 text-xs block mb-3">{t('miniApp_aspectRatio_ratioLabel')}</label>
        <div className="flex gap-6 items-center flex-wrap">
          <div>
            <p className="text-gray-500 text-xs mb-1">{t('miniApp_aspectRatio_simplifiedRatio')}</p>
            <button
              onClick={() => copyToClipboard(currentRatio, 'ratio')}
              className="text-cyan-400 text-2xl font-mono hover:text-white transition-colors"
            >
              {copied === 'ratio' ? t('miniApp_common_copied') : currentRatio}
            </button>
          </div>
          <div>
            <p className="text-gray-500 text-xs mb-1">{t('miniApp_aspectRatio_decimalValue')}</p>
            <button
              onClick={() => copyToClipboard(aspectValue, 'decimal')}
              className="text-cyan-400 text-2xl font-mono hover:text-white transition-colors"
            >
              {copied === 'decimal' ? t('miniApp_common_copied') : aspectValue}
            </button>
          </div>
          <div>
            <p className="text-gray-500 text-xs mb-1">{t('miniApp_aspectRatio_totalPixels')}</p>
            <p className="text-gray-300 text-lg font-mono">
              {Number(width) && Number(height) ? (Number(width) * Number(height)).toLocaleString() : '—'}
            </p>
          </div>
        </div>

        {/* Visual Preview */}
        <div className="mt-4 flex items-center gap-4">
          <div
            className="border border-cyan-400/30 bg-cyan-400/5 flex items-center justify-center text-xs text-gray-500"
            style={{
              width: `${Math.min(200, Number(width) / Math.max(Number(width), Number(height)) * 200)}px`,
              height: `${Math.min(200, Number(height) / Math.max(Number(width), Number(height)) * 200)}px`,
            }}
          >
            {currentRatio}
          </div>
        </div>
      </div>

      {/* Resize Calculator */}
      <div className="border border-gray-700 p-4 mb-6">
        <label className="text-gray-500 text-xs block mb-3">{t('miniApp_aspectRatio_resizeLabel')}</label>
        <div className="flex gap-4 items-end flex-wrap mb-3">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <label className="text-gray-500 text-xs">{t('miniApp_aspectRatio_newWidth')}</label>
              <input
                type="radio"
                checked={lockWidth}
                onChange={() => setLockWidth(true)}
                className="accent-cyan-400"
              />
              <span className="text-gray-500 text-xs">{t('miniApp_common_input')}</span>
            </div>
            <input
              type="number"
              value={effectiveNewWidth}
              onChange={(e) => setNewWidth(e.target.value)}
              disabled={!lockWidth}
              className={`w-28 bg-gray-900 border p-2 font-mono focus:outline-none ${
                lockWidth
                  ? 'border-gray-700 text-cyan-400 focus:border-cyan-400'
                  : 'border-gray-800 text-gray-500'
              }`}
              placeholder={t('miniApp_aspectRatio_enterPlaceholder')}
            />
          </div>
          <div className="text-gray-500 pb-2">×</div>
          <div>
            <div className="flex items-center gap-2 mb-1">
              <label className="text-gray-500 text-xs">{t('miniApp_aspectRatio_newHeight')}</label>
              <input
                type="radio"
                checked={!lockWidth}
                onChange={() => setLockWidth(false)}
                className="accent-cyan-400"
              />
              <span className="text-gray-500 text-xs">{t('miniApp_common_input')}</span>
            </div>
            <input
              type="number"
              value={effectiveNewHeight}
              onChange={(e) => setNewHeight(e.target.value)}
              disabled={lockWidth}
              className={`w-28 bg-gray-900 border p-2 font-mono focus:outline-none ${
                !lockWidth
                  ? 'border-gray-700 text-cyan-400 focus:border-cyan-400'
                  : 'border-gray-800 text-gray-500'
              }`}
              placeholder={t('miniApp_aspectRatio_calculatedPlaceholder')}
            />
          </div>
          {effectiveNewWidth && effectiveNewHeight && (
            <button
              onClick={() => copyToClipboard(`${effectiveNewWidth}x${effectiveNewHeight}`, 'newsize')}
              className="border border-gray-700 px-3 py-2 text-gray-400 hover:border-cyan-400 hover:text-cyan-400 transition-colors text-sm"
            >
              {copied === 'newsize' ? t('miniApp_common_copied') : t('miniApp_common_copy')}
            </button>
          )}
        </div>
        <p className="text-gray-500 text-xs">
          {t('miniApp_aspectRatio_resizeHint')}
        </p>
      </div>

      {/* Common Presets */}
      <div className="border border-gray-700 p-4 mb-6">
        <label className="text-gray-500 text-xs block mb-3">{t('miniApp_aspectRatio_commonRatios')}</label>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
          {presets.map((preset) => (
            <button
              key={preset.name}
              onClick={() => applyPreset(preset)}
              className="border border-gray-700 p-3 hover:border-cyan-400 transition-colors text-left group"
            >
              <p className="text-cyan-400 font-mono text-sm group-hover:text-white">{preset.name}</p>
              <p className="text-gray-500 text-xs truncate">{preset.description}</p>
            </button>
          ))}
        </div>
      </div>

      {/* Common Resolutions */}
      <div className="border border-gray-700 p-4">
        <label className="text-gray-500 text-xs block mb-3">{t('miniApp_aspectRatio_quickResolutions')}</label>
        <div className="flex flex-wrap gap-2">
          {[
            { w: 1920, h: 1080, label: '1080p' },
            { w: 2560, h: 1440, label: '1440p' },
            { w: 3840, h: 2160, label: '4K' },
            { w: 1280, h: 720, label: '720p' },
            { w: 1080, h: 1080, label: '1080×1080' },
            { w: 1200, h: 630, label: 'OG Image' },
            { w: 1500, h: 500, label: 'Twitter Header' },
            { w: 800, h: 600, label: '800×600' },
          ].map((res) => (
            <button
              key={res.label}
              onClick={() => { setWidth(res.w.toString()); setHeight(res.h.toString()); }}
              className="border border-gray-700 px-3 py-1 text-xs text-gray-400 hover:border-cyan-400 hover:text-cyan-400 transition-colors"
            >
              {res.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tips */}
      <div className="mt-6 text-gray-500 text-xs space-y-1">
        <p>{t('miniApp_aspectRatio_tip1')}</p>
        <p>{t('miniApp_aspectRatio_tip2')}</p>
        <p>{t('miniApp_aspectRatio_tip3')}</p>
      </div>
    </div>
  );
}
