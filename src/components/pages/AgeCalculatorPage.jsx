import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Shield, Zap, Calendar, Clock, HelpCircle } from 'lucide-react';
import { toolsData } from '../../data/tools';
import AgeCalculator from '../functional/AgeCalculator';
import ToolModal from '../ToolModal';

export default function AgeCalculatorPage() {
  const navigate = useNavigate();
  const [selectedTool, setSelectedTool] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const relatedTools = toolsData
    .filter((t) => t.category === 'calculator' && t.id !== 'age-calculator')
    .slice(0, 4);

  const handleOpenTool = (tool) => {
    if (tool.route) {
      navigate(tool.route);
      return;
    }
    setSelectedTool(tool);
    setIsModalOpen(true);
  };

  return (
    <div className="bg-brand-beige min-h-screen flex flex-col font-sans">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full pt-8 pb-4">
        <nav className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-stone-500 mb-4">
          <Link to="/" className="hover:text-brand-orange transition-colors">Home</Link>
          <span>/</span>
          <span className="text-stone-700">Age Calculator</span>
        </nav>
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm font-bold text-stone-600 hover:text-brand-orange transition-colors group"
        >
          <ArrowLeft size={16} className="group-hover:-translate-x-0.5 transition-transform" />
          <span>Back to All Tools</span>
        </Link>
      </div>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full flex-1 pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
          {/* Left: Tool */}
          <div className="lg:col-span-8 space-y-6 text-left">
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-red-50 border border-red-100 rounded-full text-xs font-bold text-red-600 shadow-sm mb-4">
                <Calendar size={12} />
                <span>Precise Date Mathematics</span>
              </div>
              <h1 className="text-3xl sm:text-5xl font-black text-brand-brown font-serif tracking-tight leading-tight">
                Age Calculator
              </h1>
              <p className="text-stone-500 text-sm sm:text-base mt-2 max-w-xl">
                Calculate your exact age down to minutes, discover upcoming birthday countdowns, life milestones, and much more.
              </p>
            </div>

            <div className="bg-white border border-stone-100 rounded-3xl p-2 sm:p-4 shadow-sm">
              <AgeCalculator />
            </div>
          </div>

          {/* Right: Info */}
          <div className="lg:col-span-4 space-y-8 text-left pt-6 lg:pt-16">
            <div className="bg-white border border-stone-100 rounded-3xl p-6 shadow-sm space-y-4">
              <h3 className="text-lg font-bold text-stone-900 font-serif">Why use our Age Calculator?</h3>
              <div className="space-y-4 text-sm">
                <div className="flex gap-3">
                  <div className="p-1.5 bg-red-50 text-red-600 rounded-lg shrink-0 h-8 w-8 flex items-center justify-center">
                    <Calendar size={16} />
                  </div>
                  <div>
                    <h4 className="font-bold text-stone-800">Ultra-Precise Breakdown</h4>
                    <p className="text-stone-500 text-xs mt-0.5">Get your exact age in years, months, days, hours, and even minutes with complete accuracy.</p>
                  </div>
                </div>
                <div className="flex gap-3">
                  <div className="p-1.5 bg-emerald-50 text-emerald-600 rounded-lg shrink-0 h-8 w-8 flex items-center justify-center">
                    <Clock size={16} />
                  </div>
                  <div>
                    <h4 className="font-bold text-stone-800">Birthday Countdown</h4>
                    <p className="text-stone-500 text-xs mt-0.5">Always know how many days remain until your next birthday and what day of the week it falls on.</p>
                  </div>
                </div>
                <div className="flex gap-3">
                  <div className="p-1.5 bg-violet-50 text-violet-600 rounded-lg shrink-0 h-8 w-8 flex items-center justify-center">
                    <Zap size={16} />
                  </div>
                  <div>
                    <h4 className="font-bold text-stone-800">Life Milestones</h4>
                    <p className="text-stone-500 text-xs mt-0.5">Discover exciting milestones — like the exact date you turn 10,000 days or 1 billion seconds old!</p>
                  </div>
                </div>
                <div className="flex gap-3">
                  <div className="p-1.5 bg-blue-50 text-blue-600 rounded-lg shrink-0 h-8 w-8 flex items-center justify-center">
                    <Shield size={16} />
                  </div>
                  <div>
                    <h4 className="font-bold text-stone-800">100% Private</h4>
                    <p className="text-stone-500 text-xs mt-0.5">All calculations run entirely in your browser. Your birthdate is never shared or stored anywhere.</p>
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
                <li>Enter your Date of Birth using the date picker.</li>
                <li>Optionally toggle "Include Time" for exact hour & minute precision.</li>
                <li>Choose to calculate up to "Today" or a specific comparison date.</li>
                <li>Instantly see your complete age breakdown, countdown, and life milestones!</li>
              </ol>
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
                  <Calendar size={16} />
                </div>
                <h4 className="text-sm font-bold text-stone-900 group-hover:text-brand-orange transition-colors truncate">
                  {tool.name}
                </h4>
                <p className="text-stone-500 text-[11px] mt-1 leading-normal line-clamp-2">
                  {tool.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </main>

      <ToolModal
        tool={selectedTool}
        isOpen={isModalOpen}
        onClose={() => { setIsModalOpen(false); setSelectedTool(null); }}
      />
    </div>
  );
}
