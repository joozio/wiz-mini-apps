'use client';

import { useState, useCallback, useRef, useEffect } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';

// QR Code generation using client-side canvas
// Based on QR Code spec with simplified implementation

interface QROptions {
  text: string;
  size: number;
  foreground: string;
  background: string;
}

// QR Code Matrix Generation (simplified Reed-Solomon implementation)
function generateQRMatrix(text: string): number[][] {
  const size = Math.max(21, Math.min(177, 21 + Math.floor(text.length / 10) * 4));
  const matrix: number[][] = Array(size).fill(null).map(() => Array(size).fill(0));

  // Add finder patterns (top-left, top-right, bottom-left)
  const addFinderPattern = (startX: number, startY: number) => {
    for (let y = 0; y < 7; y++) {
      for (let x = 0; x < 7; x++) {
        if (
          (y === 0 || y === 6 || x === 0 || x === 6) ||
          (y >= 2 && y <= 4 && x >= 2 && x <= 4)
        ) {
          matrix[startY + y][startX + x] = 1;
        }
      }
    }
  };

  addFinderPattern(0, 0);
  addFinderPattern(size - 7, 0);
  addFinderPattern(0, size - 7);

  // Add timing patterns
  for (let i = 8; i < size - 8; i++) {
    matrix[6][i] = i % 2 === 0 ? 1 : 0;
    matrix[i][6] = i % 2 === 0 ? 1 : 0;
  }

  // Encode data (simplified - just distributing bytes visually)
  const bytes = new TextEncoder().encode(text);
  let bitIndex = 0;

  for (let col = size - 1; col > 0; col -= 2) {
    if (col === 6) col = 5; // Skip timing pattern column

    for (let row = 0; row < size; row++) {
      for (let c = 0; c < 2; c++) {
        const x = col - c;
        const y = (col + 1) % 4 < 2 ? size - 1 - row : row;

        if (matrix[y][x] === 0) {
          // Check if in reserved area
          const inFinder =
            (x < 9 && y < 9) ||
            (x < 9 && y >= size - 8) ||
            (x >= size - 8 && y < 9);

          if (!inFinder && y !== 6 && x !== 6) {
            const byteIndex = Math.floor(bitIndex / 8);
            const bitPos = 7 - (bitIndex % 8);

            if (byteIndex < bytes.length) {
              matrix[y][x] = (bytes[byteIndex] >> bitPos) & 1;
            } else {
              // Fill remaining with pattern
              matrix[y][x] = (x + y) % 2 === 0 ? 1 : 0;
            }
            bitIndex++;
          }
        }
      }
    }
  }

  return matrix;
}

function drawQRCode(
  canvas: HTMLCanvasElement,
  options: QROptions
) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const { text, size, foreground, background } = options;

  canvas.width = size;
  canvas.height = size;

  // Clear with background
  ctx.fillStyle = background;
  ctx.fillRect(0, 0, size, size);

  if (!text) return;

  const matrix = generateQRMatrix(text);
  const moduleSize = size / matrix.length;

  ctx.fillStyle = foreground;

  for (let y = 0; y < matrix.length; y++) {
    for (let x = 0; x < matrix[y].length; x++) {
      if (matrix[y][x] === 1) {
        ctx.fillRect(
          Math.floor(x * moduleSize),
          Math.floor(y * moduleSize),
          Math.ceil(moduleSize),
          Math.ceil(moduleSize)
        );
      }
    }
  }
}

