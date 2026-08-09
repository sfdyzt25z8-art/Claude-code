import type { CharacterCustomization } from '@/types';
import { SKIN_TONES } from '@/lib/characterOptions';

interface CharacterAvatarProps {
  character: CharacterCustomization;
  size?: number;
  className?: string;
  floating?: boolean;
}

function skinColor(tone: CharacterCustomization['skinTone']): string {
  return SKIN_TONES.find((t) => t.value === tone)?.color ?? '#d9a066';
}

function shade(hex: string, amount: number): string {
  const clamped = hex.replace('#', '');
  const num = parseInt(clamped, 16);
  let r = (num >> 16) + amount;
  let g = ((num >> 8) & 0x00ff) + amount;
  let b = (num & 0x0000ff) + amount;
  r = Math.max(0, Math.min(255, r));
  g = Math.max(0, Math.min(255, g));
  b = Math.max(0, Math.min(255, b));
  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
}

/** A stylized, fully cartoon/fictional avatar assembled from layered inline
 * SVG shapes so every customization slot renders visibly distinct without
 * needing external art assets. */
export function CharacterAvatar({ character, size = 160, className = '', floating = false }: CharacterAvatarProps) {
  const skin = skinColor(character.skinTone);
  const outfitDark = shade(character.outfitColor, -40);
  const outfitLight = shade(character.outfitColor, 30);

  return (
    <svg
      viewBox="0 0 200 260"
      width={size}
      height={(size / 200) * 260}
      className={`${floating ? 'animate-float' : ''} ${className}`}
      role="img"
      aria-label="Your character"
    >
      {/* Backpack */}
      {character.backpack !== 'none' && (
        <g>
          <rect
            x={character.backpack === 'enchanted' ? 44 : 48}
            y={110}
            width={character.backpack === 'explorer' ? 26 : 20}
            height={character.backpack === 'explorer' ? 70 : 60}
            rx={8}
            fill={character.backpack === 'enchanted' ? '#7c3aed' : '#8a5a34'}
            opacity={0.95}
          />
          {character.backpack === 'explorer' && <rect x={42} y={104} width={38} height={12} rx={6} fill="#5c3a21" />}
          {character.backpack === 'enchanted' && (
            <circle cx={57} cy={140} r={5} fill="#e9d5ff">
              <animate attributeName="opacity" values="0.4;1;0.4" dur="2s" repeatCount="indefinite" />
            </circle>
          )}
        </g>
      )}

      {/* Cape */}
      {character.accessory === 'cape' && (
        <path d="M70 100 L60 210 Q100 230 140 210 L130 100 Z" fill={outfitDark} opacity={0.85} />
      )}

      {/* Legs + shoes */}
      <rect x={78} y={180} width={18} height={40} rx={6} fill={outfitDark} />
      <rect x={104} y={180} width={18} height={40} rx={6} fill={outfitDark} />
      {renderShoes(character.shoes, outfitDark)}

      {/* Torso / outfit */}
      {renderOutfit(character.outfit, character.outfitColor, outfitDark, outfitLight)}

      {/* Arms */}
      <rect x={54} y={118} width={16} height={54} rx={8} fill={character.outfitColor} />
      <rect x={130} y={118} width={16} height={54} rx={8} fill={character.outfitColor} />
      <circle cx={62} cy={176} r={9} fill={skin} />
      <circle cx={138} cy={176} r={9} fill={skin} />

      {/* Head */}
      <circle cx={100} cy={80} r={38} fill={skin} />

      {/* Face */}
      <circle cx={88} cy={82} r={3.5} fill="#2d2233" />
      <circle cx={112} cy={82} r={3.5} fill="#2d2233" />
      <path d="M88 96 Q100 104 112 96" stroke="#2d2233" strokeWidth={2.5} fill="none" strokeLinecap="round" />
      <circle cx={80} cy={92} r={5} fill="#f87171" opacity={0.35} />
      <circle cx={120} cy={92} r={5} fill="#f87171" opacity={0.35} />

      {/* Hair */}
      {renderHair(character.hairStyle, character.hairColor)}

      {/* Accessories on face/neck/head */}
      {character.accessory === 'scarf' && <rect x={78} y={108} width={44} height={14} rx={7} fill={outfitLight} />}
      {character.accessory === 'amulet' && (
        <g>
          <line x1={100} y1={112} x2={100} y2={130} stroke="#d4af37" strokeWidth={2} />
          <circle cx={100} cy={134} r={7} fill="#fbbf24" stroke="#92400e" strokeWidth={1.5} />
        </g>
      )}
      {character.accessory === 'goggles' && (
        <g>
          <rect x={72} y={72} width={56} height={14} rx={7} fill="#334155" opacity={0.9} />
          <circle cx={87} cy={79} r={8} fill="#a5f3fc" stroke="#334155" strokeWidth={2} />
          <circle cx={113} cy={79} r={8} fill="#a5f3fc" stroke="#334155" strokeWidth={2} />
        </g>
      )}
      {character.accessory === 'crown' && (
        <path d="M74 46 L82 30 L92 44 L100 26 L108 44 L118 30 L126 46 Z" fill="#fbbf24" stroke="#92400e" strokeWidth={1.5} />
      )}
    </svg>
  );
}

