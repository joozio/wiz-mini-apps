'use client';

import { useState, useMemo } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';

// Calculate relative luminance
function getLuminance(hex: string): number {
  const rgb = hexToRgb(hex);
  if (!rgb) return 0;

  const [r, g, b] = [rgb.r, rgb.g, rgb.b].map(v => {
    v = v / 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  });

  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result
    ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16),
      }
    : null;
}

// Calculate contrast ratio
function getContrastRatio(color1: string, color2: string): number {
  const l1 = getLuminance(color1);
  const l2 = getLuminance(color2);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

interface WCAGLevel {
  level: string;
  normalText: boolean;
  largeText: boolean;
  ui: boolean;
}

function getWCAGCompliance(ratio: number): WCAGLevel {
  return {
    level: ratio >= 7 ? 'AAA' : ratio >= 4.5 ? 'AA' : ratio >= 3 ? 'AA Large' : 'Fail',
    normalText: ratio >= 4.5, // AA for normal text
    largeText: ratio >= 3,    // AA for large text (18pt+ or 14pt+ bold)
    ui: ratio >= 3,           // UI components and graphical objects
  };
}

export default function ContrastChecker() {
  const { t } = useLanguage();
  const [foreground, setForeground] = useState('#000000');
  const [background, setBackground] = useState('#ffffff');
  const [copied, setCopied] = useState<string | null>(null);

  const contrastRatio = useMemo(() => {
    return getContrastRatio(foreground, background);
  }, [foreground, background]);

  const wcag = useMemo(() => {
    return getWCAGCompliance(contrastRatio);
  }, [contrastRatio]);

  const swapColors = () => {
    setForeground(background);
    setBackground(foreground);
  };

  const copyResult = async () => {
    const text = `${t('miniApp_contrastChecker_foreground')}: ${foreground}
${t('miniApp_contrastChecker_background')}: ${background}
${t('miniApp_contrastChecker_contrastRatio')}: ${contrastRatio.toFixed(2)}:1
WCAG: ${wcag.level}
${t('miniApp_contrastChecker_normalText')} (AA): ${wcag.normalText ? t('miniApp_contrastChecker_pass') : t('miniApp_contrastChecker_fail')}
${t('miniApp_contrastChecker_largeText')} (AA): ${wcag.largeText ? t('miniApp_contrastChecker_pass') : t('miniApp_contrastChecker_fail')}
${t('miniApp_contrastChecker_uiComponents')}: ${wcag.ui ? t('miniApp_contrastChecker_pass') : t('miniApp_contrastChecker_fail')}`;

    try {
      await navigator.clipboard.writeText(text);
      setCopied('result');
      setTimeout(() => setCopied(null), 2000);
    } catch {
      // Clipboard failed
    }
  };

  const presets = [
    { name: t('miniApp_contrastChecker_presetBlackWhite'), fg: '#000000', bg: '#ffffff' },
    { name: t('miniApp_contrastChecker_presetWhiteBlack'), fg: '#ffffff', bg: '#000000' },
    { name: t('miniApp_contrastChecker_presetGrayLight'), fg: '#333333', bg: '#f5f5f5' },
    { name: t('miniApp_contrastChecker_presetLinkBlue'), fg: '#0066cc', bg: '#ffffff' },
    { name: t('miniApp_contrastChecker_presetCyanDark'), fg: '#00ffff', bg: '#1a1a1a' },
    { name: t('miniApp_contrastChecker_presetWarning'), fg: '#ff9900', bg: '#ffffff' },
  ];

  return (
    <div>
      <div className="text-center mb-8">
        <div className="text-4xl mb-4">🎯</div>
        <h1 className="text-2xl text-white mb-2">{t('miniApp_contrastChecker_name')}</h1>
        <p className="text-gray-400">
          {t('miniApp_contrastChecker_desc')}
        </p>
      </div>

      {/* Color Inputs */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <div className="border border-gray-700 p-4">
          <label className="block text-gray-400 text-sm mb-2">{t('miniApp_contrastChecker_foreground')}</label>
          <div className="flex gap-3">
            <input
              type="color"
              value={foreground}
              onChange={(e) => setForeground(e.target.value)}
              className="w-16 h-12 cursor-pointer bg-transparent border-0"
            />
            <input
              type="text"
              value={foreground}
              onChange={(e) => setForeground(e.target.value)}
              className="flex-1 bg-black border border-gray-700 p-3 text-white font-mono uppercase focus:border-cyan-400 focus:outline-none"
              placeholder="#000000"
            />
          </div>
        </div>

        <div className="border border-gray-700 p-4">
          <label className="block text-gray-400 text-sm mb-2">{t('miniApp_contrastChecker_background')}</label>
          <div className="flex gap-3">
            <input
              type="color"
              value={background}
              onChange={(e) => setBackground(e.target.value)}
              className="w-16 h-12 cursor-pointer bg-transparent border-0"
            />
            <input
              type="text"
              value={background}
              onChange={(e) => setBackground(e.target.value)}
              className="flex-1 bg-black border border-gray-700 p-3 text-white font-mono uppercase focus:border-cyan-400 focus:outline-none"
              placeholder="#FFFFFF"
            />
          </div>
        </div>
      </div>

      {/* Swap Button */}
      <div className="text-center mb-6">
        <button
          onClick={swapColors}
          className="px-4 py-2 border border-gray-700 text-gray-400 hover:text-white hover:border-gray-500 transition-colors"
        >
          ↕ {t('miniApp_contrastChecker_swapColors')}
        </button>
      </div>

      {/* Preview */}
      <div
        className="border border-gray-700 p-8 mb-6 text-center"
        style={{ backgroundColor: background }}
      >
        <div style={{ color: foreground }}>
          <div className="text-4xl font-bold mb-2">{t('miniApp_contrastChecker_sampleText')}</div>
          <div className="text-lg mb-4">{t('miniApp_contrastChecker_sampleSentence')}</div>
          <div className="text-sm">{t('miniApp_contrastChecker_sampleSmall')}</div>
        </div>
      </div>

      {/* Contrast Ratio Result */}
      <div className="border border-gray-700 p-6 mb-6">
        <div className="flex justify-between items-start mb-4">
          <div>
            <div className="text-gray-500 text-xs mb-1">{t('miniApp_contrastChecker_contrastRatio')}</div>
            <div className={`text-5xl font-mono ${
              contrastRatio >= 4.5 ? 'text-green-400' :
              contrastRatio >= 3 ? 'text-yellow-400' : 'text-red-400'
            }`}>
              {contrastRatio.toFixed(2)}:1
            </div>
          </div>
          <div className={`text-2xl font-bold px-4 py-2 ${
            wcag.level === 'AAA' ? 'bg-green-400/20 text-green-400' :
            wcag.level === 'AA' ? 'bg-green-400/20 text-green-400' :
            wcag.level === 'AA Large' ? 'bg-yellow-400/20 text-yellow-400' :
            'bg-red-400/20 text-red-400'
          }`}>
            {wcag.level}
          </div>
        </div>

        {/* WCAG Criteria */}
        <div className="grid grid-cols-3 gap-4 text-center">
          <div className={`p-3 border ${
            wcag.normalText
              ? 'border-green-400/30 bg-green-400/5'
              : 'border-red-400/30 bg-red-400/5'
          }`}>
            <div className={`text-sm mb-1 ${wcag.normalText ? 'text-green-400' : 'text-red-400'}`}>
              {wcag.normalText ? `✓ ${t('miniApp_contrastChecker_pass')}` : `✗ ${t('miniApp_contrastChecker_fail')}`}
            </div>
            <div className="text-gray-500 text-xs">{t('miniApp_contrastChecker_normalText')}</div>
            <div className="text-gray-500 text-xs">≥4.5:1 (AA)</div>
          </div>

          <div className={`p-3 border ${
            wcag.largeText
              ? 'border-green-400/30 bg-green-400/5'
              : 'border-red-400/30 bg-red-400/5'
          }`}>
            <div className={`text-sm mb-1 ${wcag.largeText ? 'text-green-400' : 'text-red-400'}`}>
              {wcag.largeText ? `✓ ${t('miniApp_contrastChecker_pass')}` : `✗ ${t('miniApp_contrastChecker_fail')}`}
            </div>
            <div className="text-gray-500 text-xs">{t('miniApp_contrastChecker_largeText')}</div>
            <div className="text-gray-500 text-xs">≥3:1 (AA)</div>
          </div>

          <div className={`p-3 border ${
            wcag.ui
              ? 'border-green-400/30 bg-green-400/5'
              : 'border-red-400/30 bg-red-400/5'
          }`}>
            <div className={`text-sm mb-1 ${wcag.ui ? 'text-green-400' : 'text-red-400'}`}>
              {wcag.ui ? `✓ ${t('miniApp_contrastChecker_pass')}` : `✗ ${t('miniApp_contrastChecker_fail')}`}
            </div>
            <div className="text-gray-500 text-xs">{t('miniApp_contrastChecker_uiComponents')}</div>
            <div className="text-gray-500 text-xs">≥3:1</div>
          </div>
        </div>
      </div>

      {/* Copy Result */}
      <button
        onClick={copyResult}
        className={`w-full py-3 mb-6 border transition-colors ${
          copied === 'result'
            ? 'border-green-400 text-green-400'
            : 'border-gray-700 text-gray-400 hover:text-white hover:border-gray-500'
        }`}
      >
        {copied === 'result' ? `✓ ${t('miniApp_contrastChecker_copiedResult')}` : t('miniApp_contrastChecker_copyResult')}
      </button>

      {/* Presets */}
      <div className="border border-gray-700 p-4 mb-6">
        <div className="text-gray-500 text-xs mb-3">{t('miniApp_contrastChecker_commonPresets')}</div>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
          {presets.map((preset) => {
            const presetRatio = getContrastRatio(preset.fg, preset.bg);
            return (
              <button
                key={preset.name}
                onClick={() => {
                  setForeground(preset.fg);
                  setBackground(preset.bg);
                }}
                className="p-3 border border-gray-800 hover:border-gray-600 transition-colors text-left"
              >
                <div className="flex items-center gap-2 mb-1">
                  <div
                    className="w-4 h-4 border border-gray-600"
                    style={{ backgroundColor: preset.bg }}
                  >
                    <div
                      className="w-full h-full flex items-center justify-center text-xs font-bold"
                      style={{ color: preset.fg }}
                    >
                      A
                    </div>
                  </div>
                  <span className="text-white text-xs">{preset.name}</span>
                </div>
                <div className={`text-xs ${
                  presetRatio >= 4.5 ? 'text-green-400' :
                  presetRatio >= 3 ? 'text-yellow-400' : 'text-red-400'
                }`}>
                  {presetRatio.toFixed(2)}:1
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Info */}
      <div className="text-gray-500 text-xs space-y-1">
        <p><strong className="text-gray-500">WCAG AA:</strong> {t('miniApp_contrastChecker_infoAA')}</p>
        <p><strong className="text-gray-500">WCAG AAA:</strong> {t('miniApp_contrastChecker_infoAAA')}</p>
        <p><strong className="text-gray-500">{t('miniApp_contrastChecker_uiComponents')}:</strong> {t('miniApp_contrastChecker_infoUI')}</p>
      </div>
    </div>
  );
}
