import React, { useState, useRef, useEffect } from 'react';
import { Upload, Image as ImageIcon, Download, RefreshCw, Maximize2, Settings, Link as LinkIcon, Unlink } from 'lucide-react';

const ACCEPTED_TYPES = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp'];

export default function PhotoResizer({ tool }) {
  const [dragActive, setDragActive] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  
  const [originalWidth, setOriginalWidth] = useState(0);
  const [originalHeight, setOriginalHeight] = useState(0);

  const [resizeMode, setResizeMode] = useState('percentage'); // 'percentage' or 'dimensions'
  const [percentage, setPercentage] = useState(50);
  
  const [targetWidth, setTargetWidth] = useState(0);
  const [targetHeight, setTargetHeight] = useState(0);
  const [lockAspectRatio, setLockAspectRatio] = useState(true);
  
  const [outputFormat, setOutputFormat] = useState('original'); // 'original', 'image/jpeg', 'image/png', 'image/webp'
  const [quality, setQuality] = useState(80); // 1-100 for jpeg/webp

  const [status, setStatus] = useState('idle'); // idle, processing, success, error
  const [resultData, setResultData] = useState(null);
  const fileInputRef = useRef(null);

  // Load image to get original dimensions
  useEffect(() => {
    if (previewUrl) {
      const img = new Image();
      img.onload = () => {
        setOriginalWidth(img.width);
        setOriginalHeight(img.height);
        
        // Initial target sizes based on 50%
        setTargetWidth(Math.round(img.width * 0.5));
        setTargetHeight(Math.round(img.height * 0.5));
      };
      img.src = previewUrl;
    }
  }, [previewUrl]);

  // Handle dimensions lock aspect ratio updates
  const handleWidthChange = (val) => {
    const num = parseInt(val) || 0;
    setTargetWidth(num);
    if (lockAspectRatio && originalWidth > 0) {
      setTargetHeight(Math.round(num * (originalHeight / originalWidth)));
    }
  };

  const handleHeightChange = (val) => {
    const num = parseInt(val) || 0;
    setTargetHeight(num);
    if (lockAspectRatio && originalHeight > 0) {
      setTargetWidth(Math.round(num * (originalWidth / originalHeight)));
    }
  };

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
      sizeStr: (file.size / (1024 * 1024)).toFixed(2) + ' MB',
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
        
        let finalWidth = targetWidth;
        let finalHeight = targetHeight;
        
        if (resizeMode === 'percentage') {
          finalWidth = Math.round(originalWidth * (percentage / 100));
          finalHeight = Math.round(originalHeight * (percentage / 100));
        }
        
        canvas.width = finalWidth;
        canvas.height = finalHeight;
        
        const img = new Image();
        img.onload = () => {
          ctx.drawImage(img, 0, 0, finalWidth, finalHeight);
          
          let format = outputFormat === 'original' ? selectedFile.type : outputFormat;
          let encoderOptions = quality / 100;
          
          canvas.toBlob((blob) => {
            if (!blob) throw new Error('Canvas to Blob failed');
            
            const fileUrl = URL.createObjectURL(blob);
            let extension = format.split('/')[1];
            if (extension === 'jpeg') extension = 'jpg';
            
            const baseName = selectedFile.name.substring(0, selectedFile.name.lastIndexOf('.')) || selectedFile.name;
            const newName = `${baseName}-resized.${extension}`;
            
            setResultData({
              fileUrl,
              fileName: newName,
              fileSize: (blob.size / 1024).toFixed(2) + ' KB',
              width: finalWidth,
              height: finalHeight
            });
            setStatus('success');
          }, format, encoderOptions);
        };
        img.src = previewUrl;
      } catch (err) {
        alert('An error occurred during resizing.');
        setStatus('idle');
      }
    }, 400); // small delay to show processing state visually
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
          <Maximize2 size={20} className="text-cyan-500" />
          Photo Resizer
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
            dragActive ? 'border-cyan-400 bg-cyan-50/20' : 'border-stone-200 bg-stone-50/50 hover:bg-stone-50'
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
                {selectedFile.sizeStr} · {originalWidth} × {originalHeight}px
              </p>
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex bg-stone-100 p-1 rounded-lg">
              <button
                className={`flex-1 py-1.5 text-xs font-bold rounded-md transition-all ${resizeMode === 'percentage' ? 'bg-white shadow text-cyan-600' : 'text-stone-500 hover:text-stone-700'}`}
                onClick={() => setResizeMode('percentage')}
              >
                By Percentage
              </button>
              <button
                className={`flex-1 py-1.5 text-xs font-bold rounded-md transition-all ${resizeMode === 'dimensions' ? 'bg-white shadow text-cyan-600' : 'text-stone-500 hover:text-stone-700'}`}
                onClick={() => setResizeMode('dimensions')}
              >
                Exact Dimensions
              </button>
            </div>

            <div className="p-4 border border-stone-100 rounded-xl space-y-4">
              {resizeMode === 'percentage' ? (
                <div>
                  <div className="flex justify-between text-xs mb-2">
                    <span className="font-semibold text-stone-700">Scale Image</span>
                    <span className="font-bold text-cyan-600">{percentage}%</span>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max="200"
                    value={percentage}
                    onChange={(e) => setPercentage(e.target.value)}
                    className="w-full accent-cyan-500"
                  />
                  <div className="text-center mt-3 text-xs text-stone-500">
                    New dimensions: <span className="font-bold text-stone-700">{Math.round(originalWidth * (percentage/100))} × {Math.round(originalHeight * (percentage/100))} px</span>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="flex-1">
                      <label className="block text-[10px] font-bold text-stone-500 uppercase tracking-wider mb-1">Width (px)</label>
                      <input
                        type="number"
                        value={targetWidth}
                        onChange={(e) => handleWidthChange(e.target.value)}
                        className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500"
                      />
                    </div>
                    
                    <button 
                      onClick={() => setLockAspectRatio(!lockAspectRatio)}
                      className={`mt-4 p-2 rounded-lg transition-colors ${lockAspectRatio ? 'bg-cyan-50 text-cyan-600' : 'bg-stone-50 text-stone-400 hover:bg-stone-100'}`}
                      title={lockAspectRatio ? "Unlock Aspect Ratio" : "Lock Aspect Ratio"}
                    >
                      {lockAspectRatio ? <LinkIcon size={16} /> : <Unlink size={16} />}
                    </button>

                    <div className="flex-1">
                      <label className="block text-[10px] font-bold text-stone-500 uppercase tracking-wider mb-1">Height (px)</label>
                      <input
                        type="number"
                        value={targetHeight}
                        onChange={(e) => handleHeightChange(e.target.value)}
                        className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Format & Quality */}
            <div className="p-4 border border-stone-100 rounded-xl space-y-4">
              <div className="flex items-center gap-2 mb-1">
                <Settings size={14} className="text-stone-400" />
                <span className="text-sm font-bold text-stone-700">Export Options</span>
              </div>
              
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-bold text-stone-500 uppercase tracking-wider mb-1">Format</label>
                  <select 
                    value={outputFormat}
                    onChange={(e) => setOutputFormat(e.target.value)}
                    className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500"
                  >
                    <option value="original">Keep Original</option>
                    <option value="image/jpeg">JPEG</option>
                    <option value="image/png">PNG</option>
                    <option value="image/webp">WEBP</option>
                  </select>
                </div>
                
                {((outputFormat === 'image/jpeg' || outputFormat === 'image/webp') || (outputFormat === 'original' && (selectedFile.type === 'image/jpeg' || selectedFile.type === 'image/webp'))) && (
                  <div>
                    <label className="block text-[10px] font-bold text-stone-500 uppercase tracking-wider mb-1">Quality: {quality}%</label>
                    <input
                      type="range"
                      min="10"
                      max="100"
                      value={quality}
                      onChange={(e) => setQuality(e.target.value)}
                      className="w-full mt-2 accent-cyan-500"
                    />
                  </div>
                )}
              </div>
            </div>
          </div>

          <button
            onClick={processImage}
            className="w-full flex justify-center items-center gap-2 py-3 bg-cyan-600 hover:bg-cyan-700 text-white font-bold rounded-xl shadow-md active:scale-[0.98] transition-all"
          >
            <Maximize2 size={16} />
            Resize Image
          </button>
        </div>
      )}

      {/* Processing State */}
      {status === 'processing' && (
        <div className="py-12 text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-500 mx-auto mb-4"></div>
          <h4 className="text-stone-700 font-bold">Resizing Image...</h4>
          <p className="text-stone-400 text-xs mt-1">Applying dimensions and format settings</p>
        </div>
      )}

      {/* Success State */}
      {status === 'success' && resultData && (
        <div className="space-y-6">
          <div className="p-4 bg-emerald-50 border border-emerald-100 rounded-xl text-center">
            <h4 className="text-emerald-700 font-bold mb-1">Image Resized Successfully!</h4>
            <p className="text-emerald-600 text-xs">
              New dimensions: {resultData.width} × {resultData.height} px<br/>
              File size: {resultData.fileSize}
            </p>
          </div>

          <div className="flex gap-3">
            <button
              onClick={handleReset}
              className="flex-1 py-2.5 bg-stone-100 hover:bg-stone-200 text-stone-700 font-bold rounded-xl transition-colors"
            >
              Resize Another
            </button>
            <button
              onClick={handleDownload}
              className="flex-1 flex justify-center items-center gap-2 py-2.5 bg-cyan-600 hover:bg-cyan-700 text-white font-bold rounded-xl shadow-sm transition-colors"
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
