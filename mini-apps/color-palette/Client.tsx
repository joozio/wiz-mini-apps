'use client';

import { useState, useEffect } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';

interface RGB {
  r: number;
  g: number;
  b: number;
}

interface HSL {
  h: number;
  s: number;
  l: number;
}

interface PaletteColor {
  hex: string;
  name: string;
}

function hexToRgb(hex: string): RGB {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result ? {
    r: parseInt(result[1], 16),
    g: parseInt(result[2], 16),
    b: parseInt(result[3], 16)
  } : { r: 0, g: 0, b: 0 };
}

function rgbToHex(r: number, g: number, b: number): string {
  return '#' + [r, g, b].map(x => {
    const hex = Math.round(Math.max(0, Math.min(255, x))).toString(16);
    return hex.length === 1 ? '0' + hex : hex;
  }).join('');
}

function rgbToHsl(r: number, g: number, b: number): HSL {
  r /= 255;
  g /= 255;
  b /= 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break;
      case g: h = ((b - r) / d + 2) / 6; break;
      case b: h = ((r - g) / d + 4) / 6; break;
    }
  }

  return {
    h: h * 360,
    s: s * 100,
    l: l * 100
  };
}

function hslToRgb(h: number, s: number, l: number): RGB {
  h = ((h % 360) + 360) % 360;
  h /= 360;
  s /= 100;
  l /= 100;
  let r, g, b;

  if (s === 0) {
    r = g = b = l;
  } else {
    const hue2rgb = (p: number, q: number, t: number) => {
      if (t < 0) t += 1;
      if (t > 1) t -= 1;
      if (t < 1/6) return p + (q - p) * 6 * t;
      if (t < 1/2) return q;
      if (t < 2/3) return p + (q - p) * (2/3 - t) * 6;
      return p;
    };
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    r = hue2rgb(p, q, h + 1/3);
    g = hue2rgb(p, q, h);
    b = hue2rgb(p, q, h - 1/3);
  }

  return {
    r: Math.round(r * 255),
    g: Math.round(g * 255),
    b: Math.round(b * 255)
  };
}

type HarmonyType = 'complementary' | 'analogous' | 'triadic' | 'split-complementary' | 'tetradic' | 'monochromatic';

const harmonyDescKeys: Record<HarmonyType, string> = {
  'complementary': 'miniApp_colorPalette_harmonyComplementary',
  'analogous': 'miniApp_colorPalette_harmonyAnalogous',
  'triadic': 'miniApp_colorPalette_harmonyTriadic',
  'split-complementary': 'miniApp_colorPalette_harmonySplitComp',
  'tetradic': 'miniApp_colorPalette_harmonyTetradic',
  'monochromatic': 'miniApp_colorPalette_harmonyMonochromatic',
};

