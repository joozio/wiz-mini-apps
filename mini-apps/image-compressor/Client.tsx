'use client';

import { useState, useCallback, useRef } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';

interface CompressedImage {
  original: {
    name: string;
    size: number;
    type: string;
    url: string;
    width: number;
    height: number;
  };
  compressed: {
    size: number;
    url: string;
    width: number;
    height: number;
  };
  savings: number;
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function ImageCompressor() {
  const [quality, setQuality] = useState(80);
  const [maxWidth, setMaxWidth] = useState(1920);
  const [format, setFormat] = useState<'jpeg' | 'webp' | 'png'>('jpeg');
  const [images, setImages] = useState<CompressedImage[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { t } = useLanguage();

  const compressImage = useCallback(async (file: File): Promise<CompressedImage | null> => {
    return new Promise((resolve) => {
      const img = new Image();
      const originalUrl = URL.createObjectURL(file);

      img.onload = () => {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(null);
          return;
        }

        // Calculate new dimensions
        let newWidth = img.width;
        let newHeight = img.height;

        if (newWidth > maxWidth) {
          const ratio = maxWidth / newWidth;
          newWidth = maxWidth;
          newHeight = Math.round(img.height * ratio);
        }

        canvas.width = newWidth;
        canvas.height = newHeight;

        // Draw image
        ctx.drawImage(img, 0, 0, newWidth, newHeight);

        // Compress
        const mimeType = format === 'png' ? 'image/png' : format === 'webp' ? 'image/webp' : 'image/jpeg';
        const qualityValue = format === 'png' ? 1 : quality / 100;

        canvas.toBlob(
          (blob) => {
            if (!blob) {
              resolve(null);
              return;
            }

            const compressedUrl = URL.createObjectURL(blob);
            const savings = Math.round((1 - blob.size / file.size) * 100);

            resolve({
              original: {
                name: file.name,
                size: file.size,
                type: file.type,
                url: originalUrl,
                width: img.width,
                height: img.height,
              },
              compressed: {
                size: blob.size,
                url: compressedUrl,
                width: newWidth,
                height: newHeight,
              },
              savings: Math.max(0, savings),
            });
          },
          mimeType,
          qualityValue
        );
      };

      img.onerror = () => resolve(null);
      img.src = originalUrl;
    });
  }, [quality, maxWidth, format]);

  const processFiles = useCallback(async (files: FileList | File[]) => {
    const imageFiles = Array.from(files).filter(file =>
      file.type.startsWith('image/')
    );

    if (imageFiles.length === 0) return;

    setIsProcessing(true);

    const results: CompressedImage[] = [];
    for (const file of imageFiles) {
      const result = await compressImage(file);
      if (result) {
        results.push(result);
      }
    }

    setImages(prev => [...results, ...prev]);
    setIsProcessing(false);
  }, [compressImage]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);
    processFiles(e.dataTransfer.files);
  }, [processFiles]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(true);
  }, []);

  const handleDragLeave = useCallback(() => {
    setDragActive(false);
  }, []);

  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      processFiles(e.target.files);
    }
  }, [processFiles]);

  const downloadImage = useCallback((image: CompressedImage) => {
    const link = document.createElement('a');
    const extension = format === 'webp' ? 'webp' : format === 'png' ? 'png' : 'jpg';
    const nameWithoutExt = image.original.name.replace(/\.[^/.]+$/, '');
    link.download = `${nameWithoutExt}-compressed.${extension}`;
    link.href = image.compressed.url;
    link.click();
  }, [format]);

  const downloadAll = useCallback(() => {
    images.forEach(image => downloadImage(image));
  }, [images, downloadImage]);

  const removeImage = useCallback((index: number) => {
    setImages(prev => {
      const newImages = [...prev];
      URL.revokeObjectURL(newImages[index].original.url);
      URL.revokeObjectURL(newImages[index].compressed.url);
      newImages.splice(index, 1);
      return newImages;
    });
  }, []);

  const clearAll = useCallback(() => {
    images.forEach(image => {
      URL.revokeObjectURL(image.original.url);
      URL.revokeObjectURL(image.compressed.url);
    });
    setImages([]);
  }, [images]);

  const totalSavings = images.reduce((acc, img) => acc + (img.original.size - img.compressed.size), 0);
  const totalOriginal = images.reduce((acc, img) => acc + img.original.size, 0);

  return (
    <div>
      <div className="text-center mb-8">
        <div className="text-4xl mb-4">🗜️</div>
        <h1 className="text-2xl text-white mb-2">{t('miniApp_imageCompressor_name')}</h1>
        <p className="text-gray-400">
          {t('miniApp_imageCompressor_desc')}
        </p>
      </div>

      {/* Settings */}
      <div className="border border-gray-700 p-4 mb-6">
        <label className="text-gray-500 text-xs block mb-3">{t('miniApp_common_settings')}</label>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="text-gray-400 text-sm block mb-2">{t('miniApp_imageCompressor_quality')}: {quality}%</label>
            <input
              type="range"
              min="10"
              max="100"
              value={quality}
              onChange={(e) => setQuality(parseInt(e.target.value))}
              className="w-full accent-cyan-400"
              disabled={format === 'png'}
            />
            {format === 'png' && (
              <p className="text-gray-500 text-xs mt-1">{t('miniApp_imageCompressor_pngLossless')}</p>
            )}
          </div>
          <div>
            <label className="text-gray-400 text-sm block mb-2">{t('miniApp_imageCompressor_maxWidth')}: {maxWidth}px</label>
            <select
              value={maxWidth}
              onChange={(e) => setMaxWidth(parseInt(e.target.value))}
              className="w-full bg-gray-900 border border-gray-700 p-2 text-white focus:border-cyan-400 focus:outline-none"
            >
              <option value={640}>640px ({t('miniApp_imageCompressor_small')})</option>
              <option value={1280}>1280px ({t('miniApp_imageCompressor_medium')})</option>
              <option value={1920}>1920px (Full HD)</option>
              <option value={2560}>2560px (2K)</option>
              <option value={3840}>3840px (4K)</option>
              <option value={99999}>{t('miniApp_imageCompressor_originalSize')}</option>
            </select>
          </div>
          <div>
            <label className="text-gray-400 text-sm block mb-2">{t('miniApp_imageCompressor_format')}</label>
            <select
              value={format}
              onChange={(e) => setFormat(e.target.value as 'jpeg' | 'webp' | 'png')}
              className="w-full bg-gray-900 border border-gray-700 p-2 text-white focus:border-cyan-400 focus:outline-none"
            >
              <option value="jpeg">JPEG ({t('miniApp_imageCompressor_bestCompatibility')})</option>
              <option value="webp">WebP ({t('miniApp_imageCompressor_bestCompression')})</option>
              <option value="png">PNG ({t('miniApp_imageCompressor_lossless')})</option>
            </select>
          </div>
        </div>
      </div>

      {/* Drop Zone */}
      <div
        className={`border-2 border-dashed p-8 mb-6 text-center cursor-pointer transition-colors ${
          dragActive
            ? 'border-cyan-400 bg-cyan-400/10'
            : 'border-gray-700 hover:border-gray-500'
        }`}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onClick={() => fileInputRef.current?.click()}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          onChange={handleFileSelect}
          className="hidden"
        />
        {isProcessing ? (
          <div className="text-cyan-400">{t('miniApp_common_processing')}</div>
        ) : (
          <>
            <div className="text-4xl mb-3">📁</div>
            <p className="text-gray-400 mb-2">
              {t('miniApp_imageCompressor_dropZone')}
            </p>
            <p className="text-gray-500 text-sm">
              {t('miniApp_imageCompressor_supportedFormats')}
            </p>
          </>
        )}
      </div>

      {/* Results */}
      {images.length > 0 && (
        <>
          {/* Summary */}
          <div className="border border-gray-700 p-4 mb-6">
            <div className="flex flex-wrap justify-between items-center gap-4">
              <div>
                <span className="text-gray-400">{t('miniApp_imageCompressor_totalSavings')}: </span>
                <span className="text-cyan-400 font-mono">
                  {formatFileSize(totalSavings)}
                </span>
                <span className="text-gray-500 ml-2">
                  ({Math.round((totalSavings / totalOriginal) * 100)}% {t('miniApp_imageCompressor_reduction')})
                </span>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={downloadAll}
                  className="px-4 py-2 border border-cyan-400 text-cyan-400 hover:bg-cyan-400/10 transition-colors"
                >
                  {t('miniApp_common_downloadAll')}
                </button>
                <button
                  onClick={clearAll}
                  className="px-4 py-2 border border-gray-700 text-gray-400 hover:border-gray-500 transition-colors"
                >
                  {t('miniApp_common_clear')}
                </button>
              </div>
            </div>
          </div>

          {/* Image List */}
          <div className="space-y-4">
            {images.map((image, index) => (
              <div key={index} className="border border-gray-700 p-4">
                <div className="flex gap-4">
                  {/* Thumbnail */}
                  <div className="flex-shrink-0">
                    <img
                      src={image.compressed.url}
                      alt={image.original.name}
                      className="w-20 h-20 object-cover border border-gray-700"
                    />
                  </div>

                  {/* Info */}
                  <div className="flex-grow min-w-0">
                    <p className="text-white truncate mb-2">{image.original.name}</p>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-sm">
                      <div>
                        <span className="text-gray-500">{t('miniApp_imageCompressor_original')}: </span>
                        <span className="text-gray-300">{formatFileSize(image.original.size)}</span>
                      </div>
                      <div>
                        <span className="text-gray-500">{t('miniApp_imageCompressor_compressed')}: </span>
                        <span className="text-cyan-400">{formatFileSize(image.compressed.size)}</span>
                      </div>
                      <div>
                        <span className="text-gray-500">{t('miniApp_imageCompressor_saved')}: </span>
                        <span className={image.savings > 0 ? 'text-green-400' : 'text-gray-400'}>
                          {image.savings}%
                        </span>
                      </div>
                      <div>
                        <span className="text-gray-500">{t('miniApp_imageCompressor_size')}: </span>
                        <span className="text-gray-300">
                          {image.compressed.width}x{image.compressed.height}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex-shrink-0 flex gap-2">
                    <button
                      onClick={() => downloadImage(image)}
                      className="px-3 py-1 border border-gray-700 text-gray-400 hover:border-cyan-400 hover:text-cyan-400 transition-colors text-sm"
                    >
                      {t('miniApp_common_download')}
                    </button>
                    <button
                      onClick={() => removeImage(index)}
                      className="px-3 py-1 border border-gray-700 text-gray-500 hover:border-red-400 hover:text-red-400 transition-colors text-sm"
                    >
                      X
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {/* Info */}
      <div className="text-gray-500 text-xs mt-6 space-y-1">
        <p>{t('miniApp_imageCompressor_infoPrivacy')}</p>
        <p>{t('miniApp_imageCompressor_infoWebp')}</p>
      </div>
    </div>
  );
}
