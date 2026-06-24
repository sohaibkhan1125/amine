import React from 'react';
import { Routes, Route } from 'react-router-dom';
import HomePage from './pages/HomePage';
import CompressPdfPage from './components/pages/CompressPdfPage';
import MergePdfPage from './components/pages/MergePdfPage';
import PdfToWordPage from './components/pages/PdfToWordPage';
import ImagesToPdfPage from './components/pages/ImagesToPdfPage';
import WordToPdfPage from './components/pages/WordToPdfPage';
import SplitPdfPage from './components/pages/SplitPdfPage';
import PdfToJpgPage from './components/pages/PdfToJpgPage';
import PdfEditorPage from './components/pages/PdfEditorPage';
import PdfToTextPage from './components/pages/PdfToTextPage';
import RotatePdfPage from './components/pages/RotatePdfPage';
import PdfToExcelPage from './components/pages/PdfToExcelPage';
import BackgroundRemoverPage from './components/pages/BackgroundRemoverPage';
import PhotoResizerPage from './components/pages/PhotoResizerPage';
import ImageCompressorPage from './components/pages/ImageCompressorPage';
import JpgToPngPage from './components/pages/JpgToPngPage';
import GifToPngPage from './components/pages/GifToPngPage';
import AgeCalculatorPage from './components/pages/AgeCalculatorPage';
import BmiCalculatorPage from './components/pages/BmiCalculatorPage';

function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/compress-pdf" element={<CompressPdfPage />} />
      <Route path="/merge-pdf" element={<MergePdfPage />} />
      <Route path="/pdf-to-word" element={<PdfToWordPage />} />
      <Route path="/images-to-pdf" element={<ImagesToPdfPage />} />
      <Route path="/word-to-pdf" element={<WordToPdfPage />} />
      <Route path="/split-pdf" element={<SplitPdfPage />} />
      <Route path="/pdf-to-jpg" element={<PdfToJpgPage />} />
      <Route path="/pdf-editor" element={<PdfEditorPage />} />
      <Route path="/pdf-to-text" element={<PdfToTextPage />} />
      <Route path="/rotate-pdf" element={<RotatePdfPage />} />
      <Route path="/pdf-to-excel" element={<PdfToExcelPage />} />
      <Route path="/background-remover" element={<BackgroundRemoverPage />} />
      <Route path="/photo-resizer" element={<PhotoResizerPage />} />
      <Route path="/image-compressor" element={<ImageCompressorPage />} />
      <Route path="/jpg-to-png" element={<JpgToPngPage />} />
      <Route path="/gif-to-png" element={<GifToPngPage />} />
      <Route path="/age-calculator" element={<AgeCalculatorPage />} />
      <Route path="/bmi-calculator" element={<BmiCalculatorPage />} />
    </Routes>
  );
}

export default App;
