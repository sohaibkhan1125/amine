import React, { useState, useEffect, useRef } from 'react';
import {
  Upload,
  File,
  CheckCircle2,
  Download,
  AlertCircle,
  RefreshCw,
  Type,
  MousePointer,
  PenTool,
  Square,
  Sparkles,
  Signature as SigIcon,
  Trash2,
  RotateCw,
  ArrowUp,
  ArrowDown,
  Plus,
  X,
  Highlighter,
  Sliders,
  Check,
  Undo
} from 'lucide-react';
import { PDFDocument, rgb, degrees, StandardFonts } from 'pdf-lib';
import { validatePdfFile } from '../../utils/convertApi';

// Color presets
const COLORS = [
  { name: 'Black', hex: '#000000' },
  { name: 'Blue', hex: '#002cf6' },
  { name: 'Red', hex: '#ff0000' },
  { name: 'Green', hex: '#00b050' },
  { name: 'Orange', hex: '#ff6b00' },
  { name: 'Yellow (Highlight)', hex: '#ffea00' }
];

const FONT_SIZES = [10, 12, 14, 16, 20, 24, 28, 36, 48];
const STROKE_WIDTHS = [2, 4, 6, 8, 12];

export default function PdfEditor() {
  const [dragActive, setDragActive] = useState(false);
  const [rawFile, setRawFile] = useState(null);
  const [fileName, setFileName] = useState('');
  const [fileSizeStr, setFileSizeStr] = useState('');
  const [pdfBytes, setPdfBytes] = useState(null);

  // PDF.js rendering states
  const [pdfjsLoaded, setPdfjsLoaded] = useState(false);
  const [pdfDoc, setPdfDoc] = useState(null);
  const [pages, setPages] = useState([]); // [{ key, originalIndex, rotation, isBlank, isDeleted }]
  const [currentPageKey, setCurrentPageKey] = useState('');

  // Dimensions of pages rendered in workspace
  const [pageDimensions, setPageDimensions] = useState({}); // { [pageKey]: { w, h } }

  // Editor configuration & toolbar states
  const [activeTool, setActiveTool] = useState('select'); // select, text, draw, shape, highlight, signature-stamp
  const [activeShapeType, setActiveShapeType] = useState('rect'); // rect, circle, line, arrow
  const [activeColor, setActiveColor] = useState('#000000');
  const [activeFontSize, setActiveFontSize] = useState(16);
  const [activeStrokeWidth, setActiveStrokeWidth] = useState(4);

  // Annotations list
  const [annotations, setAnnotations] = useState([]);
  // Selected annotation ID
  const [selectedId, setSelectedId] = useState(null);

  // Drawing state (for brush and highlight tool)
  const [drawingPoints, setDrawingPoints] = useState([]);
  const [drawingPageKey, setDrawingPageKey] = useState(null);

  // Signature states
  const [signatures, setSignatures] = useState([]); // list of base64 PNG signatures
  const [activeSignature, setActiveSignature] = useState(null); // base64 PNG selected
  const [sigModalOpen, setSigModalOpen] = useState(false);
  const [sigTab, setSigTab] = useState('draw'); // draw, type, upload
  const [typedSigName, setTypedSigName] = useState('');
  const [typedSigFont, setTypedSigFont] = useState('Pacifico');

  // Dragging annotations in workspace
  const [dragItem, setDragItem] = useState(null); // { id, startX, startY, origX, origY, type: 'move' | 'resize' }

  // App processing status
  const [status, setStatus] = useState('idle'); // idle, loading, success, error
  const [errorMessage, setErrorMessage] = useState('');
  const [progressMsg, setProgressMsg] = useState('');

  const fileInputRef = useRef(null);
  const sigCanvasRef = useRef(null);
  const [isDrawingSig, setIsDrawingSig] = useState(false);

  // 1. Dynamic PDF.js library load
  useEffect(() => {
    // Inject cursive fonts for Type Signature
    const fontLink = document.createElement('link');
    fontLink.rel = 'stylesheet';
    fontLink.href = 'https://fonts.googleapis.com/css2?family=Caveat&family=Great+Vibes&family=Pacifico&display=swap';
    document.head.appendChild(fontLink);

    if (window.pdfjsLib) {
      setPdfjsLoaded(true);
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';
    script.async = true;
    script.onload = () => {
      window.pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
      setPdfjsLoaded(true);
    };
    document.body.appendChild(script);
  }, []);

  // 2. Setup file upload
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
      await loadFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = async (e) => {
    if (e.target.files && e.target.files[0]) {
      await loadFile(e.target.files[0]);
    }
  };

  const loadFile = async (file) => {
    const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
    if (!isPdf) {
      showError('Please upload a valid PDF document.');
      return;
    }

    const isValid = await validatePdfFile(file);
    if (!isValid) {
      showError('The selected file is not a valid PDF.');
      return;
    }

    setRawFile(file);
    setFileName(file.name);
    setFileSizeStr((file.size / (1024 * 1024)).toFixed(2) + ' MB');
    setErrorMessage('');
    setStatus('loading');
    setProgressMsg('Reading PDF structure...');

    try {
      const arrayBuffer = await file.arrayBuffer();
      setPdfBytes(arrayBuffer);

      // Load using PDF.js
      if (!window.pdfjsLib) {
        throw new Error('PDF.js renderer is still loading. Please try again in a moment.');
      }

      const loadingTask = window.pdfjsLib.getDocument({ data: arrayBuffer });
      const loadedDoc = await loadingTask.promise;
      setPdfDoc(loadedDoc);

      const numPages = loadedDoc.numPages;
      const initialPages = [];
      for (let i = 0; i < numPages; i++) {
        initialPages.push({
          key: `page-${Date.now()}-${i}-${Math.random()}`,
          originalIndex: i,
          rotation: 0,
          isBlank: false,
          isDeleted: false
        });
      }

      setPages(initialPages);
      if (initialPages.length > 0) {
        setCurrentPageKey(initialPages[0].key);
      }
      setAnnotations([]);
      setSelectedId(null);
      setStatus('edit');
    } catch (err) {
      showError(err.message || 'Error parsing the PDF document.');
    }
  };

  const showError = (msg) => {
    setErrorMessage(msg);
    setStatus('error');
  };

  // 3. Render a page to its workspace canvas
  const renderWorkspacePage = async (pageState, canvasEl) => {
    if (!canvasEl || !pdfDoc || pageState.isBlank || pageState.isDeleted) return;

    try {
      const page = await pdfDoc.getPage(pageState.originalIndex + 1);
      
      // Calculate standard width relative to workspace viewport
      const viewportWidth = Math.min(800, window.innerWidth - 32);
      const standardViewport = page.getViewport({ scale: 1 });
      const scale = viewportWidth / standardViewport.width;
      
      const rotatedViewport = page.getViewport({ scale, rotation: pageState.rotation });
      
      const context = canvasEl.getContext('2d');
      canvasEl.width = rotatedViewport.width;
      canvasEl.height = rotatedViewport.height;

      // Update actual rendered dimensions for scaling annotations
      setPageDimensions((prev) => ({
        ...prev,
        [pageState.key]: { w: rotatedViewport.width, h: rotatedViewport.height }
      }));

      const renderContext = {
        canvasContext: context,
        viewport: rotatedViewport
      };
      await page.render(renderContext).promise;
    } catch (err) {
      console.error('Error rendering page:', err);
    }
  };

  // 4. Render a page to its thumbnail sidebar canvas
  const renderThumbnailPage = async (pageState, canvasEl) => {
    if (!canvasEl || !pdfDoc || pageState.isDeleted) return;
    if (pageState.isBlank) {
      const context = canvasEl.getContext('2d');
      canvasEl.width = 120;
      canvasEl.height = 160;
      context.fillStyle = '#ffffff';
      context.fillRect(0, 0, 120, 160);
      context.strokeStyle = '#e5e5e5';
      context.strokeRect(0, 0, 120, 160);
      return;
    }

    try {
      const page = await pdfDoc.getPage(pageState.originalIndex + 1);
      const thumbnailViewport = page.getViewport({ scale: 0.2, rotation: pageState.rotation });
      
      const context = canvasEl.getContext('2d');
      canvasEl.width = thumbnailViewport.width;
      canvasEl.height = thumbnailViewport.height;

      const renderContext = {
        canvasContext: context,
        viewport: thumbnailViewport
      };
      await page.render(renderContext).promise;
    } catch (err) {
      console.error('Error rendering thumbnail:', err);
    }
  };

  // 5. Page Actions (Rotate, Delete, Move, Blank Page)
  const rotatePage = (key, dir = 90) => {
    setPages((prev) =>
      prev.map((p) => {
        if (p.key !== key) return p;
        const nextRotation = (p.rotation + dir) % 360;
        return { ...p, rotation: nextRotation >= 0 ? nextRotation : 270 };
      })
    );
  };

  const deletePage = (key) => {
    setPages((prev) => {
      const updated = prev.map((p) => (p.key === key ? { ...p, isDeleted: true } : p));
      // Reset current page if active was deleted
      if (currentPageKey === key) {
        const nextActive = updated.find((p) => !p.isDeleted);
        setCurrentPageKey(nextActive ? nextActive.key : '');
      }
      return updated;
    });
  };

  const movePage = (index, direction) => {
    const activePages = pages.filter((p) => !p.isDeleted);
    const pageToMove = activePages[index];
    const targetPage = activePages[index + direction];
    if (!pageToMove || !targetPage) return;

    // Find indices in global pages array
    const globalIdx1 = pages.findIndex((p) => p.key === pageToMove.key);
    const globalIdx2 = pages.findIndex((p) => p.key === targetPage.key);

    setPages((prev) => {
      const updated = [...prev];
      [updated[globalIdx1], updated[globalIdx2]] = [updated[globalIdx2], updated[globalIdx1]];
      return updated;
    });
  };

  const addBlankPage = () => {
    const newPage = {
      key: `page-${Date.now()}-${Math.random()}`,
      originalIndex: -1,
      rotation: 0,
      isBlank: true,
      isDeleted: false
    };
    setPages((prev) => [...prev, newPage]);
    setCurrentPageKey(newPage.key);
    // Add default page dimensions for blank pages (A4 ratio)
    setPageDimensions((prev) => ({
      ...prev,
      [newPage.key]: { w: 600, h: 848 }
    }));
  };

  // 6. Annotation Mouse Handlers
  const handlePageMouseDown = (pageKey, e) => {
    const dims = pageDimensions[pageKey];
    if (!dims) return;

    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    setSelectedId(null);

    if (activeTool === 'text') {
      const newAnn = {
        id: `ann-${Date.now()}-${Math.random()}`,
        type: 'text',
        pageKey,
        x: Math.max(10, Math.min(x, dims.w - 150)),
        y: Math.max(10, Math.min(y, dims.h - 40)),
        text: 'Edit Text Here',
        color: activeColor === '#ffea00' ? '#ff6b00' : activeColor, // Yellow is too bright for text
        fontSize: activeFontSize,
        fontFamily: 'Helvetica',
        isBold: false,
        isItalic: false
      };
      setAnnotations((prev) => [...prev, newAnn]);
      setSelectedId(newAnn.id);
      setActiveTool('select'); // Switch back to edit tool
    } else if (activeTool === 'draw' || activeTool === 'highlight') {
      setDrawingPageKey(pageKey);
      setDrawingPoints([{ x, y }]);
    } else if (activeTool === 'shape') {
      const newShape = {
        id: `ann-${Date.now()}-${Math.random()}`,
        type: 'shape',
        shapeType: activeShapeType,
        pageKey,
        x,
        y,
        width: 10,
        height: 10,
        strokeColor: activeColor,
        fillColor: activeColor === '#ffea00' ? 'rgba(255, 234, 0, 0.3)' : 'transparent',
        strokeWidth: activeStrokeWidth
      };
      setAnnotations((prev) => [...prev, newShape]);
      setSelectedId(newShape.id);
      // Start resizing drag to expand shape
      setDragItem({
        id: newShape.id,
        startX: e.clientX,
        startY: e.clientY,
        origW: 10,
        origH: 10,
        type: 'resize-shape'
      });
    } else if (activeTool === 'signature-stamp') {
      if (!activeSignature) {
        setSigModalOpen(true);
        return;
      }
      const newSig = {
        id: `ann-${Date.now()}-${Math.random()}`,
        type: 'signature',
        pageKey,
        x: Math.max(10, x - 100),
        y: Math.max(10, y - 40),
        width: 200,
        height: 80,
        imgData: activeSignature
      };
      setAnnotations((prev) => [...prev, newSig]);
      setSelectedId(newSig.id);
      setActiveTool('select');
    }
  };

  const handlePageMouseMove = (pageKey, e) => {
    if (drawingPageKey === pageKey && (activeTool === 'draw' || activeTool === 'highlight')) {
      const rect = e.currentTarget.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      setDrawingPoints((prev) => [...prev, { x, y }]);
    } else if (dragItem) {
      const deltaX = e.clientX - dragItem.startX;
      const deltaY = e.clientY - dragItem.startY;
      const dims = pageDimensions[pageKey];

      setAnnotations((prev) =>
        prev.map((ann) => {
          if (ann.id !== dragItem.id) return ann;

          if (dragItem.type === 'move') {
            const nextX = Math.max(0, Math.min(dragItem.origX + deltaX, dims.w - 40));
            const nextY = Math.max(0, Math.min(dragItem.origY + deltaY, dims.h - 20));
            return { ...ann, x: nextX, y: nextY };
          } else if (dragItem.type === 'resize') {
            const nextW = Math.max(40, dragItem.origW + deltaX);
            const nextH = Math.max(20, dragItem.origH + deltaY);
            return { ...ann, width: nextW, height: nextH };
          } else if (dragItem.type === 'resize-shape') {
            return {
              ...ann,
              width: Math.max(10, dragItem.origW + deltaX),
              height: Math.max(10, dragItem.origH + deltaY)
            };
          }
          return ann;
        })
      );
    }
  };

  const handlePageMouseUp = (pageKey) => {
    if (drawingPageKey === pageKey && (activeTool === 'draw' || activeTool === 'highlight')) {
      if (drawingPoints.length > 1) {
        const isHighlight = activeTool === 'highlight';
        const newStroke = {
          id: `ann-${Date.now()}-${Math.random()}`,
          type: 'stroke',
          pageKey,
          points: drawingPoints,
          color: isHighlight ? '#ffea00' : activeColor,
          strokeWidth: isHighlight ? 16 : activeStrokeWidth,
          isHighlight
        };
        setAnnotations((prev) => [...prev, newStroke]);
      }
      setDrawingPoints([]);
      setDrawingPageKey(null);
    }
    setDragItem(null);
  };

  // Start drag-moving an annotation
  const startDragMove = (e, ann) => {
    e.stopPropagation();
    if (activeTool !== 'select') return;
    setSelectedId(ann.id);
    setDragItem({
      id: ann.id,
      startX: e.clientX,
      startY: e.clientY,
      origX: ann.x,
      origY: ann.y,
      type: 'move'
    });
  };

  // Start resizing an annotation
  const startDragResize = (e, ann) => {
    e.stopPropagation();
    e.preventDefault();
    setSelectedId(ann.id);
    setDragItem({
      id: ann.id,
      startX: e.clientX,
      startY: e.clientY,
      origW: ann.width,
      origH: ann.height,
      type: 'resize'
    });
  };

  // Delete active annotation
  const deleteAnnotation = (id) => {
    setAnnotations((prev) => prev.filter((a) => a.id !== id));
    if (selectedId === id) setSelectedId(null);
  };

  // Update text value
  const updateTextValue = (id, text) => {
    setAnnotations((prev) =>
      prev.map((ann) => (ann.id === id ? { ...ann, text } : ann))
    );
  };

  // Render HTML element elements over the PDF canvas dynamically
  const renderAnnotations = (pageKey) => {
    const pageAnns = annotations.filter((ann) => ann.pageKey === pageKey);
    const isDrawingActive = drawingPageKey === pageKey && drawingPoints.length > 0;
    const dims = pageDimensions[pageKey] || { w: 600, h: 848 };

    return (
      <svg
        className="absolute top-0 left-0 w-full h-full pointer-events-none select-none"
        viewBox={`0 0 ${dims.w} ${dims.h}`}
      >
        {/* Draw current stroke helper */}
        {isDrawingActive && (
          <path
            d={`M ${drawingPoints.map((p) => `${p.x} ${p.y}`).join(' L ')}`}
            stroke={activeTool === 'highlight' ? '#ffea00' : activeColor}
            strokeWidth={activeTool === 'highlight' ? 16 : activeStrokeWidth}
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity={activeTool === 'highlight' ? 0.4 : 1.0}
          />
        )}

        {/* Existing strokes */}
        {pageAnns
          .filter((ann) => ann.type === 'stroke')
          .map((ann) => (
            <g key={ann.id} className="pointer-events-auto cursor-pointer" onClick={() => setSelectedId(ann.id)}>
              <path
                d={`M ${ann.points.map((p) => `${p.x} ${p.y}`).join(' L ')}`}
                stroke={ann.color}
                strokeWidth={ann.strokeWidth}
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity={ann.isHighlight ? 0.4 : 1.0}
              />
              {/* Highlight outline if selected */}
              {selectedId === ann.id && (
                <path
                  d={`M ${ann.points.map((p) => `${p.x} ${p.y}`).join(' L ')}`}
                  stroke="#8b5cf6"
                  strokeWidth={ann.strokeWidth + 4}
                  fill="none"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  opacity={0.3}
                />
              )}
            </g>
          ))}

        {/* Existing shapes */}
        {pageAnns
          .filter((ann) => ann.type === 'shape')
          .map((ann) => {
            const isSel = selectedId === ann.id;
            const pointerEvents = activeTool === 'select' ? 'auto' : 'none';

            if (ann.shapeType === 'rect') {
              return (
                <g key={ann.id} className="pointer-events-auto cursor-pointer" onClick={(e) => { e.stopPropagation(); setSelectedId(ann.id); }}>
                  <rect
                    x={ann.x}
                    y={ann.y}
                    width={ann.width}
                    height={ann.height}
                    stroke={isSel ? '#8b5cf6' : ann.strokeColor}
                    strokeWidth={ann.strokeWidth}
                    fill={ann.fillColor}
                  />
                </g>
              );
            } else if (ann.shapeType === 'circle') {
              return (
                <g key={ann.id} className="pointer-events-auto cursor-pointer" onClick={(e) => { e.stopPropagation(); setSelectedId(ann.id); }}>
                  <ellipse
                    cx={ann.x + ann.width / 2}
                    cy={ann.y + ann.height / 2}
                    rx={ann.width / 2}
                    ry={ann.height / 2}
                    stroke={isSel ? '#8b5cf6' : ann.strokeColor}
                    strokeWidth={ann.strokeWidth}
                    fill={ann.fillColor}
                  />
                </g>
              );
            }
            return null;
          })}
      </svg>
    );
  };

  // 7. Signature Pad Drawing Canvas functions
  const startDrawingSig = (e) => {
    const canvas = sigCanvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = (e.clientX || e.touches[0].clientX) - rect.left;
    const y = (e.clientY || e.touches[0].clientY) - rect.top;
    
    const context = canvas.getContext('2d');
    context.beginPath();
    context.moveTo(x, y);
    context.strokeStyle = activeColor === '#ffea00' ? '#000000' : activeColor;
    context.lineWidth = 3;
    context.lineCap = 'round';
    setIsDrawingSig(true);
  };

  const drawSig = (e) => {
    if (!isDrawingSig) return;
    const canvas = sigCanvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = (e.clientX || (e.touches && e.touches[0].clientX)) - rect.left;
    const y = (e.clientY || (e.touches && e.touches[0].clientY)) - rect.top;

    const context = canvas.getContext('2d');
    context.lineTo(x, y);
    context.stroke();
  };

  const stopDrawingSig = () => {
    setIsDrawingSig(false);
  };

  const clearSigCanvas = () => {
    const canvas = sigCanvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext('2d');
    context.clearRect(0, 0, canvas.width, canvas.height);
  };

  const saveSignature = () => {
    let imgData = '';

    if (sigTab === 'draw') {
      const canvas = sigCanvasRef.current;
      if (!canvas) return;
      
      // Check if blank (rough check: standard blank canvas dataurl size)
      const dataUrl = canvas.toDataURL();
      imgData = dataUrl;
    } else if (sigTab === 'type') {
      if (!typedSigName.trim()) return;
      // Draw typed name onto a offscreen canvas with stylized font
      const canvas = document.createElement('canvas');
      canvas.width = 400;
      canvas.height = 150;
      const ctx = canvas.getContext('2d');
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      ctx.fillStyle = activeColor === '#ffea00' ? '#000000' : activeColor;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      
      const fontSize = 48;
      ctx.font = `${fontSize}px ${typedSigFont}`;
      ctx.fillText(typedSigName, 200, 75);
      
      imgData = canvas.toDataURL();
    }

    if (imgData) {
      setSignatures((prev) => [...prev, imgData]);
      setActiveSignature(imgData);
      setSigModalOpen(false);
      setActiveTool('signature-stamp'); // automatically select signature stamp tool
      setTypedSigName('');
    }
  };

  const handleSignatureUpload = (e) => {
    if (e.target.files && e.target.files[0]) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setSignatures((prev) => [...prev, event.target.result]);
        setActiveSignature(event.target.result);
        setSigModalOpen(false);
        setActiveTool('signature-stamp');
      };
      reader.readAsDataURL(e.target.files[0]);
    }
  };

  // Convert base64 to Uint8Array helper
  const base64ToArrayBuffer = (base64) => {
    const cleanBase64 = base64.replace(/^data:image\/(png|jpeg|jpg);base64,/, "");
    const binaryString = window.atob(cleanBase64);
    const len = binaryString.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    return bytes.buffer;
  };

  // Hex to RGB helper for pdf-lib
  const hexToRgb = (hex) => {
    if (!hex) return rgb(0, 0, 0);
    const cleanHex = hex.startsWith('#') ? hex.slice(1) : hex;
    const r = parseInt(cleanHex.slice(0, 2), 16) / 255;
    const g = parseInt(cleanHex.slice(2, 4), 16) / 255;
    const b = parseInt(cleanHex.slice(4, 6), 16) / 255;
    return rgb(r, g, b);
  };

  // 8. Compile and Download PDF
  const exportEditedPdf = async () => {
    const activePages = pages.filter((p) => !p.isDeleted);
    if (activePages.length === 0) {
      alert('The PDF must contain at least one page.');
      return;
    }

    setStatus('loading');
    setProgressMsg('Compiling PDF modifications...');

    try {
      // Load standard document (or create if blank only)
      let compiledDoc;
      if (pdfBytes) {
        compiledDoc = await PDFDocument.load(pdfBytes);
      } else {
        compiledDoc = await PDFDocument.create();
      }

      const finalPdfDoc = await PDFDocument.create();

      // Loop page list in edited order
      for (let i = 0; i < activePages.length; i++) {
        const pageState = activePages[i];
        let newPage;

        if (pageState.isBlank) {
          // Standard A4 dimensions
          newPage = finalPdfDoc.addPage([595.276, 841.89]);
        } else {
          // Copy page from original document
          const [copiedPage] = await finalPdfDoc.copyPages(compiledDoc, [pageState.originalIndex]);
          newPage = finalPdfDoc.addPage(copiedPage);
        }

        // Apply rotation
        if (pageState.rotation !== 0) {
          newPage.setRotation(degrees(pageState.rotation));
        }

        // Write annotations on this page
        const pageAnns = annotations.filter((ann) => ann.pageKey === pageState.key);
        const dims = pageDimensions[pageState.key] || { w: 600, h: 848 };

        const pdfWidth = newPage.getWidth();
        const pdfHeight = newPage.getHeight();

        const scaleX = pdfWidth / dims.w;
        const scaleY = pdfHeight / dims.h;

        for (const ann of pageAnns) {
          if (ann.type === 'text') {
            const pdfX = ann.x * scaleX;
            // PDF starts from bottom left, HTML canvas starts from top left
            const pdfY = pdfHeight - (ann.y * scaleY) - (ann.fontSize * 0.85 * scaleY);
            const color = hexToRgb(ann.color);

            let font;
            if (ann.fontFamily === 'Courier') {
              font = await finalPdfDoc.embedFont(StandardFonts.Courier);
            } else if (ann.fontFamily === 'TimesRoman') {
              font = await finalPdfDoc.embedFont(StandardFonts.TimesRoman);
            } else {
              font = await finalPdfDoc.embedFont(StandardFonts.Helvetica);
            }

            newPage.drawText(ann.text, {
              x: pdfX,
              y: pdfY,
              size: ann.fontSize * scaleY,
              color,
              font
            });
          } else if (ann.type === 'signature') {
            const imgBytes = base64ToArrayBuffer(ann.imgData);
            const embeddedImg = await finalPdfDoc.embedPng(imgBytes);

            const pdfX = ann.x * scaleX;
            const pdfY = pdfHeight - ((ann.y + ann.height) * scaleY);
            const pdfW = ann.width * scaleX;
            const pdfH = ann.height * scaleY;

            newPage.drawImage(embeddedImg, {
              x: pdfX,
              y: pdfY,
              width: pdfW,
              height: pdfH
            });
          } else if (ann.type === 'stroke') {
            const color = hexToRgb(ann.color);
            const thick = ann.strokeWidth * scaleX;

            for (let p = 0; p < ann.points.length - 1; p++) {
              const p1 = ann.points[p];
              const p2 = ann.points[p + 1];

              newPage.drawLine({
                start: { x: p1.x * scaleX, y: pdfHeight - p1.y * scaleY },
                end: { x: p2.x * scaleX, y: pdfHeight - p2.y * scaleY },
                thickness: thick,
                color,
                opacity: ann.isHighlight ? 0.45 : 1.0
              });
            }
          } else if (ann.type === 'shape') {
            const color = hexToRgb(ann.strokeColor);
            const fill = ann.fillColor !== 'transparent' ? hexToRgb(ann.strokeColor) : null;
            const thick = ann.strokeWidth * scaleX;

            const pdfX = ann.x * scaleX;
            const pdfY = pdfHeight - ((ann.y + ann.height) * scaleY);
            const pdfW = ann.width * scaleX;
            const pdfH = ann.height * scaleY;

            if (ann.shapeType === 'rect') {
              newPage.drawRectangle({
                x: pdfX,
                y: pdfY,
                width: pdfW,
                height: pdfH,
                borderColor: color,
                borderWidth: thick,
                color: fill,
                opacity: ann.fillColor !== 'transparent' ? 0.25 : 1
              });
            } else if (ann.shapeType === 'circle') {
              newPage.drawEllipse({
                x: pdfX + pdfW / 2,
                y: pdfY + pdfH / 2,
                xScale: pdfW / 2,
                yScale: pdfH / 2,
                borderColor: color,
                borderWidth: thick,
                color: fill,
                opacity: ann.fillColor !== 'transparent' ? 0.25 : 1
              });
            }
          }
        }
      }

      const finalBytes = await finalPdfDoc.save();
      const blob = new Blob([finalBytes], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = fileName.replace(/\.pdf$/i, '') + '-edited.pdf';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);

      setStatus('success');
    } catch (err) {
      showError(err.message || 'Error compiling PDF output.');
    }
  };

  const resetEditor = () => {
    setRawFile(null);
    setFileName('');
    setFileSizeStr('');
    setPdfBytes(null);
    setPdfDoc(null);
    setPages([]);
    setCurrentPageKey('');
    setAnnotations([]);
    setSelectedId(null);
    setDrawingPoints([]);
    setStatus('idle');
  };

  // Render DOM elements for Page canvas references dynamically
  const WorkspacePageItem = ({ pageState, index }) => {
    const canvasRef = useRef(null);

    useEffect(() => {
      if (canvasRef.current) {
        renderWorkspacePage(pageState, canvasRef.current);
      }
    }, [pdfDoc, pageState.rotation, pageState.isBlank, pageState.isDeleted]);

    if (pageState.isDeleted) return null;

    const isCurrent = currentPageKey === pageState.key;
    const dims = pageDimensions[pageState.key] || { w: 600, h: 848 };

    return (
      <div
        id={`workspace-page-${pageState.key}`}
        onClick={() => setCurrentPageKey(pageState.key)}
        className={`relative bg-white shadow-lg border-2 rounded-2xl mx-auto mb-8 transition-all p-1.5 duration-200 select-none ${
          isCurrent ? 'border-violet-500 ring-2 ring-violet-500/10' : 'border-stone-200/80 hover:border-stone-300'
        }`}
        style={{ width: `${dims.w + 12}px` }}
      >
        <div className="flex justify-between items-center text-xs font-bold text-stone-500 px-3 py-1.5 border-b border-stone-50 mb-1.5">
          <span>Page {index + 1} {pageState.isBlank && '(Blank)'}</span>
          <div className="flex items-center gap-1.5">
            <button
              onClick={(e) => { e.stopPropagation(); rotatePage(pageState.key, -90); }}
              className="p-1 hover:bg-stone-100 rounded-md hover:text-stone-700 transition-colors"
              title="Rotate Left"
            >
              <RotateCw size={12} className="scale-x-[-1]" />
            </button>
            <button
              onClick={(e) => { e.stopPropagation(); rotatePage(pageState.key, 90); }}
              className="p-1 hover:bg-stone-100 rounded-md hover:text-stone-700 transition-colors"
              title="Rotate Right"
            >
              <RotateCw size={12} />
            </button>
            <button
              onClick={(e) => { e.stopPropagation(); deletePage(pageState.key); }}
              className="p-1 hover:bg-red-50 hover:text-red-600 rounded-md transition-colors"
              title="Delete Page"
            >
              <Trash2 size={12} />
            </button>
          </div>
        </div>

        <div
          className="relative overflow-hidden cursor-crosshair"
          style={{ width: `${dims.w}px`, height: `${dims.h}px` }}
          onMouseDown={(e) => handlePageMouseDown(pageState.key, e)}
          onMouseMove={(e) => handlePageMouseMove(pageState.key, e)}
          onMouseUp={() => handlePageMouseUp(pageState.key)}
          onMouseLeave={() => handlePageMouseUp(pageState.key)}
        >
          {pageState.isBlank ? (
            <div className="w-full h-full bg-white border border-dashed border-stone-100 rounded-xl" />
          ) : (
            <canvas ref={canvasRef} className="w-full h-full rounded-xl pointer-events-none" />
          )}

          {/* Render Annotation SVGs */}
          {renderAnnotations(pageState.key)}

          {/* Render Text/Signature Interactive Divs */}
          {annotations
            .filter((ann) => ann.pageKey === pageState.key)
            .map((ann) => {
              if (ann.type !== 'text' && ann.type !== 'signature') return null;
              const isSelected = selectedId === ann.id;
              
              if (ann.type === 'text') {
                return (
                  <div
                    key={ann.id}
                    className={`absolute select-none pointer-events-auto cursor-move font-sans flex items-center group/text-box rounded ${
                      isSelected ? 'border border-violet-500 bg-violet-50/50' : 'border border-transparent hover:border-stone-200'
                    }`}
                    style={{
                      left: ann.x,
                      top: ann.y,
                      color: ann.color,
                      fontSize: ann.fontSize,
                      fontFamily: ann.fontFamily,
                      fontWeight: ann.isBold ? 'bold' : 'normal',
                      fontStyle: ann.isItalic ? 'italic' : 'normal'
                    }}
                    onMouseDown={(e) => startDragMove(e, ann)}
                  >
                    {isSelected ? (
                      <input
                        type="text"
                        value={ann.text}
                        onChange={(e) => updateTextValue(ann.id, e.target.value)}
                        autoFocus
                        className="bg-transparent border-none outline-none ring-0 w-full min-w-[100px] text-inherit font-inherit px-1 py-0.5"
                        onBlur={() => {
                          if (!ann.text.trim()) {
                            deleteAnnotation(ann.id);
                          }
                        }}
                      />
                    ) : (
                      <span className="px-1 py-0.5 whitespace-nowrap">{ann.text}</span>
                    )}

                    {isSelected && (
                      <button
                        onClick={(e) => { e.stopPropagation(); deleteAnnotation(ann.id); }}
                        className="p-0.5 bg-red-500 text-white rounded hover:bg-red-600 ml-1.5 focus:outline-none transition-colors"
                        title="Delete text box"
                      >
                        <X size={10} />
                      </button>
                    )}
                  </div>
                );
              } else if (ann.type === 'signature') {
                return (
                  <div
                    key={ann.id}
                    className={`absolute select-none pointer-events-auto cursor-move group/sig flex items-center justify-center rounded p-1 ${
                      isSelected ? 'border border-violet-500 bg-violet-50/20' : 'border border-transparent hover:border-stone-200'
                    }`}
                    style={{
                      left: ann.x,
                      top: ann.y,
                      width: ann.width,
                      height: ann.height
                    }}
                    onMouseDown={(e) => startDragMove(e, ann)}
                  >
                    <img src={ann.imgData} alt="Signature" className="w-full h-full object-contain pointer-events-none" />
                    
                    {isSelected && (
                      <>
                        {/* Resize handle */}
                        <div
                          className="absolute right-0 bottom-0 w-2.5 h-2.5 bg-violet-500 border border-white cursor-se-resize rounded-full -translate-x-[-2px] -translate-y-[-2px]"
                          onMouseDown={(e) => startDragResize(e, ann)}
                        />
                        <button
                          onClick={(e) => { e.stopPropagation(); deleteAnnotation(ann.id); }}
                          className="absolute -top-2.5 -right-2.5 p-1 bg-red-500 text-white rounded-full hover:bg-red-600 focus:outline-none transition-colors"
                          title="Delete signature"
                        >
                          <X size={10} />
                        </button>
                      </>
                    )}
                  </div>
                );
              }
              return null;
            })}
        </div>
      </div>
    );
  };

  // Render Sidebar Thumbnail Page canvasses
  const SidebarThumbnailItem = ({ pageState, index }) => {
    const canvasRef = useRef(null);

    useEffect(() => {
      if (canvasRef.current) {
        renderThumbnailPage(pageState, canvasRef.current);
      }
    }, [pdfDoc, pageState.rotation, pageState.isBlank, pageState.isDeleted]);

    if (pageState.isDeleted) return null;

    const isCurrent = currentPageKey === pageState.key;

    return (
      <div
        onClick={() => {
          setCurrentPageKey(pageState.key);
          const el = document.getElementById(`workspace-page-${pageState.key}`);
          el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }}
        className={`p-2 bg-white rounded-2xl border-2 transition-all cursor-pointer text-center relative group ${
          isCurrent ? 'border-violet-500 shadow-sm bg-violet-50/10' : 'border-stone-200 hover:border-stone-300'
        }`}
      >
        <span className="absolute top-1.5 left-2 bg-stone-900/60 text-white text-[9px] font-bold px-1.5 py-0.5 rounded">
          {index + 1}
        </span>
        <div className="flex items-center justify-center p-1 bg-stone-50 border border-stone-100 rounded-xl max-w-full overflow-hidden">
          <canvas ref={canvasRef} className="max-w-[100px] h-[120px] object-contain pointer-events-none rounded" />
        </div>
        <div className="flex items-center justify-center gap-1.5 mt-2 opacity-80 group-hover:opacity-100 transition-opacity">
          <button
            onClick={(e) => { e.stopPropagation(); movePage(index, -1); }}
            disabled={index === 0}
            className="p-1 text-stone-400 hover:text-stone-700 hover:bg-stone-50 rounded disabled:opacity-20 transition-all"
            title="Move page up"
          >
            <ArrowUp size={10} />
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); movePage(index, 1); }}
            disabled={index === pages.filter((p) => !p.isDeleted).length - 1}
            className="p-1 text-stone-400 hover:text-stone-700 hover:bg-stone-50 rounded disabled:opacity-20 transition-all"
            title="Move page down"
          >
            <ArrowDown size={10} />
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); rotatePage(pageState.key, 90); }}
            className="p-1 text-stone-400 hover:text-stone-700 hover:bg-stone-50 rounded transition-all"
            title="Rotate Page"
          >
            <RotateCw size={10} />
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); deletePage(pageState.key); }}
            className="p-1 text-stone-400 hover:text-red-600 hover:bg-red-50 rounded transition-all"
            title="Delete Page"
          >
            <Trash2 size={10} />
          </button>
        </div>
      </div>
    );
  };

  const selectedAnnotation = annotations.find((ann) => ann.id === selectedId);

  // Return base UI depending on state
  return (
    <div className="w-full flex flex-col font-sans select-none text-left bg-stone-50 min-h-[70vh]">
      {/* 1. PDF.js Load Warning */}
      {!pdfjsLoaded && (
        <div className="p-8 text-center space-y-4">
          <div className="w-10 h-10 border-4 border-violet-500/20 border-t-violet-500 rounded-full animate-spin mx-auto"></div>
          <p className="text-stone-500 text-sm font-semibold">Initializing Document Renderer...</p>
        </div>
      )}

      {/* 2. Upload Screen */}
      {pdfjsLoaded && status === 'idle' && (
        <form
          onDragEnter={handleDrag}
          onDragOver={handleDrag}
          onDragLeave={handleDrag}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`border-2 border-dashed rounded-3xl p-12 text-center cursor-pointer transition-all ${
            dragActive ? 'border-violet-500 bg-violet-50/10' : 'border-stone-200 bg-white hover:bg-stone-50/50 m-4'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            className="hidden"
            onChange={handleFileChange}
            accept=".pdf"
          />
          <div className="flex flex-col items-center gap-3">
            <div className="p-4 bg-stone-50 border border-stone-100 rounded-2xl text-stone-400">
              <Upload size={32} className="stroke-1 text-violet-500" />
            </div>
            <div>
              <span className="text-sm font-semibold text-stone-700 block">
                Drag and drop your PDF here
              </span>
              <span className="text-xs text-stone-400 mt-1 block">
                or click to browse files
              </span>
            </div>
            <div className="px-3 py-1 bg-violet-50 rounded-lg text-[10px] text-violet-600 font-bold uppercase tracking-wider mt-2">
              Secure client-side editor
            </div>
          </div>
        </form>
      )}

      {/* 3. Loading Screen */}
      {status === 'loading' && (
        <div className="py-20 text-center space-y-4">
          <div className="w-12 h-12 border-4 border-violet-500/20 border-t-violet-500 rounded-full animate-spin mx-auto"></div>
          <div>
            <span className="text-sm font-semibold text-stone-700 block">Processing PDF...</span>
            <span className="text-xs text-stone-400 mt-1 block">{progressMsg}</span>
          </div>
        </div>
      )}

      {/* 4. Error Screen */}
      {status === 'error' && (
        <div className="p-8 max-w-md mx-auto space-y-6 text-center">
          <div className="p-4 bg-red-50 border border-red-100 rounded-2xl flex items-start gap-3 text-left">
            <AlertCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
            <div>
              <span className="text-sm font-bold text-red-800 block">Load Failed</span>
              <span className="text-xs text-red-600 block mt-0.5">{errorMessage}</span>
            </div>
          </div>
          <button
            onClick={resetEditor}
            className="w-full py-2.5 px-4 bg-stone-100 hover:bg-stone-200 text-stone-700 font-bold text-sm rounded-xl transition-all"
          >
            Try Again
          </button>
        </div>
      )}

      {/* 5. Success Screen */}
      {status === 'success' && (
        <div className="p-12 text-center max-w-md mx-auto space-y-6">
          <div className="p-5 bg-emerald-50/50 border border-emerald-100/50 rounded-2xl flex flex-col items-center gap-3">
            <div className="p-2.5 bg-emerald-100 text-emerald-600 rounded-full">
              <CheckCircle2 size={32} />
            </div>
            <div>
              <span className="text-base font-bold text-stone-800 block">PDF Compiled Successfully!</span>
              <p className="text-stone-500 text-xs mt-1">
                Your edited PDF has been exported and downloaded entirely client-side.
              </p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => setStatus('edit')}
              className="py-2.5 px-4 bg-stone-50 hover:bg-stone-100 border border-stone-200 text-stone-600 font-semibold text-sm rounded-xl transition-all"
            >
              Continue Editing
            </button>
            <button
              onClick={resetEditor}
              className="py-2.5 px-4 bg-violet-600 hover:bg-violet-700 text-white font-bold text-sm rounded-xl shadow-sm transition-all"
            >
              Edit Another
            </button>
          </div>
        </div>
      )}

      {/* 6. Active Editor Screen */}
      {status === 'edit' && (
        <div className="flex flex-col flex-1 h-[78vh] overflow-hidden bg-stone-100 relative">
          
          {/* Top Sticky Toolbar */}
          <div className="bg-white border-b border-stone-200 px-4 py-2 flex flex-wrap items-center justify-between gap-3 shadow-sm z-30 shrink-0">
            <div className="flex items-center gap-2">
              <div className="p-2 bg-violet-50 text-violet-600 rounded-xl">
                <File size={16} />
              </div>
              <div className="hidden sm:block">
                <span className="font-bold text-stone-800 text-xs block truncate max-w-[140px] md:max-w-[200px]" title={fileName}>
                  {fileName}
                </span>
                <span className="text-[10px] text-stone-400 block">{fileSizeStr}</span>
              </div>
            </div>

            {/* Editing Tools */}
            <div className="flex items-center gap-1.5 p-1 bg-stone-100 rounded-2xl">
              <button
                onClick={() => { setActiveTool('select'); setSelectedId(null); }}
                className={`p-2 rounded-xl transition-all ${
                  activeTool === 'select' ? 'bg-white text-violet-600 shadow-sm font-bold' : 'text-stone-500 hover:text-stone-800'
                }`}
                title="Select / Hand Tool"
              >
                <MousePointer size={16} />
              </button>
              <button
                onClick={() => { setActiveTool('text'); setSelectedId(null); }}
                className={`p-2 rounded-xl transition-all ${
                  activeTool === 'text' ? 'bg-white text-violet-600 shadow-sm' : 'text-stone-500 hover:text-stone-800'
                }`}
                title="Add Text"
              >
                <Type size={16} />
              </button>
              <button
                onClick={() => { setActiveTool('draw'); setSelectedId(null); }}
                className={`p-2 rounded-xl transition-all ${
                  activeTool === 'draw' ? 'bg-white text-violet-600 shadow-sm' : 'text-stone-500 hover:text-stone-800'
                }`}
                title="Freehand Draw"
              >
                <PenTool size={16} />
              </button>
              <button
                onClick={() => { setActiveTool('highlight'); setSelectedId(null); }}
                className={`p-2 rounded-xl transition-all ${
                  activeTool === 'highlight' ? 'bg-white text-violet-600 shadow-sm' : 'text-stone-500 hover:text-stone-800'
                }`}
                title="Text Highlight"
              >
                <Highlighter size={16} />
              </button>
              <button
                onClick={() => { setActiveTool('shape'); setSelectedId(null); }}
                className={`p-2 rounded-xl transition-all ${
                  activeTool === 'shape' ? 'bg-white text-violet-600 shadow-sm' : 'text-stone-500 hover:text-stone-800'
                }`}
                title="Draw Shapes"
              >
                <Square size={16} />
              </button>
              <button
                onClick={() => setSigModalOpen(true)}
                className={`p-2 rounded-xl transition-all ${
                  activeTool === 'signature-stamp' ? 'bg-white text-violet-600 shadow-sm' : 'text-stone-500 hover:text-stone-800'
                }`}
                title="Add Signature"
              >
                <SigIcon size={16} />
              </button>
            </div>

            {/* Quick Properties */}
            <div className="flex items-center gap-3">
              {/* Color Swatches */}
              {(activeTool === 'draw' || activeTool === 'shape' || activeTool === 'text' || activeTool === 'signature-stamp') && (
                <div className="flex items-center gap-1 bg-stone-50 p-1 rounded-xl border border-stone-200/50">
                  {COLORS.filter(c => activeTool !== 'highlight' || c.hex === '#ffea00').map((c) => (
                    <button
                      key={c.hex}
                      onClick={() => {
                        setActiveColor(c.hex);
                        if (selectedAnnotation) {
                          setAnnotations((prev) =>
                            prev.map((ann) => {
                              if (ann.id !== selectedId) return ann;
                              if (ann.type === 'text') return { ...ann, color: c.hex };
                              if (ann.type === 'shape') return { ...ann, strokeColor: c.hex };
                              if (ann.type === 'stroke') return { ...ann, color: c.hex };
                              return ann;
                            })
                          );
                        }
                      }}
                      className="w-4 h-4 rounded-full border border-stone-200 flex items-center justify-center transition-transform hover:scale-110 active:scale-95"
                      style={{ backgroundColor: c.hex }}
                    >
                      {(selectedAnnotation?.color === c.hex || selectedAnnotation?.strokeColor === c.hex || activeColor === c.hex) && (
                        <Check size={8} className={c.hex === '#ffffff' || c.hex === '#ffea00' ? 'text-stone-800' : 'text-white'} />
                      )}
                    </button>
                  ))}
                </div>
              )}

              {/* Text Font Size / Line Thickness */}
              {activeTool === 'text' && (
                <select
                  value={activeFontSize}
                  onChange={(e) => {
                    const sz = Number(e.target.value);
                    setActiveFontSize(sz);
                    if (selectedAnnotation && selectedAnnotation.type === 'text') {
                      setAnnotations((prev) =>
                        prev.map((ann) => (ann.id === selectedId ? { ...ann, fontSize: sz } : ann))
                      );
                    }
                  }}
                  className="px-2 py-1 text-xs border border-stone-200 bg-white text-stone-700 font-bold rounded-lg focus:outline-none focus:border-violet-500"
                >
                  {FONT_SIZES.map((sz) => (
                    <option key={sz} value={sz}>{sz}px</option>
                  ))}
                </select>
              )}

              {/* Stroke width */}
              {(activeTool === 'draw' || activeTool === 'shape') && (
                <select
                  value={activeStrokeWidth}
                  onChange={(e) => {
                    const sw = Number(e.target.value);
                    setActiveStrokeWidth(sw);
                    if (selectedAnnotation && (selectedAnnotation.type === 'shape' || selectedAnnotation.type === 'stroke')) {
                      setAnnotations((prev) =>
                        prev.map((ann) => (ann.id === selectedId ? { ...ann, strokeWidth: sw } : ann))
                      );
                    }
                  }}
                  className="px-2 py-1 text-xs border border-stone-200 bg-white text-stone-700 font-bold rounded-lg focus:outline-none focus:border-violet-500"
                >
                  {STROKE_WIDTHS.map((sw) => (
                    <option key={sw} value={sw}>Width: {sw}px</option>
                  ))}
                </select>
              )}

              {/* Active shape type selector */}
              {activeTool === 'shape' && (
                <div className="flex gap-1">
                  <button
                    onClick={() => setActiveShapeType('rect')}
                    className={`px-2 py-1 text-[10px] font-bold rounded-lg uppercase tracking-wider border ${
                      activeShapeType === 'rect' ? 'bg-stone-900 text-white border-stone-900' : 'bg-white border-stone-200 text-stone-500 hover:text-stone-700'
                    }`}
                  >
                    Rect
                  </button>
                  <button
                    onClick={() => setActiveShapeType('circle')}
                    className={`px-2 py-1 text-[10px] font-bold rounded-lg uppercase tracking-wider border ${
                      activeShapeType === 'circle' ? 'bg-stone-900 text-white border-stone-900' : 'bg-white border-stone-200 text-stone-500 hover:text-stone-700'
                    }`}
                  >
                    Circle
                  </button>
                </div>
              )}
            </div>

            {/* Global Actions */}
            <div className="flex items-center gap-2">
              <button
                onClick={addBlankPage}
                className="hidden md:flex items-center gap-1 py-1.5 px-3 bg-stone-100 hover:bg-stone-200 text-stone-600 rounded-xl text-xs font-bold transition-all"
                title="Append blank page"
              >
                <Plus size={14} />
                <span>Blank Page</span>
              </button>
              <button
                onClick={resetEditor}
                className="p-1.5 text-stone-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all"
                title="Reset Workspace"
              >
                <RefreshCw size={16} />
              </button>
              <button
                onClick={exportEditedPdf}
                className="flex items-center gap-1.5 py-1.5 px-4 bg-violet-600 hover:bg-violet-700 text-white font-bold text-xs rounded-xl shadow-md shadow-violet-600/10 active:scale-[0.98] transition-all cursor-pointer"
              >
                <Download size={14} />
                <span>Download PDF</span>
              </button>
            </div>
          </div>

          {/* Main workspace frame */}
          <div className="flex flex-1 overflow-hidden">
            
            {/* Left sidebar - thumbnails */}
            <div className="w-[150px] md:w-[180px] bg-white border-r border-stone-200 p-3 overflow-y-auto space-y-4 shrink-0 flex flex-col justify-between select-none">
              <div className="space-y-4">
                <span className="text-[10px] font-bold text-stone-400 uppercase tracking-wider block">
                  Pages ({pages.filter(p => !p.isDeleted).length})
                </span>
                <div className="space-y-3.5">
                  {pages.map((p, idx) => (
                    <SidebarThumbnailItem key={p.key} pageState={p} index={idx} />
                  ))}
                </div>
              </div>

              <button
                onClick={addBlankPage}
                className="w-full flex items-center justify-center gap-1 py-2 bg-stone-50 hover:bg-stone-100 text-stone-600 border border-stone-200 border-dashed rounded-xl text-xs font-bold transition-all mt-4"
              >
                <Plus size={12} />
                <span>Add Blank Page</span>
              </button>
            </div>

            {/* Central viewing scrollbox */}
            <div className="flex-1 overflow-y-auto p-4 md:p-8 flex flex-col items-center bg-stone-100 scroll-smooth">
              {pages.filter(p => !p.isDeleted).map((p, idx) => (
                <WorkspacePageItem key={p.key} pageState={p} index={idx} />
              ))}
            </div>

            {/* Properties sidebar - active if an annotation is selected */}
            {selectedAnnotation && (
              <div className="w-[200px] bg-white border-l border-stone-200 p-4 overflow-y-auto shrink-0 hidden lg:flex flex-col text-left space-y-4 shadow-xl z-20">
                <div className="flex items-center justify-between border-b border-stone-100 pb-2">
                  <span className="text-xs font-bold text-stone-400 uppercase tracking-wider flex items-center gap-1">
                    <Sliders size={12} />
                    Properties
                  </span>
                  <button onClick={() => setSelectedId(null)} className="text-stone-400 hover:text-stone-600">
                    <X size={14} />
                  </button>
                </div>

                <div className="space-y-3">
                  <span className="text-[10px] font-bold text-stone-400 uppercase tracking-wider">Type</span>
                  <span className="px-2.5 py-1 bg-stone-50 border border-stone-100 text-stone-700 font-bold rounded-lg text-xs capitalize block">
                    {selectedAnnotation.type} {selectedAnnotation.shapeType && `(${selectedAnnotation.shapeType})`}
                  </span>
                </div>

                {selectedAnnotation.type === 'text' && (
                  <div className="space-y-3">
                    <label className="text-[10px] font-bold text-stone-400 uppercase tracking-wider block">Text Value</label>
                    <textarea
                      value={selectedAnnotation.text}
                      onChange={(e) => updateTextValue(selectedAnnotation.id, e.target.value)}
                      rows={3}
                      className="w-full text-xs border border-stone-200 bg-stone-50/50 rounded-xl p-2 focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 font-medium text-stone-700 resize-none"
                    />
                  </div>
                )}

                <button
                  onClick={() => deleteAnnotation(selectedAnnotation.id)}
                  className="w-full py-2 bg-red-50 hover:bg-red-100 text-red-600 font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 transition-colors border border-red-100 mt-4"
                >
                  <Trash2 size={12} />
                  <span>Delete Annotation</span>
                </button>
              </div>
            )}

          </div>

          {/* Signature Modal */}
          {sigModalOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
              <div onClick={() => setSigModalOpen(false)} className="absolute inset-0 bg-stone-900/40 backdrop-blur-sm" />
              <div className="relative w-full max-w-md bg-white border border-stone-100 rounded-3xl shadow-2xl z-10 overflow-hidden text-left animate-in fade-in zoom-in-95 duration-200">
                <div className="flex justify-between items-center p-5 border-b border-stone-100">
                  <h3 className="font-bold text-stone-900 font-serif flex items-center gap-1.5">
                    <SigIcon size={18} className="text-violet-500" />
                    Create Signature
                  </h3>
                  <button onClick={() => setSigModalOpen(false)} className="p-1 hover:bg-stone-50 rounded-lg text-stone-400 hover:text-stone-700">
                    <X size={18} />
                  </button>
                </div>

                {/* Tabs */}
                <div className="flex border-b border-stone-100">
                  {['draw', 'type', 'upload'].map((tab) => (
                    <button
                      key={tab}
                      onClick={() => setSigTab(tab)}
                      className={`flex-1 py-3 text-center text-xs font-bold capitalize transition-all border-b-2 ${
                        sigTab === tab ? 'border-violet-500 text-violet-600 bg-violet-50/10' : 'border-transparent text-stone-400 hover:text-stone-700'
                      }`}
                    >
                      {tab}
                    </button>
                  ))}
                </div>

                <div className="p-5 bg-stone-50/50">
                  {sigTab === 'draw' && (
                    <div className="space-y-4">
                      <div className="bg-white border border-stone-200 rounded-2xl overflow-hidden shadow-sm relative h-40">
                        <canvas
                          ref={sigCanvasRef}
                          width={400}
                          height={160}
                          className="w-full h-full cursor-crosshair"
                          onMouseDown={startDrawingSig}
                          onMouseMove={drawSig}
                          onMouseUp={stopDrawingSig}
                          onMouseLeave={stopDrawingSig}
                          onTouchStart={startDrawingSig}
                          onTouchMove={drawSig}
                          onTouchEnd={stopDrawingSig}
                        />
                      </div>
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={clearSigCanvas}
                          className="px-3 py-1.5 bg-stone-100 hover:bg-stone-200 text-stone-600 rounded-xl text-xs font-bold transition-all"
                        >
                          Clear canvas
                        </button>
                      </div>
                    </div>
                  )}

                  {sigTab === 'type' && (
                    <div className="space-y-4">
                      <div>
                        <label className="block text-[10px] font-bold text-stone-400 uppercase tracking-wider mb-1.5">Enter Name</label>
                        <input
                          type="text"
                          value={typedSigName}
                          onChange={(e) => setTypedSigName(e.target.value)}
                          placeholder="Your Name"
                          maxLength={25}
                          className="w-full px-3 py-2 bg-white border border-stone-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 font-medium text-stone-700 transition-all"
                        />
                      </div>
                      
                      {/* Fonts */}
                      <div>
                        <label className="block text-[10px] font-bold text-stone-400 uppercase tracking-wider mb-1.5 font-sans">Select Font Style</label>
                        <div className="grid grid-cols-3 gap-2">
                          {['Pacifico', 'Great Vibes', 'Caveat'].map((f) => (
                            <button
                              key={f}
                              onClick={() => setTypedSigFont(f)}
                              className={`py-2 px-1 text-xs border rounded-xl transition-all ${
                                typedSigFont === f ? 'border-violet-500 bg-violet-50/20 text-violet-600 font-bold' : 'border-stone-200 hover:bg-stone-100 text-stone-500'
                              }`}
                            >
                              <span style={{ fontFamily: f }}>{f}</span>
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Preview box */}
                      {typedSigName && (
                        <div className="bg-white border border-stone-200 rounded-2xl p-4 text-center shadow-sm relative h-20 flex items-center justify-center overflow-hidden">
                          <span
                            className="text-stone-800 select-none"
                            style={{ fontFamily: typedSigFont, fontSize: '32px' }}
                          >
                            {typedSigName}
                          </span>
                        </div>
                      )}
                    </div>
                  )}

                  {sigTab === 'upload' && (
                    <div className="space-y-4 text-center">
                      <div
                        onClick={() => document.getElementById('sig-image-file')?.click()}
                        className="border-2 border-dashed border-stone-200 rounded-2xl p-6 bg-white hover:bg-stone-50/50 cursor-pointer transition-all flex flex-col items-center gap-2"
                      >
                        <Upload size={24} className="text-stone-400" />
                        <span className="text-xs font-semibold text-stone-600">Select Signature Image</span>
                        <span className="text-[10px] text-stone-400">PNG files with transparent background work best</span>
                      </div>
                      <input
                        id="sig-image-file"
                        type="file"
                        accept="image/png,image/jpeg,image/jpg"
                        className="hidden"
                        onChange={handleSignatureUpload}
                      />
                    </div>
                  )}
                </div>

                {/* Footer */}
                <div className="bg-white border-t border-stone-100 px-5 py-4 flex justify-end gap-2 text-xs font-bold">
                  <button
                    onClick={() => setSigModalOpen(false)}
                    className="px-4 py-2 bg-stone-50 hover:bg-stone-100 text-stone-600 rounded-xl transition-all"
                  >
                    Cancel
                  </button>
                  {sigTab !== 'upload' && (
                    <button
                      onClick={saveSignature}
                      disabled={sigTab === 'type' ? !typedSigName.trim() : false}
                      className="px-4 py-2 bg-violet-600 hover:bg-violet-700 text-white rounded-xl shadow-sm disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                    >
                      Save Signature
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

        </div>
      )}
    </div>
  );
}
