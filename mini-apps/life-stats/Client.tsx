'use client';

import { useState, useEffect, useRef } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';

// ============ STATIC DATA ============

const DAYS_OF_WEEK = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

const ZODIAC_SIGNS = [
  { sign: 'Capricorn', emoji: '♑', startMonth: 12, startDay: 22, endMonth: 1, endDay: 19 },
  { sign: 'Aquarius', emoji: '♒', startMonth: 1, startDay: 20, endMonth: 2, endDay: 18 },
  { sign: 'Pisces', emoji: '♓', startMonth: 2, startDay: 19, endMonth: 3, endDay: 20 },
  { sign: 'Aries', emoji: '♈', startMonth: 3, startDay: 21, endMonth: 4, endDay: 19 },
  { sign: 'Taurus', emoji: '♉', startMonth: 4, startDay: 20, endMonth: 5, endDay: 20 },
  { sign: 'Gemini', emoji: '♊', startMonth: 5, startDay: 21, endMonth: 6, endDay: 20 },
  { sign: 'Cancer', emoji: '♋', startMonth: 6, startDay: 21, endMonth: 7, endDay: 22 },
  { sign: 'Leo', emoji: '♌', startMonth: 7, startDay: 23, endMonth: 8, endDay: 22 },
  { sign: 'Virgo', emoji: '♍', startMonth: 8, startDay: 23, endMonth: 9, endDay: 22 },
  { sign: 'Libra', emoji: '♎', startMonth: 9, startDay: 23, endMonth: 10, endDay: 22 },
  { sign: 'Scorpio', emoji: '♏', startMonth: 10, startDay: 23, endMonth: 11, endDay: 21 },
  { sign: 'Sagittarius', emoji: '♐', startMonth: 11, startDay: 22, endMonth: 12, endDay: 21 },
];

const CHINESE_ZODIAC = [
  { animal: 'Rat', emoji: '🐀' },
  { animal: 'Ox', emoji: '🐂' },
  { animal: 'Tiger', emoji: '🐅' },
  { animal: 'Rabbit', emoji: '🐇' },
  { animal: 'Dragon', emoji: '🐉' },
  { animal: 'Snake', emoji: '🐍' },
  { animal: 'Horse', emoji: '🐴' },
  { animal: 'Goat', emoji: '🐐' },
  { animal: 'Monkey', emoji: '🐒' },
  { animal: 'Rooster', emoji: '🐓' },
  { animal: 'Dog', emoji: '🐕' },
  { animal: 'Pig', emoji: '🐷' },
];

const GENERATIONS = [
  { name: 'Gen Alpha', start: 2013, end: 2025, emoji: '👶' },
  { name: 'Gen Z', start: 1997, end: 2012, emoji: '📱' },
  { name: 'Millennial', start: 1981, end: 1996, emoji: '💻' },
  { name: 'Gen X', start: 1965, end: 1980, emoji: '📼' },
  { name: 'Baby Boomer', start: 1946, end: 1964, emoji: '📺' },
  { name: 'Silent Generation', start: 1928, end: 1945, emoji: '📻' },
  { name: 'Greatest Generation', start: 1901, end: 1927, emoji: '📰' },
];

