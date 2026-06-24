import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Shield, Zap, FileText, Lock, HelpCircle } from 'lucide-react';
import { toolsData } from '../../data/tools';
import SplitPdf from '../functional/SplitPdf';
import ToolModal from '../ToolModal';

export default function SplitPdfPage() {
  const navigate = useNavigate();
  const [selectedTool, setSelectedTool] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const relatedTools = toolsData
    .filter((t) => t.category === 'pdf' && t.id !== 'split-pdf')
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
      {/* Breadcrumb + back link */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full pt-8 pb-4">
        <nav className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-stone-500 mb-4">
          <Link to="/" className="hover:text-brand-orange transition-colors">
            Home
          </Link>
          <span>/</span>
          <span className="text-stone-700">Split PDF</span>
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
          {/* Left — hero + tool */}
          <div className="lg:col-span-7 space-y-6 text-left">
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-indigo-50 border border-indigo-100 rounded-full text-xs font-bold text-indigo-600 shadow-sm mb-4">
                <Shield size={12} />
                <span>Secure API Processing</span>
              </div>
              <h1 className="text-3xl sm:text-5xl font-black text-brand-brown font-serif tracking-tight leading-tight">
                Split PDF Document
              </h1>
              <p className="text-stone-500 text-sm sm:text-base mt-2 max-w-xl">
                Separate every page of your PDF into individual files with one click. Download all pages together or pick just the pages you need.
              </p>
            </div>

            <div className="bg-white border border-stone-100 rounded-3xl p-2 sm:p-4 shadow-sm">
              <SplitPdf />
            </div>
          </div>

          {/* Right — benefits + instructions */}
          <div className="lg:col-span-5 space-y-8 text-left pt-6 lg:pt-16">
            <div className="bg-white border border-stone-100 rounded-3xl p-6 shadow-sm space-y-4">
              <h3 className="text-lg font-bold text-stone-900 font-serif">
                Why use our PDF Splitter?
              </h3>

              <div className="space-y-4 text-sm">
                <div className="flex gap-3">
                  <div className="p-1.5 bg-indigo-50 text-indigo-600 rounded-lg shrink-0 h-8 w-8 flex items-center justify-center">
                    <Zap size={16} />
                  </div>
                  <div>
                    <h4 className="font-bold text-stone-800">Instant Page Extraction</h4>
                    <p className="text-stone-500 text-xs mt-0.5">
                      Splits multi-page PDFs into individually downloadable files in seconds, preserving each page's fonts, images, and vector content.
                    </p>
                  </div>
                </div>

                <div className="flex gap-3">
                  <div className="p-1.5 bg-emerald-50 text-emerald-600 rounded-lg shrink-0 h-8 w-8 flex items-center justify-center">
                    <Lock size={16} />
                  </div>
                  <div>
                    <h4 className="font-bold text-stone-800">Secure Processing</h4>
                    <p className="text-stone-500 text-xs mt-0.5">
                      Files are sent over encrypted SSL requests and are not stored, indexed, or shared on the server after conversion.
                    </p>
                  </div>
                </div>

                <div className="flex gap-3">
                  <div className="p-1.5 bg-purple-50 text-purple-600 rounded-lg shrink-0 h-8 w-8 flex items-center justify-center">
                    <FileText size={16} />
                  </div>
                  <div>
                    <h4 className="font-bold text-stone-800">Download All or Per Page</h4>
                    <p className="text-stone-500 text-xs mt-0.5">
                      Get each page as a separate PDF file, download them all in one click, or grab only the specific pages you require.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <h3 className="text-base font-bold text-stone-800 flex items-center gap-1.5">
                <HelpCircle size={18} className="text-stone-400" />
                How to split your PDF:
              </h3>
              <ol className="list-decimal list-inside text-xs sm:text-sm text-stone-500 space-y-2 pl-1.5">
                <li>Drag and drop your PDF file into the upload zone, or select it from your device.</li>
                <li>Wait for the file information to load — file name and size will appear.</li>
                <li>Click the <strong>Split PDF Now</strong> button to send it to ConvertAPI.</li>
                <li>Once complete, each page is listed individually. Download them one by one, or use <strong>Download All</strong> to grab everything at once.</li>
              </ol>
            </div>
          </div>
        </div>

        {/* Related tools */}
        <div className="mt-16 pt-12 border-t border-stone-200/50 text-left">
          <h3 className="text-xl font-bold text-brand-brown font-serif mb-6">
            Other PDF Utilities You Might Need
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
            {relatedTools.map((tool) => (
              <div
                key={tool.id}
                onClick={() => handleOpenTool(tool)}
                className={`group flex flex-col p-5 bg-white border ${tool.colorTheme.border} rounded-2xl shadow-sm hover:shadow-md hover:-translate-y-0.5 cursor-pointer transition-all`}
              >
                <div className={`p-2 rounded-xl ${tool.colorTheme.iconBg} self-start mb-3`}>
                  <FileText size={16} />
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
        onClose={() => {
          setIsModalOpen(false);
          setSelectedTool(null);
        }}
      />
    </div>
  );
}
