import React from 'react';
import { ARMOR_CATALOG, ArmorId, HORSE_CATALOG, HorseId, ITEM_CATALOG, ItemId, SkillBookId } from './types';

interface ItemIconProps {
  itemId: ItemId;
  size?: number;
}

export const ItemIcon: React.FC<ItemIconProps> = ({ itemId, size = 28 }) => {
  const accent = ITEM_CATALOG[itemId]?.accentColor ?? '#a8a29e';

  switch (itemId) {
    case 'miner_pickaxe':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
          <path d="M7 25L22 10" stroke="#92400e" strokeWidth="2.8" strokeLinecap="round" />
          <path d="M11 6C17 6 23 11 26 19L23 20C20 14 16 10 10 9L11 6Z" fill="#94a3b8" stroke="#e2e8f0" strokeWidth="1.1" />
          <path d="M21 9L27 5L23 11Z" fill="#38bdf8" />
        </svg>
      );
    case 'copper_ore':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
          <polygon points="8,22 6,13 13,6 23,8 26,17 20,25 11,26" fill="#7c2d12" stroke="#fdba74" strokeWidth="1.3" />
          <polygon points="11,13 16,9 21,12 18,18 12,17" fill="#ea580c" />
          <path d="M10 21L15 19L19 22" stroke="#fbbf24" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      );
    case 'iron_ore':
    case 'pure_iron':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
          <polygon points="8,22 6,13 13,6 23,8 26,17 20,25 11,26" fill={itemId === 'pure_iron' ? '#64748b' : '#525d6b'} stroke={itemId === 'pure_iron' ? '#f8fafc' : '#cbd5e1'} strokeWidth="1.3" />
          <polygon points="11,13 16,9 21,12 18,18 12,17" fill={itemId === 'pure_iron' ? '#e2e8f0' : '#94a3b8'} />
          <path d="M10 21L15 19L19 22" stroke={itemId === 'pure_iron' ? '#38bdf8' : '#f59e0b'} strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      );
    case 'dark_steel':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
          <polygon points="5,18 11,9 25,9 27,16 21,24 7,24" fill="#3b0764" stroke="#c084fc" strokeWidth="1.3" />
          <polygon points="8,16 12,11 23,11 19,16" fill="#7e22ce" />
          <path d="M9 21H20" stroke="#e9d5ff" strokeWidth="1.6" />
        </svg>
      );
    case 'refined_metal':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
          <polygon points="5,18 11,9 25,9 27,16 21,24 7,24" fill="#cbd5e1" stroke="#f8fafc" strokeWidth="1.2" />
          <polygon points="8,16 12,11 23,11 19,16" fill="#e2e8f0" />
          <path d="M9 21H20" stroke="#64748b" strokeWidth="1.6" />
        </svg>
      );
    case 'wasteland_sword':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
          <path d="M25 4L28 7L14 21L11 18L25 4Z" fill="#cbd5e1" stroke="#f8fafc" strokeWidth="1.1" />
          <path d="M24 6L13 17" stroke="#0f172a" strokeOpacity="0.45" strokeWidth="1.2" />
          <path d="M7 15L17 25" stroke="#f59e0b" strokeWidth="2.8" strokeLinecap="round" />
          <path d="M10 22L5 27" stroke="#78350f" strokeWidth="2.8" strokeLinecap="round" />
          <circle cx="4.5" cy="27.5" r="2" fill="#f59e0b" />
        </svg>
      );
    case 'iron_greatsword':
    case 'guerrero_claymore_180':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
          <path d="M26 3L29 6L27 10L15 22L10 17L22 5L26 3Z" fill={itemId === 'guerrero_claymore_180' ? '#fbbf24' : '#94a3b8'} stroke="#f8fafc" strokeWidth="1.2" />
          <path d="M13 18L24 7" stroke="#fef08a" strokeWidth="1.4" />
          <path d="M6 14L18 26" stroke="#475569" strokeWidth="3.6" strokeLinecap="round" />
          <path d="M10 22L4.5 27.5" stroke="#1e293b" strokeWidth="3.2" strokeLinecap="round" />
          <circle cx="4" cy="28" r="2.2" fill={accent} />
        </svg>
      );
    case 'archangel_sword':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
          <path d="M26 3L29 6L15 20L12 17L26 3Z" fill="#60a5fa" stroke="#eff6ff" strokeWidth="1.1" />
          <path d="M6 15C10 14 13 16 14 19C16 20 18 23 17 26" stroke="#fbbf24" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M11 21L5 27" stroke="#1e3a8a" strokeWidth="2.8" strokeLinecap="round" />
          <circle cx="14" cy="18" r="2" fill={accent} stroke="#fef08a" strokeWidth="0.8" />
        </svg>
      );
    case 'battle_axe':
    case 'guerrero_greataxe_60':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
          <path d="M5 27L24 8" stroke="#92400e" strokeWidth="3" strokeLinecap="round" />
          <path d="M14 9C10 6 7 8 7 13C10 13 12 15 14 18Z" fill="#94a3b8" stroke={accent} strokeWidth="1.3" />
          <path d="M23 18C26 22 24 25 19 25C19 22 17 20 14 18Z" fill="#94a3b8" stroke={accent} strokeWidth="1.3" />
          <circle cx="18.5" cy="13.5" r="2.5" fill={accent} stroke="#fef08a" strokeWidth="0.9" />
        </svg>
      );
    case 'war_hammer':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
          <path d="M5 27L20 12" stroke="#78350f" strokeWidth="3.2" strokeLinecap="round" />
          <rect x="14" y="4" width="12" height="9" rx="1.5" transform="rotate(45 20 8.5)" fill="#64748b" stroke="#fbbf24" strokeWidth="1.4" />
          <path d="M19 6L26 13" stroke="#f59e0b" strokeWidth="2.2" />
        </svg>
      );
    case 'phoenix_glaive':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
          <path d="M5 27L24 8" stroke="#78350f" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M24 8C19 3 9 4 4 11C10 9 16 10 20 13Z" fill={accent} stroke="#fef08a" strokeWidth="1.2" />
          <circle cx="23.5" cy="8.5" r="2.2" fill="#fbbf24" />
        </svg>
      );
    case 'titan_halberd':
    case 'summoner_totem_180':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
          <path d="M5 27L20 12" stroke="#581c87" strokeWidth="2.8" strokeLinecap="round" />
          <path d="M18 14L28 4" stroke="#e9d5ff" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M14 10L23 3L20 11" stroke={accent} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M22 18L29 9L21 12" stroke={accent} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'celestial_blade':
    case 'mago_staff_1':
    case 'mago_staff_60':
    case 'mago_staff_180':
    case 'summoner_totem_1':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
          <path d="M5 27L20 12" stroke="#cbd5e1" strokeWidth="2.6" strokeLinecap="round" />
          <circle cx="23" cy="9" r="5" fill={accent} stroke="#e0f2fe" strokeWidth="1.4" />
          <polygon points="23,4.5 25,9 23,13.5 21,9" fill="#fef08a" />
        </svg>
      );
    case 'dragon_blade':
    case 'legendary_imperial_blade':
    case 'sovereign_excalibur': {
      const blade =
        itemId === 'sovereign_excalibur' || itemId === 'legendary_imperial_blade'
          ? '#fbbf24'
          : '#fb7185';
      const edge =
        itemId === 'sovereign_excalibur' || itemId === 'legendary_imperial_blade'
          ? '#fef08a'
          : '#fda4af';
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
          <path d="M27 3L29 8L15 22L10 17L27 3Z" fill={blade} stroke={edge} strokeWidth="1.2" />
          <path d="M19 9L24 5L22 12" fill="#ffffff" fillOpacity="0.45" />
          <path d="M7 14L18 25" stroke="#fbbf24" strokeWidth="3.2" strokeLinecap="round" />
          <circle cx="12.5" cy="19.5" r="2.2" fill="#ef4444" stroke="#fef08a" strokeWidth="0.9" />
          <path d="M10 22L4.5 27.5" stroke="#451a03" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );
    }
    case 'silk_sabre':
    case 'crimson_katana': {
      const c = itemId === 'crimson_katana' ? '#ef4444' : '#38bdf8';
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
          <path d="M27 4C25 12 20 18 12 21L10 19C17 16 21 11 23 4H27Z" fill={c} stroke="#f8fafc" strokeWidth="1.1" />
          <path d="M8 17L14 23" stroke="#fbbf24" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M10 21L5 26" stroke="#451a03" strokeWidth="2.8" strokeLinecap="round" />
        </svg>
      );
    }
    case 'halberd_spear':
    case 'summoner_grimoire_60':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
          <path d="M5 27L22 10" stroke="#92400e" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M20 11L28 4L25 14L20 11Z" fill={itemId === 'summoner_grimoire_60' ? '#14b8a6' : '#e2e8f0'} stroke="#f8fafc" strokeWidth="1" />
          <path d="M17 8C21 6 25 9 23 15" stroke="#fbbf24" strokeWidth="2.1" strokeLinecap="round" />
        </svg>
      );
    case 'arquero_bow_1':
    case 'arquero_bow_60':
    case 'arquero_bow_180':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
          <path d="M9 5C21 8 23 24 9 27" stroke={accent} strokeWidth="2.8" strokeLinecap="round" />
          <line x1="9" y1="5" x2="9" y2="27" stroke="#e2e8f0" strokeWidth="1.2" />
          <line x1="6" y1="16" x2="26" y2="16" stroke="#fde047" strokeWidth="1.8" strokeLinecap="round" />
          <polygon points="27,16 22,13 22,19" fill={accent} />
        </svg>
      );
    case 'ninja_shuriken_60':
    case 'ninja_shuriken_180':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
          <polygon
            points="16,2 19,12 30,16 19,20 16,30 13,20 2,16 13,12"
            fill={accent}
            stroke="#f8fafc"
            strokeWidth="1.3"
            strokeLinejoin="round"
          />
          <circle cx="16" cy="16" r="3" fill="#0f172a" stroke="#fef08a" strokeWidth="1.2" />
        </svg>
      );
    case 'ninja_dagger_1':
    case 'ladron_dagger_1':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
          <path d="M25 5C23 11 19 16 13 19L11 17C16 14 19 10 21 5L25 5Z" fill={accent} stroke="#f8fafc" strokeWidth="1.1" />
          <path d="M9 15L15 21" stroke="#fbbf24" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M11 20L6 26" stroke="#451a03" strokeWidth="2.6" strokeLinecap="round" />
        </svg>
      );
    case 'ladron_claw_60':
    case 'ladron_claw_180':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
          <rect x="6" y="18" width="9" height="8" rx="2" fill="#365314" stroke="#fbbf24" strokeWidth="1.2" />
          <path d="M11 18L20 6" stroke={accent} strokeWidth="2.2" strokeLinecap="round" />
          <path d="M14 20L25 10" stroke="#f8fafc" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M15 23L27 16" stroke={accent} strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
    case 'mithril_ore':
    case 'minor_gem':
    case 'dark_essence':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
          <polygon points="16,3 25,11 22,26 10,26 7,11" fill={accent} fillOpacity="0.85" stroke="#f8fafc" strokeWidth="1.3" />
          <polygon points="16,6 21,12 16,22 11,12" fill="#ffffff" fillOpacity="0.35" />
        </svg>
      );
    case 'beast_fang':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
          <path d="M9 6C18 8 24 16 23 26C16 22 11 16 9 6Z" fill="#fef3c7" stroke="#f59e0b" strokeWidth="1.4" />
          <path d="M11 8L17 18" stroke="#d97706" strokeWidth="1.2" strokeLinecap="round" />
        </svg>
      );
    case 'war_crest':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
          <path d="M7 6H25V17C25 23 16 27 16 27C16 27 7 23 7 17V6Z" fill="#881337" stroke="#fbbf24" strokeWidth="1.6" />
          <polygon points="16,10 19,15 16,20 13,15" fill="#fbbf24" />
        </svg>
      );
    case 'boss_chest':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
          <rect x="4" y="10" width="24" height="16" rx="2.5" fill="#78350f" stroke="#fbbf24" strokeWidth="1.6" />
          <path d="M4 15H28" stroke="#fbbf24" strokeWidth="2.2" />
          <rect x="13.5" y="13" width="5" height="5" rx="1" fill="#fde047" />
        </svg>
      );
    case 'hp_potion_s':
    case 'hp_potion_l':
    case 'energy_elixir': {
      const liquid =
        itemId === 'energy_elixir' ? '#06b6d4' : itemId === 'hp_potion_l' ? '#f43f5e' : '#ef4444';
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
          <rect x="13" y="4" width="6" height="4" rx="1" fill="#d6d3d1" />
          <path d="M12 8H20L24 17C25 22 22 27 16 27C10 27 7 22 8 17L12 8Z" fill="#1c1917" stroke="#a8a29e" strokeWidth="1.3" />
          <path d="M9.5 18.5C11.5 17 20.5 17 22.5 18.5C23 22 20.5 25.5 16 25.5C11.5 25.5 9 22 9.5 18.5Z" fill={liquid} />
          <circle cx="13" cy="21" r="1.4" fill="#ffffff" fillOpacity="0.6" />
        </svg>
      );
    }
    case 'upgrade_scroll':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
          <rect x="12" y="4" width="8" height="3.5" rx="1" fill="#fbbf24" />
          <path
            d="M11 8H21L25 18C26 23 22.5 28 16 28C9.5 28 6 23 7 18L11 8Z"
            fill="#0c192c"
            stroke="#38bdf8"
            strokeWidth="1.5"
          />
          <path
            d="M8.5 18.5C11 17 21 17 23.5 18.5C24 22.5 21 26 16 26C11 26 8 22.5 8.5 18.5Z"
            fill="#0284c7"
          />
          <path d="M16 11V24M13 18H19" stroke="#fde047" strokeWidth="2.1" strokeLinecap="round" />
          <circle cx="16" cy="14" r="1.5" fill="#fef08a" />
        </svg>
      );
    case 'scroll_town':
    case 'scroll_crimson':
    case 'scroll_frost':
    case 'scroll_blessing':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
          <rect x="7" y="6" width="18" height="20" rx="2" fill="#e7dec8" stroke={accent} strokeWidth="1.6" />
          <rect x="5" y="5" width="22" height="3.5" rx="1.5" fill="#b45309" />
          <rect x="5" y="23.5" width="22" height="3.5" rx="1.5" fill="#b45309" />
          <circle cx="16" cy="16" r="4" fill={accent} fillOpacity="0.85" />
          <path d="M14 16L16 14L18 16L16 18L14 16Z" fill="#fef08a" />
        </svg>
      );
    case 'bandage':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
          <rect x="5" y="10" width="22" height="12" rx="3" fill="#f5f5f4" stroke="#a8a29e" strokeWidth="1.2" />
          <path d="M16 12V20M12 16H20" stroke="#ef4444" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      );
    case 'clean_water':
    case 'dirty_water':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
          <path
            d="M16 5C16 5 8 15 8 20.5C8 24.6 11.6 28 16 28C20.4 28 24 24.6 24 20.5C24 15 16 5 16 5Z"
            fill={itemId === 'clean_water' ? '#38bdf8' : '#65a30d'}
            stroke="#e7e5e4"
            strokeWidth="1.2"
          />
          <path d="M12.5 21C12.5 23 14 24.5 16 24.5" stroke="#ffffff" strokeOpacity="0.7" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );
    case 'raw_meat':
    case 'cooked_meat':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
          <ellipse cx="15" cy="16" rx="9" ry="7" fill={itemId === 'cooked_meat' ? '#c2410c' : '#b91c1c'} stroke="#fdba74" strokeWidth="1.2" />
          <circle cx="24" cy="13" r="3" fill="#f5f5f4" />
          <circle cx="24" cy="18" r="2.5" fill="#f5f5f4" />
          <path d="M10 14L17 18M12 12L19 16" stroke="#fed7aa" strokeWidth="1.2" strokeLinecap="round" />
        </svg>
      );
    case 'berries':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
          <path d="M16 8C19 5 23 6 24 9C20 10 17 9 16 8Z" fill="#65a30d" />
          <circle cx="13" cy="17" r="4.5" fill="#e11d48" />
          <circle cx="20" cy="18" r="4.5" fill="#be123c" />
          <circle cx="16.5" cy="22.5" r="4.2" fill="#f43f5e" />
        </svg>
      );
    case 'scrap':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
          <circle cx="16" cy="16" r="8" stroke="#9ca3af" strokeWidth="3.5" strokeDasharray="4 2" />
          <circle cx="16" cy="16" r="3" fill="#44403c" stroke="#d6d3d1" strokeWidth="1.2" />
        </svg>
      );
    case 'wood':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
          <rect x="5" y="13" width="22" height="7" rx="2" fill="#92400e" stroke="#d97706" strokeWidth="1.1" transform="rotate(-18 16 16)" />
          <rect x="6" y="15" width="20" height="6" rx="2" fill="#78350f" stroke="#b45309" strokeWidth="1.1" transform="rotate(15 16 18)" />
        </svg>
      );
    case 'cloth':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
          <path d="M7 9L24 7L26 23L9 25L7 9Z" fill="#e7e5e4" stroke="#78716c" strokeWidth="1.2" />
          <path d="M10 14H22M11 19H21" stroke="#a8a29e" strokeWidth="1.4" />
        </svg>
      );
    case 'radio_part':
    default:
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
          <polygon points="16,4 26,16 16,28 6,16" fill="#0891b2" stroke="#67e8f9" strokeWidth="1.5" />
          <circle cx="16" cy="16" r="3.5" fill="#ecfeff" />
        </svg>
      );
  }
};

