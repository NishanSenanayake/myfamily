import { useState } from 'react';
import { X, Palette } from 'lucide-react';

interface AvatarCreatorProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (avatar: CustomAvatar) => void;
  currentAvatar?: CustomAvatar;
}

export interface CustomAvatar {
  faceShape: string;
  skinTone: string;
  eyes: string;
  eyeColor: string;
  eyebrows: string;
  nose: string;
  mouth: string;
  hair: string;
  hairColor: string;
  facialHair: string;
  accessory: string;
  clothingStyle: string;
  clothingColor: string;
}

const FACE_SHAPES = ['round', 'oval', 'square', 'heart', 'diamond', 'oblong', 'triangle'];
const SKIN_TONES = ['#FFDFC4', '#F0D5BE', '#E8BFA8', '#D8A882', '#C68642', '#8D5524', '#3D2817', '#231709'];
const EYE_STYLES = ['standard', 'almond', 'wide', 'narrow', 'hooded', 'upturned', 'downturned'];
const EYE_COLORS = ['#4A90E2', '#2C3E50', '#27AE60', '#8B4513', '#7F8C8D', '#5DADE2', '#145A32', '#784212'];
const EYEBROW_STYLES = ['straight', 'arched', 'rounded', 'angled', 'bushy', 'thin'];
const NOSE_STYLES = ['button', 'roman', 'straight', 'wide', 'narrow', 'hooked', 'upturned'];
const MOUTH_STYLES = ['smile', 'neutral', 'wide', 'small', 'smirk', 'grin', 'serious', 'pout'];
const HAIR_STYLES = ['short', 'long', 'bob', 'bun', 'curly', 'pixie', 'wavy', 'afro', 'braids', 'ponytail', 'buzz'];
const HAIR_COLORS = ['#2C1B18', '#6F4E37', '#B7410E', '#FFD700', '#E6E6FA', '#FF6B9D', '#8B4513', '#000000', '#696969', '#C0C0C0'];
const FACIAL_HAIR = ['none', 'stubble', 'goatee', 'full', 'mustache', 'soul-patch'];
const ACCESSORIES = ['none', 'glasses', 'sunglasses', 'earrings', 'necklace', 'hat', 'cap'];
const CLOTHING_STYLES = ['tshirt', 'hoodie', 'sweater', 'collared', 'vneck', 'tank'];
const CLOTHING_COLORS = ['#00BCD4', '#E74C3C', '#2ECC71', '#F39C12', '#9B59B6', '#34495E', '#1ABC9C', '#E67E22', '#ECF0F1', '#2C3E50'];

