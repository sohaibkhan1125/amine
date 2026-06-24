import React, { useState, useEffect } from 'react';
import { RefreshCw, Activity, Heart, Info } from 'lucide-react';

// ─── BMI Classification ──────────────────────────────────────────────────────
const BMI_CATEGORIES = [
  { label: 'Severe Underweight', range: [0, 16],   color: '#3b82f6', bg: 'bg-blue-50',    border: 'border-blue-200',    text: 'text-blue-700',    tip: 'You are severely underweight. Please consult a healthcare professional urgently for a nutritional plan.' },
  { label: 'Underweight',        range: [16, 18.5], color: '#06b6d4', bg: 'bg-cyan-50',    border: 'border-cyan-200',    text: 'text-cyan-700',    tip: 'You are underweight. Consider a calorie-dense diet with proteins and consult a nutritionist.' },
  { label: 'Normal Weight',      range: [18.5, 25], color: '#10b981', bg: 'bg-emerald-50', border: 'border-emerald-200', text: 'text-emerald-700', tip: 'Great! You have a healthy weight. Maintain it with regular exercise and a balanced diet.' },
  { label: 'Overweight',         range: [25, 30],   color: '#f59e0b', bg: 'bg-amber-50',   border: 'border-amber-200',   text: 'text-amber-700',   tip: 'You are slightly overweight. Moderate cardio activity and portion control can help you reach a healthy range.' },
  { label: 'Obese Class I',      range: [30, 35],   color: '#f97316', bg: 'bg-orange-50',  border: 'border-orange-200',  text: 'text-orange-700',  tip: 'Obesity Class I. Regular physical activity and dietary changes are strongly recommended.' },
  { label: 'Obese Class II',     range: [35, 40],   color: '#ef4444', bg: 'bg-red-50',     border: 'border-red-200',     text: 'text-red-700',     tip: 'Obesity Class II. Consult a doctor for a comprehensive weight management plan.' },
  { label: 'Obese Class III',    range: [40, 999],  color: '#991b1b', bg: 'bg-red-100',    border: 'border-red-300',     text: 'text-red-900',     tip: 'Severe Obesity. Please seek immediate medical attention for a tailored health program.' },
];

function getCategory(bmi) {
  return BMI_CATEGORIES.find(c => bmi >= c.range[0] && bmi < c.range[1]) || BMI_CATEGORIES[BMI_CATEGORIES.length - 1];
}

// ─── BMI Scale Visual ────────────────────────────────────────────────────────
function BmiGauge({ bmi }) {
  const MIN = 10, MAX = 45;
  const pct = Math.min(100, Math.max(0, ((bmi - MIN) / (MAX - MIN)) * 100));
  const segments = [
    { end: ((16   - MIN) / (MAX - MIN)) * 100, color: '#3b82f6' },
    { end: ((18.5 - MIN) / (MAX - MIN)) * 100, color: '#06b6d4' },
    { end: ((25   - MIN) / (MAX - MIN)) * 100, color: '#10b981' },
    { end: ((30   - MIN) / (MAX - MIN)) * 100, color: '#f59e0b' },
    { end: ((35   - MIN) / (MAX - MIN)) * 100, color: '#f97316' },
    { end: ((40   - MIN) / (MAX - MIN)) * 100, color: '#ef4444' },
    { end: 100,                                color: '#991b1b' },
  ];
  return (
    <div className="mt-5">
      <div className="relative h-5 rounded-full overflow-hidden flex">
        {segments.map((seg, i) => {
          const prev = i === 0 ? 0 : segments[i - 1].end;
          return <div key={i} style={{ width: `${seg.end - prev}%`, backgroundColor: seg.color }} className="h-full" />;
        })}
        <div className="absolute top-0 bottom-0 w-1 bg-white shadow-lg rounded-full transition-all duration-500" style={{ left: `calc(${pct}% - 2px)` }} />
      </div>
      <div className="flex justify-between text-[9px] font-bold text-stone-400 mt-1.5 px-0.5">
        {['10','16','18.5','25','30','35','40','45+'].map(v => <span key={v}>{v}</span>)}
      </div>
    </div>
  );
}

