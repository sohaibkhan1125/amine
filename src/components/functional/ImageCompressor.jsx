import React, { useState, useRef, useEffect } from 'react';
import { Upload, Download, RefreshCw, Gauge, CheckCircle2 } from 'lucide-react';

const ACCEPTED_TYPES = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp'];

export default function ImageCompressor({ tool }) {
  const [dragActive, setDragActive] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  
  const [quality, setQuality] = useState(75); // 1-100 for compression quality
  const [estimatedSize, setEstimatedSize] = useState(null);

  const [status, setStatus] = useState('idle'); // idle, processing, success, error
  const [resultData, setResultData] = useState(null);
  const fileInputRef = useRef(null);

  // Simple heuristic for estimated size estimation based on quality
  useEffect(() => {
    if (selectedFile) {
      // Very rough estimate for JPEG/WEBP
      const factor = quality / 100;
      let est = selectedFile.sizeBytes * (factor * 0.8);
      // For PNGs, canvas toBlob with image/jpeg or webp can drastically reduce size, but if they want PNG, it might not change much.
      // We will assume we are converting them to JPEG for compression or just applying the factor.
      if (selectedFile.type === 'image/png') {
         est = selectedFile.sizeBytes * factor * 0.6; 
      }
      setEstimatedSize((est / 1024).toFixed(1) + ' KB');
    }
  }, [quality, selectedFile]);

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
    if (!ACCEPTED_TYPES.includes(file.type)) {
      alert('Please upload a valid image file (PNG, JPG, WEBP).');
      return;
    }
    
    setSelectedFile({
      file,
      name: file.name,
      sizeBytes: file.size,
      sizeStr: (file.size / 1024).toFixed(1) + ' KB',
      type: file.type
    });
    setPreviewUrl(URL.createObjectURL(file));
    setStatus('idle');
    setResultData(null);
  };

  const processImage = () => {
    setStatus('processing');
    
    setTimeout(() => {
      try {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        
        const img = new Image();
        img.onload = () => {
          canvas.width = img.width;
          canvas.height = img.height;
          
          ctx.drawImage(img, 0, 0, img.width, img.height);
          
          // Force JPEG output for best compression if it's PNG and user wants compression,
          // otherwise keep original format if it's lossy natively (JPG/WEBP)
          let outputFormat = selectedFile.type;
          if (outputFormat === 'image/png') {
            outputFormat = 'image/jpeg'; // Compress PNG to JPEG
          }
          
          const encoderOptions = quality / 100;
          
          canvas.toBlob((blob) => {
            if (!blob) throw new Error('Canvas to Blob failed');
            
            const fileUrl = URL.createObjectURL(blob);
            let extension = outputFormat.split('/')[1];
            if (extension === 'jpeg') extension = 'jpg';
            
            const baseName = selectedFile.name.substring(0, selectedFile.name.lastIndexOf('.')) || selectedFile.name;
            const newName = `${baseName}-min.${extension}`;
            
            const savings = ((selectedFile.sizeBytes - blob.size) / selectedFile.sizeBytes * 100).toFixed(1);
            
            setResultData({
              fileUrl,
              fileName: newName,
              fileSize: (blob.size / 1024).toFixed(1) + ' KB',
              savings: savings > 0 ? savings : 0
            });
            setStatus('success');
          }, outputFormat, encoderOptions);
        };
        img.src = previewUrl;
      } catch (err) {
        alert('An error occurred during compression.');
        setStatus('idle');
      }
    }, 500); // simulate processing time for UX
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
    setPreviewUrl(null);
    setResultData(null);
    setStatus('idle');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm border border-stone-100 max-w-xl mx-auto text-left">
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-lg font-bold text-stone-900 flex items-center gap-2">
          <Gauge size={20} className="text-yellow-500" />
          Image Compressor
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
      {!selectedFile && (
        <form
          onDragEnter={handleDrag}
          onDragOver={handleDrag}
          onDragLeave={handleDrag}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all ${
            dragActive ? 'border-yellow-400 bg-yellow-50/20' : 'border-stone-200 bg-stone-50/50 hover:bg-stone-50'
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
              <span className="text-sm font-semibold text-stone-700 block">Drag and drop your image</span>
              <span className="text-xs text-stone-400 mt-1 block">or click to browse files</span>
            </div>
          </div>
        </form>
      )}

      {/* Configuration & Preview */}
      {selectedFile && status === 'idle' && (
        <div className="space-y-6">
          <div className="flex items-center gap-4 p-3 bg-stone-50 border border-stone-100 rounded-xl">
            <div className="w-16 h-16 rounded-lg overflow-hidden shrink-0 border border-stone-200 bg-white">
              <img src={previewUrl} alt="preview" className="w-full h-full object-cover" />
            </div>
            <div className="flex-1 min-w-0">
              <h4 className="text-sm font-bold text-stone-800 truncate">{selectedFile.name}</h4>
              <p className="text-xs text-stone-500 mt-0.5">
                Original Size: <span className="font-bold text-stone-700">{selectedFile.sizeStr}</span>
              </p>
            </div>
          </div>

          <div className="p-4 border border-stone-100 rounded-xl space-y-4">
            <div className="flex justify-between items-end mb-2">
              <div>
                <span className="block text-[10px] font-bold text-stone-500 uppercase tracking-wider mb-1">Compression Quality</span>
                <span className="font-bold text-yellow-600">{quality}%</span>
              </div>
              <div className="text-right">
                <span className="block text-[10px] font-bold text-stone-500 uppercase tracking-wider mb-1">Estimated Output</span>
                <span className="font-bold text-stone-800">~{estimatedSize}</span>
              </div>
            </div>
            <input
              type="range"
              min="10"
              max="100"
              value={quality}
              onChange={(e) => setQuality(e.target.value)}
              className="w-full accent-yellow-500"
            />
            <p className="text-xs text-stone-400 text-center">Lower quality means smaller file size but more visual artifacts.</p>
          </div>

          <button
            onClick={processImage}
            className="w-full flex justify-center items-center gap-2 py-3 bg-yellow-500 hover:bg-yellow-600 text-white font-bold rounded-xl shadow-md active:scale-[0.98] transition-all"
          >
            <Gauge size={16} />
            Compress Image
          </button>
        </div>
      )}

      {/* Processing State */}
      {status === 'processing' && (
        <div className="py-12 text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-yellow-500 mx-auto mb-4"></div>
          <h4 className="text-stone-700 font-bold">Compressing Image...</h4>
          <p className="text-stone-400 text-xs mt-1">Optimizing data to reduce file size</p>
        </div>
      )}

      {/* Success State */}
      {status === 'success' && resultData && (
        <div className="space-y-6">
          <div className="p-5 bg-emerald-50 border border-emerald-100 rounded-xl text-center">
            <CheckCircle2 size={32} className="mx-auto text-emerald-500 mb-3" />
            <h4 className="text-emerald-800 font-bold mb-1">Compression Successful!</h4>
            
            <div className="flex justify-center items-center gap-6 mt-4 pt-4 border-t border-emerald-100/50">
              <div className="text-center">
                <span className="block text-[10px] font-bold text-emerald-600/70 uppercase tracking-wider mb-0.5">Original</span>
                <span className="font-semibold text-emerald-800 line-through opacity-75">{selectedFile.sizeStr}</span>
              </div>
              <div className="text-center">
                <span className="block text-[10px] font-bold text-emerald-600/70 uppercase tracking-wider mb-0.5">Compressed</span>
                <span className="font-bold text-emerald-700 text-lg">{resultData.fileSize}</span>
              </div>
            </div>
            
            <div className="mt-4 px-3 py-1.5 bg-emerald-100/50 text-emerald-700 text-xs font-bold rounded-lg inline-block">
              Saved {resultData.savings}% space
            </div>
          </div>

          <div className="flex gap-3">
            <button
              onClick={handleReset}
              className="flex-1 py-2.5 bg-stone-100 hover:bg-stone-200 text-stone-700 font-bold rounded-xl transition-colors"
            >
              Compress Another
            </button>
            <button
              onClick={handleDownload}
              className="flex-1 flex justify-center items-center gap-2 py-2.5 bg-yellow-500 hover:bg-yellow-600 text-white font-bold rounded-xl shadow-sm transition-colors"
            >
              <Download size={16} />
              Download
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