export const ArmorIcon: React.FC<{ armorId: ArmorId; size?: number }> = ({
  armorId,
  size = 28,
}) => {
  const def = ARMOR_CATALOG[armorId] ?? ARMOR_CATALOG.armor_nomad;
  const fill = `#${def.primaryColor.toString(16).padStart(6, '0')}`;
  const trim = def.accentHex;
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      {def.hasWings && (
        <>
          <path d="M6 12L1 6L4 17L8 16" fill={trim} fillOpacity="0.65" />
          <path d="M26 12L31 6L28 17L24 16" fill={trim} fillOpacity="0.65" />
        </>
      )}
      <path
        d="M8 7L12 5L16 8L20 5L24 7L27 12L23 15V26H9V15L5 12L8 7Z"
        fill={fill}
        stroke={trim}
        strokeWidth="1.6"
      />
      <path d="M16 9V25" stroke={trim} strokeWidth="1.4" />
    </svg>
  );
};

export const SkillBookIcon: React.FC<{ skillId: SkillBookId; accent: string; size?: number }> = ({
  accent,
  size = 26,
}) => (
  <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
    <rect x="6" y="5" width="20" height="22" rx="2" fill="#1e1b4b" stroke={accent} strokeWidth="1.6" />
    <path d="M10 5V27" stroke={accent} strokeWidth="1.8" />
    <polygon points="18,10 22,16 18,22 14,16" fill={accent} />
  </svg>
);

export const HorseIcon: React.FC<{ horseId: Exclude<HorseId, 'none'>; size?: number }> = ({
  horseId,
  size = 28,
}) => {
  const def = HORSE_CATALOG[horseId];
  const coat = `#${def.coatColor.toString(16).padStart(6, '0')}`;
  const mane = `#${def.maneColor.toString(16).padStart(6, '0')}`;
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <path d="M7 22L9 14L17 12L23 6L26 9L24 14L23 23L20 26V21L13 21V26H10V22H7Z" fill={coat} stroke={def.accentHex} strokeWidth="1.3" strokeLinejoin="round" />
      <path d="M17 12L22 6L20 11L15 13Z" fill={mane} />
      <rect x="13" y="13" width="5" height="3.5" rx="1" fill={`#${def.saddleColor.toString(16).padStart(6, '0')}`} />
    </svg>
  );
};
