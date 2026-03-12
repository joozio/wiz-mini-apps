'use client';

import { useState, useCallback, useEffect } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';

type Mode = 'toReadable' | 'toTimestamp';

interface ParsedDate {
  utc: string;
  local: string;
  relative: string;
  iso: string;
}

function formatRelative(date: Date): string {
  const now = Date.now();
  const diff = now - date.getTime();
  const absDiff = Math.abs(diff);
  const isFuture = diff < 0;

  const seconds = Math.floor(absDiff / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);
  const months = Math.floor(days / 30);
  const years = Math.floor(days / 365);

  let unit: string;
  let value: number;

  if (years > 0) {
    unit = years === 1 ? 'year' : 'years';
    value = years;
  } else if (months > 0) {
    unit = months === 1 ? 'month' : 'months';
    value = months;
  } else if (days > 0) {
    unit = days === 1 ? 'day' : 'days';
    value = days;
  } else if (hours > 0) {
    unit = hours === 1 ? 'hour' : 'hours';
    value = hours;
  } else if (minutes > 0) {
    unit = minutes === 1 ? 'minute' : 'minutes';
    value = minutes;
  } else {
    unit = seconds === 1 ? 'second' : 'seconds';
    value = seconds;
  }

  return isFuture ? `in ${value} ${unit}` : `${value} ${unit} ago`;
}

