export type MapId = 'yermo' | 'ruinas_rojas' | 'abismo_helado';

export type Gender = 'male' | 'female';

export type KingdomId = 'fuego' | 'agua' | 'tierra' | 'aire';

export interface KingdomDef {
  id: KingdomId;
  name: string;
  shortName: string;
  capitalName: string;
  motto: string;
  colorHex: string;
  auraHex: number;
  spawnX: number;
  spawnZ: number;
}

export const KINGDOMS: Record<KingdomId, KingdomDef> = {
  fuego: {
    id: 'fuego',
    name: 'Reino del Fuego',
    shortName: 'Fuego',
    capitalName: 'Bastión Volcánico (N-E)',
    motto: '+10% Ataque Ígneo · Enemigo de Agua/Tierra/Aire',
    colorHex: '#ef4444',
    auraHex: 0xef4444,
    spawnX: 42,
    spawnZ: -28,
  },
  agua: {
    id: 'agua',
    name: 'Reino del Agua',
    shortName: 'Agua',
    capitalName: 'Bastión Abisal (N-O)',
    motto: '+12% HP Vital · Enemigo de Fuego/Tierra/Aire',
    colorHex: '#38bdf8',
    auraHex: 0x0ea5e9,
    spawnX: -44,
    spawnZ: -24,
  },
  tierra: {
    id: 'tierra',
    name: 'Reino de la Tierra',
    shortName: 'Tierra',
    capitalName: 'Ciudadela WarCity (S-O)',
    motto: '+10% Defensa Férrea · Enemigo de Fuego/Agua/Aire',
    colorHex: '#22c55e',
    auraHex: 0x16a34a,
    spawnX: -18,
    spawnZ: 18,
  },
  aire: {
    id: 'aire',
    name: 'Reino del Aire',
    shortName: 'Aire',
    capitalName: 'Atalaya del Viento (S-E)',
    motto: '+10% Velocidad · Enemigo de Fuego/Agua/Tierra',
    colorHex: '#facc15',
    auraHex: 0xeab308,
    spawnX: 28,
    spawnZ: 42,
  },
};

export type HeroClassId =
  | 'guerrero'
  | 'mago'
  | 'summoner'
  | 'ninja'
  | 'arquero'
  | 'ladron';

export const HERO_CLASS_ORDER: HeroClassId[] = [
  'guerrero',
  'mago',
  'summoner',
  'ninja',
  'arquero',
  'ladron',
];

export const LEGACY_CLASS_MAP: Record<string, HeroClassId> = {
  guerrero: 'guerrero',
  mago: 'mago',
  summoner: 'summoner',
  ninja: 'ninja',
  arquero: 'arquero',
  ladron: 'ladron',
  dark_wizard: 'arquero',
  sura: 'arquero',
  caballero: 'guerrero',
};

export function normalizeHeroClass(raw?: string | null): HeroClassId {
  if (!raw) return 'guerrero';
  return LEGACY_CLASS_MAP[raw] ?? 'guerrero';
}

export interface HeroClassDef {
  id: HeroClassId;
  name: string;
  title: string;
  bonusText: string;
  accentHex: string;
  primaryTint: number;
  trimTint: number;
  capeTint: number;
  wingTint: number;
  hairTint: number;
}

export const HERO_CLASSES: Record<HeroClassId, HeroClassDef> = {
  guerrero: {
    id: 'guerrero',
    name: 'Guerrero',
    title: 'Coloso de Acero (Metin2)',
    bonusText: '+25 HP · +12% Daño',
    accentHex: '#f59e0b',
    primaryTint: 0x3b3532,
    trimTint: 0xd97706,
    capeTint: 0x881337,
    wingTint: 0xfbbf24,
    hairTint: 0x1b1715,
  },
  mago: {
    id: 'mago',
    name: 'Mago',
    title: 'Archimago Elemental',
    bonusText: '+18% Poder Arcano · Rango',
    accentHex: '#38bdf8',
    primaryTint: 0x1e3a5f,
    trimTint: 0x38bdf8,
    capeTint: 0x1d4ed8,
    wingTint: 0x60a5fa,
    hairTint: 0xe2e8f0,
  },
  summoner: {
    id: 'summoner',
    name: 'Summoner',
    title: 'Invocador de Espíritus',
    bonusText: '+15% Alcance · Pacto Espiritual',
    accentHex: '#14b8a6',
    primaryTint: 0x134e4a,
    trimTint: 0x5eead4,
    capeTint: 0x0f766e,
    wingTint: 0x2dd4bf,
    hairTint: 0xf1f5f9,
  },
  ninja: {
    id: 'ninja',
    name: 'Ninja',
    title: 'Asesino Sombrío (Daga/Shuriken)',
    bonusText: '+16% Velocidad · Shurikens',
    accentHex: '#10b981',
    primaryTint: 0x1e332c,
    trimTint: 0xf59e0b,
    capeTint: 0x064e3b,
    wingTint: 0x34d399,
    hairTint: 0x18181b,
  },
  arquero: {
    id: 'arquero',
    name: 'Arquero',
    title: 'Tirador Élite (Arco Largo)',
    bonusText: 'Largo Alcance · +16% Daño',
    accentHex: '#a855f7',
    primaryTint: 0x241c38,
    trimTint: 0xc084fc,
    capeTint: 0x4c1d95,
    wingTint: 0xa855f7,
    hairTint: 0xdbeafe,
  },
  ladron: {
    id: 'ladron',
    name: 'Ladrón',
    title: 'Acechador Furtivo (Dagas/Garras)',
    bonusText: '+14% Velocidad · +20% Botín',
    accentHex: '#84cc16',
    primaryTint: 0x26331b,
    trimTint: 0xd97706,
    capeTint: 0x365314,
    wingTint: 0xa3e635,
    hairTint: 0x713f12,
  },
};

export type HairStyleId =
  | 'warrior_mane'
  | 'short_fade'
  | 'samurai_topknot'
  | 'mohawk_crest'
  | 'spiky_rebel'
  | 'knight_sidepart'
  | 'long_cascade'
  | 'twin_braids'
  | 'high_ponytail'
  | 'valkyrie_bob'
  | 'twin_buns'
  | 'wavy_queen';

export type FaceStyleId =
  | 'noble'
  | 'fierce'
  | 'veteran'
  | 'nomad'
  | 'imperial'
  | 'rogue_m'
  | 'royal'
  | 'mystic'
  | 'agile'
  | 'youth'
  | 'empress'
  | 'valkyrie'
  | 'scholar';

export type FacialDetailId =
  | 'none'
  | 'scar_eye'
  | 'double_scar'
  | 'war_paint'
  | 'beauty_mark'
  | 'mystic_mark'
  | 'mustache'
  | 'stubble_beard'
  | 'goatee_beard'
  | 'full_beard';

export type VipTierId = 'none' | 'iniciado' | 'veterano' | 'comandante' | 'leyenda';

export interface CharacterAppearance {
  skinTone: string;
  hairStyle: HairStyleId;
  hairColor: string;
  faceStyle: FaceStyleId;
  eyeColor: string;
  facialDetail: FacialDetailId;
}

export const SKIN_TONES: { id: string; name: string; hex: string; lipHex: string }[] = [
  { id: 'porcelain', name: 'Porcelana', hex: '#f1ccb0', lipHex: '#c67d70' },
  { id: 'fair', name: 'Claro', hex: '#e2b28d', lipHex: '#b46e5d' },
  { id: 'olive', name: 'Trigueño', hex: '#d39d72', lipHex: '#a15d4e' },
  { id: 'tan', name: 'Bronceado', hex: '#b97f52', lipHex: '#8d4c3e' },
  { id: 'brown', name: 'Moreno', hex: '#8e5a38', lipHex: '#6c382c' },
  { id: 'deep', name: 'Ébano', hex: '#593723', lipHex: '#47251c' },
];

export const HAIR_STYLES: { id: HairStyleId; name: string; gender: Gender }[] = [
  // Peinados Masculinos (6)
  { id: 'warrior_mane', name: 'Melena Guerrera', gender: 'male' },
  { id: 'short_fade', name: 'Corte Fade', gender: 'male' },
  { id: 'samurai_topknot', name: 'Coleta Samurái', gender: 'male' },
  { id: 'mohawk_crest', name: 'Cresta Bárbara', gender: 'male' },
  { id: 'spiky_rebel', name: 'Puntas Rebeldes', gender: 'male' },
  { id: 'knight_sidepart', name: 'Corte Caballero', gender: 'male' },
  // Peinados Femeninos (6)
  { id: 'long_cascade', name: 'Largo Cascada', gender: 'female' },
  { id: 'twin_braids', name: 'Trenzas Dobles', gender: 'female' },
  { id: 'high_ponytail', name: 'Coleta Alta', gender: 'female' },
  { id: 'valkyrie_bob', name: 'Bob Valkiria', gender: 'female' },
  { id: 'twin_buns', name: 'Moños Dobles', gender: 'female' },
  { id: 'wavy_queen', name: 'Melena Ondulada', gender: 'female' },
];

export const HAIR_COLORS: { id: string; name: string; hex: string }[] = [
  { id: 'ebony', name: 'Negro', hex: '#191615' },
  { id: 'chestnut', name: 'Castaño', hex: '#4f2e1c' },
  { id: 'blonde', name: 'Rubio', hex: '#d8ab4c' },
  { id: 'copper', name: 'Cobrizo', hex: '#a43b24' },
  { id: 'silver', name: 'Plata', hex: '#cbd5e1' },
  { id: 'white', name: 'Blanco', hex: '#f1f5f9' },
  { id: 'crimson', name: 'Carmesí', hex: '#881337' },
];

export const FACE_STYLES: { id: FaceStyleId; name: string; desc: string; gender: Gender }[] = [
  // Rostros Masculinos (6)
  { id: 'noble', name: 'Noble', desc: 'Rostro equilibrado y nariz recta', gender: 'male' },
  { id: 'fierce', name: 'Fiero', desc: 'Mandíbula marcada y mirada intensa', gender: 'male' },
  { id: 'veteran', name: 'Veterano', desc: 'Facciones anchas de combate', gender: 'male' },
  { id: 'nomad', name: 'Nómada', desc: 'Rasgos curtidos y ceño firme', gender: 'male' },
  { id: 'imperial', name: 'Titán', desc: 'Rostro fuerte de comandante', gender: 'male' },
  { id: 'rogue_m', name: 'Astuto', desc: 'Perfil afilado y mirada desafiante', gender: 'male' },
  // Rostros Femeninos (6)
  { id: 'royal', name: 'Real', desc: 'Pómulos finos y perfil aristocrático', gender: 'female' },
  { id: 'mystic', name: 'Mística', desc: 'Ojos amplios y rostro estilizado', gender: 'female' },
  { id: 'agile', name: 'Felina', desc: 'Pómulos altos y mirada ágil', gender: 'female' },
  { id: 'youth', name: 'Juvenil', desc: 'Rostro suave y cejas arqueadas', gender: 'female' },
  { id: 'empress', name: 'Emperatriz', desc: 'Facciones elegantes y labios definidos', gender: 'female' },
  { id: 'valkyrie', name: 'Valkiria', desc: 'Mirada decidida de guerrera', gender: 'female' },
];

export type HorseId = 'none' | 'horse_brown' | 'horse_white' | 'horse_warlord';

export interface HorseDef {
  id: Exclude<HorseId, 'none'>;
  name: string;
  shortName: string;
  description: string;
  price: number;
  reqLevel: number;
  speedMult: number;
  coatColor: number;
  maneColor: number;
  saddleColor: number;
  accentHex: string;
}

export const HORSE_ORDER: Exclude<HorseId, 'none'>[] = [
  'horse_brown',
  'horse_white',
  'horse_warlord',
];

export const HORSE_CATALOG: Record<Exclude<HorseId, 'none'>, HorseDef> = {
  horse_brown: {
    id: 'horse_brown',
    name: 'Caballo de Guerra Marrón',
    shortName: 'C. Marrón',
    description: 'Montura veloz del Establo (+58% velocidad de viaje). Tecla [H].',
    price: 140,
    reqLevel: 1,
    speedMult: 1.58,
    coatColor: 0x6b3f23,
    maneColor: 0x1c1917,
    saddleColor: 0x991b1b,
    accentHex: '#d97706',
  },
  horse_white: {
    id: 'horse_white',
    name: 'Corcel Blanco Real',
    shortName: 'C. Blanco',
    description: 'Pura sangre noble de alta resistencia (+82% velocidad). Tecla [H].',
    price: 380,
    reqLevel: 10,
    speedMult: 1.82,
    coatColor: 0xe7e5e4,
    maneColor: 0x94a3b8,
    saddleColor: 0x1e40af,
    accentHex: '#38bdf8',
  },
  horse_warlord: {
    id: 'horse_warlord',
    name: 'Corcel Dorado Imperial',
    shortName: 'C. Dorado',
    description: 'Corcel acorazado supremo de WarCity (+108% velocidad). Tecla [H].',
    price: 820,
    reqLevel: 30,
    speedMult: 2.08,
    coatColor: 0x292524,
    maneColor: 0xfbbf24,
    saddleColor: 0xb45309,
    accentHex: '#fbbf24',
  },
};