const HISTORICAL_EVENTS = [
  { year: 2025, event: 'AI agents become mainstream', emoji: '🤖' },
  { year: 2024, event: 'ChatGPT reaches 200M weekly users', emoji: '💬' },
  { year: 2022, event: 'James Webb Telescope first images', emoji: '🔭' },
  { year: 2020, event: 'COVID-19 pandemic begins', emoji: '😷' },
  { year: 2016, event: 'AlphaGo defeats world champion', emoji: '🎮' },
  { year: 2012, event: 'Curiosity rover lands on Mars', emoji: '🚀' },
  { year: 2011, event: 'Bin Laden killed', emoji: '🎯' },
  { year: 2008, event: 'Bitcoin whitepaper published', emoji: '₿' },
  { year: 2008, event: 'Global financial crisis', emoji: '📉' },
  { year: 2007, event: 'First iPhone released', emoji: '📱' },
  { year: 2006, event: 'Twitter launched', emoji: '🐦' },
  { year: 2005, event: 'YouTube launched', emoji: '▶️' },
  { year: 2004, event: 'Facebook launched', emoji: '👍' },
  { year: 2001, event: '9/11 attacks', emoji: '🏢' },
  { year: 2001, event: 'Wikipedia launched', emoji: '📚' },
  { year: 1998, event: 'Google founded', emoji: '🔍' },
  { year: 1997, event: 'Harry Potter first book', emoji: '⚡' },
  { year: 1996, event: 'Dolly the sheep cloned', emoji: '🐑' },
  { year: 1991, event: 'World Wide Web goes public', emoji: '🌐' },
  { year: 1990, event: 'Hubble Telescope launched', emoji: '🔭' },
  { year: 1989, event: 'Berlin Wall falls', emoji: '🧱' },
  { year: 1986, event: 'Chernobyl disaster', emoji: '☢️' },
  { year: 1981, event: 'IBM PC released', emoji: '🖥️' },
  { year: 1977, event: 'Star Wars released', emoji: '⭐' },
  { year: 1976, event: 'Apple Computer founded', emoji: '🍎' },
  { year: 1969, event: 'Moon landing', emoji: '🌙' },
  { year: 1963, event: 'JFK assassination', emoji: '🇺🇸' },
  { year: 1961, event: 'First human in space', emoji: '👨‍🚀' },
  { year: 1955, event: 'Disneyland opens', emoji: '🏰' },
  { year: 1953, event: 'DNA structure discovered', emoji: '🧬' },
  { year: 1945, event: 'World War II ends', emoji: '✌️' },
  { year: 1939, event: 'World War II begins', emoji: '⚔️' },
  { year: 1929, event: 'Stock market crash', emoji: '📊' },
  { year: 1912, event: 'Titanic sinks', emoji: '🚢' },
  { year: 1903, event: 'First powered flight', emoji: '✈️' },
];

// ============ HELPER FUNCTIONS ============

function getWesternZodiac(month: number, day: number) {
  for (const z of ZODIAC_SIGNS) {
    if (z.startMonth === 12 && z.endMonth === 1) {
      // Capricorn spans year boundary
      if ((month === 12 && day >= z.startDay) || (month === 1 && day <= z.endDay)) {
        return z;
      }
    } else if (
      (month === z.startMonth && day >= z.startDay) ||
      (month === z.endMonth && day <= z.endDay) ||
      (month > z.startMonth && month < z.endMonth)
    ) {
      return z;
    }
  }
  return ZODIAC_SIGNS[0]; // fallback
}

function getChineseZodiac(year: number) {
  // Chinese zodiac cycles every 12 years, 1900 was Year of the Rat
  const index = (year - 1900) % 12;
  return CHINESE_ZODIAC[index >= 0 ? index : index + 12];
}

function getGeneration(year: number) {
  for (const gen of GENERATIONS) {
    if (year >= gen.start && year <= gen.end) {
      return gen;
    }
  }
  return null;
}