export default function UnixTimestamp() {
  const [mode, setMode] = useState<Mode>('toReadable');
  const [timestampInput, setTimestampInput] = useState('');
  const [dateInput, setDateInput] = useState('');
  const [timeInput, setTimeInput] = useState('');
  const [parsedDate, setParsedDate] = useState<ParsedDate | null>(null);
  const [generatedTimestamp, setGeneratedTimestamp] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [currentTime, setCurrentTime] = useState(Date.now());
  const [copied, setCopied] = useState(false);
  const { t } = useLanguage();

  // Update current time every second
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(Date.now());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const handleTimestampConvert = useCallback(() => {
    setError(null);
    setParsedDate(null);

    if (!timestampInput.trim()) return;

    let ts = parseInt(timestampInput.trim(), 10);
    if (isNaN(ts)) {
      setError(t('miniApp_unixTimestamp_invalidTimestamp'));
      return;
    }

    // Handle milliseconds vs seconds
    // If timestamp is less than a reasonable seconds value (year 3000), assume seconds
    // If it's larger, assume milliseconds
    if (ts < 32503680000) {
      ts = ts * 1000; // Convert seconds to milliseconds
    }

    const date = new Date(ts);
    if (isNaN(date.getTime())) {
      setError(t('miniApp_unixTimestamp_invalidTimestamp'));
      return;
    }

    setParsedDate({
      utc: date.toUTCString(),
      local: date.toLocaleString(),
      relative: formatRelative(date),
      iso: date.toISOString(),
    });
  }, [timestampInput, t]);

  const handleDateConvert = useCallback(() => {
    setError(null);
    setGeneratedTimestamp(null);

    if (!dateInput || !timeInput) {
      setError(t('miniApp_unixTimestamp_enterBothDateTime'));
      return;
    }

    const dateString = `${dateInput}T${timeInput}`;
    const date = new Date(dateString);

    if (isNaN(date.getTime())) {
      setError(t('miniApp_unixTimestamp_invalidDateTime'));
      return;
    }

    setGeneratedTimestamp(Math.floor(date.getTime() / 1000));
  }, [dateInput, timeInput, t]);

  const handleUseNow = useCallback(() => {
    const now = new Date();
    setTimestampInput(Math.floor(now.getTime() / 1000).toString());
    setDateInput(now.toISOString().split('T')[0]);
    setTimeInput(now.toTimeString().slice(0, 5));
  }, []);

  const handleCopy = useCallback(async (value: string | number) => {
    await navigator.clipboard.writeText(value.toString());
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }, []);

  const handleModeChange = useCallback((newMode: Mode) => {
    setMode(newMode);
    setError(null);
    setParsedDate(null);
    setGeneratedTimestamp(null);
  }, []);

  const currentTimestampSeconds = Math.floor(currentTime / 1000);

  return (
    <div>
      <div className="text-center mb-8">
        <div className="text-4xl mb-4">⏱️</div>
        <h1 className="text-2xl text-white mb-2">{t('miniApp_unixTimestamp_name')}</h1>
        <p className="text-gray-400">
          {t('miniApp_unixTimestamp_desc')}
        </p>
      </div>

      {/* Current Time Display */}
      <div className="bg-gray-900 border border-gray-700 p-4 mb-6 text-center">
        <p className="text-gray-500 text-xs mb-1">{t('miniApp_unixTimestamp_currentTimestamp')}</p>
        <p
          className="text-2xl font-mono text-cyan-400 cursor-pointer hover:text-white transition-colors"
          onClick={() => handleCopy(currentTimestampSeconds)}
          title={t('miniApp_unixTimestamp_clickToCopy')}
        >
          {currentTimestampSeconds}
        </p>
        <p className="text-gray-500 text-xs mt-1">{new Date(currentTime).toLocaleString()}</p>
      </div>

      {/* Mode Toggle */}
      <div className="flex border border-gray-700 mb-6">
        <button
          onClick={() => handleModeChange('toReadable')}
          className={`flex-1 py-3 text-center transition-colors ${
            mode === 'toReadable'
              ? 'bg-cyan-400 text-black font-medium'
              : 'text-gray-400 hover:text-white'
          }`}
        >
          {t('miniApp_unixTimestamp_timestampToDate')}
        </button>
        <button
          onClick={() => handleModeChange('toTimestamp')}
          className={`flex-1 py-3 text-center transition-colors ${
            mode === 'toTimestamp'
              ? 'bg-cyan-400 text-black font-medium'
              : 'text-gray-400 hover:text-white'
          }`}
        >
          {t('miniApp_unixTimestamp_dateToTimestamp')}
        </button>
      </div>

      {mode === 'toReadable' ? (
        <>
          {/* Timestamp Input */}
          <div className="mb-4">
            <div className="flex justify-between items-center mb-2">
              <label className="text-gray-500 text-xs">{t('miniApp_unixTimestamp_unixTimestampLabel')}</label>
              <button
                onClick={handleUseNow}
                className="text-cyan-400 hover:text-white text-xs transition-colors"
              >
                {t('miniApp_unixTimestamp_useNow')}
              </button>
            </div>
            <input
              type="text"
              value={timestampInput}
              onChange={(e) => setTimestampInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleTimestampConvert()}
              placeholder={t('miniApp_unixTimestamp_placeholderTimestamp')}
              className="w-full bg-gray-900 border border-gray-700 px-4 py-3 text-white font-mono text-sm focus:border-cyan-400 focus:outline-none"
            />
            <p className="text-gray-500 text-xs mt-1">{t('miniApp_unixTimestamp_enterTimestamp')}</p>
          </div>

          <button
            onClick={handleTimestampConvert}
            className="w-full bg-cyan-400 text-black px-4 py-3 hover:bg-cyan-300 transition-colors font-medium mb-4"
          >
            {t('miniApp_unixTimestamp_convert')}
          </button>

          {error && (
            <div className="border border-red-500/50 bg-red-500/10 px-4 py-3 mb-4">
              <p className="text-red-400 text-sm">{error}</p>
            </div>
          )}

          {parsedDate && (
            <div className="space-y-3">
              <div className="bg-gray-900 border border-gray-700 px-4 py-3">
                <div className="flex justify-between">
                  <span className="text-gray-500 text-xs">{t('miniApp_unixTimestamp_localTime')}</span>
                  <button
                    onClick={() => handleCopy(parsedDate.local)}
                    className="text-cyan-400 hover:text-white text-xs"
                  >
                    {copied ? t('miniApp_common_copied') : t('miniApp_common_copy')}
                  </button>
                </div>
                <p className="text-white font-mono">{parsedDate.local}</p>
              </div>
              <div className="bg-gray-900 border border-gray-700 px-4 py-3">
                <span className="text-gray-500 text-xs block">{t('miniApp_unixTimestamp_utcTime')}</span>
                <p className="text-white font-mono">{parsedDate.utc}</p>
              </div>
              <div className="bg-gray-900 border border-gray-700 px-4 py-3">
                <span className="text-gray-500 text-xs block">ISO 8601</span>
                <p className="text-white font-mono text-sm">{parsedDate.iso}</p>
              </div>
              <div className="bg-gray-900 border border-gray-700 px-4 py-3">
                <span className="text-gray-500 text-xs block">{t('miniApp_unixTimestamp_relative')}</span>
                <p className="text-yellow-400 font-mono">{parsedDate.relative}</p>
              </div>
            </div>
          )}
        </>
      ) : (
        <>
          {/* Date/Time Input */}
          <div className="mb-4">
            <div className="flex justify-between items-center mb-2">
              <label className="text-gray-500 text-xs">{t('miniApp_unixTimestamp_dateAndTime')}</label>
              <button
                onClick={handleUseNow}
                className="text-cyan-400 hover:text-white text-xs transition-colors"
              >
                {t('miniApp_unixTimestamp_useNow')}
              </button>
            </div>
            <div className="flex gap-2">
              <input
                type="date"
                value={dateInput}
                onChange={(e) => setDateInput(e.target.value)}
                className="flex-1 bg-gray-900 border border-gray-700 px-4 py-3 text-white font-mono text-sm focus:border-cyan-400 focus:outline-none"
              />
              <input
                type="time"
                value={timeInput}
                onChange={(e) => setTimeInput(e.target.value)}
                className="w-32 bg-gray-900 border border-gray-700 px-4 py-3 text-white font-mono text-sm focus:border-cyan-400 focus:outline-none"
              />
            </div>
            <p className="text-gray-500 text-xs mt-1">{t('miniApp_unixTimestamp_localTimezone')}</p>
          </div>

          <button
            onClick={handleDateConvert}
            className="w-full bg-cyan-400 text-black px-4 py-3 hover:bg-cyan-300 transition-colors font-medium mb-4"
          >
            {t('miniApp_unixTimestamp_convert')}
          </button>

          {error && (
            <div className="border border-red-500/50 bg-red-500/10 px-4 py-3 mb-4">
              <p className="text-red-400 text-sm">{error}</p>
            </div>
          )}

          {generatedTimestamp !== null && (
            <div className="space-y-3">
              <div className="bg-gray-900 border border-gray-700 px-4 py-3">
                <div className="flex justify-between">
                  <span className="text-gray-500 text-xs">{t('miniApp_unixTimestamp_seconds')}</span>
                  <button
                    onClick={() => handleCopy(generatedTimestamp)}
                    className="text-cyan-400 hover:text-white text-xs"
                  >
                    {copied ? t('miniApp_common_copied') : t('miniApp_common_copy')}
                  </button>
                </div>
                <p className="text-cyan-400 font-mono text-xl">{generatedTimestamp}</p>
              </div>
              <div className="bg-gray-900 border border-gray-700 px-4 py-3">
                <div className="flex justify-between">
                  <span className="text-gray-500 text-xs">{t('miniApp_unixTimestamp_milliseconds')}</span>
                  <button
                    onClick={() => handleCopy(generatedTimestamp * 1000)}
                    className="text-cyan-400 hover:text-white text-xs"
                  >
                    {t('miniApp_common_copy')}
                  </button>
                </div>
                <p className="text-white font-mono">{generatedTimestamp * 1000}</p>
              </div>
            </div>
          )}
        </>
      )}

      {/* Info */}
      <div className="mt-6 text-gray-500 text-xs space-y-1">
        <p>{t('miniApp_unixTimestamp_notes')}:</p>
        <ul className="list-disc list-inside ml-2">
          <li>{t('miniApp_unixTimestamp_noteDefinition')}</li>
          <li>{t('miniApp_unixTimestamp_noteJavascript')}</li>
          <li>{t('miniApp_unixTimestamp_noteSupports')}</li>
          <li>{t('miniApp_unixTimestamp_notePrivacy')}</li>
        </ul>
      </div>
    </div>
  );
}