export type AccountTierLevel = 1 | 100 | 200 | 300 | 400;

export interface AccountTierPackage {
  level: AccountTierLevel;
  packName: string;
  label: string;
  priceUsdt: number;
  badge: string;
  bonusCoins: number;
  vipTier: VipTierId;
  perks: string[];
}

export const BEP20_WALLET_ADDRESS = '0x29f0f1edd5258ee3b7553bff665df4d1dd811af0';

export const ACCOUNT_TIER_PACKAGES: AccountTierPackage[] = [
  {
    level: 1,
    packName: 'Cuenta Gratis',
    label: 'Nivel 1 · Gratis',
    priceUsdt: 0,
    badge: 'Gratis',
    bonusCoins: 60,
    vipTier: 'none',
    perks: ['Inicio Nv.1 en Afueras de Ciudad de Hierro', '60 Yuanes + Equipo inicial'],
  },
  {
    level: 100,
    packName: 'Pack Iniciado',
    label: 'Pack Iniciado · Nv. 100 ($10 USDT)',
    priceUsdt: 10,
    badge: '10 USDT',
    bonusCoins: 50000,
    vipTier: 'iniciado',
    perks: [
      'Set de Hierro Nv. 100 (+0)',
      'Espada básica Nv. 100 (+0)',
      '50,000 Yuanes',
      'Acceso a Vetas de Hierro Oeste',
      '20 Pociones de cada tipo',
    ],
  },
  {
    level: 200,
    packName: 'Pack Veterano',
    label: 'Pack Veterano · Nv. 200 ($20 USDT)',
    priceUsdt: 20,
    badge: '20 USDT',
    bonusCoins: 150000,
    vipTier: 'veterano',
    perks: [
      'Set de Acero Reforzado Nv. 200 (+0)',
      'Arma Nv. 200 (+0)',
      '150,000 Yuanes',
      'Montura terrestre básica (+58% vel.)',
      'Aura de color sutil + 50 Pociones c/u',
    ],
  },
  {
    level: 300,
    packName: 'Pack Comandante',
    label: 'Pack Comandante · Nv. 300 ($35 USDT)',
    priceUsdt: 35,
    badge: '35 USDT',
    bonusCoins: 200000,
    vipTier: 'comandante',
    perks: [
      'Set Épico de Batalla Nv. 300 (+0)',
      'Arma Nv. 300 (+0)',
      '200,000 Yuanes + Alas de Luz',
      'Permiso para crear Clan gratis',
      'Acceso élite a Ruinas Antiguas (Party)',
    ],
  },
  {
    level: 400,
    packName: 'Pack Leyenda',
    label: 'Pack Leyenda · Nv. 400 ($50 USDT)',
    priceUsdt: 50,
    badge: '50 USDT',
    bonusCoins: 500000,
    vipTier: 'leyenda',
    perks: [
      'Set Imperial Nv. 400 (+0) + Arma Legendaria (+0)',
      '500,000 Yuanes',
      'Alas Doradas Supremos + Título [Leyenda]',
      'Espacio extra en Baúl (30 slots)',
      'Listo para Guerra de Clanes',
    ],
  },
];

export interface WarCityTierRequestDoc {
  id: string;
  uid: string;
  playerName: string;
  email: string;
  heroClass: HeroClassId;
  requestedLevel: 100 | 200 | 300 | 400;
  priceUsdt: 10 | 20 | 30 | 35 | 40 | 50;
  walletAddress: string;
  txHash?: string;
  receiptImage: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
  reviewedAt?: string;
}

export interface WarCityWithdrawalDoc {
  id: string;
  uid: string;
  playerName: string;
  email: string;
  amountYuanes: number;
  walletAddress: string;
  status: 'pending' | 'approved' | 'rejected';
  adminNote?: string;
  createdAt: string;
  reviewedAt?: string;
}

export const EYE_COLORS: { id: string; name: string; hex: string }[] = [
  { id: 'amber', name: 'Ámbar', hex: '#f59e0b' },
  { id: 'emerald', name: 'Esmeralda', hex: '#10b981' },
  { id: 'sapphire', name: 'Zafiro', hex: '#38bdf8' },
  { id: 'crimson', name: 'Rubí', hex: '#ef4444' },
  { id: 'violet', name: 'Amatista', hex: '#a855f7' },
  { id: 'obsidian', name: 'Oscuro', hex: '#1c1917' },
];

export const FACIAL_DETAILS: { id: FacialDetailId; name: string; gender: 'all' | Gender }[] = [
  { id: 'none', name: 'Limpio', gender: 'all' },
  { id: 'scar_eye', name: 'Cicatriz', gender: 'all' },
  { id: 'double_scar', name: 'Doble Cicatriz', gender: 'all' },
  { id: 'war_paint', name: 'Pintura Guerra', gender: 'all' },
  { id: 'beauty_mark', name: 'Lunar Fino', gender: 'female' },
  { id: 'mystic_mark', name: 'Marca Mística', gender: 'female' },
  { id: 'mustache', name: 'Bigote', gender: 'male' },
  { id: 'stubble_beard', name: 'Barba Corta', gender: 'male' },
  { id: 'goatee_beard', name: 'Perilla', gender: 'male' },
  { id: 'full_beard', name: 'Barba Completa', gender: 'male' },
];

export const DEFAULT_APPEARANCE: CharacterAppearance = {
  skinTone: '#d39d72',
  hairStyle: 'warrior_mane',
  hairColor: '#191615',
  faceStyle: 'noble',
  eyeColor: '#38bdf8',
  facialDetail: 'none',
};

export function getDefaultAppearanceForGender(gender: Gender): CharacterAppearance {
  if (gender === 'female') {
    return {
      skinTone: '#e2b28d',
      hairStyle: 'long_cascade',
      hairColor: '#191615',
      faceStyle: 'royal',
      eyeColor: '#38bdf8',
      facialDetail: 'none',
    };
  }
  return { ...DEFAULT_APPEARANCE };
}

export function sanitizeAppearanceForGender(
  app: Partial<CharacterAppearance> | undefined,
  gender: Gender,
): CharacterAppearance {
  const fallback = getDefaultAppearanceForGender(gender);
  const merged: CharacterAppearance = { ...fallback, ...(app || {}) };
  if (!HAIR_STYLES.some((h) => h.id === merged.hairStyle && h.gender === gender)) {
    merged.hairStyle = fallback.hairStyle;
  }
  if (!FACE_STYLES.some((f) => f.id === merged.faceStyle && f.gender === gender)) {
    merged.faceStyle = fallback.faceStyle;
  }
  if (
    !FACIAL_DETAILS.some(
      (d) => d.id === merged.facialDetail && (d.gender === 'all' || d.gender === gender),
    )
  ) {
    merged.facialDetail = 'none';
  }
  return merged;
}

export type ItemId =
  | 'miner_pickaxe'
  | 'copper_ore'
  | 'iron_ore'
  | 'pure_iron'
  | 'minor_gem'
  | 'dark_steel'
  | 'upgrade_scroll'
  | 'refined_metal'
  | 'mithril_ore'
  | 'beast_fang'
  | 'dark_essence'
  | 'war_crest'
  | 'boss_chest'
  | 'scrap'
  | 'wood'
  | 'cloth'
  | 'berries'
  | 'dirty_water'
  | 'clean_water'
  | 'raw_meat'
  | 'cooked_meat'
  | 'bandage'
  | 'hp_potion_s'
  | 'hp_potion_l'
  | 'energy_elixir'
  | 'scroll_town'
  | 'scroll_crimson'
  | 'scroll_frost'
  | 'scroll_blessing'
  | 'wasteland_sword'
  | 'mago_staff_1'
  | 'summoner_totem_1'
  | 'ninja_dagger_1'
  | 'arquero_bow_1'
  | 'ladron_dagger_1'
  | 'halberd_spear'
  | 'battle_axe'
  | 'silk_sabre'
  | 'iron_greatsword'
  | 'crimson_katana'
  | 'dragon_blade'
  | 'war_hammer'
  | 'archangel_sword'
  | 'phoenix_glaive'
  | 'titan_halberd'
  | 'celestial_blade'
  | 'legendary_imperial_blade'
  | 'sovereign_excalibur'
  | 'guerrero_greataxe_60'
  | 'guerrero_claymore_180'
  | 'mago_staff_60'
  | 'mago_staff_180'
  | 'summoner_grimoire_60'
  | 'summoner_totem_180'
  | 'ninja_shuriken_60'
  | 'ninja_shuriken_180'
  | 'arquero_bow_60'
  | 'arquero_bow_180'
  | 'ladron_claw_60'
  | 'ladron_claw_180'
  | 'radio_part';

export type ArmorId =
  | 'armor_nomad'
  | 'armor_cuero'
  | 'armor_lana'
  | 'armor_hierro_20'
  | 'armor_acero_30'
  | 'armor_oro_40'
  | 'armor_dragon_50'
  | 'armor_guerrero_60'
  | 'armor_mago_60'
  | 'armor_summoner_60'
  | 'armor_ninja_60'
  | 'armor_arquero_60'
  | 'armor_ladron_60'
  | 'armor_fenix_100'
  | 'armor_arcangel_150'
  | 'armor_guerrero_180'
  | 'armor_mago_180'
  | 'armor_summoner_180'
  | 'armor_ninja_180'
  | 'armor_arquero_180'
  | 'armor_ladron_180'
  | 'armor_titan_200'
  | 'armor_sombra_300'
  | 'armor_imperial_400'
  | 'armor_soberano_400';

export type SkillBookId =
  | 'whirlwind'
  | 'dragon_thrust'
  | 'blade_aura'
  | 'seismic_slam'
  | 'berserk_fury'
  | 'warrior_bash'
  | 'iron_cleave'
  | 'warrior_execution'
  | 'arcane_bolt'
  | 'frost_nova'
  | 'arcane_meteor'
  | 'elemental_cataclysm'
  | 'spirit_pact'
  | 'spirit_lash'
  | 'soul_totem'
  | 'abyssal_summon'
  | 'ninja_kunai_flurry'
  | 'shadow_ambush'
  | 'poison_cloud'
  | 'phantom_shuriken'
  | 'archer_quick_shot'
  | 'archer_frost_arrow'
  | 'archer_arrow_rain'
  | 'archer_piercing_snipe'
  | 'thief_swift_cut'
  | 'venom_dash'
  | 'thief_smoke_blade'
  | 'golden_heist';

export const CLAN_CREATION_COST = 200;
export const REPAIR_COST_PER_POINT = 2;
export const UPGRADE_STAT_STEP = 0.12;

export interface UpgradeSpec {
  nextLevel: number;
  coins: number;
  successRate: number;
  materials: { itemId: ItemId; qty: number }[];
}

export function getUpgradeSpec(currentPlus: number): UpgradeSpec | null {
  const next = Math.floor(currentPlus) + 1;
  if (next < 1 || next > 10) return null;
  if (next <= 3) {
    return {
      nextLevel: next,
      coins: 120 * next,
      successRate: next === 1 ? 1 : next === 2 ? 0.92 : 0.84,
      materials: [
        { itemId: 'copper_ore', qty: 1 + next },
        { itemId: 'iron_ore', qty: 2 + next },
      ],
    };
  }
  if (next <= 6) {
    return {
      nextLevel: next,
      coins: 360 * next,
      successRate: next === 4 ? 0.74 : next === 5 ? 0.64 : 0.54,
      materials: [
        { itemId: 'pure_iron', qty: next - 1 },
        { itemId: 'minor_gem', qty: next - 2 },
        { itemId: 'beast_fang', qty: next - 2 },
      ],
    };
  }
  if (next <= 9) {
    return {
      nextLevel: next,
      coins: 950 * next,
      successRate: next === 7 ? 0.44 : next === 8 ? 0.35 : 0.26,
      materials: [
        { itemId: 'dark_steel', qty: next - 4 },
        { itemId: 'mithril_ore', qty: next - 4 },
        { itemId: 'dark_essence', qty: next - 5 },
      ],
    };
  }
  return {
    nextLevel: 10,
    coins: 12000,
    successRate: 0.18,
    materials: [
      { itemId: 'dark_steel', qty: 6 },
      { itemId: 'mithril_ore', qty: 8 },
      { itemId: 'dark_essence', qty: 6 },
      { itemId: 'war_crest', qty: 3 },
    ],
  };
}

export interface DailyContractState {
  id: string;
  title: string;
  desc: string;
  kind: 'kills' | 'nodes' | 'boss';
  progress: number;
  target: number;
  rewardCoins: number;
  rewardXp: number;
  claimed: boolean;
}

