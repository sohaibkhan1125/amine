import React, { useState, useEffect } from 'react';
import { Ruler, RefreshCw, ArrowLeftRight } from 'lucide-react';

const conversionRates = {
  length: {
    m: 1,
    km: 0.001,
    cm: 100,
    mm: 1000,
    mi: 0.000621371,
    yd: 1.09361,
    ft: 3.28084,
    in: 39.3701
  },
  weight: {
    kg: 1,
    g: 1000,
    mg: 1000000,
    lb: 2.20462,
    oz: 35.274
  },
  area: {
    m2: 1,
    km2: 0.000001,
    ft2: 10.7639,
    ac: 0.000247105,
    ha: 0.0001
  },
  volume: {
    l: 1,
    ml: 1000,
    gal: 0.264172,
    qt: 1.05669,
    cup: 4.22675
  }
};

const unitLabels = {
  length: {
    m: 'Meters (m)',
    km: 'Kilometers (km)',
    cm: 'Centimeters (cm)',
    mm: 'Millimeters (mm)',
    mi: 'Miles (mi)',
    yd: 'Yards (yd)',
    ft: 'Feet (ft)',
    in: 'Inches (in)'
  },
  weight: {
    kg: 'Kilograms (kg)',
    g: 'Grams (g)',
    mg: 'Milligrams (mg)',
    lb: 'Pounds (lb)',
    oz: 'Ounces (oz)'
  },
  area: {
    m2: 'Square Meters (m²)',
    km2: 'Square Kilometers (km²)',
    ft2: 'Square Feet (ft²)',
    ac: 'Acres (ac)',
    ha: 'Hectares (ha)'
  },
  volume: {
    l: 'Liters (L)',
    ml: 'Milliliters (ml)',
    gal: 'Gallons (gal)',
    qt: 'Quarts (qt)',
    cup: 'Cups'
  }
};

