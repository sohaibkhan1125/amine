import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Shield, Zap, FileText, Lock, HelpCircle } from 'lucide-react';
import { toolsData } from '../../data/tools';
import ImagesToPdf from '../functional/ImagesToPdf';
import ToolModal from '../ToolModal';

export default function ImagesToPdfPage() {
  const navigate = useNavigate();
  const [selectedTool, setSelectedTool] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const relatedTools = toolsData
    .filter((t) => t.category === 'pdf' && t.id !== 'images-to-pdf')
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
          <Link to="/" className="hover:text-brand-orange transition-colors">
            Home
          </Link>
          <span>/</span>
          <span className="text-stone-700">Images to PDF</span>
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
          <div className="lg:col-span-7 space-y-6 text-left">
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-50 border border-emerald-100 rounded-full text-xs font-bold text-emerald-600 shadow-sm mb-4">
                <Shield size={12} />
                <span>Secure API Conversion</span>
              </div>
              <h1 className="text-3xl sm:text-5xl font-black text-brand-brown font-serif tracking-tight leading-tight">
                Convert Images to PDF
              </h1>
              <p className="text-stone-500 text-sm sm:text-base mt-2 max-w-xl">
                Convert JPG, PNG, and WebP images into a single high-quality PDF document. Rearrange pages easily and compile your files in seconds.
              </p>
            </div>

            <div className="bg-white border border-stone-100 rounded-3xl p-2 sm:p-4 shadow-sm">
              <ImagesToPdf />
            </div>
          </div>

          <div className="lg:col-span-5 space-y-8 text-left pt-6 lg:pt-16">
            <div className="bg-white border border-stone-100 rounded-3xl p-6 shadow-sm space-y-4">
              <h3 className="text-lg font-bold text-stone-900 font-serif">Why use our Image to PDF converter?</h3>

              <div className="space-y-4 text-sm">
                <div className="flex gap-3">
                  <div className="p-1.5 bg-emerald-50 text-emerald-600 rounded-lg shrink-0 h-8 w-8 flex items-center justify-center">
                    <Zap size={16} />
                  </div>
                  <div>
                    <h4 className="font-bold text-stone-800">Quick Compilation</h4>
                    <p className="text-stone-500 text-xs mt-0.5">Renders high-resolution image packages into structured PDF pages with minimal compression losses.</p>
                  </div>
                </div>

                <div className="flex gap-3">
                  <div className="p-1.5 bg-emerald-50 text-emerald-600 rounded-lg shrink-0 h-8 w-8 flex items-center justify-center">
                    <Lock size={16} />
                  </div>
                  <div>
                    <h4 className="font-bold text-stone-800">Secure Processing</h4>
                    <p className="text-stone-500 text-xs mt-0.5">All files are processed under SSL-encrypted endpoints. We value your privacy and do not keep files after conversion.</p>
                  </div>
                </div>

                <div className="flex gap-3">
                  <div className="p-1.5 bg-blue-50 text-blue-600 rounded-lg shrink-0 h-8 w-8 flex items-center justify-center">
                    <FileText size={16} />
                  </div>
                  <div>
                    <h4 className="font-bold text-stone-800">Flexible Page Ordering</h4>
                    <p className="text-stone-500 text-xs mt-0.5">Rearrange the pagination index or add/delete elements in the upload queue on the fly before generating the output.</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <h3 className="text-base font-bold text-stone-800 flex items-center gap-1.5">
                <HelpCircle size={18} className="text-stone-400" />
                How to convert images to PDF:
              </h3>
              <ol className="list-decimal list-inside text-xs sm:text-sm text-stone-500 space-y-2 pl-1.5">
                <li>Drag and drop your image files into the upload container, or select them from local directories.</li>
                <li>Rearrange the order of the images using the Move Up and Move Down buttons as needed.</li>
                <li>Click the Convert to PDF Now button to launch the API service.</li>
                <li>Wait a few seconds for the status bar, and then click Download PDF to save your unified document.</li>
              </ol>
            </div>
          </div>
        </div>

        <div className="mt-16 pt-12 border-t border-stone-200/50 text-left">
          <h3 className="text-xl font-bold text-brand-brown font-serif mb-6">Other PDF Utilities You Might Need</h3>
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
