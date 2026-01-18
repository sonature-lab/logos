import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Logo } from './Logo';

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
        
        <div className="flex flex-col items-center gap-2 z-10 mt-4">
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
        </div>
      </div>

      {/* Semantic Variations Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full max-w-4xl px-4">
        
        {/* Card 1: Full Lockup */}
        <div className={`group flex flex-col items-center gap-6 p-10 rounded-2xl border transition-all duration-300 ${theme.cardItem}`}>
          <Logo className="h-10 w-auto transition-all duration-500" color={displayColor} isDark={isDark} />
          <div className={`${theme.itemText} text-xs font-mono transition-colors`}>Full Lockup</div>
        </div>

        {/* Card 2: Symbol Only */}
        <div className={`group flex flex-col items-center gap-6 p-10 rounded-2xl border transition-all duration-300 ${theme.cardItem}`}>
          <Logo className="h-10 w-auto transition-all duration-500" showText={false} color={displayColor} isDark={isDark} />
          <div className={`${theme.itemText} text-xs font-mono transition-colors`}>Symbol Only</div>
        </div>

        {/* Card 3: Small Size */}
        <div className={`group flex flex-col items-center gap-6 p-10 rounded-2xl border transition-all duration-300 ${theme.cardItem}`}>
          <Logo className="h-6 w-auto transition-all duration-500" color={displayColor} isDark={isDark} />
          <div className={`${theme.itemText} text-xs font-mono transition-colors`}>Small / Header</div>
        </div>

      </div>
    </div>
  );
};

const root = createRoot(document.getElementById('root') as HTMLElement);
root.render(<App />);