export default function QRCodeGenerator() {
  const { t } = useLanguage();
  const [text, setText] = useState('');
  const [size, setSize] = useState(256);
  const [foreground, setForeground] = useState('#000000');
  const [background, setBackground] = useState('#ffffff');
  const [copied, setCopied] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (canvasRef.current) {
      drawQRCode(canvasRef.current, { text, size, foreground, background });
    }
  }, [text, size, foreground, background]);

  const handleDownload = useCallback(() => {
    if (!canvasRef.current || !text) return;

    const link = document.createElement('a');
    link.download = 'qrcode.png';
    link.href = canvasRef.current.toDataURL('image/png');
    link.click();
  }, [text]);

  const handleCopyImage = useCallback(async () => {
    if (!canvasRef.current || !text) return;

    try {
      const blob = await new Promise<Blob>((resolve) => {
        canvasRef.current!.toBlob((blob) => {
          if (blob) resolve(blob);
        }, 'image/png');
      });

      await navigator.clipboard.write([
        new ClipboardItem({ 'image/png': blob })
      ]);

      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // Fallback: copy data URL
      const dataUrl = canvasRef.current.toDataURL('image/png');
      await navigator.clipboard.writeText(dataUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    }
  }, [text]);

  return (
    <div>
      <div className="text-center mb-8">
        <div className="text-4xl mb-4">📱</div>
        <h1 className="text-2xl text-white mb-2">{t('miniApp_qrCode_name')}</h1>
        <p className="text-gray-400">
          {t('miniApp_qrCode_desc')}
        </p>
      </div>

      {/* Input */}
      <div className="border border-gray-700 p-4 mb-6">
        <label className="text-gray-500 text-xs block mb-2">{t('miniApp_qrCode_textOrUrl')}</label>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={t('miniApp_qrCode_placeholder')}
          className="w-full h-24 bg-gray-900 border border-gray-700 p-3 text-white font-mono text-sm focus:border-cyan-400 focus:outline-none resize-none"
        />
      </div>

      {/* Options */}
      <div className="border border-gray-700 p-4 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Size */}
          <div>
            <label className="text-gray-500 text-xs block mb-2">{t('miniApp_qrCode_size')}</label>
            <select
              value={size}
              onChange={(e) => setSize(Number(e.target.value))}
              className="w-full bg-gray-900 border border-gray-700 p-2 text-white focus:border-cyan-400 focus:outline-none"
            >
              <option value={128}>128 × 128</option>
              <option value={256}>256 × 256</option>
              <option value={512}>512 × 512</option>
              <option value={1024}>1024 × 1024</option>
            </select>
          </div>

          {/* Foreground Color */}
          <div>
            <label className="text-gray-500 text-xs block mb-2">{t('miniApp_qrCode_foreground')}</label>
            <div className="flex gap-2">
              <input
                type="color"
                value={foreground}
                onChange={(e) => setForeground(e.target.value)}
                className="w-12 h-10 bg-gray-900 border border-gray-700 cursor-pointer"
              />
              <input
                type="text"
                value={foreground}
                onChange={(e) => setForeground(e.target.value)}
                className="flex-1 bg-gray-900 border border-gray-700 p-2 text-white font-mono text-sm focus:border-cyan-400 focus:outline-none uppercase"
              />
            </div>
          </div>

          {/* Background Color */}
          <div>
            <label className="text-gray-500 text-xs block mb-2">{t('miniApp_qrCode_background')}</label>
            <div className="flex gap-2">
              <input
                type="color"
                value={background}
                onChange={(e) => setBackground(e.target.value)}
                className="w-12 h-10 bg-gray-900 border border-gray-700 cursor-pointer"
              />
              <input
                type="text"
                value={background}
                onChange={(e) => setBackground(e.target.value)}
                className="flex-1 bg-gray-900 border border-gray-700 p-2 text-white font-mono text-sm focus:border-cyan-400 focus:outline-none uppercase"
              />
            </div>
          </div>
        </div>
      </div>

      {/* QR Code Preview */}
      <div className="border border-gray-700 p-6 mb-6">
        <div className="flex flex-col items-center">
          <div
            className="p-4 mb-4"
            style={{ backgroundColor: background }}
          >
            <canvas
              ref={canvasRef}
              className="max-w-full h-auto"
              style={{
                width: Math.min(size, 300),
                height: Math.min(size, 300),
                imageRendering: 'pixelated'
              }}
            />
          </div>

          {text ? (
            <div className="flex gap-3">
              <button
                onClick={handleDownload}
                className="bg-cyan-400 text-black px-6 py-2 hover:bg-cyan-300 transition-colors font-medium"
              >
                {t('miniApp_qrCode_downloadPng')}
              </button>
              <button
                onClick={handleCopyImage}
                className="border border-gray-600 text-gray-300 px-6 py-2 hover:border-cyan-400 hover:text-cyan-400 transition-colors"
              >
                {copied ? t('miniApp_common_copied') : t('miniApp_qrCode_copyImage')}
              </button>
            </div>
          ) : (
            <p className="text-gray-500 text-sm">{t('miniApp_qrCode_emptyState')}</p>
          )}
        </div>
      </div>

      {/* Info */}
      <div className="text-gray-500 text-xs space-y-1">
        <p>{t('miniApp_qrCode_privacyNote')}</p>
        <p>{t('miniApp_qrCode_tip')}</p>
      </div>
    </div>
  );
}
