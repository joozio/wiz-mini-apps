'use client';

import { useState, useEffect, useRef } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  total: number;
}

function calculateTimeLeft(targetDate: Date): TimeLeft {
  const now = new Date().getTime();
  const target = targetDate.getTime();
  const diff = target - now;

  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, total: 0 };
  }

  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
    minutes: Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60)),
    seconds: Math.floor((diff % (1000 * 60)) / 1000),
    total: diff,
  };
}

interface SavedCountdown {
  id: string;
  name: string;
  targetDate: string;
}

export default function Countdown() {
  const { t } = useLanguage();
  const [targetDate, setTargetDate] = useState<string>('');
  const [targetTime, setTargetTime] = useState<string>('00:00');
  const [eventName, setEventName] = useState<string>('');
  const [timeLeft, setTimeLeft] = useState<TimeLeft | null>(null);
  const [isActive, setIsActive] = useState(false);
  const [copied, setCopied] = useState(false);
  const [savedCountdowns, setSavedCountdowns] = useState<SavedCountdown[]>(() => {
    if (typeof window === 'undefined') return [];

    try {
      const saved = localStorage.getItem('wiz-countdowns');
      return saved ? JSON.parse(saved) as SavedCountdown[] : [];
    } catch {
      return [];
    }
  });
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (isActive && targetDate) {
      const target = new Date(`${targetDate}T${targetTime}`);

      const updateCountdown = () => {
        const tl = calculateTimeLeft(target);
        setTimeLeft(tl);

        if (tl.total <= 0) {
          if (intervalRef.current) {
            clearInterval(intervalRef.current);
          }
        }
      };

      updateCountdown();
      intervalRef.current = setInterval(updateCountdown, 1000);

      return () => {
        if (intervalRef.current) {
          clearInterval(intervalRef.current);
        }
      };
    }
  }, [isActive, targetDate, targetTime]);

  const startCountdown = () => {
    if (targetDate) {
      setIsActive(true);
    }
  };

  const resetCountdown = () => {
    setIsActive(false);
    setTimeLeft(null);
    setTargetDate('');
    setTargetTime('00:00');
    setEventName('');
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }
  };

  const saveCountdown = () => {
    if (!targetDate || !eventName) return;

    const newCountdown: SavedCountdown = {
      id: Date.now().toString(),
      name: eventName,
      targetDate: `${targetDate}T${targetTime}`,
    };

    const updated = [...savedCountdowns, newCountdown];
    setSavedCountdowns(updated);
    localStorage.setItem('wiz-countdowns', JSON.stringify(updated));
  };

  const loadCountdown = (countdown: SavedCountdown) => {
    const [date, time] = countdown.targetDate.split('T');
    setTargetDate(date);
    setTargetTime(time || '00:00');
    setEventName(countdown.name);
    setIsActive(true);
  };

  const deleteCountdown = (id: string) => {
    const updated = savedCountdowns.filter(c => c.id !== id);
    setSavedCountdowns(updated);
    localStorage.setItem('wiz-countdowns', JSON.stringify(updated));
  };

  const copyCountdown = () => {
    if (!timeLeft) return;
    const text = eventName
      ? `${eventName}: ${timeLeft.days}d ${timeLeft.hours}h ${timeLeft.minutes}m ${timeLeft.seconds}s`
      : `${timeLeft.days}d ${timeLeft.hours}h ${timeLeft.minutes}m ${timeLeft.seconds}s`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const setQuickCountdown = (days: number) => {
    const target = new Date();
    target.setDate(target.getDate() + days);
    setTargetDate(target.toISOString().split('T')[0]);
    setTargetTime('00:00');
    setIsActive(true);
  };

  // Format number with leading zero
  const pad = (n: number) => n.toString().padStart(2, '0');

  return (
    <div>
      <div className="text-center mb-8">
        <div className="text-4xl mb-4">⏳</div>
        <h1 className="text-2xl text-white mb-2">{t('miniApp_countdown_name')}</h1>
        <p className="text-gray-400">
          {t('miniApp_countdown_desc')}
        </p>
      </div>

      {/* Countdown Display */}
      {isActive && timeLeft && (
        <div className="border border-gray-700 p-6 mb-6">
          {eventName && (
            <p className="text-cyan-400 text-center text-lg mb-4">{eventName}</p>
          )}

          {timeLeft.total > 0 ? (
            <>
              <div className="grid grid-cols-4 gap-4 text-center mb-4">
                <div>
                  <p className="text-4xl md:text-6xl font-mono text-cyan-400">{pad(timeLeft.days)}</p>
                  <p className="text-gray-500 text-xs mt-1">{t('miniApp_countdown_days').toUpperCase()}</p>
                </div>
                <div>
                  <p className="text-4xl md:text-6xl font-mono text-cyan-400">{pad(timeLeft.hours)}</p>
                  <p className="text-gray-500 text-xs mt-1">{t('miniApp_countdown_hours').toUpperCase()}</p>
                </div>
                <div>
                  <p className="text-4xl md:text-6xl font-mono text-cyan-400">{pad(timeLeft.minutes)}</p>
                  <p className="text-gray-500 text-xs mt-1">{t('miniApp_countdown_minutes').toUpperCase()}</p>
                </div>
                <div>
                  <p className="text-4xl md:text-6xl font-mono text-cyan-400">{pad(timeLeft.seconds)}</p>
                  <p className="text-gray-500 text-xs mt-1">{t('miniApp_countdown_seconds').toUpperCase()}</p>
                </div>
              </div>

              {/* Total units */}
              <div className="flex justify-center gap-6 text-xs text-gray-500 border-t border-gray-800 pt-4">
                <span>= {Math.floor(timeLeft.total / 1000).toLocaleString()} {t('miniApp_countdown_seconds')}</span>
                <span>= {Math.floor(timeLeft.total / (1000 * 60)).toLocaleString()} {t('miniApp_countdown_minutes')}</span>
                <span>= {Math.floor(timeLeft.total / (1000 * 60 * 60)).toLocaleString()} {t('miniApp_countdown_hours')}</span>
              </div>
            </>
          ) : (
            <div className="text-center py-8">
              <p className="text-4xl mb-4">🎉</p>
              <p className="text-2xl text-white">{t('miniApp_countdown_timesUp')}</p>
              <p className="text-gray-500 mt-2">{eventName || t('miniApp_countdown_complete')}</p>
            </div>
          )}

          <div className="flex justify-center gap-3 mt-6">
            <button
              onClick={copyCountdown}
              className="border border-gray-700 px-4 py-2 text-gray-400 hover:border-cyan-400 hover:text-cyan-400 transition-colors text-sm"
            >
              {copied ? t('miniApp_common_copied') : t('miniApp_common_copy')}
            </button>
            <button
              onClick={resetCountdown}
              className="border border-gray-700 px-4 py-2 text-gray-400 hover:border-red-400 hover:text-red-400 transition-colors text-sm"
            >
              {t('miniApp_common_reset')}
            </button>
          </div>
        </div>
      )}

      {/* Input Form */}
      {!isActive && (
        <div className="border border-gray-700 p-4 mb-6">
          <label className="text-gray-500 text-xs block mb-3">{t('miniApp_countdown_setCountdown')}</label>

          <div className="space-y-4">
            <div>
              <label className="text-gray-500 text-xs block mb-1">{t('miniApp_countdown_eventName')}</label>
              <input
                type="text"
                value={eventName}
                onChange={(e) => setEventName(e.target.value)}
                placeholder={t('miniApp_countdown_eventPlaceholder')}
                className="w-full bg-gray-900 border border-gray-700 p-2 text-white focus:border-cyan-400 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-gray-500 text-xs block mb-1">{t('miniApp_countdown_targetDate')}</label>
                <input
                  type="date"
                  value={targetDate}
                  onChange={(e) => setTargetDate(e.target.value)}
                  className="w-full bg-gray-900 border border-gray-700 p-2 text-cyan-400 focus:border-cyan-400 focus:outline-none"
                />
              </div>
              <div>
                <label className="text-gray-500 text-xs block mb-1">{t('miniApp_countdown_targetTime')}</label>
                <input
                  type="time"
                  value={targetTime}
                  onChange={(e) => setTargetTime(e.target.value)}
                  className="w-full bg-gray-900 border border-gray-700 p-2 text-cyan-400 focus:border-cyan-400 focus:outline-none"
                />
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={startCountdown}
                disabled={!targetDate}
                className="flex-1 border border-cyan-400 px-4 py-2 text-cyan-400 hover:bg-cyan-400 hover:text-black transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {t('miniApp_countdown_start')}
              </button>
              {eventName && targetDate && (
                <button
                  onClick={saveCountdown}
                  className="border border-gray-700 px-4 py-2 text-gray-400 hover:border-cyan-400 hover:text-cyan-400 transition-colors"
                >
                  {t('miniApp_countdown_save')}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Quick Countdowns */}
      {!isActive && (
        <div className="border border-gray-700 p-4 mb-6">
          <label className="text-gray-500 text-xs block mb-3">{t('miniApp_countdown_quickCountdowns')}</label>
          <div className="flex flex-wrap gap-2">
            {[
              { days: 1, label: t('miniApp_countdown_1day') },
              { days: 7, label: t('miniApp_countdown_1week') },
              { days: 14, label: t('miniApp_countdown_2weeks') },
              { days: 30, label: t('miniApp_countdown_1month') },
              { days: 90, label: t('miniApp_countdown_3months') },
              { days: 365, label: t('miniApp_countdown_1year') },
            ].map((preset) => (
              <button
                key={preset.days}
                onClick={() => setQuickCountdown(preset.days)}
                className="border border-gray-700 px-3 py-1 text-sm text-gray-400 hover:border-cyan-400 hover:text-cyan-400 transition-colors"
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Saved Countdowns */}
      {savedCountdowns.length > 0 && (
        <div className="border border-gray-700 p-4">
          <label className="text-gray-500 text-xs block mb-3">{t('miniApp_countdown_savedCountdowns')}</label>
          <div className="space-y-2">
            {savedCountdowns.map((countdown) => {
              const target = new Date(countdown.targetDate);
              const tl = calculateTimeLeft(target);
              const isPast = tl.total <= 0;

              return (
                <div
                  key={countdown.id}
                  className="flex items-center justify-between border border-gray-800 p-3"
                >
                  <div
                    className="flex-1 cursor-pointer"
                    onClick={() => !isPast && loadCountdown(countdown)}
                  >
                    <p className={`text-sm ${isPast ? 'text-gray-500' : 'text-white'}`}>
                      {countdown.name}
                    </p>
                    <p className="text-xs text-gray-500">
                      {isPast
                        ? t('miniApp_countdown_completed')
                        : `${tl.days}d ${tl.hours}h ${tl.minutes}m ${t('miniApp_countdown_remaining')}`}
                    </p>
                  </div>
                  <button
                    onClick={() => deleteCountdown(countdown.id)}
                    className="text-gray-500 hover:text-red-400 text-sm px-2"
                  >
                    ✕
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Tips */}
      <div className="mt-6 text-gray-500 text-xs space-y-1">
        <p>{t('miniApp_countdown_tip1')}</p>
        <p>{t('miniApp_countdown_tip2')}</p>
        <p>{t('miniApp_countdown_tip3')}</p>
      </div>
    </div>
  );
}
