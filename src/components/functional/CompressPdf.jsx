import React, { useState, useRef } from 'react';
import { Upload, File, CheckCircle2, Download, AlertCircle, RefreshCw } from 'lucide-react';
import { getConvertApiErrorMessage, getConvertApiFileUrl, validatePdfFile } from '../../utils/convertApi';

export default function CompressPdf({ tool }) {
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
      if (file.type === 'application/pdf' || file.name.endsWith('.pdf')) {
        await setupFile(file);
      } else {
        showError('Please upload a valid PDF document.');
      }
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

  const compressPdfApi = async () => {
    if (!rawFile) return;
    setStatus('loading');
    setProgressMsg('Uploading PDF to ConvertAPI...');

    try {
      const formData = new FormData();
      formData.append('File', rawFile, rawFile.name);
      formData.append('StoreFile', 'true'); // Required to get URL back

      // Simulated stages for better UX since API requests can take a few seconds
      const stages = [
        'Uploading PDF to ConvertAPI...',
        'Parsing PDF structures...',
        'Compressing text streams and graphics...',
        'Optimizing embedded image resolutions...',
        'Wrapping compressed streams...'
      ];

      let stageIdx = 0;
      const interval = setInterval(() => {
        if (stageIdx < stages.length - 1) {
          stageIdx++;
          setProgressMsg(stages[stageIdx]);
        }
      }, 1500);

      const response = await fetch('https://v2.convertapi.com/convert/pdf/to/compress', {
        method: 'POST',
        headers: {
          'Authorization': 'Bearer O9grmEZRA7BkwhoEGUPjh1eeG7zXHITm'
        },
        body: formData
      });

      clearInterval(interval);

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(getConvertApiErrorMessage(errorData, response.status));
      }

      const data = await response.json();
      
      if (data && data.Files && data.Files[0]) {
        const compressedFile = data.Files[0];
        const fileUrl = getConvertApiFileUrl(compressedFile);

        if (!fileUrl) {
          throw new Error('Invalid response structure received from ConvertAPI.');
        }

        const compressedBytes = compressedFile.FileSize;
        const originalBytes = selectedFile.sizeBytes;
        const percentSaved = Math.max(0, Math.round(((originalBytes - compressedBytes) / originalBytes) * 100));

        setResultData({
          fileUrl,
          fileName: compressedFile.FileName,
          originalSizeStr: selectedFile.sizeStr,
          compressedSizeStr: (compressedBytes / (1024 * 1024)).toFixed(2) + ' MB',
          percentSaved: percentSaved
        });
        setStatus('success');
      } else {
        throw new Error('Invalid response structure received from ConvertAPI.');
      }

    } catch (error) {
      showError(error.message || 'An error occurred during compression.');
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
      link.download = resultData.fileName || `compressed-${selectedFile.name}`;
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
          <File size={20} className="text-red-500" />
          Real-Time PDF Compressor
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
            accept=".pdf"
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
            <div className="px-3 py-1 bg-red-50 rounded-lg text-[10px] text-red-600 font-bold uppercase tracking-wider mt-2">
              PDF files only
            </div>
          </div>
        </form>
      )}

      {selectedFile && status === 'idle' && (
        <div className="space-y-6">
          <div className="p-4 bg-stone-50 border border-stone-100 rounded-2xl flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-white shadow-sm border border-stone-100 rounded-xl text-red-500">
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
            onClick={compressPdfApi}
            className="flex items-center justify-center gap-2 w-full py-3 px-4 bg-brand-orange hover:bg-brand-orange/95 text-white rounded-xl font-bold text-sm shadow-md shadow-brand-orange/10 hover:shadow-lg hover:shadow-brand-orange/20 active:scale-[0.98] transition-all"
          >
            Compress PDF Now
          </button>
        </div>
      )}

      {status === 'loading' && (
        <div className="py-8 text-center space-y-4">
          <div className="w-12 h-12 border-4 border-red-500/20 border-t-red-500 rounded-full animate-spin mx-auto"></div>
          <div>
            <span className="text-sm font-semibold text-stone-700 block">
              Optimizing Document...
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
                PDF Compressed Successfully!
              </span>
              <span className="text-stone-500 text-xs sm:text-sm block">
                Your file is now {resultData.percentSaved}% smaller.
              </span>
              <span className="text-[11px] text-stone-400 block font-medium uppercase tracking-wider pt-1">
                Original: {resultData.originalSizeStr} • Compressed: {resultData.compressedSizeStr}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={handleReset}
              className="py-2.5 px-4 bg-stone-50 hover:bg-stone-100 border border-stone-200 text-stone-600 font-semibold text-sm rounded-xl transition-all text-center animate-in"
            >
              Compress Another
            </button>
            <button
              onClick={handleDownload}
              className="flex items-center justify-center gap-1.5 py-2.5 px-4 bg-brand-orange hover:bg-brand-orange/95 text-white font-bold text-sm rounded-xl shadow-sm transition-all text-center cursor-pointer"
            >
              <Download size={16} />
              Download PDF
            </button>
          </div>
        </div>
      )}

      {status === 'error' && (
        <div className="space-y-6">
          <div className="p-4 bg-red-50 border border-red-100 rounded-2xl flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
            <div>
              <span className="text-sm font-bold text-red-800 block">Compression Failed</span>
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