function getDaysUntilBirthday(birthDate: Date, now: Date): number {
  const nextBirthday = new Date(now.getFullYear(), birthDate.getMonth(), birthDate.getDate());
  if (nextBirthday <= now) {
    nextBirthday.setFullYear(now.getFullYear() + 1);
  }
  return Math.ceil((nextBirthday.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
}

function getDaysUntilAge(birthDate: Date, targetAge: number, now: Date): number | null {
  const targetDate = new Date(birthDate);
  targetDate.setFullYear(birthDate.getFullYear() + targetAge);
  if (targetDate <= now) return null;
  return Math.ceil((targetDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
}

function getEventsInLifetime(birthYear: number) {
  return HISTORICAL_EVENTS.filter(e => e.year >= birthYear).reverse();
}

// ============ STATS INTERFACE ============

interface Stats {
  // Time
  ageYears: number;
  ageMonths: number;
  ageDays: number;
  totalDays: number;
  totalHours: number;
  totalMinutes: number;
  totalSeconds: number;
  weekends: number;
  seasons: number;

  // Body
  heartbeats: number;
  breaths: number;
  blinks: number;
  hoursSlept: number;
  mealsEaten: number;
  bloodPumped: number;

  // World
  distanceAroundSun: number;
  fullMoons: number;
  sunrises: number;
  leapYears: number;

  // Fun
  hairGrowth: number;
  nailGrowth: number;
  skinCellsShed: number;

  // New
  dayOfWeek: string;
  westernZodiac: { sign: string; emoji: string };
  chineseZodiac: { animal: string; emoji: string };
  generation: { name: string; emoji: string } | null;
  lifePercentage: number;
  daysUntilBirthday: number;
  dogYears: number;
  mayflyLifetimes: number;
  catLives: number;
  olympicsWitnessed: number;
  worldCupsWitnessed: number;
  eventsInLifetime: typeof HISTORICAL_EVENTS;
}

function calculateStats(birthDate: Date, now: Date): Stats {
  const ageMs = now.getTime() - birthDate.getTime();
  const ageSeconds = Math.floor(ageMs / 1000);
  const ageMinutes = Math.floor(ageSeconds / 60);
  const ageHours = Math.floor(ageMinutes / 60);
  const ageDays = Math.floor(ageHours / 24);
  const ageYearsDecimal = ageDays / 365.25;

  // Calculate years, months, days properly
  let years = now.getFullYear() - birthDate.getFullYear();
  let months = now.getMonth() - birthDate.getMonth();
  let days = now.getDate() - birthDate.getDate();

  if (days < 0) {
    months--;
    const prevMonth = new Date(now.getFullYear(), now.getMonth(), 0);
    days += prevMonth.getDate();
  }
  if (months < 0) {
    years--;
    months += 12;
  }

  const birthYear = birthDate.getFullYear();

  return {
    ageYears: years,
    ageMonths: months,
    ageDays: days,
    totalDays: ageDays,
    totalHours: ageHours,
    totalMinutes: ageMinutes,
    totalSeconds: ageSeconds,
    weekends: Math.floor(ageDays / 7) * 2,
    seasons: Math.floor(ageYearsDecimal * 4),

    heartbeats: Math.floor(ageMinutes * 80),
    breaths: Math.floor(ageMinutes * 16),
    blinks: Math.floor(ageMinutes * 17),
    hoursSlept: Math.floor(ageDays * 8),
    mealsEaten: Math.floor(ageDays * 3),
    bloodPumped: Math.floor(ageDays * 7500),

    distanceAroundSun: Math.floor(ageYearsDecimal * 940000000),
    fullMoons: Math.floor(ageYearsDecimal * 12.37),
    sunrises: ageDays,
    leapYears: Math.floor(ageYearsDecimal / 4),

    hairGrowth: Math.floor(ageYearsDecimal * 15),
    nailGrowth: Math.floor(ageYearsDecimal * 12 * 3.5),
    skinCellsShed: Math.floor(ageMinutes * 35000),

    // New stats
    dayOfWeek: DAYS_OF_WEEK[birthDate.getDay()],
    westernZodiac: getWesternZodiac(birthDate.getMonth() + 1, birthDate.getDate()),
    chineseZodiac: getChineseZodiac(birthYear),
    generation: getGeneration(birthYear),
    lifePercentage: Math.min((ageYearsDecimal / 80) * 100, 100),
    daysUntilBirthday: getDaysUntilBirthday(birthDate, now),
    dogYears: Math.floor(ageYearsDecimal * 7),
    mayflyLifetimes: ageDays, // mayfly lives ~24 hours
    catLives: parseFloat((ageYearsDecimal / 15).toFixed(1)), // average cat lifespan ~15 years
    olympicsWitnessed: Math.floor((now.getFullYear() - birthYear) / 4) + (birthYear <= now.getFullYear() ? 1 : 0),
    worldCupsWitnessed: Math.floor((now.getFullYear() - birthYear) / 4) + (birthYear <= now.getFullYear() ? 1 : 0),
    eventsInLifetime: getEventsInLifetime(birthYear),
  };
}

// ============ FORMATTING ============

function formatNumber(n: number, abbreviate = true): string {
  if (abbreviate) {
    if (n >= 1e12) return (n / 1e12).toFixed(1) + 'T';
    if (n >= 1e9) return (n / 1e9).toFixed(1) + 'B';
    if (n >= 1e6) return (n / 1e6).toFixed(1) + 'M';
  }
  return n.toLocaleString();
}

// ============ COMPONENTS ============

function AnimatedNumber({ value, duration = 1500 }: { value: number; duration?: number }) {
  const [displayValue, setDisplayValue] = useState(0);
  const startTime = useRef<number | null>(null);
  const startValue = useRef(0);

  useEffect(() => {
    startValue.current = displayValue;
    startTime.current = null;

    const animate = (timestamp: number) => {
      if (!startTime.current) startTime.current = timestamp;
      const progress = Math.min((timestamp - startTime.current) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.floor(startValue.current + (value - startValue.current) * eased);
      setDisplayValue(current);
      if (progress < 1) requestAnimationFrame(animate);
    };

    requestAnimationFrame(animate);
  }, [value, duration]);

  return <span>{formatNumber(displayValue)}</span>;
}

function LiveCounter({
  birthDate,
  perMinute,
  label,
  emoji
}: {
  birthDate: Date;
  perMinute: number;
  label: string;
  emoji: string;
}) {
  const [value, setValue] = useState(0);
  const [flash, setFlash] = useState(false);
  const lastValue = useRef(0);

  useEffect(() => {
    const perMs = perMinute / 60000;

    const update = () => {
      const now = Date.now();
      const ageMs = now - birthDate.getTime();
      const newValue = Math.floor(ageMs * perMs);

      if (newValue !== lastValue.current) {
        setFlash(true);
        setTimeout(() => setFlash(false), 100);
        lastValue.current = newValue;
      }

      setValue(newValue);
    };

    update();
    const interval = setInterval(update, 50);
    return () => clearInterval(interval);
  }, [birthDate, perMinute]);

  return (
    <div className="border border-gray-700 p-4 hover:border-cyan-400/50 transition-colors">
      <div className="flex items-start gap-3">
        <span className={`text-2xl transition-transform ${flash ? 'scale-125' : 'scale-100'}`}>
          {emoji}
        </span>
        <div className="flex-1 min-w-0">
          <div className="text-gray-500 text-xs uppercase tracking-wider mb-1">{label}</div>
          <div className={`text-2xl font-mono text-cyan-400 transition-all ${flash ? 'text-white' : ''}`}>
            {formatNumber(value, false)}
          </div>
        </div>
      </div>
    </div>
  );
}

function SecondsCounter({ birthDate }: { birthDate: Date }) {
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    const update = () => {
      const now = Date.now();
      const ageMs = now - birthDate.getTime();
      setSeconds(Math.floor(ageMs / 1000));
    };

    update();
    const interval = setInterval(update, 100);
    return () => clearInterval(interval);
  }, [birthDate]);

  return <span>{formatNumber(seconds, false)}</span>;
}

function StatCard({
  label,
  value,
  unit,
  emoji,
}: {
  label: string;
  value: number;
  unit?: string;
  emoji: string;
}) {
  return (
    <div className="border border-gray-700 p-4 hover:border-cyan-400/50 transition-colors">
      <div className="flex items-start gap-3">
        <span className="text-2xl">{emoji}</span>
        <div className="flex-1 min-w-0">
          <div className="text-gray-500 text-xs uppercase tracking-wider mb-1">{label}</div>
          <div className="text-2xl font-mono text-white">
            <AnimatedNumber value={value} />
            {unit && <span className="text-gray-500 text-sm ml-1">{unit}</span>}
          </div>
        </div>
      </div>
    </div>
  );
}

function InfoCard({ label, value, emoji }: { label: string; value: string; emoji: string }) {
  return (
    <div className="border border-gray-700 p-4 hover:border-cyan-400/50 transition-colors">
      <div className="flex items-start gap-3">
        <span className="text-2xl">{emoji}</span>
        <div className="flex-1 min-w-0">
          <div className="text-gray-500 text-xs uppercase tracking-wider mb-1">{label}</div>
          <div className="text-lg text-white">{value}</div>
        </div>
      </div>
    </div>
  );
}

// ============ MAIN COMPONENT ============

export default function LifeStats() {
  const { t } = useLanguage();
  const [birthDate, setBirthDate] = useState<Date | null>(null);
  const [stats, setStats] = useState<Stats | null>(null);
  const [inputValue, setInputValue] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue) return;

    const date = new Date(inputValue);
    if (isNaN(date.getTime())) return;
    if (date > new Date()) return;

    setBirthDate(date);
    setStats(calculateStats(date, new Date()));
  };

  const handleReset = () => {
    setBirthDate(null);
    setStats(null);
    setInputValue('');
  };

  const milestonesToShow = birthDate ? [30, 40, 50, 60, 70, 80, 90, 100].filter(age => {
    const days = getDaysUntilAge(birthDate, age, new Date());
    return days !== null && days > 0;
  }).slice(0, 3) : [];

  return (
    <div>
      <div className="text-center mb-8">
        <div className="text-4xl mb-4">📊</div>
        <h1 className="text-2xl text-white mb-2">{t('miniApp_lifeStats_name')}</h1>
        <p className="text-gray-400">
          {t('miniApp_lifeStats_desc')}
        </p>
      </div>

      {!stats || !birthDate ? (
        <form onSubmit={handleSubmit} className="border border-gray-700 p-8">
          <div className="text-center mb-6">
            <div className="text-6xl mb-4">🎂</div>
            <p className="text-gray-400">{t('miniApp_lifeStats_whenBorn')}</p>
          </div>

          <div className="max-w-xs mx-auto">
            <input
              type="date"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              max={new Date().toISOString().split('T')[0]}
              className="w-full px-4 py-3 bg-gray-900 border border-gray-700 text-white text-center text-lg focus:border-cyan-400 focus:outline-none mb-4"
            />

            <button
              type="submit"
              disabled={!inputValue}
              className="w-full py-3 bg-cyan-400 text-black font-medium hover:bg-cyan-300 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {t('miniApp_lifeStats_showMyStats')}
            </button>
          </div>

          <p className="text-gray-500 text-xs text-center mt-6">
            {t('miniApp_lifeStats_privacyNote')}
          </p>
        </form>
      ) : (
        <div className="space-y-6">
          {/* Age Summary */}
          <div className="border border-cyan-400/50 bg-cyan-400/5 p-6 text-center">
            <div className="text-gray-400 text-sm mb-2">{t('miniApp_lifeStats_youAre')}</div>
            <div className="text-4xl md:text-5xl font-mono text-white mb-2">
              {stats.ageYears} {t('miniApp_lifeStats_years')}, {stats.ageMonths} {t('miniApp_lifeStats_months')}, {stats.ageDays} {t('miniApp_lifeStats_days')}
            </div>
            <div className="text-cyan-400 text-lg font-mono">
              <SecondsCounter birthDate={birthDate} /> {t('miniApp_lifeStats_secondsAlive')}
            </div>
          </div>

          {/* About You */}
          <div>
            <h2 className="text-gray-500 text-sm uppercase tracking-wider mb-3 flex items-center gap-2">
              <span>🪪</span> {t('miniApp_lifeStats_aboutYou')}
            </h2>
            <div className="grid grid-cols-2 gap-3">
              <InfoCard emoji="📅" label={t('miniApp_lifeStats_bornOn')} value={stats.dayOfWeek} />
              <InfoCard emoji={stats.westernZodiac.emoji} label={t('miniApp_lifeStats_zodiacSign')} value={stats.westernZodiac.sign} />
              <InfoCard emoji={stats.chineseZodiac.emoji} label={t('miniApp_lifeStats_chineseZodiac')} value={`${t('miniApp_lifeStats_yearOfThe')} ${stats.chineseZodiac.animal}`} />
              {stats.generation && (
                <InfoCard emoji={stats.generation.emoji} label={t('miniApp_lifeStats_generation')} value={stats.generation.name} />
              )}
            </div>
          </div>

          {/* Life Progress */}
          <div>
            <h2 className="text-gray-500 text-sm uppercase tracking-wider mb-3 flex items-center gap-2">
              <span>⏳</span> {t('miniApp_lifeStats_lifeProgress')}
            </h2>
            <div className="border border-gray-700 p-4 mb-3">
              <div className="flex justify-between text-sm mb-2">
                <span className="text-gray-400">{t('miniApp_lifeStats_avgLifespan')}</span>
                <span className="text-cyan-400 font-mono">{stats.lifePercentage.toFixed(1)}%</span>
              </div>
              <div className="h-3 bg-gray-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-cyan-400 to-green-400 transition-all duration-1000"
                  style={{ width: `${stats.lifePercentage}%` }}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <InfoCard emoji="🎂" label={t('miniApp_lifeStats_nextBirthday')} value={`${stats.daysUntilBirthday} ${t('miniApp_lifeStats_days')}`} />
              {milestonesToShow.map(age => {
                const days = getDaysUntilAge(birthDate, age, new Date());
                return days ? (
                  <InfoCard key={age} emoji="🎯" label={`${t('miniApp_lifeStats_turning')} ${age}`} value={`${formatNumber(days, false)} ${t('miniApp_lifeStats_days')}`} />
                ) : null;
              })}
            </div>
          </div>

          {/* Fun Comparisons */}
          <div>
            <h2 className="text-gray-500 text-sm uppercase tracking-wider mb-3 flex items-center gap-2">
              <span>🐾</span> {t('miniApp_lifeStats_funComparisons')}
            </h2>
            <div className="grid grid-cols-2 gap-3">
              <InfoCard emoji="🐕" label={t('miniApp_lifeStats_inDogYears')} value={`${stats.dogYears} ${t('miniApp_lifeStats_yearsOld')}`} />
              <InfoCard emoji="🪰" label={t('miniApp_lifeStats_mayflyLifetimes')} value={`${formatNumber(stats.mayflyLifetimes, false)} ${t('miniApp_lifeStats_lifetimes')}`} />
              <InfoCard emoji="🐱" label={t('miniApp_lifeStats_catLivesUsed')} value={`${stats.catLives} ${t('miniApp_lifeStats_of9')}`} />
              <InfoCard emoji="🏅" label={t('miniApp_lifeStats_summerOlympics')} value={`~${stats.olympicsWitnessed} ${t('miniApp_lifeStats_witnessed')}`} />
            </div>
          </div>

          {/* Time Stats */}
          <div>
            <h2 className="text-gray-500 text-sm uppercase tracking-wider mb-3 flex items-center gap-2">
              <span>⏱️</span> {t('miniApp_lifeStats_time')}
            </h2>
            <div className="grid grid-cols-2 gap-3">
              <StatCard emoji="📅" label={t('miniApp_lifeStats_daysAlive')} value={stats.totalDays} />
              <StatCard emoji="⏰" label={t('miniApp_lifeStats_hoursAlive')} value={stats.totalHours} />
              <StatCard emoji="🌅" label={t('miniApp_lifeStats_sunrisesSeen')} value={stats.sunrises} />
              <StatCard emoji="🗓️" label={t('miniApp_lifeStats_weekendsEnjoyed')} value={stats.weekends} />
              <StatCard emoji="🍂" label={t('miniApp_lifeStats_seasonsExperienced')} value={stats.seasons} />
              <StatCard emoji="📆" label={t('miniApp_lifeStats_leapYears')} value={stats.leapYears} />
            </div>
          </div>

          {/* Body Stats */}
          <div>
            <h2 className="text-gray-500 text-sm uppercase tracking-wider mb-3 flex items-center gap-2">
              <span>💪</span> {t('miniApp_lifeStats_yourBody')}
              <span className="text-cyan-400 text-xs ml-auto animate-pulse">{t('miniApp_lifeStats_live')}</span>
            </h2>
            <div className="grid grid-cols-2 gap-3">
              <LiveCounter birthDate={birthDate} perMinute={80} label={t('miniApp_lifeStats_heartbeats')} emoji="❤️" />
              <LiveCounter birthDate={birthDate} perMinute={16} label={t('miniApp_lifeStats_breathsTaken')} emoji="💨" />
              <LiveCounter birthDate={birthDate} perMinute={17} label={t('miniApp_lifeStats_timesBlinked')} emoji="👁️" />
              <StatCard emoji="😴" label={t('miniApp_lifeStats_hoursSlept')} value={stats.hoursSlept} />
              <StatCard emoji="🍽️" label={t('miniApp_lifeStats_mealsEaten')} value={stats.mealsEaten} />
              <StatCard emoji="🩸" label={t('miniApp_lifeStats_bloodPumped')} value={stats.bloodPumped} unit="L" />
            </div>
          </div>

          {/* World Stats */}
          <div>
            <h2 className="text-gray-500 text-sm uppercase tracking-wider mb-3 flex items-center gap-2">
              <span>🌍</span> {t('miniApp_lifeStats_spaceWorld')}
            </h2>
            <div className="grid grid-cols-2 gap-3">
              <StatCard emoji="☀️" label={t('miniApp_lifeStats_distanceAroundSun')} value={stats.distanceAroundSun} unit="km" />
              <StatCard emoji="🌕" label={t('miniApp_lifeStats_fullMoonsSeen')} value={stats.fullMoons} />
            </div>
          </div>

          {/* Fun Facts */}
          <div>
            <h2 className="text-gray-500 text-sm uppercase tracking-wider mb-3 flex items-center gap-2">
              <span>✨</span> {t('miniApp_lifeStats_funFacts')}
            </h2>
            <div className="grid grid-cols-2 gap-3">
              <StatCard emoji="💇" label={t('miniApp_lifeStats_hairGrowth')} value={stats.hairGrowth} unit="cm" />
              <StatCard emoji="💅" label={t('miniApp_lifeStats_nailGrowth')} value={stats.nailGrowth} unit="mm" />
              <LiveCounter birthDate={birthDate} perMinute={35000} label={t('miniApp_lifeStats_skinCellsShed')} emoji="🧬" />
            </div>
          </div>

          {/* Historical Timeline */}
          {stats.eventsInLifetime.length > 0 && (
            <div>
              <h2 className="text-gray-500 text-sm uppercase tracking-wider mb-3 flex items-center gap-2">
                <span>📜</span> {t('miniApp_lifeStats_eventsDuringLifetime')}
                <span className="text-gray-500 text-xs ml-auto">{stats.eventsInLifetime.length} {t('miniApp_lifeStats_events')}</span>
              </h2>
              <div className="border border-gray-700 p-4 max-h-64 overflow-y-auto">
                <div className="space-y-2">
                  {stats.eventsInLifetime.map((event, i) => (
                    <div key={i} className="flex items-center gap-3 text-sm">
                      <span className="text-lg">{event.emoji}</span>
                      <span className="text-gray-500 font-mono w-12">{event.year}</span>
                      <span className="text-white">{event.event}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Reset */}
          <button
            onClick={handleReset}
            className="w-full py-3 border border-gray-700 text-gray-400 hover:text-white hover:border-gray-500 transition-colors"
          >
            {t('miniApp_lifeStats_tryDifferentBirthday')}
          </button>

          {/* Info */}
          <div className="text-gray-500 text-xs space-y-1">
            <p>{t('miniApp_lifeStats_infoAverages')}</p>
            <p>{t('miniApp_lifeStats_infoEarth')}</p>
            <p>{t('miniApp_lifeStats_infoBrowser')}</p>
          </div>
        </div>
      )}
    </div>
  );
}
