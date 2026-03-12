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

function hexToRgb(hex: string): RGB | null {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result ? {
    r: parseInt(result[1], 16),
    g: parseInt(result[2], 16),
    b: parseInt(result[3], 16)
  } : null;
}

function rgbToHex(r: number, g: number, b: number): string {
  return '#' + [r, g, b].map(x => {
    const hex = Math.round(x).toString(16);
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
    h: Math.round(h * 360),
    s: Math.round(s * 100),
    l: Math.round(l * 100)
  };
}

function hslToRgb(h: number, s: number, l: number): RGB {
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

export default function ColorPicker() {
  const { t } = useLanguage();
  const [hex, setHex] = useState('#00ffff');
  const [rgb, setRgb] = useState<RGB>({ r: 0, g: 255, b: 255 });
  const [hsl, setHsl] = useState<HSL>({ h: 180, s: 100, l: 50 });
  const [copied, setCopied] = useState<string | null>(null);

  const updateFromHex = (newHex: string) => {
    setHex(newHex);
    const newRgb = hexToRgb(newHex);
    if (newRgb) {
      setRgb(newRgb);
      setHsl(rgbToHsl(newRgb.r, newRgb.g, newRgb.b));
    }
  };

  const updateFromRgb = (newRgb: RGB) => {
    setRgb(newRgb);
    setHex(rgbToHex(newRgb.r, newRgb.g, newRgb.b));
    setHsl(rgbToHsl(newRgb.r, newRgb.g, newRgb.b));
  };

  const updateFromHsl = (newHsl: HSL) => {
    setHsl(newHsl);
    const newRgb = hslToRgb(newHsl.h, newHsl.s, newHsl.l);
    setRgb(newRgb);
    setHex(rgbToHex(newRgb.r, newRgb.g, newRgb.b));
  };

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopied(label);
    setTimeout(() => setCopied(null), 1500);
  };

  const randomColor = () => {
    const newHex = '#' + Math.floor(Math.random()*16777215).toString(16).padStart(6, '0');
    updateFromHex(newHex);
  };

  return (
    <div>
      <div className="text-center mb-8">
        <div className="text-4xl mb-4">🎨</div>
        <h1 className="text-2xl text-white mb-2">{t('miniApp_colorPicker_name')}</h1>
        <p className="text-gray-400">
          {t('miniApp_colorPicker_subtitle')}
        </p>
      </div>

      {/* Color Preview */}
      <div
        className="w-full h-32 mb-6 border border-gray-700"
        style={{ backgroundColor: hex }}
      />

      {/* Color Input */}
      <div className="mb-6">
        <label htmlFor="color-picker-input" className="sr-only">{t('miniApp_colorPicker_pickColor')}</label>
        <input
          id="color-picker-input"
          type="color"
          value={hex}
          onChange={(e) => updateFromHex(e.target.value)}
          className="w-full h-12 cursor-pointer bg-transparent border border-gray-700"
          aria-label={t('miniApp_colorPicker_pickColor')}
        />
      </div>

      {/* Values Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        {/* HEX */}
        <div className="border border-gray-700 p-4">
          <label className="text-gray-500 text-xs block mb-2">HEX</label>
          <input
            type="text"
            value={hex}
            onChange={(e) => updateFromHex(e.target.value)}
            className="w-full bg-gray-900 border border-gray-700 p-2 text-cyan-400 text-lg font-mono focus:border-cyan-400 focus:outline-none"
          />
          <button
            onClick={() => copyToClipboard(hex, 'hex')}
            className="w-full mt-2 text-gray-500 hover:text-cyan-400 text-xs"
          >
            {copied === 'hex' ? t('miniApp_common_copied') : t('miniApp_colorPicker_clickToCopy')}
          </button>
        </div>

        {/* RGB */}
        <div className="border border-gray-700 p-4">
          <label className="text-gray-500 text-xs block mb-2">RGB</label>
          <div className="flex gap-2">
            <input
              type="number"
              min="0"
              max="255"
              value={rgb.r}
              onChange={(e) => updateFromRgb({ ...rgb, r: Number(e.target.value) })}
              className="w-full bg-gray-900 border border-gray-700 p-2 text-cyan-400 text-center focus:border-cyan-400 focus:outline-none"
              aria-label={t('miniApp_colorPicker_redValue')}
            />
            <input
              type="number"
              min="0"
              max="255"
              value={rgb.g}
              onChange={(e) => updateFromRgb({ ...rgb, g: Number(e.target.value) })}
              className="w-full bg-gray-900 border border-gray-700 p-2 text-cyan-400 text-center focus:border-cyan-400 focus:outline-none"
              aria-label={t('miniApp_colorPicker_greenValue')}
            />
            <input
              type="number"
              min="0"
              max="255"
              value={rgb.b}
              onChange={(e) => updateFromRgb({ ...rgb, b: Number(e.target.value) })}
              className="w-full bg-gray-900 border border-gray-700 p-2 text-cyan-400 text-center focus:border-cyan-400 focus:outline-none"
              aria-label={t('miniApp_colorPicker_blueValue')}
            />
          </div>
          <button
            onClick={() => copyToClipboard(`rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`, 'rgb')}
            className="w-full mt-2 text-gray-500 hover:text-cyan-400 text-xs"
          >
            {copied === 'rgb' ? t('miniApp_common_copied') : t('miniApp_colorPicker_clickToCopy')}
          </button>
        </div>

        {/* HSL */}
        <div className="border border-gray-700 p-4">
          <label className="text-gray-500 text-xs block mb-2">HSL</label>
          <div className="flex gap-2">
            <input
              type="number"
              min="0"
              max="360"
              value={hsl.h}
              onChange={(e) => updateFromHsl({ ...hsl, h: Number(e.target.value) })}
              className="w-full bg-gray-900 border border-gray-700 p-2 text-cyan-400 text-center focus:border-cyan-400 focus:outline-none"
              aria-label={t('miniApp_colorPicker_hueValue')}
            />
            <input
              type="number"
              min="0"
              max="100"
              value={hsl.s}
              onChange={(e) => updateFromHsl({ ...hsl, s: Number(e.target.value) })}
              className="w-full bg-gray-900 border border-gray-700 p-2 text-cyan-400 text-center focus:border-cyan-400 focus:outline-none"
              aria-label={t('miniApp_colorPicker_saturationValue')}
            />
            <input
              type="number"
              min="0"
              max="100"
              value={hsl.l}
              onChange={(e) => updateFromHsl({ ...hsl, l: Number(e.target.value) })}
              className="w-full bg-gray-900 border border-gray-700 p-2 text-cyan-400 text-center focus:border-cyan-400 focus:outline-none"
              aria-label={t('miniApp_colorPicker_lightnessValue')}
            />
          </div>
          <button
            onClick={() => copyToClipboard(`hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`, 'hsl')}
            className="w-full mt-2 text-gray-500 hover:text-cyan-400 text-xs"
          >
            {copied === 'hsl' ? t('miniApp_common_copied') : t('miniApp_colorPicker_clickToCopy')}
          </button>
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-3">
        <button
          onClick={randomColor}
          className="border border-gray-700 px-4 py-2 text-gray-400 hover:border-cyan-400 hover:text-cyan-400 transition-colors"
        >
          {t('miniApp_colorPicker_randomColor')}
        </button>
        <button
          onClick={() => updateFromHex('#00ffff')}
          className="border border-gray-700 px-4 py-2 text-gray-400 hover:border-cyan-400 hover:text-cyan-400 transition-colors"
        >
          {t('miniApp_common_reset')}
        </button>
      </div>
    </div>
  );
}