export interface WorldBossHudInfo {
  name: string;
  level: number;
  hp: number;
  maxHp: number;
  mapId: MapId;
  x: number;
  z: number;
}

export type ItemCategory = 'recurso' | 'mineral' | 'herramienta' | 'consumible' | 'pergamino' | 'arma' | 'clave';

export interface MapConfig {
  id: MapId;
  name: string;
  subtitle: string;
  minLevel: number;
  maxLevel: number;
  skyDayHex: number;
  skyDuskHex: number;
  skyNightHex: number;
  groundTint: string;
  accentHex: string;
}

export const MAP_CONFIGS: Record<MapId, MapConfig> = {
  yermo: {
    id: 'yermo',
    name: 'WarCity: Afueras y Vetas Oeste',
    subtitle: 'Afueras Nv. 1–99 · Vetas de Hierro Oeste Nv. 100–199',
    minLevel: 1,
    maxLevel: 199,
    skyDayHex: 0xc29e7a,
    skyDuskHex: 0x944834,
    skyNightHex: 0x0f1622,
    groundTint: '#9f8364',
    accentHex: '#f59e0b',
  },
  ruinas_rojas: {
    id: 'ruinas_rojas',
    name: 'Ruinas Antiguas (Zona Party)',
    subtitle: 'Zona Party Nv. 200–299 · Acero Oscuro y Pergaminos',
    minLevel: 200,
    maxLevel: 299,
    skyDayHex: 0x9e4c3a,
    skyDuskHex: 0x6b241d,
    skyNightHex: 0x1a0b0d,
    groundTint: '#7a3f34',
    accentHex: '#ef4444',
  },
  abismo_helado: {
    id: 'abismo_helado',
    name: 'Abismo de Guerra (Zona PvP)',
    subtitle: 'Zona PvP Abierta Nv. 300–400 · Mithril, Esencias y Cofres de Clan',
    minLevel: 300,
    maxLevel: 400,
    skyDayHex: 0x6d8aa3,
    skyDuskHex: 0x3b4e6b,
    skyNightHex: 0x09111d,
    groundTint: '#7e909e',
    accentHex: '#38bdf8',
  },
};

export type WeaponVisualKind =
  | 'sword'
  | 'spear'
  | 'axe'
  | 'katana'
  | 'greatsword'
  | 'dragon'
  | 'hammer'
  | 'archangel'
  | 'scythe'
  | 'trident'
  | 'staff'
  | 'bow'
  | 'dagger'
  | 'shuriken'
  | 'claw'
  | 'pickaxe';

export interface ItemDef {
  id: ItemId;
  name: string;
  shortName: string;
  category: ItemCategory;
  description: string;
  accentColor: string;
  buyPrice?: number;
  sellPrice?: number;
  reqLevel?: number;
  heroClass?: HeroClassId;
  teleportMap?: MapId;
  blessingSeconds?: number;
  weaponDamage?: number;
  weaponRange?: number;
  attackCooldown?: number;
  weaponVisual?: WeaponVisualKind;
  healHp?: number;
  restoreStamina?: number;
  restoreHunger?: number;
  restoreThirst?: number;
  restoreWarmth?: number;
}

export interface ArmorDef {
  id: ArmorId;
  name: string;
  shortName: string;
  description: string;
  defense: number;
  bonusHp: number;
  price: number;
  reqLevel: number;
  heroClass?: HeroClassId;
  source: 'starter' | 'drop' | 'forge' | 'vault';
  forgeIron?: number;
  forgeMetal?: number;
  hasWings: boolean;
  primaryColor: number;
  trimColor: number;
  capeColor: number;
  accentHex: string;
}

export interface MartialSkillDef {
  id: SkillBookId;
  name: string;
  bookName: string;
  keyHint: string;
  comboStep?: 1 | 2 | 3 | 4;
  heroClass: HeroClassId | 'all';
  description: string;
  reqLevel: number;
  bookPrice: number;
  staminaCost: number;
  cooldown: number;
  baseMultiplier: number;
  accentColor: string;
}

export interface InventoryItem {
  itemId: ItemId;
  qty: number;
}

export type CampStructureType = 'campfire' | 'water_collector' | 'shelter';

export interface CraftingRecipe {
  id: string;
  name: string;
  category: 'herramienta' | 'supervivencia' | 'campamento';
  description: string;
  ingredients: { itemId: ItemId; qty: number }[];
  resultId?: ItemId;
  resultQty?: number;
  buildType?: CampStructureType;
  requiresCampfire?: boolean;
  reqLevel?: number;
}

export interface CampStructureSave {
  id: string;
  type: CampStructureType;
  x: number;
  z: number;
  fuel: number;
  waterReady: number;
}

export interface SkillStats {
  vigor: number;
  survival: number;
  combat: number;
}

export type TownVendorType = 'healer' | 'armorer' | 'skillmaster' | 'vault' | 'stable';

export interface MapBlip {
  id: string;
  x: number;
  z: number;
  kind: 'town' | 'beacon' | 'enemy' | 'node' | 'camp' | 'portal' | 'vendor' | 'player' | 'drop' | 'kingdom';
  label?: string;
  level?: number;
  enemyShape?: 'beast' | 'warrior' | 'boss';
  portalColor?: string;
  kingdom?: KingdomId;
}

export interface GroundDropHud {
  id: string;
  label: string;
  kind: 'armor' | 'item' | 'coins';
  armorId?: ArmorId;
  itemId?: ItemId;
  coins?: number;
  x: number;
  z: number;
}

export interface RemotePlayerState {
  uid: string;
  name: string;
  gender: Gender;
  heroClass: HeroClassId;
  kingdom: KingdomId;
  level: number;
  armorId: ArmorId;
  weaponId: ItemId;
  horseId?: HorseId;
  isMounted?: boolean;
  vipTier?: VipTierId;
  chatTitle?: string;
  mapId: MapId;
  x: number;
  z: number;
  yOffset: number;
  yaw: number;
  clanName: string;
  isAdmin: boolean;
  isFlying: boolean;
  speechText?: string;
  speechAt?: number;
  lastSeen: number;
}

export interface WarCityChatMsg {
  id: string;
  uid: string;
  senderName: string;
  senderLevel: number;
  senderTitle?: string;
  kingdom?: KingdomId;
  clanName?: string;
  channel: 'global' | 'clan' | 'trade';
  text: string;
  createdAt: number;
}

export type InteractionType = 'party' | 'duel' | 'clan' | 'trade' | 'whisper' | 'pvp_hit';

export interface WarCityInteractionDoc {
  id: string;
  fromUid: string;
  fromName: string;
  fromLevel: number;
  fromKingdom?: KingdomId;
  toUid: string;
  toName: string;
  type: InteractionType;
  status: 'pending' | 'accepted' | 'declined' | 'cancelled';
  payloadText?: string;
  offerCoins?: number;
  offerItemId?: string;
  damage?: number;
  createdAt: number;
}

export interface PlayerProgressSave {
  playerName: string;
  gender: Gender;
  heroClass: HeroClassId;
  kingdom: KingdomId;
  appearance?: CharacterAppearance;
  clanName: string;
  isAdmin: boolean;
  isFlying: boolean;
  vipTier?: VipTierId;
  chatTitle?: string;
  auraUnlocked?: boolean;
  hasClanLicense?: boolean;
  extraVaultSlots?: boolean;
  personalVault?: InventoryItem[];
  currentMap: MapId;
  x: number;
  z: number;
  yaw: number;
  hp: number;
  stamina: number;
  hunger: number;
  thirst: number;
  warmth: number;
  xp: number;
  nextXp: number;
  level: number;
  coins: number;
  skillPoints: number;
  skills: SkillStats;
  martialRanks: Record<SkillBookId, number>;
  ownedArmors: ArmorId[];
  vaultArmors: ArmorId[];
  vaultWeapons: ItemId[];
  equippedArmor: ArmorId;
  weaponUpgrade: number;
  armorUpgrade: number;
  weaponDurability: number;
  armorDurability: number;
  ownedHorses: HorseId[];
  equippedHorse: HorseId;
  isMounted: boolean;
  kills: number;
  nodesGathered: number;
  craftedCount: number;
  contractsDay: number;
  dailyContracts: DailyContractState[];
  beaconRepaired: boolean;
  dayTime: number;
  dayCount: number;
  equippedWeapon: ItemId;
  inventory: InventoryItem[];
  hotbar: (ItemId | null)[];
  structures: CampStructureSave[];
}

export interface QuestObjective {
  id: string;
  title: string;
  detail: string;
  progress: number;
  target: number;
  done: boolean;
}

export interface NearbyPrompt {
  id: string;
  label: string;
  sublabel: string;
  kind: 'gather' | 'campfire' | 'collector' | 'shelter' | 'beacon' | 'vendor' | 'portal' | 'drop';
  vendorType?: TownVendorType;
  targetMap?: MapId;
  canInteract: boolean;
}

export interface EnemyHudPing {
  id: string;
  name: string;
  level: number;
  hp: number;
  maxHp: number;
  distance: number;
  isBoss: boolean;
  kingdom?: KingdomId;
}

export interface HudSnapshot {
  playerName: string;
  gender: Gender;
  heroClass: HeroClassId;
  kingdom: KingdomId;
  appearance: CharacterAppearance;
  clanName: string;
  isAdmin: boolean;
  isFlying: boolean;
  vipTier: VipTierId;
  chatTitle: string;
  auraUnlocked: boolean;
  hasClanLicense: boolean;
  extraVaultSlots: boolean;
  personalVault: InventoryItem[];
  hasWingsUnlocked: boolean;
  currentMap: MapId;
  mapName: string;
  hp: number;
  maxHp: number;
  stamina: number;
  maxStamina: number;
  hunger: number;
  thirst: number;
  warmth: number;
  defense: number;
  xp: number;
  nextXp: number;
  level: number;
  coins: number;
  skillPoints: number;
  skills: SkillStats;
  martialRanks: Record<SkillBookId, number>;
  skillCooldowns: Record<SkillBookId, number>;
  comboStep: number;
  comboNextStep: number;
  comboTimeRemaining: number;
  auraActiveRemaining: number;
  blessingRemaining: number;
  ownedArmors: ArmorId[];
  vaultArmors: ArmorId[];
  vaultWeapons: ItemId[];
  equippedArmor: ArmorId;
  weaponUpgrade: number;
  armorUpgrade: number;
  weaponDurability: number;
  armorDurability: number;
  ownedHorses: HorseId[];
  equippedHorse: HorseId;
  isMounted: boolean;
  kills: number;
  dayTime: number;
  dayCount: number;
  isNight: boolean;
  nearFire: boolean;
  inTown: boolean;
  inPvpDoubleZone: boolean;
  sectorName: string;
  equippedWeapon: ItemId;
  inventory: InventoryItem[];
  hotbar: (ItemId | null)[];
  nearbyPrompt: NearbyPrompt | null;
  targetEnemy: EnemyHudPing | null;
  worldBossHud: WorldBossHudInfo | null;
  worldBossSpawnIn: number;
  dailyContracts: DailyContractState[];
  activeQuest: QuestObjective;
  quests: QuestObjective[];
  beaconRepaired: boolean;
  isDead: boolean;
  isPointerLocked: boolean;
  toastMessage: string | null;
  playerX: number;
  playerZ: number;
  playerYaw: number;
  structuresCount: number;
  mapBlips: MapBlip[];
  groundDropsCount: number;
}

export const LEGACY_ITEM_MAP: Record<string, ItemId> = {
  sura_demonfang_60: 'arquero_bow_60',
  sura_voidblade_180: 'arquero_bow_180',
  dark_wizard_fang_60: 'arquero_bow_60',
  dark_wizard_void_180: 'arquero_bow_180',
  caballero_holylance_60: 'guerrero_greataxe_60',
  caballero_seraphblade_180: 'guerrero_claymore_180',
  ninja_shadowkatana_60: 'ninja_shuriken_60',
  ninja_moonscythe_180: 'ninja_shuriken_180',
  ladron_bow_60: 'arquero_bow_60',
  ladron_shadow_180: 'ladron_claw_180',
};

export const LEGACY_ARMOR_MAP: Record<string, ArmorId> = {
  armor_sura_60: 'armor_arquero_60',
  armor_sura_180: 'armor_arquero_180',
  armor_dark_wizard_60: 'armor_arquero_60',
  armor_dark_wizard_180: 'armor_arquero_180',
  armor_caballero_60: 'armor_guerrero_60',
  armor_caballero_180: 'armor_guerrero_180',
};

export function normalizeItemId(raw?: string | null): ItemId {
  if (!raw) return 'wasteland_sword';
  const mapped = LEGACY_ITEM_MAP[raw] ?? raw;
  return mapped in ITEM_CATALOG ? (mapped as ItemId) : 'wasteland_sword';
}

