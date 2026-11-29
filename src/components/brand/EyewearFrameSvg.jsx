import React from 'react';

/**
 * Parametric precision SVG renderer for KLARA eyewear silhouettes.
 * Used across the Live Virtual Try-On overlay, snapshot capture,
 * and technical size blueprint diagrams.
 */
export function EyewearFrameSvg({
  shape = 'Rectangular',
  frameColor = '#171717',
  lensColor = '#2A2C2E',
  lensOpacity = 0.55,
  isOptical = false,
  className = 'w-full h-auto',
  showReflections = true,
  ...rest
}) {
  const effectiveLensOpacity = isOptical ? 0.14 : lensOpacity;
  const strokeWidth = shape === 'Aviator' || shape === 'Round' ? 4.2 : 7.5;
  const bridgeStroke = shape === 'Aviator' ? 3.8 : 6.2;

  const renderShapeGeometry = () => {
    switch (shape) {
      case 'Aviator':
        return (
          <>
            {/* Double Bridge Top Bar */}
            <path
              d="M72 42 Q150 37 228 42"
              stroke={frameColor}
              strokeWidth="3.4"
              strokeLinecap="round"
              fill="none"
            />
            {/* Lower Arch Bridge */}
            <path
              d="M126 57 Q150 47 174 57"
              stroke={frameColor}
              strokeWidth="3.2"
              strokeLinecap="round"
              fill="none"
            />
            {/* Left Lens */}
            <path
              d="M36 48 C36 40 124 38 130 56 C133 88 112 114 82 114 C50 114 34 86 36 48 Z"
              fill={lensColor}
              fillOpacity={effectiveLensOpacity}
              stroke={frameColor}
              strokeWidth={strokeWidth}
              strokeLinejoin="round"
            />
            {/* Right Lens */}
            <path
              d="M264 48 C264 40 176 38 170 56 C167 88 188 114 218 114 C250 114 266 86 264 48 Z"
              fill={lensColor}
              fillOpacity={effectiveLensOpacity}
              stroke={frameColor}
              strokeWidth={strokeWidth}
              strokeLinejoin="round"
            />
          </>
        );

      case 'Cat-Eye':
        return (
          <>
            {/* Bridge */}
            <path
              d="M128 58 Q150 51 172 58"
              stroke={frameColor}
              strokeWidth={bridgeStroke}
              strokeLinecap="round"
              fill="none"
            />
            {/* Left Cat-Eye */}
            <path
              d="M22 42 C48 44 120 42 132 58 C134 84 114 102 82 102 C48 102 28 76 22 42 Z"
              fill={lensColor}
              fillOpacity={effectiveLensOpacity}
              stroke={frameColor}
              strokeWidth={strokeWidth}
              strokeLinejoin="round"
            />
            {/* Right Cat-Eye */}
            <path
              d="M278 42 C252 44 180 42 168 58 C166 84 186 102 218 102 C252 102 272 76 278 42 Z"
              fill={lensColor}
              fillOpacity={effectiveLensOpacity}
              stroke={frameColor}
              strokeWidth={strokeWidth}
              strokeLinejoin="round"
            />
            {/* Champagne Gold Temple Pins */}
            <rect x="28" y="49" width="8" height="3" rx="1.5" fill="#B69A72" />
            <rect x="264" y="49" width="8" height="3" rx="1.5" fill="#B69A72" />
          </>
        );

      case 'Round':
        return (
          <>
            {/* Keyhole Bridge */}
            <path
              d="M129 64 Q150 52 171 64"
              stroke={frameColor}
              strokeWidth={bridgeStroke}
              strokeLinecap="round"
              fill="none"
            />
            <circle
              cx="84"
              cy="71"
              r="44"
              fill={lensColor}
              fillOpacity={effectiveLensOpacity}
              stroke={frameColor}
              strokeWidth={strokeWidth}
            />
            <circle
              cx="216"
              cy="71"
              r="44"
              fill={lensColor}
              fillOpacity={effectiveLensOpacity}
              stroke={frameColor}
              strokeWidth={strokeWidth}
            />
          </>
        );

      case 'Geometric':
        return (
          <>
            <path
              d="M126 57 L174 57"
              stroke={frameColor}
              strokeWidth={bridgeStroke}
              strokeLinecap="round"
              fill="none"
            />
            {/* Left Octagon */}
            <polygon
              points="46,42 112,42 132,60 124,98 104,110 56,110 34,94 34,58"
              fill={lensColor}
              fillOpacity={effectiveLensOpacity}
              stroke={frameColor}
              strokeWidth={strokeWidth}
              strokeLinejoin="round"
            />
            {/* Right Octagon */}
            <polygon
              points="254,42 188,42 168,60 176,98 196,110 244,110 266,94 266,58"
              fill={lensColor}
              fillOpacity={effectiveLensOpacity}
              stroke={frameColor}
              strokeWidth={strokeWidth}
              strokeLinejoin="round"
            />
          </>
        );

      case 'Oversized':
        return (
          <>
            <path
              d="M128 54 Q150 49 172 54"
              stroke={frameColor}
              strokeWidth="8"
              strokeLinecap="round"
              fill="none"
            />
            <rect
              x="28"
              y="38"
              width="104"
              height="78"
              rx="18"
              fill={lensColor}
              fillOpacity={effectiveLensOpacity}
              stroke={frameColor}
              strokeWidth="8.5"
            />
            <rect
              x="168"
              y="38"
              width="104"
              height="78"
              rx="18"
              fill={lensColor}
              fillOpacity={effectiveLensOpacity}
              stroke={frameColor}
              strokeWidth="8.5"
            />
            <circle cx="35" cy="49" r="2.2" fill="#B69A72" />
            <circle cx="265" cy="49" r="2.2" fill="#B69A72" />
          </>
        );

      case 'Rectangular':
      default:
        return (
          <>
            <path
              d="M128 57 Q150 52 172 57"
              stroke={frameColor}
              strokeWidth={bridgeStroke}
              strokeLinecap="round"
              fill="none"
            />
            <rect
              x="32"
              y="44"
              width="98"
              height="62"
              rx="12"
              fill={lensColor}
              fillOpacity={effectiveLensOpacity}
              stroke={frameColor}
              strokeWidth={strokeWidth}
            />
            <rect
              x="170"
              y="44"
              width="98"
              height="62"
              rx="12"
              fill={lensColor}
              fillOpacity={effectiveLensOpacity}
              stroke={frameColor}
              strokeWidth={strokeWidth}
            />
            <rect x="37" y="51" width="6" height="2.4" rx="1" fill="#B69A72" />
            <rect x="257" y="51" width="6" height="2.4" rx="1" fill="#B69A72" />
          </>
        );
    }
  };

  return (
    <svg
      viewBox="0 0 300 140"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      {...rest}
    >
      {/* Subtle temple ear-arm stubs on left/right */}
      <path d="M12 52 L32 52" stroke={frameColor} strokeWidth="5.5" strokeLinecap="round" />
      <path d="M268 52 L288 52" stroke={frameColor} strokeWidth="5.5" strokeLinecap="round" />

      {renderShapeGeometry()}

      {/* Diagonal optical specular reflection */}
      {showReflections && (
        <g opacity={isOptical ? 0.35 : 0.22} pointerEvents="none">
          <path d="M56 50 L82 50 L62 96 L44 96 Z" fill="#FFFFFF" />
          <path d="M194 50 L220 50 L200 96 L182 96 Z" fill="#FFFFFF" />
        </g>
      )}
    </svg>
  );
}
