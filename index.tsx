import React, { useState, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import { Logo } from './Logo';

type DownloadFormat = 'svg' | 'png' | 'jpg';

// Generate standalone SVG string for download
const generateLogoSvg = (showText: boolean, color?: string, isDark: boolean = true): string => {
  const gradientId = "fankatsu-gradient-download";
  const fillValue = color || `url(#${gradientId})`;
  const textColor = isDark ? '#FFFFFF' : '#111827';

  // Calculate viewBox based on whether text is shown
  const width = showText ? 200 : 40;
  const height = 40;

  let gradientDef = '';
  if (!color) {
    gradientDef = `
      <defs>
        <linearGradient id="${gradientId}" x1="0" y1="0" x2="40" y2="40" gradientUnits="userSpaceOnUse">
          <stop stop-color="#8B5CF6" />
          <stop offset="1" stop-color="#EC4899" />
        </linearGradient>
      </defs>`;
  }

  let textElement = '';
  if (showText) {
    const katsuFill = color || `url(#${gradientId})`;
    textElement = `
      <text x="48" y="28" font-family="system-ui, -apple-system, sans-serif" font-size="20" font-weight="800">
        <tspan fill="${textColor}">FAN</tspan><tspan fill="${katsuFill}">KATSU</tspan>
      </text>`;
  }

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg viewBox="0 0 ${width} ${height}" width="${width * 4}" height="${height * 4}" fill="none" xmlns="http://www.w3.org/2000/svg">
  ${gradientDef}
  <path d="M20 36.5L18.4 34.9C11.2 27.7 6 22.5 6 15.5C6 9.5 10.5 5 16.5 5C18.5 5 20.4 5.6 22 6.8C20.5 8.2 19.5 10.2 19.5 12.5C19.5 16.6 22.9 20 27 20C28.5 20 29.9 19.5 31 18.7L31.5 19.3C32.4 20.3 32.4 21.8 31.5 22.8L20 36.5Z" fill="${fillValue}" />
  <circle cx="31" cy="11" r="5" fill="${fillValue}" />
  ${textElement}
</svg>`;
};

// Download handler
const downloadLogo = async (format: DownloadFormat, showText: boolean, color?: string, isDark: boolean = true) => {
  const svgString = generateLogoSvg(showText, color, isDark);
  const fileName = showText ? 'fankatsu-logo' : 'fankatsu-symbol';

  if (format === 'svg') {
    const blob = new Blob([svgString], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${fileName}.svg`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    return;
  }

  // For PNG and JPG, render SVG to canvas
  const img = new Image();
  const svgBlob = new Blob([svgString], { type: 'image/svg+xml' });
  const url = URL.createObjectURL(svgBlob);

  img.onload = () => {
    const canvas = document.createElement('canvas');
    const scale = 4; // High resolution
    canvas.width = img.width * scale;
    canvas.height = img.height * scale;
    const ctx = canvas.getContext('2d')!;

    // For JPG, fill with background color
    if (format === 'jpg') {
      ctx.fillStyle = isDark ? '#030712' : '#F9FAFB';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    ctx.scale(scale, scale);
    ctx.drawImage(img, 0, 0);

    const mimeType = format === 'png' ? 'image/png' : 'image/jpeg';
    const quality = format === 'jpg' ? 0.95 : undefined;

    canvas.toBlob((blob) => {
      if (blob) {
        const downloadUrl = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = downloadUrl;
        a.download = `${fileName}.${format}`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(downloadUrl);
      }
    }, mimeType, quality);

    URL.revokeObjectURL(url);
  };

  img.src = url;
};

// Download dropdown component
const DownloadButton: React.FC<{
  showText: boolean;
  color?: string;
  isDark: boolean;
  theme: {
    itemText: string;
  };
}> = ({ showText, color, isDark, theme }) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const formats: { id: DownloadFormat; label: string }[] = [
    { id: 'svg', label: 'SVG (Default)' },
    { id: 'png', label: 'PNG' },
    { id: 'jpg', label: 'JPG' },
  ];

  const handleDownload = (format: DownloadFormat) => {
    downloadLogo(format, showText, color, isDark);
    setIsOpen(false);
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-200
          ${isDark
            ? 'bg-gray-800 hover:bg-gray-700 text-gray-300 hover:text-white'
            : 'bg-gray-100 hover:bg-gray-200 text-gray-600 hover:text-gray-900'
          }`}
      >
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4">
          <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
        </svg>
        Download
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className={`w-3 h-3 transition-transform ${isOpen ? 'rotate-180' : ''}`}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
        </svg>
      </button>

      {isOpen && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />
          <div className={`absolute top-full left-1/2 -translate-x-1/2 mt-2 py-1 rounded-lg shadow-xl border z-50 min-w-[120px]
            ${isDark
              ? 'bg-gray-800 border-gray-700'
              : 'bg-white border-gray-200'
            }`}
          >
            {formats.map((format) => (
              <button
                key={format.id}
                onClick={() => handleDownload(format.id)}
                className={`w-full px-4 py-2 text-left text-xs font-medium transition-colors
                  ${isDark
                    ? 'text-gray-300 hover:bg-gray-700 hover:text-white'
                    : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                  }`}
              >
                {format.label}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

const App = () => {
  // undefined means "Original Gradient"
  const [selectedColorId, setSelectedColorId] = useState<string>('original');
  const [isDark, setIsDark] = useState(true);

  // Color Definitions with Smart Dark Mode Adaptation
  const colors = [
    { 
      id: 'original',
      name: 'Original', 
      value: undefined, // Uses gradient
      bgClass: 'bg-gradient-to-br from-violet-500 to-pink-500' 
    },
    { 
      id: 'burgundy',
      name: 'Burgundy', 
      value: '#800020', // Deep Burgundy for Light Mode
      darkValue: '#E11D48', // Vibrant Ruby for Dark Mode (Better Contrast)
      bgClass: 'bg-[#800020]' 
    },
    { 
      id: 'violet',
      name: 'Violet', 
      value: '#8B5CF6', 
      darkValue: '#A78BFA', // Slightly lighter Violet for Dark Mode
      bgClass: 'bg-[#8B5CF6]' 
    },
    { 
      id: 'monochrome',
      name: 'Mono', 
      value: '#111827', // Black for Light Mode
      darkValue: '#FFFFFF', // White for Dark Mode
      bgClass: 'bg-white border border-gray-200' 
    },
  ];

  const selectedColorObj = colors.find(c => c.id === selectedColorId) || colors[0];
  
  // Calculate the actual display color based on current mode
  const displayColor = isDark && selectedColorObj.darkValue 
    ? selectedColorObj.darkValue 
    : selectedColorObj.value;

  // Theme configuration based on isDark state
  const theme = {
    bg: isDark ? 'bg-gray-950' : 'bg-gray-50',
    textPrimary: isDark ? 'text-white' : 'text-gray-900',
    textSecondary: isDark ? 'text-gray-500' : 'text-gray-500', 
    cardMain: isDark 
      ? 'bg-gradient-to-b from-gray-900 to-gray-950 border-gray-800/50 shadow-2xl' 
      : 'bg-white border-gray-200 shadow-xl shadow-gray-200/50',
    cardItem: isDark 
      ? 'bg-gray-900/40 border-gray-800/50 hover:bg-gray-900/60 hover:border-gray-700' 
      : 'bg-white border-gray-200 hover:border-violet-300 shadow-sm hover:shadow-md',
    itemText: isDark ? 'text-gray-600 group-hover:text-gray-400' : 'text-gray-500 group-hover:text-gray-700',
    switcherBg: isDark ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200 shadow-lg',
    toggleBtn: isDark ? 'bg-gray-800 text-yellow-400' : 'bg-gray-100 text-gray-600',
  };

  return (
    <div className={`flex flex-col items-center justify-center min-h-screen p-8 gap-12 animate-fade-in transition-colors duration-500 ${theme.bg}`}>
      
      {/* Top Controls: Theme Switcher & Mode Toggle */}
      <div className="fixed top-8 right-8 z-30 flex gap-4">
         <button 
            onClick={() => setIsDark(!isDark)}
            className={`p-3 rounded-full transition-all duration-300 hover:scale-110 ${theme.toggleBtn}`}
            aria-label="Toggle Dark Mode"
         >
            {isDark ? (
                // Sun Icon
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v2.25m6.364.386l-1.591 1.591M21 12h-2.25m-.386 6.364l-1.591-1.591M12 18.75V21m-4.773-4.227l-1.591 1.591M5.25 12H3m4.227-4.773L5.636 5.636M15.75 12a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0z" />
                </svg>
            ) : (
                // Moon Icon
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5 text-violet-600">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21.752 15.002A9.718 9.718 0 0118 15.75c-5.385 0-9.75-4.365-9.75-9.75 0-1.33.266-2.597.748-3.752A9.753 9.753 0 003 11.25C3 16.635 7.365 21 12.75 21a9.753 9.753 0 009.002-5.998z" />
                </svg>
            )}
         </button>
      </div>

      {/* Color Switcher Controls */}
      <div className={`flex items-center gap-4 p-4 rounded-full border transition-colors duration-500 z-20 ${theme.switcherBg}`}>
        <span className={`text-xs font-bold uppercase tracking-wider px-2 ${theme.textSecondary}`}>Theme</span>
        {colors.map((c) => (
          <button
            key={c.id}
            onClick={() => setSelectedColorId(c.id)}
            className={`w-8 h-8 rounded-full transition-all duration-300 ring-2 ring-offset-2 ${isDark ? 'ring-offset-gray-950' : 'ring-offset-white'} ${c.bgClass} ${selectedColorId === c.id ? `ring-current scale-110 ${isDark ? 'text-white' : 'text-gray-900'}` : 'ring-transparent hover:scale-110 opacity-70 hover:opacity-100'}`}
            title={c.name}
            aria-label={`Select ${c.name} color`}
          />
        ))}
      </div>

      {/* Main Logo Showcase */}
      <div className={`flex flex-col items-center gap-8 p-16 rounded-[2.5rem] border relative overflow-hidden w-full max-w-2xl transition-all duration-500 ${theme.cardMain}`}>
         {/* Dynamic Glow based on selection */}
         <div 
            className="absolute top-0 left-0 w-full h-full opacity-20 pointer-events-none transition-colors duration-500"
            style={{
                background: displayColor 
                    ? `radial-gradient(circle at 50% 0%, ${displayColor}, transparent 60%)`
                    : `radial-gradient(circle at 50% 0%, #8B5CF6, transparent 60%)`
            }}
         ></div>

        <Logo 
            className="h-32 md:h-40 w-auto z-10 drop-shadow-2xl transition-all duration-500" 
            color={displayColor} 
            isDark={isDark}
        />
        
        <div className="flex flex-col items-center gap-3 z-10 mt-4">
          <h1 className={`${theme.textSecondary} text-xs font-bold tracking-[0.3em] uppercase transition-colors duration-500`}>Identity System</h1>
          <div className="flex flex-col items-center">
            <p className={`${isDark ? 'text-gray-400' : 'text-gray-500'} text-[10px] font-mono tracking-widest uppercase transition-colors duration-500`}>
                Mode: {selectedColorObj.name}
            </p>
            {/* Show Hex Code Feedback */}
            {displayColor && (
                <p className={`text-[10px] font-mono mt-1 ${isDark ? 'text-gray-600' : 'text-gray-400'}`}>
                    Hex: {displayColor} {isDark && selectedColorObj.darkValue && selectedColorObj.darkValue !== selectedColorObj.value && '(Adaptive)'}
                </p>
            )}
          </div>
          <div className="mt-2">
            <DownloadButton showText={true} color={displayColor} isDark={isDark} theme={theme} />
          </div>
        </div>
      </div>

      {/* Semantic Variations Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full max-w-4xl px-4">

        {/* Card 1: Full Lockup */}
        <div className={`group flex flex-col items-center gap-4 p-8 rounded-2xl border transition-all duration-300 ${theme.cardItem}`}>
          <div className="h-16 flex items-center justify-center">
            <Logo className="h-10 w-auto transition-all duration-500" color={displayColor} isDark={isDark} />
          </div>
          <div className={`${theme.itemText} text-xs font-mono transition-colors`}>Full Lockup</div>
          <DownloadButton showText={true} color={displayColor} isDark={isDark} theme={theme} />
        </div>

        {/* Card 2: Symbol Only */}
        <div className={`group flex flex-col items-center gap-4 p-8 rounded-2xl border transition-all duration-300 ${theme.cardItem}`}>
          <div className="h-16 flex items-center justify-center">
            <Logo className="h-10 w-auto transition-all duration-500" showText={false} color={displayColor} isDark={isDark} />
          </div>
          <div className={`${theme.itemText} text-xs font-mono transition-colors`}>Symbol Only</div>
          <DownloadButton showText={false} color={displayColor} isDark={isDark} theme={theme} />
        </div>

        {/* Card 3: Small Size */}
        <div className={`group flex flex-col items-center gap-4 p-8 rounded-2xl border transition-all duration-300 ${theme.cardItem}`}>
          <div className="h-16 flex items-center justify-center">
            <Logo className="h-6 w-auto transition-all duration-500" color={displayColor} isDark={isDark} />
          </div>
          <div className={`${theme.itemText} text-xs font-mono transition-colors`}>Small / Header</div>
          <DownloadButton showText={true} color={displayColor} isDark={isDark} theme={theme} />
        </div>

      </div>
    </div>
  );
};

const root = createRoot(document.getElementById('root') as HTMLElement);
root.render(<App />);