export function normalizeArmorId(raw?: string | null): ArmorId {
  if (!raw) return 'armor_nomad';
  const mapped = LEGACY_ARMOR_MAP[raw] ?? raw;
  return mapped in ARMOR_CATALOG ? (mapped as ArmorId) : 'armor_nomad';
}

export const TIERED_WEAPONS_ORDER: ItemId[] = [
  'wasteland_sword',
  'mago_staff_1',
  'summoner_totem_1',
  'ninja_dagger_1',
  'arquero_bow_1',
  'ladron_dagger_1',
  'halberd_spear',
  'battle_axe',
  'silk_sabre',
  'iron_greatsword',
  'crimson_katana',
  'dragon_blade',
  'guerrero_greataxe_60',
  'mago_staff_60',
  'summoner_grimoire_60',
  'ninja_shuriken_60',
  'arquero_bow_60',
  'ladron_claw_60',
  'war_hammer',
  'archangel_sword',
  'phoenix_glaive',
  'guerrero_claymore_180',
  'mago_staff_180',
  'summoner_totem_180',
  'ninja_shuriken_180',
  'arquero_bow_180',
  'ladron_claw_180',
  'titan_halberd',
  'celestial_blade',
  'legendary_imperial_blade',
  'sovereign_excalibur',
];

export const TIERED_ARMORS_ORDER: ArmorId[] = [
  'armor_nomad',
  'armor_cuero',
  'armor_lana',
  'armor_hierro_20',
  'armor_acero_30',
  'armor_oro_40',
  'armor_dragon_50',
  'armor_guerrero_60',
  'armor_mago_60',
  'armor_summoner_60',
  'armor_ninja_60',
  'armor_arquero_60',
  'armor_ladron_60',
  'armor_fenix_100',
  'armor_arcangel_150',
  'armor_guerrero_180',
  'armor_mago_180',
  'armor_summoner_180',
  'armor_ninja_180',
  'armor_arquero_180',
  'armor_ladron_180',
  'armor_titan_200',
  'armor_sombra_300',
  'armor_imperial_400',
  'armor_soberano_400',
];

