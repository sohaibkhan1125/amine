import React, { useState, useRef, useEffect } from 'react';
import {
  Upload,
  File,
  CheckCircle2,
  Download,
  AlertCircle,
  RefreshCw,
  X,
  ChevronUp,
  ChevronDown,
  Image as ImageIcon,
} from 'lucide-react';
import { convertImagesToPdfViaConvertApi } from '../../utils/convertApi';

const formatSize = (bytes) => (bytes / (1024 * 1024)).toFixed(2) + ' MB';

export default function ImagesToPdf() {
  const [dragActive, setDragActive] = useState(false);
  const [files, setFiles] = useState([]);
  const [status, setStatus] = useState('idle'); // idle, loading, success, error
  const [errorMessage, setErrorMessage] = useState('');
  const [progressMsg, setProgressMsg] = useState('');
  const [resultData, setResultData] = useState(null);
  const fileInputRef = useRef(null);

  // Revoke object URLs on unmount to prevent memory leaks
  useEffect(() => {
    return () => {
      files.forEach((file) => {
        if (file.preview) {
          URL.revokeObjectURL(file.preview);
        }
      });
    };
  }, []);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const addImageFiles = async (incoming) => {
    const candidates = Array.from(incoming);
    const valid = [];

    const allowedExtensions = ['.jpg', '.jpeg', '.png', '.webp'];

    for (const file of candidates) {
      const nameLower = file.name.toLowerCase();
      const isAllowed =
        file.type.startsWith('image/') ||
        allowedExtensions.some((ext) => nameLower.endsWith(ext));

      if (isAllowed) {
        valid.push(file);
      }
    }

    if (valid.length === 0) {
      showError('Please upload valid image files (JPG, PNG, WebP) only.');
      return;
    }

    setErrorMessage('');
    setStatus('idle');
    setResultData(null);
    
    const newItems = valid.map((file) => ({
      id: `${file.name}-${file.size}-${Date.now()}-${Math.random()}`,
      file,
      name: file.name,
      sizeStr: formatSize(file.size),
      preview: URL.createObjectURL(file)
    }));

    setFiles((prev) => [...prev, ...newItems]);
  };

  const handleDrop = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files?.length) {
      await addImageFiles(e.dataTransfer.files);
    }
  };

  const handleChange = async (e) => {
    if (e.target.files?.length) {
      await addImageFiles(e.target.files);
    }
    e.target.value = '';
  };

  const removeFile = (item) => {
    if (item.preview) {
      URL.revokeObjectURL(item.preview);
    }
    setFiles((prev) => prev.filter((f) => f.id !== item.id));
    setResultData(null);
    setStatus('idle');
  };

  const moveFile = (index, direction) => {
    const nextIndex = index + direction;
    if (nextIndex < 0 || nextIndex >= files.length) return;
    setFiles((prev) => {
      const updated = [...prev];
      [updated[index], updated[nextIndex]] = [updated[nextIndex], updated[index]];
      return updated;
    });
    setResultData(null);
    setStatus('idle');
  };

  const showError = (msg) => {
    setErrorMessage(msg);
    setStatus('error');
  };

  const convertImagesToPdfApi = async () => {
    if (files.length === 0) {
      showError('Please add at least one image file.');
      return;
    }

    setStatus('loading');
    setProgressMsg('Uploading images to ConvertAPI...');

    try {
      const stages = [
        'Uploading images to ConvertAPI...',
        'Processing image streams...',
        'Converting frames to PDF layout...',
        'Rendering document layers...',
        'Finalizing PDF document...',
      ];

      let stageIdx = 0;
      const interval = setInterval(() => {
        if (stageIdx < stages.length - 1) {
          stageIdx += 1;
          setProgressMsg(stages[stageIdx]);
        }
      }, 1500);

      const result = await convertImagesToPdfViaConvertApi(files);

      clearInterval(interval);

      setResultData({
        fileUrl: result.fileUrl,
        fileName: result.fileName,
        pdfSizeStr: formatSize(result.fileSize),
        fileCount: files.length,
      });
      setStatus('success');
    } catch (error) {
      showError(error.message || 'An error occurred during conversion.');
    }
  };

  const handleDownload = async () => {
    if (!resultData) return;
    try {
      const res = await fetch(resultData.fileUrl);
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = resultData.fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch {
      window.open(resultData.fileUrl, '_blank');
    }
  };

  const handleReset = () => {
    files.forEach((file) => {
      if (file.preview) {
        URL.revokeObjectURL(file.preview);
      }
    });
    setFiles([]);
    setResultData(null);
    setStatus('idle');
    setErrorMessage('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const onButtonClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm border border-stone-100 max-w-xl mx-auto text-left">
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-lg font-bold text-stone-900 flex items-center gap-2">
          <ImageIcon size={20} className="text-emerald-500" />
          Images to PDF Converter
        </h3>
        {files.length > 0 && status !== 'loading' && (
          <button
            onClick={handleReset}
            className="text-stone-400 hover:text-stone-600 p-1.5 hover:bg-stone-50 rounded-lg transition-all"
            title="Start Over"
          >
            <RefreshCw size={16} />
          </button>
        )}
      </div>

      {status !== 'loading' && status !== 'success' && (
        <>
          <form
            onDragEnter={handleDrag}
            onDragOver={handleDrag}
            onDragLeave={handleDrag}
            onDrop={handleDrop}
            onClick={onButtonClick}
            className={`border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all mb-4 ${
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
              accept="image/*,.jpg,.jpeg,.png,.webp"
              multiple
            />
            <div className="flex flex-col items-center gap-3">
              <div className="p-4 bg-white shadow-sm border border-stone-100 rounded-2xl text-stone-400">
                <Upload size={32} className="stroke-1" />
              </div>
              <div>
                <span className="text-sm font-semibold text-stone-700 block">
                  Drag and drop image files here
                </span>
                <span className="text-xs text-stone-400 mt-1 block">
                  or click to browse — JPG, PNG, WebP supported
                </span>
              </div>
              <div className="px-3 py-1 bg-emerald-50 rounded-lg text-[10px] text-emerald-600 font-bold uppercase tracking-wider mt-2">
                Images only
              </div>
            </div>
          </form>

          {files.length > 0 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-stone-500 uppercase tracking-wider">
                  Page Order ({files.length} image{files.length !== 1 ? 's' : ''})
                </span>
                <button
                  onClick={onButtonClick}
                  className="text-xs font-bold text-brand-orange hover:text-brand-orange/80 transition-colors"
                >
                  + Add more
                </button>
              </div>

              <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                {files.map((entry, index) => (
                  <div
                    key={entry.id}
                    className="p-2.5 bg-stone-50 border border-stone-100 rounded-xl flex items-center gap-3 animate-in fade-in duration-200"
                  >
                    <span className="w-6 h-6 rounded-lg bg-emerald-100 text-emerald-600 text-xs font-bold flex items-center justify-center shrink-0">
                      {index + 1}
                    </span>
                    <div className="w-10 h-10 rounded-lg border border-stone-200 bg-white overflow-hidden shrink-0 flex items-center justify-center">
                      {entry.preview ? (
                        <img
                          src={entry.preview}
                          alt={entry.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <ImageIcon size={16} className="text-stone-400" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <span className="font-bold text-stone-800 text-sm block truncate">
                        {entry.name}
                      </span>
                      <span className="text-stone-400 text-xs">{entry.sizeStr}</span>
                    </div>
                    <div className="flex items-center gap-0.5 shrink-0">
                      <button
                        onClick={() => moveFile(index, -1)}
                        disabled={index === 0}
                        className="p-1.5 text-stone-400 hover:text-stone-600 hover:bg-stone-100 rounded-lg disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                        title="Move up"
                      >
                        <ChevronUp size={14} />
                      </button>
                      <button
                        onClick={() => moveFile(index, 1)}
                        disabled={index === files.length - 1}
                        className="p-1.5 text-stone-400 hover:text-stone-600 hover:bg-stone-100 rounded-lg disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                        title="Move down"
                      >
                        <ChevronDown size={14} />
                      </button>
                      <button
                        onClick={() => removeFile(entry)}
                        className="p-1.5 text-stone-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
                        title="Remove"
                      >
                        <X size={14} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <button
                onClick={convertImagesToPdfApi}
                disabled={files.length === 0}
                className="flex items-center justify-center gap-2 w-full py-3 px-4 bg-brand-orange hover:bg-brand-orange/95 disabled:bg-stone-200 disabled:text-stone-400 disabled:cursor-not-allowed text-white rounded-xl font-bold text-sm shadow-md shadow-brand-orange/10 hover:shadow-lg hover:shadow-brand-orange/20 active:scale-[0.98] transition-all"
              >
                Convert to PDF Now
              </button>
            </div>
          )}
        </>
      )}

      {status === 'loading' && (
        <div className="py-8 text-center space-y-4">
          <div className="w-12 h-12 border-4 border-emerald-500/20 border-t-emerald-500 rounded-full animate-spin mx-auto" />
          <div>
            <span className="text-sm font-semibold text-stone-700 block">
              Converting Images...
            </span>
            <span className="text-xs text-stone-400 mt-1.5 block">{progressMsg}</span>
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
                Images Converted Successfully!
              </span>
              <span className="text-stone-500 text-xs sm:text-sm block">
                {resultData.fileCount} image{resultData.fileCount !== 1 ? 's' : ''} compiled into one PDF.
              </span>
              <span className="text-[11px] text-stone-400 block font-medium uppercase tracking-wider pt-1">
                PDF size: {resultData.pdfSizeStr}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={handleReset}
              className="py-2.5 px-4 bg-stone-50 hover:bg-stone-100 border border-stone-200 text-stone-600 font-semibold text-sm rounded-xl transition-all text-center"
            >
              Convert More
            </button>
            <button
              onClick={handleDownload}
              className="flex items-center justify-center gap-1.5 py-2.5 px-4 bg-brand-orange hover:bg-brand-orange/95 text-white font-bold text-sm rounded-xl shadow-sm transition-all cursor-pointer"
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
            onClick={() => setStatus('idle')}
            className="w-full py-2.5 px-4 bg-stone-100 hover:bg-stone-200 text-stone-700 font-bold text-sm rounded-xl transition-all text-center"
          >
            Try Again
          </button>
        </div>
      )}
    </div>
  );
}
