import React, { useState, useRef } from 'react';
import { Upload, Image, CheckCircle2, Download, AlertCircle, RefreshCw, Sparkles } from 'lucide-react';
import { removeBgViaApi, validateImageFile } from '../../utils/removeBg';

const ACCEPTED_TYPES = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp'];
const ACCEPTED_EXTENSIONS = ['.png', '.jpg', '.jpeg', '.webp'];

export default function BackgroundRemover({ tool }) {
  const [dragActive, setDragActive] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [rawFile, setRawFile] = useState(null);
  const [status, setStatus] = useState('idle'); // idle, loading, success, error
  const [errorMessage, setErrorMessage] = useState('');
  const [progressMsg, setProgressMsg] = useState('');
  const [resultData, setResultData] = useState(null);
  const fileInputRef = useRef(null);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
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
    const isValidType = ACCEPTED_TYPES.includes(file.type) ||
      ACCEPTED_EXTENSIONS.some(ext => file.name.toLowerCase().endsWith(ext));

    if (!isValidType) {
      showError('Please upload a valid image file (PNG, JPG, or WebP).');
      return;
    }

    if (file.size > 12 * 1024 * 1024) {
      showError('Image file size must be under 12 MB.');
      return;
    }

    setRawFile(file);
    setSelectedFile({
      name: file.name,
      sizeBytes: file.size,
      sizeStr: (file.size / (1024 * 1024)).toFixed(2) + ' MB',
      type: file.type
    });
    setPreviewUrl(URL.createObjectURL(file));
    setStatus('idle');
    setResultData(null);
    setErrorMessage('');
  };

  const showError = (msg) => {
    setErrorMessage(msg);
    setStatus('error');
  };

  const processImage = async () => {
    if (!rawFile) return;
    setStatus('loading');
    setProgressMsg('Uploading image to remove.bg AI...');

    try {
      const stages = [
        'Uploading image to remove.bg AI...',
        'Detecting subject edges and contours...',
        'Isolating foreground with neural masking...',
        'Generating transparent PNG layer...',
        'Finalizing high-resolution output...'
      ];

      let stageIdx = 0;
      const interval = setInterval(() => {
        if (stageIdx < stages.length - 1) {
          stageIdx++;
          setProgressMsg(stages[stageIdx]);
        }
      }, 1200);

      const result = await removeBgViaApi(rawFile);

      clearInterval(interval);

      setResultData({
        fileUrl: result.fileUrl,
        fileName: result.fileName,
        originalSizeStr: selectedFile.sizeStr,
        outputSizeStr: (result.fileSize / (1024 * 1024)).toFixed(2) + ' MB'
      });
      setStatus('success');

    } catch (error) {
      showError(error.message || 'An error occurred during background removal.');
    }
  };

  const handleDownload = () => {
    if (!resultData) return;
    const link = document.createElement('a');
    link.href = resultData.fileUrl;
    link.download = resultData.fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleReset = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    if (resultData?.fileUrl) URL.revokeObjectURL(resultData.fileUrl);
    setSelectedFile(null);
    setRawFile(null);
    setPreviewUrl(null);
    setResultData(null);
    setStatus('idle');
    setErrorMessage('');
    setProgressMsg('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const onButtonClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm border border-stone-100 max-w-xl mx-auto text-left">
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-lg font-bold text-stone-900 flex items-center gap-2">
          <Sparkles size={20} className="text-fuchsia-500" />
          AI Background Remover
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

      {/* Upload zone */}
      {status === 'idle' && !selectedFile && (
        <form
          onDragEnter={handleDrag}
          onDragOver={handleDrag}
          onDragLeave={handleDrag}
          onDrop={handleDrop}
          onClick={onButtonClick}
          className={`border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all ${
            dragActive
              ? 'border-fuchsia-400 bg-fuchsia-50/20'
              : 'border-stone-200 bg-stone-50/50 hover:bg-stone-50'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            className="hidden"
            onChange={handleChange}
            accept=".png,.jpg,.jpeg,.webp,image/png,image/jpeg,image/webp"
          />
          <div className="flex flex-col items-center gap-3">
            <div className="p-4 bg-white shadow-sm border border-stone-100 rounded-2xl text-stone-400">
              <Upload size={32} className="stroke-1" />
            </div>
            <div>
              <span className="text-sm font-semibold text-stone-700 block">
                Drag and drop your image here
              </span>
              <span className="text-xs text-stone-400 mt-1 block">
                or click to browse files
              </span>
            </div>
            <div className="px-3 py-1 bg-fuchsia-50 rounded-lg text-[10px] text-fuchsia-600 font-bold uppercase tracking-wider mt-2">
              PNG · JPG · WEBP · max 12 MB
            </div>
          </div>
        </form>
      )}

      {/* File selected - preview + action */}
      {selectedFile && status === 'idle' && (
        <div className="space-y-5">
          {/* Before preview */}
          <div className="relative rounded-2xl overflow-hidden border border-stone-100 bg-stone-50">
            <img
              src={previewUrl}
              alt="Original"
              className="w-full max-h-56 object-contain"
            />
            <div className="absolute top-2 left-2 px-2 py-0.5 bg-stone-900/60 text-white text-[10px] font-bold rounded uppercase tracking-wider">
              Original
            </div>
          </div>

          {/* File info */}
          <div className="p-3 bg-stone-50 border border-stone-100 rounded-xl flex items-center gap-3">
            <div className="p-2.5 bg-white shadow-sm border border-stone-100 rounded-xl text-fuchsia-500 shrink-0">
              <Image size={20} />
            </div>
            <div className="flex-1 min-w-0">
              <span className="font-bold text-stone-800 text-sm block truncate">{selectedFile.name}</span>
              <span className="text-stone-400 text-xs">Size: {selectedFile.sizeStr}</span>
            </div>
          </div>

          <button
            onClick={processImage}
            className="flex items-center justify-center gap-2 w-full py-3 px-4 bg-fuchsia-600 hover:bg-fuchsia-700 text-white rounded-xl font-bold text-sm shadow-md shadow-fuchsia-600/15 hover:shadow-lg hover:shadow-fuchsia-600/25 active:scale-[0.98] transition-all"
          >
            <Sparkles size={16} />
            Remove Background Now
          </button>
        </div>
      )}

      {/* Loading */}
      {status === 'loading' && (
        <div className="py-10 text-center space-y-5">
          {/* Animated gradient ring */}
          <div className="relative w-16 h-16 mx-auto">
            <div className="absolute inset-0 rounded-full border-4 border-fuchsia-100"></div>
            <div className="absolute inset-0 rounded-full border-4 border-t-fuchsia-500 animate-spin"></div>
            <div className="absolute inset-2 rounded-full bg-fuchsia-50 flex items-center justify-center">
              <Sparkles size={16} className="text-fuchsia-400" />
            </div>
          </div>
          <div>
            <span className="text-sm font-semibold text-stone-700 block">Removing Background...</span>
            <span className="text-xs text-stone-400 mt-1.5 block">{progressMsg}</span>
          </div>
          {/* Animated bar */}
          <div className="w-full h-1.5 bg-stone-100 rounded-full overflow-hidden max-w-xs mx-auto">
            <div className="h-full bg-gradient-to-r from-fuchsia-400 to-fuchsia-600 rounded-full animate-pulse w-3/4"></div>
          </div>
        </div>
      )}

      {/* Success - before/after comparison */}
      {status === 'success' && resultData && (
        <div className="space-y-5">
          {/* Before / After */}
          <div className="grid grid-cols-2 gap-3">
            <div className="relative rounded-2xl overflow-hidden border border-stone-100 bg-stone-50">
              <img
                src={previewUrl}
                alt="Before"
                className="w-full max-h-44 object-contain"
              />
              <div className="absolute top-2 left-2 px-2 py-0.5 bg-stone-900/60 text-white text-[10px] font-bold rounded uppercase tracking-wider">
                Before
              </div>
            </div>
            <div
              className="relative rounded-2xl overflow-hidden border border-stone-100"
              style={{
                backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16'%3E%3Crect width='8' height='8' fill='%23f0f0f0'/%3E%3Crect x='8' y='8' width='8' height='8' fill='%23f0f0f0'/%3E%3Crect x='8' y='0' width='8' height='8' fill='%23d8d8d8'/%3E%3Crect x='0' y='8' width='8' height='8' fill='%23d8d8d8'/%3E%3C/svg%3E")`,
              }}
            >
              <img
                src={resultData.fileUrl}
                alt="After"
                className="w-full max-h-44 object-contain"
              />
              <div className="absolute top-2 left-2 px-2 py-0.5 bg-fuchsia-600/80 text-white text-[10px] font-bold rounded uppercase tracking-wider">
                After
              </div>
            </div>
          </div>

          {/* Success badge */}
          <div className="p-4 bg-emerald-50/50 border border-emerald-100/50 rounded-2xl flex items-center gap-3">
            <div className="p-2 bg-emerald-100 text-emerald-600 rounded-xl shrink-0">
              <CheckCircle2 size={20} />
            </div>
            <div className="flex-1 min-w-0">
              <span className="text-sm font-bold text-stone-800 block">Background Removed Successfully!</span>
              <span className="text-[11px] text-stone-400 block mt-0.5 uppercase tracking-wider font-medium">
                Original: {resultData.originalSizeStr} · Output PNG: {resultData.outputSizeStr}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={handleReset}
              className="py-2.5 px-4 bg-stone-50 hover:bg-stone-100 border border-stone-200 text-stone-600 font-semibold text-sm rounded-xl transition-all text-center"
            >
              Remove Another
            </button>
            <button
              onClick={handleDownload}
              className="flex items-center justify-center gap-1.5 py-2.5 px-4 bg-fuchsia-600 hover:bg-fuchsia-700 text-white font-bold text-sm rounded-xl shadow-sm transition-all cursor-pointer"
            >
              <Download size={16} />
              Download PNG
            </button>
          </div>
        </div>
      )}

      {/* Error */}
      {status === 'error' && (
        <div className="space-y-5">
          <div className="p-4 bg-red-50 border border-red-100 rounded-2xl flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
            <div>
              <span className="text-sm font-bold text-red-800 block">Removal Failed</span>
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
