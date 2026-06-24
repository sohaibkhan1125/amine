import React, { useState, useRef } from 'react';
import {
  Upload,
  File,
  CheckCircle2,
  Download,
  AlertCircle,
  RefreshCw,
  Image as ImageIcon,
} from 'lucide-react';
import { convertPdfToJpgViaConvertApi, validatePdfFile } from '../../utils/convertApi';

const formatSize = (bytes) => {
  if (!bytes) return '—';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
  return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
};

export default function PdfToJpg() {
  const [dragActive, setDragActive] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [rawFile, setRawFile] = useState(null);
  const [status, setStatus] = useState('idle'); // idle, loading, success, error
  const [errorMessage, setErrorMessage] = useState('');
  const [progressMsg, setProgressMsg] = useState('');
  const [jpgPages, setJpgPages] = useState([]);
  const [downloadingAll, setDownloadingAll] = useState(false);
  const fileInputRef = useRef(null);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') setDragActive(true);
    else if (e.type === 'dragleave') setDragActive(false);
  };

  const handleDrop = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      await setupFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = async (e) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      await setupFile(e.target.files[0]);
    }
  };

  const setupFile = async (file) => {
    const looksLikePdf =
      file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');

    if (!looksLikePdf) {
      showError('Please upload a valid PDF document.');
      return;
    }

    const isValidPdf = await validatePdfFile(file);
    if (!isValidPdf) {
      showError('The selected file is not a valid PDF document.');
      return;
    }

    setRawFile(file);
    setSelectedFile({
      name: file.name,
      sizeBytes: file.size,
      sizeStr: formatSize(file.size),
    });
    setStatus('idle');
    setJpgPages([]);
    setErrorMessage('');
  };

  const showError = (msg) => {
    setErrorMessage(msg);
    setStatus('error');
  };

  const convertPdfApi = async () => {
    if (!rawFile) return;
    setStatus('loading');
    setProgressMsg('Uploading PDF to ConvertAPI...');

    try {
      const stages = [
        'Uploading PDF to ConvertAPI...',
        'Reading page dimensions and layers...',
        'Rendering vector content to raster...',
        'Encoding JPEG image streams...',
        'Finalizing JPG output files...',
      ];
      let stageIdx = 0;
      const interval = setInterval(() => {
        if (stageIdx < stages.length - 1) {
          stageIdx++;
          setProgressMsg(stages[stageIdx]);
        }
      }, 1500);

      const pages = await convertPdfToJpgViaConvertApi(rawFile);
      clearInterval(interval);
      setJpgPages(pages);
      setStatus('success');
    } catch (error) {
      showError(error.message || 'An error occurred during PDF to JPG conversion.');
    }
  };

  const downloadPage = async (page) => {
    try {
      const res = await fetch(page.fileUrl);
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = page.fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch {
      window.open(page.fileUrl, '_blank');
    }
  };

  const downloadAll = async () => {
    setDownloadingAll(true);
    for (const page of jpgPages) {
      await downloadPage(page);
      await new Promise((r) => setTimeout(r, 400));
    }
    setDownloadingAll(false);
  };

  const handleReset = () => {
    setSelectedFile(null);
    setRawFile(null);
    setJpgPages([]);
    setStatus('idle');
    setErrorMessage('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm border border-stone-100 max-w-xl mx-auto text-left">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-lg font-bold text-stone-900 flex items-center gap-2">
          <ImageIcon size={20} className="text-pink-500" />
          Real-Time PDF to JPG Converter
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

      {/* Drop Zone */}
      {status === 'idle' && !selectedFile && (
        <form
          onDragEnter={handleDrag}
          onDragOver={handleDrag}
          onDragLeave={handleDrag}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current.click()}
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
            accept=".pdf,application/pdf"
          />
          <div className="flex flex-col items-center gap-3">
            <div className="p-4 bg-white shadow-sm border border-stone-100 rounded-2xl text-stone-400">
              <Upload size={32} className="stroke-1" />
            </div>
            <div>
              <span className="text-sm font-semibold text-stone-700 block">
                Drag and drop your PDF here
              </span>
              <span className="text-xs text-stone-400 mt-1 block">
                or click to browse files
              </span>
            </div>
            <div className="px-3 py-1 bg-pink-50 rounded-lg text-[10px] text-pink-600 font-bold uppercase tracking-wider mt-2">
              PDF files only
            </div>
          </div>
        </form>
      )}

      {/* File Ready — idle with file */}
      {selectedFile && status === 'idle' && (
        <div className="space-y-6">
          <div className="p-4 bg-stone-50 border border-stone-100 rounded-2xl flex items-center gap-3">
            <div className="p-3 bg-white shadow-sm border border-stone-100 rounded-xl text-pink-500 shrink-0">
              <File size={24} />
            </div>
            <div className="min-w-0">
              <span className="font-bold text-stone-800 text-sm block truncate">
                {selectedFile.name}
              </span>
              <span className="text-stone-400 text-xs mt-0.5 block">
                Size: {selectedFile.sizeStr}
              </span>
            </div>
          </div>

          <button
            onClick={convertPdfApi}
            className="flex items-center justify-center gap-2 w-full py-3 px-4 bg-brand-orange hover:bg-brand-orange/95 text-white rounded-xl font-bold text-sm shadow-md shadow-brand-orange/10 hover:shadow-lg hover:shadow-brand-orange/20 active:scale-[0.98] transition-all"
          >
            <ImageIcon size={16} />
            Convert to JPG Now
          </button>
        </div>
      )}

      {/* Loading */}
      {status === 'loading' && (
        <div className="py-8 text-center space-y-4">
          <div className="w-12 h-12 border-4 border-pink-500/20 border-t-pink-500 rounded-full animate-spin mx-auto" />
          <div>
            <span className="text-sm font-semibold text-stone-700 block">
              Converting to JPG...
            </span>
            <span className="text-xs text-stone-400 mt-1.5 block">{progressMsg}</span>
          </div>
        </div>
      )}

      {/* Success — JPG Images List */}
      {status === 'success' && jpgPages.length > 0 && (
        <div className="space-y-5">
          {/* Summary banner */}
          <div className="p-4 bg-pink-50/60 border border-pink-100/60 rounded-2xl flex items-center gap-4">
            <div className="p-2.5 bg-pink-100 text-pink-600 rounded-2xl shrink-0">
              <CheckCircle2 size={22} />
            </div>
            <div>
              <span className="text-base font-bold text-stone-800 block">
                Converted Successfully!
              </span>
              <span className="text-stone-500 text-xs sm:text-sm">
                {jpgPages.length} JPG image{jpgPages.length !== 1 ? 's' : ''} generated from{' '}
                <span className="font-semibold">{selectedFile.name}</span>
              </span>
            </div>
          </div>

          {/* Image grid preview */}
          {jpgPages.length > 1 && (
            <div className="grid grid-cols-3 gap-2">
              {jpgPages.slice(0, 6).map((page) => (
                <div
                  key={page.pageNumber}
                  className="relative aspect-[3/4] bg-stone-100 rounded-xl overflow-hidden border border-stone-200 group cursor-pointer"
                  onClick={() => downloadPage(page)}
                  title={`Download ${page.fileName}`}
                >
                  <img
                    src={page.fileUrl}
                    alt={`Page ${page.pageNumber}`}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.target.style.display = 'none';
                    }}
                  />
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-all flex items-center justify-center opacity-0 group-hover:opacity-100">
                    <Download size={20} className="text-white drop-shadow" />
                  </div>
                  <span className="absolute bottom-1 right-1 text-[9px] font-bold bg-black/50 text-white px-1.5 py-0.5 rounded">
                    p{page.pageNumber}
                  </span>
                </div>
              ))}
              {jpgPages.length > 6 && (
                <div className="aspect-[3/4] bg-stone-100 rounded-xl border border-stone-200 flex items-center justify-center">
                  <span className="text-xs font-bold text-stone-500">+{jpgPages.length - 6} more</span>
                </div>
              )}
            </div>
          )}

          {/* Per-page rows */}
          <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
            {jpgPages.map((page) => (
              <div
                key={page.pageNumber}
                className="flex items-center gap-3 p-3 bg-stone-50 border border-stone-100 rounded-xl"
              >
                <span className="w-8 h-8 rounded-lg bg-pink-100 text-pink-600 text-xs font-bold flex items-center justify-center shrink-0">
                  {page.pageNumber}
                </span>
                <div className="flex-1 min-w-0">
                  <span className="font-semibold text-stone-800 text-sm block truncate">
                    {page.fileName}
                  </span>
                  <span className="text-stone-400 text-xs">{formatSize(page.fileSize)}</span>
                </div>
                <button
                  onClick={() => downloadPage(page)}
                  className="shrink-0 flex items-center gap-1 px-3 py-1.5 bg-white border border-stone-200 hover:border-pink-300 hover:bg-pink-50 text-stone-600 hover:text-pink-600 rounded-lg text-xs font-bold transition-all"
                  title={`Download page ${page.pageNumber}`}
                >
                  <Download size={13} />
                  <span>Download</span>
                </button>
              </div>
            ))}
          </div>

          {/* Action buttons */}
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={handleReset}
              className="py-2.5 px-4 bg-stone-50 hover:bg-stone-100 border border-stone-200 text-stone-600 font-semibold text-sm rounded-xl transition-all text-center"
            >
              Convert Another
            </button>
            <button
              onClick={downloadAll}
              disabled={downloadingAll}
              className="flex items-center justify-center gap-1.5 py-2.5 px-4 bg-brand-orange hover:bg-brand-orange/95 disabled:bg-brand-orange/60 text-white font-bold text-sm rounded-xl shadow-sm transition-all cursor-pointer"
            >
              <Download size={16} />
              {downloadingAll ? 'Downloading...' : `Download All (${jpgPages.length})`}
            </button>
          </div>
        </div>
      )}

      {/* Error */}
      {status === 'error' && (
        <div className="space-y-6">
          <div className="p-4 bg-red-50 border border-red-100 rounded-2xl flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
            <div>
              <span className="text-sm font-bold text-red-800 block">Conversion Failed</span>
              <span className="text-xs text-red-600 block mt-0.5">{errorMessage}</span>
            </div>
          </div>
          <button
            onClick={handleReset}
            className="w-full py-2.5 px-4 bg-stone-100 hover:bg-stone-200 text-stone-700 font-bold text-sm rounded-xl transition-all text-center"
          >
            Try Again
          </button>
        </div>
      )}
    </div>
  );
}
