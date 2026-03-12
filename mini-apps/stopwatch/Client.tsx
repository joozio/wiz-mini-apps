'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';

interface Lap {
  lapNumber: number;
  lapTime: number;      // Time for this lap only
  totalTime: number;    // Total elapsed time at this lap
}

export default function Stopwatch() {
  const { t } = useLanguage();
  const [time, setTime] = useState(0); // milliseconds
  const [isRunning, setIsRunning] = useState(false);
  const [laps, setLaps] = useState<Lap[]>([]);
  const [copied, setCopied] = useState(false);
  const startTimeRef = useRef<number>(0);
  const lastLapTimeRef = useRef<number>(0);

  // Format time as MM:SS.ms
  const formatTime = (ms: number): string => {
    const minutes = Math.floor(ms / 60000);
    const seconds = Math.floor((ms % 60000) / 1000);
    const centiseconds = Math.floor((ms % 1000) / 10);
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}.${centiseconds.toString().padStart(2, '0')}`;
  };

  // Format time with hours for display
  const formatTimeWithHours = (ms: number): string => {
    const hours = Math.floor(ms / 3600000);
    const minutes = Math.floor((ms % 3600000) / 60000);
    const seconds = Math.floor((ms % 60000) / 1000);
    const centiseconds = Math.floor((ms % 1000) / 10);

    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}.${centiseconds.toString().padStart(2, '0')}`;
    }
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}.${centiseconds.toString().padStart(2, '0')}`;
  };

  useEffect(() => {
    let animationFrame: number;

    const tick = () => {
      if (isRunning) {
        const now = performance.now();
        setTime(now - startTimeRef.current);
        animationFrame = requestAnimationFrame(tick);
      }
    };

    if (isRunning) {
      animationFrame = requestAnimationFrame(tick);
    }

    return () => {
      if (animationFrame) {
        cancelAnimationFrame(animationFrame);
      }
    };
  }, [isRunning]);

  const start = useCallback(() => {
    startTimeRef.current = performance.now() - time;
    lastLapTimeRef.current = time;
    setIsRunning(true);
  }, [time]);

  const pause = useCallback(() => {
    setIsRunning(false);
  }, []);

  const reset = useCallback(() => {
    setIsRunning(false);
    setTime(0);
    setLaps([]);
    startTimeRef.current = 0;
    lastLapTimeRef.current = 0;
  }, []);

  const addLap = useCallback(() => {
    if (!isRunning) return;

    const currentTime = time;
    const lapTime = currentTime - lastLapTimeRef.current;
    lastLapTimeRef.current = currentTime;

    setLaps(prev => [
      {
        lapNumber: prev.length + 1,
        lapTime,
        totalTime: currentTime,
      },
      ...prev,
    ]);
  }, [isRunning, time]);

  const clearLaps = useCallback(() => {
    setLaps([]);
    lastLapTimeRef.current = time;
  }, [time]);

  const copyLaps = useCallback(async () => {
    if (laps.length === 0) return;

    const text = laps
      .slice()
      .reverse()
      .map(lap => `${t('miniApp_stopwatch_lapLabel')} ${lap.lapNumber}: ${formatTime(lap.lapTime)} (${t('miniApp_stopwatch_total')}: ${formatTime(lap.totalTime)})`)
      .join('\n');

    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard failed silently
    }
  }, [laps]);

  // Find best and worst lap times
  const bestLapIndex = laps.length > 1
    ? laps.indexOf(laps.reduce((best, lap) => lap.lapTime < best.lapTime ? lap : best))
    : -1;
  const worstLapIndex = laps.length > 1
    ? laps.indexOf(laps.reduce((worst, lap) => lap.lapTime > worst.lapTime ? lap : worst))
    : -1;

  return (
    <div>
      <div className="text-center mb-8">
        <div className="text-4xl mb-4">⏱️</div>
        <h1 className="text-2xl text-white mb-2">{t('miniApp_stopwatch_name')}</h1>
        <p className="text-gray-400">
          {t('miniApp_stopwatch_desc')}
        </p>
      </div>

      {/* Main Timer Display */}
      <div className="border border-gray-700 p-8 mb-6 text-center">
        <div className={`text-6xl md:text-7xl font-mono mb-2 ${
          isRunning ? 'text-cyan-400' : 'text-white'
        }`}>
          {formatTimeWithHours(time)}
        </div>
        <div className="text-gray-500 text-sm">
          {isRunning ? t('miniApp_stopwatch_running') : time > 0 ? t('miniApp_stopwatch_paused') : t('miniApp_stopwatch_ready')}
        </div>
      </div>

      {/* Controls */}
      <div className="flex gap-3 mb-6">
        {!isRunning ? (
          <button
            onClick={start}
            className="flex-1 py-4 text-lg font-mono bg-cyan-400 text-black hover:bg-cyan-300 transition-colors"
          >
            {time > 0 ? t('miniApp_stopwatch_resume') : t('miniApp_stopwatch_start')}
          </button>
        ) : (
          <button
            onClick={pause}
            className="flex-1 py-4 text-lg font-mono bg-yellow-400 text-black hover:bg-yellow-300 transition-colors"
          >
            {t('miniApp_stopwatch_pause')}
          </button>
        )}

        <button
          onClick={isRunning ? addLap : reset}
          className={`px-6 py-4 border text-lg font-mono transition-colors ${
            isRunning
              ? 'border-cyan-400 text-cyan-400 hover:bg-cyan-400 hover:text-black'
              : 'border-gray-700 text-gray-400 hover:text-white hover:border-gray-500'
          }`}
          disabled={!isRunning && time === 0}
        >
          {isRunning ? t('miniApp_stopwatch_lap') : t('miniApp_common_reset').toUpperCase()}
        </button>
      </div>

      {/* Laps Section */}
      {laps.length > 0 && (
        <div className="border border-gray-700 mb-6">
          <div className="flex justify-between items-center p-4 border-b border-gray-700">
            <div className="text-gray-400 text-sm">
              {laps.length} {laps.length === 1 ? t('miniApp_stopwatch_lapSingular') : t('miniApp_stopwatch_lapPlural')}
            </div>
            <div className="flex gap-2">
              <button
                onClick={copyLaps}
                className="px-3 py-1 text-xs border border-gray-700 text-gray-400 hover:text-white hover:border-gray-500 transition-colors"
              >
                {copied ? `✓ ${t('miniApp_common_copied')}` : t('miniApp_stopwatch_copyAll')}
              </button>
              <button
                onClick={clearLaps}
                className="px-3 py-1 text-xs border border-gray-700 text-gray-400 hover:text-red-400 hover:border-red-400 transition-colors"
              >
                {t('miniApp_common_clear')}
              </button>
            </div>
          </div>

          {/* Lap Headers */}
          <div className="grid grid-cols-3 px-4 py-2 text-xs text-gray-500 border-b border-gray-800">
            <div>{t('miniApp_stopwatch_lap')}</div>
            <div className="text-right">{t('miniApp_stopwatch_lapTime')}</div>
            <div className="text-right">{t('miniApp_stopwatch_total')}</div>
          </div>

          {/* Lap List */}
          <div className="max-h-64 overflow-y-auto">
            {laps.map((lap, index) => (
              <div
                key={lap.lapNumber}
                className={`grid grid-cols-3 px-4 py-3 border-b border-gray-800 last:border-b-0 ${
                  index === bestLapIndex ? 'bg-green-900/20' :
                  index === worstLapIndex ? 'bg-red-900/20' : ''
                }`}
              >
                <div className="text-gray-400 flex items-center gap-2">
                  <span>{t('miniApp_stopwatch_lapLabel')} {lap.lapNumber}</span>
                  {index === bestLapIndex && <span className="text-green-400 text-xs">{t('miniApp_stopwatch_best')}</span>}
                  {index === worstLapIndex && <span className="text-red-400 text-xs">{t('miniApp_stopwatch_worst')}</span>}
                </div>
                <div className={`font-mono text-right ${
                  index === bestLapIndex ? 'text-green-400' :
                  index === worstLapIndex ? 'text-red-400' : 'text-white'
                }`}>
                  {formatTime(lap.lapTime)}
                </div>
                <div className="font-mono text-right text-gray-500">
                  {formatTime(lap.totalTime)}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Current Lap Preview */}
      {isRunning && (
        <div className="border border-gray-700 p-4 mb-6">
          <div className="flex justify-between items-center">
            <div className="text-gray-500 text-sm">
              {t('miniApp_stopwatch_currentLap')} {laps.length + 1}
            </div>
            <div className="font-mono text-cyan-400">
              {formatTime(time - lastLapTimeRef.current)}
            </div>
          </div>
        </div>
      )}

      {/* Tips */}
      <div className="text-gray-500 text-xs space-y-1">
        <p>{t('miniApp_stopwatch_tip1')}</p>
        <p>{t('miniApp_stopwatch_tip2')}</p>
        <p>{t('miniApp_stopwatch_tip3')}</p>
      </div>
    </div>
  );
}