// ─── Metric Card ─────────────────────────────────────────────────────────────
function MetricCard({ label, value, sub, color }) {
  const palette = {
    emerald: 'bg-emerald-50 border-emerald-100 text-emerald-700',
    blue:    'bg-blue-50    border-blue-100    text-blue-700',
    violet:  'bg-violet-50  border-violet-100  text-violet-700',
    amber:   'bg-amber-50   border-amber-100   text-amber-700',
  };
  return (
    <div className={`p-4 rounded-2xl border text-center ${palette[color]}`}>
      <p className="text-2xl font-black leading-tight">{value}</p>
      <p className="text-[10px] font-bold uppercase tracking-wider mt-1 opacity-70">{label}</p>
      {sub && <p className="text-[10px] opacity-55 mt-0.5">{sub}</p>}
    </div>
  );
}

// ─── Main Component ──────────────────────────────────────────────────────────
export default function BmiCalculator() {
  const [unit,     setUnit]     = useState('metric');
  const [gender,   setGender]   = useState('male');
  const [age,      setAge]      = useState('');
  const [heightCm, setHeightCm] = useState('');
  const [heightFt, setHeightFt] = useState('');
  const [heightIn, setHeightIn] = useState('');
  const [weightKg, setWeightKg] = useState('');
  const [weightLb, setWeightLb] = useState('');
  const [result,   setResult]   = useState(null);

  useEffect(() => {
    let hCm, wKg;
    if (unit === 'metric') {
      hCm = parseFloat(heightCm);
      wKg = parseFloat(weightKg);
    } else {
      const ft  = parseFloat(heightFt) || 0;
      const inc = parseFloat(heightIn) || 0;
      hCm = (ft * 12 + inc) * 2.54;
      wKg = (parseFloat(weightLb) || 0) * 0.453592;
    }
    if (!hCm || !wKg || hCm <= 0 || wKg <= 0) { setResult(null); return; }

    const hM       = hCm / 100;
    const bmi      = wKg / (hM * hM);
    const idealMin = 18.5 * hM * hM;
    const idealMax = 25   * hM * hM;
    const toLose   = Math.max(0, wKg - idealMax);
    const toGain   = Math.max(0, idealMin - wKg);
    const ageNum   = parseFloat(age);
    let bmr = 0;
    if (ageNum > 0) {
      bmr = gender === 'male'
        ? 10 * wKg + 6.25 * hCm - 5 * ageNum + 5
        : 10 * wKg + 6.25 * hCm - 5 * ageNum - 161;
    }
    const prime = bmi / 22.5;
    const cat   = getCategory(bmi);

    setResult({
      bmi: bmi.toFixed(1), bmiRaw: bmi, category: cat,
      idealMinKg: idealMin.toFixed(1), idealMaxKg: idealMax.toFixed(1),
      idealMinLb: (idealMin * 2.20462).toFixed(1), idealMaxLb: (idealMax * 2.20462).toFixed(1),
      toLoseKg: toLose > 0 ? toLose.toFixed(1) : null, toLoseLb: toLose > 0 ? (toLose * 2.20462).toFixed(1) : null,
      toGainKg: toGain > 0 ? toGain.toFixed(1) : null, toGainLb: toGain > 0 ? (toGain * 2.20462).toFixed(1) : null,
      bmr: bmr > 0 ? Math.round(bmr) : null,
      prime: prime.toFixed(2),
    });
  }, [unit, gender, age, heightCm, heightFt, heightIn, weightKg, weightLb]);

  const handleReset = () => {
    setAge(''); setHeightCm(''); setHeightFt(''); setHeightIn('');
    setWeightKg(''); setWeightLb(''); setResult(null);
  };

  const inputClass = "w-full px-3 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-400 transition-all";

  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm border border-stone-100 max-w-3xl mx-auto text-left">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-lg font-bold text-stone-900 flex items-center gap-2">
          <Activity size={20} className="text-emerald-500" /> BMI Calculator
        </h3>
        {result && (
          <button onClick={handleReset} className="text-stone-400 hover:text-stone-600 p-1.5 hover:bg-stone-50 rounded-lg transition-all">
            <RefreshCw size={16} />
          </button>
        )}
      </div>

      {/* Unit + Gender */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-5">
        <div>
          <label className="block text-[10px] font-bold text-stone-500 uppercase tracking-wider mb-1.5">Unit System</label>
          <div className="flex bg-stone-100 p-1 rounded-lg">
            {[['metric', 'Metric (kg/cm)'], ['imperial', 'Imperial (lb/ft)']].map(([val, lbl]) => (
              <button key={val} onClick={() => setUnit(val)}
                className={`flex-1 py-1.5 text-xs font-bold rounded-md transition-all ${unit === val ? 'bg-white shadow text-emerald-600' : 'text-stone-500 hover:text-stone-700'}`}>
                {lbl}
              </button>
            ))}
          </div>
        </div>
        <div>
          <label className="block text-[10px] font-bold text-stone-500 uppercase tracking-wider mb-1.5">Gender</label>
          <div className="flex bg-stone-100 p-1 rounded-lg">
            {[['male', '♂ Male'], ['female', '♀ Female']].map(([val, lbl]) => (
              <button key={val} onClick={() => setGender(val)}
                className={`flex-1 py-1.5 text-xs font-bold rounded-md transition-all ${gender === val ? 'bg-white shadow text-emerald-600' : 'text-stone-500 hover:text-stone-700'}`}>
                {lbl}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Inputs */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label className="block text-[10px] font-bold text-stone-500 uppercase tracking-wider mb-1.5">Age (years)</label>
          <input type="number" min="1" max="120" placeholder="e.g. 25"
            value={age} onChange={e => setAge(e.target.value)} className={inputClass} />
        </div>
        {unit === 'metric' ? (
          <div>
            <label className="block text-[10px] font-bold text-stone-500 uppercase tracking-wider mb-1.5">Height (cm)</label>
            <input type="number" min="50" max="300" placeholder="e.g. 175"
              value={heightCm} onChange={e => setHeightCm(e.target.value)} className={inputClass} />
          </div>
        ) : (
          <div>
            <label className="block text-[10px] font-bold text-stone-500 uppercase tracking-wider mb-1.5">Height (ft / in)</label>
            <div className="flex gap-2">
              <input type="number" min="1" max="9" placeholder="ft"
                value={heightFt} onChange={e => setHeightFt(e.target.value)} className={inputClass} />
              <input type="number" min="0" max="11" placeholder="in"
                value={heightIn} onChange={e => setHeightIn(e.target.value)} className={inputClass} />
            </div>
          </div>
        )}
        <div>
          <label className="block text-[10px] font-bold text-stone-500 uppercase tracking-wider mb-1.5">
            Weight ({unit === 'metric' ? 'kg' : 'lbs'})
          </label>
          {unit === 'metric'
            ? <input type="number" min="10" max="500" placeholder="e.g. 70" value={weightKg} onChange={e => setWeightKg(e.target.value)} className={inputClass} />
            : <input type="number" min="22" max="1100" placeholder="e.g. 154" value={weightLb} onChange={e => setWeightLb(e.target.value)} className={inputClass} />
          }
        </div>
      </div>

      {/* ── Results ── */}
      {result && (
        <div className="mt-8 space-y-6">
          {/* Hero card */}
          <div className={`rounded-2xl p-6 border-2 ${result.category.border} ${result.category.bg}`}>
            <div className="flex items-start justify-between flex-wrap gap-4">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-widest opacity-60 mb-1">Your BMI Score</p>
                <div className="flex items-end gap-3 flex-wrap">
                  <span className={`text-6xl font-black ${result.category.text}`}>{result.bmi}</span>
                  <span className={`text-sm font-bold mb-2 px-3 py-1 rounded-full bg-white/60 ${result.category.text}`}>
                    {result.category.label}
                  </span>
                </div>
              </div>
              <div className="p-3 rounded-xl bg-white/60">
                <Activity size={28} style={{ color: result.category.color }} />
              </div>
            </div>
            <BmiGauge bmi={result.bmiRaw} />
          </div>

          {/* Metrics grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <MetricCard
              label="Ideal Weight"
              value={unit === 'metric' ? `${result.idealMinKg}–${result.idealMaxKg}` : `${result.idealMinLb}–${result.idealMaxLb}`}
              sub={unit === 'metric' ? 'kg' : 'lbs'}
              color="emerald"
            />
            <MetricCard label="BMI Prime" value={result.prime} sub="ratio to ideal 22.5" color="blue" />
            {result.bmr
              ? <MetricCard label="BMR" value={`${result.bmr}`} sub="kcal/day resting" color="violet" />
              : <div className="p-4 rounded-2xl border border-stone-100 bg-stone-50 text-center flex items-center justify-center">
                  <span className="text-[10px] text-stone-400 font-semibold">Enter age for BMR</span>
                </div>
            }
            {result.toLoseKg
              ? <MetricCard label="To Lose" value={unit === 'metric' ? `${result.toLoseKg} kg` : `${result.toLoseLb} lbs`} sub="to healthy range" color="amber" />
              : result.toGainKg
                ? <MetricCard label="To Gain" value={unit === 'metric' ? `${result.toGainKg} kg` : `${result.toGainLb} lbs`} sub="to healthy range" color="amber" />
                : <MetricCard label="Weight Goal" value="✓" sub="In healthy range!" color="emerald" />
            }
          </div>

          {/* BMI Scale Legend */}
          <div className="border border-stone-100 rounded-2xl p-4">
            <h4 className="text-sm font-bold text-stone-700 mb-3 flex items-center gap-1.5">
              <Info size={14} className="text-stone-400" /> BMI Classification Scale
            </h4>
            <div className="space-y-1.5">
              {BMI_CATEGORIES.map(cat => (
                <div key={cat.label}
                  className={`flex items-center justify-between px-3 py-2 rounded-lg text-xs font-semibold transition-all ${
                    result.category.label === cat.label ? `${cat.bg} ${cat.text} border ${cat.border}` : 'text-stone-500 hover:bg-stone-50'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: cat.color }} />
                    <span>{cat.label}</span>
                  </div>
                  <span className="font-bold opacity-75 tabular-nums">
                    {cat.range[1] === 999 ? `≥ ${cat.range[0]}` : `${cat.range[0]} – ${cat.range[1]}`}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Health Tip */}
          <div className={`p-4 rounded-2xl border ${result.category.border} ${result.category.bg} flex items-start gap-3`}>
            <Heart size={18} style={{ color: result.category.color }} className="shrink-0 mt-0.5" />
            <div>
              <p className={`text-sm font-bold ${result.category.text} mb-0.5`}>Health Tip</p>
              <p className="text-xs text-stone-600 leading-relaxed">{result.category.tip}</p>
            </div>
          </div>
        </div>
      )}

      {/* Empty State */}
      {!result && (
        <div className="mt-6 py-10 text-center border-2 border-dashed border-stone-200 rounded-2xl">
          <Activity size={36} className="mx-auto text-stone-300 mb-3 stroke-1" />
          <p className="text-sm font-semibold text-stone-400">Enter your height and weight above</p>
          <p className="text-xs text-stone-300 mt-1">Results update instantly as you type</p>
        </div>
      )}
    </div>
  );
}
