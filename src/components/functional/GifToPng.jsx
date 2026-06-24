import React, { useState, useRef } from 'react';
import { Upload, Image as ImageIcon, Download, RefreshCw, Film, CheckCircle2, AlertCircle } from 'lucide-react';

const ACCEPTED_TYPES = ['image/gif'];
const CONVERT_API_SECRET = 'O9grmEZRA7BkwhoEGUPjh1eeG7zXHITm';

export default function GifToPng({ tool }) {
  const [dragActive, setDragActive] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [rawFile, setRawFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);

  const [status, setStatus] = useState('idle'); // idle, uploading, converting, success, error
  const [errorMessage, setErrorMessage] = useState('');
  const [resultData, setResultData] = useState(null); // Will store array of files or single file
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

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setupFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      setupFile(e.target.files[0]);
    }
  };

  const setupFile = (file) => {
    if (!ACCEPTED_TYPES.includes(file.type) && !file.name.toLowerCase().match(/\.gif$/)) {
      setErrorMessage('Please upload a valid GIF file.');
      setStatus('error');
      return;
    }
    
    if (file.size > 20 * 1024 * 1024) {
      setErrorMessage('File is too large. Please upload an image under 20MB.');
      setStatus('error');
      return;
    }
    
    setRawFile(file);
    setSelectedFile({
      name: file.name,
      sizeStr: (file.size / 1024).toFixed(1) + ' KB',
      type: file.type
    });
    setPreviewUrl(URL.createObjectURL(file));
    setStatus('idle');
    setResultData(null);
    setErrorMessage('');
  };

  const processConversion = async () => {
    if (!rawFile) return;
    setStatus('uploading');
    
    try {
      const formData = new FormData();
      formData.append('File', rawFile);

      setStatus('converting');
      const response = await fetch(`https://v2.convertapi.com/convert/gif/to/png?Secret=${CONVERT_API_SECRET}`, {
        method: 'POST',
        body: formData
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.Message || 'Failed to convert file from server.');
      }

      if (data.Files && data.Files.length > 0) {
        const files = data.Files.map((fileInfo, index) => {
          let downloadUrl = fileInfo.Url;
          if (!downloadUrl && fileInfo.FileData) {
             downloadUrl = `data:image/png;base64,${fileInfo.FileData}`;
          }
          
          let defaultName = selectedFile.name.replace(/\.gif$/i, '');
          if (data.Files.length > 1) defaultName += `-${index + 1}`;
          defaultName += '.png';

          return {
            fileUrl: downloadUrl,
            fileName: fileInfo.FileName || defaultName,
            fileSize: (fileInfo.FileSize / 1024).toFixed(1) + ' KB'
          };
        });

        setResultData(files);
        setStatus('success');
      } else {
        throw new Error('No files returned from the conversion API.');
      }

    } catch (err) {
      setErrorMessage(err.message || 'An unexpected error occurred.');
      setStatus('error');
    }
  };

  const handleDownloadAll = () => {
    if (!resultData) return;
    
    resultData.forEach((file, index) => {
      // Slight delay to prevent browser from blocking multiple downloads
      setTimeout(() => {
        const link = document.createElement('a');
        link.href = file.fileUrl;
        link.download = file.fileName;
        if (!file.fileUrl.startsWith('data:')) {
           link.target = '_blank';
        }
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      }, index * 300);
    });
  };

  const handleReset = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setSelectedFile(null);
    setRawFile(null);
    setPreviewUrl(null);
    setResultData(null);
    setStatus('idle');
    setErrorMessage('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm border border-stone-100 max-w-xl mx-auto text-left">
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-lg font-bold text-stone-900 flex items-center gap-2">
          <Film size={20} className="text-lime-500" />
          Convert GIF to PNG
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

      {/* Upload Zone */}
      {status === 'idle' && !selectedFile && (
        <form
          onDragEnter={handleDrag}
          onDragOver={handleDrag}
          onDragLeave={handleDrag}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all ${
            dragActive ? 'border-lime-400 bg-lime-50/20' : 'border-stone-200 bg-stone-50/50 hover:bg-stone-50'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            className="hidden"
            onChange={handleChange}
            accept=".gif,image/gif"
          />
          <div className="flex flex-col items-center gap-3">
            <div className="p-4 bg-white shadow-sm border border-stone-100 rounded-2xl text-stone-400">
              <Upload size={32} className="stroke-1" />
            </div>
            <div>
              <span className="text-sm font-semibold text-stone-700 block">Drag and drop your GIF image</span>
              <span className="text-xs text-stone-400 mt-1 block">or click to browse files</span>
            </div>
          </div>
        </form>
      )}

      {/* Preview & Action */}
      {selectedFile && status === 'idle' && (
        <div className="space-y-6">
          <div className="flex items-center gap-4 p-3 bg-stone-50 border border-stone-100 rounded-xl">
            <div className="w-16 h-16 rounded-lg overflow-hidden shrink-0 border border-stone-200 bg-white">
              <img src={previewUrl} alt="preview" className="w-full h-full object-cover" />
            </div>
            <div className="flex-1 min-w-0">
              <h4 className="text-sm font-bold text-stone-800 truncate">{selectedFile.name}</h4>
              <p className="text-xs text-stone-500 mt-0.5">
                Size: <span className="font-bold text-stone-700">{selectedFile.sizeStr}</span>
              </p>
            </div>
            <div className="px-3 py-1 bg-lime-100 text-lime-700 font-bold text-[10px] rounded uppercase tracking-wider">
              GIF
            </div>
          </div>

          <button
            onClick={processConversion}
            className="w-full flex justify-center items-center gap-2 py-3 bg-lime-600 hover:bg-lime-700 text-white font-bold rounded-xl shadow-md active:scale-[0.98] transition-all"
          >
            <Film size={16} />
            Convert to PNG
          </button>
        </div>
      )}

      {/* Processing State */}
      {(status === 'uploading' || status === 'converting') && (
        <div className="py-12 text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-lime-500 mx-auto mb-4"></div>
          <h4 className="text-stone-700 font-bold">
            {status === 'uploading' ? 'Uploading Image...' : 'Converting API Processing...'}
          </h4>
          <p className="text-stone-400 text-xs mt-1">Please wait while we convert your file.</p>
        </div>
      )}

      {/* Success State */}
      {status === 'success' && resultData && (
        <div className="space-y-6">
          <div className="p-5 bg-emerald-50 border border-emerald-100 rounded-xl text-center">
            <CheckCircle2 size={32} className="mx-auto text-emerald-500 mb-3" />
            <h4 className="text-emerald-800 font-bold mb-1">Conversion Successful!</h4>
            <p className="text-emerald-600 text-xs mb-3">
              {resultData.length > 1 
                ? `Extracted ${resultData.length} PNG frames from your GIF.`
                : 'Your new PNG file is ready to download.'}
            </p>
            
            <div className="max-h-32 overflow-y-auto space-y-2 mt-2">
              {resultData.map((file, idx) => (
                <div key={idx} className="inline-flex items-center w-full justify-between px-3 py-1.5 bg-white border border-emerald-100 rounded-lg shadow-sm">
                  <div className="flex items-center gap-2 overflow-hidden">
                    <ImageIcon size={14} className="text-emerald-500 shrink-0" />
                    <span className="text-xs font-bold text-stone-700 truncate">{file.fileName}</span>
                  </div>
                  <span className="text-[10px] text-stone-400 font-semibold border-l border-stone-200 pl-2 shrink-0">{file.fileSize}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="flex gap-3">
            <button
              onClick={handleReset}
              className="flex-1 py-2.5 bg-stone-100 hover:bg-stone-200 text-stone-700 font-bold rounded-xl transition-colors"
            >
              Convert Another
            </button>
            <button
              onClick={handleDownloadAll}
              className="flex-1 flex justify-center items-center gap-2 py-2.5 bg-lime-600 hover:bg-lime-700 text-white font-bold rounded-xl shadow-sm transition-colors"
            >
              <Download size={16} />
              {resultData.length > 1 ? 'Download All' : 'Download PNG'}
            </button>
          </div>
        </div>
      )}

      {/* Error State */}
      {status === 'error' && (
        <div className="space-y-6">
          <div className="p-5 bg-red-50 border border-red-100 rounded-xl flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
            <div>
              <span className="text-sm font-bold text-red-800 block">Conversion Failed</span>
              <span className="text-xs text-red-600 block mt-0.5">{errorMessage}</span>
            </div>
          </div>
          <button
            onClick={handleReset}
            className="w-full flex justify-center items-center gap-2 py-3 bg-stone-100 hover:bg-stone-200 text-stone-700 font-bold rounded-xl transition-colors"
          >
            Try Again
          </button>
        </div>
      )}
    </div>
  );
}
