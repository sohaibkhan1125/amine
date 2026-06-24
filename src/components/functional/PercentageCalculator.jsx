import React, { useState } from 'react';
import { Percent, RefreshCw } from 'lucide-react';

export default function PercentageCalculator() {
  const [calcMode, setCalcMode] = useState('value'); // value, percent, change
  
  // Value mode states: What is X% of Y?
  const [xVal, setXVal] = useState('15');
  const [yVal, setYVal] = useState('200');
  const [resVal, setResVal] = useState(null);

  // Percent mode states: X is what percent of Y?
  const [xPct, setXPct] = useState('30');
  const [yPct, setYPct] = useState('150');
  const [resPct, setResPct] = useState(null);

  // Change mode states: Find percentage change from X to Y
  const [xChg, setXChg] = useState('80');
  const [yChg, setYChg] = useState('100');
  const [resChg, setResChg] = useState(null);

  // Calculate Value Mode
  React.useEffect(() => {
    const x = parseFloat(xVal);
    const y = parseFloat(yVal);
    if (!isNaN(x) && !isNaN(y)) {
      setResVal(((x / 100) * y).toFixed(2));
    } else {
      setResVal(null);
    }
  }, [xVal, yVal]);

  // Calculate Percent Mode
  React.useEffect(() => {
    const x = parseFloat(xPct);
    const y = parseFloat(yPct);
    if (!isNaN(x) && !isNaN(y) && y !== 0) {
      setResPct(((x / y) * 100).toFixed(2));
    } else {
      setResPct(null);
    }
  }, [xPct, yPct]);

  // Calculate Change Mode
  React.useEffect(() => {
    const x = parseFloat(xChg);
    const y = parseFloat(yChg);
    if (!isNaN(x) && !isNaN(y) && x !== 0) {
      const diff = y - x;
      const pct = (diff / x) * 100;
      setResChg({
        pct: pct.toFixed(2),
        direction: diff >= 0 ? 'increase' : 'decrease',
        diff: Math.abs(diff).toFixed(2)
      });
    } else {
      setResChg(null);
    }
  }, [xChg, yChg]);

  const handleReset = () => {
    setXVal('15');
    setYVal('200');
    setXPct('30');
    setYPct('150');
    setXChg('80');
    setYChg('100');
  };

  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm border border-stone-100 max-w-xl mx-auto text-left">
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-lg font-bold text-stone-900 flex items-center gap-2">
          <Percent size={20} className="text-amber-500" />
          Percentage Calculator
        </h3>
        <button
          onClick={handleReset}
          className="text-stone-400 hover:text-stone-600 p-1.5 hover:bg-stone-50 rounded-lg transition-all"
          title="Reset Inputs"
        >
          <RefreshCw size={16} />
        </button>
      </div>

      <div className="flex gap-2 p-1 bg-stone-100 rounded-xl mb-6 text-xs sm:text-sm font-medium">
        <button
          onClick={() => setCalcMode('value')}
          className={`flex-1 py-2 px-3 rounded-lg text-center transition-all ${
            calcMode === 'value' ? 'bg-white shadow-sm text-amber-600' : 'text-stone-600 hover:text-stone-900'
          }`}
        >
          Find Value
        </button>
        <button
          onClick={() => setCalcMode('percent')}
          className={`flex-1 py-2 px-3 rounded-lg text-center transition-all ${
            calcMode === 'percent' ? 'bg-white shadow-sm text-amber-600' : 'text-stone-600 hover:text-stone-900'
          }`}
        >
          Find Percent
        </button>
        <button
          onClick={() => setCalcMode('change')}
          className={`flex-1 py-2 px-3 rounded-lg text-center transition-all ${
            calcMode === 'change' ? 'bg-white shadow-sm text-amber-600' : 'text-stone-600 hover:text-stone-900'
          }`}
        >
          % Increase/Decrease
        </button>
      </div>

      <div className="space-y-6">
        {calcMode === 'value' && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center gap-3 text-sm">
              <span className="font-semibold text-stone-600 min-w-[70px]">What is</span>
              <div className="relative flex-1">
                <input
                  type="number"
                  value={xVal}
                  onChange={(e) => setXVal(e.target.value)}
                  className="w-full pl-4 pr-10 py-2.5 bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 text-sm transition-all"
                />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 font-semibold text-stone-400">%</span>
              </div>
              <span className="font-semibold text-stone-600 text-center sm:text-left">of</span>
              <input
                type="number"
                value={yVal}
                onChange={(e) => setYVal(e.target.value)}
                className="flex-1 px-4 py-2.5 bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 text-sm transition-all"
              />
            </div>
            {resVal !== null && (
              <div className="p-4 bg-amber-50/50 border border-amber-100/50 rounded-2xl flex justify-between items-center mt-6">
                <div>
                  <span className="text-xs text-stone-500 font-semibold block uppercase">Result Value</span>
                  <span className="text-2xl font-black text-amber-600 mt-1 block">{resVal}</span>
                </div>
                <div className="text-xs text-stone-400 text-right font-medium max-w-[150px]">
                  Calculation: ({xVal} / 100) × {yVal}
                </div>
              </div>
            )}
          </div>
        )}

        {calcMode === 'percent' && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center gap-3 text-sm">
              <input
                type="number"
                value={xPct}
                onChange={(e) => setXPct(e.target.value)}
                className="flex-1 px-4 py-2.5 bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 text-sm transition-all"
              />
              <span className="font-semibold text-stone-600 text-center sm:text-left">is what percent of</span>
              <input
                type="number"
                value={yPct}
                onChange={(e) => setYPct(e.target.value)}
                className="flex-1 px-4 py-2.5 bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 text-sm transition-all"
              />
            </div>
            {resPct !== null && (
              <div className="p-4 bg-amber-50/50 border border-amber-100/50 rounded-2xl flex justify-between items-center mt-6">
                <div>
                  <span className="text-xs text-stone-500 font-semibold block uppercase">Result Percentage</span>
                  <span className="text-2xl font-black text-amber-600 mt-1 block">{resPct}%</span>
                </div>
                <div className="text-xs text-stone-400 text-right font-medium max-w-[150px]">
                  Calculation: ({xPct} / {yPct}) × 100
                </div>
              </div>
            )}
          </div>
        )}

        {calcMode === 'change' && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center gap-3 text-sm">
              <span className="font-semibold text-stone-600 min-w-[70px]">From value</span>
              <input
                type="number"
                value={xChg}
                onChange={(e) => setXChg(e.target.value)}
                className="flex-1 px-4 py-2.5 bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 text-sm transition-all"
              />
              <span className="font-semibold text-stone-600 text-center sm:text-left">to value</span>
              <input
                type="number"
                value={yChg}
                onChange={(e) => setYChg(e.target.value)}
                className="flex-1 px-4 py-2.5 bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 text-sm transition-all"
              />
            </div>
            {resChg !== null && (
              <div className="p-4 bg-amber-50/50 border border-amber-100/50 rounded-2xl mt-6">
                <div className="flex justify-between items-center">
                  <div>
                    <span className="text-xs text-stone-500 font-semibold block uppercase">Percentage Change</span>
                    <span className="text-2xl font-black text-amber-600 mt-1 block">
                      {resChg.pct > 0 ? `+${resChg.pct}` : resChg.pct}%
                    </span>
                  </div>
                  <div className="text-right">
                    <span className={`text-xs font-bold uppercase px-2.5 py-1 rounded-full ${
                      resChg.direction === 'increase' ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'
                    }`}>
                      {resChg.direction}
                    </span>
                  </div>
                </div>
                <div className="mt-3 pt-3 border-t border-amber-200/30 text-xs text-stone-500 flex justify-between font-medium">
                  <span>Absolute Difference: {resChg.diff}</span>
                  <span>Formula: ((Value₂ - Value₁) / Value₁) × 100</span>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
