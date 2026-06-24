import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Shield, Zap, Activity, HelpCircle, Heart } from 'lucide-react';
import { toolsData } from '../../data/tools';
import BmiCalculator from '../functional/BmiCalculator';
import ToolModal from '../ToolModal';

export default function BmiCalculatorPage() {
  const navigate = useNavigate();
  const [selectedTool, setSelectedTool] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const relatedTools = toolsData
    .filter((t) => t.category === 'calculator' && t.id !== 'bmi-calculator')
    .slice(0, 4);

  const handleOpenTool = (tool) => {
    if (tool.route) { navigate(tool.route); return; }
    setSelectedTool(tool);
    setIsModalOpen(true);
  };

  return (
    <div className="bg-brand-beige min-h-screen flex flex-col font-sans">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full pt-8 pb-4">
        <nav className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-stone-500 mb-4">
          <Link to="/" className="hover:text-brand-orange transition-colors">Home</Link>
          <span>/</span>
          <span className="text-stone-700">BMI Calculator</span>
        </nav>
        <Link to="/" className="inline-flex items-center gap-2 text-sm font-bold text-stone-600 hover:text-brand-orange transition-colors group">
          <ArrowLeft size={16} className="group-hover:-translate-x-0.5 transition-transform" />
          <span>Back to All Tools</span>
        </Link>
      </div>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full flex-1 pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
          {/* Left: Tool */}
          <div className="lg:col-span-8 space-y-6 text-left">
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-50 border border-emerald-100 rounded-full text-xs font-bold text-emerald-600 shadow-sm mb-4">
                <Activity size={12} />
                <span>Health & Fitness Metrics</span>
              </div>
              <h1 className="text-3xl sm:text-5xl font-black text-brand-brown font-serif tracking-tight leading-tight">
                BMI Calculator
              </h1>
              <p className="text-stone-500 text-sm sm:text-base mt-2 max-w-xl">
                Calculate your Body Mass Index instantly in metric or imperial units. Get a detailed health assessment, ideal weight range, and personalized recommendations.
              </p>
            </div>
            <div className="bg-white border border-stone-100 rounded-3xl p-2 sm:p-4 shadow-sm">
              <BmiCalculator />
            </div>
          </div>

          {/* Right: Info */}
          <div className="lg:col-span-4 space-y-8 text-left pt-6 lg:pt-16">
            <div className="bg-white border border-stone-100 rounded-3xl p-6 shadow-sm space-y-4">
              <h3 className="text-lg font-bold text-stone-900 font-serif">Why use our BMI Calculator?</h3>
              <div className="space-y-4 text-sm">
                <div className="flex gap-3">
                  <div className="p-1.5 bg-emerald-50 text-emerald-600 rounded-lg shrink-0 h-8 w-8 flex items-center justify-center">
                    <Activity size={16} />
                  </div>
                  <div>
                    <h4 className="font-bold text-stone-800">Dual Unit System</h4>
                    <p className="text-stone-500 text-xs mt-0.5">Switch seamlessly between metric (kg/cm) and imperial (lbs/ft) unit systems.</p>
                  </div>
                </div>
                <div className="flex gap-3">
                  <div className="p-1.5 bg-blue-50 text-blue-600 rounded-lg shrink-0 h-8 w-8 flex items-center justify-center">
                    <Heart size={16} />
                  </div>
                  <div>
                    <h4 className="font-bold text-stone-800">Detailed Health Report</h4>
                    <p className="text-stone-500 text-xs mt-0.5">Get your BMI category, ideal weight range, calories burned estimate, and health tips.</p>
                  </div>
                </div>
                <div className="flex gap-3">
                  <div className="p-1.5 bg-violet-50 text-violet-600 rounded-lg shrink-0 h-8 w-8 flex items-center justify-center">
                    <Zap size={16} />
                  </div>
                  <div>
                    <h4 className="font-bold text-stone-800">Instant Results</h4>
                    <p className="text-stone-500 text-xs mt-0.5">Results update in real-time as you type. No button clicks required.</p>
                  </div>
                </div>
                <div className="flex gap-3">
                  <div className="p-1.5 bg-rose-50 text-rose-600 rounded-lg shrink-0 h-8 w-8 flex items-center justify-center">
                    <Shield size={16} />
                  </div>
                  <div>
                    <h4 className="font-bold text-stone-800">100% Private</h4>
                    <p className="text-stone-500 text-xs mt-0.5">All calculations are done locally. Your health data never leaves your device.</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <h3 className="text-base font-bold text-stone-800 flex items-center gap-1.5">
                <HelpCircle size={18} className="text-stone-400" />
                How to Use:
              </h3>
              <ol className="list-decimal list-inside text-xs sm:text-sm text-stone-500 space-y-2 pl-1.5">
                <li>Choose your preferred unit system (Metric or Imperial).</li>
                <li>Enter your age, gender, height, and weight.</li>
                <li>Instantly see your BMI score, category, and visual gauge.</li>
                <li>Review the ideal weight range and personalized health tips.</li>
              </ol>
            </div>

            <div className="bg-amber-50 border border-amber-100 rounded-2xl p-4 text-xs text-amber-800">
              <p className="font-bold mb-1">⚠️ Disclaimer</p>
              <p className="leading-relaxed opacity-90">BMI is a general screening tool and does not diagnose body fatness or health. Consult a healthcare professional for a full health assessment.</p>
            </div>
          </div>
        </div>

        {/* Related Tools */}
        <div className="mt-16 pt-12 border-t border-stone-200/50 text-left">
          <h3 className="text-xl font-bold text-brand-brown font-serif mb-6">Other Calculator Tools</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
            {relatedTools.map((tool) => (
              <div
                key={tool.id}
                onClick={() => handleOpenTool(tool)}
                className={`group flex flex-col p-5 bg-white border ${tool.colorTheme.border} rounded-2xl shadow-sm hover:shadow-md hover:-translate-y-0.5 cursor-pointer transition-all`}
              >
                <div className={`p-2 rounded-xl ${tool.colorTheme.iconBg} self-start mb-3`}>
                  <Activity size={16} />
                </div>
                <h4 className="text-sm font-bold text-stone-900 group-hover:text-brand-orange transition-colors truncate">{tool.name}</h4>
                <p className="text-stone-500 text-[11px] mt-1 leading-normal line-clamp-2">{tool.description}</p>
              </div>
            ))}
          </div>
        </div>
      </main>

      <ToolModal tool={selectedTool} isOpen={isModalOpen} onClose={() => { setIsModalOpen(false); setSelectedTool(null); }} />
    </div>
  );
}