function CartoonAvatar({ avatar, size = 200 }: { avatar: CustomAvatar; size?: number }) {
  const scale = size / 200;

  const getSkinShade = (tone: string, adjustment: number) => {
    const hex = tone.replace('#', '');
    const r = parseInt(hex.substr(0, 2), 16);
    const g = parseInt(hex.substr(2, 2), 16);
    const b = parseInt(hex.substr(4, 2), 16);
    return `rgb(${Math.max(0, Math.min(255, r + adjustment))}, ${Math.max(0, Math.min(255, g + adjustment))}, ${Math.max(0, Math.min(255, b + adjustment))})`;
  };

  const getColorShade = (color: string, adjustment: number) => {
    const hex = color.replace('#', '');
    const r = parseInt(hex.substr(0, 2), 16);
    const g = parseInt(hex.substr(2, 2), 16);
    const b = parseInt(hex.substr(4, 2), 16);
    return `rgb(${Math.max(0, Math.min(255, r + adjustment))}, ${Math.max(0, Math.min(255, g + adjustment))}, ${Math.max(0, Math.min(255, b + adjustment))})`;
  };

  const renderFace = () => {
    const paths = {
      round: 'M100,35 Q130,35 140,60 Q145,80 140,100 Q130,120 100,125 Q70,120 60,100 Q55,80 60,60 Q70,35 100,35 Z',
      oval: 'M100,30 Q135,30 142,65 Q145,85 140,105 Q130,125 100,130 Q70,125 60,105 Q55,85 58,65 Q65,30 100,30 Z',
      square: 'M75,35 L125,35 Q135,35 135,45 L135,110 Q135,120 125,120 L75,120 Q65,120 65,110 L65,45 Q65,35 75,35 Z',
      heart: 'M100,35 Q125,30 138,50 Q143,65 140,80 Q135,95 125,105 Q115,115 100,125 Q85,115 75,105 Q65,95 60,80 Q57,65 62,50 Q75,30 100,35 Z',
      diamond: 'M100,25 Q120,30 130,50 Q140,70 135,90 Q125,110 100,125 Q75,110 65,90 Q60,70 70,50 Q80,30 100,25 Z',
      oblong: 'M100,25 Q130,25 138,50 Q143,75 138,100 Q130,125 100,130 Q70,125 62,100 Q57,75 62,50 Q70,25 100,25 Z',
      triangle: 'M100,30 Q125,35 135,55 Q145,80 143,100 Q135,118 100,125 Q65,118 57,100 Q55,80 65,55 Q75,35 100,30 Z'
    };

    const shadowPaths = {
      round: 'M65,85 Q60,95 62,105 Q70,118 100,122 Q85,120 72,108 Q62,98 65,85 Z',
      oval: 'M63,90 Q58,100 60,110 Q68,123 100,128 Q82,125 68,110 Q58,100 63,90 Z',
      square: 'M70,85 Q65,95 65,105 L65,110 Q65,120 75,120 L100,120 Q75,118 70,105 Q68,95 70,85 Z',
      heart: 'M65,85 Q62,95 65,105 Q72,115 100,122 Q80,115 70,100 Q65,90 65,85 Z',
      diamond: 'M70,90 Q65,100 70,110 Q80,120 100,122 Q85,115 75,105 Q70,95 70,90 Z',
      oblong: 'M63,90 Q58,105 62,115 Q70,125 100,128 Q80,123 68,110 Q60,100 63,90 Z',
      triangle: 'M62,90 Q58,100 62,110 Q72,120 100,122 Q80,118 68,105 Q62,95 62,90 Z'
    };

    const cheekPaths = {
      round: 'M70,90 Q65,95 68,100',
      oval: 'M68,92 Q64,97 67,102',
      square: 'M72,88 Q68,93 71,98',
      heart: 'M70,88 Q66,93 69,98',
      diamond: 'M72,90 Q68,95 71,100',
      oblong: 'M68,95 Q64,100 67,105',
      triangle: 'M68,92 Q64,97 67,102'
    };

    return (
      <>
        <defs>
          <linearGradient id="faceGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={avatar.skinTone} />
            <stop offset="50%" stopColor={getSkinShade(avatar.skinTone, -8)} />
            <stop offset="100%" stopColor={getSkinShade(avatar.skinTone, -15)} />
          </linearGradient>
          <radialGradient id="cheekBlush">
            <stop offset="0%" stopColor="#FF9999" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#FF9999" stopOpacity="0" />
          </radialGradient>
        </defs>
        <path d={paths[avatar.faceShape as keyof typeof paths]} fill="url(#faceGradient)" />
        <path d={shadowPaths[avatar.faceShape as keyof typeof shadowPaths]} fill={getSkinShade(avatar.skinTone, -30)} opacity="0.15" />

        <ellipse cx="75" cy="95" rx="8" ry="6" fill="url(#cheekBlush)" />
        <ellipse cx="125" cy="95" rx="8" ry="6" fill="url(#cheekBlush)" />

        <path d={cheekPaths[avatar.faceShape as keyof typeof cheekPaths]} stroke={getSkinShade(avatar.skinTone, -20)} strokeWidth="0.5" fill="none" opacity="0.3" />
        <path d="M130,90 Q134,95 131,100" stroke={getSkinShade(avatar.skinTone, -20)} strokeWidth="0.5" fill="none" opacity="0.3" />
      </>
    );
  };

  const renderNose = () => {
    const noseStyles = {
      button: (
        <>
          <ellipse cx="100" cy="90" rx="4" ry="5" fill={getSkinShade(avatar.skinTone, -15)} opacity="0.3" />
          <ellipse cx="97" cy="92" rx="2" ry="2.5" fill={getSkinShade(avatar.skinTone, -25)} opacity="0.4" />
          <ellipse cx="103" cy="92" rx="2" ry="2.5" fill={getSkinShade(avatar.skinTone, -25)} opacity="0.4" />
          <path d="M98,88 Q100,85 102,88" stroke={getSkinShade(avatar.skinTone, -30)} strokeWidth="1" fill="none" opacity="0.3" />
        </>
      ),
      roman: (
        <>
          <path d="M100,78 Q99,85 100,92" stroke={getSkinShade(avatar.skinTone, -30)} strokeWidth="1.5" fill="none" opacity="0.4" />
          <ellipse cx="97" cy="92" rx="2.5" ry="3" fill={getSkinShade(avatar.skinTone, -25)} opacity="0.4" />
          <ellipse cx="103" cy="92" rx="2.5" ry="3" fill={getSkinShade(avatar.skinTone, -25)} opacity="0.4" />
          <path d="M100,78 L102,88" stroke={getSkinShade(avatar.skinTone, -20)} strokeWidth="0.8" fill="none" opacity="0.3" />
        </>
      ),
      straight: (
        <>
          <line x1="100" y1="80" x2="100" y2="92" stroke={getSkinShade(avatar.skinTone, -30)} strokeWidth="1.2" opacity="0.4" />
          <ellipse cx="97" cy="92" rx="2" ry="2.5" fill={getSkinShade(avatar.skinTone, -25)} opacity="0.4" />
          <ellipse cx="103" cy="92" rx="2" ry="2.5" fill={getSkinShade(avatar.skinTone, -25)} opacity="0.4" />
        </>
      ),
      wide: (
        <>
          <ellipse cx="100" cy="90" rx="6" ry="5" fill={getSkinShade(avatar.skinTone, -15)} opacity="0.25" />
          <ellipse cx="95" cy="92" rx="3" ry="2.5" fill={getSkinShade(avatar.skinTone, -25)} opacity="0.45" />
          <ellipse cx="105" cy="92" rx="3" ry="2.5" fill={getSkinShade(avatar.skinTone, -25)} opacity="0.45" />
          <line x1="100" y1="82" x2="100" y2="90" stroke={getSkinShade(avatar.skinTone, -30)} strokeWidth="1" opacity="0.3" />
        </>
      ),
      narrow: (
        <>
          <line x1="100" y1="82" x2="100" y2="92" stroke={getSkinShade(avatar.skinTone, -30)} strokeWidth="0.8" opacity="0.4" />
          <ellipse cx="98" cy="92" rx="1.5" ry="2" fill={getSkinShade(avatar.skinTone, -25)} opacity="0.4" />
          <ellipse cx="102" cy="92" rx="1.5" ry="2" fill={getSkinShade(avatar.skinTone, -25)} opacity="0.4" />
        </>
      ),
      hooked: (
        <>
          <path d="M100,78 Q102,85 103,90 Q103,92 101,93" stroke={getSkinShade(avatar.skinTone, -30)} strokeWidth="1.3" fill="none" opacity="0.4" />
          <ellipse cx="97" cy="93" rx="2" ry="2.5" fill={getSkinShade(avatar.skinTone, -25)} opacity="0.4" />
          <ellipse cx="103" cy="93" rx="2" ry="2.5" fill={getSkinShade(avatar.skinTone, -25)} opacity="0.4" />
        </>
      ),
      upturned: (
        <>
          <path d="M100,85 Q100,88 100,91" stroke={getSkinShade(avatar.skinTone, -30)} strokeWidth="1" fill="none" opacity="0.4" />
          <path d="M96,91 Q100,90 104,91" stroke={getSkinShade(avatar.skinTone, -30)} strokeWidth="1.2" fill="none" opacity="0.3" />
          <ellipse cx="97" cy="91" rx="2" ry="2" fill={getSkinShade(avatar.skinTone, -25)} opacity="0.35" />
          <ellipse cx="103" cy="91" rx="2" ry="2" fill={getSkinShade(avatar.skinTone, -25)} opacity="0.35" />
        </>
      )
    };

    return noseStyles[avatar.nose as keyof typeof noseStyles] || noseStyles.button;
  };

  const renderEyebrows = () => {
    const leftX = 80;
    const rightX = 120;
    const y = 65;

    const eyebrowStyles = {
      straight: (
        <>
          <path d={`M${leftX - 8},${y} L${leftX + 8},${y}`} stroke="#2C1B18" strokeWidth="2.5" strokeLinecap="round" opacity="0.75" />
          <path d={`M${rightX - 8},${y} L${rightX + 8},${y}`} stroke="#2C1B18" strokeWidth="2.5" strokeLinecap="round" opacity="0.75" />
        </>
      ),
      arched: (
        <>
          <path d={`M${leftX - 8},${y + 2} Q${leftX},${y - 3} ${leftX + 8},${y + 2}`} stroke="#2C1B18" strokeWidth="2.5" fill="none" strokeLinecap="round" opacity="0.75" />
          <path d={`M${rightX - 8},${y + 2} Q${rightX},${y - 3} ${rightX + 8},${y + 2}`} stroke="#2C1B18" strokeWidth="2.5" fill="none" strokeLinecap="round" opacity="0.75" />
        </>
      ),
      rounded: (
        <>
          <path d={`M${leftX - 8},${y} Q${leftX},${y - 2} ${leftX + 8},${y}`} stroke="#2C1B18" strokeWidth="2.8" fill="none" strokeLinecap="round" opacity="0.75" />
          <path d={`M${rightX - 8},${y} Q${rightX},${y - 2} ${rightX + 8},${y}`} stroke="#2C1B18" strokeWidth="2.8" fill="none" strokeLinecap="round" opacity="0.75" />
        </>
      ),
      angled: (
        <>
          <path d={`M${leftX - 8},${y + 3} L${leftX},${y - 2} L${leftX + 8},${y + 1}`} stroke="#2C1B18" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round" opacity="0.75" />
          <path d={`M${rightX - 8},${y + 1} L${rightX},${y - 2} L${rightX + 8},${y + 3}`} stroke="#2C1B18" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round" opacity="0.75" />
        </>
      ),
      bushy: (
        <>
          <path d={`M${leftX - 8},${y + 1} Q${leftX},${y - 2} ${leftX + 8},${y + 1}`} stroke="#2C1B18" strokeWidth="4" fill="none" strokeLinecap="round" opacity="0.7" />
          <path d={`M${leftX - 7},${y + 2} Q${leftX},${y} ${leftX + 7},${y + 2}`} stroke="#2C1B18" strokeWidth="3" fill="none" strokeLinecap="round" opacity="0.5" />
          <path d={`M${rightX - 8},${y + 1} Q${rightX},${y - 2} ${rightX + 8},${y + 1}`} stroke="#2C1B18" strokeWidth="4" fill="none" strokeLinecap="round" opacity="0.7" />
          <path d={`M${rightX - 7},${y + 2} Q${rightX},${y} ${rightX + 7},${y + 2}`} stroke="#2C1B18" strokeWidth="3" fill="none" strokeLinecap="round" opacity="0.5" />
        </>
      ),
      thin: (
        <>
          <path d={`M${leftX - 8},${y} Q${leftX},${y - 1} ${leftX + 8},${y}`} stroke="#2C1B18" strokeWidth="1.5" fill="none" strokeLinecap="round" opacity="0.8" />
          <path d={`M${rightX - 8},${y} Q${rightX},${y - 1} ${rightX + 8},${y}`} stroke="#2C1B18" strokeWidth="1.5" fill="none" strokeLinecap="round" opacity="0.8" />
        </>
      )
    };

    return eyebrowStyles[avatar.eyebrows as keyof typeof eyebrowStyles] || eyebrowStyles.straight;
  };

  const renderEyes = () => {
    const leftX = 80;
    const rightX = 120;
    const y = 77;

    const renderEye = (x: number) => {
      switch (avatar.eyes) {
        case 'standard':
          return (
            <>
              <ellipse cx={x} cy={y} rx="9" ry="11" fill="white" />
              <ellipse cx={x} cy={y} rx="6" ry="7" fill={avatar.eyeColor} />
              <circle cx={x - 1} cy={y - 1} r="3" fill="#000" />
              <circle cx={x + 1.5} cy={y + 2} r="2" fill="white" opacity="0.7" />
              <ellipse cx={x} cy={y + 12} rx="7" ry="2" fill={getSkinShade(avatar.skinTone, -20)} opacity="0.15" />
            </>
          );
        case 'almond':
          return (
            <>
              <ellipse cx={x} cy={y} rx="10" ry="9" fill="white" transform={`rotate(-10 ${x} ${y})`} />
              <ellipse cx={x} cy={y} rx="6" ry="6" fill={avatar.eyeColor} />
              <circle cx={x - 1} cy={y - 1} r="3" fill="#000" />
              <circle cx={x + 1.5} cy={y + 2} r="2" fill="white" opacity="0.7" />
              <ellipse cx={x} cy={y + 11} rx="7" ry="2" fill={getSkinShade(avatar.skinTone, -20)} opacity="0.15" />
            </>
          );
        case 'wide':
          return (
            <>
              <ellipse cx={x} cy={y} rx="11" ry="12" fill="white" />
              <ellipse cx={x} cy={y} rx="7" ry="8" fill={avatar.eyeColor} />
              <circle cx={x - 1} cy={y - 1} r="3.5" fill="#000" />
              <circle cx={x + 1.5} cy={y + 2} r="2.5" fill="white" opacity="0.7" />
              <ellipse cx={x} cy={y + 13} rx="8" ry="2" fill={getSkinShade(avatar.skinTone, -20)} opacity="0.15" />
            </>
          );
        case 'narrow':
          return (
            <>
              <ellipse cx={x} cy={y} rx="8" ry="10" fill="white" />
              <ellipse cx={x} cy={y} rx="5" ry="6" fill={avatar.eyeColor} />
              <circle cx={x - 1} cy={y - 1} r="2.5" fill="#000" />
              <circle cx={x + 1} cy={y + 1.5} r="1.5" fill="white" opacity="0.7" />
              <ellipse cx={x} cy={y + 11} rx="6" ry="2" fill={getSkinShade(avatar.skinTone, -20)} opacity="0.15" />
            </>
          );
        case 'hooded':
          return (
            <>
              <path d={`M${x - 9},${y - 5} Q${x},${y - 2} ${x + 9},${y - 5} L${x + 9},${y + 8} Q${x},${y + 10} ${x - 9},${y + 8} Z`} fill="white" />
              <ellipse cx={x} cy={y + 1} rx="6" ry="6" fill={avatar.eyeColor} />
              <circle cx={x - 1} cy={y} r="2.5" fill="#000" />
              <circle cx={x + 1} cy={y + 2} r="1.5" fill="white" opacity="0.7" />
              <path d={`M${x - 9},${y - 5} Q${x},${y - 8} ${x + 9},${y - 5}`} fill={getSkinShade(avatar.skinTone, -10)} opacity="0.3" />
              <ellipse cx={x} cy={y + 12} rx="6" ry="2" fill={getSkinShade(avatar.skinTone, -20)} opacity="0.15" />
            </>
          );
        case 'upturned':
          return (
            <>
              <path d={`M${x - 9},${y + 2} Q${x},${y - 3} ${x + 9},${y + 2} Q${x + 9},${y + 8} ${x},${y + 10} Q${x - 9},${y + 8} ${x - 9},${y + 2} Z`} fill="white" />
              <ellipse cx={x} cy={y + 1} rx="6" ry="6" fill={avatar.eyeColor} />
              <circle cx={x - 1} cy={y} r="2.5" fill="#000" />
              <circle cx={x + 1} cy={y + 2} r="1.5" fill="white" opacity="0.7" />
              <ellipse cx={x} cy={y + 12} rx="7" ry="2" fill={getSkinShade(avatar.skinTone, -20)} opacity="0.15" />
            </>
          );
        case 'downturned':
          return (
            <>
              <path d={`M${x - 9},${y - 2} Q${x},${y + 3} ${x + 9},${y - 2} Q${x + 9},${y + 8} ${x},${y + 10} Q${x - 9},${y + 8} ${x - 9},${y - 2} Z`} fill="white" />
              <ellipse cx={x} cy={y + 1} rx="6" ry="6" fill={avatar.eyeColor} />
              <circle cx={x - 1} cy={y} r="2.5" fill="#000" />
              <circle cx={x + 1} cy={y + 2} r="1.5" fill="white" opacity="0.7" />
              <ellipse cx={x} cy={y + 12} rx="7" ry="2" fill={getSkinShade(avatar.skinTone, -20)} opacity="0.15" />
            </>
          );
        default:
          return null;
      }
    };

    return (
      <>
        {renderEye(leftX)}
        {renderEye(rightX)}
      </>
    );
  };

  const renderMouth = () => {
    const x = 100;
    const y = 105;

    const mouthStyles = {
      smile: (
        <>
          <path d={`M${x - 15},${y} Q${x},${y + 8} ${x + 15},${y}`} fill="#D88A94" />
          <path d={`M${x - 15},${y} Q${x},${y + 8} ${x + 15},${y}`} stroke="#B8505E" strokeWidth="1.8" fill="none" />
          <path d={`M${x - 10},${y + 3} Q${x},${y + 5} ${x + 10},${y + 3}`} stroke="white" strokeWidth="1.2" fill="none" opacity="0.4" />
          <ellipse cx={x - 8} cy={y + 2} rx="1.5" ry="2" fill="white" opacity="0.3" />
          <ellipse cx={x + 8} cy={y + 2} rx="1.5" ry="2" fill="white" opacity="0.3" />
        </>
      ),
      neutral: (
        <>
          <ellipse cx={x} cy={y} rx="12" ry="4" fill="#D88A94" />
          <line x1={x - 12} y1={y} x2={x + 12} y2={y} stroke="#B8505E" strokeWidth="1.8" />
          <ellipse cx={x} cy={y - 1} rx="8" ry="1.5" fill="white" opacity="0.2" />
        </>
      ),
      wide: (
        <>
          <path d={`M${x - 18},${y} Q${x},${y + 10} ${x + 18},${y}`} fill="#D88A94" />
          <path d={`M${x - 18},${y} Q${x},${y + 10} ${x + 18},${y}`} stroke="#B8505E" strokeWidth="1.8" fill="none" />
          <path d={`M${x - 13},${y + 3} Q${x},${y + 6} ${x + 13},${y + 3}`} stroke="white" strokeWidth="1.5" fill="none" opacity="0.4" />
          <rect x={x - 10} y={y + 4} width="3" height="2" fill="white" opacity="0.6" rx="0.5" />
          <rect x={x + 7} y={y + 4} width="3" height="2" fill="white" opacity="0.6" rx="0.5" />
        </>
      ),
      small: (
        <>
          <ellipse cx={x} cy={y} rx="10" ry="5" fill="#D88A94" />
          <path d={`M${x - 10},${y} Q${x},${y + 3} ${x + 10},${y}`} stroke="#B8505E" strokeWidth="1.5" fill="none" />
          <ellipse cx={x} cy={y - 1} rx="6" ry="1.5" fill="white" opacity="0.2" />
        </>
      ),
      smirk: (
        <>
          <path d={`M${x - 12},${y + 2} Q${x - 3},${y} ${x + 5},${y + 5} Q${x + 12},${y + 8} ${x + 15},${y + 4}`} fill="#D88A94" />
          <path d={`M${x - 12},${y + 2} Q${x - 3},${y} ${x + 5},${y + 5} Q${x + 12},${y + 8} ${x + 15},${y + 4}`} stroke="#B8505E" strokeWidth="1.5" fill="none" />
          <path d={`M${x - 8},${y + 2} Q${x},${y + 2} ${x + 8},${y + 5}`} stroke="white" strokeWidth="1" fill="none" opacity="0.3" />
        </>
      ),
      grin: (
        <>
          <path d={`M${x - 15},${y - 2} Q${x},${y + 10} ${x + 15},${y - 2}`} fill="#D88A94" />
          <path d={`M${x - 15},${y - 2} Q${x},${y + 10} ${x + 15},${y - 2}`} stroke="#B8505E" strokeWidth="2" fill="none" />
          <path d={`M${x - 12},${y + 2} Q${x},${y + 6} ${x + 12},${y + 2}`} fill="white" opacity="0.7" />
          <line x1={x - 10} y1={y + 3} x2={x - 7} y2={y + 3} stroke="#B8505E" strokeWidth="1" />
          <line x1={x - 5} y1={y + 4} x2={x - 2} y2={y + 4} stroke="#B8505E" strokeWidth="1" />
          <line x1={x + 2} y1={y + 4} x2={x + 5} y2={y + 4} stroke="#B8505E" strokeWidth="1" />
          <line x1={x + 7} y1={y + 3} x2={x + 10} y2={y + 3} stroke="#B8505E" strokeWidth="1" />
        </>
      ),
      serious: (
        <>
          <line x1={x - 14} y1={y} x2={x + 14} y2={y} stroke="#B8505E" strokeWidth="2.5" strokeLinecap="round" />
          <line x1={x - 14} y1={y + 1} x2={x + 14} y2={y + 1} stroke="#D88A94" strokeWidth="1" opacity="0.5" />
        </>
      ),
      pout: (
        <>
          <ellipse cx={x} cy={y + 2} rx="11" ry="7" fill="#D88A94" />
          <ellipse cx={x} cy={y} rx="11" ry="4" fill="#E89BA5" />
          <path d={`M${x - 11},${y + 1} Q${x},${y - 2} ${x + 11},${y + 1}`} stroke="#B8505E" strokeWidth="1.5" fill="none" />
          <ellipse cx={x} cy={y - 1} rx="7" ry="2" fill="white" opacity="0.3" />
          <line x1={x} y1={y - 1} x2={x} y2={y + 4} stroke="#B8505E" strokeWidth="0.8" opacity="0.3" />
        </>
      )
    };

    return mouthStyles[avatar.mouth as keyof typeof mouthStyles] || mouthStyles.smile;
  };

  const renderHair = () => {
    const darkShade = getColorShade(avatar.hairColor, -35);
    const lightShade = getColorShade(avatar.hairColor, 25);

    const hairStyles = {
      short: (
        <>
          <path d="M70,50 Q65,35 75,28 Q85,22 100,20 Q115,22 125,28 Q135,35 130,50 L128,55 Q125,45 120,40 Q110,30 100,28 Q90,30 80,40 Q75,45 72,55 Z" fill={avatar.hairColor} />
          <path d="M75,35 Q78,30 82,33 Q80,32 78,35" fill={darkShade} opacity="0.5" />
          <path d="M125,35 Q122,30 118,33 Q120,32 122,35" fill={darkShade} opacity="0.5" />
          <path d="M95,25 Q100,22 105,25" stroke={lightShade} strokeWidth="2" fill="none" opacity="0.4" />
          <path d="M85,32 Q90,28 95,32" stroke={lightShade} strokeWidth="1.5" fill="none" opacity="0.3" />
          <path d="M105,32 Q110,28 115,32" stroke={lightShade} strokeWidth="1.5" fill="none" opacity="0.3" />
        </>
      ),
      long: (
        <>
          <path d="M60,45 Q55,30 70,22 Q85,16 100,15 Q115,16 130,22 Q145,30 140,45 L138,115 Q138,125 133,130 L130,125 L130,50 Q125,35 100,30 Q75,35 70,50 L70,125 L67,130 Q62,125 62,115 Z" fill={avatar.hairColor} />
          <path d="M70,50 L70,115 Q72,120 75,115 L75,50" fill={darkShade} opacity="0.4" />
          <path d="M130,50 L130,115 Q128,120 125,115 L125,50" fill={darkShade} opacity="0.4" />
          <path d="M90,25 Q100,18 110,25" stroke={lightShade} strokeWidth="2" fill="none" opacity="0.4" />
          <path d="M72,60 Q75,55 78,60" stroke={lightShade} strokeWidth="1.5" fill="none" opacity="0.3" />
          <path d="M72,80 Q75,75 78,80" stroke={lightShade} strokeWidth="1.5" fill="none" opacity="0.3" />
          <path d="M122,60 Q125,55 128,60" stroke={lightShade} strokeWidth="1.5" fill="none" opacity="0.3" />
          <path d="M122,80 Q125,75 128,80" stroke={lightShade} strokeWidth="1.5" fill="none" opacity="0.3" />
        </>
      ),
      bob: (
        <>
          <path d="M65,48 Q60,35 72,25 Q85,18 100,17 Q115,18 128,25 Q140,35 135,48 L135,85 Q133,95 125,98 L75,98 Q67,95 65,85 Z" fill={avatar.hairColor} />
          <path d="M70,50 Q68,70 70,85 Q72,90 75,93" fill={darkShade} opacity="0.4" />
          <path d="M130,50 Q132,70 130,85 Q128,90 125,93" fill={darkShade} opacity="0.4" />
          <ellipse cx="100" cy="25" rx="28" ry="16" fill={avatar.hairColor} />
          <path d="M85,22 Q100,18 115,22" stroke={lightShade} strokeWidth="2" fill="none" opacity="0.4" />
          <path d="M75,55 Q78,50 81,55" stroke={lightShade} strokeWidth="1.5" fill="none" opacity="0.3" />
          <path d="M119,55 Q122,50 125,55" stroke={lightShade} strokeWidth="1.5" fill="none" opacity="0.3" />
        </>
      ),
      bun: (
        <>
          <path d="M70,50 Q65,38 75,30 Q85,24 100,23 Q115,24 125,30 Q135,38 130,50" fill={avatar.hairColor} />
          <circle cx="100" cy="18" r="17" fill={avatar.hairColor} />
          <circle cx="100" cy="18" r="13" fill={darkShade} opacity="0.4" />
          <ellipse cx="100" cy="16" rx="10" ry="5" fill={lightShade} opacity="0.35" />
          <circle cx="96" cy="18" r="2" fill={lightShade} opacity="0.4" />
          <circle cx="104" cy="18" r="2" fill={lightShade} opacity="0.4" />
          <path d="M75,38 Q80,32 85,38" fill={darkShade} opacity="0.4" />
          <path d="M125,38 Q120,32 115,38" fill={darkShade} opacity="0.4" />
        </>
      ),
      curly: (
        <>
          <circle cx="75" cy="32" r="14" fill={avatar.hairColor} />
          <circle cx="88" cy="24" r="14" fill={avatar.hairColor} />
          <circle cx="100" cy="20" r="15" fill={avatar.hairColor} />
          <circle cx="112" cy="24" r="14" fill={avatar.hairColor} />
          <circle cx="125" cy="32" r="14" fill={avatar.hairColor} />
          <circle cx="65" cy="45" r="12" fill={avatar.hairColor} />
          <circle cx="135" cy="45" r="12" fill={avatar.hairColor} />
          <circle cx="62" cy="60" r="10" fill={avatar.hairColor} />
          <circle cx="138" cy="60" r="10" fill={avatar.hairColor} />

          <circle cx="75" cy="32" r="9" fill={darkShade} opacity="0.25" />
          <circle cx="100" cy="20" r="10" fill={darkShade} opacity="0.25" />
          <circle cx="125" cy="32" r="9" fill={darkShade} opacity="0.25" />

          <circle cx="78" cy="28" r="4" fill={lightShade} opacity="0.5" />
          <circle cx="103" cy="16" r="4" fill={lightShade} opacity="0.5" />
          <circle cx="122" cy="28" r="4" fill={lightShade} opacity="0.5" />
        </>
      ),
      pixie: (
        <>
          <path d="M75,45 Q70,32 80,25 Q90,20 100,19 Q110,20 120,25 Q130,32 125,45 L122,50 Q118,40 100,35 Q82,40 78,50 Z" fill={avatar.hairColor} />
          <path d="M80,30 L75,20 L78,28 L73,18 L80,28" fill={avatar.hairColor} />
          <path d="M100,22 L98,12 L100,20 L102,12 L100,22" fill={avatar.hairColor} />
          <path d="M120,30 L125,20 L122,28 L127,18 L120,28" fill={avatar.hairColor} />
          <path d="M85,28 Q90,23 95,28" fill={darkShade} opacity="0.4" />
          <path d="M115,28 Q110,23 105,28" fill={darkShade} opacity="0.4" />
          <path d="M77,22 L79,20" stroke={lightShade} strokeWidth="1.5" opacity="0.4" />
          <path d="M99,15 L101,13" stroke={lightShade} strokeWidth="1.5" opacity="0.4" />
          <path d="M123,22 L121,20" stroke={lightShade} strokeWidth="1.5" opacity="0.4" />
        </>
      ),
      wavy: (
        <>
          <path d="M65,40 Q60,32 70,25 Q85,18 100,17 Q115,18 130,25 Q140,32 135,40 L135,95 Q133,105 125,110 L75,110 Q67,105 65,95 Z" fill={avatar.hairColor} />
          <path d="M70,45 Q72,55 70,65 Q68,75 70,85 Q72,95 70,105" stroke={darkShade} strokeWidth="2.5" fill="none" opacity="0.3" />
          <path d="M85,40 Q87,50 85,60 Q83,70 85,80 Q87,90 85,100" stroke={lightShade} strokeWidth="2" fill="none" opacity="0.3" />
          <path d="M115,40 Q113,50 115,60 Q117,70 115,80 Q113,90 115,100" stroke={lightShade} strokeWidth="2" fill="none" opacity="0.3" />
          <path d="M130,45 Q128,55 130,65 Q132,75 130,85 Q128,95 130,105" stroke={darkShade} strokeWidth="2.5" fill="none" opacity="0.3" />
          <ellipse cx="100" cy="25" rx="30" ry="14" fill={avatar.hairColor} />
        </>
      ),
      afro: (
        <>
          <circle cx="100" cy="40" r="45" fill={avatar.hairColor} />
          <circle cx="75" cy="35" r="15" fill={darkShade} opacity="0.2" />
          <circle cx="125" cy="35" r="15" fill={darkShade} opacity="0.2" />
          <circle cx="100" cy="20" r="15" fill={darkShade} opacity="0.2" />
          <circle cx="65" cy="50" r="12" fill={darkShade} opacity="0.2" />
          <circle cx="135" cy="50" r="12" fill={darkShade} opacity="0.2" />

          <circle cx="85" cy="30" r="6" fill={lightShade} opacity="0.3" />
          <circle cx="115" cy="30" r="6" fill={lightShade} opacity="0.3" />
          <circle cx="100" cy="25" r="7" fill={lightShade} opacity="0.3" />
        </>
      ),
      braids: (
        <>
          <ellipse cx="100" cy="30" rx="32" ry="18" fill={avatar.hairColor} />
          <path d="M70,35 L65,75 Q63,100 60,125" stroke={avatar.hairColor} strokeWidth="8" fill="none" strokeLinecap="round" />
          <path d="M80,33 L77,70 Q75,95 73,120" stroke={avatar.hairColor} strokeWidth="7" fill="none" strokeLinecap="round" />
          <path d="M120,33 L123,70 Q125,95 127,120" stroke={avatar.hairColor} strokeWidth="7" fill="none" strokeLinecap="round" />
          <path d="M130,35 L135,75 Q137,100 140,125" stroke={avatar.hairColor} strokeWidth="8" fill="none" strokeLinecap="round" />

          <ellipse cx="65" cy="55" rx="4" ry="3" fill={darkShade} opacity="0.5" />
          <ellipse cx="65" cy="75" rx="4" ry="3" fill={darkShade} opacity="0.5" />
          <ellipse cx="65" cy="95" rx="4" ry="3" fill={darkShade} opacity="0.5" />
          <ellipse cx="135" cy="55" rx="4" ry="3" fill={darkShade} opacity="0.5" />
          <ellipse cx="135" cy="75" rx="4" ry="3" fill={darkShade} opacity="0.5" />
          <ellipse cx="135" cy="95" rx="4" ry="3" fill={darkShade} opacity="0.5" />
        </>
      ),
      ponytail: (
        <>
          <path d="M70,45 Q65,35 75,28 Q85,22 100,20 Q115,22 125,28 Q135,35 130,45 L128,50" fill={avatar.hairColor} />
          <ellipse cx="100" cy="22" rx="28" ry="12" fill={avatar.hairColor} />
          <ellipse cx="100" cy="18" rx="12" ry="8" fill={darkShade} opacity="0.3" />
          <path d="M100,10 Q98,0 100,-20 Q102,-5 100,-30" stroke={avatar.hairColor} strokeWidth="16" fill="none" strokeLinecap="round" />
          <path d="M95,5 Q93,-8 95,-25" stroke={darkShade} strokeWidth="3" fill="none" opacity="0.4" />
          <path d="M105,5 Q107,-8 105,-25" stroke={lightShade} strokeWidth="2" fill="none" opacity="0.4" />
          <ellipse cx="100" cy="-30" rx="10" ry="15" fill={avatar.hairColor} />
        </>
      ),
      buzz: (
        <>
          <path d="M72,48 Q68,38 75,32 Q85,25 100,23 Q115,25 125,32 Q132,38 128,48" fill={avatar.hairColor} />
          <path d="M74,45 Q74,40 76,38" stroke={darkShade} strokeWidth="0.8" opacity="0.5" />
          <path d="M78,43 Q78,37 80,35" stroke={darkShade} strokeWidth="0.8" opacity="0.5" />
          <path d="M82,42 Q82,35 84,33" stroke={darkShade} strokeWidth="0.8" opacity="0.5" />
          <path d="M86,41 Q87,34 89,31" stroke={darkShade} strokeWidth="0.8" opacity="0.5" />
          <path d="M90,40 Q91,33 93,30" stroke={darkShade} strokeWidth="0.8" opacity="0.5" />
          <path d="M94,39 Q95,32 97,29" stroke={darkShade} strokeWidth="0.8" opacity="0.5" />
          <path d="M98,38 Q99,31 101,28" stroke={darkShade} strokeWidth="0.8" opacity="0.5" />
          <path d="M102,38 Q103,31 105,28" stroke={darkShade} strokeWidth="0.8" opacity="0.5" />
          <path d="M106,39 Q107,32 109,29" stroke={darkShade} strokeWidth="0.8" opacity="0.5" />
          <path d="M110,40 Q111,33 113,30" stroke={darkShade} strokeWidth="0.8" opacity="0.5" />
          <path d="M114,41 Q115,34 117,31" stroke={darkShade} strokeWidth="0.8" opacity="0.5" />
          <path d="M118,42 Q119,35 121,33" stroke={darkShade} strokeWidth="0.8" opacity="0.5" />
          <path d="M122,43 Q122,37 124,35" stroke={darkShade} strokeWidth="0.8" opacity="0.5" />
          <path d="M126,45 Q126,40 128,38" stroke={darkShade} strokeWidth="0.8" opacity="0.5" />
        </>
      )
    };

    return hairStyles[avatar.hair as keyof typeof hairStyles] || hairStyles.short;
  };

  const renderFacialHair = () => {
    const facialHairStyles = {
      none: null,
      stubble: (
        <>
          {Array.from({ length: 50 }, (_, i) => {
            const angle = (i / 50) * Math.PI;
            const x = 100 + Math.cos(angle + Math.PI) * (20 + Math.random() * 5);
            const y = 108 + Math.sin(angle + Math.PI) * (12 + Math.random() * 3);
            return <circle key={i} cx={x} cy={y} r="0.6" fill="#2C1B18" opacity="0.6" />;
          })}
        </>
      ),
      goatee: (
        <>
          <path d="M95,108 Q100,118 105,108 L105,122 Q100,125 95,122 Z" fill="#2C1B18" opacity="0.8" />
          <path d="M96,109 Q100,116 104,109" stroke="#1a100e" strokeWidth="0.8" fill="none" opacity="0.5" />
          <path d="M96,113 Q100,118 104,113" stroke="#1a100e" strokeWidth="0.8" fill="none" opacity="0.5" />
        </>
      ),
      full: (
        <>
          <path d="M68,95 Q65,105 67,115 Q70,122 80,125 L120,125 Q130,122 133,115 Q135,105 132,95" fill="#2C1B18" opacity="0.8" />
          <path d="M70,100 Q68,108 70,116" stroke="#1a100e" strokeWidth="1" fill="none" opacity="0.5" />
          <path d="M80,102 Q78,110 80,118" stroke="#1a100e" strokeWidth="1" fill="none" opacity="0.5" />
          <path d="M90,103 Q88,111 90,119" stroke="#1a100e" strokeWidth="1" fill="none" opacity="0.5" />
          <path d="M100,103 Q98,111 100,120" stroke="#1a100e" strokeWidth="1" fill="none" opacity="0.5" />
          <path d="M110,103 Q112,111 110,119" stroke="#1a100e" strokeWidth="1" fill="none" opacity="0.5" />
          <path d="M120,102 Q122,110 120,118" stroke="#1a100e" strokeWidth="1" fill="none" opacity="0.5" />
          <path d="M130,100 Q132,108 130,116" stroke="#1a100e" strokeWidth="1" fill="none" opacity="0.5" />
        </>
      ),
      mustache: (
        <>
          <path d="M75,102 Q85,98 95,100 Q100,101 100,101 Q100,101 105,100 Q115,98 125,102" fill="#2C1B18" opacity="0.8" />
          <path d="M75,102 Q80,100 85,101" stroke="#1a100e" strokeWidth="1" fill="none" opacity="0.5" />
          <path d="M115,101 Q120,100 125,102" stroke="#1a100e" strokeWidth="1" fill="none" opacity="0.5" />
          <ellipse cx="85" cy="102" rx="3" ry="2" fill="#1a100e" opacity="0.3" />
          <ellipse cx="115" cy="102" rx="3" ry="2" fill="#1a100e" opacity="0.3" />
        </>
      ),
      'soul-patch': (
        <>
          <ellipse cx="100" cy="115" rx="4" ry="7" fill="#2C1B18" opacity="0.8" />
          <path d="M98,113 Q100,118 102,113" stroke="#1a100e" strokeWidth="0.8" fill="none" opacity="0.5" />
        </>
      )
    };

    return facialHairStyles[avatar.facialHair as keyof typeof facialHairStyles];
  };

  const renderAccessory = () => {
    const accessoryStyles = {
      none: null,
      glasses: (
        <>
          <ellipse cx="80" cy="77" rx="13" ry="12" fill="rgba(255,255,255,0.1)" stroke="#2C3E50" strokeWidth="3" />
          <ellipse cx="120" cy="77" rx="13" ry="12" fill="rgba(255,255,255,0.1)" stroke="#2C3E50" strokeWidth="3" />
          <line x1="93" y1="77" x2="107" y2="77" stroke="#2C3E50" strokeWidth="3" />
          <line x1="67" y1="77" x2="62" y2="79" stroke="#2C3E50" strokeWidth="3" />
          <line x1="133" y1="77" x2="138" y2="79" stroke="#2C3E50" strokeWidth="3" />
          <ellipse cx="75" cy="73" rx="5" ry="4" fill="white" opacity="0.4" />
          <ellipse cx="115" cy="73" rx="5" ry="4" fill="white" opacity="0.4" />
        </>
      ),
      sunglasses: (
        <>
          <ellipse cx="80" cy="77" rx="13" ry="12" fill="#1a1a1a" stroke="#2C3E50" strokeWidth="3" />
          <ellipse cx="120" cy="77" rx="13" ry="12" fill="#1a1a1a" stroke="#2C3E50" strokeWidth="3" />
          <line x1="93" y1="77" x2="107" y2="77" stroke="#2C3E50" strokeWidth="3" />
          <line x1="67" y1="77" x2="62" y2="79" stroke="#2C3E50" strokeWidth="3" />
          <line x1="133" y1="77" x2="138" y2="79" stroke="#2C3E50" strokeWidth="3" />
          <ellipse cx="75" cy="73" rx="4" ry="3" fill="white" opacity="0.25" />
          <ellipse cx="115" cy="73" rx="4" ry="3" fill="white" opacity="0.25" />
        </>
      ),
      earrings: (
        <>
          <circle cx="65" cy="92" r="1.5" fill="#C0C0C0" />
          <circle cx="65" cy="95" r="3.5" fill="#FFD700" stroke="#DAA520" strokeWidth="0.5" />
          <circle cx="65" cy="94" r="1.5" fill="#FFF" opacity="0.6" />

          <circle cx="135" cy="92" r="1.5" fill="#C0C0C0" />
          <circle cx="135" cy="95" r="3.5" fill="#FFD700" stroke="#DAA520" strokeWidth="0.5" />
          <circle cx="135" cy="94" r="1.5" fill="#FFF" opacity="0.6" />
        </>
      ),
      necklace: (
        <>
          <path d="M70,125 Q100,132 130,125" stroke="#FFD700" strokeWidth="2.5" fill="none" />
          <circle cx="100" cy="133" r="5" fill="#FFD700" stroke="#DAA520" strokeWidth="1" />
          <path d="M70,125 Q100,132 130,125" stroke="#FFF" strokeWidth="1" fill="none" opacity="0.3" />
          <circle cx="100" cy="132" r="2" fill="#FFF" opacity="0.5" />
        </>
      ),
      hat: (
        <>
          <ellipse cx="100" cy="28" rx="35" ry="8" fill="#8B4513" />
          <ellipse cx="100" cy="27" rx="35" ry="3" fill="#A0522D" />
          <path d="M70,28 Q70,10 100,5 Q130,10 130,28" fill="#8B4513" />
          <ellipse cx="100" cy="5" rx="18" ry="6" fill="#A0522D" />
          <path d="M85,15 Q100,12 115,15" stroke="#654321" strokeWidth="1.5" fill="none" opacity="0.5" />
          <rect x="95" y="20" width="10" height="4" fill="#654321" rx="1" />
        </>
      ),
      cap: (
        <>
          <path d="M65,45 Q70,25 100,22 Q130,25 135,45 L132,48 Q130,35 100,32 Q70,35 68,48 Z" fill="#E74C3C" />
          <ellipse cx="100" cy="45" rx="35" ry="6" fill="#C0392B" />
          <path d="M100,32 L135,48 L145,50 Q148,51 148,48" fill="#C0392B" />
          <circle cx="100" cy="35" r="4" fill="#ECF0F1" />
          <path d="M75,38 Q100,30 125,38" stroke="#A93226" strokeWidth="1.5" fill="none" opacity="0.5" />
        </>
      )
    };

    return accessoryStyles[avatar.accessory as keyof typeof accessoryStyles];
  };

  const renderClothing = () => {
    const clothingStyles = {
      tshirt: (
        <>
          <defs>
            <linearGradient id="clothingGradient" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor={avatar.clothingColor} />
              <stop offset="100%" stopColor={getColorShade(avatar.clothingColor, -35)} />
            </linearGradient>
          </defs>
          <path d="M65,125 Q65,130 70,135 L70,160 L130,160 L130,135 Q135,130 135,125 L120,120 Q110,125 100,125 Q90,125 80,120 Z" fill="url(#clothingGradient)" />
          <path d="M100,125 L100,160" stroke={getColorShade(avatar.clothingColor, -45)} strokeWidth="1.5" opacity="0.4" />
          <path d="M75,135 Q77,138 79,135" stroke={getColorShade(avatar.clothingColor, 25)} strokeWidth="1.5" fill="none" opacity="0.3" />
          <path d="M121,135 Q123,138 125,135" stroke={getColorShade(avatar.clothingColor, 25)} strokeWidth="1.5" fill="none" opacity="0.3" />
        </>
      ),
      hoodie: (
        <>
          <defs>
            <linearGradient id="hoodieGradient" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor={avatar.clothingColor} />
              <stop offset="100%" stopColor={getColorShade(avatar.clothingColor, -40)} />
            </linearGradient>
          </defs>
          <path d="M65,125 Q60,128 62,135 L62,160 L75,160 L75,130 Q80,125 100,125 Q120,125 125,130 L125,160 L138,160 L138,135 Q140,128 135,125 L120,120 Q110,125 100,125 Q90,125 80,120 Z" fill="url(#hoodieGradient)" />
          <path d="M78,128 Q82,125 100,125 Q118,125 122,128" stroke={getColorShade(avatar.clothingColor, -50)} strokeWidth="2" fill="none" />
          <line x1="100" y1="128" x2="100" y2="140" stroke={getColorShade(avatar.clothingColor, -50)} strokeWidth="1.5" />
          <circle cx="100" cy="132" r="2" fill={getColorShade(avatar.clothingColor, -60)} />
          <circle cx="100" cy="138" r="2" fill={getColorShade(avatar.clothingColor, -60)} />
          <path d="M68,132 Q68,125 73,122" stroke={getColorShade(avatar.clothingColor, 20)} strokeWidth="1.5" fill="none" opacity="0.3" />
          <path d="M132,132 Q132,125 127,122" stroke={getColorShade(avatar.clothingColor, 20)} strokeWidth="1.5" fill="none" opacity="0.3" />
        </>
      ),
      sweater: (
        <>
          <defs>
            <linearGradient id="sweaterGradient" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor={avatar.clothingColor} />
              <stop offset="100%" stopColor={getColorShade(avatar.clothingColor, -35)} />
            </linearGradient>
          </defs>
          <path d="M65,125 Q65,132 68,135 L68,160 L132,160 L132,135 Q135,132 135,125 L120,120 Q110,125 100,125 Q90,125 80,120 Z" fill="url(#sweaterGradient)" />
          <ellipse cx="100" cy="127" rx="25" ry="4" fill={getColorShade(avatar.clothingColor, -50)} opacity="0.6" />
          <path d="M75,135 L75,160" stroke={getColorShade(avatar.clothingColor, 20)} strokeWidth="2" opacity="0.3" />
          <path d="M85,130 L85,160" stroke={getColorShade(avatar.clothingColor, 20)} strokeWidth="1.5" opacity="0.25" />
          <path d="M100,130 L100,160" stroke={getColorShade(avatar.clothingColor, 20)} strokeWidth="1.5" opacity="0.25" />
          <path d="M115,130 L115,160" stroke={getColorShade(avatar.clothingColor, 20)} strokeWidth="1.5" opacity="0.25" />
          <path d="M125,135 L125,160" stroke={getColorShade(avatar.clothingColor, 20)} strokeWidth="2" opacity="0.3" />
        </>
      ),
      collared: (
        <>
          <defs>
            <linearGradient id="collaredGradient" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor={avatar.clothingColor} />
              <stop offset="100%" stopColor={getColorShade(avatar.clothingColor, -35)} />
            </linearGradient>
          </defs>
          <path d="M65,125 Q65,130 70,135 L70,160 L130,160 L130,135 Q135,130 135,125 L120,120 Q110,125 100,125 Q90,125 80,120 Z" fill="url(#collaredGradient)" />
          <path d="M88,125 L82,135" stroke="white" strokeWidth="3" strokeLinecap="round" />
          <path d="M112,125 L118,135" stroke="white" strokeWidth="3" strokeLinecap="round" />
          <path d="M88,125 Q100,128 112,125" stroke="white" strokeWidth="2.5" fill="none" />
          <line x1="100" y1="128" x2="100" y2="155" stroke={getColorShade(avatar.clothingColor, -50)} strokeWidth="1.5" />
          <circle cx="100" cy="135" r="2" fill={getColorShade(avatar.clothingColor, -60)} />
          <circle cx="100" cy="142" r="2" fill={getColorShade(avatar.clothingColor, -60)} />
          <circle cx="100" cy="149" r="2" fill={getColorShade(avatar.clothingColor, -60)} />
        </>
      ),
      vneck: (
        <>
          <defs>
            <linearGradient id="vneckGradient" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor={avatar.clothingColor} />
              <stop offset="100%" stopColor={getColorShade(avatar.clothingColor, -35)} />
            </linearGradient>
          </defs>
          <path d="M65,125 Q65,130 70,135 L70,160 L130,160 L130,135 Q135,130 135,125 L120,120 Q110,125 100,135 Q90,125 80,120 Z" fill="url(#vneckGradient)" />
          <path d="M80,120 L100,135 L120,120" stroke={getColorShade(avatar.clothingColor, -50)} strokeWidth="2" fill="none" />
          <path d="M85,122 L100,133 L115,122" stroke={getColorShade(avatar.clothingColor, 30)} strokeWidth="1.5" fill="none" opacity="0.3" />
        </>
      ),
      tank: (
        <>
          <defs>
            <linearGradient id="tankGradient" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor={avatar.clothingColor} />
              <stop offset="100%" stopColor={getColorShade(avatar.clothingColor, -35)} />
            </linearGradient>
          </defs>
          <path d="M75,125 Q75,128 78,132 L78,160 L122,160 L122,132 Q125,128 125,125 Q115,123 100,125 Q85,123 75,125 Z" fill="url(#tankGradient)" />
          <path d="M78,132 Q100,128 122,132" stroke={getColorShade(avatar.clothingColor, -50)} strokeWidth="2" fill="none" />
          <path d="M82,135 Q100,132 118,135" stroke={getColorShade(avatar.clothingColor, 25)} strokeWidth="1.5" fill="none" opacity="0.3" />
        </>
      )
    };

    return clothingStyles[avatar.clothingStyle as keyof typeof clothingStyles] || clothingStyles.tshirt;
  };

  return (
    <svg viewBox="0 0 200 160" width={size} height={size * 0.8} style={{ transform: `scale(${scale})`, transformOrigin: 'top left' }}>
      {renderClothing()}
      {renderFace()}
      {renderHair()}
      {renderEyebrows()}
      {renderEyes()}
      {renderNose()}
      {renderMouth()}
      {renderFacialHair()}
      {renderAccessory()}
    </svg>
  );
}

