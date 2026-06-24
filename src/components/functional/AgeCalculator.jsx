import React, { useState, useEffect } from 'react';
import {
  Calendar, Clock, RefreshCw, Sparkles, Star, Gift, ChevronDown, ChevronUp
} from 'lucide-react';

// ─── Helpers ────────────────────────────────────────────────────────────────

const ZODIAC = [
  { sign: 'Capricorn',    symbol: '♑', start: [12, 22], end: [1, 19] },
  { sign: 'Aquarius',     symbol: '♒', start: [1, 20],  end: [2, 18] },
  { sign: 'Pisces',       symbol: '♓', start: [2, 19],  end: [3, 20] },
  { sign: 'Aries',        symbol: '♈', start: [3, 21],  end: [4, 19] },
  { sign: 'Taurus',       symbol: '♉', start: [4, 20],  end: [5, 20] },
  { sign: 'Gemini',       symbol: '♊', start: [5, 21],  end: [6, 20] },
  { sign: 'Cancer',       symbol: '♋', start: [6, 21],  end: [7, 22] },
  { sign: 'Leo',          symbol: '♌', start: [7, 23],  end: [8, 22] },
  { sign: 'Virgo',        symbol: '♍', start: [8, 23],  end: [9, 22] },
  { sign: 'Libra',        symbol: '♎', start: [9, 23],  end: [10, 22] },
  { sign: 'Scorpio',      symbol: '♏', start: [10, 23], end: [11, 21] },
  { sign: 'Sagittarius',  symbol: '♐', start: [11, 22], end: [12, 21] },
];

const CHINESE_ZODIAC = ['Rat','Ox','Tiger','Rabbit','Dragon','Snake','Horse','Goat','Monkey','Rooster','Dog','Pig'];
const DAYS_OF_WEEK   = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
const MONTHS         = ['January','February','March','April','May','June','July','August','September','October','November','December'];

function getZodiac(month, day) {
  for (const z of ZODIAC) {
    if (z.sign === 'Capricorn') {
      if ((month === 12 && day >= 22) || (month === 1 && day <= 19)) return z;
    } else {
      if ((month === z.start[0] && day >= z.start[1]) || (month === z.end[0] && day <= z.end[1])) return z;
    }
  }
  return ZODIAC[0];
}

function getChineseZodiac(year) {
  return CHINESE_ZODIAC[(year - 1900) % 12];
}