export const ITEM_CATALOG: Record<ItemId, ItemDef> = {
  miner_pickaxe: {
    id: 'miner_pickaxe',
    name: 'Pico de Minero',
    shortName: 'Pico',
    category: 'herramienta',
    description: 'Necesario para extraer Hierro, Metal Refinado y Mitrilo de las vetas.',
    accentColor: '#38bdf8',
    buyPrice: 40,
    sellPrice: 15,
    weaponDamage: 18,
    weaponRange: 3.1,
    attackCooldown: 0.42,
    weaponVisual: 'pickaxe',
  },
  copper_ore: {
    id: 'copper_ore',
    name: 'Mineral de Cobre',
    shortName: 'Cobre',
    category: 'mineral',
    description: 'Solo minería o comercio P2P (no vendido por NPC). Usado en mejoras +1..+3.',
    accentColor: '#ea580c',
    sellPrice: 12,
  },
  iron_ore: {
    id: 'iron_ore',
    name: 'Hierro Común',
    shortName: 'Hierro',
    category: 'mineral',
    description: 'Solo minería o comercio P2P (no vendido por NPC). Usado para forja y mejoras +1..+3.',
    accentColor: '#94a3b8',
    sellPrice: 16,
  },
  pure_iron: {
    id: 'pure_iron',
    name: 'Hierro Puro',
    shortName: 'H. Puro',
    category: 'mineral',
    description: 'Exclusivo de Vetas de Hierro Oeste (Nv.100–199) o P2P. Clave para mejoras +4..+6.',
    accentColor: '#e2e8f0',
    sellPrice: 32,
  },
  minor_gem: {
    id: 'minor_gem',
    name: 'Gema Menor',
    shortName: 'Gema',
    category: 'mineral',
    description: 'Botín raro de Vetas de Hierro Oeste (Nv.100–199) o P2P. Para mejoras +4..+6.',
    accentColor: '#34d399',
    sellPrice: 48,
  },
  dark_steel: {
    id: 'dark_steel',
    name: 'Acero Oscuro',
    shortName: 'A. Oscuro',
    category: 'mineral',
    description: 'Exclusivo de Ruinas Antiguas (Party Nv.200–299) o P2P. Para mejoras +7..+10.',
    accentColor: '#a855f7',
    sellPrice: 75,
  },
  upgrade_scroll: {
    id: 'upgrade_scroll',
    name: 'Elixir Weapon',
    shortName: 'Elixir W.',
    category: 'pergamino',
    description:
      'Se obtiene picando Hierro/Metal o de Jefes. Mejora Armas y Armaduras (+0→+5 con +35% éxito y hasta +10).',
    accentColor: '#38bdf8',
    sellPrice: 120,
  },
  refined_metal: {
    id: 'refined_metal',
    name: 'Metal Refinado',
    shortName: 'Metal',
    category: 'mineral',
    description: 'Aleación solo farmable en vetas/jefes o comercio P2P. Clave para forja de armaduras.',
    accentColor: '#cbd5e1',
    sellPrice: 28,
  },
  mithril_ore: {
    id: 'mithril_ore',
    name: 'Mineral de Mitrilo',
    shortName: 'Mitrilo',
    category: 'mineral',
    description: 'Raro de Abismo de Guerra (Zona PvP Nv.300–400). Requerido para mejoras +7 a +10.',
    accentColor: '#38bdf8',
    sellPrice: 95,
  },
  beast_fang: {
    id: 'beast_fang',
    name: 'Colmillo de Bestia',
    shortName: 'Colmillo',
    category: 'recurso',
    description: 'Botín exclusivo de caza de monstruos y bestias (no NPC). Requerido para mejoras +4 a +6.',
    accentColor: '#fbbf24',
    sellPrice: 22,
  },
  dark_essence: {
    id: 'dark_essence',
    name: 'Esencia Oscura',
    shortName: 'Esencia',
    category: 'mineral',
    description: 'Cae de monstruos Nv.100–400 y Jefes Mundiales. Indispensable para forja +7 a +10.',
    accentColor: '#a855f7',
    sellPrice: 65,
  },
  war_crest: {
    id: 'war_crest',
    name: 'Emblema de Guerra',
    shortName: 'Emblema',
    category: 'clave',
    description: 'Reliquia de Jefes Mundiales para subir equipo a +10 y fortalecer clanes.',
    accentColor: '#f43f5e',
    sellPrice: 140,
  },
  boss_chest: {
    id: 'boss_chest',
    name: 'Cofre de Guerra (Jefe)',
    shortName: 'Cofre Jefe',
    category: 'consumible',
    description: 'Ábrelo desde el Inventario para recibir oro masivo, Mitrilo, Esencia Oscura y Emblemas.',
    accentColor: '#fbbf24',
    sellPrice: 180,
  },
  scrap: {
    id: 'scrap',
    name: 'Chatarra Metálica',
    shortName: 'Chatarra',
    category: 'recurso',
    description: 'Piezas metálicas para crafteo o venta.',
    accentColor: '#9ca3af',
    sellPrice: 8,
  },
  wood: {
    id: 'wood',
    name: 'Madera Seca',
    shortName: 'Madera',
    category: 'recurso',
    description: 'Leña para fogatas y armas.',
    accentColor: '#b45309',
    sellPrice: 6,
  },
  cloth: {
    id: 'cloth',
    name: 'Lana y Fibra',
    shortName: 'Lana',
    category: 'recurso',
    description: 'Fibra textil útil para vendajes y equipo ligero.',
    accentColor: '#d6d3d1',
    sellPrice: 8,
  },
  berries: {
    id: 'berries',
    name: 'Bayas del Yermo',
    shortName: 'Bayas',
    category: 'consumible',
    description: 'Frutos comestibles (+18 hambre, +6 sed, +8 HP).',
    accentColor: '#e11d48',
    healHp: 8,
    restoreHunger: 18,
    restoreThirst: 6,
    sellPrice: 5,
  },
  dirty_water: {
    id: 'dirty_water',
    name: 'Agua Turbia',
    shortName: 'A. Turbia',
    category: 'consumible',
    description: 'Purifícala en fogata para obtener Agua Pura.',
    accentColor: '#65a30d',
    healHp: -3,
    restoreThirst: 24,
  },
  clean_water: {
    id: 'clean_water',
    name: 'Agua Purificada',
    shortName: 'Agua Pura',
    category: 'consumible',
    description: 'Hidrata al instante (+48 sed, +12 HP).',
    accentColor: '#38bdf8',
    healHp: 12,
    restoreThirst: 48,
    buyPrice: 15,
    sellPrice: 6,
  },
  raw_meat: {
    id: 'raw_meat',
    name: 'Carne de Bestia',
    shortName: 'C. Cruda',
    category: 'consumible',
    description: 'Ásala en fogata o véndela por oro.',
    accentColor: '#b91c1c',
    healHp: -4,
    restoreHunger: 18,
    sellPrice: 12,
  },
  cooked_meat: {
    id: 'cooked_meat',
    name: 'Carne Asada',
    shortName: 'C. Asada',
    category: 'consumible',
    description: 'Ración caliente (+50 hambre, +30 HP, +16 calor).',
    accentColor: '#ea580c',
    healHp: 30,
    restoreHunger: 50,
    restoreWarmth: 16,
    buyPrice: 24,
    sellPrice: 12,
  },
  bandage: {
    id: 'bandage',
    name: 'Vendaje de Campaña',
    shortName: 'Vendaje',
    category: 'consumible',
    description: 'Cura rápida (+45 HP).',
    accentColor: '#f5f5f4',
    healHp: 45,
    buyPrice: 18,
    sellPrice: 8,
  },
  hp_potion_s: {
    id: 'hp_potion_s',
    name: 'Poción Carmesí (P)',
    shortName: 'Poción P',
    category: 'consumible',
    description: 'Elixir alquímico: restaura +80 HP al instante.',
    accentColor: '#ef4444',
    healHp: 80,
    buyPrice: 25,
    sellPrice: 10,
  },
  hp_potion_l: {
    id: 'hp_potion_l',
    name: 'Elixir Mayor de Vida',
    shortName: 'Elixir G',
    category: 'consumible',
    description: 'Cura poderosa (+220 HP y +25 calor).',
    accentColor: '#f43f5e',
    healHp: 220,
    restoreWarmth: 25,
    buyPrice: 60,
    sellPrice: 22,
    reqLevel: 5,
  },
  energy_elixir: {
    id: 'energy_elixir',
    name: 'Tónico de Chi Azul',
    shortName: 'Tónico Chi',
    category: 'consumible',
    description: 'Restaura +100 Estamina y +25 sed.',
    accentColor: '#06b6d4',
    restoreStamina: 100,
    restoreThirst: 25,
    buyPrice: 26,
    sellPrice: 10,
  },
  scroll_town: {
    id: 'scroll_town',
    name: 'Pergamino: Ciudad WarCity',
    shortName: 'P. Ciudad',
    category: 'pergamino',
    description: 'Teletransporta al instante a la plaza de WarCity.',
    accentColor: '#10b981',
    teleportMap: 'yermo',
    buyPrice: 20,
    sellPrice: 8,
  },
  scroll_crimson: {
    id: 'scroll_crimson',
    name: 'Pergamino: Ruinas Antiguas',
    shortName: 'P. Ruinas',
    category: 'pergamino',
    description: 'Teletransporta a Ruinas Antiguas (Zona Party Nv. 200–299).',
    accentColor: '#ef4444',
    teleportMap: 'ruinas_rojas',
    buyPrice: 45,
    sellPrice: 18,
    reqLevel: 5,
  },
  scroll_frost: {
    id: 'scroll_frost',
    name: 'Pergamino: Abismo de Guerra',
    shortName: 'P. Abismo',
    category: 'pergamino',
    description: 'Teletransporta al Abismo de Guerra (Zona PvP Nv. 300–400).',
    accentColor: '#38bdf8',
    teleportMap: 'abismo_helado',
    buyPrice: 90,
    sellPrice: 35,
    reqLevel: 15,
  },
  scroll_blessing: {
    id: 'scroll_blessing',
    name: 'Pergamino de Guerra Antigua',
    shortName: 'P. Guerra',
    category: 'pergamino',
    description: 'Bendición 60s: +35% Daño y +50% XP en combate.',
    accentColor: '#fbbf24',
    blessingSeconds: 60,
    buyPrice: 55,
    sellPrice: 20,
  },
  wasteland_sword: {
    id: 'wasteland_sword',
    name: 'Espada del Iniciado (Nv.1)',
    shortName: 'Espada Nv1',
    category: 'arma',
    description: 'Estilo Espada Clásica: hoja equilibrada de acero forjado (28 daño).',
    accentColor: '#cbd5e1',
    weaponDamage: 28,
    weaponRange: 3.1,
    attackCooldown: 0.36,
    reqLevel: 1,
    buyPrice: 45,
    sellPrice: 15,
    weaponVisual: 'sword',
  },
  halberd_spear: {
    id: 'halberd_spear',
    name: 'Alabarda de Hierro (Nv.10)',
    shortName: 'Alab. Nv10',
    category: 'arma',
    description: 'Estilo Lanza Larga: gran alcance de ataque (42 daño, 3.8m alcance).',
    accentColor: '#f59e0b',
    weaponDamage: 42,
    weaponRange: 3.8,
    attackCooldown: 0.4,
    reqLevel: 10,
    buyPrice: 130,
    sellPrice: 45,
    weaponVisual: 'spear',
  },
  battle_axe: {
    id: 'battle_axe',
    name: 'Hacha Doble Bárbara (Nv.15)',
    shortName: 'Hacha Nv15',
    category: 'arma',
    description: 'Estilo Hacha Doble: filo pesado de impacto brutal (52 daño).',
    accentColor: '#ea580c',
    weaponDamage: 52,
    weaponRange: 3.3,
    attackCooldown: 0.41,
    reqLevel: 15,
    buyPrice: 185,
    sellPrice: 65,
    weaponVisual: 'axe',
  },
  silk_sabre: {
    id: 'silk_sabre',
    name: 'Sable Curvo Oriental (Nv.20)',
    shortName: 'Sable Nv20',
    category: 'arma',
    description: 'Estilo Sable Ágil: cortes rápidos estilo Metin2 (62 daño).',
    accentColor: '#38bdf8',
    weaponDamage: 62,
    weaponRange: 3.3,
    attackCooldown: 0.3,
    reqLevel: 20,
    buyPrice: 240,
    sellPrice: 90,
    weaponVisual: 'katana',
  },
  iron_greatsword: {
    id: 'iron_greatsword',
    name: 'Mandoble de Guerra (Nv.30)',
    shortName: 'Mand. Nv30',
    category: 'arma',
    description: 'Estilo Espadón Pesado: hoja ancha de dos manos (80 daño).',
    accentColor: '#94a3b8',
    weaponDamage: 80,
    weaponRange: 3.6,
    attackCooldown: 0.37,
    reqLevel: 30,
    buyPrice: 360,
    sellPrice: 140,
    weaponVisual: 'greatsword',
  },
  crimson_katana: {
    id: 'crimson_katana',
    name: 'Katana Carmesí (Nv.40)',
    shortName: 'Kata. Nv40',
    category: 'arma',
    description: 'Estilo Katana Ninja: corte fulminante de sangre (104 daño).',
    accentColor: '#ef4444',
    weaponDamage: 104,
    weaponRange: 3.4,
    attackCooldown: 0.28,
    reqLevel: 40,
    buyPrice: 520,
    sellPrice: 200,
    weaponVisual: 'katana',
  },
  dragon_blade: {
    id: 'dragon_blade',
    name: 'Hoja Dragón Carmesí (Nv.50)',
    shortName: 'Drag. Nv50',
    category: 'arma',
    description: 'Estilo Hoja Dracónica: reliquia ígnea de guerra (134 daño).',
    accentColor: '#fb7185',
    weaponDamage: 134,
    weaponRange: 3.7,
    attackCooldown: 0.31,
    reqLevel: 50,
    buyPrice: 740,
    sellPrice: 280,
    weaponVisual: 'dragon',
  },
  war_hammer: {
    id: 'war_hammer',
    name: 'Martillo Titánico (Nv.75)',
    shortName: 'Mart. Nv75',
    category: 'arma',
    description: 'Estilo Mazo de Guerra: rompe armaduras de un golpe (168 daño).',
    accentColor: '#f59e0b',
    weaponDamage: 168,
    weaponRange: 3.5,
    attackCooldown: 0.38,
    reqLevel: 75,
    buyPrice: 980,
    sellPrice: 370,
    weaponVisual: 'hammer',
  },
  archangel_sword: {
    id: 'archangel_sword',
    name: 'Espada Arcángel (Nv.100)',
    shortName: 'Arc. Nv100',
    category: 'arma',
    description: 'Estilo Espada Rúnica: filo sagrado luminoso (205 daño).',
    accentColor: '#60a5fa',
    weaponDamage: 205,
    weaponRange: 3.8,
    attackCooldown: 0.3,
    reqLevel: 100,
    buyPrice: 1250,
    sellPrice: 480,
    weaponVisual: 'archangel',
  },
  phoenix_glaive: {
    id: 'phoenix_glaive',
    name: 'Guadaña Fénix Solar (Nv.150)',
    shortName: 'Guad. Nv150',
    category: 'arma',
    description: 'Estilo Guadaña Segadora: amplio arco solar ardiente (275 daño).',
    accentColor: '#f97316',
    weaponDamage: 275,
    weaponRange: 4.1,
    attackCooldown: 0.32,
    reqLevel: 150,
    buyPrice: 1850,
    sellPrice: 700,
    weaponVisual: 'scythe',
  },
  titan_halberd: {
    id: 'titan_halberd',
    name: 'Tridente del Abismo (Nv.200)',
    shortName: 'Trid. Nv200',
    category: 'arma',
    description: 'Estilo Tridente Titán: triple punta de hierro oscuro (360 daño).',
    accentColor: '#a855f7',
    weaponDamage: 360,
    weaponRange: 4.1,
    attackCooldown: 0.31,
    reqLevel: 200,
    buyPrice: 2600,
    sellPrice: 950,
    weaponVisual: 'trident',
  },
  celestial_blade: {
    id: 'celestial_blade',
    name: 'Cetro Celestial (Nv.300)',
    shortName: 'Cetro Nv300',
    category: 'arma',
    description: 'Estilo Cetro Rúnico: bastón cristalino de energía pura (475 daño).',
    accentColor: '#38bdf8',
    weaponDamage: 475,
    weaponRange: 4.2,
    attackCooldown: 0.28,
    reqLevel: 300,
    buyPrice: 3800,
    sellPrice: 1400,
    weaponVisual: 'staff',
  },
  legendary_imperial_blade: {
    id: 'legendary_imperial_blade',
    name: 'Espada Legendaria Imperial (Nv.400)',
    shortName: 'Leg. Nv400',
    category: 'arma',
    description: 'Arma Legendaria del Pack Leyenda (+0 inicial): hoja rúnica suprema nivel 400 (620 daño).',
    accentColor: '#fbbf24',
    weaponDamage: 620,
    weaponRange: 4.3,
    attackCooldown: 0.26,
    reqLevel: 400,
    buyPrice: 6000,
    sellPrice: 2200,
    weaponVisual: 'dragon',
  },
  sovereign_excalibur: {
    id: 'sovereign_excalibur',
    name: 'Hoja Soberana Admin (Nv.400)',
    shortName: 'Sob. Nv400',
    category: 'arma',
    description: 'Estilo Excalibur Imperial: espada suprema dorada nivel 400 (690 daño).',
    accentColor: '#fbbf24',
    weaponDamage: 690,
    weaponRange: 4.5,
    attackCooldown: 0.25,
    reqLevel: 400,
    buyPrice: 6500,
    sellPrice: 2500,
    weaponVisual: 'dragon',
  },
  mago_staff_1: {
    id: 'mago_staff_1',
    name: 'Vara Arcana de Aprendiz (Mago Nv.1)',
    shortName: 'Vara Nv1',
    category: 'arma',
    heroClass: 'mago',
    description: 'Vara mágica inicial de Mago con proyectil a 5.6m (26 daño).',
    accentColor: '#38bdf8',
    weaponDamage: 26,
    weaponRange: 5.6,
    attackCooldown: 0.36,
    reqLevel: 1,
    buyPrice: 45,
    sellPrice: 15,
    weaponVisual: 'staff',
  },
  summoner_totem_1: {
    id: 'summoner_totem_1',
    name: 'Báculo Espiritual (Summoner Nv.1)',
    shortName: 'Tótem Nv1',
    category: 'arma',
    heroClass: 'summoner',
    description: 'Canalizador espiritual de Summoner con alcance de 5.2m (27 daño).',
    accentColor: '#14b8a6',
    weaponDamage: 27,
    weaponRange: 5.2,
    attackCooldown: 0.35,
    reqLevel: 1,
    buyPrice: 45,
    sellPrice: 15,
    weaponVisual: 'staff',
  },
  ninja_dagger_1: {
    id: 'ninja_dagger_1',
    name: 'Daga Kunai (Ninja Nv.1)',
    shortName: 'Kunai Nv1',
    category: 'arma',
    heroClass: 'ninja',
    description: 'Daga ágil inicial de Ninja con cortes relámpago (27 daño).',
    accentColor: '#10b981',
    weaponDamage: 27,
    weaponRange: 3.4,
    attackCooldown: 0.27,
    reqLevel: 1,
    buyPrice: 45,
    sellPrice: 15,
    weaponVisual: 'dagger',
  },
  arquero_bow_1: {
    id: 'arquero_bow_1',
    name: 'Arco de Cazador (Arquero Nv.1)',
    shortName: 'Arco Nv1',
    category: 'arma',
    heroClass: 'arquero',
    description: 'Arco inicial de Arquero con flechas veloces a 6.0m (26 daño).',
    accentColor: '#a855f7',
    weaponDamage: 26,
    weaponRange: 6.0,
    attackCooldown: 0.31,
    reqLevel: 1,
    buyPrice: 45,
    sellPrice: 15,
    weaponVisual: 'bow',
  },
  ladron_dagger_1: {
    id: 'ladron_dagger_1',
    name: 'Daga Furtiva (Ladrón Nv.1)',
    shortName: 'Daga Nv1',
    category: 'arma',
    heroClass: 'ladron',
    description: 'Daga curva de Ladrón para estocadas rápidas cuerpo a cuerpo (27 daño).',
    accentColor: '#84cc16',
    weaponDamage: 27,
    weaponRange: 3.6,
    attackCooldown: 0.28,
    reqLevel: 1,
    buyPrice: 45,
    sellPrice: 15,
    weaponVisual: 'dagger',
  },
  guerrero_greataxe_60: {
    id: 'guerrero_greataxe_60',
    name: 'Hacha Berserker (Guerrero Nv.60)',
    shortName: 'Bersek. Nv60',
    category: 'arma',
    heroClass: 'guerrero',
    description: 'Especialidad Guerrero (+12% maestría): hacha doble de sangre colosal (154 daño).',
    accentColor: '#f59e0b',
    weaponDamage: 154,
    weaponRange: 3.8,
    attackCooldown: 0.35,
    reqLevel: 60,
    buyPrice: 860,
    sellPrice: 320,
    weaponVisual: 'axe',
  },
  mago_staff_60: {
    id: 'mago_staff_60',
    name: 'Báculo Astral (Mago Nv.60)',
    shortName: 'Astral Nv60',
    category: 'arma',
    heroClass: 'mago',
    description: 'Especialidad Mago (+12% maestría): descarga elemental de largo alcance (150 daño, 6.8m).',
    accentColor: '#38bdf8',
    weaponDamage: 150,
    weaponRange: 6.8,
    attackCooldown: 0.31,
    reqLevel: 60,
    buyPrice: 860,
    sellPrice: 320,
    weaponVisual: 'staff',
  },
  summoner_grimoire_60: {
    id: 'summoner_grimoire_60',
    name: 'Cetro del Pacto (Summoner Nv.60)',
    shortName: 'Pacto Nv60',
    category: 'arma',
    heroClass: 'summoner',
    description: 'Especialidad Summoner (+12% maestría): lanza de espíritu rúnico (148 daño, 6.0m).',
    accentColor: '#14b8a6',
    weaponDamage: 148,
    weaponRange: 6.0,
    attackCooldown: 0.31,
    reqLevel: 60,
    buyPrice: 860,
    sellPrice: 320,
    weaponVisual: 'spear',
  },
  ninja_shuriken_60: {
    id: 'ninja_shuriken_60',
    name: 'Shuriken Estrella (Ninja Nv.60)',
    shortName: 'Shuri. Nv60',
    category: 'arma',
    heroClass: 'ninja',
    description: 'Especialidad Ninja (+12% maestría): estrellas arrojadizas ultrarrápidas a 6.4m (148 daño).',
    accentColor: '#10b981',
    weaponDamage: 148,
    weaponRange: 6.4,
    attackCooldown: 0.24,
    reqLevel: 60,
    buyPrice: 860,
    sellPrice: 320,
    weaponVisual: 'shuriken',
  },
  arquero_bow_60: {
    id: 'arquero_bow_60',
    name: 'Arco Largo Rúnico (Arquero Nv.60)',
    shortName: 'Arco Nv60',
    category: 'arma',
    heroClass: 'arquero',
    description: 'Especialidad Arquero (+12% maestría): flechas perforantes a 7.5m (152 daño).',
    accentColor: '#a855f7',
    weaponDamage: 152,
    weaponRange: 7.5,
    attackCooldown: 0.27,
    reqLevel: 60,
    buyPrice: 860,
    sellPrice: 320,
    weaponVisual: 'bow',
  },
  ladron_claw_60: {
    id: 'ladron_claw_60',
    name: 'Garras de Acechador (Ladrón Nv.60)',
    shortName: 'Garras Nv60',
    category: 'arma',
    heroClass: 'ladron',
    description: 'Especialidad Ladrón (+12% maestría): cuchillas gemelas de asalto veloz (150 daño).',
    accentColor: '#a3e635',
    weaponDamage: 150,
    weaponRange: 3.9,
    attackCooldown: 0.25,
    reqLevel: 60,
    buyPrice: 860,
    sellPrice: 320,
    weaponVisual: 'claw',
  },
  guerrero_claymore_180: {
    id: 'guerrero_claymore_180',
    name: 'Espadón Rey León (Guerrero Nv.180)',
    shortName: 'León Nv180',
    category: 'arma',
    heroClass: 'guerrero',
    description: 'Arma élite de Guerrero: mandoble imperial destructor de armaduras (340 daño).',
    accentColor: '#fbbf24',
    weaponDamage: 340,
    weaponRange: 4.1,
    attackCooldown: 0.31,
    reqLevel: 180,
    buyPrice: 2250,
    sellPrice: 840,
    weaponVisual: 'greatsword',
  },
  mago_staff_180: {
    id: 'mago_staff_180',
    name: 'Cetro Serafín Arcano (Mago Nv.180)',
    shortName: 'Arcano 180',
    category: 'arma',
    heroClass: 'mago',
    description: 'Arma élite de Mago: canaliza rayos estelares a 7.8m (342 daño).',
    accentColor: '#60a5fa',
    weaponDamage: 342,
    weaponRange: 7.8,
    attackCooldown: 0.28,
    reqLevel: 180,
    buyPrice: 2250,
    sellPrice: 840,
    weaponVisual: 'staff',
  },
  summoner_totem_180: {
    id: 'summoner_totem_180',
    name: 'Tridente Espiritual (Summoner Nv.180)',
    shortName: 'Espír. 180',
    category: 'arma',
    heroClass: 'summoner',
    description: 'Arma élite de Summoner: invocación ancestral de triple filo (338 daño).',
    accentColor: '#2dd4bf',
    weaponDamage: 338,
    weaponRange: 6.4,
    attackCooldown: 0.28,
    reqLevel: 180,
    buyPrice: 2250,
    sellPrice: 840,
    weaponVisual: 'trident',
  },
  ninja_shuriken_180: {
    id: 'ninja_shuriken_180',
    name: 'Shuriken Eclipse (Ninja Nv.180)',
    shortName: 'Eclipse 180',
    category: 'arma',
    heroClass: 'ninja',
    description: 'Arma élite de Ninja: shurikens de sombra de tiro veloz a 7.4m (335 daño).',
    accentColor: '#34d399',
    weaponDamage: 335,
    weaponRange: 7.4,
    attackCooldown: 0.22,
    reqLevel: 180,
    buyPrice: 2250,
    sellPrice: 840,
    weaponVisual: 'shuriken',
  },
  arquero_bow_180: {
    id: 'arquero_bow_180',
    name: 'Arco Fénix Nocturno (Arquero Nv.180)',
    shortName: 'A. Noct 180',
    category: 'arma',
    heroClass: 'arquero',
    description: 'Arma élite de Arquero: descarga perforante a 8.8m de alcance (345 daño).',
    accentColor: '#c084fc',
    weaponDamage: 345,
    weaponRange: 8.8,
    attackCooldown: 0.24,
    reqLevel: 180,
    buyPrice: 2250,
    sellPrice: 840,
    weaponVisual: 'bow',
  },
  ladron_claw_180: {
    id: 'ladron_claw_180',
    name: 'Garras Sombrías (Ladrón Nv.180)',
    shortName: 'Garras 180',
    category: 'arma',
    heroClass: 'ladron',
    description: 'Arma élite de Ladrón: garras letales de triple hoja y robo crítico (340 daño).',
    accentColor: '#bef264',
    weaponDamage: 340,
    weaponRange: 4.3,
    attackCooldown: 0.23,
    reqLevel: 180,
    buyPrice: 2250,
    sellPrice: 840,
    weaponVisual: 'claw',
  },
  radio_part: {
    id: 'radio_part',
    name: 'Núcleo de Baliza',
    shortName: 'Núcleo',
    category: 'clave',
    description: 'Cristal transmisor para reactivar la Torre Norte.',
    accentColor: '#22d3ee',
  },
};

