import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Shield, Zap, FileText, Lock, HelpCircle, Edit3 } from 'lucide-react';
import { toolsData } from '../../data/tools';
import PdfEditor from '../functional/PdfEditor';
import ToolModal from '../ToolModal';

export default function PdfEditorPage() {
  const navigate = useNavigate();
  const [selectedTool, setSelectedTool] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const relatedTools = toolsData
    .filter((t) => t.category === 'pdf' && t.id !== 'pdf-editor')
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
          <span className="text-stone-700">PDF Editor</span>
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
          {/* Main content area */}
          <div className="lg:col-span-12 space-y-6 text-left">
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-violet-50 border border-violet-100 rounded-full text-xs font-bold text-violet-600 shadow-sm mb-4">
                <Shield size={12} />
                <span>100% Client-Side Processing</span>
              </div>
              <h1 className="text-3xl sm:text-5xl font-black text-brand-brown font-serif tracking-tight leading-tight">
                Professional PDF Editor
              </h1>
              <p className="text-stone-500 text-sm sm:text-base mt-2 max-w-2xl">
                Add text, draw sketches, insert shapes, highlight paragraphs, and place signatures on your PDF files. All processing is secure and runs completely inside your browser.
              </p>
            </div>

            <div className="bg-white border border-stone-100 rounded-3xl p-1 sm:p-2 shadow-sm w-full overflow-hidden">
              <PdfEditor />
            </div>
          </div>
        </div>

        {/* Informative Grid below Editor */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-12 text-left">
          <div className="bg-white border border-stone-100 rounded-3xl p-6 shadow-sm space-y-4">
            <h3 className="text-lg font-bold text-stone-900 font-serif">Why use our PDF Editor?</h3>

            <div className="space-y-4 text-sm">
              <div className="flex gap-3">
                <div className="p-1.5 bg-violet-50 text-violet-600 rounded-lg shrink-0 h-8 w-8 flex items-center justify-center">
                  <Zap size={16} />
                </div>
                <div>
                  <h4 className="font-bold text-stone-800">Cursive Signatures</h4>
                  <p className="text-stone-500 text-xs mt-0.5">
                    Draw your signature, type it in an elegant script font, or upload a PNG image. Drag and scale your signature to fit anywhere on the document.
                  </p>
                </div>
              </div>

              <div className="flex gap-3">
                <div className="p-1.5 bg-emerald-50 text-emerald-600 rounded-lg shrink-0 h-8 w-8 flex items-center justify-center">
                  <Lock size={16} />
                </div>
                <div>
                  <h4 className="font-bold text-stone-800">100% Secure & Sandbox-Based</h4>
                  <p className="text-stone-500 text-xs mt-0.5">
                    We use Web Assembly and local JS engines. None of your PDFs are sent to external servers, protecting highly sensitive documents.
                  </p>
                </div>
              </div>

              <div className="flex gap-3">
                <div className="p-1.5 bg-blue-50 text-blue-600 rounded-lg shrink-0 h-8 w-8 flex items-center justify-center">
                  <Edit3 size={16} />
                </div>
                <div>
                  <h4 className="font-bold text-stone-800">Robust Formatting Tools</h4>
                  <p className="text-stone-500 text-xs mt-0.5">
                    Modify text formatting (size, color, family), highlight sentences, insert shapes, and rotate pages on the fly.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-3 bg-white border border-stone-100 rounded-3xl p-6 shadow-sm">
            <h3 className="text-base font-bold text-stone-800 flex items-center gap-1.5">
              <HelpCircle size={18} className="text-stone-400" />
              How to edit your PDF files:
            </h3>
            <ol className="list-decimal list-inside text-xs sm:text-sm text-stone-500 space-y-2.5 pl-1.5">
              <li>Drag and drop your PDF file into the upload zone, or browse to select it.</li>
              <li>Use the **left sidebar** to view page thumbnails, delete pages, rotate them, or add blank pages.</li>
              <li>Select your tool from the **top floating toolbar**:
                <ul className="list-disc list-inside pl-5 mt-1 space-y-1 text-xs">
                  <li>**Text Tool**: Click anywhere to insert, edit, resize, or color text.</li>
                  <li>**Draw Tool**: Sketch directly on pages with custom pen size and color.</li>
                  <li>**Shape Tool**: Draw rects, circles, lines, or arrow annotations.</li>
                  <li>**Highlight Tool**: Highlight key parts of the pages.</li>
                  <li>**Signature Tool**: Design a signature and place it onto the page.</li>
                </ul>
              </li>
              <li>Click **Download PDF** to compile all edits client-side and download the edited file.</li>
            </ol>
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