export default function UnitConverter() {
  const [category, setCategory] = useState('length'); // length, weight, area, volume, temp
  const [valFrom, setValFrom] = useState('1');
  const [valTo, setValTo] = useState('');
  const [unitFrom, setUnitFrom] = useState('m');
  const [unitTo, setUnitTo] = useState('ft');

  // Temperature states
  const [tempFrom, setTempFrom] = useState('c');
  const [tempTo, setTempTo] = useState('f');

  // Automatically update unit options when category changes
  useEffect(() => {
    if (category !== 'temp') {
      const units = Object.keys(conversionRates[category]);
      setUnitFrom(units[0]);
      setUnitTo(units[units.length - 1] || units[0]);
    }
  }, [category]);

  const doConvert = () => {
    const input = parseFloat(valFrom);
    if (isNaN(input)) {
      setValTo('');
      return;
    }

    if (category === 'temp') {
      let tempInC = input;
      // Convert to Celsius first
      if (tempFrom === 'f') tempInC = (input - 32) * (5 / 9);
      if (tempFrom === 'k') tempInC = input - 273.15;

      // Convert from Celsius to Target
      let finalTemp = tempInC;
      if (tempTo === 'f') finalTemp = (tempInC * (9 / 5)) + 32;
      if (tempTo === 'k') finalTemp = tempInC + 273.15;

      setValTo(parseFloat(finalTemp.toFixed(4)).toString());
    } else {
      const rates = conversionRates[category];
      // Convert from source to base unit (m, kg, m2, l)
      const baseVal = input / rates[unitFrom];
      // Convert from base unit to target unit
      const targetVal = baseVal * rates[unitTo];
      setValTo(parseFloat(targetVal.toFixed(6)).toString());
    }
  };

  useEffect(() => {
    doConvert();
  }, [valFrom, unitFrom, unitTo, tempFrom, tempTo, category]);

  const handleSwap = () => {
    if (category === 'temp') {
      const temp = tempFrom;
      setTempFrom(tempTo);
      setTempTo(temp);
    } else {
      const temp = unitFrom;
      setUnitFrom(unitTo);
      setUnitTo(temp);
    }
  };

  const handleReset = () => {
    setValFrom('1');
  };

  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm border border-stone-100 max-w-xl mx-auto text-left">
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-lg font-bold text-stone-900 flex items-center gap-2">
          <Ruler size={20} className="text-blue-500" />
          Unit Converter
        </h3>
        <button
          onClick={handleReset}
          className="text-stone-400 hover:text-stone-600 p-1.5 hover:bg-stone-50 rounded-lg transition-all"
          title="Reset Input"
        >
          <RefreshCw size={16} />
        </button>
      </div>

      {/* Categories select row */}
      <div className="grid grid-cols-5 gap-1 p-1 bg-stone-100 rounded-xl mb-6 text-[10px] sm:text-xs font-semibold">
        {['length', 'weight', 'area', 'volume', 'temp'].map((cat) => (
          <button
            key={cat}
            onClick={() => setCategory(cat)}
            className={`py-2 px-1 rounded-lg text-center capitalize transition-all ${
              category === cat ? 'bg-white shadow-sm text-blue-600' : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            {cat === 'temp' ? 'Temp' : cat}
          </button>
        ))}
      </div>

      <div className="space-y-4">
        {/* Converter Inputs */}
        <div className="grid grid-cols-1 md:grid-cols-9 gap-4 items-center">
          {/* Source Input Column */}
          <div className="md:col-span-4 space-y-2">
            <label className="block text-xs font-bold text-stone-500 uppercase tracking-wider">Convert From</label>
            <input
              type="number"
              value={valFrom}
              onChange={(e) => setValFrom(e.target.value)}
              className="w-full px-4 py-2.5 bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-sm transition-all"
              placeholder="Enter value"
            />
            {category === 'temp' ? (
              <select
                value={tempFrom}
                onChange={(e) => setTempFrom(e.target.value)}
                className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded-xl text-sm focus:outline-none"
              >
                <option value="c">Celsius (°C)</option>
                <option value="f">Fahrenheit (°F)</option>
                <option value="k">Kelvin (K)</option>
              </select>
            ) : (
              <select
                value={unitFrom}
                onChange={(e) => setUnitFrom(e.target.value)}
                className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded-xl text-sm focus:outline-none"
              >
                {Object.keys(conversionRates[category]).map((unit) => (
                  <option key={unit} value={unit}>
                    {unitLabels[category][unit]}
                  </option>
                ))}
              </select>
            )}
          </div>

          {/* Swap Button Column */}
          <div className="md:col-span-1 flex justify-center pt-4 md:pt-0">
            <button
              onClick={handleSwap}
              className="p-2.5 bg-blue-50 text-blue-600 hover:bg-blue-100/80 active:scale-95 rounded-full transition-all border border-blue-100 shadow-sm"
              title="Swap Units"
            >
              <ArrowLeftRight size={16} className="rotate-90 md:rotate-0" />
            </button>
          </div>

          {/* Target Output Column */}
          <div className="md:col-span-4 space-y-2">
            <label className="block text-xs font-bold text-stone-500 uppercase tracking-wider">Convert To</label>
            <input
              type="text"
              value={valTo}
              readOnly
              className="w-full px-4 py-2.5 bg-stone-100/50 border border-stone-200 rounded-xl text-sm font-semibold text-stone-700 focus:outline-none"
              placeholder="Result"
            />
            {category === 'temp' ? (
              <select
                value={tempTo}
                onChange={(e) => setTempTo(e.target.value)}
                className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded-xl text-sm focus:outline-none"
              >
                <option value="c">Celsius (°C)</option>
                <option value="f">Fahrenheit (°F)</option>
                <option value="k">Kelvin (K)</option>
              </select>
            ) : (
              <select
                value={unitTo}
                onChange={(e) => setUnitTo(e.target.value)}
                className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded-xl text-sm focus:outline-none"
              >
                {Object.keys(conversionRates[category]).map((unit) => (
                  <option key={unit} value={unit}>
                    {unitLabels[category][unit]}
                  </option>
                ))}
              </select>
            )}
          </div>
        </div>

        {/* Small explanation box */}
        {valFrom && valTo && (
          <div className="mt-4 p-3 bg-blue-50/30 border border-blue-100/30 rounded-xl text-center text-xs text-stone-500">
            {valFrom} {category === 'temp' ? tempFrom.toUpperCase() : unitFrom} = <span className="font-bold text-blue-600">{valTo}</span> {category === 'temp' ? tempTo.toUpperCase() : unitTo}
          </div>
        )}
      </div>
    </div>
  );
}
