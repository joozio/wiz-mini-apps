'use client';

import { useState, useEffect, useCallback } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';

interface TimezoneInfo {
  id: string;
  name: string;
  offset: string;
  abbr: string;
}

const POPULAR_TIMEZONES: TimezoneInfo[] = [
  { id: 'UTC', name: 'UTC (Coordinated Universal Time)', offset: '+00:00', abbr: 'UTC' },
  { id: 'America/New_York', name: 'New York', offset: '-05:00', abbr: 'EST' },
  { id: 'America/Los_Angeles', name: 'Los Angeles', offset: '-08:00', abbr: 'PST' },
  { id: 'America/Chicago', name: 'Chicago', offset: '-06:00', abbr: 'CST' },
  { id: 'America/Denver', name: 'Denver', offset: '-07:00', abbr: 'MST' },
  { id: 'Europe/London', name: 'London', offset: '+00:00', abbr: 'GMT' },
  { id: 'Europe/Paris', name: 'Paris', offset: '+01:00', abbr: 'CET' },
  { id: 'Europe/Berlin', name: 'Berlin', offset: '+01:00', abbr: 'CET' },
  { id: 'Europe/Warsaw', name: 'Warsaw', offset: '+01:00', abbr: 'CET' },
  { id: 'Europe/Moscow', name: 'Moscow', offset: '+03:00', abbr: 'MSK' },
  { id: 'Asia/Tokyo', name: 'Tokyo', offset: '+09:00', abbr: 'JST' },
  { id: 'Asia/Shanghai', name: 'Shanghai', offset: '+08:00', abbr: 'CST' },
  { id: 'Asia/Hong_Kong', name: 'Hong Kong', offset: '+08:00', abbr: 'HKT' },
  { id: 'Asia/Singapore', name: 'Singapore', offset: '+08:00', abbr: 'SGT' },
  { id: 'Asia/Dubai', name: 'Dubai', offset: '+04:00', abbr: 'GST' },
  { id: 'Asia/Kolkata', name: 'Mumbai / Delhi', offset: '+05:30', abbr: 'IST' },
  { id: 'Australia/Sydney', name: 'Sydney', offset: '+11:00', abbr: 'AEDT' },
  { id: 'Pacific/Auckland', name: 'Auckland', offset: '+13:00', abbr: 'NZDT' },
  { id: 'America/Sao_Paulo', name: 'Sao Paulo', offset: '-03:00', abbr: 'BRT' },
  { id: 'Africa/Johannesburg', name: 'Johannesburg', offset: '+02:00', abbr: 'SAST' },
];

function formatTime(date: Date, timezone: string): string {
  try {
    return date.toLocaleTimeString('en-US', {
      timeZone: timezone,
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: true,
    });
  } catch {
    return '--:--:-- --';
  }
}

function formatDate(date: Date, timezone: string): string {
  try {
    return date.toLocaleDateString('en-US', {
      timeZone: timezone,
      weekday: 'short',
      month: 'short',
      day: 'numeric',
    });
  } catch {
    return '---';
  }
}

function getTimezoneOffset(date: Date, timezone: string): string {
  try {
    const options: Intl.DateTimeFormatOptions = {
      timeZone: timezone,
      timeZoneName: 'shortOffset',
    };
    const parts = new Intl.DateTimeFormat('en-US', options).formatToParts(date);
    const offsetPart = parts.find(p => p.type === 'timeZoneName');
    return offsetPart?.value || '';
  } catch {
    return '';
  }
}