export const ARMOR_CATALOG: Record<ArmorId, ArmorDef> = {
  armor_nomad: {
    id: 'armor_nomad',
    name: 'Túnica de Aprendiz (Nv.1)',
    shortName: 'Nv.1 Inicial',
    description: 'Vestimenta marcial ligera sin alas (+4 Def).',
    defense: 4,
    bonusHp: 0,
    price: 0,
    reqLevel: 1,
    source: 'starter',
    hasWings: false,
    primaryColor: 0x3f3630,
    trimColor: 0xb45309,
    capeColor: 0x7f1d1d,
    accentHex: '#a8a29e',
  },
  armor_cuero: {
    id: 'armor_cuero',
    name: 'Armadura de Cuero (Nv.1)',
    shortName: 'Nv.1 Cuero',
    description: 'Cae de monstruos al suelo. Protege bien al iniciar (+9 Def, +45 HP).',
    defense: 9,
    bonusHp: 45,
    price: 75,
    reqLevel: 1,
    source: 'drop',
    hasWings: false,
    primaryColor: 0x5c3a24,
    trimColor: 0xd97706,
    capeColor: 0x451a03,
    accentHex: '#d97706',
  },
  armor_lana: {
    id: 'armor_lana',
    name: 'Cota de Lana Reforzada (Nv.10)',
    shortName: 'Nv.10 Lana',
    description: 'Cae de monstruos o en tienda (+16 Def, +110 HP).',
    defense: 16,
    bonusHp: 110,
    price: 160,
    reqLevel: 10,
    source: 'drop',
    hasWings: false,
    primaryColor: 0x6b675e,
    trimColor: 0x38bdf8,
    capeColor: 0x1e3a5f,
    accentHex: '#e7e5e4',
  },
  armor_hierro_20: {
    id: 'armor_hierro_20',
    name: 'Placas de Hierro (Nv.20)',
    shortName: 'Nv.20 Hierro',
    description: 'Se forja en el Herrero con Hierro y Metal (+26 Def, +200 HP).',
    defense: 26,
    bonusHp: 200,
    price: 300,
    reqLevel: 20,
    source: 'forge',
    forgeIron: 3,
    forgeMetal: 1,
    hasWings: false,
    primaryColor: 0x64748b,
    trimColor: 0xe2e8f0,
    capeColor: 0x334155,
    accentHex: '#94a3b8',
  },
  armor_acero_30: {
    id: 'armor_acero_30',
    name: 'Coraza Acero Negro (Nv.30)',
    shortName: 'Nv.30 Acero',
    description: 'Forja de Herrero con Hierro + Metal (+38 Def, +320 HP).',
    defense: 38,
    bonusHp: 320,
    price: 460,
    reqLevel: 30,
    source: 'forge',
    forgeIron: 4,
    forgeMetal: 3,
    hasWings: false,
    primaryColor: 0x2b303a,
    trimColor: 0xf59e0b,
    capeColor: 0x7f1d1d,
    accentHex: '#f59e0b',
  },
  armor_oro_40: {
    id: 'armor_oro_40',
    name: 'Armadura Dorada Imperial (Nv.40)',
    shortName: 'Nv.40 Oro',
    description: 'Forja dorada de alto rango (+52 Def, +460 HP).',
    defense: 52,
    bonusHp: 460,
    price: 680,
    reqLevel: 40,
    source: 'forge',
    forgeIron: 5,
    forgeMetal: 4,
    hasWings: false,
    primaryColor: 0x78551a,
    trimColor: 0xfde047,
    capeColor: 0x991b1b,
    accentHex: '#facc15',
  },
  armor_dragon_50: {
    id: 'armor_dragon_50',
    name: 'Escama Dragón Rojo (Nv.50)',
    shortName: 'Nv.50 Dragón',
    description: 'Forja legendaria de Metin2/WarCity (+72 Def, +650 HP).',
    defense: 72,
    bonusHp: 650,
    price: 960,
    reqLevel: 50,
    source: 'forge',
    forgeIron: 7,
    forgeMetal: 6,
    hasWings: false,
    primaryColor: 0x45121b,
    trimColor: 0xfbbf24,
    capeColor: 0xb91c1c,
    accentHex: '#ef4444',
  },
  armor_guerrero_60: {
    id: 'armor_guerrero_60',
    name: 'Placas Berserker (Guerrero Nv.60)',
    shortName: 'Nv.60 Guerrero',
    description: 'Set de Guerrero (+12% DEF si eres Guerrero): acero carmesí (+94 DEF, +860 HP).',
    defense: 94,
    bonusHp: 860,
    price: 1200,
    reqLevel: 60,
    heroClass: 'guerrero',
    source: 'forge',
    forgeIron: 8,
    forgeMetal: 6,
    hasWings: false,
    primaryColor: 0x451a14,
    trimColor: 0xf59e0b,
    capeColor: 0x991b1b,
    accentHex: '#f59e0b',
  },
  armor_mago_60: {
    id: 'armor_mago_60',
    name: 'Toga Astral (Mago Nv.60)',
    shortName: 'Nv.60 Mago',
    description: 'Set de Mago (+12% DEF si eres Mago): túnica elemental azul (+86 DEF, +900 HP).',
    defense: 86,
    bonusHp: 900,
    price: 1200,
    reqLevel: 60,
    heroClass: 'mago',
    source: 'forge',
    forgeIron: 8,
    forgeMetal: 6,
    hasWings: false,
    primaryColor: 0x1e3a5f,
    trimColor: 0x38bdf8,
    capeColor: 0x1d4ed8,
    accentHex: '#38bdf8',
  },
  armor_summoner_60: {
    id: 'armor_summoner_60',
    name: 'Manto Espiritual (Summoner Nv.60)',
    shortName: 'Nv.60 Summon.',
    description: 'Set de Summoner (+12% DEF si eres Summoner): tejido rúnico jade (+88 DEF, +880 HP).',
    defense: 88,
    bonusHp: 880,
    price: 1200,
    reqLevel: 60,
    heroClass: 'summoner',
    source: 'forge',
    forgeIron: 8,
    forgeMetal: 6,
    hasWings: false,
    primaryColor: 0x134e4a,
    trimColor: 0x5eead4,
    capeColor: 0x0f766e,
    accentHex: '#14b8a6',
  },
  armor_ninja_60: {
    id: 'armor_ninja_60',
    name: 'Traje Escarlata (Ninja Nv.60)',
    shortName: 'Nv.60 Ninja',
    description: 'Set de Ninja (+12% DEF si eres Ninja): armadura ligera ágil (+84 DEF, +830 HP).',
    defense: 84,
    bonusHp: 830,
    price: 1200,
    reqLevel: 60,
    heroClass: 'ninja',
    source: 'forge',
    forgeIron: 8,
    forgeMetal: 6,
    hasWings: false,
    primaryColor: 0x132b24,
    trimColor: 0x34d399,
    capeColor: 0x064e3b,
    accentHex: '#10b981',
  },
  armor_arquero_60: {
    id: 'armor_arquero_60',
    name: 'Cota de Tirador (Arquero Nv.60)',
    shortName: 'Nv.60 Arquero',
    description: 'Set de Arquero (+12% DEF si eres Arquero): malla ligera con carcaj (+88 DEF, +900 HP).',
    defense: 88,
    bonusHp: 900,
    price: 1200,
    reqLevel: 60,
    heroClass: 'arquero',
    source: 'forge',
    forgeIron: 8,
    forgeMetal: 6,
    hasWings: false,
    primaryColor: 0x261538,
    trimColor: 0xc084fc,
    capeColor: 0x581c87,
    accentHex: '#a855f7',
  },
  armor_ladron_60: {
    id: 'armor_ladron_60',
    name: 'Cota del Acechador (Ladrón Nv.60)',
    shortName: 'Nv.60 Ladrón',
    description: 'Set de Ladrón (+12% DEF si eres Ladrón): cuero reforzado (+86 DEF, +850 HP).',
    defense: 86,
    bonusHp: 850,
    price: 1200,
    reqLevel: 60,
    heroClass: 'ladron',
    source: 'forge',
    forgeIron: 8,
    forgeMetal: 6,
    hasWings: false,
    primaryColor: 0x25381b,
    trimColor: 0xa3e635,
    capeColor: 0x365314,
    accentHex: '#84cc16',
  },
  armor_fenix_100: {
    id: 'armor_fenix_100',
    name: 'Coraza Fénix de Sangre (Nv.100)',
    shortName: 'Nv.100 Fénix',
    description: 'Equipo élite disponible en Baúl y Forja (+115 Def, +1100 HP).',
    defense: 115,
    bonusHp: 1100,
    price: 1650,
    reqLevel: 100,
    source: 'forge',
    forgeIron: 10,
    forgeMetal: 8,
    hasWings: false,
    primaryColor: 0x7c1d18,
    trimColor: 0xf97316,
    capeColor: 0x450a0a,
    accentHex: '#f97316',
  },
  armor_arcangel_150: {
    id: 'armor_arcangel_150',
    name: 'Armadura Celestial Alada (Nv.150)',
    shortName: 'Nv.150 Alas',
    description: 'Primer set con Alas de Energía (+165 Def, +1650 HP).',
    defense: 165,
    bonusHp: 1650,
    price: 2500,
    reqLevel: 150,
    source: 'vault',
    hasWings: true,
    primaryColor: 0x3b4d6b,
    trimColor: 0x38bdf8,
    capeColor: 0x1e3a8a,
    accentHex: '#38bdf8',
  },
  armor_guerrero_180: {
    id: 'armor_guerrero_180',
    name: 'Coraza Rey León Alada (Guerrero Nv.180)',
    shortName: 'Nv.180 Guerrero',
    description: 'Set mítico de Guerrero con alas ígneas (+220 DEF, +2250 HP).',
    defense: 220,
    bonusHp: 2250,
    price: 3000,
    reqLevel: 180,
    heroClass: 'guerrero',
    source: 'vault',
    hasWings: true,
    primaryColor: 0x4b1d14,
    trimColor: 0xfbbf24,
    capeColor: 0x991b1b,
    accentHex: '#f59e0b',
  },
  armor_mago_180: {
    id: 'armor_mago_180',
    name: 'Toga Serafín Alada (Mago Nv.180)',
    shortName: 'Nv.180 Mago',
    description: 'Set mítico de Mago con alas astrales (+205 DEF, +2350 HP).',
    defense: 205,
    bonusHp: 2350,
    price: 3000,
    reqLevel: 180,
    heroClass: 'mago',
    source: 'vault',
    hasWings: true,
    primaryColor: 0x1e3a5f,
    trimColor: 0x60a5fa,
    capeColor: 0x1d4ed8,
    accentHex: '#38bdf8',
  },
  armor_summoner_180: {
    id: 'armor_summoner_180',
    name: 'Manto Invocador Alado (Summoner Nv.180)',
    shortName: 'Nv.180 Summon.',
    description: 'Set mítico de Summoner con alas espirituales (+210 DEF, +2300 HP).',
    defense: 210,
    bonusHp: 2300,
    price: 3000,
    reqLevel: 180,
    heroClass: 'summoner',
    source: 'vault',
    hasWings: true,
    primaryColor: 0x0f3b38,
    trimColor: 0x5eead4,
    capeColor: 0x0f766e,
    accentHex: '#14b8a6',
  },
  armor_ninja_180: {
    id: 'armor_ninja_180',
    name: 'Atuendo Espectro Alado (Ninja Nv.180)',
    shortName: 'Nv.180 Ninja',
    description: 'Set mítico de Ninja con alas esmeralda (+202 DEF, +2200 HP).',
    defense: 202,
    bonusHp: 2200,
    price: 3000,
    reqLevel: 180,
    heroClass: 'ninja',
    source: 'vault',
    hasWings: true,
    primaryColor: 0x0f2922,
    trimColor: 0x34d399,
    capeColor: 0x064e3b,
    accentHex: '#10b981',
  },
  armor_arquero_180: {
    id: 'armor_arquero_180',
    name: 'Atuendo Fénix Alado (Arquero Nv.180)',
    shortName: 'Nv.180 Arquero',
    description: 'Set mítico de Arquero con alas espectrales (+208 DEF, +2350 HP).',
    defense: 208,
    bonusHp: 2350,
    price: 3000,
    reqLevel: 180,
    heroClass: 'arquero',
    source: 'vault',
    hasWings: true,
    primaryColor: 0x1e1133,
    trimColor: 0xc084fc,
    capeColor: 0x4c1d95,
    accentHex: '#a855f7',
  },
  armor_ladron_180: {
    id: 'armor_ladron_180',
    name: 'Atuendo Halcón Alado (Ladrón Nv.180)',
    shortName: 'Nv.180 Ladrón',
    description: 'Set mítico de Ladrón con alas doradas (+210 DEF, +2250 HP).',
    defense: 210,
    bonusHp: 2250,
    price: 3000,
    reqLevel: 180,
    heroClass: 'ladron',
    source: 'vault',
    hasWings: true,
    primaryColor: 0x1f3314,
    trimColor: 0xbef264,
    capeColor: 0x3f6212,
    accentHex: '#84cc16',
  },
  armor_titan_200: {
    id: 'armor_titan_200',
    name: 'Coraza Titán de Guerra (Nv.200)',
    shortName: 'Nv.200 Titán',
    description: 'Armadura alada violeta de asedio (+230 Def, +2400 HP).',
    defense: 230,
    bonusHp: 2400,
    price: 3400,
    reqLevel: 200,
    source: 'vault',
    hasWings: true,
    primaryColor: 0x2e1f47,
    trimColor: 0xc084fc,
    capeColor: 0x4c1d95,
    accentHex: '#a855f7',
  },
  armor_sombra_300: {
    id: 'armor_sombra_300',
    name: 'Señor Oscuro MU (Nv.300)',
    shortName: 'Nv.300 Sombra',
    description: 'Placas demoníacas con alas carmesí (+320 Def, +3600 HP).',
    defense: 320,
    bonusHp: 3600,
    price: 4800,
    reqLevel: 300,
    source: 'vault',
    hasWings: true,
    primaryColor: 0x18181b,
    trimColor: 0xf43f5e,
    capeColor: 0x881337,
    accentHex: '#f43f5e',
  },
  armor_imperial_400: {
    id: 'armor_imperial_400',
    name: 'Set Imperial Leyenda (Nv.400)',
    shortName: 'Nv.400 Imperial',
    description: 'Set del Pack Leyenda con Alas Doradas Supremos (+430 Def, +5200 HP).',
    defense: 430,
    bonusHp: 5200,
    price: 7200,
    reqLevel: 400,
    source: 'vault',
    hasWings: true,
    primaryColor: 0x3b2316,
    trimColor: 0xfbbf24,
    capeColor: 0x991b1b,
    accentHex: '#fbbf24',
  },
  armor_soberano_400: {
    id: 'armor_soberano_400',
    name: 'Armadura Soberana Admin (Nv.400)',
    shortName: 'Nv.400 Soberano',
    description: 'Set supremo Admin Nivel 400 con alas doradas y vuelo libre (+500 Def, +6500 HP).',
    defense: 500,
    bonusHp: 6500,
    price: 8000,
    reqLevel: 400,
    source: 'vault',
    hasWings: true,
    primaryColor: 0x261a14,
    trimColor: 0xfbbf24,
    capeColor: 0x991b1b,
    accentHex: '#fbbf24',
  },
};

