import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Shield, Zap, FileText, Lock, HelpCircle } from 'lucide-react';
import { toolsData } from '../../data/tools';
import PdfToJpg from '../functional/PdfToJpg';
import ToolModal from '../ToolModal';

export default function PdfToJpgPage() {
  const navigate = useNavigate();
  const [selectedTool, setSelectedTool] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const relatedTools = toolsData
    .filter((t) => t.category === 'pdf' && t.id !== 'pdf-to-jpg')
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
          <span className="text-stone-700">PDF to JPG</span>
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
              <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-pink-50 border border-pink-100 rounded-full text-xs font-bold text-pink-600 shadow-sm mb-4">
                <Shield size={12} />
                <span>Secure API Processing</span>
              </div>
              <h1 className="text-3xl sm:text-5xl font-black text-brand-brown font-serif tracking-tight leading-tight">
                Convert PDF to JPG
              </h1>
              <p className="text-stone-500 text-sm sm:text-base mt-2 max-w-xl">
                Convert every page of your PDF into a separate high-quality JPG image. Preview all pages instantly and download them individually or all at once.
              </p>
            </div>

            <div className="bg-white border border-stone-100 rounded-3xl p-2 sm:p-4 shadow-sm">
              <PdfToJpg />
            </div>
          </div>

          {/* Right — benefits + instructions */}
          <div className="lg:col-span-5 space-y-8 text-left pt-6 lg:pt-16">
            <div className="bg-white border border-stone-100 rounded-3xl p-6 shadow-sm space-y-4">
              <h3 className="text-lg font-bold text-stone-900 font-serif">
                Why use our PDF to JPG converter?
              </h3>

              <div className="space-y-4 text-sm">
                <div className="flex gap-3">
                  <div className="p-1.5 bg-pink-50 text-pink-600 rounded-lg shrink-0 h-8 w-8 flex items-center justify-center">
                    <Zap size={16} />
                  </div>
                  <div>
                    <h4 className="font-bold text-stone-800">High-Resolution Output</h4>
                    <p className="text-stone-500 text-xs mt-0.5">
                      Renders each PDF page at full resolution — ideal for presentations, thumbnails, social sharing, and archiving.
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
                      All files are handled over encrypted SSL connections. Your documents are never stored or indexed after conversion.
                    </p>
                  </div>
                </div>

                <div className="flex gap-3">
                  <div className="p-1.5 bg-blue-50 text-blue-600 rounded-lg shrink-0 h-8 w-8 flex items-center justify-center">
                    <FileText size={16} />
                  </div>
                  <div>
                    <h4 className="font-bold text-stone-800">Preview Before Download</h4>
                    <p className="text-stone-500 text-xs mt-0.5">
                      See a thumbnail grid of all converted pages before you download — pick individual images or grab them all in one click.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <h3 className="text-base font-bold text-stone-800 flex items-center gap-1.5">
                <HelpCircle size={18} className="text-stone-400" />
                How to convert PDF pages to JPG:
              </h3>
              <ol className="list-decimal list-inside text-xs sm:text-sm text-stone-500 space-y-2 pl-1.5">
                <li>Drag and drop your PDF file into the upload zone, or click to browse.</li>
                <li>Verify the file name and size are displayed correctly.</li>
                <li>Click the <strong>Convert to JPG Now</strong> button to begin processing.</li>
                <li>Preview the generated image thumbnails, then download individual pages or use <strong>Download All</strong>.</li>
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