function convertTime(
  hours: number,
  minutes: number,
  fromTimezone: string,
  toTimezone: string,
  referenceDate: Date
): { time: string; date: string; dayDiff: string } {
  try {
    // Create a date in the source timezone
    const dateStr = referenceDate.toISOString().split('T')[0];
    const timeStr = `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:00`;

    // Get the offset for the source timezone
    const sourceDate = new Date(`${dateStr}T${timeStr}`);
    const sourceFormatter = new Intl.DateTimeFormat('en-US', {
      timeZone: fromTimezone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });

    // Calculate the actual UTC time
    const sourceParts = sourceFormatter.formatToParts(sourceDate);
    const getPartValue = (type: string) => {
      const part = sourceParts.find(p => p.type === type);
      return part ? parseInt(part.value, 10) : 0;
    };

    // Create the date in the source timezone, then convert to target
    const utcDate = new Date(Date.UTC(
      referenceDate.getFullYear(),
      referenceDate.getMonth(),
      referenceDate.getDate(),
      hours,
      minutes,
      0
    ));

    // Adjust for source timezone offset
    const sourceOffset = getTimezoneOffsetMinutes(utcDate, fromTimezone);
    const targetDate = new Date(utcDate.getTime() + sourceOffset * 60 * 1000);

    const time = formatTime(targetDate, toTimezone);
    const date = formatDate(targetDate, toTimezone);

    // Calculate day difference
    const sourceDay = referenceDate.getDate();
    const targetDay = new Date(targetDate.toLocaleString('en-US', { timeZone: toTimezone })).getDate();

    let dayDiff = '';
    if (targetDay > sourceDay) {
      dayDiff = '+1 day';
    } else if (targetDay < sourceDay) {
      dayDiff = '-1 day';
    }

    return { time, date, dayDiff };
  } catch {
    return { time: '--:--:-- --', date: '---', dayDiff: '' };
  }
}

function getTimezoneOffsetMinutes(date: Date, timezone: string): number {
  const utcDate = new Date(date.toLocaleString('en-US', { timeZone: 'UTC' }));
  const tzDate = new Date(date.toLocaleString('en-US', { timeZone: timezone }));
  return (utcDate.getTime() - tzDate.getTime()) / (60 * 1000);
}

