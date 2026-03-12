'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';

type TimerMode = 'work' | 'break';

const WORK_DURATION = 25 * 60; // 25 minutes in seconds
const BREAK_DURATION = 5 * 60; // 5 minutes in seconds

export default function PomodoroTimer() {
  const { t } = useLanguage();
  const [timeLeft, setTimeLeft] = useState(WORK_DURATION);
  const [isRunning, setIsRunning] = useState(false);
  const [mode, setMode] = useState<TimerMode>('work');
  const [completedPomodoros, setCompletedPomodoros] = useState(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const playSound = useCallback(() => {
    // Create a simple beep using Web Audio API
    try {
      const audioContext = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);

      oscillator.frequency.value = 800;
      oscillator.type = 'sine';

      gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);

      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.5);
    } catch {
      // Audio not supported, fail silently
    }
  }, []);

  const switchMode = useCallback((newMode: TimerMode) => {
    setMode(newMode);
    setTimeLeft(newMode === 'work' ? WORK_DURATION : BREAK_DURATION);
    setIsRunning(false);
  }, []);

  useEffect(() => {
    if (!isRunning) return;

    const interval = setInterval(() => {
      setTimeLeft((previousTime) => {
        if (previousTime > 1) {
          return previousTime - 1;
        }

        playSound();
        setIsRunning(false);
        if (mode === 'work') {
          setCompletedPomodoros((previous) => previous + 1);
          setMode('break');
          return BREAK_DURATION;
        }

        setMode('work');
        return WORK_DURATION;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [isRunning, mode, playSound]);

  // Update document title with timer
  useEffect(() => {
    document.title = isRunning
      ? `${formatTime(timeLeft)} - ${mode === 'work' ? t('miniApp_pomodoro_focusTime') : t('miniApp_pomodoro_breakTime')}`
      : t('miniApp_pomodoro_name');

    return () => {
      document.title = t('miniApp_pomodoro_name');
    };
  }, [timeLeft, isRunning, mode]);

  const toggleTimer = () => {
    setIsRunning(!isRunning);
  };

  const resetTimer = () => {
    setIsRunning(false);
    setTimeLeft(mode === 'work' ? WORK_DURATION : BREAK_DURATION);
  };

  const resetAll = () => {
    setIsRunning(false);
    setMode('work');
    setTimeLeft(WORK_DURATION);
    setCompletedPomodoros(0);
  };

  const progress = mode === 'work'
    ? ((WORK_DURATION - timeLeft) / WORK_DURATION) * 100
    : ((BREAK_DURATION - timeLeft) / BREAK_DURATION) * 100;

  return (
    <div>
      <div className="text-center mb-8">
        <div className="text-4xl mb-4">🍅</div>
        <h1 className="text-2xl text-white mb-2">{t('miniApp_pomodoro_name')}</h1>
        <p className="text-gray-400">
          {t('miniApp_pomodoro_desc')}
        </p>
      </div>

      {/* Mode Tabs */}
      <div className="flex border border-gray-700 mb-6">
        <button
          onClick={() => switchMode('work')}
          className={`flex-1 py-3 px-4 text-sm transition-colors ${
            mode === 'work'
              ? 'bg-gray-800 text-cyan-400 border-b-2 border-cyan-400'
              : 'text-gray-500 hover:text-white'
          }`}
        >
          {t('miniApp_pomodoro_work')} (25:00)
        </button>
        <button
          onClick={() => switchMode('break')}
          className={`flex-1 py-3 px-4 text-sm transition-colors ${
            mode === 'break'
              ? 'bg-gray-800 text-green-400 border-b-2 border-green-400'
              : 'text-gray-500 hover:text-white'
          }`}
        >
          {t('miniApp_pomodoro_break')} (5:00)
        </button>
      </div>

      {/* Timer Display */}
      <div className="border border-gray-700 p-8 mb-6">
        {/* Progress Bar */}
        <div className="h-1 bg-gray-800 mb-8">
          <div
            className={`h-full transition-all duration-1000 ${
              mode === 'work' ? 'bg-cyan-400' : 'bg-green-400'
            }`}
            style={{ width: `${progress}%` }}
          />
        </div>

        {/* Time */}
        <div className="text-center">
          <div
            className={`text-7xl md:text-8xl font-mono mb-2 ${
              mode === 'work' ? 'text-cyan-400' : 'text-green-400'
            }`}
          >
            {formatTime(timeLeft)}
          </div>
          <div className="text-gray-500 text-sm uppercase tracking-wider">
            {mode === 'work' ? t('miniApp_pomodoro_focusTime') : t('miniApp_pomodoro_breakTime')}
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="flex gap-3 mb-6">
        <button
          onClick={toggleTimer}
          className={`flex-1 py-4 text-lg font-mono transition-colors ${
            isRunning
              ? 'bg-gray-700 text-white hover:bg-gray-600'
              : mode === 'work'
              ? 'bg-cyan-400 text-black hover:bg-cyan-300'
              : 'bg-green-400 text-black hover:bg-green-300'
          }`}
        >
          {isRunning ? t('miniApp_pomodoro_pause') : t('miniApp_pomodoro_start')}
        </button>
        <button
          onClick={resetTimer}
          className="px-6 py-4 border border-gray-700 text-gray-400 hover:text-white hover:border-gray-500 transition-colors"
        >
          {t('miniApp_common_reset')}
        </button>
      </div>

      {/* Session Counter */}
      <div className="border border-gray-700 p-4 mb-6">
        <div className="flex justify-between items-center">
          <div>
            <div className="text-gray-500 text-xs mb-1">{t('miniApp_pomodoro_completedPomodoros')}</div>
            <div className="flex gap-2">
              {completedPomodoros > 0 ? (
                Array.from({ length: Math.min(completedPomodoros, 12) }).map((_, i) => (
                  <span key={i} className="text-xl">🍅</span>
                ))
              ) : (
                <span className="text-gray-500">{t('miniApp_pomodoro_noSessions')}</span>
              )}
              {completedPomodoros > 12 && (
                <span className="text-gray-400">+{completedPomodoros - 12}</span>
              )}
            </div>
          </div>
          <div className="text-right">
            <div className="text-2xl text-white font-mono">{completedPomodoros}</div>
            <div className="text-gray-500 text-xs">
              {completedPomodoros * 25} {t('miniApp_pomodoro_minFocused')}
            </div>
          </div>
        </div>
      </div>

      {/* Reset All */}
      {completedPomodoros > 0 && (
        <button
          onClick={resetAll}
          className="w-full py-2 text-gray-500 hover:text-red-400 text-sm transition-colors"
        >
          {t('miniApp_pomodoro_resetAllSessions')}
        </button>
      )}

      {/* Info */}
      <div className="text-gray-500 text-xs mt-6 space-y-1">
        <p>{t('miniApp_pomodoro_infoTechnique')}</p>
        <p>{t('miniApp_pomodoro_infoLongBreak')}</p>
        <p>{t('miniApp_pomodoro_infoBackground')}</p>
      </div>
    </div>
  );
}