function generatePalette(baseHex: string, harmony: HarmonyType): PaletteColor[] {
  const rgb = hexToRgb(baseHex);
  const hsl = rgbToHsl(rgb.r, rgb.g, rgb.b);
  const colors: PaletteColor[] = [];

  switch (harmony) {
    case 'complementary':
      colors.push({ hex: baseHex, name: 'Base' });
      colors.push({ hex: rgbToHex(...Object.values(hslToRgb((hsl.h + 180) % 360, hsl.s, hsl.l)) as [number, number, number]), name: 'Complement' });
      break;

    case 'analogous':
      colors.push({ hex: rgbToHex(...Object.values(hslToRgb((hsl.h - 30 + 360) % 360, hsl.s, hsl.l)) as [number, number, number]), name: 'Analogous -30°' });
      colors.push({ hex: baseHex, name: 'Base' });
      colors.push({ hex: rgbToHex(...Object.values(hslToRgb((hsl.h + 30) % 360, hsl.s, hsl.l)) as [number, number, number]), name: 'Analogous +30°' });
      break;

    case 'triadic':
      colors.push({ hex: baseHex, name: 'Base' });
      colors.push({ hex: rgbToHex(...Object.values(hslToRgb((hsl.h + 120) % 360, hsl.s, hsl.l)) as [number, number, number]), name: 'Triadic +120°' });
      colors.push({ hex: rgbToHex(...Object.values(hslToRgb((hsl.h + 240) % 360, hsl.s, hsl.l)) as [number, number, number]), name: 'Triadic +240°' });
      break;

    case 'split-complementary':
      colors.push({ hex: baseHex, name: 'Base' });
      colors.push({ hex: rgbToHex(...Object.values(hslToRgb((hsl.h + 150) % 360, hsl.s, hsl.l)) as [number, number, number]), name: 'Split +150°' });
      colors.push({ hex: rgbToHex(...Object.values(hslToRgb((hsl.h + 210) % 360, hsl.s, hsl.l)) as [number, number, number]), name: 'Split +210°' });
      break;

    case 'tetradic':
      colors.push({ hex: baseHex, name: 'Base' });
      colors.push({ hex: rgbToHex(...Object.values(hslToRgb((hsl.h + 90) % 360, hsl.s, hsl.l)) as [number, number, number]), name: 'Tetradic +90°' });
      colors.push({ hex: rgbToHex(...Object.values(hslToRgb((hsl.h + 180) % 360, hsl.s, hsl.l)) as [number, number, number]), name: 'Tetradic +180°' });
      colors.push({ hex: rgbToHex(...Object.values(hslToRgb((hsl.h + 270) % 360, hsl.s, hsl.l)) as [number, number, number]), name: 'Tetradic +270°' });
      break;

    case 'monochromatic':
      colors.push({ hex: rgbToHex(...Object.values(hslToRgb(hsl.h, hsl.s, Math.max(10, hsl.l - 30))) as [number, number, number]), name: 'Dark' });
      colors.push({ hex: rgbToHex(...Object.values(hslToRgb(hsl.h, hsl.s, Math.max(20, hsl.l - 15))) as [number, number, number]), name: 'Medium Dark' });
      colors.push({ hex: baseHex, name: 'Base' });
      colors.push({ hex: rgbToHex(...Object.values(hslToRgb(hsl.h, hsl.s, Math.min(80, hsl.l + 15))) as [number, number, number]), name: 'Medium Light' });
      colors.push({ hex: rgbToHex(...Object.values(hslToRgb(hsl.h, hsl.s, Math.min(90, hsl.l + 30))) as [number, number, number]), name: 'Light' });
      break;
  }

  return colors;
}

function getContrastColor(hex: string): string {
  const rgb = hexToRgb(hex);
  const luminance = (0.299 * rgb.r + 0.587 * rgb.g + 0.114 * rgb.b) / 255;
  return luminance > 0.5 ? '#000000' : '#ffffff';
}