export default function TimezoneConverter() {
  const { t } = useLanguage();
  const [currentTime, setCurrentTime] = useState(new Date());
  const [fromTimezone, setFromTimezone] = useState('America/New_York');
  const [toTimezone, setToTimezone] = useState('Europe/London');
  const [inputHours, setInputHours] = useState(12);
  const [inputMinutes, setInputMinutes] = useState(0);
  const [selectedTimezones, setSelectedTimezones] = useState<string[]>([
    'UTC',
    'America/New_York',
    'Europe/London',
    'Asia/Tokyo',
  ]);

  // Update current time every second
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const handleAddTimezone = useCallback((tzId: string) => {
    if (!selectedTimezones.includes(tzId)) {
      setSelectedTimezones([...selectedTimezones, tzId]);
    }
  }, [selectedTimezones]);

  const handleRemoveTimezone = useCallback((tzId: string) => {
    setSelectedTimezones(selectedTimezones.filter(tz => tz !== tzId));
  }, [selectedTimezones]);

  const swapTimezones = useCallback(() => {
    setFromTimezone(toTimezone);
    setToTimezone(fromTimezone);
  }, [fromTimezone, toTimezone]);

  const convertedResult = convertTime(inputHours, inputMinutes, fromTimezone, toTimezone, currentTime);

  return (
    <div>
      <div className="text-center mb-8">
        <div className="text-4xl mb-4">🌍</div>
        <h1 className="text-2xl text-white mb-2">{t('miniApp_timezoneConverter_name')}</h1>
        <p className="text-gray-400">
          {t('miniApp_timezoneConverter_desc')}
        </p>
      </div>

      {/* World Clock */}
      <div className="border border-gray-700 p-4 mb-6">
        <div className="flex justify-between items-center mb-4">
          <label className="text-gray-500 text-xs">{t('miniApp_timezoneConverter_worldClock')}</label>
          <select
            onChange={(e) => {
              if (e.target.value) {
                handleAddTimezone(e.target.value);
                e.target.value = '';
              }
            }}
            className="bg-gray-900 border border-gray-700 px-3 py-1 text-white text-sm focus:border-cyan-400 focus:outline-none"
            defaultValue=""
          >
            <option value="" disabled>+ {t('miniApp_timezoneConverter_addTimezone')}</option>
            {POPULAR_TIMEZONES.filter(tz => !selectedTimezones.includes(tz.id)).map(tz => (
              <option key={tz.id} value={tz.id}>{tz.name}</option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {selectedTimezones.map(tzId => {
            const tz = POPULAR_TIMEZONES.find(t => t.id === tzId);
            const offset = getTimezoneOffset(currentTime, tzId);
            return (
              <div
                key={tzId}
                className="bg-gray-900 border border-gray-800 p-4 flex justify-between items-center group"
              >
                <div>
                  <div className="text-gray-400 text-sm">{tz?.name || tzId}</div>
                  <div className="text-white text-2xl font-mono">
                    {formatTime(currentTime, tzId)}
                  </div>
                  <div className="text-gray-500 text-xs">
                    {formatDate(currentTime, tzId)} · {offset}
                  </div>
                </div>
                <button
                  onClick={() => handleRemoveTimezone(tzId)}
                  className="text-gray-700 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100"
                  title={t('miniApp_timezoneConverter_remove')}
                >
                  ×
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Time Converter */}
      <div className="border border-gray-700 p-4 mb-6">
        <label className="text-gray-500 text-xs block mb-4">{t('miniApp_timezoneConverter_convertTime')}</label>

        <div className="grid grid-cols-1 md:grid-cols-[1fr,auto,1fr] gap-4 items-end">
          {/* From */}
          <div>
            <label className="text-gray-500 text-xs block mb-2">{t('miniApp_timezoneConverter_from')}</label>
            <select
              value={fromTimezone}
              onChange={(e) => setFromTimezone(e.target.value)}
              className="w-full bg-gray-900 border border-gray-700 p-2 text-white mb-3 focus:border-cyan-400 focus:outline-none"
            >
              {POPULAR_TIMEZONES.map(tz => (
                <option key={tz.id} value={tz.id}>{tz.name}</option>
              ))}
            </select>
            <div className="flex gap-2">
              <select
                value={inputHours}
                onChange={(e) => setInputHours(parseInt(e.target.value))}
                className="flex-1 bg-gray-900 border border-gray-700 p-3 text-white text-center font-mono text-lg focus:border-cyan-400 focus:outline-none"
              >
                {Array.from({ length: 24 }, (_, i) => (
                  <option key={i} value={i}>
                    {i.toString().padStart(2, '0')}
                  </option>
                ))}
              </select>
              <span className="text-white text-2xl self-center">:</span>
              <select
                value={inputMinutes}
                onChange={(e) => setInputMinutes(parseInt(e.target.value))}
                className="flex-1 bg-gray-900 border border-gray-700 p-3 text-white text-center font-mono text-lg focus:border-cyan-400 focus:outline-none"
              >
                {Array.from({ length: 60 }, (_, i) => (
                  <option key={i} value={i}>
                    {i.toString().padStart(2, '0')}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Swap Button */}
          <button
            onClick={swapTimezones}
            className="hidden md:block text-gray-500 hover:text-cyan-400 transition-colors p-2 self-center mb-3"
            title={t('miniApp_timezoneConverter_swapTimezones')}
          >
            ⇄
          </button>

          {/* To */}
          <div>
            <label className="text-gray-500 text-xs block mb-2">{t('miniApp_timezoneConverter_to')}</label>
            <select
              value={toTimezone}
              onChange={(e) => setToTimezone(e.target.value)}
              className="w-full bg-gray-900 border border-gray-700 p-2 text-white mb-3 focus:border-cyan-400 focus:outline-none"
            >
              {POPULAR_TIMEZONES.map(tz => (
                <option key={tz.id} value={tz.id}>{tz.name}</option>
              ))}
            </select>
            <div className="bg-gray-800 border border-gray-700 p-3 text-center">
              <div className="text-cyan-400 text-2xl font-mono">
                {convertedResult.time}
              </div>
              {convertedResult.dayDiff && (
                <div className="text-yellow-500 text-sm mt-1">
                  {convertedResult.dayDiff}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Mobile swap button */}
        <button
          onClick={swapTimezones}
          className="md:hidden w-full mt-4 text-gray-500 hover:text-cyan-400 transition-colors p-2 border border-gray-700"
        >
          ⇄ {t('miniApp_timezoneConverter_swapTimezones')}
        </button>
      </div>

      {/* Quick Reference */}
      <div className="border border-gray-700 p-4 mb-6">
        <label className="text-gray-500 text-xs block mb-3">{t('miniApp_timezoneConverter_quickReference')}</label>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-sm">
          {POPULAR_TIMEZONES.slice(0, 8).map(tz => (
            <div key={tz.id} className="text-gray-500">
              <span className="text-gray-400">{tz.abbr}:</span>{' '}
              <span className="text-white font-mono">
                {formatTime(currentTime, tz.id).slice(0, 5)}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Info */}
      <div className="text-gray-500 text-xs space-y-1">
        <p>{t('miniApp_timezoneConverter_browserNote')}</p>
        <p>{t('miniApp_timezoneConverter_dstNote')}</p>
      </div>
    </div>
  );
}