export const MARTIAL_SKILLS: MartialSkillDef[] = [
  // Universales (Todas las razas)
  {
    id: 'whirlwind',
    name: 'Tajo Torbellino',
    bookName: 'Libro: Tajo Torbellino',
    keyHint: 'Q',
    heroClass: 'all',
    description: 'Giro marcial 360° con onda dorada contra todos los enemigos cercanos.',
    reqLevel: 1,
    bookPrice: 45,
    staminaCost: 18,
    cooldown: 4.0,
    baseMultiplier: 1.85,
    accentColor: '#f59e0b',
  },
  {
    id: 'dragon_thrust',
    name: 'Estocada del Dragón',
    bookName: 'Libro: Estocada del Dragón',
    keyHint: 'R',
    heroClass: 'all',
    description: 'Embestida frontal veloz con estela ígnea de daño crítico.',
    reqLevel: 2,
    bookPrice: 80,
    staminaCost: 22,
    cooldown: 5.5,
    baseMultiplier: 2.4,
    accentColor: '#ef4444',
  },
  {
    id: 'blade_aura',
    name: 'Aura de Espada',
    bookName: 'Libro: Aura de Espada',
    keyHint: 'T',
    heroClass: 'all',
    description: 'Envuelve tu arma en energía (+45% daño físico por 18s).',
    reqLevel: 2,
    bookPrice: 95,
    staminaCost: 20,
    cooldown: 18.0,
    baseMultiplier: 1.45,
    accentColor: '#38bdf8',
  },
  {
    id: 'seismic_slam',
    name: 'Onda Sísmica',
    bookName: 'Libro: Onda Sísmica',
    keyHint: 'V',
    heroClass: 'all',
    description: 'Golpea el suelo liberando anillo de choque de 6m.',
    reqLevel: 3,
    bookPrice: 130,
    staminaCost: 26,
    cooldown: 7.5,
    baseMultiplier: 2.2,
    accentColor: '#a855f7',
  },

  // === COMBO ORDENADO DE GUERRERO (1° Z -> 2° X -> 3° G -> 4° U) ===
  {
    id: 'berserk_fury',
    name: '1° Furia Berserker',
    bookName: 'Libro Guerrero [1°]: Furia Berserker',
    keyHint: 'Z',
    comboStep: 1,
    heroClass: 'guerrero',
    description: 'Combo Paso 1: +35% Daño/Vel por 16s y onda cercana (1.6x). Abre combo de Guerrero.',
    reqLevel: 2,
    bookPrice: 95,
    staminaCost: 18,
    cooldown: 10.0,
    baseMultiplier: 1.6,
    accentColor: '#f59e0b',
  },
  {
    id: 'warrior_bash',
    name: '2° Embate Brutal',
    bookName: 'Libro Guerrero [2°]: Embate Brutal',
    keyHint: 'X',
    comboStep: 2,
    heroClass: 'guerrero',
    description: 'Combo Paso 2: Carga frontal demoledora (2.3x daño). +15% daño tras Paso 1.',
    reqLevel: 4,
    bookPrice: 125,
    staminaCost: 20,
    cooldown: 5.0,
    baseMultiplier: 2.3,
    accentColor: '#fb923c',
  },
  {
    id: 'iron_cleave',
    name: '3° Hendedura Titánica',
    bookName: 'Libro Guerrero [3°]: Hendedura Titánica',
    keyHint: 'G',
    comboStep: 3,
    heroClass: 'guerrero',
    description: 'Combo Paso 3: Tajo frontal amplio con empuje (2.8x daño). +30% daño en secuencia.',
    reqLevel: 6,
    bookPrice: 165,
    staminaCost: 24,
    cooldown: 6.5,
    baseMultiplier: 2.8,
    accentColor: '#fb7185',
  },
  {
    id: 'warrior_execution',
    name: '4° Ejecución Imperial',
    bookName: 'Libro Guerrero [4°]: Ejecución Imperial',
    keyHint: 'U',
    comboStep: 4,
    heroClass: 'guerrero',
    description: 'Combo Remate 4: Salto colosal con impacto sísmico (3.45x daño). +55% en combo x4.',
    reqLevel: 10,
    bookPrice: 220,
    staminaCost: 30,
    cooldown: 8.5,
    baseMultiplier: 3.45,
    accentColor: '#fbbf24',
  },

  // === COMBO ORDENADO DE MAGO (1° Z -> 2° X -> 3° G -> 4° U) ===
  {
    id: 'arcane_bolt',
    name: '1° Descarga Arcana',
    bookName: 'Libro Mago [1°]: Descarga Arcana',
    keyHint: 'Z',
    comboStep: 1,
    heroClass: 'mago',
    description: 'Combo Paso 1: Rayo arcano rápido a 7.5m (2.15x daño). Abre combo de Mago.',
    reqLevel: 2,
    bookPrice: 95,
    staminaCost: 16,
    cooldown: 4.5,
    baseMultiplier: 2.15,
    accentColor: '#38bdf8',
  },
  {
    id: 'frost_nova',
    name: '2° Nova Glacial',
    bookName: 'Libro Mago [2°]: Nova Glacial',
    keyHint: 'X',
    comboStep: 2,
    heroClass: 'mago',
    description: 'Combo Paso 2: Explosión helada en 6.5m (2.35x daño) y sana +18% HP.',
    reqLevel: 4,
    bookPrice: 130,
    staminaCost: 22,
    cooldown: 7.5,
    baseMultiplier: 2.35,
    accentColor: '#60a5fa',
  },
  {
    id: 'arcane_meteor',
    name: '3° Meteoro Arcano',
    bookName: 'Libro Mago [3°]: Meteoro Arcano',
    keyHint: 'G',
    comboStep: 3,
    heroClass: 'mago',
    description: 'Combo Paso 3: Impacto celestial en 7.2m (2.85x daño elemental). +30% en combo.',
    reqLevel: 6,
    bookPrice: 170,
    staminaCost: 25,
    cooldown: 6.5,
    baseMultiplier: 2.85,
    accentColor: '#0ea5e9',
  },
  {
    id: 'elemental_cataclysm',
    name: '4° Cataclismo Estelar',
    bookName: 'Libro Mago [4°]: Cataclismo Estelar',
    keyHint: 'U',
    comboStep: 4,
    heroClass: 'mago',
    description: 'Combo Remate 4: Supernova elemental en 8m (3.5x daño). +55% al cerrar combo x4.',
    reqLevel: 10,
    bookPrice: 225,
    staminaCost: 30,
    cooldown: 9.0,
    baseMultiplier: 3.5,
    accentColor: '#818cf8',
  },

  // === COMBO ORDENADO DE SUMMONER (1° Z -> 2° X -> 3° G -> 4° U) ===
  {
    id: 'spirit_pact',
    name: '1° Pacto Espiritual',
    bookName: 'Libro Summoner [1°]: Pacto Espiritual',
    keyHint: 'Z',
    comboStep: 1,
    heroClass: 'summoner',
    description: 'Combo Paso 1: Invoca espíritu (+38% Daño, +22% HP) y golpea en 4.5m (1.75x).',
    reqLevel: 2,
    bookPrice: 95,
    staminaCost: 18,
    cooldown: 9.0,
    baseMultiplier: 1.75,
    accentColor: '#14b8a6',
  },
  {
    id: 'spirit_lash',
    name: '2° Látigo Espectral',
    bookName: 'Libro Summoner [2°]: Látigo Espectral',
    keyHint: 'X',
    comboStep: 2,
    heroClass: 'summoner',
    description: 'Combo Paso 2: Latigazo astral a 7m (2.3x daño). +15% tras Paso 1.',
    reqLevel: 4,
    bookPrice: 130,
    staminaCost: 20,
    cooldown: 5.0,
    baseMultiplier: 2.3,
    accentColor: '#2dd4bf',
  },
  {
    id: 'soul_totem',
    name: '3° Tótem de Almas',
    bookName: 'Libro Summoner [3°]: Tótem de Almas',
    keyHint: 'G',
    comboStep: 3,
    heroClass: 'summoner',
    description: 'Combo Paso 3: Onda espiritual en 7.5m (2.75x daño) y drena vida enemiga.',
    reqLevel: 6,
    bookPrice: 170,
    staminaCost: 24,
    cooldown: 7.0,
    baseMultiplier: 2.75,
    accentColor: '#5eead4',
  },
  {
    id: 'abyssal_summon',
    name: '4° Invocación Ancestral',
    bookName: 'Libro Summoner [4°]: Invocación Ancestral',
    keyHint: 'U',
    comboStep: 4,
    heroClass: 'summoner',
    description: 'Combo Remate 4: Estallido de espíritus en 8m (3.45x daño + escudo).',
    reqLevel: 10,
    bookPrice: 225,
    staminaCost: 28,
    cooldown: 8.5,
    baseMultiplier: 3.45,
    accentColor: '#0d9488',
  },

  // === COMBO ORDENADO DE NINJA (1° Z -> 2° X -> 3° G -> 4° U) ===
  {
    id: 'ninja_kunai_flurry',
    name: '1° Ráfaga Shuriken',
    bookName: 'Libro Ninja [1°]: Ráfaga Shuriken',
    keyHint: 'Z',
    comboStep: 1,
    heroClass: 'ninja',
    description: 'Combo Paso 1: Lanza abanico de shurikens a 7.5m (2.25x daño). Abre combo Ninja.',
    reqLevel: 2,
    bookPrice: 95,
    staminaCost: 16,
    cooldown: 4.5,
    baseMultiplier: 2.25,
    accentColor: '#10b981',
  },
  {
    id: 'shadow_ambush',
    name: '2° Emboscada Sombría',
    bookName: 'Libro Ninja [2°]: Emboscada Sombría',
    keyHint: 'X',
    comboStep: 2,
    heroClass: 'ninja',
    description: 'Combo Paso 2: Salto relámpago frontal con corte de daga letal (2.75x daño).',
    reqLevel: 4,
    bookPrice: 130,
    staminaCost: 20,
    cooldown: 5.5,
    baseMultiplier: 2.75,
    accentColor: '#34d399',
  },
  {
    id: 'poison_cloud',
    name: '3° Dagas Tóxicas',
    bookName: 'Libro Ninja [3°]: Dagas Tóxicas',
    keyHint: 'G',
    comboStep: 3,
    heroClass: 'ninja',
    description: 'Combo Paso 3: Torbellino de dagas venenosas en 6m (2.6x daño múltiple).',
    reqLevel: 6,
    bookPrice: 165,
    staminaCost: 24,
    cooldown: 6.5,
    baseMultiplier: 2.6,
    accentColor: '#059669',
  },
  {
    id: 'phantom_shuriken',
    name: '4° Tormenta Eclipse',
    bookName: 'Libro Ninja [4°]: Tormenta Eclipse',
    keyHint: 'U',
    comboStep: 4,
    heroClass: 'ninja',
    description: 'Combo Remate 4: Lluvia mortal de shurikens sombríos en 7.8m (3.45x daño).',
    reqLevel: 10,
    bookPrice: 220,
    staminaCost: 28,
    cooldown: 8.0,
    baseMultiplier: 3.45,
    accentColor: '#6ee7b7',
  },

  // === COMBO ORDENADO DE ARQUERO (1° Z -> 2° X -> 3° G -> 4° U) ===
  {
    id: 'archer_quick_shot',
    name: '1° Disparo Veloz',
    bookName: 'Libro Arquero [1°]: Disparo Veloz',
    keyHint: 'Z',
    comboStep: 1,
    heroClass: 'arquero',
    description: 'Combo Paso 1: Saeta rúnica veloz a 9m (2.25x daño). Abre combo de Arquero.',
    reqLevel: 2,
    bookPrice: 95,
    staminaCost: 16,
    cooldown: 4.5,
    baseMultiplier: 2.25,
    accentColor: '#a855f7',
  },
  {
    id: 'archer_frost_arrow',
    name: '2° Flecha Glacial',
    bookName: 'Libro Arquero [2°]: Flecha Glacial',
    keyHint: 'X',
    comboStep: 2,
    heroClass: 'arquero',
    description: 'Combo Paso 2: Flecha explosiva helada a 8.5m (2.55x daño y escudo rápido).',
    reqLevel: 4,
    bookPrice: 130,
    staminaCost: 20,
    cooldown: 5.5,
    baseMultiplier: 2.55,
    accentColor: '#c084fc',
  },
  {
    id: 'archer_arrow_rain',
    name: '3° Lluvia de Flechas',
    bookName: 'Libro Arquero [3°]: Lluvia de Flechas',
    keyHint: 'G',
    comboStep: 3,
    heroClass: 'arquero',
    description: 'Combo Paso 3: Descarga aérea de flechas en 7.5m (2.9x daño en área).',
    reqLevel: 6,
    bookPrice: 170,
    staminaCost: 24,
    cooldown: 6.5,
    baseMultiplier: 2.9,
    accentColor: '#d946ef',
  },
  {
    id: 'archer_piercing_snipe',
    name: '4° Tiro Perforante',
    bookName: 'Libro Arquero [4°]: Tiro Perforante',
    keyHint: 'U',
    comboStep: 4,
    heroClass: 'arquero',
    description: 'Combo Remate 4: Flecha estelar perforante a 11m (3.55x daño crítico).',
    reqLevel: 10,
    bookPrice: 225,
    staminaCost: 28,
    cooldown: 8.5,
    baseMultiplier: 3.55,
    accentColor: '#e879f9',
  },

  // === COMBO ORDENADO DE LADRÓN (1° Z -> 2° X -> 3° G -> 4° U) ===
  {
    id: 'thief_swift_cut',
    name: '1° Corte Furtivo',
    bookName: 'Libro Ladrón [1°]: Corte Furtivo',
    keyHint: 'Z',
    comboStep: 1,
    heroClass: 'ladron',
    description: 'Combo Paso 1: Zarpazo doble rápido con garras (2.2x daño). Abre combo Ladrón.',
    reqLevel: 2,
    bookPrice: 95,
    staminaCost: 16,
    cooldown: 4.5,
    baseMultiplier: 2.2,
    accentColor: '#84cc16',
  },
  {
    id: 'venom_dash',
    name: '2° Embestida Venenosa',
    bookName: 'Libro Ladrón [2°]: Embestida Venenosa',
    keyHint: 'X',
    comboStep: 2,
    heroClass: 'ladron',
    description: 'Combo Paso 2: Carrera frontal con garras tóxicas (2.6x daño crítico).',
    reqLevel: 4,
    bookPrice: 130,
    staminaCost: 20,
    cooldown: 5.5,
    baseMultiplier: 2.6,
    accentColor: '#a3e635',
  },
  {
    id: 'thief_smoke_blade',
    name: '3° Cortina Sombría',
    bookName: 'Libro Ladrón [3°]: Cortina Sombría',
    keyHint: 'G',
    comboStep: 3,
    heroClass: 'ladron',
    description: 'Combo Paso 3: Giro de cuchillas en 6m (2.75x daño y cura +14% HP).',
    reqLevel: 6,
    bookPrice: 165,
    staminaCost: 24,
    cooldown: 6.5,
    baseMultiplier: 2.75,
    accentColor: '#65a30d',
  },
  {
    id: 'golden_heist',
    name: '4° Golpe Maestro',
    bookName: 'Libro Ladrón [4°]: Golpe Maestro',
    keyHint: 'U',
    comboStep: 4,
    heroClass: 'ladron',
    description: 'Combo Remate 4: Desgarro letal con garras (3.4x daño) que roba Yuanes extra.',
    reqLevel: 10,
    bookPrice: 220,
    staminaCost: 28,
    cooldown: 8.0,
    baseMultiplier: 3.4,
    accentColor: '#bef264',
  },
];