export default function ColorPalette() {
  const { t } = useLanguage();
  const [baseColor, setBaseColor] = useState('#00ffff');
  const [harmony, setHarmony] = useState<HarmonyType>('complementary');
  const [palette, setPalette] = useState<PaletteColor[]>([]);
  const [copied, setCopied] = useState<string | null>(null);
  const [savedPalettes, setSavedPalettes] = useState<{base: string, harmony: HarmonyType, colors: PaletteColor[]}[]>([]);

  useEffect(() => {
    setPalette(generatePalette(baseColor, harmony));
  }, [baseColor, harmony]);

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopied(label);
    setTimeout(() => setCopied(null), 1500);
  };

  const copyAllColors = () => {
    const allHexes = palette.map(c => c.hex).join(', ');
    copyToClipboard(allHexes, 'all');
  };

  const copyCssVariables = () => {
    const css = palette.map((c, i) => `  --color-${i + 1}: ${c.hex};`).join('\n');
    copyToClipboard(`:root {\n${css}\n}`, 'css');
  };

  const randomColor = () => {
    const newHex = '#' + Math.floor(Math.random()*16777215).toString(16).padStart(6, '0');
    setBaseColor(newHex);
  };

  const savePalette = () => {
    setSavedPalettes([...savedPalettes, { base: baseColor, harmony, colors: palette }]);
  };

  const loadPalette = (saved: {base: string, harmony: HarmonyType}) => {
    setBaseColor(saved.base);
    setHarmony(saved.harmony);
  };

  const harmonies: HarmonyType[] = ['complementary', 'analogous', 'triadic', 'split-complementary', 'tetradic', 'monochromatic'];

  return (
    <div>
      <div className="text-center mb-8">
        <div className="text-4xl mb-4">🎨</div>
        <h1 className="text-2xl text-white mb-2">{t('miniApp_colorPalette_name')}</h1>
        <p className="text-gray-400">
          {t('miniApp_colorPalette_subtitle')}
        </p>
      </div>

      {/* Base Color Selection */}
      <div className="border border-gray-700 p-4 mb-6">
        <label className="text-gray-500 text-xs block mb-3">{t('miniApp_colorPalette_baseColorLabel')}</label>
        <div className="flex gap-4 items-center flex-wrap">
          <input
            type="color"
            value={baseColor}
            onChange={(e) => setBaseColor(e.target.value)}
            className="w-16 h-12 cursor-pointer bg-transparent border border-gray-700"
          />
          <input
            type="text"
            value={baseColor}
            onChange={(e) => {
              const val = e.target.value;
              if (/^#[0-9a-fA-F]{6}$/.test(val)) {
                setBaseColor(val);
              }
            }}
            placeholder="#00ffff"
            className="bg-gray-900 border border-gray-700 p-2 text-cyan-400 font-mono w-28 focus:border-cyan-400 focus:outline-none"
          />
          <button
            onClick={randomColor}
            className="border border-gray-700 px-4 py-2 text-gray-400 hover:border-cyan-400 hover:text-cyan-400 transition-colors"
          >
            {t('miniApp_colorPalette_random')}
          </button>
        </div>
      </div>

      {/* Harmony Selection */}
      <div className="border border-gray-700 p-4 mb-6">
        <label className="text-gray-500 text-xs block mb-3">{t('miniApp_colorPalette_harmonyLabel')}</label>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-2 mb-3">
          {harmonies.map((h) => (
            <button
              key={h}
              onClick={() => setHarmony(h)}
              className={`border px-3 py-2 text-sm transition-colors ${
                harmony === h
                  ? 'border-cyan-400 text-cyan-400'
                  : 'border-gray-700 text-gray-400 hover:border-gray-500'
              }`}
            >
              {h.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')}
            </button>
          ))}
        </div>
        <p className="text-gray-500 text-xs">{t(harmonyDescKeys[harmony])}</p>
      </div>

      {/* Generated Palette */}
      <div className="border border-gray-700 p-4 mb-6">
        <div className="flex justify-between items-center mb-3">
          <label className="text-gray-500 text-xs">{t('miniApp_colorPalette_generatedLabel')}</label>
          <div className="flex gap-2">
            <button
              onClick={copyAllColors}
              className="text-xs text-gray-500 hover:text-cyan-400"
            >
              {copied === 'all' ? t('miniApp_common_copied') : t('miniApp_colorPalette_copyAll')}
            </button>
            <button
              onClick={copyCssVariables}
              className="text-xs text-gray-500 hover:text-cyan-400"
            >
              {copied === 'css' ? t('miniApp_common_copied') : t('miniApp_colorPalette_copyCss')}
            </button>
          </div>
        </div>

        {/* Color Swatches */}
        <div className="flex flex-wrap gap-2 mb-4">
          {palette.map((color, index) => (
            <div
              key={index}
              className="flex-1 min-w-[120px]"
            >
              <div
                className="h-24 flex items-end justify-center pb-2 cursor-pointer border border-gray-700 transition-transform hover:scale-105"
                style={{ backgroundColor: color.hex }}
                onClick={() => copyToClipboard(color.hex, color.hex)}
              >
                <span
                  className="text-xs font-mono px-2 py-1 rounded"
                  style={{
                    color: getContrastColor(color.hex),
                    backgroundColor: `${getContrastColor(color.hex)}22`
                  }}
                >
                  {copied === color.hex ? t('miniApp_common_copied') : color.hex.toUpperCase()}
                </span>
              </div>
              <p className="text-gray-500 text-xs text-center mt-1">{color.name}</p>
            </div>
          ))}
        </div>

        {/* Save Button */}
        <button
          onClick={savePalette}
          className="border border-gray-700 px-4 py-2 text-gray-400 hover:border-cyan-400 hover:text-cyan-400 transition-colors text-sm"
        >
          {t('miniApp_colorPalette_savePalette')}
        </button>
      </div>

      {/* Saved Palettes */}
      {savedPalettes.length > 0 && (
        <div className="border border-gray-700 p-4 mb-6">
          <label className="text-gray-500 text-xs block mb-3">{t('miniApp_colorPalette_savedLabel')} ({savedPalettes.length})</label>
          <div className="space-y-3">
            {savedPalettes.map((saved, index) => (
              <div
                key={index}
                className="flex items-center gap-2 cursor-pointer hover:opacity-80"
                onClick={() => loadPalette(saved)}
              >
                <div className="flex">
                  {saved.colors.map((c, i) => (
                    <div
                      key={i}
                      className="w-8 h-8 first:rounded-l last:rounded-r"
                      style={{ backgroundColor: c.hex }}
                    />
                  ))}
                </div>
                <span className="text-gray-500 text-xs capitalize">{saved.harmony.replace('-', ' ')}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Preview Section */}
      <div className="border border-gray-700 p-4 mb-6">
        <label className="text-gray-500 text-xs block mb-3">{t('miniApp_colorPalette_previewLabel')}</label>
        <div
          className="p-4 rounded"
          style={{ backgroundColor: palette[0]?.hex || '#333' }}
        >
          <div
            className="text-lg font-bold mb-2"
            style={{ color: palette[1]?.hex || '#fff' }}
          >
            {t('miniApp_colorPalette_sampleHeading')}
          </div>
          <div
            className="text-sm mb-3"
            style={{ color: getContrastColor(palette[0]?.hex || '#333') }}
          >
            {t('miniApp_colorPalette_sampleText')}
          </div>
          <div className="flex gap-2">
            {palette.slice(1).map((c, i) => (
              <button
                key={i}
                className="px-3 py-1 text-sm rounded"
                style={{
                  backgroundColor: c.hex,
                  color: getContrastColor(c.hex)
                }}
              >
                {t('miniApp_colorPalette_button')} {i + 1}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Export Options */}
      <div className="border border-gray-700 p-4">
        <label className="text-gray-500 text-xs block mb-3">{t('miniApp_colorPalette_exportLabel')}</label>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <p className="text-gray-500 text-xs mb-1">{t('miniApp_colorPalette_cssVariables')}</p>
            <pre className="bg-gray-900 p-3 text-xs text-gray-400 overflow-x-auto">
{`:root {
${palette.map((c, i) => `  --color-${i + 1}: ${c.hex};`).join('\n')}
}`}
            </pre>
          </div>
          <div>
            <p className="text-gray-500 text-xs mb-1">{t('miniApp_colorPalette_tailwindConfig')}</p>
            <pre className="bg-gray-900 p-3 text-xs text-gray-400 overflow-x-auto">
{`colors: {
${palette.map((c, i) => `  palette${i + 1}: '${c.hex}',`).join('\n')}
}`}
            </pre>
          </div>
        </div>
      </div>

      {/* Tips */}
      <div className="mt-6 text-gray-500 text-xs space-y-1">
        <p>{t('miniApp_colorPalette_tip1')}</p>
        <p>{t('miniApp_colorPalette_tip2')}</p>
        <p>{t('miniApp_colorPalette_tip3')}</p>
      </div>
    </div>
  );
}
