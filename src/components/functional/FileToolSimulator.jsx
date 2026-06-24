import React, { useState, useRef } from 'react';
import { Upload, File, CheckCircle2, Download, AlertCircle, RefreshCw } from 'lucide-react';

export default function FileToolSimulator({ tool }) {
  const [dragActive, setDragActive] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [status, setStatus] = useState('idle'); // idle, loading, success, error
  const [progress, setProgress] = useState(0);
  const fileInputRef = useRef(null);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const processFile = (file) => {
    setSelectedFile({
      name: file.name,
      size: (file.size / (1024 * 1024)).toFixed(2) + ' MB',
      type: file.type || 'Unknown File type'
    });
    setStatus('idle');
    setProgress(0);
  };

  const runSimulation = () => {
    if (!selectedFile) return;
    setStatus('loading');
    setProgress(0);

    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setStatus('success');
          return 100;
        }
        return prev + 10;
      });
    }, 200);
  };

  const handleReset = () => {
    setSelectedFile(null);
    setStatus('idle');
    setProgress(0);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const onButtonClick = () => {
    fileInputRef.current.click();
  };

  // Custom labels depending on what tool is selected
  const getToolActionLabel = () => {
    if (tool.id.includes('compress')) return 'Compress';
    if (tool.id.includes('merge')) return 'Merge Files';
    if (tool.id.includes('split')) return 'Split PDF';
    if (tool.id.includes('delete')) return 'Remove Pages';
    if (tool.id.includes('rotate')) return 'Rotate PDF';
    if (tool.id.includes('remove')) return 'Remove Background';
    if (tool.id.includes('resize')) return 'Resize Image';
    if (tool.id.includes('to-')) {
      const parts = tool.name.split(' to ');
      return `Convert to ${parts[1] || 'Format'}`;
    }
    return 'Process File';
  };

  const getSimulatedResult = () => {
    const origName = selectedFile ? selectedFile.name : 'file';
    const baseName = origName.substring(0, origName.lastIndexOf('.')) || origName;
    
    switch (tool.id) {
      case 'compress-pdf':
        return {
          title: 'PDF Compressed Successfully!',
          details: 'File size reduced by 73%',
          stats: 'Original: ' + selectedFile.size + ' → Compressed: ' + (parseFloat(selectedFile.size) * 0.27).toFixed(2) + ' MB',
          downloadName: `${baseName}-compressed.pdf`
        };
      case 'merge-pdf':
        return {
          title: 'PDFs Merged Successfully!',
          details: 'Combined 2 documents into 1 file',
          stats: 'Merged File size: ' + (parseFloat(selectedFile.size) * 1.5).toFixed(2) + ' MB',
          downloadName: `${baseName}-merged.pdf`
        };
      case 'pdf-to-word':
        return {
          title: 'PDF Converted to Word!',
          details: 'Full layout and text format preserved',
          stats: 'Created edit-ready Word Document',
          downloadName: `${baseName}.docx`
        };
      case 'images-to-pdf':
        return {
          title: 'Images Converted to PDF!',
          details: 'Packed images into structured PDF file',
          stats: 'Output Size: ' + selectedFile.size,
          downloadName: `${baseName}.pdf`
        };
      case 'word-to-pdf':
        return {
          title: 'Word Document Converted to PDF!',
          details: 'Exported document layouts cleanly to vector PDF',
          stats: 'Output Size: ' + selectedFile.size,
          downloadName: `${baseName}.pdf`
        };
      case 'split-pdf':
        return {
          title: 'PDF Split Completed!',
          details: 'Extracted selected page ranges successfully',
          stats: 'Created zip containing individual PDF pages',
          downloadName: `${baseName}-pages.zip`
        };
      case 'pdf-to-jpg':
        return {
          title: 'PDF Pages Exported to JPG!',
          details: 'Rendered all pages into high-resolution JPG images',
          stats: 'Extracted individual images in ZIP folder',
          downloadName: `${baseName}-images.zip`
        };
      case 'delete-pdf-pages':
        return {
          title: 'PDF Pages Removed!',
          details: 'Cleaned target pages from document',
          stats: 'Output Size: ' + (parseFloat(selectedFile.size) * 0.8).toFixed(2) + ' MB',
          downloadName: `${baseName}-cleaned.pdf`
        };
      case 'pdf-editor':
        return {
          title: 'PDF Edits Saved!',
          details: 'Applied custom annotations, text overlays and forms',
          stats: 'Saved with secure client-side signing',
          downloadName: `${baseName}-edited.pdf`
        };
      case 'pdf-to-text':
        return {
          title: 'Text Extraction Complete!',
          details: 'Parsed ASCII text characters successfully',
          stats: 'Extracted 12,450 words in TXT format',
          downloadName: `${baseName}.txt`
        };
      case 'rotate-pdf':
        return {
          title: 'PDF Pages Rotated!',
          details: 'Successfully rotated pages 90° Clockwise',
          stats: 'All pages set to requested landscape layout',
          downloadName: `${baseName}-rotated.pdf`
        };
      case 'pdf-to-excel':
        return {
          title: 'PDF Tables Converted to Excel!',
          details: 'Parsed grids and lines into workbook structure',
          stats: 'Created sheets for tables found on 4 pages',
          downloadName: `${baseName}.xlsx`
        };
      case 'background-remover':
        return {
          title: 'Background Removed!',
          details: 'Detected foreground subject and removed background',
          stats: 'Created transparent alpha PNG graphic',
          downloadName: `${baseName}-transparent.png`
        };
      case 'photo-resizer':
        return {
          title: 'Image Resized Successfully!',
          details: 'Dimensions updated matching targeted width & height',
          stats: 'Resized aspect ratio maintained',
          downloadName: `${baseName}-resized.png`
        };
      case 'image-compressor':
        return {
          title: 'Image Compressed!',
          details: 'Re-encoded color grids to save file space',
          stats: 'Original: ' + selectedFile.size + ' → Compressed: ' + (parseFloat(selectedFile.size) * 0.35).toFixed(2) + ' MB (65% saved)',
          downloadName: `${baseName}-compressed.png`
        };
      case 'jpg-to-png':
        return {
          title: 'JPG Converted to PNG!',
          details: 'Successfully wrapped image data in PNG metadata wrapper',
          stats: 'Output Size: ' + selectedFile.size,
          downloadName: `${baseName}.png`
        };
      case 'gif-to-jpg':
        return {
          title: 'GIF Converted to JPG!',
          details: 'Extracted active keyframe into static JPG image',
          stats: 'Output Size: ' + (parseFloat(selectedFile.size) * 0.4).toFixed(2) + ' MB',
          downloadName: `${baseName}.jpg`
        };
      default:
        return {
          title: 'Processing Completed!',
          details: 'File processed successfully',
          stats: 'Output size matches source',
          downloadName: `processed-${origName}`
        };
    }
  };

  const resultData = status === 'success' ? getSimulatedResult() : null;

  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm border border-stone-100 max-w-xl mx-auto text-left">
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-lg font-bold text-stone-900 flex items-center gap-2">
          <File size={20} className="text-stone-500" />
          {tool.name}
        </h3>
        {selectedFile && (
          <button
            onClick={handleReset}
            className="text-stone-400 hover:text-stone-600 p-1.5 hover:bg-stone-50 rounded-lg transition-all"
            title="Start Over"
          >
            <RefreshCw size={16} />
          </button>
        )}
      </div>

      {status === 'idle' && !selectedFile && (
        <form
          onDragEnter={handleDrag}
          onDragOver={handleDrag}
          onDragLeave={handleDrag}
          onDrop={handleDrop}
          onClick={onButtonClick}
          className={`border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all ${
            dragActive
              ? 'border-brand-orange bg-brand-cream/20'
              : 'border-stone-200 bg-stone-50/50 hover:bg-stone-50'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            className="hidden"
            onChange={handleChange}
            accept={tool.category === 'pdf' ? '.pdf' : 'image/*'}
          />
          <div className="flex flex-col items-center gap-3">
            <div className="p-4 bg-white shadow-sm border border-stone-100 rounded-2xl text-stone-400">
              <Upload size={32} className="stroke-1" />
            </div>
            <div>
              <span className="text-sm font-semibold text-stone-700 block">
                Drag and drop your file here
              </span>
              <span className="text-xs text-stone-400 mt-1 block">
                or click to browse from your device
              </span>
            </div>
            <div className="px-3 py-1 bg-stone-100 rounded-lg text-[10px] text-stone-500 font-bold uppercase tracking-wider mt-2">
              {tool.category === 'pdf' ? 'PDF files only' : 'Supports JPG, PNG, GIF, WebP'}
            </div>
          </div>
        </form>
      )}

      {selectedFile && status === 'idle' && (
        <div className="space-y-6">
          <div className="p-4 bg-stone-50 border border-stone-100 rounded-2xl flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-white shadow-sm border border-stone-100 rounded-xl text-brand-orange">
                <File size={24} />
              </div>
              <div className="max-w-[280px] sm:max-w-[340px]">
                <span className="font-bold text-stone-800 text-sm block truncate">
                  {selectedFile.name}
                </span>
                <span className="text-stone-400 text-xs mt-0.5 block">
                  Size: {selectedFile.size} • {selectedFile.type}
                </span>
              </div>
            </div>
          </div>

          <button
            onClick={runSimulation}
            className="flex items-center justify-center gap-2 w-full py-3 px-4 bg-brand-orange hover:bg-brand-orange/95 text-white rounded-xl font-bold text-sm shadow-md shadow-brand-orange/10 hover:shadow-lg hover:shadow-brand-orange/20 active:scale-[0.98] transition-all"
          >
            {getToolActionLabel()}
          </button>
        </div>
      )}

      {status === 'loading' && (
        <div className="py-8 text-center space-y-4">
          <div className="w-16 h-16 border-4 border-brand-orange/20 border-t-brand-orange rounded-full animate-spin mx-auto"></div>
          <div>
            <span className="text-sm font-semibold text-stone-700 block">
              {getToolActionLabel()} in progress...
            </span>
            <span className="text-xs text-stone-400 mt-1 block">
              {progress}% complete
            </span>
          </div>
          <div className="max-w-xs mx-auto bg-stone-100 rounded-full h-1.5 overflow-hidden">
            <div
              className="bg-brand-orange h-full rounded-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            ></div>
          </div>
        </div>
      )}

      {status === 'success' && resultData && (
        <div className="space-y-6">
          <div className="p-5 bg-emerald-50/50 border border-emerald-100/50 rounded-2xl flex flex-col sm:flex-row items-center sm:items-start gap-4 text-center sm:text-left">
            <div className="p-2.5 bg-emerald-100 text-emerald-600 rounded-2xl">
              <CheckCircle2 size={24} />
            </div>
            <div className="space-y-1 flex-1">
              <span className="text-base font-bold text-stone-800 block">
                {resultData.title}
              </span>
              <span className="text-stone-500 text-xs sm:text-sm block">
                {resultData.details}
              </span>
              <span className="text-[11px] text-stone-400 block font-medium uppercase tracking-wider pt-1">
                {resultData.stats}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={handleReset}
              className="py-2.5 px-4 bg-stone-50 hover:bg-stone-100 border border-stone-200 text-stone-600 font-semibold text-sm rounded-xl transition-all text-center"
            >
              Convert Another
            </button>
            <a
              href="#"
              onClick={(e) => {
                e.preventDefault();
                alert(`Mock download triggered for: ${resultData.downloadName}`);
              }}
              className="flex items-center justify-center gap-1.5 py-2.5 px-4 bg-brand-orange hover:bg-brand-orange/95 text-white font-bold text-sm rounded-xl shadow-sm transition-all text-center"
            >
              <Download size={16} />
              Download
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
