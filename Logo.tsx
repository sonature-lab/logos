import React from 'react';

interface LogoProps {
  className?: string;
  showText?: boolean;
  color?: string; // Optional: If provided, renders the logo in a solid color instead of the gradient
  isDark?: boolean; // Controls the color of the "FAN" text (White for dark mode, Dark for light mode)
}

export const Logo: React.FC<LogoProps> = ({ 
  className = "h-10 w-auto", 
  showText = true, 
  color,
  isDark = true 
}) => {
  const gradientId = "fankatsu-gradient";
  const fillValue = color || `url(#${gradientId})`;

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <svg
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-full w-auto aspect-square"
        aria-label="Fankatsu Logo Symbol"
      >
        {/* Define gradient only if no solid color is provided to keep DOM clean */}
        {!color && (
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="40" y2="40" gradientUnits="userSpaceOnUse">
              <stop stopColor="#8B5CF6" /> {/* Violet-500 */}
              <stop offset="1" stopColor="#EC4899" /> {/* Pink-500 */}
            </linearGradient>
          </defs>
        )}
        
        {/* Left Part of Heart (Fan) */}
        <path
          d="M20 36.5L18.4 34.9C11.2 27.7 6 22.5 6 15.5C6 9.5 10.5 5 16.5 5C18.5 5 20.4 5.6 22 6.8C20.5 8.2 19.5 10.2 19.5 12.5C19.5 16.6 22.9 20 27 20C28.5 20 29.9 19.5 31 18.7L31.5 19.3C32.4 20.3 32.4 21.8 31.5 22.8L20 36.5Z"
          fill={fillValue}
        />
        
        {/* Right Top Dot/Node (Creator/Crypto Node) - Completes the heart abstractly */}
        <circle cx="31" cy="11" r="5" fill={fillValue} />
      </svg>

      {showText && (
        <span className={`font-extrabold text-2xl tracking-tight select-none transition-colors duration-300 ${isDark ? 'text-white' : 'text-gray-900'}`}>
          FAN
          <span 
            className={!color ? "text-transparent bg-clip-text bg-gradient-to-r from-violet-500 to-pink-500" : ""}
            style={color ? { color: color } : {}}
          >
            KATSU
          </span>
        </span>
      )}
    </div>
  );
};