function renderOutfit(outfit: CharacterCustomization['outfit'], color: string, dark: string, light: string) {
  const base = <rect x={68} y={108} width={64} height={72} rx={16} fill={color} />;
  switch (outfit) {
    case 'warrior':
      return (
        <g>
          {base}
          <rect x={62} y={108} width={20} height={16} rx={6} fill={dark} />
          <rect x={118} y={108} width={20} height={16} rx={6} fill={dark} />
          <rect x={90} y={130} width={20} height={30} rx={4} fill={light} opacity={0.8} />
        </g>
      );
    case 'mage':
      return (
        <g>
          {base}
          <path d="M68 118 L52 108 L68 108 Z" fill={dark} />
          <path d="M132 118 L148 108 L132 108 Z" fill={dark} />
          <path d="M80 108 L100 130 L120 108 Z" fill={light} opacity={0.6} />
        </g>
      );
    case 'ranger':
      return (
        <g>
          {base}
          <path d="M68 112 Q100 96 132 112 L132 122 Q100 108 68 122 Z" fill={dark} />
        </g>
      );
    case 'ninja':
      return (
        <g>
          {base}
          <rect x={78} y={70} width={44} height={12} rx={6} fill="#111827" />
        </g>
      );
    case 'royal':
      return (
        <g>
          {base}
          <rect x={68} y={148} width={64} height={10} fill="#fbbf24" opacity={0.9} />
          <rect x={94} y={108} width={12} height={72} fill="#fbbf24" opacity={0.7} />
        </g>
      );
    case 'traveler':
    default:
      return (
        <g>
          {base}
          <rect x={94} y={108} width={12} height={20} fill={dark} opacity={0.5} />
        </g>
      );
  }
}

function renderShoes(shoes: CharacterCustomization['shoes'], color: string) {
  switch (shoes) {
    case 'sandals':
      return (
        <g>
          <rect x={74} y={214} width={26} height={8} rx={4} fill="#8a5a34" />
          <rect x={100} y={214} width={26} height={8} rx={4} fill="#8a5a34" />
        </g>
      );
    case 'sneakers':
      return (
        <g>
          <rect x={72} y={210} width={30} height={14} rx={6} fill="#22d3ee" />
          <rect x={98} y={210} width={30} height={14} rx={6} fill="#22d3ee" />
          <rect x={72} y={215} width={30} height={3} fill="white" opacity={0.7} />
          <rect x={98} y={215} width={30} height={3} fill="white" opacity={0.7} />
        </g>
      );
    case 'greaves':
      return (
        <g>
          <rect x={72} y={205} width={30} height={19} rx={5} fill="#94a3b8" stroke="#475569" strokeWidth={1.5} />
          <rect x={98} y={205} width={30} height={19} rx={5} fill="#94a3b8" stroke="#475569" strokeWidth={1.5} />
        </g>
      );
    case 'boots':
    default:
      return (
        <g>
          <rect x={72} y={208} width={30} height={16} rx={5} fill={color} />
          <rect x={98} y={208} width={30} height={16} rx={5} fill={color} />
        </g>
      );
  }
}

function renderHair(hairStyle: CharacterCustomization['hairStyle'], color: string) {
  switch (hairStyle) {
    case 'bald':
      return <ellipse cx={100} cy={58} rx={20} ry={6} fill="white" opacity={0.15} />;
    case 'spiky':
      return (
        <path
          d="M64 58 L72 34 L80 54 L90 28 L100 52 L110 28 L120 54 L128 34 L136 58 Q100 40 64 58 Z"
          fill={color}
        />
      );
    case 'long':
      return (
        <g>
          <path d="M62 62 Q60 120 70 150 L82 148 Q72 110 74 62 Z" fill={color} />
          <path d="M138 62 Q140 120 130 150 L118 148 Q128 110 126 62 Z" fill={color} />
          <path d="M62 58 Q100 30 138 58 Q140 48 100 40 Q60 48 62 58 Z" fill={color} />
        </g>
      );
    case 'braided':
      return (
        <g>
          <path d="M62 58 Q100 30 138 58 Q140 48 100 40 Q60 48 62 58 Z" fill={color} />
          <rect x={122} y={60} width={10} height={70} rx={5} fill={color} />
          <rect x={122} y={70} width={10} height={4} fill="white" opacity={0.3} />
          <rect x={122} y={90} width={10} height={4} fill="white" opacity={0.3} />
          <rect x={122} y={110} width={10} height={4} fill="white" opacity={0.3} />
        </g>
      );
    case 'curly':
      return (
        <g>
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <circle key={i} cx={68 + i * 13} cy={44 + (i % 2 === 0 ? 0 : -6)} r={11} fill={color} />
          ))}
        </g>
      );
    case 'short':
    default:
      return <path d="M60 58 Q100 26 140 58 Q142 44 100 36 Q58 44 60 58 Z" fill={color} />;
  }
}
