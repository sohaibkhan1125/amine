import React from 'react';
import { X, Lock, Eye, AlertCircle } from 'lucide-react';
import QrGenerator from './functional/QrGenerator';
import BmiCalculator from './functional/BmiCalculator';
import AgeCalculator from './functional/AgeCalculator';
import PercentageCalculator from './functional/PercentageCalculator';
import UnitConverter from './functional/UnitConverter';
import CurrencyConverter from './functional/CurrencyConverter';
import FileToolSimulator from './functional/FileToolSimulator';
export default function ToolModal({ tool, isOpen, onClose }) {
  if (!isOpen || !tool) return null;

  // Render the appropriate component
  const renderToolContent = () => {
    switch (tool.id) {
      case 'qr-code-generator':
        return <QrGenerator />;
      case 'bmi-calculator':
        return <BmiCalculator />;
      case 'age-calculator':
        return <AgeCalculator />;
      case 'percentage-calculator':
        return <PercentageCalculator />;
      case 'unit-converter':
        return <UnitConverter />;
      case 'currency-converter':
        return <CurrencyConverter />;
      default:
        return <FileToolSimulator tool={tool} />;
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
      {/* Backdrop */}
      <div 
        onClick={onClose}
        className="fixed inset-0 bg-brand-brown/30 backdrop-blur-sm transition-opacity duration-300"
      ></div>

      {/* Modal Card */}
      <div className="relative w-full max-w-2xl bg-white border border-stone-100 rounded-3xl shadow-2xl z-10 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        
        {/* Modal Header */}
        <div className="flex justify-between items-start p-6 pb-4 border-b border-stone-100">
          <div className="flex gap-4 text-left">
            <div className={`p-2.5 rounded-2xl ${tool.colorTheme.iconBg} flex items-center justify-center w-12 h-12 shadow-sm`}>
              {/* Dynamic icon load - We will import icon dynamically or render placeholder if not matching */}
              <span className="font-bold text-lg">{tool.name.charAt(0)}</span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-bold text-stone-900 font-serif leading-tight">{tool.name}</h2>
                <span className="px-2 py-0.5 bg-stone-100 text-stone-500 rounded-md text-[10px] font-bold uppercase tracking-wider">
                  {tool.category}
                </span>
              </div>
              <p className="text-stone-500 text-xs sm:text-sm mt-1 max-w-md">{tool.description}</p>
            </div>
          </div>

          <button 
            onClick={onClose}
            className="p-1.5 hover:bg-stone-50 text-stone-400 hover:text-stone-700 rounded-xl transition-all"
            aria-label="Close modal"
          >
            <X size={20} />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 bg-stone-50/50 max-h-[75vh] overflow-y-auto">
          {renderToolContent()}
        </div>

        {/* Modal Footer (Security Badge) */}
        <div className="bg-white border-t border-stone-100 px-6 py-4 flex flex-col sm:flex-row justify-between items-center gap-3 text-xs text-stone-400">
          <div className="flex items-center gap-1.5 font-medium">
            <Lock size={14} className="text-emerald-500" />
            <span>Secure connection. Files are processed entirely client-side.</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Eye size={14} />
            <span>No data leaves your device.</span>
          </div>
        </div>

      </div>
    </div>
  );
}
