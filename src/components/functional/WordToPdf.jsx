import React, { useState, useRef } from 'react';
import { Upload, File, CheckCircle2, Download, AlertCircle, RefreshCw, FileUp } from 'lucide-react';
import { convertWordToPdfViaConvertApi } from '../../utils/convertApi';

export default function WordToPdf() {
  const [dragActive, setDragActive] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [rawFile, setRawFile] = useState(null);
  const [status, setStatus] = useState('idle'); // idle, loading, success, error
  const [errorMessage, setErrorMessage] = useState('');
  const [progressMsg, setProgressMsg] = useState('');
  const [resultData, setResultData] = useState(null);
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

  const handleDrop = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      await setupFile(file);
    }
  };

  const handleChange = async (e) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      await setupFile(e.target.files[0]);
    }
  };

  const setupFile = async (file) => {
    const looksLikeWord =
      file.type === 'application/msword' ||
      file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
      file.name.toLowerCase().endsWith('.docx') ||
      file.name.toLowerCase().endsWith('.doc');

    if (!looksLikeWord) {
      showError('Please upload a valid Word document (.doc or .docx).');
      return;
    }

    setRawFile(file);
    setSelectedFile({
      name: file.name,
      sizeBytes: file.size,
      sizeStr: (file.size / (1024 * 1024)).toFixed(2) + ' MB'
    });
    setStatus('idle');
    setResultData(null);
    setErrorMessage('');
  };

  const showError = (msg) => {
    setErrorMessage(msg);
    setStatus('error');
  };

  const convertWordApi = async () => {
    if (!rawFile) return;
    setStatus('loading');
    setProgressMsg('Uploading Word document to ConvertAPI...');

    try {
      // Simulated stages for better UX since API requests can take a few seconds
      const stages = [
        'Uploading Word document to ConvertAPI...',
        'Parsing document elements...',
        'Extracting text layout and alignments...',
        'Formatting pages and rendering streams...',
        'Finalizing PDF file...'
      ];

      let stageIdx = 0;
      const interval = setInterval(() => {
        if (stageIdx < stages.length - 1) {
          stageIdx++;
          setProgressMsg(stages[stageIdx]);
        }
      }, 1500);

      const result = await convertWordToPdfViaConvertApi(rawFile);

      clearInterval(interval);

      setResultData({
        fileUrl: result.fileUrl,
        fileName: result.fileName,
        originalSizeStr: selectedFile.sizeStr,
        convertedSizeStr: (result.fileSize / (1024 * 1024)).toFixed(2) + ' MB'
      });
      setStatus('success');

    } catch (error) {
      showError(error.message || 'An error occurred during conversion.');
    }
  };

  const handleDownload = async () => {
    if (!resultData) return;
    try {
      setProgressMsg('Fetching file blob...');
      const res = await fetch(resultData.fileUrl);
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = resultData.fileName || `${selectedFile.name.replace(/\.(docx|doc)$/i, '')}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (e) {
      // Fallback: Open in new tab
      window.open(resultData.fileUrl, '_blank');
    }
  };

  const handleReset = () => {
    setSelectedFile(null);
    setRawFile(null);
    setResultData(null);
    setStatus('idle');
    setErrorMessage('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const onButtonClick = () => {
    fileInputRef.current.click();
  };

  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm border border-stone-100 max-w-xl mx-auto text-left">
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-lg font-bold text-stone-900 flex items-center gap-2">
          <FileUp size={20} className="text-sky-500" />
          Real-Time Word to PDF Converter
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
            accept=".doc,.docx,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
          />
          <div className="flex flex-col items-center gap-3">
            <div className="p-4 bg-white shadow-sm border border-stone-100 rounded-2xl text-stone-400">
              <Upload size={32} className="stroke-1" />
            </div>
            <div>
              <span className="text-sm font-semibold text-stone-700 block">
                Drag and drop your Word file here
              </span>
              <span className="text-xs text-stone-400 mt-1 block">
                or click to browse files
              </span>
            </div>
            <div className="px-3 py-1 bg-sky-50 rounded-lg text-[10px] text-sky-600 font-bold uppercase tracking-wider mt-2">
              DOC / DOCX files only
            </div>
          </div>
        </form>
      )}

      {selectedFile && status === 'idle' && (
        <div className="space-y-6">
          <div className="p-4 bg-stone-50 border border-stone-100 rounded-2xl flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-white shadow-sm border border-stone-100 rounded-xl text-sky-500">
                <File size={24} />
              </div>
              <div className="max-w-[280px] sm:max-w-[340px]">
                <span className="font-bold text-stone-800 text-sm block truncate">
                  {selectedFile.name}
                </span>
                <span className="text-stone-400 text-xs mt-0.5 block">
                  Size: {selectedFile.sizeStr}
                </span>
              </div>
            </div>
          </div>

          <button
            onClick={convertWordApi}
            className="flex items-center justify-center gap-2 w-full py-3 px-4 bg-brand-orange hover:bg-brand-orange/95 text-white rounded-xl font-bold text-sm shadow-md shadow-brand-orange/10 hover:shadow-lg hover:shadow-brand-orange/20 active:scale-[0.98] transition-all"
          >
            Convert to PDF Now
          </button>
        </div>
      )}

      {status === 'loading' && (
        <div className="py-8 text-center space-y-4">
          <div className="w-12 h-12 border-4 border-sky-500/20 border-t-sky-500 rounded-full animate-spin mx-auto"></div>
          <div>
            <span className="text-sm font-semibold text-stone-700 block">
              Converting Document...
            </span>
            <span className="text-xs text-stone-400 mt-1.5 block">
              {progressMsg}
            </span>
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
                Word Converted Successfully!
              </span>
              <span className="text-stone-500 text-xs sm:text-sm block">
                Your high-quality PDF document is ready for download.
              </span>
              <span className="text-[11px] text-stone-400 block font-medium uppercase tracking-wider pt-1">
                Word DOCX: {resultData.originalSizeStr} • Generated PDF: {resultData.convertedSizeStr}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={handleReset}
              className="py-2.5 px-4 bg-stone-50 hover:bg-stone-100 border border-stone-200 text-stone-600 font-semibold text-sm rounded-xl transition-all text-center animate-in"
            >
              Convert Another
            </button>
            <button
              onClick={handleDownload}
              className="flex items-center justify-center gap-1.5 py-2.5 px-4 bg-brand-orange hover:bg-brand-orange/95 text-white font-bold text-sm rounded-xl shadow-sm transition-all text-center cursor-pointer"
            >
              <Download size={16} />
              Download PDF Document
            </button>
          </div>
        </div>
      )}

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
