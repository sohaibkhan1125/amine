import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Shield, Zap, Image, Maximize2, HelpCircle } from 'lucide-react';
import { toolsData } from '../../data/tools';
import PhotoResizer from '../functional/PhotoResizer';
import ToolModal from '../ToolModal';

export default function PhotoResizerPage() {
  const navigate = useNavigate();
  const [selectedTool, setSelectedTool] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const relatedTools = toolsData
    .filter((t) => t.category === 'image' && t.id !== 'photo-resizer')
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
          <span className="text-stone-700">Photo Resizer</span>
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
              <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-cyan-50 border border-cyan-100 rounded-full text-xs font-bold text-cyan-600 shadow-sm mb-4">
                <Maximize2 size={12} />
                <span>Professional Resizing</span>
              </div>
              <h1 className="text-3xl sm:text-5xl font-black text-brand-brown font-serif tracking-tight leading-tight">
                Photo Resizer
              </h1>
              <p className="text-stone-500 text-sm sm:text-base mt-2 max-w-xl">
                Resize image dimensions by width, height, or percentage. Lock aspect ratios and output in high-quality formats. All done locally in your browser.
              </p>
            </div>

            <div className="bg-white border border-stone-100 rounded-3xl p-2 sm:p-4 shadow-sm">
              <PhotoResizer tool={{ id: 'photo-resizer', name: 'Photo Resizer' }} />
            </div>
          </div>

          <div className="lg:col-span-5 space-y-8 text-left pt-6 lg:pt-16">
            <div className="bg-white border border-stone-100 rounded-3xl p-6 shadow-sm space-y-4">
              <h3 className="text-lg font-bold text-stone-900 font-serif">Why use our Photo Resizer?</h3>

              <div className="space-y-4 text-sm">
                <div className="flex gap-3">
                  <div className="p-1.5 bg-cyan-50 text-cyan-600 rounded-lg shrink-0 h-8 w-8 flex items-center justify-center">
                    <Maximize2 size={16} />
                  </div>
                  <div>
                    <h4 className="font-bold text-stone-800">Advanced Controls</h4>
                    <p className="text-stone-500 text-xs mt-0.5">Resize by exact pixel dimensions or by scaling percentage. Lock aspect ratio to prevent distortion.</p>
                  </div>
                </div>

                <div className="flex gap-3">
                  <div className="p-1.5 bg-emerald-50 text-emerald-600 rounded-lg shrink-0 h-8 w-8 flex items-center justify-center">
                    <Shield size={16} />
                  </div>
                  <div>
                    <h4 className="font-bold text-stone-800">100% Private</h4>
                    <p className="text-stone-500 text-xs mt-0.5">Images are processed locally inside your browser. No files are uploaded to any server.</p>
                  </div>
                </div>

                <div className="flex gap-3">
                  <div className="p-1.5 bg-fuchsia-50 text-fuchsia-600 rounded-lg shrink-0 h-8 w-8 flex items-center justify-center">
                    <Zap size={16} />
                  </div>
                  <div>
                    <h4 className="font-bold text-stone-800">Instant Processing</h4>
                    <p className="text-stone-500 text-xs mt-0.5">Hardware-accelerated canvas processing makes resizing virtually instantaneous.</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <h3 className="text-base font-bold text-stone-800 flex items-center gap-1.5">
                <HelpCircle size={18} className="text-stone-400" />
                How to Resize an Image:
              </h3>
              <ol className="list-decimal list-inside text-xs sm:text-sm text-stone-500 space-y-2 pl-1.5">
                <li>Upload an image file using drag & drop or click to browse.</li>
                <li>Choose whether to resize by Percentage or Exact Dimensions.</li>
                <li>Adjust width, height, or scale. (Optionally lock the aspect ratio).</li>
                <li>Select the output format (JPEG, PNG, WebP) and quality.</li>
                <li>Click "Resize Image" and download your newly sized photo!</li>
              </ol>
            </div>
          </div>
        </div>

        <div className="mt-16 pt-12 border-t border-stone-200/50 text-left">
          <h3 className="text-xl font-bold text-brand-brown font-serif mb-6">Other Image Utilities You Might Need</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
            {relatedTools.map((tool) => (
              <div
                key={tool.id}
                onClick={() => handleOpenTool(tool)}
                className={`group flex flex-col p-5 bg-white border ${tool.colorTheme.border} rounded-2xl shadow-sm hover:shadow-md hover:-translate-y-0.5 cursor-pointer transition-all`}
              >
                <div className={`p-2 rounded-xl ${tool.colorTheme.iconBg} self-start mb-3`}>
                  <Image size={16} />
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