export function AvatarCreator({ isOpen, onClose, onSave, currentAvatar }: AvatarCreatorProps) {
  const [avatar, setAvatar] = useState<CustomAvatar>(
    currentAvatar || {
      faceShape: 'oval',
      skinTone: '#FFDFC4',
      eyes: 'standard',
      eyeColor: '#4A90E2',
      eyebrows: 'straight',
      nose: 'button',
      mouth: 'smile',
      hair: 'short',
      hairColor: '#2C1B18',
      facialHair: 'none',
      accessory: 'none',
      clothingStyle: 'tshirt',
      clothingColor: '#00BCD4',
    }
  );

  if (!isOpen) return null;

  const handleSave = () => {
    onSave(avatar);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-5xl max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between z-10">
          <div className="flex items-center gap-2">
            <Palette className="w-5 h-5 text-blue-600" />
            <h2 className="text-xl font-bold text-gray-800">Create Your Avatar</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          <div className="flex justify-center mb-8">
            <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-3xl p-8 shadow-lg">
              <CartoonAvatar avatar={avatar} size={240} />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-3">
                Face Shape
              </label>
              <div className="grid grid-cols-3 gap-2">
                {FACE_SHAPES.map((shape) => (
                  <button
                    key={shape}
                    onClick={() => setAvatar({ ...avatar, faceShape: shape })}
                    className={`px-3 py-2 text-sm rounded-lg capitalize transition-all ${
                      avatar.faceShape === shape
                        ? 'bg-blue-600 text-white shadow-md scale-105'
                        : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
                    }`}
                  >
                    {shape}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-3">
                Skin Tone
              </label>
              <div className="grid grid-cols-4 gap-2">
                {SKIN_TONES.map((tone) => (
                  <button
                    key={tone}
                    onClick={() => setAvatar({ ...avatar, skinTone: tone })}
                    className={`w-full h-10 rounded-lg transition-all border-2 ${
                      avatar.skinTone === tone
                        ? 'ring-2 ring-blue-500 ring-offset-2 scale-110 border-blue-500'
                        : 'hover:scale-105 border-gray-300'
                    }`}
                    style={{ backgroundColor: tone }}
                  />
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-3">
                Eyes
              </label>
              <div className="grid grid-cols-3 gap-2">
                {EYE_STYLES.map((style) => (
                  <button
                    key={style}
                    onClick={() => setAvatar({ ...avatar, eyes: style })}
                    className={`px-2 py-2 text-xs rounded-lg capitalize transition-all ${
                      avatar.eyes === style
                        ? 'bg-blue-600 text-white shadow-md scale-105'
                        : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
                    }`}
                  >
                    {style}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-3">
                Eye Color
              </label>
              <div className="grid grid-cols-4 gap-2">
                {EYE_COLORS.map((color) => (
                  <button
                    key={color}
                    onClick={() => setAvatar({ ...avatar, eyeColor: color })}
                    className={`w-full h-10 rounded-lg transition-all border-2 ${
                      avatar.eyeColor === color
                        ? 'ring-2 ring-blue-500 ring-offset-2 scale-110 border-blue-500'
                        : 'hover:scale-105 border-gray-300'
                    }`}
                    style={{ backgroundColor: color }}
                  />
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-3">
                Eyebrows
              </label>
              <div className="grid grid-cols-3 gap-2">
                {EYEBROW_STYLES.map((style) => (
                  <button
                    key={style}
                    onClick={() => setAvatar({ ...avatar, eyebrows: style })}
                    className={`px-2 py-2 text-xs rounded-lg capitalize transition-all ${
                      avatar.eyebrows === style
                        ? 'bg-blue-600 text-white shadow-md scale-105'
                        : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
                    }`}
                  >
                    {style}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-3">
                Nose
              </label>
              <div className="grid grid-cols-3 gap-2">
                {NOSE_STYLES.map((style) => (
                  <button
                    key={style}
                    onClick={() => setAvatar({ ...avatar, nose: style })}
                    className={`px-2 py-2 text-xs rounded-lg capitalize transition-all ${
                      avatar.nose === style
                        ? 'bg-blue-600 text-white shadow-md scale-105'
                        : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
                    }`}
                  >
                    {style}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-3">
                Mouth
              </label>
              <div className="grid grid-cols-3 gap-2">
                {MOUTH_STYLES.map((style) => (
                  <button
                    key={style}
                    onClick={() => setAvatar({ ...avatar, mouth: style })}
                    className={`px-2 py-2 text-xs rounded-lg capitalize transition-all ${
                      avatar.mouth === style
                        ? 'bg-blue-600 text-white shadow-md scale-105'
                        : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
                    }`}
                  >
                    {style}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-3">
                Hairstyle
              </label>
              <div className="grid grid-cols-3 gap-2">
                {HAIR_STYLES.map((style) => (
                  <button
                    key={style}
                    onClick={() => setAvatar({ ...avatar, hair: style })}
                    className={`px-2 py-2 text-xs rounded-lg capitalize transition-all ${
                      avatar.hair === style
                        ? 'bg-blue-600 text-white shadow-md scale-105'
                        : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
                    }`}
                  >
                    {style}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-3">
                Hair Color
              </label>
              <div className="grid grid-cols-5 gap-2">
                {HAIR_COLORS.map((color) => (
                  <button
                    key={color}
                    onClick={() => setAvatar({ ...avatar, hairColor: color })}
                    className={`w-full h-10 rounded-lg transition-all border-2 ${
                      avatar.hairColor === color
                        ? 'ring-2 ring-blue-500 ring-offset-2 scale-110 border-blue-500'
                        : 'hover:scale-105 border-gray-300'
                    }`}
                    style={{ backgroundColor: color }}
                  />
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-3">
                Facial Hair
              </label>
              <div className="grid grid-cols-3 gap-2">
                {FACIAL_HAIR.map((style) => (
                  <button
                    key={style}
                    onClick={() => setAvatar({ ...avatar, facialHair: style })}
                    className={`px-2 py-2 text-xs rounded-lg capitalize transition-all ${
                      avatar.facialHair === style
                        ? 'bg-blue-600 text-white shadow-md scale-105'
                        : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
                    }`}
                  >
                    {style}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-3">
                Accessory
              </label>
              <div className="grid grid-cols-3 gap-2">
                {ACCESSORIES.map((accessory) => (
                  <button
                    key={accessory}
                    onClick={() => setAvatar({ ...avatar, accessory })}
                    className={`px-2 py-2 text-xs rounded-lg capitalize transition-all ${
                      avatar.accessory === accessory
                        ? 'bg-blue-600 text-white shadow-md scale-105'
                        : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
                    }`}
                  >
                    {accessory}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-3">
                Clothing Style
              </label>
              <div className="grid grid-cols-3 gap-2">
                {CLOTHING_STYLES.map((style) => (
                  <button
                    key={style}
                    onClick={() => setAvatar({ ...avatar, clothingStyle: style })}
                    className={`px-2 py-2 text-xs rounded-lg capitalize transition-all ${
                      avatar.clothingStyle === style
                        ? 'bg-blue-600 text-white shadow-md scale-105'
                        : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
                    }`}
                  >
                    {style}
                  </button>
                ))}
              </div>
            </div>

            <div className="md:col-span-2 lg:col-span-3">
              <label className="block text-sm font-semibold text-gray-700 mb-3">
                Clothing Color
              </label>
              <div className="grid grid-cols-10 gap-2">
                {CLOTHING_COLORS.map((color) => (
                  <button
                    key={color}
                    onClick={() => setAvatar({ ...avatar, clothingColor: color })}
                    className={`w-full h-10 rounded-lg transition-all border-2 ${
                      avatar.clothingColor === color
                        ? 'ring-2 ring-blue-500 ring-offset-2 scale-110 border-blue-500'
                        : 'hover:scale-105 border-gray-300'
                    }`}
                    style={{ backgroundColor: color }}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="sticky bottom-0 bg-gray-50 border-t border-gray-200 px-6 py-4 flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 font-semibold py-3 rounded-lg transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-lg transition-colors shadow-md"
          >
            Save Avatar
          </button>
        </div>
      </div>
    </div>
  );
}

export { CartoonAvatar };
