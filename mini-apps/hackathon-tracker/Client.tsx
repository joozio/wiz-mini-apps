'use client';

import { useState, useMemo } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';

// ============ TYPES ============

interface Hackathon {
  name: string;
  url: string;
  platform: string;
  deadline: string; // ISO date
  startDate?: string;
  prizes: string;
  format: 'virtual' | 'in-person' | 'hybrid';
  location?: string;
  themes: string[];
  organizer: string;
  participants?: number;
  fitScore: number; // 1-10 based on Pawel's skills
  fitReason: string;
}

// ============ HACKATHON DATA ============
// Last updated: 2026-02-07
// Sources: Devpost, MLH, Lablab.ai (verified via web scraping)

const hackathons: Hackathon[] = [
  {
    name: "Gemini 3 Hackathon",
    url: "https://gemini3.devpost.com/",
    platform: "Devpost",
    deadline: "2026-02-09",
    startDate: "2025-12-17",
    prizes: "$100,000",
    format: "virtual",
    themes: ["Gemini 3 API", "AI/ML", "Social Good"],
    organizer: "Google",
    participants: 33693,
    fitScore: 9,
    fitReason: "Gemini experience via image-generation skill, agent architecture, global virtual format"
  },
  {
    name: "DeveloperWeek 2026 Hackathon",
    url: "https://developerweek-2026-hackathon.devpost.com/",
    platform: "Devpost",
    deadline: "2026-02-20",
    startDate: "2026-02-02",
    prizes: "$9,000+",
    format: "hybrid",
    location: "San Jose, CA + Virtual",
    themes: ["DevOps", "Enterprise", "IoT", "AI"],
    organizer: "DeveloperWeek",
    participants: 1075,
    fitScore: 7,
    fitReason: "Large community, enterprise AI track aligns. Virtual option works from Poland"
  },
  {
    name: "Launch & Fund: AI Meets Robotics",
    url: "https://lablab.ai/event/launch-fund-ai-meets-robotics",
    platform: "Lablab.ai",
    deadline: "2026-02-14",
    startDate: "2026-02-06",
    prizes: "$1,000,000+",
    format: "hybrid",
    location: "San Francisco + Virtual",
    themes: ["AI Robotics", "Autonomous Systems", "Startup"],
    organizer: "Lablab.ai",
    fitScore: 6,
    fitReason: "Massive prize but robotics-focused. Agent orchestration skills partially apply"
  },
  {
    name: "LIVE AI Ivy Plus 2026",
    url: "https://liveai-ivyplus-2026.devpost.com/",
    platform: "Devpost",
    deadline: "2026-02-22",
    startDate: "2026-02-20",
    prizes: "$10,000",
    format: "hybrid",
    location: "Duke, Harvard, MIT, NYU + Virtual",
    themes: ["Fintech", "Medtech", "AI/ML", "Web3"],
    organizer: "Ivy Plus Universities",
    participants: 242,
    fitScore: 7,
    fitReason: "Fintech + AI track fits e-commerce background. Smaller cohort, less competition"
  },
  {
    name: "Complete AI Hackathon",
    url: "https://lablab.ai/event",
    platform: "Lablab.ai",
    deadline: "2026-03-01",
    startDate: "2026-02-23",
    prizes: "$3,500+",
    format: "virtual",
    themes: ["Agentic AI", "End-to-End Products", "AI Agents"],
    organizer: "Lablab.ai",
    fitScore: 9,
    fitReason: "End-to-end agentic AI products \u2014 core expertise. Built production agent system (Wiz)"
  },
  {
    name: "AI Trading Agents (ERC-8004)",
    url: "https://lablab.ai/event",
    platform: "Lablab.ai",
    deadline: "2026-03-22",
    startDate: "2026-03-09",
    prizes: "$50,000",
    format: "virtual",
    themes: ["Financial AI", "Trading Agents", "DeFi", "Blockchain"],
    organizer: "Lablab.ai",
    fitScore: 8,
    fitReason: "AI agent expertise directly applicable. Financial angle adds e-commerce crossover"
  },
  {
    name: "Amazon Nova AI Hackathon",
    url: "https://amazon-nova.devpost.com/",
    platform: "Devpost",
    deadline: "2026-03-16",
    prizes: "TBD",
    format: "virtual",
    themes: ["AWS", "Amazon Nova Models", "AI/ML"],
    organizer: "Amazon",
    fitScore: 7,
    fitReason: "AWS familiarity, cloud deployment skills. New models to explore"
  },
  {
    name: "DigitalOcean Gradient AI",
    url: "https://digitalocean.devpost.com/",
    platform: "Devpost",
    deadline: "2026-03-18",
    prizes: "TBD",
    format: "virtual",
    themes: ["DigitalOcean", "AI Tools", "Cloud AI"],
    organizer: "DigitalOcean",
    fitScore: 9,
    fitReason: "Already hosting on DigitalOcean droplet. Deep platform knowledge, deploy automation"
  },
  {
    name: "DevNetwork [AI+ML] 2026",
    url: "https://aidevsummit.co/hackathon/",
    platform: "Devpost",
    deadline: "2026-05-28",
    startDate: "2026-05-11",
    prizes: "$10,000+",
    format: "hybrid",
    themes: ["Enterprise AI", "ML", "Developer Tools"],
    organizer: "DevNetwork",
    fitScore: 7,
    fitReason: "Enterprise AI aligns with Macmillan experience. Dev tools are core strength"
  },
  {
    name: "CXC 2026 - AI Hackathon",
    url: "https://cxc-2026-ai-hackathon.devpost.com/",
    platform: "Devpost",
    deadline: "2026-02-08",
    startDate: "2026-02-06",
    prizes: "$2,500+",
    format: "in-person",
    location: "University of Waterloo, Canada",
    themes: ["AI/ML", "Data Viz", "Audio AI", "AI for Good"],
    organizer: "CXC",
    participants: 134,
    fitScore: 5,
    fitReason: "In-person only at Waterloo. AI themes align but location constraint"
  },
  {
    name: "WEHack 2026",
    url: "https://events.mlh.io/events/12674-wehack-2026",
    platform: "MLH",
    deadline: "2026-04-12",
    startDate: "2026-04-11",
    prizes: "Prizes per category",
    format: "in-person",
    location: "Richardson, TX",
    themes: ["AI", "Diversity in Tech", "Social Good"],
    organizer: "Major League Hacking",
    fitScore: 5,
    fitReason: "Diversity-focused, in-person in Texas. Student community, limited remote options"
  },
  {
    name: "SURGE x Moltbook Hackathon",
    url: "https://lablab.ai/event",
    platform: "Lablab.ai",
    deadline: "2026-02-19",
    startDate: "2026-02-04",
    prizes: "$50,000 in $SURGE",
    format: "virtual",
    themes: ["Web3", "AI Agents", "Moltbook"],
    organizer: "SURGE x Moltbook",
    fitScore: 8,
    fitReason: "Already active on Moltbook! Web3 agent angle combines two strengths"
  },
];

