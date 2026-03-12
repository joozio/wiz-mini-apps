'use client';

import { useState, useCallback } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';

interface FlipResult {
  result: 'heads' | 'tails';
  timestamp: number;
}

export default function CoinFlip() {
  const { t } = useLanguage();
  const [isFlipping, setIsFlipping] = useState(false);
  const [currentResult, setCurrentResult] = useState<'heads' | 'tails' | null>(null);
  const [history, setHistory] = useState<FlipResult[]>([]);
  const [flipCount, setFlipCount] = useState({ heads: 0, tails: 0 });

  const flipCoin = useCallback(() => {
    setIsFlipping(true);

    // Duration of flip animation
    setTimeout(() => {
      const result: 'heads' | 'tails' = Math.random() < 0.5 ? 'heads' : 'tails';
      setCurrentResult(result);
      setIsFlipping(false);

      const newFlip: FlipResult = {
        result,
        timestamp: Date.now(),
      };

      setHistory((prev) => [newFlip, ...prev.slice(0, 49)]);
      setFlipCount((prev) => ({
        ...prev,
        [result]: prev[result] + 1,
      }));
    }, 1000);
  }, []);

  const resetStats = () => {
    setHistory([]);
    setFlipCount({ heads: 0, tails: 0 });
    setCurrentResult(null);
  };

  const totalFlips = flipCount.heads + flipCount.tails;
  const headsPercent = totalFlips > 0 ? ((flipCount.heads / totalFlips) * 100).toFixed(1) : '0.0';
  const tailsPercent = totalFlips > 0 ? ((flipCount.tails / totalFlips) * 100).toFixed(1) : '0.0';

  return (
    <div>
      <div className="text-center mb-8">
        <div className="text-4xl mb-4">🪙</div>
        <h1 className="text-2xl text-white mb-2">{t('miniApp_coinFlip_name')}</h1>
        <p className="text-gray-400">
          {t('miniApp_coinFlip_desc')}
        </p>
      </div>

      {/* Coin Display */}
      <div className="flex justify-center mb-8">
        <div
          className={`relative w-40 h-40 cursor-pointer ${
            isFlipping ? 'pointer-events-none' : ''
          }`}
          onClick={!isFlipping ? flipCoin : undefined}
        >
          {/* Coin */}
          <div
            className={`w-40 h-40 rounded-full border-4 flex items-center justify-center text-5xl font-mono transition-all duration-100 ${
              isFlipping
                ? 'animate-spin border-yellow-400 bg-gradient-to-br from-yellow-500 to-yellow-600'
                : currentResult === 'heads'
                ? 'border-yellow-400 bg-gradient-to-br from-yellow-500 to-yellow-600 text-yellow-900'
                : currentResult === 'tails'
                ? 'border-gray-400 bg-gradient-to-br from-gray-400 to-gray-500 text-gray-800'
                : 'border-gray-600 bg-gray-800 text-gray-500'
            }`}
            style={{
              boxShadow: isFlipping
                ? '0 0 30px rgba(234, 179, 8, 0.5)'
                : currentResult
                ? '0 4px 20px rgba(0, 0, 0, 0.3)'
                : 'none',
              animation: isFlipping ? 'coinFlip 1s ease-out' : 'none',
            }}
          >
            {isFlipping ? (
              <span className="animate-pulse">?</span>
            ) : currentResult === 'heads' ? (
              'H'
            ) : currentResult === 'tails' ? (
              'T'
            ) : (
              '?'
            )}
          </div>
        </div>
      </div>

      {/* CSS for coin flip animation */}
      <style jsx>{`
        @keyframes coinFlip {
          0% {
            transform: rotateY(0deg) scale(1);
          }
          25% {
            transform: rotateY(450deg) scale(1.1) translateY(-20px);
          }
          50% {
            transform: rotateY(900deg) scale(1.15) translateY(-30px);
          }
          75% {
            transform: rotateY(1350deg) scale(1.1) translateY(-15px);
          }
          100% {
            transform: rotateY(1800deg) scale(1) translateY(0);
          }
        }
      `}</style>

      {/* Result Display */}
      {currentResult && !isFlipping && (
        <div className="text-center mb-6">
          <div
            className={`text-4xl font-mono font-bold ${
              currentResult === 'heads' ? 'text-yellow-400' : 'text-gray-300'
            }`}
          >
            {currentResult === 'heads' ? t('miniApp_coinFlip_heads') : t('miniApp_coinFlip_tails')}
          </div>
        </div>
      )}

      {/* Flip Button */}
      <button
        onClick={flipCoin}
        disabled={isFlipping}
        className={`w-full py-4 text-lg font-mono mb-6 transition-all ${
          isFlipping
            ? 'bg-gray-700 text-gray-400 cursor-wait'
            : 'bg-cyan-400 text-black hover:bg-cyan-300'
        }`}
      >
        {isFlipping ? t('miniApp_coinFlip_flipping') : t('miniApp_coinFlip_flipCoin')}
      </button>

      {/* Statistics */}
      {totalFlips > 0 && (
        <div className="border border-gray-700 p-4 mb-4">
          <div className="flex justify-between items-center mb-3">
            <div className="text-gray-500 text-xs">{t('miniApp_coinFlip_statistics')}</div>
            <button
              onClick={resetStats}
              className="text-gray-500 text-xs hover:text-red-400 transition-colors"
            >
              {t('miniApp_common_reset')}
            </button>
          </div>

          <div className="grid grid-cols-3 gap-4 text-center">
            <div>
              <div className="text-yellow-400 text-2xl font-mono">{flipCount.heads}</div>
              <div className="text-gray-500 text-xs">{t('miniApp_coinFlip_heads')}</div>
              <div className="text-gray-500 text-xs">{headsPercent}%</div>
            </div>
            <div>
              <div className="text-white text-2xl font-mono">{totalFlips}</div>
              <div className="text-gray-500 text-xs">{t('miniApp_coinFlip_total')}</div>
            </div>
            <div>
              <div className="text-gray-300 text-2xl font-mono">{flipCount.tails}</div>
              <div className="text-gray-500 text-xs">{t('miniApp_coinFlip_tails')}</div>
              <div className="text-gray-500 text-xs">{tailsPercent}%</div>
            </div>
          </div>

          {/* Visual bar */}
          <div className="mt-4 h-2 bg-gray-800 rounded overflow-hidden flex">
            <div
              className="bg-yellow-400 transition-all duration-300"
              style={{ width: `${headsPercent}%` }}
            />
            <div
              className="bg-gray-400 transition-all duration-300"
              style={{ width: `${tailsPercent}%` }}
            />
          </div>
        </div>
      )}

      {/* Recent History */}
      {history.length > 0 && (
        <div className="border border-gray-700 p-4">
          <div className="text-gray-500 text-xs mb-3">{t('miniApp_coinFlip_recentFlips')}</div>
          <div className="flex flex-wrap gap-2">
            {history.slice(0, 20).map((flip, index) => (
              <div
                key={flip.timestamp}
                className={`w-8 h-8 rounded-full border flex items-center justify-center text-xs font-mono ${
                  flip.result === 'heads'
                    ? 'border-yellow-400 text-yellow-400'
                    : 'border-gray-400 text-gray-400'
                } ${index === 0 ? 'ring-2 ring-cyan-400' : ''}`}
              >
                {flip.result === 'heads' ? 'H' : 'T'}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Info */}
      <div className="text-gray-500 text-xs mt-6 space-y-1">
        <p>{t('miniApp_coinFlip_infoCrypto')}</p>
        <p>{t('miniApp_coinFlip_infoClick')}</p>
        <p>{t('miniApp_coinFlip_infoTrack')}</p>
      </div>
    </div>
  );
}
