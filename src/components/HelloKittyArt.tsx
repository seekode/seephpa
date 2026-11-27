import React from 'react';

interface SvgProps {
  className?: string;
}

/** Iconic Hello Kitty head SVG (white oval head, ears, dot eyes, yellow nose, whiskers, signature red/pink bow) */
export const HelloKittyHead: React.FC<SvgProps> = ({ className = 'w-10 h-10' }) => (
  <svg
    viewBox="0 0 120 104"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    {/* Left & Right Ears */}
    <path
      d="M25 46 C18 22, 22 10, 34 14 C44 17, 50 26, 52 32"
      fill="#FFFFFF"
      stroke="#2D1622"
      strokeWidth="4.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M95 46 C102 22, 98 10, 86 14 C76 17, 70 26, 68 32"
      fill="#FFFFFF"
      stroke="#2D1622"
      strokeWidth="4.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    {/* Inner Left Ear subtle blush */}
    <path d="M29 33 C27 23, 29 19, 36 21 C40 23, 43 27, 45 31 Z" fill="#FBCFE8" />

    {/* Main Oval Head */}
    <ellipse
      cx="60"
      cy="60"
      rx="44"
      ry="34"
      fill="#FFFFFF"
      stroke="#2D1622"
      strokeWidth="4.2"
    />

    {/* Rosy Cheeks */}
    <ellipse cx="32" cy="68" rx="6.5" ry="3.8" fill="#F9A8D4" opacity="0.7" />
    <ellipse cx="88" cy="68" rx="6.5" ry="3.8" fill="#F9A8D4" opacity="0.7" />

    {/* Eyes */}
    <ellipse cx="42" cy="60" rx="4.2" ry="5.5" fill="#2D1622" />
    <ellipse cx="78" cy="60" rx="4.2" ry="5.5" fill="#2D1622" />
    {/* Tiny eye shine */}
    <circle cx="40.8" cy="58.2" r="1.4" fill="#FFFFFF" />
    <circle cx="76.8" cy="58.2" r="1.4" fill="#FFFFFF" />

    {/* Signature Yellow Oval Nose */}
    <ellipse
      cx="60"
      cy="67"
      rx="5.5"
      ry="4"
      fill="#FACC15"
      stroke="#2D1622"
      strokeWidth="2.6"
    />

    {/* Left Whiskers */}
    <path d="M8 54 L26 57" stroke="#2D1622" strokeWidth="3.5" strokeLinecap="round" />
    <path d="M6 64 L25 65" stroke="#2D1622" strokeWidth="3.5" strokeLinecap="round" />
    <path d="M10 74 L27 72" stroke="#2D1622" strokeWidth="3.5" strokeLinecap="round" />

    {/* Right Whiskers */}
    <path d="M112 54 L94 57" stroke="#2D1622" strokeWidth="3.5" strokeLinecap="round" />
    <path d="M114 64 L95 65" stroke="#2D1622" strokeWidth="3.5" strokeLinecap="round" />
    <path d="M110 74 L93 72" stroke="#2D1622" strokeWidth="3.5" strokeLinecap="round" />

    {/* Iconic Red/Hot-Pink Bow on Right Ear */}
    <g transform="translate(82, 26) rotate(22)">
      <ellipse cx="-12" cy="0" rx="11" ry="8.5" fill="#F43F5E" stroke="#2D1622" strokeWidth="3.2" />
      <ellipse cx="12" cy="0" rx="11" ry="8.5" fill="#F43F5E" stroke="#2D1622" strokeWidth="3.2" />
      <circle cx="-8" cy="0" r="3" fill="#FDA4AF" />
      <circle cx="8" cy="0" r="3" fill="#FDA4AF" />
      <circle cx="0" cy="0" r="6" fill="#FB7185" stroke="#2D1622" strokeWidth="3.2" />
    </g>
  </svg>
);

/** Iconic Hello Kitty Bow SVG */
export const HelloKittyBow: React.FC<SvgProps> = ({ className = 'w-7 h-5' }) => (
  <svg
    viewBox="0 0 64 42"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <ellipse cx="16" cy="21" rx="13" ry="11" fill="#F43F5E" stroke="#2D1622" strokeWidth="3.4" />
    <ellipse cx="48" cy="21" rx="13" ry="11" fill="#F43F5E" stroke="#2D1622" strokeWidth="3.4" />
    <circle cx="20" cy="21" r="3.5" fill="#FDA4AF" />
    <circle cx="44" cy="21" r="3.5" fill="#FDA4AF" />
    <circle cx="32" cy="21" r="7.5" fill="#FB7185" stroke="#2D1622" strokeWidth="3.4" />
  </svg>
);