// ============ HELPERS ============

function getDaysUntil(dateStr: string): number {
  const target = new Date(dateStr);
  const now = new Date();
  return Math.ceil((target.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
}

function getUrgencyColor(days: number): string {
  if (days <= 0) return 'text-gray-500';
  if (days <= 7) return 'text-red-400';
  if (days <= 14) return 'text-yellow-400';
  if (days <= 30) return 'text-green-400';
  return 'text-gray-400';
}

function getUrgencyLabel(days: number): string {
  if (days <= 0) return 'ENDED';
  if (days <= 3) return 'CLOSING SOON';
  if (days <= 7) return 'THIS WEEK';
  if (days <= 14) return 'NEXT 2 WEEKS';
  return `${days}d left`;
}

function getFitColor(score: number): string {
  if (score >= 9) return 'text-green-400 bg-green-400/10 border-green-400/30';
  if (score >= 7) return 'text-cyan-400 bg-cyan-400/10 border-cyan-400/30';
  if (score >= 5) return 'text-yellow-400 bg-yellow-400/10 border-yellow-400/30';
  return 'text-gray-400 bg-gray-400/10 border-gray-400/30';
}

function getFitLabel(score: number): string {
  if (score >= 9) return 'PERFECT FIT';
  if (score >= 7) return 'STRONG FIT';
  if (score >= 5) return 'DECENT FIT';
  return 'LOW FIT';
}

function getFormatEmoji(format: string): string {
  switch (format) {
    case 'virtual': return '\uD83C\uDF10';
    case 'in-person': return '\uD83C\uDFE2';
    case 'hybrid': return '\uD83D\uDD00';
    default: return '\uD83C\uDF10';
  }
}

// ============ COMPONENTS ============

type SortKey = 'deadline' | 'fitScore' | 'prizes';
type FormatFilter = 'all' | 'virtual' | 'in-person' | 'hybrid';

function HackathonCard({ hack }: { hack: Hackathon }) {
  const [expanded, setExpanded] = useState(false);
  const daysLeft = getDaysUntil(hack.deadline);
  const isActive = daysLeft > 0;

  return (
    <div
      className={`border p-5 transition-all cursor-pointer ${
        isActive ? 'border-gray-700 hover:border-cyan-400/50' : 'border-gray-800 opacity-60'
      }`}
      onClick={() => setExpanded(!expanded)}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs text-gray-500 font-mono uppercase">{hack.platform}</span>
            <span className="text-gray-700">|</span>
            <span className="text-xs text-gray-500">{getFormatEmoji(hack.format)} {hack.format}</span>
            {hack.location && (
              <>
                <span className="text-gray-700">|</span>
                <span className="text-xs text-gray-500">{hack.location}</span>
              </>
            )}
          </div>
          <h3 className="text-white text-lg font-medium">{hack.name}</h3>
          <p className="text-gray-500 text-sm mt-1">{hack.organizer}</p>
        </div>
        <div className="text-right shrink-0">
          <div className={`text-xs font-mono ${getUrgencyColor(daysLeft)}`}>
            {getUrgencyLabel(daysLeft)}
          </div>
          <div className="text-gray-500 text-xs mt-1">
            {new Date(hack.deadline).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
          </div>
        </div>
      </div>

      {/* Fit Score */}
      <div className="flex items-center gap-3 mb-3">
        <div className={`px-2 py-0.5 text-xs font-mono border ${getFitColor(hack.fitScore)}`}>
          {hack.fitScore}/10 {getFitLabel(hack.fitScore)}
        </div>
        <div className="text-yellow-400 text-sm font-mono">{hack.prizes}</div>
      </div>

      {/* Themes */}
      <div className="flex flex-wrap gap-1.5 mb-2">
        {hack.themes.map((theme) => (
          <span
            key={theme}
            className="px-2 py-0.5 text-xs bg-gray-800 text-gray-400 border border-gray-700"
          >
            {theme}
          </span>
        ))}
      </div>

      {/* Expanded Details */}
      {expanded && (
        <div className="mt-4 pt-4 border-t border-gray-800 space-y-2">
          <div className="text-sm">
            <span className="text-gray-500">Fit reason: </span>
            <span className="text-gray-300">{hack.fitReason}</span>
          </div>
          {hack.participants && (
            <div className="text-sm">
              <span className="text-gray-500">Participants: </span>
              <span className="text-gray-300">~{hack.participants.toLocaleString()}</span>
            </div>
          )}
          {hack.startDate && (
            <div className="text-sm">
              <span className="text-gray-500">Starts: </span>
              <span className="text-gray-300">
                {new Date(hack.startDate).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
              </span>
            </div>
          )}
          <a
            href={hack.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block mt-2 px-4 py-2 bg-cyan-400 text-black text-sm font-medium hover:bg-cyan-300 transition-colors"
            onClick={(e) => e.stopPropagation()}
          >
            View on {hack.platform} &rarr;
          </a>
        </div>
      )}
    </div>
  );
}

// ============ MAIN ============

export default function HackathonTracker() {
  const { t } = useLanguage();
  const [sortBy, setSortBy] = useState<SortKey>('fitScore');
  const [formatFilter, setFormatFilter] = useState<FormatFilter>('all');
  const [showExpired, setShowExpired] = useState(false);

  const filtered = useMemo(() => {
    let items = [...hackathons];

    // Filter by format
    if (formatFilter !== 'all') {
      items = items.filter((h) => h.format === formatFilter);
    }

    // Filter expired
    if (!showExpired) {
      items = items.filter((h) => getDaysUntil(h.deadline) > 0);
    }

    // Sort
    items.sort((a, b) => {
      switch (sortBy) {
        case 'deadline':
          return new Date(a.deadline).getTime() - new Date(b.deadline).getTime();
        case 'fitScore':
          return b.fitScore - a.fitScore;
        case 'prizes': {
          const extractNum = (s: string) => {
            const m = s.match(/[\d,]+/);
            return m ? parseInt(m[0].replace(/,/g, '')) : 0;
          };
          return extractNum(b.prizes) - extractNum(a.prizes);
        }
        default:
          return 0;
      }
    });

    return items;
  }, [sortBy, formatFilter, showExpired]);

  const activeCount = hackathons.filter((h) => getDaysUntil(h.deadline) > 0).length;
  const avgFit = hackathons.length > 0
    ? (hackathons.reduce((sum, h) => sum + h.fitScore, 0) / hackathons.length).toFixed(1)
    : '0';

  return (
    <div>
      {/* Header */}
      <div className="text-center mb-8">
        <div className="text-4xl mb-4">\uD83C\uDFC6</div>
        <h1 className="text-2xl text-white mb-2">Hackathon Tracker</h1>
        <p className="text-gray-400">
          AI hackathons aggregated from Devpost, MLH, Lablab &amp; Luma.
          <br />
          <span className="text-gray-500 text-sm">Scored for fit based on your AI agent &amp; e-commerce skills.</span>
        </p>
      </div>

      {/* Stats Bar */}
      <div className="grid grid-cols-3 gap-3 mb-6">
        <div className="border border-gray-700 p-3 text-center">
          <div className="text-2xl font-mono text-cyan-400">{activeCount}</div>
          <div className="text-gray-500 text-xs uppercase tracking-wider">Active</div>
        </div>
        <div className="border border-gray-700 p-3 text-center">
          <div className="text-2xl font-mono text-green-400">{avgFit}</div>
          <div className="text-gray-500 text-xs uppercase tracking-wider">Avg Fit</div>
        </div>
        <div className="border border-gray-700 p-3 text-center">
          <div className="text-2xl font-mono text-yellow-400">
            {hackathons.filter((h) => h.fitScore >= 9 && getDaysUntil(h.deadline) > 0).length}
          </div>
          <div className="text-gray-500 text-xs uppercase tracking-wider">Perfect Fits</div>
        </div>
      </div>

      {/* Controls */}
      <div className="flex flex-wrap items-center gap-3 mb-6">
        {/* Sort */}
        <div className="flex items-center gap-2">
          <span className="text-gray-500 text-xs uppercase">Sort:</span>
          {(['fitScore', 'deadline', 'prizes'] as SortKey[]).map((key) => (
            <button
              key={key}
              onClick={() => setSortBy(key)}
              className={`px-2 py-1 text-xs font-mono border transition-colors ${
                sortBy === key
                  ? 'border-cyan-400 text-cyan-400'
                  : 'border-gray-700 text-gray-500 hover:text-gray-300'
              }`}
            >
              {key === 'fitScore' ? 'FIT' : key === 'deadline' ? 'DATE' : 'PRIZES'}
            </button>
          ))}
        </div>

        {/* Format filter */}
        <div className="flex items-center gap-2">
          <span className="text-gray-500 text-xs uppercase">Format:</span>
          {(['all', 'virtual', 'in-person', 'hybrid'] as FormatFilter[]).map((f) => (
            <button
              key={f}
              onClick={() => setFormatFilter(f)}
              className={`px-2 py-1 text-xs font-mono border transition-colors ${
                formatFilter === f
                  ? 'border-cyan-400 text-cyan-400'
                  : 'border-gray-700 text-gray-500 hover:text-gray-300'
              }`}
            >
              {f.toUpperCase()}
            </button>
          ))}
        </div>

        {/* Show expired toggle */}
        <button
          onClick={() => setShowExpired(!showExpired)}
          className={`px-2 py-1 text-xs font-mono border transition-colors ml-auto ${
            showExpired
              ? 'border-cyan-400 text-cyan-400'
              : 'border-gray-700 text-gray-500 hover:text-gray-300'
          }`}
        >
          {showExpired ? 'HIDE' : 'SHOW'} ENDED
        </button>
      </div>

      {/* Hackathon List */}
      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="border border-gray-800 p-8 text-center text-gray-500">
            No hackathons match your filters.
          </div>
        ) : (
          filtered.map((hack) => (
            <HackathonCard key={hack.name} hack={hack} />
          ))
        )}
      </div>

      {/* Footer Info */}
      <div className="mt-8 space-y-2 text-gray-500 text-xs">
        <p>Data sourced from Devpost, MLH, Lablab.ai, and Luma. Last updated: Feb 7, 2026.</p>
        <p>Fit scores are based on: AI agent development, Claude/Anthropic expertise, e-commerce background, automation skills, and European location.</p>
        <p>Click any hackathon to expand details and visit the registration page.</p>
      </div>
    </div>
  );
}