function isLeapYear(year) {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

function formatDate(date) {
  return `${DAYS_OF_WEEK[date.getDay()]}, ${MONTHS[date.getMonth()]} ${date.getDate()}, ${date.getFullYear()}`;
}

function addDays(date, days) {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
}

function calculateAge(birth, now) {
  if (isNaN(birth.getTime()) || isNaN(now.getTime()) || birth > now) return null;

  let years  = now.getFullYear() - birth.getFullYear();
  let months = now.getMonth()    - birth.getMonth();
  let days   = now.getDate()     - birth.getDate();

  if (days < 0) {
    months--;
    const prevMonth = new Date(now.getFullYear(), now.getMonth(), 0);
    days += prevMonth.getDate();
  }
  if (months < 0) { years--; months += 12; }

  const diffMs       = now - birth;
  const totalDays    = Math.floor(diffMs / 86400000);
  const totalWeeks   = Math.floor(totalDays / 7);
  const totalMonths  = years * 12 + months;
  const totalHours   = Math.floor(diffMs / 3600000);
  const totalMinutes = Math.floor(diffMs / 60000);
  const totalSeconds = Math.floor(diffMs / 1000);

  // Next birthday
  let nextBirthday = new Date(now.getFullYear(), birth.getMonth(), birth.getDate());
  if (nextBirthday <= now) nextBirthday = new Date(now.getFullYear() + 1, birth.getMonth(), birth.getDate());
  if (birth.getMonth() === 1 && birth.getDate() === 29 && !isLeapYear(nextBirthday.getFullYear())) {
    nextBirthday = new Date(nextBirthday.getFullYear(), 2, 1);
  }
  const daysUntilBirthday = Math.ceil((nextBirthday - now) / 86400000);
  const nextBirthdayAge   = years + 1;

  // Milestones
  const milestoneDays = [1000, 5000, 10000, 20000];
  const milestones = milestoneDays.map(d => ({
    label: `${d.toLocaleString()} Days Old`,
    date: addDays(birth, d),
    reached: totalDays >= d
  }));
  milestones.push({
    label: '1 Billion Seconds Old',
    date: new Date(birth.getTime() + 1e9 * 1000),
    reached: totalSeconds >= 1e9
  });

  const zodiac        = getZodiac(birth.getMonth() + 1, birth.getDate());
  const chineseZodiac = getChineseZodiac(birth.getFullYear());
  const birthDayOfWeek = DAYS_OF_WEEK[birth.getDay()];

  const m = birth.getMonth() + 1;
  let season = m >= 3 && m <= 5 ? '🌸 Spring' : m >= 6 && m <= 8 ? '☀️ Summer' : m >= 9 && m <= 11 ? '🍂 Autumn' : '❄️ Winter';

  return {
    years, months, days,
    totalDays, totalWeeks, totalMonths, totalHours, totalMinutes, totalSeconds,
    nextBirthday, daysUntilBirthday, nextBirthdayAge,
    milestones, zodiac, chineseZodiac, birthDayOfWeek, season,
    isLeapBirthday: birth.getMonth() === 1 && birth.getDate() === 29
  };
}

// ─── Stat Card ───────────────────────────────────────────────────────────────
function StatCard({ label, value, color }) {
  const palette = {
    red:     'bg-red-50    border-red-100    text-red-700',
    orange:  'bg-orange-50 border-orange-100 text-orange-700',
    amber:   'bg-amber-50  border-amber-100  text-amber-700',
    blue:    'bg-blue-50   border-blue-100   text-blue-700',
    violet:  'bg-violet-50 border-violet-100 text-violet-700',
    emerald: 'bg-emerald-50 border-emerald-100 text-emerald-700',
  };
  return (
    <div className={`flex flex-col items-center justify-center p-4 rounded-2xl border text-center ${palette[color]}`}>
      <span className="text-2xl sm:text-3xl font-black">{value}</span>
      <span className="text-[10px] font-bold uppercase tracking-wider mt-1 opacity-70">{label}</span>
    </div>
  );
}

// ─── Main Component ──────────────────────────────────────────────────────────
export default function AgeCalculator() {
  const today      = new Date();
  const todayStr   = today.toISOString().split('T')[0];
  const nowHHMM    = `${String(today.getHours()).padStart(2,'0')}:${String(today.getMinutes()).padStart(2,'0')}`;

  const [dob,         setDob]         = useState('');
  const [dobTime,     setDobTime]     = useState('00:00');
  const [compareMode, setCompareMode] = useState('today');
  const [compareDate, setCompareDate] = useState(todayStr);
  const [compareTime, setCompareTime] = useState(nowHHMM);
  const [includeTime, setIncludeTime] = useState(false);
  const [showMilestones, setShowMilestones] = useState(false);
  const [result,      setResult]      = useState(null);
  const [error,       setError]       = useState('');

  useEffect(() => {
    if (!dob) { setResult(null); setError(''); return; }

    const birthDate = new Date(includeTime ? `${dob}T${dobTime}` : `${dob}T00:00`);
    let compareObj;
    if (compareMode === 'today') {
      compareObj = includeTime ? new Date() : new Date(new Date().setHours(23, 59, 59));
    } else {
      compareObj = new Date(includeTime ? `${compareDate}T${compareTime}` : `${compareDate}T23:59`);
    }

    if (birthDate > compareObj) {
      setError('Date of birth cannot be after the comparison date.');
      setResult(null);
      return;
    }

    const age = calculateAge(birthDate, compareObj);
    if (!age) { setError('Please enter a valid date.'); return; }
    setError('');
    setResult(age);
  }, [dob, dobTime, compareMode, compareDate, compareTime, includeTime]);

  const handleReset = () => {
    setDob(''); setDobTime('00:00'); setCompareMode('today');
    setCompareDate(todayStr); setCompareTime(nowHHMM);
    setIncludeTime(false); setResult(null); setError(''); setShowMilestones(false);
  };

  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm border border-stone-100 max-w-3xl mx-auto text-left">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-lg font-bold text-stone-900 flex items-center gap-2">
          <Calendar size={20} className="text-red-500" />
          Age Calculator
        </h3>
        {(dob || result) && (
          <button onClick={handleReset} className="text-stone-400 hover:text-stone-600 p-1.5 hover:bg-stone-50 rounded-lg transition-all">
            <RefreshCw size={16} />
          </button>
        )}
      </div>

      {/* Inputs */}
      <div className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-[10px] font-bold text-stone-500 uppercase tracking-wider mb-1.5">Date of Birth</label>
            <input
              type="date" value={dob} max={todayStr}
              onChange={e => setDob(e.target.value)}
              className="w-full px-3 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-400 transition-all"
            />
          </div>
          {includeTime && (
            <div>
              <label className="block text-[10px] font-bold text-stone-500 uppercase tracking-wider mb-1.5">Time of Birth</label>
              <input
                type="time" value={dobTime}
                onChange={e => setDobTime(e.target.value)}
                className="w-full px-3 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-400 transition-all"
              />
            </div>
          )}
        </div>

        {/* Toggle options */}
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setIncludeTime(!includeTime)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border transition-all ${includeTime ? 'bg-red-50 border-red-200 text-red-600' : 'bg-stone-50 border-stone-200 text-stone-500 hover:bg-stone-100'}`}
          >
            <Clock size={12} /> {includeTime ? 'Time: ON' : 'Include Time'}
          </button>
          <button
            onClick={() => setCompareMode('today')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-all ${compareMode === 'today' ? 'bg-red-50 border-red-200 text-red-600' : 'bg-stone-50 border-stone-200 text-stone-500 hover:bg-stone-100'}`}
          >
            Compare to Today
          </button>
          <button
            onClick={() => setCompareMode('custom')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-all ${compareMode === 'custom' ? 'bg-red-50 border-red-200 text-red-600' : 'bg-stone-50 border-stone-200 text-stone-500 hover:bg-stone-100'}`}
          >
            Custom Date
          </button>
        </div>

        {/* Custom Date Fields */}
        {compareMode === 'custom' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[10px] font-bold text-stone-500 uppercase tracking-wider mb-1.5">Comparison Date</label>
              <input
                type="date" value={compareDate}
                onChange={e => setCompareDate(e.target.value)}
                className="w-full px-3 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-400 transition-all"
              />
            </div>
            {includeTime && (
              <div>
                <label className="block text-[10px] font-bold text-stone-500 uppercase tracking-wider mb-1.5">Comparison Time</label>
                <input
                  type="time" value={compareTime}
                  onChange={e => setCompareTime(e.target.value)}
                  className="w-full px-3 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-400 transition-all"
                />
              </div>
            )}
          </div>
        )}
      </div>

      {/* Error */}
      {error && (
        <div className="mt-4 p-3 bg-red-50 border border-red-100 rounded-xl text-xs text-red-700 font-semibold">{error}</div>
      )}

      {/* ── Results ── */}
      {result && (
        <div className="mt-8 space-y-6">

          {/* Primary hero card */}
          <div className="relative overflow-hidden bg-gradient-to-br from-red-500 to-rose-600 rounded-2xl p-6 text-white text-center shadow-lg shadow-red-500/25">
            <div className="absolute inset-0 opacity-10" style={{backgroundImage:'radial-gradient(circle at 20% 50%, white 1px, transparent 1px), radial-gradient(circle at 80% 20%, white 1px, transparent 1px)', backgroundSize:'30px 30px'}} />
            <div className="relative">
              <p className="text-[10px] font-bold uppercase tracking-widest opacity-70 mb-3">Your Exact Age</p>
              <div className="flex items-end justify-center gap-4 flex-wrap">
                {[['Years', result.years], ['Months', result.months], ['Days', result.days]].map(([label, val], i) => (
                  <React.Fragment key={label}>
                    {i > 0 && <div className="text-3xl font-bold opacity-30 mb-4">·</div>}
                    <div className="text-center">
                      <span className="text-5xl sm:text-6xl font-black">{val}</span>
                      <span className="block text-sm font-bold opacity-70 mt-1">{label}</span>
                    </div>
                  </React.Fragment>
                ))}
              </div>
            </div>
          </div>

          {/* Stats grid */}
          <div>
            <h4 className="text-sm font-bold text-stone-700 mb-3 flex items-center gap-1.5">
              <Sparkles size={14} className="text-red-400" /> Age in Different Units
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <StatCard label="Total Months"  value={result.totalMonths.toLocaleString()}  color="red" />
              <StatCard label="Total Weeks"   value={result.totalWeeks.toLocaleString()}   color="orange" />
              <StatCard label="Total Days"    value={result.totalDays.toLocaleString()}    color="amber" />
              <StatCard label="Total Hours"   value={result.totalHours.toLocaleString()}   color="blue" />
              <StatCard label="Total Minutes" value={result.totalMinutes.toLocaleString()} color="violet" />
              <StatCard label="Total Seconds" value={result.totalSeconds.toLocaleString()} color="emerald" />
            </div>
          </div>

          {/* Birthday Countdown */}
          <div className="bg-gradient-to-r from-orange-50 to-amber-50 border border-orange-100 rounded-2xl p-5">
            <h4 className="text-sm font-bold text-stone-700 mb-3 flex items-center gap-1.5">
              <Gift size={14} className="text-orange-500" /> Next Birthday Countdown
            </h4>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="text-2xl font-black text-orange-600">
                  {result.daysUntilBirthday === 0 ? '🎉 Today!' : `${result.daysUntilBirthday} days away`}
                </p>
                <p className="text-xs text-stone-500 mt-1">
                  {formatDate(result.nextBirthday)} · You'll turn <strong className="text-stone-700">{result.nextBirthdayAge}</strong>
                </p>
              </div>
              {result.daysUntilBirthday === 0 && <div className="text-4xl animate-bounce">🎂</div>}
            </div>
          </div>

          {/* Personal Info */}
          <div>
            <h4 className="text-sm font-bold text-stone-700 mb-3 flex items-center gap-1.5">
              <Star size={14} className="text-amber-400" /> Birth Details
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { emoji: result.zodiac.symbol, label: 'Zodiac',         value: result.zodiac.sign },
                { emoji: '🐉',                label: 'Chinese Zodiac',  value: result.chineseZodiac },
                { emoji: '📅',                label: 'Born On',         value: result.birthDayOfWeek },
                { emoji: result.season.split(' ')[0], label: 'Season',  value: result.season.split(' ')[1] },
              ].map(({ emoji, label, value }) => (
                <div key={label} className="bg-stone-50 border border-stone-100 rounded-xl p-3 text-center">
                  <p className="text-xl">{emoji}</p>
                  <p className="text-[10px] font-bold text-stone-400 uppercase tracking-wider mt-1">{label}</p>
                  <p className="text-xs font-bold text-stone-700 mt-0.5">{value}</p>
                </div>
              ))}
            </div>
          </div>

          {result.isLeapBirthday && (
            <div className="p-3 bg-blue-50 border border-blue-100 rounded-xl text-xs text-blue-700 font-semibold flex items-center gap-2">
              <Star size={13} className="text-blue-500 shrink-0" />
              You were born on a <strong>Leap Day</strong> (Feb 29) — that makes you extra special! 🎉
            </div>
          )}

          {/* Life Milestones Accordion */}
          <div className="border border-stone-100 rounded-2xl overflow-hidden">
            <button
              onClick={() => setShowMilestones(!showMilestones)}
              className="w-full flex items-center justify-between px-5 py-4 text-sm font-bold text-stone-700 hover:bg-stone-50 transition-colors"
            >
              <span className="flex items-center gap-2">
                <Star size={14} className="text-amber-500" /> Life Milestones
              </span>
              {showMilestones ? <ChevronUp size={16} className="text-stone-400" /> : <ChevronDown size={16} className="text-stone-400" />}
            </button>
            {showMilestones && (
              <div className="px-5 pb-5 pt-1 space-y-2">
                {result.milestones.map((m, i) => (
                  <div key={i} className={`flex items-center justify-between p-3 rounded-xl ${m.reached ? 'bg-emerald-50 border border-emerald-100' : 'bg-stone-50 border border-stone-100'}`}>
                    <div>
                      <p className="text-xs font-bold text-stone-800">{m.label}</p>
                      <p className="text-[11px] text-stone-500 mt-0.5">{formatDate(m.date)}</p>
                    </div>
                    {m.reached
                      ? <span className="px-2 py-0.5 bg-emerald-100 text-emerald-700 text-[10px] font-bold rounded-md uppercase tracking-wider shrink-0 ml-2">Reached ✓</span>
                      : <span className="px-2 py-0.5 bg-amber-50 text-amber-600 text-[10px] font-bold rounded-md uppercase tracking-wider shrink-0 ml-2">Upcoming</span>
                    }
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>
      )}

      {/* Empty State */}
      {!dob && !error && (
        <div className="mt-8 py-10 text-center border-2 border-dashed border-stone-200 rounded-2xl">
          <Calendar size={36} className="mx-auto text-stone-300 mb-3 stroke-1" />
          <p className="text-sm font-semibold text-stone-400">Enter your date of birth above</p>
          <p className="text-xs text-stone-300 mt-1">Results update instantly</p>
        </div>
      )}
    </div>
  );
}