export const CRAFTING_RECIPES: CraftingRecipe[] = [
  {
    id: 'craft_campfire',
    name: 'Fogata de Campamento',
    category: 'campamento',
    description: 'Aporta calor nocturno y permite asar carne o purificar agua.',
    ingredients: [
      { itemId: 'wood', qty: 3 },
      { itemId: 'scrap', qty: 1 },
    ],
    buildType: 'campfire',
  },
  {
    id: 'craft_bandage',
    name: 'Vendaje de Campaña',
    category: 'supervivencia',
    description: 'Cura +45 HP en combate o exploración.',
    ingredients: [{ itemId: 'cloth', qty: 2 }],
    resultId: 'bandage',
    resultQty: 1,
  },
  {
    id: 'craft_spear',
    name: 'Alabarda de Hierro',
    category: 'herramienta',
    description: 'Arma larga forjada (42 daño, 3.8m alcance).',
    ingredients: [
      { itemId: 'wood', qty: 2 },
      { itemId: 'iron_ore', qty: 2 },
      { itemId: 'cloth', qty: 1 },
    ],
    resultId: 'halberd_spear',
    resultQty: 1,
  },
  {
    id: 'craft_axe',
    name: 'Hacha Doble Bárbara',
    category: 'herramienta',
    description: 'Hacha pesada de guerra forjada con Hierro (52 daño).',
    ingredients: [
      { itemId: 'wood', qty: 2 },
      { itemId: 'iron_ore', qty: 3 },
      { itemId: 'refined_metal', qty: 1 },
    ],
    resultId: 'battle_axe',
    resultQty: 1,
  },
  {
    id: 'craft_cooked_meat',
    name: 'Asar Carne de Bestia',
    category: 'supervivencia',
    description: 'Requiere fogata encendida (+50 hambre, +30 HP).',
    ingredients: [{ itemId: 'raw_meat', qty: 1 }],
    resultId: 'cooked_meat',
    resultQty: 1,
    requiresCampfire: true,
  },
  {
    id: 'craft_clean_water',
    name: 'Purificar Agua Turbia',
    category: 'supervivencia',
    description: 'Requiere fogata encendida (+48 sed).',
    ingredients: [
      { itemId: 'dirty_water', qty: 1 },
      { itemId: 'wood', qty: 1 },
    ],
    resultId: 'clean_water',
    resultQty: 1,
    requiresCampfire: true,
  },
  {
    id: 'craft_collector',
    name: 'Colector de Rocío',
    category: 'campamento',
    description: 'Condensa Agua Purificada pasivamente.',
    ingredients: [
      { itemId: 'scrap', qty: 3 },
      { itemId: 'cloth', qty: 2 },
      { itemId: 'wood', qty: 2 },
    ],
    buildType: 'water_collector',
  },
  {
    id: 'craft_shelter',
    name: 'Refugio de WarCity',
    category: 'campamento',
    description: 'Descansa hasta el amanecer (+60 HP) y fija punto de retorno.',
    ingredients: [
      { itemId: 'wood', qty: 5 },
      { itemId: 'scrap', qty: 5 },
      { itemId: 'cloth', qty: 2 },
    ],
    buildType: 'shelter',
  },
];
