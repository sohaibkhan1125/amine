export const categories = [
  { id: 'all', name: 'All Tools' },
  { id: 'pdf', name: 'PDF Tools' },
  { id: 'image', name: 'Image Tools' },
  { id: 'calculator', name: 'Calculators' },
  { id: 'converter', name: 'Converters' },
  { id: 'generator', name: 'Generators' }
];

export const toolsData = [
  // PDF Tools
  {
    id: 'compress-pdf',
    name: 'Compress PDF',
    category: 'pdf',
    route: '/compress-pdf',
    description: 'Reduce the file size of your PDF documents while keeping maximum quality.',
    iconName: 'FileDown',
    colorTheme: {
      bg: 'bg-red-50 hover:bg-red-100/50',
      iconBg: 'bg-red-100 text-red-600',
      border: 'border-red-100 hover:border-red-200',
      accent: 'red'
    }
  },
  {
    id: 'merge-pdf',
    name: 'Merge PDF',
    category: 'pdf',
    route: '/merge-pdf',
    description: 'Combine multiple PDF files into a single document in any order you want.',
    iconName: 'Combine',
    colorTheme: {
      bg: 'bg-orange-50 hover:bg-orange-100/50',
      iconBg: 'bg-orange-100 text-orange-600',
      border: 'border-orange-100 hover:border-orange-200',
      accent: 'orange'
    }
  },
  {
    id: 'pdf-to-word',
    name: 'PDF to Word',
    category: 'pdf',
    route: '/pdf-to-word',
    description: 'Convert PDF files to editable DOCX documents with precise text formatting.',
    iconName: 'FileText',
    colorTheme: {
      bg: 'bg-blue-50 hover:bg-blue-100/50',
      iconBg: 'bg-blue-100 text-blue-600',
      border: 'border-blue-100 hover:border-blue-200',
      accent: 'blue'
    }
  },
  {
    id: 'images-to-pdf',
    name: 'Images to PDF',
    category: 'pdf',
    route: '/images-to-pdf',
    description: 'Convert JPG, PNG, and standard images into formatted PDF documents.',
    iconName: 'ImagePlay',
    colorTheme: {
      bg: 'bg-emerald-50 hover:bg-emerald-100/50',
      iconBg: 'bg-emerald-100 text-emerald-600',
      border: 'border-emerald-100 hover:border-emerald-200',
      accent: 'emerald'
    }
  },
  {
    id: 'word-to-pdf',
    name: 'Word to PDF',
    category: 'pdf',
    route: '/word-to-pdf',
    description: 'Convert Word DOCX documents to high-quality PDF files online.',
    iconName: 'FileUp',
    colorTheme: {
      bg: 'bg-sky-50 hover:bg-sky-100/50',
      iconBg: 'bg-sky-100 text-sky-600',
      border: 'border-sky-100 hover:border-sky-200',
      accent: 'sky'
    }
  },
  {
    id: 'split-pdf',
    name: 'Split PDF',
    category: 'pdf',
    route: '/split-pdf',
    description: 'Split a PDF file into separate pages or extract specific pages to a new file.',
    iconName: 'Scissors',
    colorTheme: {
      bg: 'bg-indigo-50 hover:bg-indigo-100/50',
      iconBg: 'bg-indigo-100 text-indigo-600',
      border: 'border-indigo-100 hover:border-indigo-200',
      accent: 'indigo'
    }
  },
  {
    id: 'pdf-to-jpg',
    name: 'PDF to JPG',
    category: 'pdf',
    route: '/pdf-to-jpg',
    description: 'Extract all embedded images or convert entire PDF pages to high-quality JPGs.',
    iconName: 'FileImage',
    colorTheme: {
      bg: 'bg-pink-50 hover:bg-pink-100/50',
      iconBg: 'bg-pink-100 text-pink-600',
      border: 'border-pink-100 hover:border-pink-200',
      accent: 'pink'
    }
  },
  {
    id: 'delete-pdf-pages',
    name: 'Delete PDF Pages',
    category: 'pdf',
    route: '/delete-pdf-pages',
    description: 'Easily remove pages from your PDF file and download the cleaned document.',
    iconName: 'Trash2',
    colorTheme: {
      bg: 'bg-rose-50 hover:bg-rose-100/50',
      iconBg: 'bg-rose-100 text-rose-600',
      border: 'border-rose-100 hover:border-rose-200',
      accent: 'rose'
    }
  },
  {
    id: 'pdf-editor',
    name: 'PDF Editor',
    category: 'pdf',
    route: '/pdf-editor',
    description: 'Add text, shapes, notes, and highlights to your PDF file on the fly.',
    iconName: 'Edit3',
    colorTheme: {
      bg: 'bg-violet-50 hover:bg-violet-100/50',
      iconBg: 'bg-violet-100 text-violet-600',
      border: 'border-violet-100 hover:border-violet-200',
      accent: 'violet'
    }
  },
  {
    id: 'pdf-to-text',
    name: 'PDF to Text',
    category: 'pdf',
    route: '/pdf-to-text',
    description: 'Extract raw text content from PDF files for editing or indexing.',
    iconName: 'AlignLeft',
    colorTheme: {
      bg: 'bg-teal-50 hover:bg-teal-100/50',
      iconBg: 'bg-teal-100 text-teal-600',
      border: 'border-teal-100 hover:border-teal-200',
      accent: 'teal'
    }
  },
  {
    id: 'rotate-pdf',
    name: 'Rotate PDF',
    category: 'pdf',
    route: '/rotate-pdf',
    description: 'Rotate single or all pages in a PDF file to portrait or landscape orientations.',
    iconName: 'RotateCw',
    colorTheme: {
      bg: 'bg-amber-50 hover:bg-amber-100/50',
      iconBg: 'bg-amber-100 text-amber-600',
      border: 'border-amber-100 hover:border-amber-200',
      accent: 'amber'
    }
  },
  {
    id: 'pdf-to-excel',
    name: 'PDF to Excel',
    category: 'pdf',
    route: '/pdf-to-excel',
    description: 'Extract tables from PDF files into editable XLS or CSV spreadsheets.',
    iconName: 'FileSpreadsheet',
    colorTheme: {
      bg: 'bg-green-50 hover:bg-green-100/50',
      iconBg: 'bg-green-100 text-green-600',
      border: 'border-green-100 hover:border-green-200',
      accent: 'green'
    }
  },

  // Image Tools
  {
    id: 'background-remover',
    name: 'Background Remover',
    category: 'image',
    route: '/background-remover',
    description: 'Remove backgrounds from photos automatically in one click using modern AI detection.',
    iconName: 'Sparkles',
    colorTheme: {
      bg: 'bg-fuchsia-50 hover:bg-fuchsia-100/50',
      iconBg: 'bg-fuchsia-100 text-fuchsia-600',
      border: 'border-fuchsia-100 hover:border-fuchsia-200',
      accent: 'fuchsia'
    }
  },
  {
    id: 'photo-resizer',
    name: 'Photo Resizer',
    category: 'image',
    route: '/photo-resizer',
    description: 'Resize image dimensions by width, height, or aspect ratio for web or social media.',
    iconName: 'Maximize2',
    colorTheme: {
      bg: 'bg-cyan-50 hover:bg-cyan-100/50',
      iconBg: 'bg-cyan-100 text-cyan-600',
      border: 'border-cyan-100 hover:border-cyan-200',
      accent: 'cyan'
    }
  },
  {
    id: 'image-compressor',
    name: 'Image Compressor',
    category: 'image',
    route: '/image-compressor',
    description: 'Compress PNG, JPG, and WebP images to save disk space without losing visual clarity.',
    iconName: 'Gauge',
    colorTheme: {
      bg: 'bg-yellow-50 hover:bg-yellow-100/50',
      iconBg: 'bg-yellow-100 text-yellow-600',
      border: 'border-yellow-100 hover:border-yellow-200',
      accent: 'yellow'
    }
  },
  {
    id: 'jpg-to-png',
    name: 'JPG to PNG',
    category: 'image',
    route: '/jpg-to-png',
    description: 'Convert JPG images to transparent PNG files quickly and easily.',
    iconName: 'ArrowLeftRight',
    colorTheme: {
      bg: 'bg-purple-50 hover:bg-purple-100/50',
      iconBg: 'bg-purple-100 text-purple-600',
      border: 'border-purple-100 hover:border-purple-200',
      accent: 'purple'
    }
  },
  {
    id: 'gif-to-png',
    name: 'GIF to PNG',
    category: 'image',
    route: '/gif-to-png',
    description: 'Extract individual frames or convert animated and static GIF files to standard PNGs.',
    iconName: 'Film',
    colorTheme: {
      bg: 'bg-lime-50 hover:bg-lime-100/50',
      iconBg: 'bg-lime-100 text-lime-600',
      border: 'border-lime-100 hover:border-lime-200',
      accent: 'lime'
    }
  },

  // Calculator Tools
  {
    id: 'age-calculator',
    name: 'Age Calculator',
    category: 'calculator',
    route: '/age-calculator',
    description: 'Calculate your exact age in years, months, weeks, days, hours, and minutes.',
    iconName: 'Calendar',
    colorTheme: {
      bg: 'bg-red-50 hover:bg-red-100/50',
      iconBg: 'bg-red-100 text-red-600',
      border: 'border-red-100 hover:border-red-200',
      accent: 'red'
    }
  },
  {
    id: 'bmi-calculator',
    name: 'BMI Calculator',
    category: 'calculator',
    route: '/bmi-calculator',
    description: 'Calculate your Body Mass Index (BMI) instantly based on your height and weight.',
    iconName: 'Activity',
    colorTheme: {
      bg: 'bg-emerald-50 hover:bg-emerald-100/50',
      iconBg: 'bg-emerald-100 text-emerald-600',
      border: 'border-emerald-100 hover:border-emerald-200',
      accent: 'emerald'
    }
  },
  {
    id: 'percentage-calculator',
    name: 'Percentage Calculator',
    category: 'calculator',
    description: 'Solve percentage problems, changes, percentage increases/decreases, and ratios.',
    iconName: 'Percent',
    colorTheme: {
      bg: 'bg-amber-50 hover:bg-amber-100/50',
      iconBg: 'bg-amber-100 text-amber-600',
      border: 'border-amber-100 hover:border-amber-200',
      accent: 'amber'
    }
  },

  // Converter Tools
  {
    id: 'unit-converter',
    name: 'Unit Converter',
    category: 'converter',
    description: 'Convert lengths, weights, areas, volumes, temperatures, and data measurements.',
    iconName: 'Ruler',
    colorTheme: {
      bg: 'bg-blue-50 hover:bg-blue-100/50',
      iconBg: 'bg-blue-100 text-blue-600',
      border: 'border-blue-100 hover:border-blue-200',
      accent: 'blue'
    }
  },
  {
    id: 'currency-converter',
    name: 'Currency Converter',
    category: 'converter',
    description: 'Calculate real-time exchanges between major international fiat currencies.',
    iconName: 'Coins',
    colorTheme: {
      bg: 'bg-teal-50 hover:bg-teal-100/50',
      iconBg: 'bg-teal-100 text-teal-600',
      border: 'border-teal-100 hover:border-teal-200',
      accent: 'teal'
    }
  },

  // Generator Tools
  {
    id: 'qr-code-generator',
    name: 'QR Code Generator',
    category: 'generator',
    description: 'Create instantly downloadable QR codes for URLs, text messages, Wi-Fi, or contacts.',
    iconName: 'QrCode',
    colorTheme: {
      bg: 'bg-indigo-50 hover:bg-indigo-100/50',
      iconBg: 'bg-indigo-100 text-indigo-600',
      border: 'border-indigo-100 hover:border-indigo-200',
      accent: 'indigo'
    }
  }
];
