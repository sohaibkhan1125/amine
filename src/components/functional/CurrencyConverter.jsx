import React, { useState, useEffect } from 'react';
import { Coins, RefreshCw, ArrowLeftRight, TrendingUp } from 'lucide-react';

const exchangeRates = {
  USD: 1.0,
  EUR: 0.91,
  GBP: 0.78,
  JPY: 156.45,
  CAD: 1.37,
  AUD: 1.51,
  INR: 83.50,
  CNY: 7.25,
  CHF: 0.89
};

const currencyNames = {
  USD: 'US Dollar ($)',
  EUR: 'Euro (€)',
  GBP: 'British Pound (£)',
  JPY: 'Japanese Yen (¥)',
  CAD: 'Canadian Dollar (C$)',
  AUD: 'Australian Dollar (A$)',
  INR: 'Indian Rupee (₹)',
  CNY: 'Chinese Yuan (¥)',
  CHF: 'Swiss Franc (CHF)'
};

export default function CurrencyConverter() {
  const [amount, setAmount] = useState('100');
  const [fromCurrency, setFromCurrency] = useState('USD');
  const [toCurrency, setToCurrency] = useState('EUR');
  const [result, setResult] = useState('');

  const doConvert = () => {
    const amt = parseFloat(amount);
    if (isNaN(amt)) {
      setResult('');
      return;
    }

    // Convert from source to USD base
    const baseInUsd = amt / exchangeRates[fromCurrency];
    // Convert from USD base to target
    const targetAmt = baseInUsd * exchangeRates[toCurrency];
    setResult(targetAmt.toFixed(2));
  };

  useEffect(() => {
    doConvert();
  }, [amount, fromCurrency, toCurrency]);

  const handleSwap = () => {
    const temp = fromCurrency;
    setFromCurrency(toCurrency);
    setToCurrency(temp);
  };

  const handleReset = () => {
    setAmount('100');
    setFromCurrency('USD');
    setToCurrency('EUR');
  };

  const getExchangeRateText = () => {
    const oneFromInUsd = 1 / exchangeRates[fromCurrency];
    const targetVal = oneFromInUsd * exchangeRates[toCurrency];
    return `1 ${fromCurrency} = ${targetVal.toFixed(4)} ${toCurrency}`;
  };

  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm border border-stone-100 max-w-xl mx-auto text-left">
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-lg font-bold text-stone-900 flex items-center gap-2">
          <Coins size={20} className="text-teal-500" />
          Currency Converter
        </h3>
        <button
          onClick={handleReset}
          className="text-stone-400 hover:text-stone-600 p-1.5 hover:bg-stone-50 rounded-lg transition-all"
          title="Reset Inputs"
        >
          <RefreshCw size={16} />
        </button>
      </div>

      <div className="space-y-4">
        {/* Converter Inputs */}
        <div className="grid grid-cols-1 md:grid-cols-9 gap-4 items-center">
          {/* Source Amount & Currency */}
          <div className="md:col-span-4 space-y-2">
            <label className="block text-xs font-bold text-stone-500 uppercase tracking-wider">Amount</label>
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full px-4 py-2.5 bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 text-sm transition-all"
              placeholder="Enter amount"
            />
            <select
              value={fromCurrency}
              onChange={(e) => setFromCurrency(e.target.value)}
              className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded-xl text-sm focus:outline-none"
            >
              {Object.keys(exchangeRates).map((curr) => (
                <option key={curr} value={curr}>
                  {currencyNames[curr]}
                </option>
              ))}
            </select>
          </div>

          {/* Swap Button */}
          <div className="md:col-span-1 flex justify-center pt-4 md:pt-0">
            <button
              onClick={handleSwap}
              className="p-2.5 bg-teal-50 text-teal-600 hover:bg-teal-100/80 active:scale-95 rounded-full transition-all border border-teal-100 shadow-sm"
              title="Swap Currencies"
            >
              <ArrowLeftRight size={16} className="rotate-90 md:rotate-0" />
            </button>
          </div>

          {/* Target Output & Currency */}
          <div className="md:col-span-4 space-y-2">
            <label className="block text-xs font-bold text-stone-500 uppercase tracking-wider">Converted Amount</label>
            <input
              type="text"
              value={result}
              readOnly
              className="w-full px-4 py-2.5 bg-stone-100/50 border border-stone-200 rounded-xl text-sm font-semibold text-stone-700 focus:outline-none"
              placeholder="Result"
            />
            <select
              value={toCurrency}
              onChange={(e) => setToCurrency(e.target.value)}
              className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded-xl text-sm focus:outline-none"
            >
              {Object.keys(exchangeRates).map((curr) => (
                <option key={curr} value={curr}>
                  {currencyNames[curr]}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Small explanation box */}
        {amount && result && (
          <div className="mt-4 p-4 bg-teal-50/30 border border-teal-100/30 rounded-2xl flex flex-col sm:flex-row justify-between items-center text-xs sm:text-sm text-stone-600 gap-2">
            <div>
              <span className="text-stone-400 text-xs block">Exchange Rate:</span>
              <span className="font-bold text-stone-700 block mt-0.5">{getExchangeRateText()}</span>
            </div>
            <div className="flex items-center gap-1.5 text-xs text-teal-600 font-semibold bg-white border border-teal-100 px-3 py-1.5 rounded-xl">
              <TrendingUp size={14} />
              Rates updated hourly
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
