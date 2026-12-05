import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  ARMOR_CATALOG,
  ArmorId,
  CampStructureSave,
  CampStructureType,
  CharacterAppearance,
  CLAN_CREATION_COST,
  CRAFTING_RECIPES,
  DailyContractState,
  DEFAULT_APPEARANCE,
  EnemyHudPing,
  Gender,
  getDefaultAppearanceForGender,
  getUpgradeSpec,
  HERO_CLASSES,
  HeroClassId,
  HORSE_CATALOG,
  HorseId,
  HudSnapshot,
  InventoryItem,
  ITEM_CATALOG,
  ItemId,
  KingdomId,
  KINGDOMS,
  MAP_CONFIGS,
  MapBlip,
  MapId,
  MARTIAL_SKILLS,
  NearbyPrompt,
  normalizeArmorId,
  normalizeHeroClass,
  normalizeItemId,
  PlayerProgressSave,
  QuestObjective,
  RemotePlayerState,
  REPAIR_COST_PER_POINT,
  sanitizeAppearanceForGender,
  SkillBookId,
  SkillStats,
  TIERED_ARMORS_ORDER,
  TIERED_WEAPONS_ORDER,
  TownVendorType,
  UPGRADE_STAT_STEP,
  VipTierId,
  WorldBossHudInfo,
} from './types';
import { createProceduralTextures, ProceduralTextureSet } from './textures';
import { WastelandAudio } from './audio';
import {
  animateSurvivorHorse,
  applySurvivorArmorAppearance,
  applySurvivorHorseState,
  BEACON_POS,
  buildCampStructureMesh,
  buildEnemyRig,
  buildGroundDropMesh,
  buildMapWorld,
  buildRemotePlayerTagSprite,
  buildResourceNodeMesh,
  buildSpeechBubbleSprite,
  buildSurvivorRig,
  EnemyRigHandle,
  getSectorName,
  groundHeightAt,
  PLAYABLE_RADIUS,
  PortalAnchor,
  PVP_DOUBLE_ZONE,
  ResourceKind,
  SurvivorRig,
  TOWN_POS,
  TOWN_SAFE_RADIUS,
  TownVendorAnchor,
  updateSurvivorEquippedWeapon,
  WorldCollider,
} from './world';

const SAVE_KEY = 'warcity_save_v1';
const LEGACY_SAVE_KEY = 'ceniza_cero_save_v3';

interface ResourceNodeEntity {
  id: string;
  kind: ResourceKind;
  x: number;
  z: number;
  mesh: THREE.Group;
  depleted: boolean;
  respawnTimer: number;
}

interface GroundDropEntity {
  id: string;
  label: string;
  kind: 'armor' | 'item' | 'coins';
  armorId?: ArmorId;
  itemId?: ItemId;
  qty?: number;
  coins?: number;
  x: number;
  z: number;
  age: number;
  mesh: THREE.Group;
}

interface CampStructureEntity {
  data: CampStructureSave;
  mesh: THREE.Group;
  fireLight?: THREE.PointLight;
  flameGroup?: THREE.Group;
}

interface EnemyEntity {
  id: string;
  name: string;
  level: number;
  shape: 'beast' | 'warrior' | 'boss';
  isBoss: boolean;
  isWorldBoss?: boolean;
  kingdom?: KingdomId;
  homeX: number;
  homeZ: number;
  x: number;
  z: number;
  yaw: number;
  hp: number;
  maxHp: number;
  damage: number;
  speed: number;
  coinReward: number;
  xpReward: number;
  rig: EnemyRigHandle;
  alive: boolean;
  respawnTimer: number;
  attackCooldown: number;
  hitFlashTimer: number;
  animPhase: number;
  patrolAngle: number;
}

interface RemoteAvatarEntity {
  state: RemotePlayerState;
  rig: SurvivorRig;
  tagSprite: THREE.Sprite;
  speechSprite?: THREE.Sprite | null;
  lastSpeechAt?: number;
  hitMesh: THREE.Mesh;
  targetX: number;
  targetZ: number;
  targetYOffset: number;
  targetYaw: number;
}

interface ActiveVfx {
  mesh: THREE.Mesh;
  mat: THREE.MeshBasicMaterial;
  age: number;
  duration: number;
  startScale: number;
  endScale: number;
}

function mapLegacyArmor(id?: string): ArmorId {
  if (!id) return 'armor_nomad';
  if (id === 'armor_scout') return 'armor_cuero';
  if (id === 'armor_bastion') return 'armor_acero_30';
  if (id === 'armor_dragon') return 'armor_dragon_50';
  return normalizeArmorId(id);
}

export function getStarterWeaponForClass(heroClass: HeroClassId): ItemId {
  if (heroClass === 'mago') return 'mago_staff_1';
  if (heroClass === 'summoner') return 'summoner_totem_1';
  if (heroClass === 'ninja') return 'ninja_dagger_1';
  if (heroClass === 'arquero') return 'arquero_bow_1';
  if (heroClass === 'ladron') return 'ladron_dagger_1';
  return 'wasteland_sword';
}

function emptyMartialRanks(rank = 0): Record<SkillBookId, number> {
  return {
    whirlwind: rank,
    dragon_thrust: rank,
    blade_aura: rank,
    seismic_slam: rank,
    berserk_fury: rank,
    warrior_bash: rank,
    iron_cleave: rank,
    warrior_execution: rank,
    arcane_bolt: rank,
    frost_nova: rank,
    arcane_meteor: rank,
    elemental_cataclysm: rank,
    spirit_pact: rank,
    spirit_lash: rank,
    soul_totem: rank,
    abyssal_summon: rank,
    ninja_kunai_flurry: rank,
    shadow_ambush: rank,
    poison_cloud: rank,
    phantom_shuriken: rank,
    archer_quick_shot: rank,
    archer_frost_arrow: rank,
    archer_arrow_rain: rank,
    archer_piercing_snipe: rank,
    thief_swift_cut: rank,
    venom_dash: rank,
    thief_smoke_blade: rank,
    golden_heist: rank,
  };
}

function createDailyContracts(): DailyContractState[] {
  return [
    {
      id: 'c_kills',
      title: 'Cacería de Recompensa',
      desc: 'Derrota 8 monstruos o guerreros en cualquier zona.',
      kind: 'kills',
      progress: 0,
      target: 8,
      rewardCoins: 180,
      rewardXp: 120,
      claimed: false,
    },
    {
      id: 'c_nodes',
      title: 'Minería y Extracción',
      desc: 'Extrae 6 vetas de Hierro, Metal, Mitrilo o suministros.',
      kind: 'nodes',
      progress: 0,
      target: 6,
      rewardCoins: 140,
      rewardXp: 90,
      claimed: false,
    },
    {
      id: 'c_boss',
      title: 'Asalto al Jefe Mundial',
      desc: 'Derrota 1 Jefe o Jefe Mundial (en Party hace más daño).',
      kind: 'boss',
      progress: 0,
      target: 1,
      rewardCoins: 420,
      rewardXp: 350,
      claimed: false,
    },
  ];
}

export function hasSavedSurvivalProgress(): boolean {
  try {
    return Boolean(localStorage.getItem(SAVE_KEY) || localStorage.getItem(LEGACY_SAVE_KEY));
  } catch {
    return false;
  }
}

export function clearSavedSurvivalProgress(): void {
  try {
    localStorage.removeItem(SAVE_KEY);
    localStorage.removeItem(LEGACY_SAVE_KEY);
  } catch {
    // Ignore storage restriction
  }
}

export function createInitialSave(
  heroClass: HeroClassId = 'guerrero',
  gender: Gender = 'male',
  playerName = 'Guerrero',
  kingdom: KingdomId = 'tierra',
  appearance: CharacterAppearance = DEFAULT_APPEARANCE,
): PlayerProgressSave {
  const normalizedClass = normalizeHeroClass(heroClass);
  const starterWeapon = getStarterWeaponForClass(normalizedClass);
  const cleanAppearance = sanitizeAppearanceForGender(appearance, gender);
  return {
    playerName,
    gender,
    heroClass: normalizedClass,
    kingdom,
    appearance: cleanAppearance,
    clanName: '',
    isAdmin: false,
    vipTier: 'none',
    chatTitle: '',
    auraUnlocked: false,
    hasClanLicense: false,
    extraVaultSlots: false,
    personalVault: [],
    isFlying: false,
    currentMap: 'yermo',
    x: 0,
    z: 6,
    yaw: Math.PI,
    hp: 120,
    stamina: 100,
    hunger: 92,
    thirst: 90,
    warmth: 88,
    xp: 0,
    nextXp: 90,
    level: 1,
    coins: 120,
    skillPoints: 0,
    skills: { vigor: 0, survival: 0, combat: 0 },
    martialRanks: emptyMartialRanks(0),
    ownedArmors: ['armor_nomad'],
    vaultArmors: [...TIERED_ARMORS_ORDER],
    vaultWeapons: [...TIERED_WEAPONS_ORDER],
    equippedArmor: 'armor_nomad',
    weaponUpgrade: 0,
    armorUpgrade: 0,
    weaponDurability: 100,
    armorDurability: 100,
    ownedHorses: [],
    equippedHorse: 'none',
    isMounted: false,
    kills: 0,
    nodesGathered: 0,
    craftedCount: 0,
    contractsDay: 1,
    dailyContracts: createDailyContracts(),
    beaconRepaired: false,
    dayTime: 0.36,
    dayCount: 1,
    equippedWeapon: starterWeapon,
    inventory: [
      { itemId: starterWeapon, qty: 1 },
      { itemId: 'miner_pickaxe', qty: 1 },
      { itemId: 'hp_potion_s', qty: 3 },
      { itemId: 'clean_water', qty: 2 },
      { itemId: 'scroll_town', qty: 2 },
    ],
    hotbar: [starterWeapon, 'miner_pickaxe', 'hp_potion_s', 'clean_water', 'scroll_town'],
    structures: [],
  };
}

function disposeObjectHierarchy(obj: THREE.Object3D) {
  obj.traverse((child) => {
    if (child instanceof THREE.Mesh || child instanceof THREE.Points) {
      child.geometry?.dispose();
      if (Array.isArray(child.material)) {
        child.material.forEach((m) => m.dispose());
      } else {
        child.material?.dispose();
      }
    } else if (child instanceof THREE.Sprite) {
      child.material.map?.dispose();
      child.material.dispose();
    }
  });
}

export class SurvivalEngine {
  private container: HTMLElement;
  private onHudUpdate: (hud: HudSnapshot) => void;
  private onOpenVendor: (vendor: TownVendorType) => void;
  private onWebGLFallback: () => void;
  private onSelectRemotePlayer?: (player: RemotePlayerState) => void;
  private onSelectShowcaseClass?: (heroClass: HeroClassId) => void;
  private onPvpHitRemote?: (target: RemotePlayerState, damage: number, attackLabel: string) => void;
  private onPersistCloud?: () => void;

  private renderer!: THREE.WebGLRenderer;
  private scene!: THREE.Scene;
  private camera!: THREE.PerspectiveCamera;
  private textures!: ProceduralTextureSet;
  private envRT: THREE.WebGLRenderTarget | null = null;
  private audio = new WastelandAudio();

  private isSoftwareGl = false;
  private graphicsQuality: 'hd' | 'ultra' = 'ultra';
  private disposed = false;
  private rafId: number | null = null;
  private timeoutId: number | null = null;
  private lastTimestamp = 0;
  private hudEmitTimer = 0;
  private autoSaveTimer = 0;
  private stepSoundTimer = 0;

  private gameActive = false;
  private saveData: PlayerProgressSave;
  private worldGroup: THREE.Group | null = null;
  private colliders: WorldCollider[] = [];
  private vendors: TownVendorAnchor[] = [];
  private portals: PortalAnchor[] = [];

  private survivor!: SurvivorRig;
  private showcaseGroup = new THREE.Group();
  private showcaseHeroes = new Map<
    HeroClassId,
    {
      rig: SurvivorRig;
      ringMat: THREE.MeshBasicMaterial;
      hitMesh: THREE.Mesh;
      baseX: number;
      baseZ: number;
    }
  >();
  private sunLight!: THREE.DirectionalLight;
  private rimLight!: THREE.DirectionalLight;
  private hemiLight!: THREE.HemisphereLight;
  private fog!: THREE.FogExp2;
  private dustPoints!: THREE.Points;
  private beaconCoreMat: THREE.MeshStandardMaterial | undefined;
  private beaconLight: THREE.PointLight | undefined;

  private resourceNodes: ResourceNodeEntity[] = [];
  private groundDrops: GroundDropEntity[] = [];
  private structures: CampStructureEntity[] = [];
  private enemies: EnemyEntity[] = [];
  private remoteAvatars = new Map<string, RemoteAvatarEntity>();
  private activeVfx: ActiveVfx[] = [];

  // Input & Agile Camera state
  private keys = new Set<string>();
  private virtualMoveX = 0;
  private virtualMoveY = 0;
  private virtualSprint = false;
  private camYaw = 0;
  private camPitch = 0.34;
  private camDist = 5.8;
  private targetCamYaw = 0;
  private targetCamPitch = 0.34;
  private targetCamDist = 5.8;
  private showcaseOrbitYaw = 0;
  private showcaseOrbitPitch = 0.14;
  private showcaseZoomOffset = 0;
  private showcaseViewMode: 'focused' | 'closeup' | 'lineup' = 'focused';
  private showcasePanelExpanded = true;
  private isDraggingLook = false;
  private pointerMovedDist = 0;
  private lastPointerX = 0;
  private lastPointerY = 0;
  private isPointerLocked = false;
  private readonly raycaster = new THREE.Raycaster();

  // Action & Skill timers
  private attackCooldown = 0;
  private swingAnimTimer = 0;
  private whirlAnimTimer = 0;
  private dodgeTimer = 0;
  private dodgeCooldown = 0;
  private dodgeDirX = 0;
  private dodgeDirZ = 0;
  private walkAnimTime = 0;
  private isMoving = false;
  private auraTimer = 0;
  private berserkTimer = 0;
  private demonShieldTimer = 0;
  private aegisTimer = 0;
  private blessingTimer = 0;
  private currentYOffset = 0;
  private partyCount = 1;
  private worldBossTimer = 18;
  private skillCooldowns: Record<SkillBookId, number> = emptyMartialRanks(0);
  private comboStep = 0;
  private comboTimer = 0;
  private toastMessage: string | null = null;
  private toastTimer = 0;
  private localSpeechSprite: THREE.Sprite | null = null;
  private localSpeechTimer = 0;
  private lastSpeechText = '';
  private lastSpeechAt = 0;

  // Pre-allocated math objects
  private readonly _vForward = new THREE.Vector3();
  private readonly _vRight = new THREE.Vector3();
  private readonly _vMove = new THREE.Vector3();
  private readonly _vCamTarget = new THREE.Vector3();
  private readonly _vCamPos = new THREE.Vector3();
  private readonly _cSkyDay = new THREE.Color(0xc7a37e);
  private readonly _cSkyDusk = new THREE.Color(0x9a4d38);
  private readonly _cSkyNight = new THREE.Color(0x0f1622);
  private readonly _cSkyTmp = new THREE.Color();
  private readonly _cSunDay = new THREE.Color(0xffdfa8);
  private readonly _cSunDusk = new THREE.Color(0xff7d47);
  private readonly _cMoon = new THREE.Color(0x7aa2d4);
  private readonly _cHemiSkyDay = new THREE.Color(0xdcc8b4);
  private readonly _cHemiSkyNight = new THREE.Color(0x283854);
  private readonly _cHemiGroundDay = new THREE.Color(0x6b533e);
  private readonly _cHemiGroundNight = new THREE.Color(0x171412);

  private boundResize = () => this.handleResize();
  private boundKeyDown = (e: KeyboardEvent) => this.handleKeyDown(e);
  private boundKeyUp = (e: KeyboardEvent) => this.handleKeyUp(e);
  private boundPointerLockChange = () => {
    this.isPointerLocked = document.pointerLockElement === this.renderer?.domElement;
    this.emitHud();
  };
  private boundMouseMove = (e: MouseEvent) => this.handleMouseMove(e);
  private boundMouseDown = (e: MouseEvent) => this.handleMouseDown(e);
  private boundMouseUp = (e: MouseEvent) => this.handleMouseUp(e);
  private boundWheel = (e: WheelEvent) => {
    this.zoomBy(e.deltaY * 0.006);
  };
  private boundContextLost = (e: Event) => {
    e.preventDefault();
  };

  constructor(
    container: HTMLElement,
    onHudUpdate: (hud: HudSnapshot) => void,
    onOpenVendor: (vendor: TownVendorType) => void,
    onWebGLFallback: () => void,
    loadExistingSave = true,
    onSelectRemotePlayer?: (player: RemotePlayerState) => void,
    onSelectShowcaseClass?: (heroClass: HeroClassId) => void,
    onPvpHitRemote?: (target: RemotePlayerState, damage: number, attackLabel: string) => void,
  ) {
    this.container = container;
    this.onHudUpdate = onHudUpdate;
    this.onOpenVendor = onOpenVendor;
    this.onWebGLFallback = onWebGLFallback;
    this.onSelectRemotePlayer = onSelectRemotePlayer;
    this.onSelectShowcaseClass = onSelectShowcaseClass;
    this.onPvpHitRemote = onPvpHitRemote;
    this.saveData = loadExistingSave ? this.loadSave() : createInitialSave();

    this.initScene();
  }

  private normalizeSave(parsed: Partial<PlayerProgressSave>): PlayerProgressSave {
    const validKingdom: KingdomId =
      parsed.kingdom && parsed.kingdom in KINGDOMS ? parsed.kingdom : 'tierra';
    const normalizedClass = normalizeHeroClass(parsed.heroClass);
    const base = createInitialSave(
      normalizedClass,
      parsed.gender === 'female' ? 'female' : 'male',
      parsed.playerName || 'Guerrero',
      validKingdom,
    );
    const currentMap: MapId =
      parsed.currentMap && parsed.currentMap in MAP_CONFIGS ? parsed.currentMap : 'yermo';
    const equippedArmor = mapLegacyArmor(parsed.equippedArmor);
    const ownedArmors = Array.isArray(parsed.ownedArmors)
      ? Array.from(new Set(parsed.ownedArmors.map((a) => mapLegacyArmor(a))))
      : base.ownedArmors;
    if (!ownedArmors.includes(equippedArmor)) ownedArmors.push(equippedArmor);

    const equippedWeapon = normalizeItemId(parsed.equippedWeapon);

    const inventoryMap = new Map<ItemId, number>();
    if (Array.isArray(parsed.inventory)) {
      for (const i of parsed.inventory) {
        if (!i || i.qty <= 0) continue;
        const nid = normalizeItemId(i.itemId);
        inventoryMap.set(nid, (inventoryMap.get(nid) ?? 0) + i.qty);
      }
    }
    const inventory: InventoryItem[] =
      inventoryMap.size > 0
        ? Array.from(inventoryMap.entries()).map(([itemId, qty]) => ({ itemId, qty }))
        : base.inventory;

    const hotbar = Array.isArray(parsed.hotbar)
      ? parsed.hotbar.map((h) => (h ? normalizeItemId(h) : null))
      : base.hotbar;

    const rawRanks = (parsed.martialRanks || {}) as Record<string, number>;
    const martialRanks: Record<SkillBookId, number> = {
      ...emptyMartialRanks(0),
      whirlwind: rawRanks.whirlwind ?? 0,
      dragon_thrust: rawRanks.dragon_thrust ?? 0,
      blade_aura: rawRanks.blade_aura ?? 0,
      seismic_slam: rawRanks.seismic_slam ?? 0,
      berserk_fury: Math.max(rawRanks.berserk_fury ?? 0, rawRanks.holy_judgment ?? 0),
      warrior_bash: rawRanks.warrior_bash ?? 0,
      iron_cleave: rawRanks.iron_cleave ?? 0,
      warrior_execution: rawRanks.warrior_execution ?? 0,
      arcane_bolt: rawRanks.arcane_bolt ?? 0,
      frost_nova: rawRanks.frost_nova ?? 0,
      arcane_meteor: rawRanks.arcane_meteor ?? 0,
      elemental_cataclysm: rawRanks.elemental_cataclysm ?? 0,
      spirit_pact: Math.max(rawRanks.spirit_pact ?? 0, rawRanks.paladin_aegis ?? 0),
      spirit_lash: rawRanks.spirit_lash ?? 0,
      soul_totem: rawRanks.soul_totem ?? 0,
      abyssal_summon: rawRanks.abyssal_summon ?? 0,
      ninja_kunai_flurry: rawRanks.ninja_kunai_flurry ?? 0,
      shadow_ambush: rawRanks.shadow_ambush ?? 0,
      poison_cloud: rawRanks.poison_cloud ?? 0,
      phantom_shuriken: rawRanks.phantom_shuriken ?? 0,
      archer_quick_shot: Math.max(rawRanks.archer_quick_shot ?? 0, rawRanks.dark_orb ?? 0),
      archer_frost_arrow: Math.max(rawRanks.archer_frost_arrow ?? 0, rawRanks.demon_armor ?? 0),
      archer_arrow_rain: Math.max(rawRanks.archer_arrow_rain ?? 0, rawRanks.arrow_rain ?? 0),
      archer_piercing_snipe: Math.max(rawRanks.archer_piercing_snipe ?? 0, rawRanks.piercing_shot ?? 0),
      thief_swift_cut: rawRanks.thief_swift_cut ?? 0,
      venom_dash: rawRanks.venom_dash ?? 0,
      thief_smoke_blade: rawRanks.thief_smoke_blade ?? 0,
      golden_heist: rawRanks.golden_heist ?? 0,
    };

    const ownedHorses: HorseId[] = Array.isArray(parsed.ownedHorses)
      ? Array.from(
          new Set(
            parsed.ownedHorses.filter((h): h is Exclude<HorseId, 'none'> => h !== 'none' && h in HORSE_CATALOG),
          ),
        )
      : [];
    let equippedHorse: HorseId =
      parsed.equippedHorse && parsed.equippedHorse !== 'none' && parsed.equippedHorse in HORSE_CATALOG
        ? parsed.equippedHorse
        : 'none';

    const isAdmin = Boolean(parsed.isAdmin);
    if (isAdmin) {
      for (const a of TIERED_ARMORS_ORDER) {
        if (!ownedArmors.includes(a)) ownedArmors.push(a);
      }
      for (const w of TIERED_WEAPONS_ORDER) {
        if (!inventory.some((i) => i.itemId === w)) {
          inventory.push({ itemId: w, qty: 1 });
        }
      }
      (['horse_brown', 'horse_white', 'horse_warlord'] as Exclude<HorseId, 'none'>[]).forEach((h) => {
        if (!ownedHorses.includes(h)) ownedHorses.push(h);
      });
      if (equippedHorse === 'none') equippedHorse = 'horse_warlord';
    }

    const dayCount = typeof parsed.dayCount === 'number' && parsed.dayCount >= 1 ? parsed.dayCount : 1;
    const contractsDay = typeof parsed.contractsDay === 'number' ? parsed.contractsDay : dayCount;
    const dailyContracts =
      Array.isArray(parsed.dailyContracts) && parsed.dailyContracts.length > 0 && contractsDay === dayCount
        ? parsed.dailyContracts
        : createDailyContracts();

    const validVipTiers: VipTierId[] = ['none', 'iniciado', 'veterano', 'comandante', 'leyenda'];
    const vipTier: VipTierId = isAdmin
      ? 'leyenda'
      : parsed.vipTier && validVipTiers.includes(parsed.vipTier)
        ? parsed.vipTier
        : 'none';
    const personalVaultMap = new Map<ItemId, number>();
    if (Array.isArray(parsed.personalVault)) {
      for (const v of parsed.personalVault) {
        if (!v || v.qty <= 0) continue;
        const nid = normalizeItemId(v.itemId);
        personalVaultMap.set(nid, (personalVaultMap.get(nid) ?? 0) + v.qty);
      }
    }
    const maxVaultSlots = isAdmin || Boolean(parsed.extraVaultSlots) ? 30 : 12;
    const personalVault: InventoryItem[] = Array.from(personalVaultMap.entries())
      .slice(0, maxVaultSlots)
      .map(([itemId, qty]) => ({ itemId, qty }));

    return {
      ...base,
      ...parsed,
      isAdmin,
      vipTier,
      chatTitle: isAdmin ? '[Admin]' : typeof parsed.chatTitle === 'string' ? parsed.chatTitle : '',
      auraUnlocked: isAdmin || Boolean(parsed.auraUnlocked) || vipTier === 'veterano' || vipTier === 'comandante' || vipTier === 'leyenda',
      hasClanLicense: isAdmin || Boolean(parsed.hasClanLicense) || vipTier === 'comandante' || vipTier === 'leyenda',
      extraVaultSlots: isAdmin || Boolean(parsed.extraVaultSlots) || vipTier === 'leyenda',
      personalVault,
      heroClass: normalizedClass,
      gender: base.gender,
      kingdom: validKingdom,
      appearance: sanitizeAppearanceForGender(parsed.appearance, base.gender),
      currentMap,
      equippedArmor,
      equippedWeapon,
      weaponUpgrade:
        typeof parsed.weaponUpgrade === 'number' ? THREE.MathUtils.clamp(Math.floor(parsed.weaponUpgrade), 0, 10) : 0,
      armorUpgrade:
        typeof parsed.armorUpgrade === 'number' ? THREE.MathUtils.clamp(Math.floor(parsed.armorUpgrade), 0, 10) : 0,
      weaponDurability:
        typeof parsed.weaponDurability === 'number' ? THREE.MathUtils.clamp(parsed.weaponDurability, 0, 100) : 100,
      armorDurability:
        typeof parsed.armorDurability === 'number' ? THREE.MathUtils.clamp(parsed.armorDurability, 0, 100) : 100,
      ownedArmors,
      ownedHorses,
      equippedHorse,
      isMounted: Boolean(parsed.isMounted && equippedHorse !== 'none'),
      vaultArmors: [...TIERED_ARMORS_ORDER],
      vaultWeapons: [...TIERED_WEAPONS_ORDER],
      skills: { ...base.skills, ...(parsed.skills || {}) },
      martialRanks,
      contractsDay,
      dailyContracts,
      inventory,
      hotbar,
      structures: Array.isArray(parsed.structures) ? parsed.structures : [],
    };
  }

  private loadSave(): PlayerProgressSave {
    try {
      const raw = localStorage.getItem(SAVE_KEY) || localStorage.getItem(LEGACY_SAVE_KEY);
      if (!raw) return createInitialSave();
      return this.normalizeSave(JSON.parse(raw) as Partial<PlayerProgressSave>);
    } catch {
      return createInitialSave();
    }
  }

  public setCloudPersistHook(cb?: () => void) {
    this.onPersistCloud = cb;
  }

  public persistSave(syncCloud = false) {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(this.saveData));
    } catch {
      // Ignore storage quota errors
    }
    if (syncCloud) {
      this.onPersistCloud?.();
    }
  }

  public exportSaveData(): PlayerProgressSave {
    return JSON.parse(JSON.stringify(this.saveData)) as PlayerProgressSave;
  }

  private initScene() {
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        powerPreference: 'high-performance',
      });
    } catch {
      this.onWebGLFallback();
      return;
    }

    this.renderer = renderer;
    const gl = renderer.getContext();
    const dbg = gl.getExtension('WEBGL_debug_renderer_info');
    const rendererStr = dbg
      ? String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL))
      : String(gl.getParameter(gl.RENDERER));
    this.isSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(rendererStr);

    const width = Math.max(this.container.clientWidth, 1);
    const height = Math.max(this.container.clientHeight, 1);
    renderer.setSize(width, height);
    renderer.setPixelRatio(
      this.isSoftwareGl ? 1 : Math.min(Math.max(window.devicePixelRatio || 1, 1.5), 2.5),
    );
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    renderer.shadowMap.enabled = !this.isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.addEventListener('webglcontextlost', this.boundContextLost);
    this.container.appendChild(renderer.domElement);

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0xc7a37e);
    this.fog = new THREE.FogExp2(0xc7a37e, 0.0055);
    this.scene.fog = this.fog;

    this.camera = new THREE.PerspectiveCamera(56, width / height, 0.15, 320);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    this.envRT = pmrem.fromScene(roomEnv, 0.04);
    this.scene.environment = this.envRT.texture;
    this.scene.environmentIntensity = 1.35;
    roomEnv.dispose();
    pmrem.dispose();

    this.hemiLight = new THREE.HemisphereLight(0xf3e4d4, 0x7b6049, 0.92);
    this.scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight(0xffe6ba, 2.15);
    this.sunLight.position.set(35, 52, 25);
    if (!this.isSoftwareGl) {
      this.sunLight.castShadow = true;
      this.sunLight.shadow.mapSize.set(2048, 2048);
      const d = 42;
      this.sunLight.shadow.camera.left = -d;
      this.sunLight.shadow.camera.right = d;
      this.sunLight.shadow.camera.top = d;
      this.sunLight.shadow.camera.bottom = -d;
      this.sunLight.shadow.camera.near = 2;
      this.sunLight.shadow.camera.far = 150;
      this.sunLight.shadow.bias = -0.0004;
    }
    this.scene.add(this.sunLight, this.sunLight.target);

    this.rimLight = new THREE.DirectionalLight(0x9ec5f0, 0.62);
    this.rimLight.position.set(-28, 24, -32);
    this.scene.add(this.rimLight);

    this.textures = createProceduralTextures(renderer.capabilities.getMaxAnisotropy());

    this.survivor = buildSurvivorRig(this.textures);
    this.refreshSurvivorVisuals();
    this.survivor.root.visible = this.gameActive;
    this.scene.add(this.survivor.root);

    this.buildCharacterShowcase();
    this.scene.add(this.showcaseGroup);

    this.buildDustField();

    this.loadMapScene(this.saveData.currentMap, this.saveData.x, this.saveData.z);
    this.positionShowcaseGroup();

    this.camYaw = this.saveData.yaw + Math.PI;
    this.targetCamYaw = this.camYaw;
    this.updateShowcaseCamera(1);
    this.updateDayNightAtmosphere();

    window.addEventListener('resize', this.boundResize);
    window.addEventListener('keydown', this.boundKeyDown);
    window.addEventListener('keyup', this.boundKeyUp);
    document.addEventListener('pointerlockchange', this.boundPointerLockChange);
    renderer.domElement.addEventListener('mousemove', this.boundMouseMove);
    renderer.domElement.addEventListener('mousedown', this.boundMouseDown);
    window.addEventListener('mouseup', this.boundMouseUp);
    renderer.domElement.addEventListener('wheel', this.boundWheel, { passive: true });

    this.lastTimestamp = performance.now();
    this.emitHud();
    this.scheduleNextFrame();
  }

  private buildCharacterShowcase() {
    const specs: { cid: HeroClassId; weapon: ItemId; x: number; z: number }[] = [
      { cid: 'guerrero', weapon: 'dragon_blade', x: -9.5, z: 1.2 },
      { cid: 'mago', weapon: 'mago_staff_180', x: -5.7, z: 0.35 },
      { cid: 'summoner', weapon: 'summoner_totem_180', x: -1.9, z: -0.35 },
      { cid: 'ninja', weapon: 'ninja_shuriken_180', x: 1.9, z: -0.35 },
      { cid: 'arquero', weapon: 'arquero_bow_180', x: 5.7, z: 0.35 },
      { cid: 'ladron', weapon: 'ladron_claw_180', x: 9.5, z: 1.2 },
    ];

    specs.forEach((sp) => {
      const rig = buildSurvivorRig(this.textures);
      rig.headlampLight.intensity = 0;
      rig.root.position.set(sp.x, 0, sp.z);
      const cls = HERO_CLASSES[sp.cid];

      const pedMesh = new THREE.Mesh(
        new THREE.CylinderGeometry(0.46, 0.54, 0.12, 16),
        new THREE.MeshStandardMaterial({ color: 0x3b3532, roughness: 0.65, metalness: 0.35 }),
      );
      pedMesh.position.set(sp.x, 0.06, sp.z);
      pedMesh.receiveShadow = true;

      const ringMat = new THREE.MeshBasicMaterial({
        color: cls.accentHex,
        transparent: true,
        opacity: 0.85,
        side: THREE.DoubleSide,
      });
      const ringMesh = new THREE.Mesh(new THREE.RingGeometry(0.44, 0.56, 28), ringMat);
      ringMesh.rotation.x = -Math.PI / 2;
      ringMesh.position.set(sp.x, 0.13, sp.z);

      const hitMesh = new THREE.Mesh(
        new THREE.CylinderGeometry(0.48, 0.48, 2.2, 8),
        new THREE.MeshBasicMaterial({ visible: false }),
      );
      hitMesh.position.set(sp.x, 1.1, sp.z);
      hitMesh.userData.showcaseClass = sp.cid;

      this.showcaseGroup.add(pedMesh, ringMesh, hitMesh, rig.root);
      this.showcaseHeroes.set(sp.cid, {
        rig,
        ringMat,
        hitMesh,
        baseX: sp.x,
        baseZ: sp.z,
      });
      updateSurvivorEquippedWeapon(rig, sp.weapon);
    });

    this.refreshShowcaseVisuals();
  }

  private positionShowcaseGroup() {
    // Open south plains outside Ciudad WarCity so chests/walls never overlap the hero showcase
    const cx = TOWN_POS.x + 1.5;
    const cz = TOWN_POS.z + 24;
    const cy = groundHeightAt(cx, cz, this.saveData.currentMap);
    this.showcaseGroup.position.set(cx, cy, cz);
    this.showcaseGroup.visible = !this.gameActive;
  }

  private static readonly SHOWCASE_PRESETS: Record<HeroClassId, CharacterAppearance> = {
    guerrero: {
      skinTone: '#d39d72',
      hairStyle: 'short_fade',
      hairColor: '#191615',
      faceStyle: 'fierce',
      eyeColor: '#f59e0b',
      facialDetail: 'full_beard',
    },
    mago: {
      skinTone: '#f1ccb0',
      hairStyle: 'knight_sidepart',
      hairColor: '#f1f5f9',
      faceStyle: 'noble',
      eyeColor: '#38bdf8',
      facialDetail: 'none',
    },
    summoner: {
      skinTone: '#e2b28d',
      hairStyle: 'warrior_mane',
      hairColor: '#cbd5e1',
      faceStyle: 'imperial',
      eyeColor: '#10b981',
      facialDetail: 'war_paint',
    },
    ninja: {
      skinTone: '#e2b28d',
      hairStyle: 'samurai_topknot',
      hairColor: '#881337',
      faceStyle: 'rogue_m',
      eyeColor: '#10b981',
      facialDetail: 'war_paint',
    },
    arquero: {
      skinTone: '#f1ccb0',
      hairStyle: 'spiky_rebel',
      hairColor: '#d8ab4c',
      faceStyle: 'nomad',
      eyeColor: '#a855f7',
      facialDetail: 'scar_eye',
    },
    ladron: {
      skinTone: '#b97f52',
      hairStyle: 'mohawk_crest',
      hairColor: '#4f2e1c',
      faceStyle: 'veteran',
      eyeColor: '#f59e0b',
      facialDetail: 'goatee_beard',
    },
  };

  private refreshShowcaseVisuals() {
    const g = this.saveData.gender;
    const activeCid = this.saveData.heroClass;
    const userAppearance = sanitizeAppearanceForGender(this.saveData.appearance, g);
    this.showcaseHeroes.forEach((entry, cid) => {
      const isSelected = cid === activeCid;
      const app = isSelected
        ? userAppearance
        : sanitizeAppearanceForGender(SurvivalEngine.SHOWCASE_PRESETS[cid], g);
      applySurvivorArmorAppearance(entry.rig, 'armor_nomad', cid, g, 1, false, app, 'none', false, true);
      const posX = entry.baseX;
      const posZ = entry.baseZ + (isSelected ? 0.55 : -0.15);
      entry.rig.root.position.set(posX, isSelected ? 0.14 : 0.06, posZ);
      entry.rig.root.scale.setScalar(isSelected ? 1.12 : 0.94);
      entry.ringMat.opacity = isSelected ? 0.95 : 0.25;
      entry.hitMesh.position.set(posX, 1.1, posZ);
    });
  }

  public setGraphicsQuality(quality: 'hd' | 'ultra') {
    this.graphicsQuality = quality;
    if (!this.renderer) return;
    const dpr = window.devicePixelRatio || 1;
    const targetPr = this.isSoftwareGl
      ? 1
      : quality === 'ultra'
        ? Math.min(Math.max(dpr, 1.5), 2.5)
        : Math.min(dpr, 1.5);
    this.renderer.setPixelRatio(targetPr);
    if (!this.isSoftwareGl && this.sunLight) {
      const sz = quality === 'ultra' ? 2048 : 1024;
      if (this.sunLight.shadow.mapSize.width !== sz) {
        this.sunLight.shadow.mapSize.set(sz, sz);
        this.sunLight.shadow.map?.dispose();
        this.sunLight.shadow.map = null;
      }
    }
    this.scene.environmentIntensity = quality === 'ultra' ? 1.48 : 1.1;
    this.showToast(
      quality === 'ultra'
        ? 'Gráficos HD Ultra (Alta Resolución) activados'
        : 'Gráficos HD Estándar activados',
    );
    this.emitHud();
  }

  public getGraphicsQuality(): 'hd' | 'ultra' {
    return this.graphicsQuality;
  }

  private hasWingsUnlocked(): boolean {
    const armor = ARMOR_CATALOG[this.saveData.equippedArmor];
    return Boolean(
      this.saveData.isAdmin ||
        this.saveData.vipTier === 'comandante' ||
        this.saveData.vipTier === 'leyenda' ||
        this.saveData.level >= 150 ||
        armor?.hasWings,
    );
  }

  private refreshSurvivorVisuals() {
    updateSurvivorEquippedWeapon(this.survivor, this.saveData.equippedWeapon);
    applySurvivorArmorAppearance(
      this.survivor,
      this.saveData.equippedArmor,
      this.saveData.heroClass,
      this.saveData.gender,
      this.saveData.level,
      this.saveData.isAdmin,
      this.saveData.appearance ?? DEFAULT_APPEARANCE,
      this.saveData.vipTier ?? 'none',
      Boolean(this.saveData.auraUnlocked),
    );
    applySurvivorHorseState(
      this.survivor,
      this.saveData.equippedHorse,
      Boolean(this.saveData.isMounted && !this.saveData.isFlying),
    );
  }

  private clearActiveMapObjects() {
    if (this.worldGroup) {
      this.scene.remove(this.worldGroup);
      disposeObjectHierarchy(this.worldGroup);
      this.worldGroup = null;
    }
    for (const n of this.resourceNodes) {
      this.scene.remove(n.mesh);
      disposeObjectHierarchy(n.mesh);
    }
    this.resourceNodes = [];

    for (const d of this.groundDrops) {
      this.scene.remove(d.mesh);
      disposeObjectHierarchy(d.mesh);
    }
    this.groundDrops = [];

    for (const e of this.enemies) {
      this.scene.remove(e.rig.root);
      disposeObjectHierarchy(e.rig.root);
    }
    this.enemies = [];

    for (const st of this.structures) {
      this.scene.remove(st.mesh);
      disposeObjectHierarchy(st.mesh);
    }
    this.structures = [];

    this.colliders = [];
    this.vendors = [];
    this.portals = [];
    this.beaconCoreMat = undefined;
    this.beaconLight = undefined;
  }

  private loadMapScene(mapId: MapId, spawnX: number, spawnZ: number) {
    this.clearActiveMapObjects();
    this.saveData.currentMap = mapId;
    this.saveData.x = spawnX;
    this.saveData.z = spawnZ;

    const built = buildMapWorld(mapId, this.textures);
    this.worldGroup = built.worldGroup;
    this.colliders = built.colliders;
    this.vendors = built.vendors;
    this.portals = built.portals;
    this.beaconCoreMat = built.beaconCoreMat;
    this.beaconLight = built.beaconLight;
    this.scene.add(this.worldGroup);

    if (mapId === 'yermo' && this.saveData.beaconRepaired) {
      this.applyBeaconRepairedVisuals();
    }

    this.worldBossTimer = 18;
    this.populateResourceNodes(mapId);
    this.populateEnemies(mapId);
    if (mapId === 'yermo') {
      this.restoreCampStructures();
    }

    this.survivor.root.position.set(
      spawnX,
      groundHeightAt(spawnX, spawnZ, mapId) + this.currentYOffset,
      spawnZ,
    );
    this.survivor.root.rotation.y = this.saveData.yaw;
    this.updateDayNightAtmosphere();
  }

  public teleportToMap(targetMap: MapId) {
    if (this.saveData.hp <= 0) return;
    const spawn =
      targetMap === 'yermo'
        ? { x: TOWN_POS.x + 2, z: TOWN_POS.z + 2 }
        : targetMap === 'ruinas_rojas'
          ? { x: 0, z: -6 }
          : { x: 0, z: 6 };
    this.loadMapScene(targetMap, spawn.x, spawn.z);
    this.spawnRingVfx(spawn.x, spawn.z, 0x38bdf8, 0.4, 4.2, 0.75);
    this.audio.playLevelUp();
    this.showToast(`Viajaste a ${MAP_CONFIGS[targetMap].name}`);
    this.persistSave();
    this.emitHud();
  }

  private buildDustField() {
    const count = 220;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 44;
      positions[i * 3 + 1] = Math.random() * 7 + 0.3;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 44;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({
      color: 0xd6bfa3,
      size: 0.11,
      transparent: true,
      opacity: 0.4,
      sizeAttenuation: true,
    });
    this.dustPoints = new THREE.Points(geo, mat);
    this.scene.add(this.dustPoints);
  }

  private populateResourceNodes(mapId: MapId) {
    let specs: [ResourceKind, number, number][] = [];

    if (mapId === 'yermo') {
      specs = [
        ['iron_vein', -7, 13],
        ['iron_vein', 8, 9],
        ['metal_vein', -15, -5],
        // Vetas de Hierro Oeste extra mining nodes (Nv.100-199)
        ['iron_vein', -32, 8],
        ['iron_vein', -38, -6],
        ['metal_vein', -44, -14],
        ['metal_vein', -40, 12],
        ['iron_vein', -50, -8],
        ['iron_vein', -56, -20],
        ['metal_vein', -48, 22],
        ['supply_crate', -44, -2],
        ['dead_tree', -33, -20],
        ['radio_wreck', -47, -25],
        ['dead_tree', 32, -14],
        ['metal_vein', 42, -24],
        ['berry_bush', 28, 20],
        ['radio_wreck', 45, -34],
        ['iron_vein', 10, -34],
      ];
    } else if (mapId === 'ruinas_rojas') {
      specs = [
        ['iron_vein', -12, 8],
        ['metal_vein', 14, 10],
        ['metal_vein', -22, -16],
        ['metal_vein', 24, -18],
        ['iron_vein', 30, 20],
        ['supply_crate', -10, 4],
        ['supply_crate', 16, 12],
        ['scrap_pile', -14, -20],
        ['water_barrel', 8, 16],
        ['berry_bush', 14, -22],
        ['dead_tree', -28, -4],
      ];
    } else {
      specs = [
        ['metal_vein', -14, 10],
        ['metal_vein', 18, -12],
        ['iron_vein', -28, -18],
        ['metal_vein', 28, 22],
        ['metal_vein', -8, -32],
        ['supply_crate', -12, 8],
        ['supply_crate', 18, -14],
        ['scrap_pile', -16, -24],
        ['water_barrel', 10, 18],
        ['berry_bush', -20, 20],
      ];
    }

    specs.forEach(([kind, x, z], i) => {
      const mesh = buildResourceNodeMesh(kind, this.textures);
      mesh.position.set(x, groundHeightAt(x, z, mapId), z);
      mesh.rotation.y = (i * 1.37) % (Math.PI * 2);
      this.scene.add(mesh);
      this.resourceNodes.push({
        id: `node_${mapId}_${i}`,
        kind,
        x,
        z,
        mesh,
        depleted: false,
        respawnTimer: 0,
      });
    });
  }

  private populateEnemies(mapId: MapId) {
    type SpawnSpec = {
      name: string;
      level: number;
      shape: 'beast' | 'warrior' | 'boss';
      kingdom?: KingdomId;
      colorHex: number;
      scale: number;
      hp: number;
      dmg: number;
      speed: number;
      coins: number;
      xp: number;
      x: number;
      z: number;
    };

    let spawns: SpawnSpec[] = [];

    if (mapId === 'yermo') {
      spawns = [
        // ZONA 1: Nv.1 - 99 Afueras de Ciudad de Hierro (5,000 - 15,000 M/h)
        { name: 'Lobo Ceniza', level: 2, shape: 'beast', colorHex: 0x57534e, scale: 0.96, hp: 32, dmg: 3, speed: 3.5, coins: 35, xp: 48, x: 16, z: 20 },
        { name: 'Lobo Ceniza', level: 6, shape: 'beast', colorHex: 0x57534e, scale: 0.98, hp: 46, dmg: 4, speed: 3.6, coins: 45, xp: 65, x: -12, z: -18 },
        { name: 'Bestia del Cañón', level: 14, shape: 'beast', colorHex: 0x78350f, scale: 1.04, hp: 74, dmg: 7, speed: 3.8, coins: 65, xp: 95, x: 30, z: -16 },
        { name: 'Cazador Salvaje', level: 24, shape: 'beast', colorHex: 0x44403c, scale: 1.04, hp: 112, dmg: 9, speed: 3.9, coins: 85, xp: 130, x: 4, z: -32 },
        { name: 'Guerrero del Fuego', level: 32, shape: 'warrior', kingdom: 'fuego', colorHex: 0xef4444, scale: 1.02, hp: 145, dmg: 12, speed: 3.8, coins: 105, xp: 165, x: 38, z: -24 },
        { name: 'Centinela de Tierra', level: 42, shape: 'warrior', kingdom: 'tierra', colorHex: 0x22c55e, scale: 1.02, hp: 195, dmg: 15, speed: 3.7, coins: 125, xp: 205, x: -4, z: 28 },
        { name: 'Lancero del Aire', level: 55, shape: 'warrior', kingdom: 'aire', colorHex: 0xeab308, scale: 1.04, hp: 250, dmg: 18, speed: 4.1, coins: 148, xp: 255, x: 26, z: 36 },
        { name: 'Alfa del Yermo', level: 75, shape: 'boss', colorHex: 0xb91c1c, scale: 1.22, hp: 380, dmg: 24, speed: 4.1, coins: 195, xp: 390, x: 24, z: -44 },
        { name: 'Guardia Carmesí 2x', level: 68, shape: 'warrior', colorHex: 0xbe123c, scale: 1.15, hp: 340, dmg: 24, speed: 4.4, coins: 175, xp: 360, x: 54, z: -4 },
        { name: 'Coloso de Mina PvP', level: 88, shape: 'boss', colorHex: 0xdc2626, scale: 1.32, hp: 520, dmg: 32, speed: 4.5, coins: 260, xp: 620, x: 58, z: 2 },
        // ZONA 2: Nv.100 - 199 Vetas de Hierro Oeste (x < -28, 25,000 - 50,000 M/h)
        { name: 'Guardia de Vetas', level: 112, shape: 'warrior', kingdom: 'agua', colorHex: 0x0ea5e9, scale: 1.1, hp: 620, dmg: 36, speed: 4.3, coins: 310, xp: 920, x: -38, z: -14 },
        { name: 'Golem de Hierro Oeste', level: 145, shape: 'beast', colorHex: 0x64748b, scale: 1.22, hp: 840, dmg: 44, speed: 4.2, coins: 395, xp: 1320, x: -46, z: 12 },
        { name: 'Señor de la Mina Oeste', level: 185, shape: 'boss', colorHex: 0xb45309, scale: 1.35, hp: 1180, dmg: 56, speed: 4.4, coins: 510, xp: 1950, x: -54, z: -22 },
      ];
    } else if (mapId === 'ruinas_rojas') {
      // ZONA 3: Nv.200 - 299 Ruinas Antiguas (Zona Party) (80,000 - 150,000 M/h)
      spawns = [
        { name: 'Sabueso de Ruinas', level: 205, shape: 'beast', colorHex: 0xc2410c, scale: 1.16, hp: 1380, dmg: 64, speed: 4.7, coins: 680, xp: 2450, x: -16, z: 14 },
        { name: 'Espectro del Altar', level: 225, shape: 'beast', colorHex: 0x9a3412, scale: 1.18, hp: 1580, dmg: 74, speed: 4.8, coins: 780, xp: 2950, x: 20, z: 18 },
        { name: 'Campeón del Fuego', level: 245, shape: 'warrior', kingdom: 'fuego', colorHex: 0xdc2626, scale: 1.16, hp: 1820, dmg: 84, speed: 4.7, coins: 890, xp: 3450, x: -24, z: -22 },
        { name: 'Paladín del Aire', level: 265, shape: 'warrior', kingdom: 'aire', colorHex: 0xeab308, scale: 1.18, hp: 2050, dmg: 94, speed: 4.8, coins: 1020, xp: 3950, x: 28, z: -12 },
        { name: 'Guardián de Acero Oscuro', level: 282, shape: 'beast', colorHex: 0x7f1d1d, scale: 1.24, hp: 2350, dmg: 106, speed: 4.9, coins: 1180, xp: 4550, x: 4, z: 34 },
        { name: 'Titán de las Ruinas', level: 295, shape: 'boss', colorHex: 0xf97316, scale: 1.44, hp: 2950, dmg: 122, speed: 4.9, coins: 1480, xp: 5800, x: 30, z: -38 },
      ];
    } else {
      // ZONA 4: Nv.300 - 400 Abismo de Guerra (Zona PvP) (250,000 - 500,000+ M/h)
      spawns = [
        { name: 'Lobo del Abismo', level: 308, shape: 'beast', colorHex: 0x38bdf8, scale: 1.22, hp: 2850, dmg: 124, speed: 5.1, coins: 1350, xp: 5400, x: -18, z: -14 },
        { name: 'Caballero Abisal', level: 332, shape: 'warrior', kingdom: 'agua', colorHex: 0x0284c7, scale: 1.24, hp: 3300, dmg: 138, speed: 5.0, coins: 1620, xp: 6400, x: -28, z: 22 },
        { name: 'Coloso de Mitrilo', level: 356, shape: 'warrior', kingdom: 'tierra', colorHex: 0x16a34a, scale: 1.28, hp: 3850, dmg: 152, speed: 5.0, coins: 1920, xp: 7600, x: 28, z: 24 },
        { name: 'Sombra de Guerra', level: 380, shape: 'warrior', kingdom: 'fuego', colorHex: 0xe11d48, scale: 1.32, hp: 4450, dmg: 168, speed: 5.1, coins: 2280, xp: 8900, x: 0, z: -36 },
        { name: 'Emperador Dragón', level: 400, shape: 'boss', colorHex: 0xfbbf24, scale: 1.56, hp: 5600, dmg: 192, speed: 5.2, coins: 2950, xp: 11800, x: 0, z: -56 },
      ];
    }

    spawns.forEach((sp, idx) => {
      const rig = buildEnemyRig(sp.shape, sp.colorHex, sp.scale);
      rig.root.position.set(sp.x, groundHeightAt(sp.x, sp.z, mapId), sp.z);
      this.scene.add(rig.root);
      this.enemies.push({
        id: `enemy_${mapId}_${idx}`,
        name: sp.name,
        level: sp.level,
        shape: sp.shape,
        isBoss: sp.shape === 'boss',
        isWorldBoss: false,
        kingdom: sp.kingdom,
        homeX: sp.x,
        homeZ: sp.z,
        x: sp.x,
        z: sp.z,
        yaw: Math.random() * Math.PI * 2,
        hp: sp.hp,
        maxHp: sp.hp,
        damage: sp.dmg,
        speed: sp.speed,
        coinReward: sp.coins,
        xpReward: sp.xp,
        rig,
        alive: true,
        respawnTimer: 0,
        attackCooldown: 0,
        hitFlashTimer: 0,
        animPhase: idx * 1.1,
        patrolAngle: idx * 0.9,
      });
    });
  }

  private spawnWorldBoss(mapId: MapId) {
    if (this.enemies.some((e) => e.isWorldBoss && e.alive)) return;

    const cfg =
      mapId === 'yermo'
        ? { name: 'Coloso Sangriento (Jefe Mundial)', level: 65, colorHex: 0xe11d48, hp: 1400, dmg: 32, coins: 650, xp: 1300, x: PVP_DOUBLE_ZONE.x, z: PVP_DOUBLE_ZONE.z }
        : mapId === 'ruinas_rojas'
          ? { name: 'Señor Volcánico (Jefe Mundial)', level: 120, colorHex: 0xf97316, hp: 2800, dmg: 58, coins: 1200, xp: 2600, x: 26, z: -32 }
          : { name: 'Leviatán del Abismo (Jefe Mundial)', level: 350, colorHex: 0xa855f7, hp: 6200, dmg: 140, coins: 2600, xp: 8500, x: 0, z: -48 };

    const rig = buildEnemyRig('boss', cfg.colorHex, 1.85);
    rig.root.position.set(cfg.x, groundHeightAt(cfg.x, cfg.z, mapId), cfg.z);
    this.scene.add(rig.root);

    this.enemies.push({
      id: `worldboss_${mapId}_${Date.now()}`,
      name: cfg.name,
      level: cfg.level,
      shape: 'boss',
      isBoss: true,
      isWorldBoss: true,
      homeX: cfg.x,
      homeZ: cfg.z,
      x: cfg.x,
      z: cfg.z,
      yaw: 0,
      hp: cfg.hp,
      maxHp: cfg.hp,
      damage: cfg.dmg,
      speed: 4.5,
      coinReward: cfg.coins,
      xpReward: cfg.xp,
      rig,
      alive: true,
      respawnTimer: 0,
      attackCooldown: 0,
      hitFlashTimer: 0,
      animPhase: 0,
      patrolAngle: 0,
    });
    this.spawnRingVfx(cfg.x, cfg.z, cfg.colorHex, 1.0, 9.5, 1.0);
    this.showToast(`¡APARECIÓ JEFE MUNDIAL: ${cfg.name} (Forma Party para botín extra)!`);
  }

  private restoreCampStructures() {
    for (const s of this.saveData.structures) {
      const built = buildCampStructureMesh(s.type, this.textures);
      built.group.position.set(s.x, groundHeightAt(s.x, s.z, 'yermo'), s.z);
      this.scene.add(built.group);
      this.structures.push({
        data: s,
        mesh: built.group,
        fireLight: built.fireLight,
        flameGroup: built.flameGroup,
      });
    }
  }

  private applyBeaconRepairedVisuals() {
    if (!this.beaconCoreMat || !this.beaconLight) return;
    this.beaconCoreMat.color.setHex(0x22d3ee);
    this.beaconCoreMat.emissive.setHex(0x06b6d4);
    this.beaconCoreMat.emissiveIntensity = 2.0;
    this.beaconLight.color.setHex(0x22d3ee);
    this.beaconLight.intensity = 2.6;
  }

  private spawnRingVfx(
    x: number,
    z: number,
    colorHex: number,
    startScale: number,
    endScale: number,
    duration: number,
  ) {
    const geo = new THREE.RingGeometry(0.62, 1.0, 24);
    geo.rotateX(-Math.PI / 2);
    const mat = new THREE.MeshBasicMaterial({
      color: colorHex,
      transparent: true,
      opacity: 0.88,
      side: THREE.DoubleSide,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(x, groundHeightAt(x, z, this.saveData.currentMap) + 0.16 + this.currentYOffset, z);
    mesh.scale.setScalar(startScale);
    this.scene.add(mesh);
    this.activeVfx.push({
      mesh,
      mat,
      age: 0,
      duration,
      startScale,
      endScale,
    });
  }

  private spawnSlashArcVfx(colorHex: number, scale = 1.6) {
    const geo = new THREE.RingGeometry(0.9, 1.35, 16, 1, -Math.PI * 0.45, Math.PI * 0.9);
    geo.rotateX(-Math.PI / 2);
    const mat = new THREE.MeshBasicMaterial({
      color: colorHex,
      transparent: true,
      opacity: 0.85,
      side: THREE.DoubleSide,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(
      this.saveData.x,
      groundHeightAt(this.saveData.x, this.saveData.z, this.saveData.currentMap) + 1.15 + this.currentYOffset,
      this.saveData.z,
    );
    mesh.rotation.y = this.saveData.yaw - Math.PI / 2;
    mesh.scale.setScalar(scale * 0.7);
    this.scene.add(mesh);
    this.activeVfx.push({
      mesh,
      mat,
      age: 0,
      duration: 0.22,
      startScale: scale * 0.7,
      endScale: scale * 1.25,
    });
  }

  private spawnGroundDrop(params: {
    label: string;
    kind: 'armor' | 'item' | 'coins';
    armorId?: ArmorId;
    itemId?: ItemId;
    qty?: number;
    coins?: number;
    x: number;
    z: number;
    accentHex: number;
  }) {
    const mesh = buildGroundDropMesh(params.kind, params.accentHex);
    mesh.position.set(params.x, groundHeightAt(params.x, params.z, this.saveData.currentMap), params.z);
    this.scene.add(mesh);
    this.groundDrops.push({
      id: `drop_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      label: params.label,
      kind: params.kind,
      armorId: params.armorId,
      itemId: params.itemId,
      qty: params.qty,
      coins: params.coins,
      x: params.x,
      z: params.z,
      age: 0,
      mesh,
    });
  }

  private pickupGroundDrop(drop: GroundDropEntity) {
    this.scene.remove(drop.mesh);
    disposeObjectHierarchy(drop.mesh);
    this.groundDrops = this.groundDrops.filter((d) => d.id !== drop.id);

    if (drop.kind === 'armor' && drop.armorId) {
      const armor = ARMOR_CATALOG[drop.armorId];
      if (!this.saveData.ownedArmors.includes(drop.armorId)) {
        this.saveData.ownedArmors.push(drop.armorId);
      }
      if (!this.saveData.vaultArmors.includes(drop.armorId)) {
        this.saveData.vaultArmors.push(drop.armorId);
      }
      if (this.saveData.level >= armor.reqLevel && armor.defense > ARMOR_CATALOG[this.saveData.equippedArmor].defense) {
        this.saveData.equippedArmor = drop.armorId;
        this.refreshSurvivorVisuals();
      }
      this.audio.playLevelUp();
      this.showToast(`¡Recogiste del suelo: ${armor.name}!`);
    } else if (drop.kind === 'coins' && drop.coins) {
      this.saveData.coins += drop.coins;
      this.audio.playGather();
      this.showToast(`+${drop.coins} Yuanes recogidos`);
    } else if (drop.kind === 'item' && drop.itemId) {
      const qty = drop.qty ?? 1;
      this.addItem(drop.itemId, qty);
      this.audio.playGather();
      this.showToast(`Recogiste ${qty}x ${ITEM_CATALOG[drop.itemId].name}`);
    }

    this.persistSave();
    this.emitHud();
  }

  public startOrResume() {
    this.gameActive = true;
    this.survivor.root.visible = true;
    this.showcaseGroup.visible = false;
    this.audio.unlock();
    this.emitHud();
  }

  public showCreationShowcase() {
    this.gameActive = false;
    this.exitPointerLock();
    this.survivor.root.visible = false;
    this.positionShowcaseGroup();
    this.refreshShowcaseVisuals();
    this.showcaseGroup.visible = true;
    this.emitHud();
  }

  public applyAccountProfile(opts: {
    playerName: string;
    gender: Gender;
    heroClass: HeroClassId;
    kingdom?: KingdomId;
    appearance?: CharacterAppearance;
    isAdmin: boolean;
    savedData?: PlayerProgressSave | null;
  }) {
    if (opts.savedData) {
      this.saveData = this.normalizeSave(opts.savedData);
    }

    this.saveData.playerName = opts.playerName.trim() || this.saveData.playerName || 'Guerrero';
    this.saveData.gender = opts.gender;
    this.saveData.heroClass = normalizeHeroClass(opts.heroClass);
    this.saveData.appearance = sanitizeAppearanceForGender(
      opts.savedData?.appearance ?? opts.appearance,
      this.saveData.gender,
    );
    this.saveData.kingdom =
      opts.savedData?.kingdom && opts.savedData.kingdom in KINGDOMS
        ? opts.savedData.kingdom
        : opts.kingdom && opts.kingdom in KINGDOMS
          ? opts.kingdom
          : this.saveData.kingdom || 'tierra';
    this.saveData.isAdmin = opts.isAdmin;

    if (!opts.savedData && !opts.isAdmin && this.saveData.currentMap === 'yermo') {
      const kDef = KINGDOMS[this.saveData.kingdom] || KINGDOMS.tierra;
      this.saveData.x = kDef.spawnX;
      this.saveData.z = kDef.spawnZ + 3;
    }

    if (opts.isAdmin) {
      this.saveData.level = 400;
      this.saveData.vipTier = 'leyenda';
      this.saveData.chatTitle = '[Admin]';
      this.saveData.auraUnlocked = true;
      this.saveData.hasClanLicense = true;
      this.saveData.extraVaultSlots = true;
      this.saveData.coins = Math.max(this.saveData.coins, 999999);
      this.saveData.ownedArmors = [...TIERED_ARMORS_ORDER];
      this.saveData.vaultArmors = [...TIERED_ARMORS_ORDER];
      this.saveData.vaultWeapons = [...TIERED_WEAPONS_ORDER];
      this.saveData.equippedArmor = 'armor_soberano_400';
      this.saveData.equippedWeapon = 'sovereign_excalibur';
      this.saveData.weaponUpgrade = 10;
      this.saveData.armorUpgrade = 10;
      this.saveData.weaponDurability = 100;
      this.saveData.armorDurability = 100;
      this.saveData.ownedHorses = ['horse_brown', 'horse_white', 'horse_warlord'];
      this.saveData.equippedHorse = 'horse_warlord';
      this.saveData.isFlying = true;
      this.saveData.isMounted = false;
      this.saveData.martialRanks = emptyMartialRanks(5);
      this.saveData.skills = { vigor: 25, survival: 20, combat: 40 };
      this.saveData.hp = this.getMaxHp();
      this.saveData.stamina = this.getMaxStamina();
      this.saveData.hunger = 100;
      this.saveData.thirst = 100;
      this.saveData.warmth = 100;
      for (const wId of TIERED_WEAPONS_ORDER) {
        if (this.getItemQty(wId) <= 0) this.addItem(wId, 1);
      }
      if (this.getItemQty('miner_pickaxe') <= 0) this.addItem('miner_pickaxe', 1);
      this.showToast('¡Bienvenido Administrador! Equipo Supremo y control total activos.');
    } else {
      this.saveData.isFlying = false;
      if (!opts.savedData) {
        const starterW = getStarterWeaponForClass(this.saveData.heroClass);
        if (this.getItemQty(starterW) <= 0) {
          this.addItem(starterW, 1);
        }
        this.saveData.equippedWeapon = starterW;
      }
    }

    this.ensureDailyContracts();
    this.refreshSurvivorVisuals();
    this.refreshShowcaseVisuals();
    this.loadMapScene(this.saveData.currentMap, this.saveData.x, this.saveData.z);
    this.persistSave(true);
    this.emitHud();
  }

  public syncCloudAccountDoc(acc: {
    level: number;
    coins: number;
    equippedArmor: string;
    equippedWeapon: string;
    vipTier?: string;
    saveJson?: string;
  }) {
    if (!this.gameActive || this.saveData.isAdmin) return;
    const tierChanged = Boolean(acc.vipTier && acc.vipTier !== this.saveData.vipTier);
    if (!tierChanged && acc.level <= this.saveData.level && acc.coins <= this.saveData.coins) return;
    if (acc.saveJson) {
      try {
        const parsed = JSON.parse(acc.saveJson) as Partial<PlayerProgressSave>;
        const next = this.normalizeSave(parsed);
        next.x = this.saveData.x;
        next.z = this.saveData.z;
        next.currentMap = this.saveData.currentMap;
        this.saveData = next;
        this.saveData.hp = Math.max(this.saveData.hp, this.getMaxHp());
        this.refreshSurvivorVisuals();
        this.showToast(`¡Pack activado! Cuenta actualizada a Nivel ${this.saveData.level}`);
        this.persistSave(false);
        this.emitHud();
      } catch {
        // Ignore invalid json
      }
    }
  }

  public setPartyCount(count: number) {
    this.partyCount = Math.max(1, Math.floor(count));
  }

  public setKingdom(kingdom: KingdomId) {
    if (!(kingdom in KINGDOMS)) return;
    this.saveData.kingdom = kingdom;
    this.refreshSurvivorVisuals();
    this.refreshShowcaseVisuals();
    this.saveData.hp = Math.min(this.getMaxHp(), this.saveData.hp);
    this.audio.playCraft();
    this.showToast(`Reino elegido: ${KINGDOMS[kingdom].name} (${KINGDOMS[kingdom].motto})`);
    this.persistSave();
    this.emitHud();
  }

  public setHeroClass(heroClass: HeroClassId) {
    if (!(heroClass in HERO_CLASSES)) return;
    this.saveData.heroClass = heroClass;
    if (!this.gameActive) {
      this.saveData.equippedWeapon = getStarterWeaponForClass(heroClass);
    }
    this.refreshSurvivorVisuals();
    this.refreshShowcaseVisuals();
    this.saveData.hp = Math.min(this.getMaxHp(), this.saveData.hp);
    this.audio.playCraft();
    this.showToast(`Clase seleccionada: ${HERO_CLASSES[heroClass].name}`);
    this.persistSave();
    this.emitHud();
  }

  public setGender(gender: Gender) {
    this.saveData.gender = gender;
    this.saveData.appearance = sanitizeAppearanceForGender(this.saveData.appearance, gender);
    this.refreshSurvivorVisuals();
    this.refreshShowcaseVisuals();
    this.audio.playCraft();
    this.persistSave();
    this.emitHud();
  }

  public setAppearance(partial: Partial<CharacterAppearance>) {
    this.saveData.appearance = sanitizeAppearanceForGender(
      {
        ...(this.saveData.appearance ?? getDefaultAppearanceForGender(this.saveData.gender)),
        ...partial,
      },
      this.saveData.gender,
    );
    this.refreshSurvivorVisuals();
    this.refreshShowcaseVisuals();
    this.persistSave();
    this.emitHud();
  }

  public setShowcaseViewMode(mode: 'focused' | 'closeup' | 'lineup', panelExpanded: boolean) {
    this.showcaseViewMode = mode;
    this.showcasePanelExpanded = panelExpanded;
    if (mode === 'closeup') {
      this.showcaseZoomOffset = THREE.MathUtils.clamp(this.showcaseZoomOffset, -0.45, 1.4);
    } else if (mode === 'focused') {
      this.showcaseZoomOffset = THREE.MathUtils.clamp(this.showcaseZoomOffset, -1.0, 2.8);
    }
  }

  public setClanName(clanName: string, chargeCost = true) {
    const clean = clanName.trim().slice(0, 32);
    if (!clean) return;
    const isFree = this.saveData.isAdmin || Boolean(this.saveData.hasClanLicense);
    if (chargeCost && !isFree && clean !== this.saveData.clanName) {
      if (this.saveData.coins < CLAN_CREATION_COST) {
        this.showToast(`Crear o cambiar Clan cuesta ${CLAN_CREATION_COST} Yuanes`);
        return;
      }
      this.saveData.coins -= CLAN_CREATION_COST;
      this.showToast(`Clan <${clean}> fundado (-${CLAN_CREATION_COST} Y)`);
    } else {
      this.showToast(`Clan actualizado: <${clean}>${isFree ? ' (Permiso de Clan)' : ''}`);
    }
    this.saveData.clanName = clean;
    this.audio.playLevelUp();
    this.persistSave(true);
    this.emitHud();
  }

  public repairEquipment() {
    const missingW = Math.max(0, 100 - Math.round(this.saveData.weaponDurability));
    const missingA = Math.max(0, 100 - Math.round(this.saveData.armorDurability));
    const totalMissing = missingW + missingA;
    if (totalMissing <= 0) {
      this.showToast('Tu arma y armadura ya están al 100% de durabilidad.');
      return;
    }
    const cost = this.saveData.isAdmin ? 0 : totalMissing * REPAIR_COST_PER_POINT;
    if (this.saveData.coins < cost) {
      this.showToast(`Necesitas ${cost} Yuanes para reparar tu equipo`);
      return;
    }
    this.saveData.coins -= cost;
    this.saveData.weaponDurability = 100;
    this.saveData.armorDurability = 100;
    this.audio.playCraft();
    this.showToast(cost > 0 ? `Equipo reparado al 100% (-${cost} Y)` : 'Equipo reparado al 100%');
    this.persistSave(true);
    this.emitHud();
  }

  public upgradeEquippedItem(slot: 'weapon' | 'armor', useScroll = false) {
    const curPlus = slot === 'weapon' ? this.saveData.weaponUpgrade : this.saveData.armorUpgrade;
    const spec = getUpgradeSpec(curPlus);
    if (!spec) {
      this.showToast('¡Equipo ya está en +10 Máximo!');
      return;
    }
    if (!this.saveData.isAdmin && this.saveData.coins < spec.coins) {
      this.showToast(`Faltan Yuanes (requiere ${spec.coins} Y)`);
      return;
    }
    for (const mat of spec.materials) {
      if (!this.saveData.isAdmin && this.getItemQty(mat.itemId) < mat.qty) {
        this.showToast(`Falta ${mat.qty}x ${ITEM_CATALOG[mat.itemId].name}`);
        return;
      }
    }
    const scrollApplied = useScroll && this.getItemQty('upgrade_scroll') > 0;
    if (!this.saveData.isAdmin) {
      this.saveData.coins -= spec.coins;
      for (const mat of spec.materials) {
        this.removeItem(mat.itemId, mat.qty);
      }
      if (scrollApplied) {
        this.removeItem('upgrade_scroll', 1);
      }
    }

    const rate = Math.min(1, spec.successRate + (scrollApplied ? 0.35 : 0));
    const ok = this.saveData.isAdmin || Math.random() <= rate;
    if (ok) {
      if (slot === 'weapon') this.saveData.weaponUpgrade = spec.nextLevel;
      else this.saveData.armorUpgrade = spec.nextLevel;
      this.audio.playLevelUp();
      this.spawnRingVfx(this.saveData.x, this.saveData.z, 0xfbbf24, 0.5, 3.4, 0.6);
      this.showToast(
        `¡ÉXITO DE FORJA! ${slot === 'weapon' ? 'Arma' : 'Armadura'} subida a +${spec.nextLevel} (+${Math.round(spec.nextLevel * UPGRADE_STAT_STEP * 100)}%)${scrollApplied ? ' [Elixir Weapon +35%]' : ''}`,
      );
    } else {
      this.audio.playHurt();
      this.showToast(`La forja a +${spec.nextLevel} falló (materiales y Yuanes consumidos, el equipo se conserva).`);
    }
    this.persistSave(true);
    this.emitHud();
  }

  public depositToPersonalVault(itemId: ItemId) {
    const qty = this.getItemQty(itemId);
    if (qty <= 0) return;
    if (itemId === this.saveData.equippedWeapon && qty === 1) {
      this.showToast('No puedes guardar tu única arma equipada.');
      return;
    }
    const maxSlots = this.saveData.extraVaultSlots || this.saveData.isAdmin ? 30 : 12;
    const vault = this.saveData.personalVault ?? [];
    const existing = vault.find((v) => v.itemId === itemId);
    if (!existing && vault.length >= maxSlots) {
      this.showToast(`Baúl personal lleno (${maxSlots}/${maxSlots}). Pack Leyenda amplía a 30 espacios.`);
      return;
    }
    this.removeItem(itemId, 1);
    if (existing) {
      existing.qty += 1;
    } else {
      vault.push({ itemId, qty: 1 });
    }
    this.saveData.personalVault = vault;
    this.audio.playGather();
    this.showToast(`Guardado 1x ${ITEM_CATALOG[itemId].shortName} en tu Baúl Personal`);
    this.persistSave(true);
    this.emitHud();
  }

  public withdrawFromPersonalVault(itemId: ItemId) {
    const vault = this.saveData.personalVault ?? [];
    const existing = vault.find((v) => v.itemId === itemId);
    if (!existing || existing.qty <= 0) return;
    existing.qty -= 1;
    if (existing.qty <= 0) {
      this.saveData.personalVault = vault.filter((v) => v.itemId !== itemId);
    }
    this.addItem(itemId, 1);
    this.audio.playGather();
    this.showToast(`Retirado 1x ${ITEM_CATALOG[itemId].shortName} del Baúl Personal`);
    this.persistSave(true);
    this.emitHud();
  }

  public openBossChest() {
    if (this.getItemQty('boss_chest') <= 0) return;
    this.removeItem('boss_chest', 1);
    const coins = 450 + Math.floor(Math.random() * 451);
    const mithril = 3 + Math.floor(Math.random() * 4);
    const essence = 2 + Math.floor(Math.random() * 3);
    const crest = 1 + (Math.random() < 0.45 ? 1 : 0);
    this.saveData.coins += coins;
    this.addItem('mithril_ore', mithril);
    this.addItem('dark_essence', essence);
    this.addItem('war_crest', crest);
    this.audio.playLevelUp();
    this.spawnRingVfx(this.saveData.x, this.saveData.z, 0xfbbf24, 0.6, 4.0, 0.7);
    this.showToast(
      `¡Cofre de Jefe abierto! +${coins} Y · +${mithril} Mitrilo · +${essence} Esencia · +${crest} Emblema`,
    );
    this.persistSave(true);
    this.emitHud();
  }

  private ensureDailyContracts() {
    if (this.saveData.contractsDay !== this.saveData.dayCount || !this.saveData.dailyContracts?.length) {
      this.saveData.contractsDay = this.saveData.dayCount;
      this.saveData.dailyContracts = createDailyContracts();
    }
  }

  private advanceDailyContract(kind: DailyContractState['kind'], amount = 1) {
    this.ensureDailyContracts();
    for (const c of this.saveData.dailyContracts) {
      if (c.kind === kind && !c.claimed) {
        c.progress = Math.min(c.target, c.progress + amount);
      }
    }
  }

  public claimDailyContract(contractId: string) {
    this.ensureDailyContracts();
    const contract = this.saveData.dailyContracts.find((c) => c.id === contractId);
    if (!contract || contract.claimed || contract.progress < contract.target) return;
    contract.claimed = true;
    this.saveData.coins += contract.rewardCoins;
    this.grantXp(contract.rewardXp);
    this.audio.playLevelUp();
    this.showToast(`¡Contrato cobrado! +${contract.rewardCoins} Y y +${contract.rewardXp} XP`);
    this.persistSave(true);
    this.emitHud();
  }

  public toggleFlight() {
    if (!this.hasWingsUnlocked()) {
      this.showToast('Desbloquea alas en Nv.150+ o cuenta Admin Nv.400');
      return;
    }
    this.saveData.isFlying = !this.saveData.isFlying;
    if (this.saveData.isFlying) {
      this.saveData.isMounted = false;
    }
    this.refreshSurvivorVisuals();
    this.audio.playLevelUp();
    this.showToast(
      this.saveData.isFlying
        ? 'Vuelo Alado activado: deslízate rápido por el aire'
        : 'Aterrizaje activado',
    );
    this.persistSave();
    this.emitHud();
  }

  public buyOrEquipHorse(horseId: Exclude<HorseId, 'none'>) {
    const horse = HORSE_CATALOG[horseId];
    if (!horse) return;

    if (this.saveData.ownedHorses.includes(horseId)) {
      this.saveData.equippedHorse = horseId;
      this.saveData.isMounted = true;
      this.saveData.isFlying = false;
      this.refreshSurvivorVisuals();
      this.audio.playCraft();
      this.showToast(`Montaste: ${horse.name}`);
      this.persistSave(true);
      this.emitHud();
      return;
    }

    if (!this.saveData.isAdmin && this.saveData.level < horse.reqLevel) {
      this.showToast(`Requiere Nivel ${horse.reqLevel}`);
      return;
    }
    if (this.saveData.coins < horse.price) {
      this.showToast(`Faltan Yuanes (cuesta ${horse.price} Y)`);
      return;
    }

    this.saveData.coins -= horse.price;
    this.saveData.ownedHorses.push(horseId);
    this.saveData.equippedHorse = horseId;
    this.saveData.isMounted = true;
    this.saveData.isFlying = false;
    this.refreshSurvivorVisuals();
    this.audio.playLevelUp();
    this.spawnRingVfx(this.saveData.x, this.saveData.z, 0xf59e0b, 0.5, 3.2, 0.55);
    this.showToast(`¡Compraste y montaste: ${horse.name}! [Tecla H]`);
    this.persistSave(true);
    this.emitHud();
  }

  public toggleMount() {
    if (this.saveData.hp <= 0) return;
    if (this.saveData.equippedHorse === 'none' || this.saveData.ownedHorses.length === 0) {
      this.showToast('Compra un caballo primero en el Establo de Ciudad WarCity');
      return;
    }
    this.saveData.isMounted = !this.saveData.isMounted;
    if (this.saveData.isMounted) {
      this.saveData.isFlying = false;
    }
    this.refreshSurvivorVisuals();
    this.audio.playCraft();
    const horse = HORSE_CATALOG[this.saveData.equippedHorse];
    this.showToast(
      this.saveData.isMounted && horse
        ? `Caballo montado: ${horse.shortName} (+${Math.round((horse.speedMult - 1) * 100)}% Vel.)`
        : 'Desmontaste del caballo',
    );
    this.persistSave();
    this.emitHud();
  }

  public showPlayerSpeechBubble(text: string) {
    const clean = text.trim().slice(0, 90);
    if (!clean || !this.survivor) return;
    if (this.localSpeechSprite) {
      this.survivor.root.remove(this.localSpeechSprite);
      this.localSpeechSprite.material.map?.dispose();
      this.localSpeechSprite.material.dispose();
      this.localSpeechSprite = null;
    }
    const sprite = buildSpeechBubbleSprite(clean);
    sprite.position.set(0, 2.75, 0);
    this.survivor.root.add(sprite);
    this.localSpeechSprite = sprite;
    this.localSpeechTimer = 7.0;
    this.lastSpeechText = clean;
    this.lastSpeechAt = Date.now();
  }

  public getRecentSpeech(): { text: string; at: number } {
    if (!this.lastSpeechText || Date.now() - this.lastSpeechAt > 7500) {
      return { text: '', at: 0 };
    }
    return { text: this.lastSpeechText, at: this.lastSpeechAt };
  }

  public spendYuanes(amount: number, reason?: string): boolean {
    const clean = Math.max(0, Math.round(amount));
    if (clean <= 0) return false;
    if (this.saveData.coins < clean) {
      this.showToast(`Necesitas ${clean} Yuanes disponibles`);
      return false;
    }
    this.saveData.coins -= clean;
    if (reason) this.showToast(reason);
    this.persistSave(true);
    this.emitHud();
    return true;
  }

  public refundYuanes(amount: number, reason?: string) {
    const clean = Math.max(0, Math.round(amount));
    if (clean <= 0) return;
    this.saveData.coins += clean;
    if (reason) this.showToast(reason);
    this.persistSave(true);
    this.emitHud();
  }

  public applyTradeTransfer(deltaCoins: number, addItemId?: ItemId, removeItemId?: ItemId) {
    this.saveData.coins = Math.max(0, this.saveData.coins + Math.round(deltaCoins));
    if (addItemId && addItemId in ITEM_CATALOG) this.addItem(addItemId, 1);
    if (removeItemId && removeItemId in ITEM_CATALOG) this.removeItem(removeItemId, 1);
    this.persistSave(true);
    this.emitHud();
  }

  public syncRemotePlayers(players: RemotePlayerState[], selfUid: string | null) {
    const activeIds = new Set<string>();
    for (const p of players) {
      if (selfUid && p.uid === selfUid) continue;
      if (p.mapId !== this.saveData.currentMap) continue;
      activeIds.add(p.uid);

      let entity = this.remoteAvatars.get(p.uid);
      const pKingdom: KingdomId = p.kingdom && p.kingdom in KINGDOMS ? p.kingdom : 'tierra';
      if (!entity) {
        const rig = buildSurvivorRig(this.textures);
        const remoteVip = p.vipTier ?? 'none';
        const remoteAura = Boolean(remoteVip && remoteVip !== 'iniciado' && remoteVip !== 'none');
        applySurvivorArmorAppearance(
          rig,
          p.armorId,
          p.heroClass,
          p.gender,
          p.level,
          p.isAdmin,
          DEFAULT_APPEARANCE,
          remoteVip,
          remoteAura,
        );
        updateSurvivorEquippedWeapon(rig, p.weaponId);
        applySurvivorHorseState(rig, p.horseId || 'none', Boolean(p.isMounted && !p.isFlying));
        const tagSprite = buildRemotePlayerTagSprite(
          p.name,
          p.level,
          p.clanName,
          p.isAdmin,
          pKingdom,
          this.saveData.kingdom,
          p.chatTitle || '',
        );
        tagSprite.position.set(0, 2.35, 0);
        rig.root.add(tagSprite);

        const hitMesh = new THREE.Mesh(
          new THREE.CylinderGeometry(0.55, 0.55, 2.1, 8),
          new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }),
        );
        hitMesh.position.y = 1.05;
        hitMesh.userData.remoteUid = p.uid;
        rig.root.add(hitMesh);

        rig.root.position.set(p.x, groundHeightAt(p.x, p.z, p.mapId) + (p.yOffset || 0), p.z);
        this.scene.add(rig.root);

        entity = {
          state: { ...p, kingdom: pKingdom },
          rig,
          tagSprite,
          hitMesh,
          targetX: p.x,
          targetZ: p.z,
          targetYOffset: p.yOffset || 0,
          targetYaw: p.yaw,
        };
        this.remoteAvatars.set(p.uid, entity);
      }

      const prev = entity.state;
      const nextVip = p.vipTier ?? 'none';
      const nextAura = Boolean(nextVip && nextVip !== 'iniciado' && nextVip !== 'none');
      if (
        prev.armorId !== p.armorId ||
        prev.heroClass !== p.heroClass ||
        prev.gender !== p.gender ||
        prev.level !== p.level ||
        prev.isAdmin !== p.isAdmin ||
        prev.vipTier !== p.vipTier
      ) {
        applySurvivorArmorAppearance(
          entity.rig,
          p.armorId,
          p.heroClass,
          p.gender,
          p.level,
          p.isAdmin,
          DEFAULT_APPEARANCE,
          nextVip,
          nextAura,
        );
      }
      if (prev.weaponId !== p.weaponId) {
        updateSurvivorEquippedWeapon(entity.rig, p.weaponId);
      }
      if (
        prev.horseId !== p.horseId ||
        prev.isMounted !== p.isMounted ||
        prev.isFlying !== p.isFlying
      ) {
        applySurvivorHorseState(
          entity.rig,
          p.horseId || 'none',
          Boolean(p.isMounted && !p.isFlying),
        );
      }
      if (
        prev.name !== p.name ||
        prev.level !== p.level ||
        prev.clanName !== p.clanName ||
        prev.isAdmin !== p.isAdmin ||
        prev.kingdom !== pKingdom ||
        prev.chatTitle !== p.chatTitle
      ) {
        entity.rig.root.remove(entity.tagSprite);
        entity.tagSprite.material.map?.dispose();
        entity.tagSprite.material.dispose();
        const nextSprite = buildRemotePlayerTagSprite(
          p.name,
          p.level,
          p.clanName,
          p.isAdmin,
          pKingdom,
          this.saveData.kingdom,
          p.chatTitle || '',
        );
        nextSprite.position.set(0, 2.35, 0);
        entity.rig.root.add(nextSprite);
        entity.tagSprite = nextSprite;
      }

      const freshSpeech =
        Boolean(p.speechText && p.speechAt && Date.now() - p.speechAt < 8000);
      if (freshSpeech && p.speechAt !== entity.lastSpeechAt) {
        if (entity.speechSprite) {
          entity.rig.root.remove(entity.speechSprite);
          entity.speechSprite.material.map?.dispose();
          entity.speechSprite.material.dispose();
        }
        const bubble = buildSpeechBubbleSprite(p.speechText || '');
        bubble.position.set(0, 3.05, 0);
        entity.rig.root.add(bubble);
        entity.speechSprite = bubble;
        entity.lastSpeechAt = p.speechAt;
      } else if (!freshSpeech && entity.speechSprite) {
        entity.rig.root.remove(entity.speechSprite);
        entity.speechSprite.material.map?.dispose();
        entity.speechSprite.material.dispose();
        entity.speechSprite = null;
      }

      entity.state = { ...p, kingdom: pKingdom };
      entity.targetX = p.x;
      entity.targetZ = p.z;
      entity.targetYOffset = p.yOffset || 0;
      entity.targetYaw = p.yaw;
    }

    for (const [uid, entity] of this.remoteAvatars.entries()) {
      if (!activeIds.has(uid)) {
        this.scene.remove(entity.rig.root);
        disposeObjectHierarchy(entity.rig.root);
        this.remoteAvatars.delete(uid);
      }
    }
  }

  public requestPointerLock() {
    if (!this.gameActive || !this.renderer?.domElement) return;
    if (document.pointerLockElement !== this.renderer.domElement && this.renderer.domElement.requestPointerLock) {
      try {
        this.renderer.domElement.requestPointerLock();
      } catch {
        // Drag fallback
      }
    }
  }

  public exitPointerLock() {
    if (document.pointerLockElement) {
      document.exitPointerLock();
    }
  }

  public setMuted(muted: boolean) {
    this.audio.setMuted(muted);
  }

  public setVirtualMove(x: number, y: number) {
    this.virtualMoveX = x;
    this.virtualMoveY = y;
  }

  public setVirtualSprint(sprint: boolean) {
    this.virtualSprint = sprint;
  }

  public addLookDelta(dx: number, dy: number) {
    if (!this.gameActive) {
      // Unrestricted 360° showcase orbit
      this.showcaseOrbitYaw -= dx * 0.013;
      this.showcaseOrbitPitch = THREE.MathUtils.clamp(this.showcaseOrbitPitch + dy * 0.0075, -0.25, 0.78);
      return;
    }
    // Agile, smooth 360° camera orbit around the hero & surroundings
    this.targetCamYaw -= dx * 0.0145;
    this.targetCamPitch = THREE.MathUtils.clamp(this.targetCamPitch + dy * 0.0105, -0.1, 1.38);
  }

  public zoomBy(delta: number) {
    if (!this.gameActive) {
      this.showcaseZoomOffset = THREE.MathUtils.clamp(this.showcaseZoomOffset + delta * 0.55, -2.2, 6.5);
      return;
    }
    this.targetCamDist = THREE.MathUtils.clamp(this.targetCamDist + delta, 1.6, 30.0);
  }

  public scaleZoom(factor: number) {
    if (!Number.isFinite(factor) || factor <= 0) return;
    if (!this.gameActive) {
      this.showcaseZoomOffset = THREE.MathUtils.clamp(
        this.showcaseZoomOffset + (factor - 1) * 5.2,
        -2.2,
        6.5,
      );
      return;
    }
    const adjFactor = Math.pow(factor, 1.35);
    this.targetCamDist = THREE.MathUtils.clamp(this.targetCamDist * adjFactor, 1.6, 30.0);
  }

  public resetCameraBehindPlayer() {
    if (!this.gameActive) {
      this.showcaseOrbitYaw = 0;
      this.showcaseOrbitPitch = 0.14;
      this.showcaseZoomOffset = 0;
      return;
    }
    this.targetCamYaw = this.saveData.yaw + Math.PI;
    this.targetCamPitch = 0.28;
    this.targetCamDist = 6.2;
    this.showToast('Cámara centrada detrás del héroe');
  }

  private showToast(msg: string) {
    this.toastMessage = msg;
    this.toastTimer = 3.2;
    this.emitHud();
  }

  private handleResize() {
    if (!this.renderer || !this.camera || !this.container) return;
    const width = Math.max(this.container.clientWidth, 1);
    const height = Math.max(this.container.clientHeight, 1);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  }

  private handleKeyDown(e: KeyboardEvent) {
    if (!this.gameActive || this.saveData.hp <= 0) return;
    const tag = (e.target as HTMLElement)?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;

    this.audio.unlock();
    this.keys.add(e.code);

    if (e.code === 'Space') {
      e.preventDefault();
      if (this.hasWingsUnlocked() && e.shiftKey) {
        this.toggleFlight();
      } else {
        this.dodge();
      }
    } else if (e.code === 'KeyE') {
      this.interact();
    } else if (e.code === 'KeyF') {
      this.attack();
    } else if (e.code === 'KeyY') {
      this.toggleFlight();
    } else if (e.code === 'KeyH') {
      this.toggleMount();
    } else if (e.code === 'KeyQ') {
      this.castSkill('whirlwind');
    } else if (e.code === 'KeyR') {
      this.castSkill('dragon_thrust');
    } else if (e.code === 'KeyT') {
      this.castSkill('blade_aura');
    } else if (e.code === 'KeyV') {
      this.castSkill('seismic_slam');
    } else if (e.code === 'KeyZ') {
      this.castClassSkillSlot(0);
    } else if (e.code === 'KeyX') {
      this.castClassSkillSlot(1);
    } else if (e.code === 'KeyG') {
      this.castClassSkillSlot(2);
    } else if (e.code === 'KeyU') {
      this.castClassSkillSlot(3);
    } else if (e.code === 'Digit1') {
      this.useHotbarSlot(0);
    } else if (e.code === 'Digit2') {
      this.useHotbarSlot(1);
    } else if (e.code === 'Digit3') {
      this.useHotbarSlot(2);
    } else if (e.code === 'Digit4') {
      this.useHotbarSlot(3);
    } else if (e.code === 'Digit5') {
      this.useHotbarSlot(4);
    }
  }

  private handleKeyUp(e: KeyboardEvent) {
    this.keys.delete(e.code);
  }

  private tryClickRemotePlayer(clientX: number, clientY: number): boolean {
    if (this.remoteAvatars.size === 0 || !this.onSelectRemotePlayer || !this.renderer) return false;
    const rect = this.renderer.domElement.getBoundingClientRect();
    const ndc = new THREE.Vector2(
      ((clientX - rect.left) / rect.width) * 2 - 1,
      -((clientY - rect.top) / rect.height) * 2 + 1,
    );
    this.raycaster.setFromCamera(ndc, this.camera);
    const targets = Array.from(this.remoteAvatars.values()).map((a) => a.hitMesh);
    const hits = this.raycaster.intersectObjects(targets, false);
    if (hits.length > 0) {
      const uid = hits[0].object.userData.remoteUid as string | undefined;
      const entity = uid ? this.remoteAvatars.get(uid) : undefined;
      if (entity) {
        this.exitPointerLock();
        this.onSelectRemotePlayer(entity.state);
        return true;
      }
    }
    return false;
  }

  private tryClickShowcaseHero(clientX: number, clientY: number): boolean {
    if (this.gameActive || !this.renderer) return false;
    const rect = this.renderer.domElement.getBoundingClientRect();
    const ndc = new THREE.Vector2(
      ((clientX - rect.left) / rect.width) * 2 - 1,
      -((clientY - rect.top) / rect.height) * 2 + 1,
    );
    this.raycaster.setFromCamera(ndc, this.camera);
    const targets = Array.from(this.showcaseHeroes.values()).map((h) => h.hitMesh);
    const hits = this.raycaster.intersectObjects(targets, false);
    if (hits.length > 0) {
      const cid = hits[0].object.userData.showcaseClass as HeroClassId | undefined;
      if (cid) {
        this.setHeroClass(cid);
        this.onSelectShowcaseClass?.(cid);
        return true;
      }
    }
    return false;
  }

  public handleCanvasTap(clientX: number, clientY: number) {
    this.audio.unlock();
    if (!this.gameActive) {
      this.tryClickShowcaseHero(clientX, clientY);
      return;
    }
    this.tryClickRemotePlayer(clientX, clientY);
  }

  private handleMouseDown(e: MouseEvent) {
    this.audio.unlock();
    this.pointerMovedDist = 0;
    if (!this.gameActive) {
      if (e.button === 0 || e.button === 2) {
        this.isDraggingLook = true;
        this.lastPointerX = e.clientX;
        this.lastPointerY = e.clientY;
      }
      return;
    }
    if (e.button === 0) {
      if (this.isPointerLocked) {
        this.attack();
      } else {
        this.isDraggingLook = true;
        this.lastPointerX = e.clientX;
        this.lastPointerY = e.clientY;
      }
    } else if (e.button === 2) {
      this.isDraggingLook = true;
      this.lastPointerX = e.clientX;
      this.lastPointerY = e.clientY;
    }
  }

  private handleMouseMove(e: MouseEvent) {
    if (this.isPointerLocked && this.gameActive) {
      this.addLookDelta(e.movementX, e.movementY);
    } else if (this.isDraggingLook) {
      const dx = e.clientX - this.lastPointerX;
      const dy = e.clientY - this.lastPointerY;
      this.pointerMovedDist += Math.hypot(dx, dy);
      this.lastPointerX = e.clientX;
      this.lastPointerY = e.clientY;
      this.addLookDelta(dx, dy);
    }
  }

  private handleMouseUp(e: MouseEvent) {
    if (e.button === 0 && this.isDraggingLook && this.pointerMovedDist < 6) {
      if (!this.gameActive) {
        this.tryClickShowcaseHero(e.clientX, e.clientY);
      } else {
        this.tryClickRemotePlayer(e.clientX, e.clientY);
      }
    }
    this.isDraggingLook = false;
  }

  private getTotalDefense(): number {
    const armor = ARMOR_CATALOG[this.saveData.equippedArmor];
    const armorDef = (armor?.defense ?? 4) * (1 + (this.saveData.armorUpgrade ?? 0) * UPGRADE_STAT_STEP);
    const durMult = (this.saveData.armorDurability ?? 100) < 20 ? 0.75 : 1;
    let baseDef = armorDef * durMult + this.saveData.skills.vigor * 2;
    if (armor?.heroClass && armor.heroClass === this.saveData.heroClass) {
      baseDef *= 1.12;
    }
    if (this.demonShieldTimer > 0) baseDef *= 1.42;
    if (this.aegisTimer > 0) baseDef *= 1.25;
    if (this.saveData.kingdom === 'tierra') baseDef *= 1.1;
    return Math.round(baseDef);
  }

  private getMaxHp(): number {
    const armorHp = ARMOR_CATALOG[this.saveData.equippedArmor]?.bonusHp ?? 0;
    const classHp = this.saveData.heroClass === 'guerrero' ? 25 : 0;
    const levelHp = (this.saveData.level - 1) * 14;
    const baseHp = 120 + armorHp + classHp + levelHp + this.saveData.skills.vigor * 25;
    return this.saveData.kingdom === 'agua' ? Math.round(baseHp * 1.12) : baseHp;
  }

  private getMaxStamina(): number {
    return 100 + this.saveData.skills.survival * 15;
  }

  private grantXp(amount: number) {
    if (this.saveData.level >= 400) return;
    const finalXp = this.blessingTimer > 0 ? Math.round(amount * 1.5) : amount;
    this.saveData.xp += finalXp;
    let leveledUp = false;
    while (this.saveData.xp >= this.saveData.nextXp && this.saveData.level < 400) {
      leveledUp = true;
      this.saveData.xp -= this.saveData.nextXp;
      this.saveData.level += 1;
      this.saveData.skillPoints += 1;
      this.saveData.coins += 50;
      this.saveData.nextXp = Math.round(this.saveData.nextXp * 1.24);
      this.saveData.hp = this.getMaxHp();
      this.audio.playLevelUp();
      this.refreshSurvivorVisuals();
      this.spawnRingVfx(this.saveData.x, this.saveData.z, 0xfbbf24, 0.5, 3.8, 0.7);
      this.showToast(`¡Nivel ${this.saveData.level}! (+1 Pt, +50 Yuanes · Revisa Ciudad WarCity)`);
    }
    if (leveledUp) {
      this.persistSave(true);
    }
  }

  public addItem(itemId: ItemId, qty: number) {
    if (qty <= 0) return;
    const existing = this.saveData.inventory.find((i) => i.itemId === itemId);
    if (existing) {
      existing.qty += qty;
    } else {
      this.saveData.inventory.push({ itemId, qty });
    }
    const def = ITEM_CATALOG[itemId];
    if (
      (def.category === 'arma' ||
        def.category === 'herramienta' ||
        def.category === 'consumible' ||
        def.category === 'pergamino') &&
      !this.saveData.hotbar.includes(itemId)
    ) {
      const emptyIdx = this.saveData.hotbar.findIndex((s) => s === null);
      if (emptyIdx !== -1) {
        this.saveData.hotbar[emptyIdx] = itemId;
      }
    }
  }

  public getItemQty(itemId: ItemId): number {
    return this.saveData.inventory.find((i) => i.itemId === itemId)?.qty ?? 0;
  }

  private removeItem(itemId: ItemId, qty: number): boolean {
    const entry = this.saveData.inventory.find((i) => i.itemId === itemId);
    if (!entry || entry.qty < qty) return false;
    entry.qty -= qty;
    if (entry.qty <= 0) {
      this.saveData.inventory = this.saveData.inventory.filter((i) => i.itemId !== itemId);
      this.saveData.hotbar = this.saveData.hotbar.map((slot) => (slot === itemId ? null : slot));
    }
    return true;
  }

  public useHotbarSlot(index: number) {
    const itemId = this.saveData.hotbar[index];
    if (!itemId) return;
    this.useOrEquipItem(itemId);
  }

  public assignHotbarSlot(index: number, itemId: ItemId) {
    if (index < 0 || index >= this.saveData.hotbar.length) return;
    const def = ITEM_CATALOG[itemId];
    if (!def) return;
    this.saveData.hotbar = this.saveData.hotbar.map((s) => (s === itemId ? null : s));
    this.saveData.hotbar[index] = itemId;
    this.audio.playGather();
    this.showToast(`${def.shortName} asignado a ranura [${index + 1}]`);
    this.persistSave();
    this.emitHud();
  }

  public useOrEquipItem(itemId: ItemId) {
    if (this.saveData.hp <= 0) return;
    const def = ITEM_CATALOG[itemId];
    if (this.getItemQty(itemId) <= 0) return;

    if (def.category === 'arma' || def.category === 'herramienta') {
      this.saveData.equippedWeapon = itemId;
      updateSurvivorEquippedWeapon(this.survivor, itemId);
      this.audio.playCraft();
      this.showToast(`Equipado: ${def.name}`);
      this.persistSave();
      this.emitHud();
      return;
    }

    if (def.category === 'pergamino') {
      if (def.reqLevel && !this.saveData.isAdmin && this.saveData.level < def.reqLevel) {
        this.showToast(`Requiere Nivel ${def.reqLevel} para activar este pergamino`);
        return;
      }
      this.removeItem(itemId, 1);
      if (def.teleportMap) {
        this.teleportToMap(def.teleportMap);
        return;
      }
      if (def.blessingSeconds) {
        this.blessingTimer = Math.max(this.blessingTimer, def.blessingSeconds);
        this.audio.playLevelUp();
        this.spawnRingVfx(this.saveData.x, this.saveData.z, 0xfbbf24, 0.5, 3.4, 0.65);
        this.showToast('¡Bendición de Guerra (+35% Daño y +50% XP por 60s)!');
        this.persistSave();
        this.emitHud();
      }
      return;
    }

    if (itemId === 'boss_chest') {
      this.openBossChest();
      return;
    }

    if (def.category === 'consumible') {
      this.removeItem(itemId, 1);
      if (def.healHp) {
        this.saveData.hp = THREE.MathUtils.clamp(this.saveData.hp + def.healHp, 1, this.getMaxHp());
      }
      if (def.restoreStamina) {
        this.saveData.stamina = THREE.MathUtils.clamp(
          this.saveData.stamina + def.restoreStamina,
          0,
          this.getMaxStamina(),
        );
      }
      if (def.restoreHunger) {
        this.saveData.hunger = THREE.MathUtils.clamp(this.saveData.hunger + def.restoreHunger, 0, 100);
      }
      if (def.restoreThirst) {
        this.saveData.thirst = THREE.MathUtils.clamp(this.saveData.thirst + def.restoreThirst, 0, 100);
      }
      if (def.restoreWarmth) {
        this.saveData.warmth = THREE.MathUtils.clamp(this.saveData.warmth + def.restoreWarmth, 0, 100);
      }
      this.audio.playGather();
      this.showToast(`Usaste ${def.name}`);
      this.persistSave();
      this.emitHud();
    }
  }

  public upgradeSkill(skill: keyof SkillStats) {
    if (this.saveData.skillPoints <= 0) return;
    this.saveData.skillPoints -= 1;
    this.saveData.skills[skill] += 1;
    if (skill === 'vigor') {
      this.saveData.hp = Math.min(this.getMaxHp(), this.saveData.hp + 25);
    }
    this.audio.playLevelUp();
    this.persistSave();
    this.emitHud();
  }

  public buyShopItem(itemId: ItemId) {
    const def = ITEM_CATALOG[itemId];
    if (!def.buyPrice) return;
    if (def.reqLevel && !this.saveData.isAdmin && this.saveData.level < def.reqLevel) {
      this.showToast(`Requiere Nivel ${def.reqLevel}`);
      return;
    }
    if (this.saveData.coins < def.buyPrice) {
      this.showToast(`Faltan Yuanes (necesitas ${def.buyPrice} Y)`);
      return;
    }
    this.saveData.coins -= def.buyPrice;
    this.addItem(itemId, 1);
    if (def.category === 'arma') {
      this.saveData.equippedWeapon = itemId;
      updateSurvivorEquippedWeapon(this.survivor, itemId);
    }
    this.audio.playCraft();
    this.showToast(`Comprado: ${def.name}`);
    this.persistSave(true);
    this.emitHud();
  }

  public sellInventoryItem(itemId: ItemId) {
    const def = ITEM_CATALOG[itemId];
    if (!def.sellPrice || this.getItemQty(itemId) <= 0) return;
    if (
      (def.category === 'arma' || def.category === 'herramienta') &&
      this.saveData.equippedWeapon === itemId &&
      this.getItemQty(itemId) === 1
    ) {
      this.showToast('No puedes vender tu equipo equipado');
      return;
    }
    this.removeItem(itemId, 1);
    this.saveData.coins += def.sellPrice;
    this.audio.playGather();
    this.showToast(`Vendido ${def.shortName} (+${def.sellPrice} Yuanes)`);
    this.persistSave(true);
    this.emitHud();
  }

  public forgeArmorWithIron(armorId: ArmorId) {
    const armor = ARMOR_CATALOG[armorId];
    if (!armor || armor.source !== 'forge') return;
    if (this.saveData.ownedArmors.includes(armorId)) {
      this.buyOrEquipArmor(armorId);
      return;
    }
    const needIron = armor.forgeIron ?? 0;
    const needMetal = armor.forgeMetal ?? 0;
    if (this.getItemQty('iron_ore') < needIron || this.getItemQty('refined_metal') < needMetal) {
      this.showToast(`Necesitas ${needIron} Hierro y ${needMetal} Metal Refinado`);
      return;
    }
    this.removeItem('iron_ore', needIron);
    this.removeItem('refined_metal', needMetal);
    this.saveData.ownedArmors.push(armorId);
    this.saveData.equippedArmor = armorId;
    this.refreshSurvivorVisuals();
    this.saveData.hp = Math.min(this.getMaxHp(), this.saveData.hp + armor.bonusHp);
    this.audio.playLevelUp();
    this.spawnRingVfx(this.saveData.x, this.saveData.z, 0xfbbf24, 0.5, 3.2, 0.55);
    this.showToast(`¡Herrero forjó ${armor.name}!`);
    this.persistSave(true);
    this.emitHud();
  }

  public withdrawVaultEquipment(type: 'armor' | 'weapon', id: string) {
    if (type === 'armor') {
      const armorId = id as ArmorId;
      const armor = ARMOR_CATALOG[armorId];
      if (!armor) return;
      if (!this.saveData.ownedArmors.includes(armorId)) {
        this.saveData.ownedArmors.push(armorId);
      }
      this.saveData.equippedArmor = armorId;
      this.refreshSurvivorVisuals();
      this.saveData.hp = Math.min(this.getMaxHp(), this.saveData.hp + armor.bonusHp);
      this.audio.playLevelUp();
      this.showToast(`Equipado desde Baúl: ${armor.name}`);
    } else {
      const itemId = id as ItemId;
      const def = ITEM_CATALOG[itemId];
      if (!def) return;
      if (this.getItemQty(itemId) <= 0) {
        this.addItem(itemId, 1);
      }
      this.saveData.equippedWeapon = itemId;
      updateSurvivorEquippedWeapon(this.survivor, itemId);
      this.audio.playCraft();
      this.showToast(`Arma sacada del Baúl: ${def.name}`);
    }
    this.persistSave(true);
    this.emitHud();
  }

  public buyOrEquipArmor(armorId: ArmorId) {
    const armor = ARMOR_CATALOG[armorId];
    if (!armor) return;

    if (this.saveData.ownedArmors.includes(armorId)) {
      this.saveData.equippedArmor = armorId;
      this.refreshSurvivorVisuals();
      this.saveData.hp = Math.min(this.getMaxHp(), this.saveData.hp);
      this.audio.playCraft();
      this.showToast(`Equipada: ${armor.name}`);
      this.persistSave(true);
      this.emitHud();
      return;
    }

    if (!this.saveData.isAdmin && this.saveData.level < armor.reqLevel) {
      this.showToast(`Requiere Nivel ${armor.reqLevel} (o pruébala desde el Baúl Real)`);
      return;
    }
    if (this.saveData.coins < armor.price) {
      this.showToast(`Faltan Yuanes (cuesta ${armor.price} Y)`);
      return;
    }

    this.saveData.coins -= armor.price;
    this.saveData.ownedArmors.push(armorId);
    this.saveData.equippedArmor = armorId;
    this.refreshSurvivorVisuals();
    this.saveData.hp = Math.min(this.getMaxHp(), this.saveData.hp + armor.bonusHp);
    this.audio.playLevelUp();
    this.spawnRingVfx(this.saveData.x, this.saveData.z, 0xfbbf24, 0.5, 3.0, 0.55);
    this.showToast(`¡Armadura adquirida y equipada: ${armor.name}!`);
    this.persistSave(true);
    this.emitHud();
  }

  public buySkillBook(skillId: SkillBookId) {
    const def = MARTIAL_SKILLS.find((s) => s.id === skillId);
    if (!def) return;

    const currentRank = this.saveData.martialRanks[skillId] ?? 0;
    if (currentRank >= 5) {
      this.showToast('Habilidad ya está en Rango Máximo (M5)');
      return;
    }

    const reqLvl = def.reqLevel + currentRank;
    if (!this.saveData.isAdmin && this.saveData.level < reqLvl) {
      this.showToast(`Necesitas Nivel ${reqLvl} para estudiar el siguiente tomo`);
      return;
    }

    const price = def.bookPrice + currentRank * 45;
    if (this.saveData.coins < price) {
      this.showToast(`Faltan Yuanes (cuesta ${price} Y)`);
      return;
    }

    this.saveData.coins -= price;
    this.saveData.martialRanks[skillId] = currentRank + 1;
    this.audio.playLevelUp();
    this.spawnRingVfx(this.saveData.x, this.saveData.z, 0x38bdf8, 0.5, 3.2, 0.6);
    this.showToast(`Aprendido: ${def.name} Rango ${currentRank + 1} [Tecla ${def.keyHint}]`);
    this.persistSave(true);
    this.emitHud();
  }

  public craftRecipe(recipeId: string) {
    if (this.saveData.hp <= 0) return;
    const recipe = CRAFTING_RECIPES.find((r) => r.id === recipeId);
    if (!recipe) return;

    if (recipe.reqLevel && !this.saveData.isAdmin && this.saveData.level < recipe.reqLevel) {
      this.showToast(`Requiere Nivel ${recipe.reqLevel}`);
      return;
    }
    if (recipe.requiresCampfire && !this.isNearCampfire()) {
      this.showToast('Necesitas estar junto a una fogata encendida');
      return;
    }

    for (const ing of recipe.ingredients) {
      if (this.getItemQty(ing.itemId) < ing.qty) {
        this.showToast(`Falta ${ITEM_CATALOG[ing.itemId].name}`);
        return;
      }
    }

    for (const ing of recipe.ingredients) {
      this.removeItem(ing.itemId, ing.qty);
    }

    this.saveData.craftedCount += 1;

    if (recipe.buildType) {
      this.placeCampStructure(recipe.buildType);
      this.grantXp(35);
      this.audio.playCraft();
      this.showToast(`${recipe.name} construida`);
    } else if (recipe.resultId) {
      this.addItem(recipe.resultId, recipe.resultQty ?? 1);
      if (ITEM_CATALOG[recipe.resultId].category === 'arma') {
        this.saveData.equippedWeapon = recipe.resultId;
        updateSurvivorEquippedWeapon(this.survivor, recipe.resultId);
      }
      this.grantXp(24);
      this.audio.playCraft();
      this.showToast(`Fabricado: ${ITEM_CATALOG[recipe.resultId].name}`);
    }

    this.persistSave();
    this.emitHud();
  }

  private placeCampStructure(type: CampStructureType) {
    if (this.saveData.currentMap !== 'yermo') {
      this.showToast('Solo puedes construir estructuras en Llanuras de WarCity');
      return;
    }
    const forwardX = Math.sin(this.saveData.yaw);
    const forwardZ = Math.cos(this.saveData.yaw);
    const sx = THREE.MathUtils.clamp(this.saveData.x + forwardX * 2.1, -PLAYABLE_RADIUS + 4, PLAYABLE_RADIUS - 4);
    const sz = THREE.MathUtils.clamp(this.saveData.z + forwardZ * 2.1, -PLAYABLE_RADIUS + 4, PLAYABLE_RADIUS - 4);

    const data: CampStructureSave = {
      id: `struct_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      type,
      x: sx,
      z: sz,
      fuel: type === 'campfire' ? 180 : 0,
      waterReady: 0,
    };
    const built = buildCampStructureMesh(type, this.textures);
    built.group.position.set(sx, groundHeightAt(sx, sz, 'yermo'), sz);
    this.scene.add(built.group);
    this.structures.push({
      data,
      mesh: built.group,
      fireLight: built.fireLight,
      flameGroup: built.flameGroup,
    });
    this.saveData.structures.push(data);
  }

  private isNearCampfire(): boolean {
    return this.structures.some(
      (s) =>
        s.data.type === 'campfire' &&
        s.data.fuel > 0 &&
        Math.hypot(s.data.x - this.saveData.x, s.data.z - this.saveData.z) < 6.2,
    );
  }

  public dodge() {
    if (!this.gameActive || this.saveData.hp <= 0) return;
    if (this.dodgeTimer > 0 || this.dodgeCooldown > 0 || this.saveData.stamina < 16) return;

    this.saveData.stamina -= 16;
    this.dodgeTimer = 0.32;
    this.dodgeCooldown = this.saveData.heroClass === 'ninja' ? 0.42 : 0.65;
    this.dodgeDirX = Math.sin(this.saveData.yaw);
    this.dodgeDirZ = Math.cos(this.saveData.yaw);
    this.audio.playSwing();
  }

  private isInPvpDoubleZone(x = this.saveData.x, z = this.saveData.z): boolean {
    if (this.saveData.currentMap === 'abismo_helado') return true;
    return (
      this.saveData.currentMap === 'yermo' &&
      Math.hypot(x - PVP_DOUBLE_ZONE.x, z - PVP_DOUBLE_ZONE.z) <= PVP_DOUBLE_ZONE.radius
    );
  }

  private getWeaponBaseDamage(): number {
    const weapon = ITEM_CATALOG[this.saveData.equippedWeapon] ?? ITEM_CATALOG.wasteland_sword;
    const upgradeMult = 1 + (this.saveData.weaponUpgrade ?? 0) * UPGRADE_STAT_STEP;
    const durMult = (this.saveData.weaponDurability ?? 100) < 20 ? 0.75 : 1;
    let raw =
      (weapon.weaponDamage ?? 28) * upgradeMult * durMult +
      this.saveData.skills.combat * 6 +
      Math.floor(this.saveData.level * 1.4);
    if (this.saveData.heroClass === 'guerrero') raw *= 1.12;
    else if (this.saveData.heroClass === 'arquero') raw *= 1.16;
    else if (this.saveData.heroClass === 'mago') raw *= 1.18;
    if (weapon.heroClass && weapon.heroClass === this.saveData.heroClass) {
      raw *= 1.12;
    }
    if (this.saveData.kingdom === 'fuego') raw *= 1.1;
    if (this.auraTimer > 0) raw *= 1.45;
    if (this.berserkTimer > 0) raw *= 1.35;
    if (this.blessingTimer > 0) raw *= 1.35;
    return Math.round(raw);
  }

  private rollScrollDrop(enemy: EnemyEntity): ItemId | null {
    const roll = Math.random();
    const chance = enemy.isBoss ? 0.65 : enemy.level >= 20 ? 0.34 : 0.22;
    if (roll > chance) return null;

    const r2 = Math.random();
    if (enemy.level >= 50) {
      return r2 < 0.35 ? 'scroll_blessing' : r2 < 0.7 ? 'scroll_frost' : 'scroll_town';
    }
    if (enemy.level >= 3) {
      return r2 < 0.4 ? 'scroll_crimson' : r2 < 0.75 ? 'scroll_blessing' : 'scroll_town';
    }
    return r2 < 0.55 ? 'scroll_town' : 'scroll_crimson';
  }

  private damageEnemy(enemy: EnemyEntity, dmg: number, knockback = 0.9) {
    if (!enemy.alive) return;
    if (enemy.kingdom && enemy.kingdom === this.saveData.kingdom) {
      this.showToast(`${enemy.name} es aliado de tu ${KINGDOMS[this.saveData.kingdom].name}. Ataca otros reinos.`);
      return;
    }
    const isPartyBonus = enemy.isWorldBoss || this.saveData.currentMap === 'ruinas_rojas';
    const partyMult = isPartyBonus ? 1 + Math.min(3, this.partyCount - 1) * 0.25 : 1;
    const effectiveDmg = Math.round(dmg * partyMult);
    enemy.hp -= effectiveDmg;
    enemy.hitFlashTimer = 0.18;

    const dx = enemy.x - this.saveData.x;
    const dz = enemy.z - this.saveData.z;
    const dist = Math.hypot(dx, dz);
    if (dist > 0.01 && knockback > 0) {
      enemy.x += (dx / dist) * (enemy.isWorldBoss ? knockback * 0.25 : knockback);
      enemy.z += (dz / dist) * (enemy.isWorldBoss ? knockback * 0.25 : knockback);
    }

    if (enemy.hp <= 0) {
      enemy.alive = false;
      enemy.respawnTimer = enemy.isWorldBoss ? 999999 : enemy.isBoss ? 65 : 42;
      enemy.rig.root.visible = false;

      if (enemy.isWorldBoss) {
        this.scene.remove(enemy.rig.root);
        disposeObjectHierarchy(enemy.rig.root);
        this.enemies = this.enemies.filter((e) => e.id !== enemy.id);
        this.worldBossTimer = 150;
      }

      const inDouble = this.isInPvpDoubleZone(enemy.x, enemy.z);
      const ladronMult = this.saveData.heroClass === 'ladron' ? 1.2 : 1;
      const partyLootMult = isPartyBonus ? 1 + Math.min(3, this.partyCount - 1) * 0.25 : 1;
      const finalCoins = Math.round(enemy.coinReward * (inDouble ? 2 : 1) * ladronMult * partyLootMult);
      const finalXp = Math.round(enemy.xpReward * (inDouble ? 2 : 1) * partyLootMult);

      this.saveData.kills += 1;
      this.saveData.coins += finalCoins;

      // Economía por Zonas (Nv.1-99 / Nv.100-199 / Nv.200-299 Party / Nv.300-400 PvP)
      if (this.saveData.currentMap === 'abismo_helado' || enemy.level >= 300) {
        // Zona 4: Mithril, Esencia de Jefe, Cofres de Clan
        this.addItem('mithril_ore', enemy.isBoss ? 3 : 1);
        this.addItem('dark_essence', enemy.isBoss ? 2 : 1);
        if (enemy.isBoss || enemy.isWorldBoss) {
          this.addItem('boss_chest', 1);
          this.addItem('war_crest', this.partyCount > 1 ? 2 : 1);
        } else if (Math.random() < 0.35) {
          this.addItem('war_crest', 1);
        }
      } else if (this.saveData.currentMap === 'ruinas_rojas' || enemy.level >= 200) {
        // Zona 3: Acero Oscuro, Pergaminos de Mejora (Zona Party)
        this.addItem('dark_steel', enemy.isBoss ? 3 : 1);
        if (Math.random() < (enemy.isBoss ? 0.5 : 0.22)) {
          this.addItem('upgrade_scroll', 1);
        }
        if (enemy.isWorldBoss) {
          this.addItem('boss_chest', 1);
          this.addItem('war_crest', 1);
        }
      } else if (enemy.x < -28 || enemy.level >= 100) {
        // Zona 2 (Vetas de Hierro Oeste): Hierro Puro, Gemas Menores
        this.addItem('pure_iron', enemy.isBoss ? 3 : 1);
        if (Math.random() < (enemy.isBoss ? 0.8 : 0.42)) {
          this.addItem('minor_gem', enemy.isBoss ? 2 : 1);
        }
      } else {
        // Zona 1 (Afueras de Ciudad de Hierro Nv.1-99): Carne Cruda, Cobre, Hierro Común
        this.addItem('raw_meat', enemy.isBoss ? 2 : 1);
        if (Math.random() < 0.65) this.addItem('copper_ore', 1);
        if (Math.random() < 0.55) this.addItem('iron_ore', 1);
        if (Math.random() < (enemy.isBoss ? 0.85 : 0.4)) {
          this.addItem('beast_fang', enemy.isBoss ? 2 : 1);
        }
        if (enemy.isWorldBoss) {
          this.addItem('boss_chest', 1);
          this.addItem('war_crest', 1);
        }
      }

      // Physical ground drops: Armadura de Cuero (Nv.1), Cota de Lana (Nv.10), Mineral zonal
      const dropRoll = Math.random();
      if (enemy.level <= 8 && dropRoll < 0.58) {
        this.spawnGroundDrop({
          label: 'Armadura de Cuero (Nv.1)',
          kind: 'armor',
          armorId: 'armor_cuero',
          x: enemy.x + 0.4,
          z: enemy.z + 0.3,
          accentHex: 0xd97706,
        });
      } else if ((enemy.level >= 9 && enemy.level < 100 && dropRoll < 0.5) || (enemy.isBoss && enemy.level < 150)) {
        this.spawnGroundDrop({
          label: 'Cota de Lana Reforzada (Nv.10)',
          kind: 'armor',
          armorId: 'armor_lana',
          x: enemy.x - 0.35,
          z: enemy.z + 0.35,
          accentHex: 0x38bdf8,
        });
      }

      if (Math.random() < (inDouble ? 0.9 : 0.65)) {
        const oreId: ItemId =
          this.saveData.currentMap === 'abismo_helado'
            ? 'mithril_ore'
            : this.saveData.currentMap === 'ruinas_rojas'
              ? 'dark_steel'
              : enemy.x < -28 || enemy.level >= 100
                ? 'pure_iron'
                : enemy.level >= 20
                  ? 'iron_ore'
                  : 'copper_ore';
        this.spawnGroundDrop({
          label: ITEM_CATALOG[oreId].name,
          kind: 'item',
          itemId: oreId,
          qty: enemy.isBoss ? 2 : 1,
          x: enemy.x + 0.25,
          z: enemy.z - 0.35,
          accentHex: 0x94a3b8,
        });
      }

      const scrollDrop = this.rollScrollDrop(enemy);
      if (scrollDrop) {
        this.addItem(scrollDrop, 1);
      }

      this.advanceDailyContract('kills', 1);
      if (enemy.isBoss) this.advanceDailyContract('boss', 1);
      this.grantXp(finalXp);
      this.showToast(
        enemy.isWorldBoss
          ? `¡JEFE MUNDIAL CAÍDO! +${finalCoins} Y · +Cofre de Guerra y Emblema en Mochila`
          : scrollDrop
            ? `¡${enemy.name} cayó! (+${finalCoins} Y${inDouble ? ' [PvP]' : ''} y ${ITEM_CATALOG[scrollDrop].shortName})`
            : `¡${enemy.name} cayó! (+${finalCoins} Y${inDouble ? ' [Zona PvP]' : ''})`,
      );
      this.persistSave();
    }
  }

  private hitRemotePlayersInRange(
    range: number,
    dmg: number,
    attackLabel: string,
    forwardDotMin = -1,
  ): boolean {
    if (this.remoteAvatars.size === 0) return false;
    const fx = Math.sin(this.saveData.yaw);
    const fz = Math.cos(this.saveData.yaw);
    const inPvpArena = this.isInPvpDoubleZone();
    let hitEnemyKingdom = false;

    for (const avatar of this.remoteAvatars.values()) {
      const dx = avatar.targetX - this.saveData.x;
      const dz = avatar.targetZ - this.saveData.z;
      const dist = Math.hypot(dx, dz);
      if (dist > range + 1.0) continue;
      const dot = dist > 0.01 ? (dx / dist) * fx + (dz / dist) * fz : 1;
      if (forwardDotMin > -0.9 && dot < forwardDotMin && dist >= 1.9) continue;

      const targetKingdom = avatar.state.kingdom || 'tierra';
      if (targetKingdom === this.saveData.kingdom && !inPvpArena) {
        this.showToast(`${avatar.state.name} es aliado. Para PvP libre entra en la Mina Sangrienta (PvP 2x).`);
        continue;
      }
      if (this.isInTown()) {
        this.showToast('Ciudad WarCity es zona segura: sal afuera para combate entre reinos.');
        continue;
      }
      if (avatar.state.isAdmin) {
        this.showToast(`${avatar.state.name} tiene protección Imperial Admin.`);
        continue;
      }

      hitEnemyKingdom = true;
      this.spawnRingVfx(avatar.targetX, avatar.targetZ, KINGDOMS[targetKingdom].auraHex, 0.4, 2.2, 0.35);
      this.audio.playHit(false);
      this.showToast(
        inPvpArena
          ? `¡Combate PvP 2x contra ${avatar.state.name} (${dmg} base)!`
          : `¡Ataque RvR contra [${KINGDOMS[targetKingdom].shortName}] ${avatar.state.name} (${dmg} base)!`,
      );
      this.onPvpHitRemote?.(avatar.state, dmg, attackLabel);
    }
    return hitEnemyKingdom;
  }

  public receivePvpHit(
    fromName: string,
    fromKingdom: KingdomId,
    rawDamage: number,
    attackLabel: string,
  ) {
    if (!this.gameActive || this.saveData.hp <= 0) return;
    if (this.isInTown() || this.saveData.isAdmin) return;
    if (fromKingdom === this.saveData.kingdom && !this.isInPvpDoubleZone()) return;

    const defense = this.getTotalDefense();
    const finalDmg = Math.max(2, rawDamage - Math.floor(defense * 0.42));
    this.saveData.hp = Math.max(0, this.saveData.hp - finalDmg);
    this.saveData.armorDurability = Math.max(0, (this.saveData.armorDurability ?? 100) - 0.65);
    this.audio.playHurt();
    this.spawnRingVfx(this.saveData.x, this.saveData.z, KINGDOMS[fromKingdom].auraHex, 0.5, 2.5, 0.35);

    if (this.saveData.hp <= 0) {
      this.showToast(`¡Caíste frente a [${KINGDOMS[fromKingdom].shortName}] ${fromName}!`);
      this.exitPointerLock();
    } else {
      this.showToast(
        `¡[${KINGDOMS[fromKingdom].shortName}] ${fromName} te atacó (${attackLabel}: -${finalDmg} HP)!`,
      );
    }
    this.emitHud();
  }

  public castClassSkillSlot(slot: 0 | 1 | 2 | 3) {
    const classSkills = MARTIAL_SKILLS.filter((s) => s.heroClass === this.saveData.heroClass).sort(
      (a, b) => (a.comboStep ?? 99) - (b.comboStep ?? 99),
    );
    const chosen = classSkills[slot];
    if (chosen) {
      this.castSkill(chosen.id);
    }
  }

  public castSkill(skillId: SkillBookId) {
    if (!this.gameActive || this.saveData.hp <= 0) return;
    const def = MARTIAL_SKILLS.find((s) => s.id === skillId);
    if (!def) return;

    const rank = this.saveData.martialRanks[skillId] ?? 0;
    if (rank <= 0) {
      this.showToast(`Compra "${def.bookName}" en Ciudad WarCity`);
      return;
    }
    if (this.skillCooldowns[skillId] > 0) {
      this.showToast(`${def.name} recargándose...`);
      return;
    }
    if (this.saveData.stamina < def.staminaCost) {
      this.showToast('Estamina insuficiente');
      return;
    }

    this.saveData.stamina -= def.staminaCost;
    this.skillCooldowns[skillId] = def.cooldown;
    const rankScale = 1 + (rank - 1) * 0.22;
    const classMatchBonus = def.heroClass !== 'all' && def.heroClass === this.saveData.heroClass ? 1.25 : 1;

    // Sistema de Combos Ordenados (1° Z -> 2° X -> 3° G -> 4° U Remate)
    let comboMult = 1;
    let comboToast = '';
    if (def.comboStep) {
      const expectedNext = this.comboStep >= 4 || this.comboStep <= 0 ? 1 : this.comboStep + 1;
      if (def.comboStep === expectedNext) {
        this.comboStep = def.comboStep;
        this.comboTimer = 5.5;
        if (this.comboStep === 2) {
          comboMult = 1.15;
          comboToast = 'COMBO x2 (+15% Daño)';
        } else if (this.comboStep === 3) {
          comboMult = 1.3;
          comboToast = 'COMBO x3 (+30% Daño)';
        } else if (this.comboStep === 4) {
          comboMult = 1.55;
          comboToast = '¡REMATE COMBO x4 (+55% Daño)!';
          this.comboTimer = 2.0;
          this.spawnRingVfx(this.saveData.x, this.saveData.z, 0xfbbf24, 0.7, 7.2, 0.48);
        }
      } else if (def.comboStep === 1) {
        this.comboStep = 1;
        this.comboTimer = 5.5;
      } else {
        this.comboStep = 0;
        this.comboTimer = 0;
      }
    }

    const baseDmg = this.getWeaponBaseDamage();
    const dmg = Math.round(baseDmg * def.baseMultiplier * rankScale * classMatchBonus * comboMult);
    const fx = Math.sin(this.saveData.yaw);
    const fz = Math.cos(this.saveData.yaw);

    const strikeRadial = (cx: number, cz: number, rad: number, kb = 1.6, stealCoins = 0, lifesteal = 0) => {
      let hits = 0;
      let totalHeal = 0;
      for (const e of this.enemies) {
        if (!e.alive) continue;
        if (e.kingdom && e.kingdom === this.saveData.kingdom) continue;
        if (Math.hypot(e.x - cx, e.z - cz) <= rad) {
          this.damageEnemy(e, dmg, kb);
          if (stealCoins > 0) this.saveData.coins += stealCoins;
          if (lifesteal > 0) totalHeal += Math.round(dmg * lifesteal);
          hits++;
        }
      }
      if (this.hitRemotePlayersInRange(rad + Math.hypot(cx - this.saveData.x, cz - this.saveData.z), dmg, def.name)) {
        if (lifesteal > 0) totalHeal += Math.round(dmg * lifesteal);
        hits++;
      }
      if (totalHeal > 0) {
        this.saveData.hp = Math.min(this.getMaxHp(), this.saveData.hp + totalHeal);
      }
      if (hits > 0) this.audio.playHit(kb >= 2.0);
      return hits;
    };

    const strikeLineOrCone = (
      maxDist: number,
      minDot: number,
      kb = 1.8,
      stealCoins = 0,
      lifesteal = 0,
    ) => {
      let hits = 0;
      let totalHeal = 0;
      for (const e of this.enemies) {
        if (!e.alive) continue;
        if (e.kingdom && e.kingdom === this.saveData.kingdom) continue;
        const dx = e.x - this.saveData.x;
        const dz = e.z - this.saveData.z;
        const d = Math.hypot(dx, dz);
        if (d <= maxDist && (d < 1.7 || (dx / d) * fx + (dz / d) * fz >= minDot)) {
          this.damageEnemy(e, dmg, kb);
          if (stealCoins > 0) this.saveData.coins += stealCoins;
          if (lifesteal > 0) totalHeal += Math.round(dmg * lifesteal);
          hits++;
        }
      }
      if (this.hitRemotePlayersInRange(maxDist, dmg, def.name, minDot)) {
        if (lifesteal > 0) totalHeal += Math.round(dmg * lifesteal);
        hits++;
      }
      if (totalHeal > 0) {
        this.saveData.hp = Math.min(this.getMaxHp(), this.saveData.hp + totalHeal);
      }
      if (hits > 0) this.audio.playHit(kb >= 2.0);
      return hits;
    };

    // Universales (Q / R / T / V)
    if (skillId === 'blade_aura') {
      this.auraTimer = 16 + rank * 2;
      this.audio.playLevelUp();
      this.spawnRingVfx(this.saveData.x, this.saveData.z, 0x38bdf8, 0.5, 3.2, 0.5);
      this.showToast('¡Aura de Espada activa (+45% Daño)!');
    } else if (skillId === 'whirlwind') {
      this.whirlAnimTimer = 0.42;
      this.swingAnimTimer = 0.35;
      this.audio.playSwing();
      this.spawnRingVfx(this.saveData.x, this.saveData.z, 0xf59e0b, 0.8, 4.8, 0.38);
      strikeRadial(this.saveData.x, this.saveData.z, 5.0, 1.5);
    } else if (skillId === 'dragon_thrust') {
      this.moveAndResolveCollisions(fx * 2.8, fz * 2.8);
      this.swingAnimTimer = 0.32;
      this.audio.playSwing();
      this.spawnSlashArcVfx(0xef4444, 2.5);
      strikeLineOrCone(5.2, 0.25, 2.0);
    } else if (skillId === 'seismic_slam') {
      this.swingAnimTimer = 0.38;
      this.audio.playHit(true);
      this.spawnRingVfx(this.saveData.x, this.saveData.z, 0xa855f7, 0.7, 6.2, 0.45);
      strikeRadial(this.saveData.x, this.saveData.z, 6.2, 2.4);

    // GUERRERO (1° Z -> 2° X -> 3° G -> 4° U)
    } else if (skillId === 'berserk_fury') {
      this.berserkTimer = 14 + rank * 2;
      this.audio.playLevelUp();
      this.spawnRingVfx(this.saveData.x, this.saveData.z, 0xf97316, 0.5, 4.2, 0.52);
      strikeRadial(this.saveData.x, this.saveData.z, 4.2, 1.4);
      this.showToast('¡Furia Berserker activa (+35% Daño y Velocidad)!');
    } else if (skillId === 'warrior_bash') {
      this.moveAndResolveCollisions(fx * 2.0, fz * 2.0);
      this.swingAnimTimer = 0.32;
      this.audio.playSwing();
      this.spawnSlashArcVfx(0xf59e0b, 2.3);
      strikeLineOrCone(4.8, 0.15, 2.6);
    } else if (skillId === 'iron_cleave') {
      this.swingAnimTimer = 0.36;
      this.audio.playSwing();
      this.spawnSlashArcVfx(0xea580c, 2.7);
      this.spawnRingVfx(this.saveData.x, this.saveData.z, 0xf59e0b, 0.6, 4.6, 0.35);
      strikeLineOrCone(5.4, -0.15, 2.2);
    } else if (skillId === 'warrior_execution') {
      this.moveAndResolveCollisions(fx * 2.6, fz * 2.6);
      this.swingAnimTimer = 0.42;
      this.audio.playHit(true);
      this.spawnRingVfx(this.saveData.x, this.saveData.z, 0xdc2626, 0.8, 6.8, 0.5);
      strikeRadial(this.saveData.x, this.saveData.z, 6.8, 3.0);

    // MAGO (1° Z -> 2° X -> 3° G -> 4° U)
    } else if (skillId === 'arcane_bolt') {
      this.swingAnimTimer = 0.28;
      this.audio.playSwing();
      for (let s = 1; s <= 3; s++) {
        this.spawnRingVfx(this.saveData.x + fx * s * 2.7, this.saveData.z + fz * s * 2.7, 0x38bdf8, 0.28, 1.15, 0.28);
      }
      strikeLineOrCone(9.5, 0.42, 1.2);
    } else if (skillId === 'frost_nova') {
      this.whirlAnimTimer = 0.38;
      this.audio.playLevelUp();
      this.aegisTimer = Math.max(this.aegisTimer, 10 + rank * 2);
      const healAmt = Math.round(this.getMaxHp() * (0.18 + rank * 0.02));
      this.saveData.hp = Math.min(this.getMaxHp(), this.saveData.hp + healAmt);
      this.spawnRingVfx(this.saveData.x, this.saveData.z, 0x60a5fa, 0.7, 6.5, 0.52);
      strikeRadial(this.saveData.x, this.saveData.z, 6.5, 1.8);
    } else if (skillId === 'arcane_meteor') {
      this.swingAnimTimer = 0.4;
      this.audio.playHit(true);
      const tx = this.saveData.x + fx * 4.5;
      const tz = this.saveData.z + fz * 4.5;
      this.spawnRingVfx(tx, tz, 0x38bdf8, 0.8, 7.2, 0.55);
      this.spawnRingVfx(tx, tz, 0xf59e0b, 0.4, 4.8, 0.42);
      strikeRadial(tx, tz, 7.2, 2.0);
    } else if (skillId === 'elemental_cataclysm') {
      this.whirlAnimTimer = 0.45;
      this.audio.playHit(true);
      const tx = this.saveData.x + fx * 4.0;
      const tz = this.saveData.z + fz * 4.0;
      this.spawnRingVfx(tx, tz, 0x0ea5e9, 0.9, 8.5, 0.58);
      this.spawnRingVfx(tx, tz, 0xef4444, 0.5, 6.0, 0.45);
      strikeRadial(tx, tz, 8.5, 2.6);

    // SUMMONER (1° Z -> 2° X -> 3° G -> 4° U)
    } else if (skillId === 'spirit_pact') {
      this.aegisTimer = 15 + rank * 2;
      this.auraTimer = Math.max(this.auraTimer, 14 + rank * 2);
      const healAmt = Math.round(this.getMaxHp() * (0.22 + rank * 0.03));
      this.saveData.hp = Math.min(this.getMaxHp(), this.saveData.hp + healAmt);
      this.audio.playLevelUp();
      this.spawnRingVfx(this.saveData.x, this.saveData.z, 0x14b8a6, 0.6, 4.5, 0.55);
      strikeRadial(this.saveData.x, this.saveData.z, 4.5, 1.1, 0, 0.12);
      this.showToast(`¡Pacto Espiritual (+${healAmt} HP y +38% Daño)!`);
    } else if (skillId === 'spirit_lash') {
      this.swingAnimTimer = 0.32;
      this.audio.playSwing();
      this.spawnSlashArcVfx(0x2dd4bf, 2.8);
      strikeLineOrCone(6.5, 0.22, 1.5, 0, 0.1);
    } else if (skillId === 'soul_totem') {
      this.swingAnimTimer = 0.34;
      this.audio.playSwing();
      this.spawnRingVfx(this.saveData.x + fx * 2.2, this.saveData.z + fz * 2.2, 0x14b8a6, 0.6, 7.5, 0.45);
      strikeRadial(this.saveData.x + fx * 2.2, this.saveData.z + fz * 2.2, 7.5, 1.3, 0, 0.14);
    } else if (skillId === 'abyssal_summon') {
      this.whirlAnimTimer = 0.42;
      this.audio.playHit(true);
      const tx = this.saveData.x + fx * 3.5;
      const tz = this.saveData.z + fz * 3.5;
      this.spawnRingVfx(tx, tz, 0x0d9488, 0.9, 8.5, 0.6);
      this.spawnRingVfx(tx, tz, 0xa855f7, 0.5, 5.8, 0.45);
      strikeRadial(tx, tz, 8.5, 2.2, 0, 0.18);

    // NINJA (1° Z -> 2° X -> 3° G -> 4° U)
    } else if (skillId === 'ninja_kunai_flurry') {
      this.swingAnimTimer = 0.26;
      this.audio.playSwing();
      for (let s = 1; s <= 3; s++) {
        this.spawnRingVfx(this.saveData.x + fx * s * 2.5, this.saveData.z + fz * s * 2.5, 0x10b981, 0.22, 0.95, 0.24);
      }
      strikeLineOrCone(8.2, 0.35, 1.1);
    } else if (skillId === 'shadow_ambush') {
      this.moveAndResolveCollisions(fx * 3.4, fz * 3.4);
      this.swingAnimTimer = 0.3;
      this.audio.playSwing();
      this.spawnSlashArcVfx(0x10b981, 2.3);
      this.spawnRingVfx(this.saveData.x, this.saveData.z, 0x10b981, 0.4, 4.9, 0.32);
      strikeRadial(this.saveData.x, this.saveData.z, 4.9, 1.4);
    } else if (skillId === 'poison_cloud') {
      this.whirlAnimTimer = 0.35;
      this.audio.playHit(false);
      this.spawnRingVfx(this.saveData.x, this.saveData.z, 0x34d399, 0.7, 6.0, 0.55);
      strikeRadial(this.saveData.x, this.saveData.z, 6.0, 1.1);
    } else if (skillId === 'phantom_shuriken') {
      this.whirlAnimTimer = 0.42;
      this.audio.playSwing();
      for (let s = 1; s <= 4; s++) {
        this.spawnRingVfx(this.saveData.x + fx * s * 2.3, this.saveData.z + fz * s * 2.3, 0x10b981, 0.35, 1.7, 0.32);
      }
      this.spawnRingVfx(this.saveData.x, this.saveData.z, 0x059669, 0.8, 7.5, 0.45);
      strikeLineOrCone(10.0, 0.2, 2.1);

    // ARQUERO (1° Z -> 2° X -> 3° G -> 4° U)
    } else if (skillId === 'archer_quick_shot') {
      this.swingAnimTimer = 0.26;
      this.audio.playSwing();
      for (let s = 1; s <= 4; s++) {
        this.spawnRingVfx(this.saveData.x + fx * s * 2.6, this.saveData.z + fz * s * 2.6, 0xa855f7, 0.2, 0.9, 0.24);
      }
      strikeLineOrCone(11.0, 0.48, 1.4);
    } else if (skillId === 'archer_frost_arrow') {
      this.swingAnimTimer = 0.3;
      this.audio.playLevelUp();
      this.aegisTimer = Math.max(this.aegisTimer, 9 + rank * 2);
      this.spawnRingVfx(this.saveData.x + fx * 3.8, this.saveData.z + fz * 3.8, 0x60a5fa, 0.45, 3.2, 0.4);
      strikeLineOrCone(9.5, 0.32, 1.9);
    } else if (skillId === 'archer_arrow_rain') {
      this.swingAnimTimer = 0.36;
      this.audio.playSwing();
      const tx = this.saveData.x + fx * 5.8;
      const tz = this.saveData.z + fz * 5.8;
      this.spawnRingVfx(tx, tz, 0xc084fc, 0.8, 7.2, 0.55);
      this.spawnRingVfx(tx, tz, 0xfbbf24, 0.4, 4.6, 0.4);
      strikeRadial(tx, tz, 7.2, 1.6);
    } else if (skillId === 'archer_piercing_snipe') {
      this.swingAnimTimer = 0.34;
      this.audio.playHit(true);
      for (let s = 1; s <= 5; s++) {
        this.spawnRingVfx(this.saveData.x + fx * s * 2.4, this.saveData.z + fz * s * 2.4, 0xe879f9, 0.28, 1.35, 0.3);
      }
      strikeLineOrCone(12.5, 0.45, 2.8);

    // LADRÓN (1° Z -> 2° X -> 3° G -> 4° U)
    } else if (skillId === 'thief_swift_cut') {
      this.swingAnimTimer = 0.26;
      this.audio.playSwing();
      this.spawnSlashArcVfx(0x84cc16, 2.2);
      strikeLineOrCone(4.8, 0.1, 1.3, 6);
    } else if (skillId === 'venom_dash') {
      this.moveAndResolveCollisions(fx * 3.6, fz * 3.6);
      this.swingAnimTimer = 0.32;
      this.audio.playSwing();
      this.spawnRingVfx(this.saveData.x, this.saveData.z, 0x84cc16, 0.6, 5.8, 0.45);
      strikeRadial(this.saveData.x, this.saveData.z, 5.8, 1.5, 8);
    } else if (skillId === 'thief_smoke_blade') {
      this.whirlAnimTimer = 0.36;
      this.demonShieldTimer = Math.max(this.demonShieldTimer, 8 + rank);
      this.audio.playHit(false);
      this.spawnRingVfx(this.saveData.x, this.saveData.z, 0xa3e635, 0.7, 6.2, 0.5);
      strikeRadial(this.saveData.x, this.saveData.z, 6.2, 1.7, 10);
    } else if (skillId === 'golden_heist') {
      this.moveAndResolveCollisions(fx * 3.0, fz * 3.0);
      this.whirlAnimTimer = 0.4;
      this.audio.playHit(true);
      this.spawnRingVfx(this.saveData.x, this.saveData.z, 0xbef264, 0.8, 7.4, 0.5);
      this.spawnRingVfx(this.saveData.x, this.saveData.z, 0xfbbf24, 0.5, 5.0, 0.4);
      strikeRadial(this.saveData.x, this.saveData.z, 7.4, 2.4, 18);
    }

    if (comboToast) {
      this.showToast(comboToast);
    }
    this.emitHud();
  }

  public attack() {
    if (!this.gameActive || this.saveData.hp <= 0) return;
    if (this.attackCooldown > 0 || this.saveData.stamina < 6) return;

    const weapon = ITEM_CATALOG[this.saveData.equippedWeapon] ?? ITEM_CATALOG.wasteland_sword;
    const dmg = this.getWeaponBaseDamage();
    const isRanged =
      weapon.weaponVisual === 'bow' ||
      weapon.weaponVisual === 'staff' ||
      weapon.weaponVisual === 'shuriken';
    const baseRange = weapon.weaponRange ?? 3.1;
    const classRangeMult =
      this.saveData.heroClass === 'mago' ||
      this.saveData.heroClass === 'summoner' ||
      this.saveData.heroClass === 'arquero'
        ? 1.15
        : 1;
    const range = baseRange * classRangeMult;
    const baseCd = weapon.attackCooldown ?? 0.36;
    const cd = this.berserkTimer > 0 ? Math.max(0.16, baseCd * 0.72) : baseCd;

    this.saveData.stamina = Math.max(0, this.saveData.stamina - 6);
    if (!this.saveData.isAdmin) {
      this.saveData.weaponDurability = Math.max(0, (this.saveData.weaponDurability ?? 100) - 0.45);
    }
    this.attackCooldown = cd;
    this.swingAnimTimer = 0.28;
    this.audio.playSwing();
    const fx = Math.sin(this.saveData.yaw);
    const fz = Math.cos(this.saveData.yaw);

    if (isRanged) {
      const tracerColor =
        this.saveData.heroClass === 'mago'
          ? 0x38bdf8
          : this.saveData.heroClass === 'summoner'
            ? 0x14b8a6
            : this.saveData.heroClass === 'ninja'
              ? 0x10b981
              : this.saveData.heroClass === 'arquero'
                ? 0xc084fc
                : 0xa3e635;
      this.spawnRingVfx(this.saveData.x + fx * 3.4, this.saveData.z + fz * 3.4, tracerColor, 0.2, 0.85, 0.22);
      this.spawnRingVfx(this.saveData.x + fx * 6.2, this.saveData.z + fz * 6.2, 0xfbbf24, 0.22, 1.1, 0.26);
    } else {
      this.spawnSlashArcVfx(
        this.auraTimer > 0 ? 0x38bdf8 : KINGDOMS[this.saveData.kingdom]?.auraHex ?? 0xfbbf24,
        1.55,
      );
    }

    let hitEnemy = false;
    for (const enemy of this.enemies) {
      if (!enemy.alive) continue;
      const dx = enemy.x - this.saveData.x;
      const dz = enemy.z - this.saveData.z;
      const dist = Math.hypot(dx, dz);
      if (dist <= range + 1.0) {
        const dot = dist > 0.01 ? (dx / dist) * fx + (dz / dist) * fz : 1;
        if (dot > -0.1 || dist < 1.9) {
          this.damageEnemy(enemy, dmg, 0.9);
          hitEnemy = true;
          if (!enemy.kingdom || enemy.kingdom !== this.saveData.kingdom) {
            this.audio.playHit(false);
          }
        }
      }
    }

    if (this.hitRemotePlayersInRange(range, dmg, weapon.shortName, -0.1)) {
      hitEnemy = true;
    }

    if (!hitEnemy) {
      const node = this.findNearestResourceNode(3.4);
      if (
        node &&
        (node.kind === 'scrap_pile' ||
          node.kind === 'dead_tree' ||
          node.kind === 'iron_vein' ||
          node.kind === 'metal_vein')
      ) {
        this.harvestNode(node);
      }
    }
    this.emitHud();
  }

  public interact() {
    if (!this.gameActive || this.saveData.hp <= 0) return;

    // 0. Nearest Ground Drop
    const drop = this.findNearestGroundDrop(2.8);
    if (drop) {
      this.pickupGroundDrop(drop);
      return;
    }

    // 1. Portals
    for (const p of this.portals) {
      if (Math.hypot(p.x - this.saveData.x, p.z - this.saveData.z) < 4.2) {
        this.teleportToMap(p.targetMap);
        return;
      }
    }

    // 2. Town Vendors & Baúl Real
    for (const v of this.vendors) {
      if (Math.hypot(v.x - this.saveData.x, v.z - this.saveData.z) < 3.4) {
        this.exitPointerLock();
        this.onOpenVendor(v.vendorType);
        return;
      }
    }

    // 3. Radio Beacon
    if (this.saveData.currentMap === 'yermo') {
      const distBeacon = Math.hypot(BEACON_POS.x - this.saveData.x, BEACON_POS.z - this.saveData.z);
      if (distBeacon < 4.5 && !this.saveData.beaconRepaired) {
        if (this.getItemQty('radio_part') > 0) {
          this.removeItem('radio_part', 1);
          this.saveData.beaconRepaired = true;
          this.applyBeaconRepairedVisuals();
          this.saveData.coins += 120;
          this.grantXp(160);
          this.audio.playLevelUp();
          this.showToast('¡Baliza de Radio reactivada! (+120 Yuanes y +160 XP)');
          this.persistSave();
          this.emitHud();
        } else {
          this.showToast('Necesitas 1 Núcleo de Baliza (antenas caídas)');
        }
        return;
      }
    }

    // 4. Camp Structures
    for (const st of this.structures) {
      const d = Math.hypot(st.data.x - this.saveData.x, st.data.z - this.saveData.z);
      if (d < 3.3) {
        if (st.data.type === 'campfire') {
          if (this.getItemQty('wood') > 0) {
            this.removeItem('wood', 1);
            st.data.fuel = Math.min(240, st.data.fuel + 120);
            this.audio.playCraft();
            this.showToast('Fogata avivada con Madera Seca');
            this.persistSave();
            this.emitHud();
            return;
          }
        } else if (st.data.type === 'water_collector') {
          if (st.data.waterReady >= 1) {
            const take = Math.floor(st.data.waterReady);
            st.data.waterReady -= take;
            this.addItem('clean_water', take);
            this.audio.playGather();
            this.showToast(`Recogiste ${take} Agua Purificada`);
            this.persistSave();
            this.emitHud();
            return;
          } else {
            this.showToast('Colector condensando rocío...');
            return;
          }
        } else if (st.data.type === 'shelter') {
          this.saveData.dayTime = 0.3;
          this.saveData.dayCount += 1;
          this.saveData.hp = Math.min(this.getMaxHp(), this.saveData.hp + 60);
          this.saveData.warmth = 100;
          this.saveData.stamina = this.getMaxStamina();
          this.audio.playLevelUp();
          this.showToast(`Descansaste hasta el Día ${this.saveData.dayCount} (+60 HP)`);
          this.persistSave();
          this.emitHud();
          return;
        }
      }
    }

    // 5. Resource Nodes & Ore Veins
    const node = this.findNearestResourceNode(3.6);
    if (node) {
      this.harvestNode(node);
    }
  }

  private findNearestGroundDrop(maxDist: number): GroundDropEntity | null {
    let best: GroundDropEntity | null = null;
    let bestDist = maxDist;
    for (const d of this.groundDrops) {
      const dist = Math.hypot(d.x - this.saveData.x, d.z - this.saveData.z);
      if (dist < bestDist) {
        bestDist = dist;
        best = d;
      }
    }
    return best;
  }

  private findNearestResourceNode(maxDist: number): ResourceNodeEntity | null {
    let best: ResourceNodeEntity | null = null;
    let bestDist = maxDist;
    for (const node of this.resourceNodes) {
      if (node.depleted) continue;
      const d = Math.hypot(node.x - this.saveData.x, node.z - this.saveData.z);
      if (d < bestDist) {
        bestDist = d;
        best = node;
      }
    }
    return best;
  }

  private harvestNode(node: ResourceNodeEntity) {
    const hasPickaxe =
      this.getItemQty('miner_pickaxe') > 0 || this.saveData.equippedWeapon === 'miner_pickaxe';

    if ((node.kind === 'iron_vein' || node.kind === 'metal_vein') && !hasPickaxe) {
      this.showToast('Compra un Pico de Minero en la tienda del Herrero para minar vetas');
      return;
    }

    node.depleted = true;
    node.respawnTimer = 75;
    node.mesh.visible = false;

    const inDouble = this.isInPvpDoubleZone(node.x, node.z);
    const yieldMult = inDouble ? 2 : 1;
    const bonus = this.saveData.skills.survival >= 2 ? 1 : 0;
    this.saveData.nodesGathered += 1;
    this.advanceDailyContract('nodes', 1);

    if (node.kind === 'iron_vein' || node.kind === 'metal_vein') {
      const qty = ((this.saveData.equippedWeapon === 'miner_pickaxe' ? 3 : 2) + bonus) * yieldMult;
      const elixirDrop = Math.random() < (inDouble ? 0.85 : 0.58) ? 1 : 0;
      if (elixirDrop > 0) {
        this.addItem('upgrade_scroll', elixirDrop);
      }
      const elixirTxt = elixirDrop > 0 ? ' +1 Elixir Weapon' : '';
      if (this.saveData.currentMap === 'abismo_helado') {
        this.addItem('mithril_ore', qty);
        if (Math.random() < 0.45) this.addItem('dark_essence', 1);
        this.showToast(`Minaste +${qty} Mitrilo${elixirTxt} [Abismo PvP]`);
      } else if (this.saveData.currentMap === 'ruinas_rojas') {
        this.addItem('dark_steel', qty);
        this.showToast(`Minaste +${qty} Acero Oscuro${elixirTxt} [Ruinas Party]`);
      } else if (node.x < -28) {
        this.addItem('pure_iron', qty);
        if (Math.random() < 0.55) this.addItem('minor_gem', 1);
        this.showToast(`Minaste +${qty} Hierro Puro y Gemas${elixirTxt} [Vetas Oeste]`);
      } else if (node.kind === 'metal_vein') {
        this.addItem('refined_metal', qty);
        this.addItem('iron_ore', 1 * yieldMult);
        this.showToast(`Minaste +${qty} Metal, +${yieldMult} Hierro${elixirTxt}`);
      } else {
        this.addItem('copper_ore', qty);
        this.addItem('iron_ore', Math.max(1, Math.floor(qty / 2)));
        this.showToast(`Minaste +${qty} Cobre y Hierro${elixirTxt}`);
      }
      this.audio.playHit(true);
    } else if (node.kind === 'scrap_pile') {
      this.addItem('scrap', (2 + bonus) * yieldMult);
      this.audio.playHit(true);
      this.showToast(`+${(2 + bonus) * yieldMult} Chatarra Metálica`);
    } else if (node.kind === 'dead_tree') {
      this.addItem('wood', (2 + bonus) * yieldMult);
      this.audio.playHit(false);
      this.showToast(`+${(2 + bonus) * yieldMult} Madera Seca`);
    } else if (node.kind === 'supply_crate') {
      this.addItem('cloth', 2 * yieldMult);
      this.addItem('iron_ore', 1 * yieldMult);
      this.saveData.coins += 22 * yieldMult;
      if (Math.random() > 0.4) this.addItem('bandage', 1);
      let scrollMsg = '';
      if (Math.random() < 0.35) {
        const scrollPick: ItemId =
          this.saveData.currentMap === 'abismo_helado'
            ? 'scroll_blessing'
            : Math.random() < 0.5
              ? 'scroll_crimson'
              : 'scroll_town';
        this.addItem(scrollPick, 1);
        scrollMsg = ` y ${ITEM_CATALOG[scrollPick].shortName}`;
      }
      this.audio.playGather();
      this.showToast(`Suministros (+Lana, +Hierro, +${22 * yieldMult} Y${scrollMsg})`);
    } else if (node.kind === 'water_barrel') {
      this.addItem('dirty_water', 2);
      this.audio.playGather();
      this.showToast('+2 Agua Turbia (purifícala en fogata)');
    } else if (node.kind === 'berry_bush') {
      this.addItem('berries', 2 + bonus);
      this.audio.playGather();
      this.showToast(`+${2 + bonus} Bayas del Yermo`);
    } else if (node.kind === 'radio_wreck') {
      this.addItem('radio_part', 1);
      this.addItem('refined_metal', 1);
      this.addItem('scroll_crimson', 1);
      this.audio.playCraft();
      this.showToast('¡Núcleo de Baliza, Metal Refinado y Pergamino Carmesí!');
    }

    this.grantXp(24 * yieldMult);
    this.persistSave();
    this.emitHud();
  }

  public respawnAfterDeath() {
    const shelter = this.saveData.structures.find((s) => s.type === 'shelter');
    const sx = shelter ? shelter.x : TOWN_POS.x + 2;
    const sz = shelter ? shelter.z + 2.2 : TOWN_POS.z + 2;

    if (this.saveData.currentMap !== 'yermo') {
      this.loadMapScene('yermo', sx, sz);
    } else {
      this.saveData.x = sx;
      this.saveData.z = sz;
    }

    this.saveData.hp = Math.round(this.getMaxHp() * 0.85);
    this.saveData.stamina = this.getMaxStamina();
    this.saveData.hunger = Math.max(65, this.saveData.hunger);
    this.saveData.thirst = Math.max(65, this.saveData.thirst);
    this.saveData.warmth = 88;
    this.survivor.root.position.set(sx, groundHeightAt(sx, sz, 'yermo') + this.currentYOffset, sz);
    this.showToast('Despertaste a salvo en Ciudad WarCity');
    this.persistSave();
    this.emitHud();
  }

  public resetNewGame() {
    const prevClass = normalizeHeroClass(this.saveData?.heroClass);
    const prevGender = this.saveData?.gender ?? 'male';
    const prevName = this.saveData?.playerName ?? 'Guerrero';
    clearSavedSurvivalProgress();
    this.saveData = createInitialSave(prevClass, prevGender, prevName);
    this.auraTimer = 0;
    this.berserkTimer = 0;
    this.demonShieldTimer = 0;
    this.aegisTimer = 0;
    this.blessingTimer = 0;
    this.currentYOffset = 0;
    this.skillCooldowns = emptyMartialRanks(0);
    this.refreshSurvivorVisuals();
    this.loadMapScene('yermo', this.saveData.x, this.saveData.z);
    this.persistSave(true);
    this.emitHud();
  }

  private scheduleNextFrame() {
    if (this.disposed) return;
    if (this.isSoftwareGl) {
      this.rafId = requestAnimationFrame(() => {
        if (this.disposed) return;
        this.timeoutId = window.setTimeout(() => this.tick(), 16);
      });
    } else {
      this.rafId = requestAnimationFrame(() => this.tick());
    }
  }

  private tick() {
    if (this.disposed) return;
    const now = performance.now();
    const dt = Math.min((now - this.lastTimestamp) / 1000, 0.05);
    this.lastTimestamp = now;

    if (this.toastTimer > 0) {
      this.toastTimer -= dt;
      if (this.toastTimer <= 0) {
        this.toastMessage = null;
      }
    }
    if (this.localSpeechTimer > 0) {
      this.localSpeechTimer -= dt;
      if (this.localSpeechTimer <= 0 && this.localSpeechSprite) {
        this.survivor.root.remove(this.localSpeechSprite);
        this.localSpeechSprite.material.map?.dispose();
        this.localSpeechSprite.material.dispose();
        this.localSpeechSprite = null;
      }
    }

    for (const p of this.portals) {
      p.ringMesh.rotation.z += dt * 1.4;
    }

    this.updateVfx(dt);
    this.updateGroundDrops(dt, now * 0.001);
    this.animateWings(now * 0.001);
    this.updateRemoteAvatars(dt, now * 0.001);

    if (!this.gameActive) {
      const tSec = now * 0.001;
      this.showcaseHeroes.forEach((entry, cid) => {
        const selected = cid === this.saveData.heroClass;
        entry.rig.root.rotation.y = selected ? Math.sin(tSec * 1.1) * 0.38 : Math.sin(tSec * 0.5 + entry.baseX) * 0.08;
        entry.rig.bodyPivot.position.y = Math.sin(tSec * 2.2 + entry.baseX) * 0.025;
      });
      this.updateDayNightAtmosphere();
      this.updateShowcaseCamera(dt);
      this.animateCampfires(tSec);
      this.renderer.render(this.scene, this.camera);
      this.scheduleNextFrame();
      return;
    }

    if (this.saveData.hp > 0) {
      this.updatePlayer(dt, now * 0.001);
      this.updateSurvivalMeters(dt);
      this.updateEnemies(dt);
    }

    if (!this.enemies.some((e) => e.isWorldBoss && e.alive)) {
      this.worldBossTimer -= dt;
      if (this.worldBossTimer <= 0) {
        this.spawnWorldBoss(this.saveData.currentMap);
      }
    }

    this.updateNodesAndStructures(dt);
    this.animateCampfires(now * 0.001);
    this.updateDayNightAtmosphere();
    this.updateDustField(dt);
    this.updateCamera(dt);

    this.renderer.render(this.scene, this.camera);

    this.hudEmitTimer += dt;
    if (this.hudEmitTimer >= 0.09) {
      this.hudEmitTimer = 0;
      this.emitHud();
    }

    this.autoSaveTimer += dt;
    if (this.autoSaveTimer >= 6.0) {
      this.autoSaveTimer = 0;
      this.persistSave();
    }

    this.scheduleNextFrame();
  }

  private updateGroundDrops(dt: number, t: number) {
    for (let i = this.groundDrops.length - 1; i >= 0; i--) {
      const d = this.groundDrops[i];
      d.age += dt;
      d.mesh.rotation.y += dt * 1.8;
      const baseY = groundHeightAt(d.x, d.z, this.saveData.currentMap);
      d.mesh.position.y = baseY + Math.sin(t * 3.2 + i) * 0.08;

      if (this.gameActive && this.saveData.hp > 0 && d.age > 0.55) {
        const dist = Math.hypot(d.x - this.saveData.x, d.z - this.saveData.z);
        if (dist < 1.55) {
          this.pickupGroundDrop(d);
        }
      }
    }
  }

  private updateRemoteAvatars(dt: number, t: number) {
    for (const entity of this.remoteAvatars.values()) {
      const cur = entity.rig.root.position;
      const targetGround = groundHeightAt(entity.targetX, entity.targetZ, this.saveData.currentMap) + entity.targetYOffset;
      const distMoved = Math.hypot(entity.targetX - cur.x, entity.targetZ - cur.z);
      cur.x = THREE.MathUtils.lerp(cur.x, entity.targetX, Math.min(1, dt * 8));
      cur.z = THREE.MathUtils.lerp(cur.z, entity.targetZ, Math.min(1, dt * 8));
      cur.y = THREE.MathUtils.lerp(cur.y, targetGround, Math.min(1, dt * 8));

      let diff = entity.targetYaw - entity.rig.root.rotation.y;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      entity.rig.root.rotation.y += diff * Math.min(1, dt * 10);

      if (entity.rig.wingGroup.visible) {
        const flap = Math.sin(t * (entity.state.isFlying ? 6.8 : 3.4)) * 0.22;
        entity.rig.leftWing.rotation.y = 0.36 + flap;
        entity.rig.rightWing.rotation.y = -0.36 - flap;
      }

      if (entity.state.isMounted && !entity.state.isFlying) {
        animateSurvivorHorse(entity.rig, t, distMoved > 0.08 ? 1.0 : 0, true);
      } else {
        const stride = distMoved > 0.08 && !entity.state.isFlying ? Math.sin(t * 9) * 0.45 : 0;
        entity.rig.leftLeg.rotation.set(stride, 0, 0);
        entity.rig.rightLeg.rotation.set(-stride, 0, 0);
      }
      entity.rig.bodyPivot.rotation.x = entity.state.isFlying ? 0.14 : 0;
    }
  }

  private updateVfx(dt: number) {
    for (let i = this.activeVfx.length - 1; i >= 0; i--) {
      const v = this.activeVfx[i];
      v.age += dt;
      const p = Math.min(1, v.age / v.duration);
      const scale = THREE.MathUtils.lerp(v.startScale, v.endScale, p);
      v.mesh.scale.setScalar(scale);
      v.mat.opacity = (1 - p) * 0.85;
      if (p >= 1) {
        this.scene.remove(v.mesh);
        v.mesh.geometry.dispose();
        v.mat.dispose();
        this.activeVfx.splice(i, 1);
      }
    }
  }

  private updatePlayer(dt: number, t: number) {
    if (this.attackCooldown > 0) this.attackCooldown -= dt;
    if (this.swingAnimTimer > 0) this.swingAnimTimer -= dt;
    if (this.whirlAnimTimer > 0) this.whirlAnimTimer -= dt;
    if (this.dodgeCooldown > 0) this.dodgeCooldown -= dt;
    if (this.blessingTimer > 0) this.blessingTimer = Math.max(0, this.blessingTimer - dt);
    if (this.berserkTimer > 0) this.berserkTimer = Math.max(0, this.berserkTimer - dt);
    if (this.demonShieldTimer > 0) this.demonShieldTimer = Math.max(0, this.demonShieldTimer - dt);
    if (this.aegisTimer > 0) this.aegisTimer = Math.max(0, this.aegisTimer - dt);
    if (this.comboTimer > 0) {
      this.comboTimer = Math.max(0, this.comboTimer - dt);
      if (this.comboTimer <= 0) this.comboStep = 0;
    }

    for (const sk of MARTIAL_SKILLS) {
      if (this.skillCooldowns[sk.id] > 0) {
        this.skillCooldowns[sk.id] = Math.max(0, this.skillCooldowns[sk.id] - dt);
      }
    }

    if (this.auraTimer > 0) {
      this.auraTimer = Math.max(0, this.auraTimer - dt);
      const auraHex =
        this.saveData.heroClass === 'arquero'
          ? 0xa855f7
          : this.saveData.heroClass === 'summoner'
            ? 0x14b8a6
            : 0x38bdf8;
      this.survivor.auraBladeMat.color.setHex(auraHex);
      this.survivor.auraBladeMat.emissive.setHex(auraHex);
      this.survivor.auraBladeMat.opacity = 0.58;
      this.survivor.auraBladeMat.emissiveIntensity = 1.6 + Math.sin(t * 10) * 0.4;
    } else if (this.berserkTimer > 0) {
      const auraHex = 0xf97316;
      this.survivor.auraBladeMat.color.setHex(auraHex);
      this.survivor.auraBladeMat.emissive.setHex(auraHex);
      this.survivor.auraBladeMat.opacity = 0.5;
      this.survivor.auraBladeMat.emissiveIntensity = 1.45 + Math.sin(t * 12) * 0.35;
    } else if (this.aegisTimer > 0 || this.demonShieldTimer > 0) {
      const auraHex = this.aegisTimer > 0 ? 0xfacc15 : 0xa855f7;
      this.survivor.auraBladeMat.color.setHex(auraHex);
      this.survivor.auraBladeMat.emissive.setHex(auraHex);
      this.survivor.auraBladeMat.opacity = 0.42;
      this.survivor.auraBladeMat.emissiveIntensity = 1.3 + Math.sin(t * 8) * 0.3;
    } else {
      this.survivor.auraBladeMat.opacity = 0;
      this.survivor.auraBladeMat.emissiveIntensity = 0;
    }

    // Enforce NO WINGS at Level 1! Only Admin, Lv >= 150, or winged armors show wings
    this.survivor.wingGroup.visible = this.hasWingsUnlocked();
    if (!this.hasWingsUnlocked() && this.saveData.isFlying) {
      this.saveData.isFlying = false;
    }

    const flying = this.saveData.isFlying && this.hasWingsUnlocked();
    const mounted = Boolean(this.saveData.isMounted && this.saveData.equippedHorse !== 'none' && !flying);
    const targetYOffset = flying ? 1.48 + Math.sin(t * 2.8) * 0.14 : 0;
    this.currentYOffset = THREE.MathUtils.damp(this.currentYOffset, targetYOffset, 8, dt);

    let moveForward = 0;
    let moveStrafe = 0;
    if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) moveForward += 1;
    if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) moveForward -= 1;
    if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) moveStrafe += 1;
    if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) moveStrafe -= 1;

    moveStrafe += this.virtualMoveX;
    moveForward += this.virtualMoveY;

    const inputLen = Math.hypot(moveForward, moveStrafe);
    const wantsSprint =
      (this.keys.has('ShiftLeft') || this.keys.has('ShiftRight') || this.virtualSprint) &&
      inputLen > 0.1 &&
      this.saveData.stamina > 2;

    if (this.dodgeTimer > 0) {
      this.dodgeTimer -= dt;
      const rollSpeed = 11.4 + this.saveData.skills.combat * 0.8;
      this.moveAndResolveCollisions(this.dodgeDirX * rollSpeed * dt, this.dodgeDirZ * rollSpeed * dt, flying);
      this.survivor.bodyPivot.rotation.x += dt * Math.PI * 5.8;
      this.isMoving = true;
    } else {
      const targetGlideTilt = flying ? (inputLen > 0.1 ? 0.24 : 0.05) : 0;
      this.survivor.bodyPivot.rotation.x = THREE.MathUtils.damp(
        this.survivor.bodyPivot.rotation.x,
        targetGlideTilt,
        12,
        dt,
      );

      if (inputLen > 0.08) {
        const nf = moveForward / Math.max(inputLen, 1);
        const ns = moveStrafe / Math.max(inputLen, 1);

        this._vForward.set(-Math.sin(this.camYaw), 0, -Math.cos(this.camYaw)).normalize();
        this._vRight.set(Math.cos(this.camYaw), 0, -Math.sin(this.camYaw)).normalize();
        this._vMove
          .set(0, 0, 0)
          .addScaledVector(this._vForward, nf)
          .addScaledVector(this._vRight, ns)
          .normalize();

        const ninjaBoost = this.saveData.heroClass === 'ninja' ? 1.16 : 1;
        const aireBoost = this.saveData.kingdom === 'aire' ? 1.1 : 1;
        const flightMult = flying ? 2.45 : 1;
        const horseMult =
          mounted && this.saveData.equippedHorse !== 'none'
            ? HORSE_CATALOG[this.saveData.equippedHorse].speedMult
            : 1;
        const adminMult = this.saveData.isAdmin && !flying ? 1.35 : 1;
        const speed = (wantsSprint ? 8.2 : 5.2) * ninjaBoost * aireBoost * flightMult * horseMult * adminMult;
        if (wantsSprint && !flying && !mounted && !this.saveData.isAdmin) {
          this.saveData.stamina = Math.max(0, this.saveData.stamina - 14 * dt);
        }

        this.moveAndResolveCollisions(this._vMove.x * speed * dt, this._vMove.z * speed * dt, flying);

        const targetYaw = Math.atan2(this._vMove.x, this._vMove.z);
        let diff = targetYaw - this.saveData.yaw;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        this.saveData.yaw += diff * Math.min(1, dt * 13);

        this.isMoving = true;
        this.walkAnimTime += dt * (wantsSprint ? 13 : 8.5);
        if (!flying) {
          this.stepSoundTimer -= dt;
          if (this.stepSoundTimer <= 0) {
            this.stepSoundTimer = mounted ? 0.24 : wantsSprint ? 0.27 : 0.42;
            this.audio.playFootstep(wantsSprint || mounted);
          }
        }
      } else {
        this.isMoving = false;
      }
    }

    if (!wantsSprint && this.dodgeTimer <= 0) {
      const regen = 20 + this.saveData.skills.survival * 3;
      this.saveData.stamina = Math.min(this.getMaxStamina(), this.saveData.stamina + regen * dt);
    }

    const groundY = groundHeightAt(this.saveData.x, this.saveData.z, this.saveData.currentMap);
    this.survivor.root.position.set(this.saveData.x, groundY + this.currentYOffset, this.saveData.z);
    if (this.whirlAnimTimer > 0) {
      this.survivor.root.rotation.y += dt * Math.PI * 8;
    } else {
      this.survivor.root.rotation.y = this.saveData.yaw;
    }

    const targetCapeTilt = flying
      ? 0.65
      : this.isMoving
        ? wantsSprint || mounted
          ? 0.58
          : 0.34
        : 0.08 + Math.sin(t * 2.5) * 0.05;
    this.survivor.capePivot.rotation.x = THREE.MathUtils.damp(
      this.survivor.capePivot.rotation.x,
      targetCapeTilt,
      8,
      dt,
    );

    const stride = !flying && !mounted && this.isMoving ? Math.sin(this.walkAnimTime) * (wantsSprint ? 0.72 : 0.5) : 0;
    const hoverLeg = flying ? -0.22 : 0;
    if (mounted) {
      animateSurvivorHorse(this.survivor, t, this.isMoving ? (wantsSprint ? 1.15 : 0.85) : 0, true);
    } else {
      this.survivor.bodyPivot.position.y = 0;
      this.survivor.leftLeg.rotation.set(
        THREE.MathUtils.damp(this.survivor.leftLeg.rotation.x, stride + hoverLeg, 14, dt),
        0,
        0,
      );
      this.survivor.rightLeg.rotation.set(
        THREE.MathUtils.damp(this.survivor.rightLeg.rotation.x, -stride + hoverLeg * 0.5, 14, dt),
        0,
        0,
      );
    }
    this.survivor.leftArm.rotation.x = THREE.MathUtils.damp(this.survivor.leftArm.rotation.x, -stride * 0.7, 14, dt);

    if (this.swingAnimTimer > 0) {
      const p = 1 - this.swingAnimTimer / 0.28;
      const swing = Math.sin(p * Math.PI) * 1.95;
      this.survivor.rightArm.rotation.x = -0.75 - swing;
      this.survivor.rightArm.rotation.y = -0.35 + p * 0.95;
      this.survivor.torso.rotation.y = -0.28 + p * 0.56;
    } else {
      this.survivor.rightArm.rotation.x = THREE.MathUtils.damp(
        this.survivor.rightArm.rotation.x,
        stride * 0.65 - 0.18,
        14,
        dt,
      );
      this.survivor.rightArm.rotation.y = THREE.MathUtils.damp(this.survivor.rightArm.rotation.y, 0, 12, dt);
      this.survivor.torso.rotation.y = THREE.MathUtils.damp(this.survivor.torso.rotation.y, 0, 12, dt);
      this.survivor.torso.rotation.x = THREE.MathUtils.damp(
        this.survivor.torso.rotation.x,
        wantsSprint ? 0.16 : this.isMoving ? 0.06 : 0,
        10,
        dt,
      );
    }
  }

  private moveAndResolveCollisions(dx: number, dz: number, ignoreLowColliders = false) {
    let nx = this.saveData.x + dx;
    let nz = this.saveData.z + dz;

    const dist = Math.hypot(nx, nz);
    if (dist > PLAYABLE_RADIUS) {
      const ratio = PLAYABLE_RADIUS / dist;
      nx *= ratio;
      nz *= ratio;
    }

    if (!ignoreLowColliders) {
      for (const c of this.colliders) {
        const cx = nx - c.x;
        const cz = nz - c.z;
        const d = Math.hypot(cx, cz);
        const minD = c.radius + 0.45;
        if (d < minD && d > 0.001) {
          nx = c.x + (cx / d) * minD;
          nz = c.z + (cz / d) * minD;
        }
      }
    }

    this.saveData.x = nx;
    this.saveData.z = nz;
  }

  private isInTown(): boolean {
    return (
      this.saveData.currentMap === 'yermo' &&
      Math.hypot(this.saveData.x - TOWN_POS.x, this.saveData.z - TOWN_POS.z) < TOWN_SAFE_RADIUS
    );
  }

  private updateSurvivalMeters(dt: number) {
    this.saveData.dayTime += dt / 240;
    if (this.saveData.dayTime >= 1) {
      this.saveData.dayTime -= 1;
      this.saveData.dayCount += 1;
      this.grantXp(30);
      this.showToast(`Amanece el Día ${this.saveData.dayCount} (+30 XP)`);
    }

    if (this.saveData.isAdmin) {
      this.saveData.hunger = 100;
      this.saveData.thirst = 100;
      this.saveData.warmth = 100;
      this.saveData.hp = Math.min(this.getMaxHp(), this.saveData.hp + dt * 40);
      return;
    }

    const inTown = this.isInTown();
    const survivalResist = Math.max(0.55, 1 - this.saveData.skills.survival * 0.1);
    this.saveData.hunger = Math.max(0, this.saveData.hunger - dt * (inTown ? 0.1 : 0.34) * survivalResist);
    this.saveData.thirst = Math.max(0, this.saveData.thirst - dt * (inTown ? 0.12 : 0.42) * survivalResist);

    const isNight = this.saveData.dayTime < 0.22 || this.saveData.dayTime > 0.78;
    const nearFire = this.isNearCampfire() || inTown;
    const isIceMap = this.saveData.currentMap === 'abismo_helado';

    if (nearFire) {
      this.saveData.warmth = Math.min(100, this.saveData.warmth + dt * 11.5);
      if (this.saveData.hunger > 25 && this.saveData.thirst > 25) {
        this.saveData.hp = Math.min(this.getMaxHp(), this.saveData.hp + dt * (inTown ? 3.2 : 1.8));
      }
    } else if (isNight || isIceMap) {
      const baseCold = isIceMap ? 1.35 : 1.15;
      const coldRate = Math.max(0.45, baseCold - this.saveData.skills.vigor * 0.2);
      this.saveData.warmth = Math.max(0, this.saveData.warmth - dt * coldRate);
    } else {
      this.saveData.warmth = Math.min(88, this.saveData.warmth + dt * 1.2);
    }

    let drainHp = 0;
    if (this.saveData.hunger <= 0) drainHp += 1.4;
    if (this.saveData.thirst <= 0) drainHp += 1.8;
    if (this.saveData.warmth <= 0) drainHp += 1.5;
    if (drainHp > 0) {
      this.saveData.hp = Math.max(0, this.saveData.hp - drainHp * dt);
    }
  }

  private updateEnemies(dt: number) {
    const isNight = this.saveData.dayTime < 0.22 || this.saveData.dayTime > 0.78;
    const playerInTown = this.isInTown();
    const mapId = this.saveData.currentMap;

    for (const enemy of this.enemies) {
      if (!enemy.alive) {
        enemy.respawnTimer -= dt;
        if (enemy.respawnTimer <= 0) {
          enemy.alive = true;
          enemy.hp = enemy.maxHp;
          enemy.x = enemy.homeX;
          enemy.z = enemy.homeZ;
          enemy.rig.root.visible = true;
        }
        continue;
      }

      if (enemy.attackCooldown > 0) enemy.attackCooldown -= dt;
      if (enemy.hitFlashTimer > 0) {
        enemy.hitFlashTimer -= dt;
        enemy.rig.eyeMat.emissiveIntensity = 4.0;
      } else {
        enemy.rig.eyeMat.emissiveIntensity = 1.6;
      }

      const isSameKingdomAlly = Boolean(enemy.kingdom && enemy.kingdom === this.saveData.kingdom);
      const dx = this.saveData.x - enemy.x;
      const dz = this.saveData.z - enemy.z;
      const distPlayer = Math.hypot(dx, dz);
      const aggroRadius = isNight ? 18 : 13;

      let speedFactor = 0.4;
      let moveAngle = enemy.yaw;

      if (!isSameKingdomAlly && distPlayer < aggroRadius && !playerInTown && !this.saveData.isFlying) {
        moveAngle = Math.atan2(dx, dz);
        speedFactor = distPlayer > 1.85 ? 1.0 : 0;

        if (distPlayer <= 2.0 && enemy.attackCooldown <= 0 && this.dodgeTimer <= 0) {
          enemy.attackCooldown = 1.65;
          const defense = this.getTotalDefense();
          const finalDamage = this.saveData.isAdmin
            ? 0
            : Math.max(1, enemy.damage - Math.floor(defense * 0.55));
          if (finalDamage > 0) {
            this.saveData.hp = Math.max(0, this.saveData.hp - finalDamage);
            this.saveData.armorDurability = Math.max(0, (this.saveData.armorDurability ?? 100) - 0.65);
            this.audio.playHurt();
            if (this.saveData.hp <= 0) {
              this.showToast('Caíste en batalla...');
              this.exitPointerLock();
              this.emitHud();
            }
          }
        }
      } else {
        enemy.patrolAngle += dt * 0.45;
        const targetX = enemy.homeX + Math.cos(enemy.patrolAngle) * 5.5;
        const targetZ = enemy.homeZ + Math.sin(enemy.patrolAngle) * 5.5;
        moveAngle = Math.atan2(targetX - enemy.x, targetZ - enemy.z);
      }

      let diff = moveAngle - enemy.yaw;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      enemy.yaw += diff * Math.min(1, dt * 8);

      if (speedFactor > 0) {
        const nx = enemy.x + Math.sin(enemy.yaw) * enemy.speed * speedFactor * dt;
        const nz = enemy.z + Math.cos(enemy.yaw) * enemy.speed * speedFactor * dt;
        const blockedByTown =
          mapId === 'yermo' && Math.hypot(nx - TOWN_POS.x, nz - TOWN_POS.z) <= TOWN_SAFE_RADIUS + 1.5;
        if (!blockedByTown) {
          enemy.x = nx;
          enemy.z = nz;
        }
        enemy.animPhase += dt * (speedFactor > 0.7 ? 12 : 6);
      }

      const gy = groundHeightAt(enemy.x, enemy.z, mapId);
      enemy.rig.root.position.set(enemy.x, gy, enemy.z);
      enemy.rig.root.rotation.y = enemy.yaw;

      const s = Math.sin(enemy.animPhase) * (speedFactor > 0 ? 0.55 : 0.08);
      if (enemy.rig.isHumanoid) {
        if (enemy.rig.legs[0]) enemy.rig.legs[0].rotation.x = s;
        if (enemy.rig.legs[1]) enemy.rig.legs[1].rotation.x = -s;
        if (enemy.rig.arms[0]) enemy.rig.arms[0].rotation.x = -s * 0.7;
        if (enemy.rig.arms[1]) {
          enemy.rig.arms[1].rotation.x =
            enemy.attackCooldown > 1.2 ? -1.4 : s * 0.6 - 0.35;
        }
      } else {
        if (enemy.rig.legs[0]) enemy.rig.legs[0].rotation.x = s;
        if (enemy.rig.legs[1]) enemy.rig.legs[1].rotation.x = -s;
        if (enemy.rig.legs[2]) enemy.rig.legs[2].rotation.x = -s;
        if (enemy.rig.legs[3]) enemy.rig.legs[3].rotation.x = s;
        if (enemy.rig.tail) enemy.rig.tail.rotation.y = Math.sin(enemy.animPhase * 0.6) * 0.25;
      }
      enemy.rig.head.rotation.x = Math.sin(enemy.animPhase * 0.5) * 0.08;
    }
  }

  private updateNodesAndStructures(dt: number) {
    for (const node of this.resourceNodes) {
      if (node.depleted) {
        node.respawnTimer -= dt;
        if (node.respawnTimer <= 0) {
          node.depleted = false;
          node.mesh.visible = true;
        }
      }
    }

    for (const st of this.structures) {
      if (st.data.type === 'campfire' && st.data.fuel > 0) {
        st.data.fuel = Math.max(0, st.data.fuel - dt);
        if (st.data.fuel <= 0) {
          if (st.flameGroup) st.flameGroup.visible = false;
          if (st.fireLight) st.fireLight.intensity = 0;
        }
      } else if (st.data.type === 'water_collector') {
        st.data.waterReady = Math.min(3, st.data.waterReady + dt / 28);
      }
    }
  }

  private animateCampfires(t: number) {
    for (const st of this.structures) {
      if (st.data.type === 'campfire' && st.data.fuel > 0 && st.flameGroup && st.fireLight) {
        st.flameGroup.visible = true;
        const flicker = 0.9 + Math.sin(t * 14 + st.data.x) * 0.14 + Math.cos(t * 23) * 0.08;
        st.flameGroup.scale.set(1, flicker, 1);
        st.fireLight.intensity = 3.2 * flicker;
      }
    }
  }

  private animateWings(t: number) {
    if (!this.survivor?.wingGroup.visible) return;
    const speed = this.saveData.isFlying ? 7.5 : this.isMoving ? 5.2 : 3.2;
    const amp = this.saveData.isFlying ? 0.26 : 0.14;
    const flap = Math.sin(t * speed) * amp;
    this.survivor.leftWing.rotation.y = 0.36 + flap;
    this.survivor.rightWing.rotation.y = -0.36 - flap;
  }

  private updateDayNightAtmosphere() {
    const cfg = MAP_CONFIGS[this.saveData.currentMap];
    this._cSkyDay.setHex(cfg.skyDayHex);
    this._cSkyDusk.setHex(cfg.skyDuskHex);
    this._cSkyNight.setHex(cfg.skyNightHex);

    const t = this.saveData.dayTime;
    const sunElev = Math.sin((t - 0.25) * Math.PI * 2);
    const dayFactor = THREE.MathUtils.clamp((sunElev + 0.2) / 1.2, 0, 1);
    const duskFactor = Math.exp(-Math.pow((Math.abs(sunElev) - 0.08) / 0.22, 2));

    this._cSkyTmp.copy(this._cSkyNight).lerp(this._cSkyDay, dayFactor).lerp(this._cSkyDusk, duskFactor * 0.58);
    (this.scene.background as THREE.Color).copy(this._cSkyTmp);
    this.fog.color.copy(this._cSkyTmp);
    this.fog.density = THREE.MathUtils.lerp(0.0095, 0.0046, dayFactor);

    const angle = (t - 0.25) * Math.PI * 2;
    const sx = this.saveData.x + Math.cos(angle) * 48;
    const sy = Math.max(12, Math.sin(angle) * 56);
    const sz = this.saveData.z + 24;
    this.sunLight.position.set(sx, sy, sz);
    this.sunLight.target.position.set(
      this.saveData.x,
      groundHeightAt(this.saveData.x, this.saveData.z, this.saveData.currentMap),
      this.saveData.z,
    );
    this.sunLight.target.updateMatrixWorld();

    if (sunElev > -0.05) {
      this.sunLight.color.copy(this._cSunDusk).lerp(this._cSunDay, THREE.MathUtils.clamp(sunElev * 2, 0, 1));
      this.sunLight.intensity = 0.95 + dayFactor * 1.3;
    } else {
      this.sunLight.color.copy(this._cMoon);
      this.sunLight.intensity = 0.65;
    }

    this.hemiLight.color.copy(this._cHemiSkyNight).lerp(this._cHemiSkyDay, dayFactor);
    this.hemiLight.groundColor.copy(this._cHemiGroundNight).lerp(this._cHemiGroundDay, dayFactor);
    this.hemiLight.intensity = 0.54 + dayFactor * 0.42;

    const isDark = dayFactor < 0.38;
    this.survivor.headlampLight.intensity = isDark ? 3.2 : 0;
  }

  private updateDustField(dt: number) {
    const pos = this.dustPoints.geometry.attributes.position as THREE.BufferAttribute;
    const px = this.saveData.x;
    const pz = this.saveData.z;
    for (let i = 0; i < pos.count; i++) {
      let x = pos.getX(i) + dt * 1.3;
      let z = pos.getZ(i) + dt * 0.65;
      if (x - px > 22) x -= 44;
      if (x - px < -22) x += 44;
      if (z - pz > 22) z -= 44;
      if (z - pz < -22) z += 44;
      pos.setX(i, x);
      pos.setZ(i, z);
    }
    pos.needsUpdate = true;
  }

  private updateShowcaseCamera(dt: number) {
    const base = this.showcaseGroup.position;
    const w = this.container?.clientWidth ?? 1280;
    const isNarrow = w < 768;
    const activeEntry = this.showcaseHeroes.get(this.saveData.heroClass);

    if (this.showcaseViewMode === 'closeup' && activeEntry) {
      const heroX = base.x + activeEntry.rig.root.position.x;
      const heroZ = base.z + activeEntry.rig.root.position.z;
      const heroY = base.y + activeEntry.rig.root.position.y;
      const focusY = isNarrow
        ? heroY + (this.showcasePanelExpanded ? 1.18 : 1.56)
        : heroY + 1.52;
      const focusX = isNarrow ? heroX : heroX - 0.28;
      this._vCamTarget.set(focusX, focusY, heroZ);

      const radius = THREE.MathUtils.clamp((isNarrow ? 1.72 : 1.48) + this.showcaseZoomOffset * 0.45, 0.9, 3.8);
      const camX = heroX + Math.sin(this.showcaseOrbitYaw) * radius;
      const camY = focusY + 0.14 + Math.sin(this.showcaseOrbitPitch) * 0.45;
      const camZ = heroZ + Math.cos(this.showcaseOrbitYaw) * radius;
      this._vCamPos.set(camX, camY, camZ);
      const alpha = 1 - Math.exp(-12 * dt);
      this.camera.position.lerp(this._vCamPos, alpha);
      this.camera.lookAt(this._vCamTarget);
      return;
    }

    if (this.showcaseViewMode === 'focused' && activeEntry) {
      // Full-body centered view of the selected character so there's zero overlap with adjacent models
      const heroX = base.x + activeEntry.rig.root.position.x;
      const heroZ = base.z + activeEntry.rig.root.position.z;
      const heroY = base.y + activeEntry.rig.root.position.y;
      const focusX = isNarrow ? heroX : this.showcasePanelExpanded ? heroX - 0.55 : heroX;
      const focusY = isNarrow
        ? heroY + (this.showcasePanelExpanded ? 0.42 : 1.0)
        : heroY + 1.0;
      this._vCamTarget.set(focusX, focusY, heroZ);

      const baseDist = isNarrow ? (this.showcasePanelExpanded ? 4.0 : 3.5) : 3.4;
      const radius = THREE.MathUtils.clamp(baseDist + this.showcaseZoomOffset * 0.65, 1.4, 7.5);
      const camX = focusX + Math.sin(this.showcaseOrbitYaw) * radius;
      const camY = heroY + (isNarrow ? 1.52 : 1.58) + Math.sin(this.showcaseOrbitPitch) * 0.95;
      const camZ = heroZ + Math.cos(this.showcaseOrbitYaw) * radius;
      this._vCamPos.set(camX, camY, camZ);
      const alpha = 1 - Math.exp(-14 * dt);
      this.camera.position.lerp(this._vCamPos, alpha);
      this.camera.lookAt(this._vCamTarget);
      return;
    }

    // Wide 6-Hero Lineup Framing (spaced across x: -9.5 .. +9.5)
    const targetX = isNarrow ? base.x : this.showcasePanelExpanded ? base.x - 1.5 : base.x;
    const targetY = isNarrow
      ? base.y + (this.showcasePanelExpanded ? 0.35 : 1.05)
      : base.y + 1.1;
    const targetZ = base.z + 0.1;
    this._vCamTarget.set(targetX, targetY, targetZ);

    const baseDist = isNarrow ? (this.showcasePanelExpanded ? 15.8 : 14.5) : 13.5;
    const radius = THREE.MathUtils.clamp(baseDist + this.showcaseZoomOffset * 1.4, 5.5, 24.0);
    const camX = targetX + Math.sin(this.showcaseOrbitYaw) * radius * 0.92;
    const camY = base.y + (isNarrow ? 3.2 : 3.1) + Math.sin(this.showcaseOrbitPitch) * 2.4;
    const camZ = base.z + Math.cos(this.showcaseOrbitYaw) * radius;
    this._vCamPos.set(camX, camY, camZ);
    const alpha = 1 - Math.exp(-14 * dt);
    this.camera.position.lerp(this._vCamPos, alpha);
    this.camera.lookAt(this._vCamTarget);
  }

  private updateCamera(dt: number) {
    this.camYaw = THREE.MathUtils.damp(this.camYaw, this.targetCamYaw, 26, dt);
    this.camPitch = THREE.MathUtils.damp(this.camPitch, this.targetCamPitch, 26, dt);
    this.camDist = THREE.MathUtils.damp(this.camDist, this.targetCamDist, 18, dt);

    const py = this.survivor.root.position.y;
    const focusY = this.saveData.isMounted ? 1.82 : this.camDist < 3.4 ? 1.42 : 1.32;
    this._vCamTarget.set(this.saveData.x, py + focusY, this.saveData.z);

    const horiz = Math.cos(this.camPitch) * this.camDist;
    const vert = Math.sin(this.camPitch) * this.camDist;

    const desiredX = this.saveData.x + Math.sin(this.camYaw) * horiz;
    const desiredZ = this.saveData.z + Math.cos(this.camYaw) * horiz;
    const terrainClampY = groundHeightAt(desiredX, desiredZ, this.saveData.currentMap) + 0.65;
    const desiredY = Math.max(py + focusY + vert, terrainClampY);

    this._vCamPos.set(desiredX, desiredY, desiredZ);
    const alpha = 1 - Math.exp(-22 * dt);
    this.camera.position.lerp(this._vCamPos, alpha);
    this.camera.lookAt(this._vCamTarget);
  }

  private buildQuests(): QuestObjective[] {
    const hasSkillBook = Object.values(this.saveData.martialRanks).some((r) => r > 0);
    const hasArmor = this.saveData.equippedArmor !== 'armor_nomad';
    const hasOre = this.getItemQty('iron_ore') > 0 || this.getItemQty('refined_metal') > 0;

    return [
      {
        id: 'q1',
        title: 'Minería de Hierro',
        detail: 'Mina una veta de Hierro o recolecta suministros (3 nodos).',
        progress: Math.min(3, this.saveData.nodesGathered),
        target: 3,
        done: this.saveData.nodesGathered >= 3 || hasOre,
      },
      {
        id: 'q2',
        title: 'Visita Ciudad WarCity',
        detail: 'Revisa el Baúl Real o compra un Libro de Habilidad en WarCity.',
        progress: hasSkillBook ? 1 : 0,
        target: 1,
        done: hasSkillBook,
      },
      {
        id: 'q3',
        title: 'Cazador de los Portales',
        detail: 'Derrota 3 monstruos (dejan caer Armadura de Cuero/Lana al suelo).',
        progress: Math.min(3, this.saveData.kills),
        target: 3,
        done: this.saveData.kills >= 3,
      },
      {
        id: 'q4',
        title: 'Forja del Herrero',
        detail: 'Equipa Cuero/Lana o forja Armadura de Hierro en WarCity.',
        progress: hasArmor ? 1 : 0,
        target: 1,
        done: hasArmor,
      },
      {
        id: 'q5',
        title: 'Señal de Auxilio',
        detail: 'Recupera un Núcleo de Baliza y reactiva la Torre Norte.',
        progress: this.saveData.beaconRepaired ? 1 : 0,
        target: 1,
        done: this.saveData.beaconRepaired,
      },
    ];
  }

  private getNearbyPrompt(): NearbyPrompt | null {
    const drop = this.findNearestGroundDrop(2.8);
    if (drop) {
      return {
        id: drop.id,
        label: `Botín en el Suelo: ${drop.label}`,
        sublabel: 'Pulsa E o acércate para recoger',
        kind: 'drop',
        canInteract: true,
      };
    }

    for (const p of this.portals) {
      if (Math.hypot(p.x - this.saveData.x, p.z - this.saveData.z) < 4.2) {
        return {
          id: p.id,
          label: p.label,
          sublabel: p.sublabel,
          kind: 'portal',
          targetMap: p.targetMap,
          canInteract: true,
        };
      }
    }

    for (const v of this.vendors) {
      if (Math.hypot(v.x - this.saveData.x, v.z - this.saveData.z) < 3.4) {
        return {
          id: `vendor_${v.vendorType}`,
          label: v.name,
          sublabel: v.subtitle,
          kind: 'vendor',
          vendorType: v.vendorType,
          canInteract: true,
        };
      }
    }

    if (this.saveData.currentMap === 'yermo') {
      const distBeacon = Math.hypot(BEACON_POS.x - this.saveData.x, BEACON_POS.z - this.saveData.z);
      if (distBeacon < 4.5 && !this.saveData.beaconRepaired) {
        const hasCore = this.getItemQty('radio_part') > 0;
        return {
          id: 'beacon',
          label: 'Torre de Baliza Norte',
          sublabel: hasCore ? 'Activar señal (1 Núcleo)' : 'Requiere 1 Núcleo de Baliza',
          kind: 'beacon',
          canInteract: hasCore,
        };
      }
    }

    for (const st of this.structures) {
      const d = Math.hypot(st.data.x - this.saveData.x, st.data.z - this.saveData.z);
      if (d < 3.3) {
        if (st.data.type === 'campfire') {
          return {
            id: st.data.id,
            label: 'Fogata',
            sublabel: this.getItemQty('wood') > 0 ? 'Añadir 1 Madera seca' : 'Zona cálida (abre B para cocinar)',
            kind: 'campfire',
            canInteract: this.getItemQty('wood') > 0,
          };
        }
        if (st.data.type === 'water_collector') {
          const ready = Math.floor(st.data.waterReady);
          return {
            id: st.data.id,
            label: 'Colector de Rocío',
            sublabel: ready >= 1 ? `Recoger ${ready} Agua Purificada` : 'Condensando agua...',
            kind: 'collector',
            canInteract: ready >= 1,
          };
        }
        return {
          id: st.data.id,
          label: 'Refugio de WarCity',
          sublabel: 'Descansar hasta el amanecer (+60 HP)',
          kind: 'shelter',
          canInteract: true,
        };
      }
    }

    const node = this.findNearestResourceNode(3.6);
    if (node) {
      const labels: Record<ResourceKind, [string, string]> = {
        iron_vein: ['Veta de Hierro', 'Mina Mineral de Hierro con tu Pico'],
        metal_vein: ['Veta de Metal Refinado', 'Mina Metal Refinado con tu Pico'],
        scrap_pile: ['Restos de Chatarra', 'Recolectar Chatarra Metálica'],
        dead_tree: ['Árbol Calcinado', 'Cortar Madera Seca'],
        supply_crate: ['Caja de Suministros', 'Saquear Lana, Hierro, Yuanes y Pergaminos'],
        water_barrel: ['Bidón de Lluvia', 'Recoger Agua Turbia'],
        berry_bush: ['Arbusto del Yermo', 'Recoger Bayas'],
        radio_wreck: ['Antena Caída', 'Extraer Núcleo, Metal y Pergamino'],
      };
      const [label, sublabel] = labels[node.kind];
      return { id: node.id, label, sublabel, kind: 'gather', canInteract: true };
    }

    return null;
  }

  private getNearestTargetEnemy(): EnemyHudPing | null {
    let best: EnemyHudPing | null = null;
    let bestDist = 14;
    for (const e of this.enemies) {
      if (!e.alive) continue;
      if (e.kingdom && e.kingdom === this.saveData.kingdom) continue;
      const d = Math.hypot(e.x - this.saveData.x, e.z - this.saveData.z);
      if (d < bestDist) {
        bestDist = d;
        best = {
          id: e.id,
          name: e.name,
          level: e.level,
          hp: Math.max(0, Math.round(e.hp)),
          maxHp: e.maxHp,
          distance: d,
          isBoss: e.isBoss,
          kingdom: e.kingdom,
        };
      }
    }
    return best;
  }

  private buildMapBlips(): MapBlip[] {
    const blips: MapBlip[] = [];
    if (this.saveData.currentMap === 'yermo') {
      blips.push(
        { id: 'town', x: TOWN_POS.x, z: TOWN_POS.z, kind: 'town', label: 'Ciudad WarCity', kingdom: 'tierra' },
        { id: 'beacon', x: BEACON_POS.x, z: BEACON_POS.z, kind: 'beacon', label: 'Baliza Norte' },
      );
      (['fuego', 'agua', 'aire'] as KingdomId[]).forEach((kId) => {
        const kd = KINGDOMS[kId];
        blips.push({
          id: `k_${kId}`,
          x: kd.spawnX,
          z: kd.spawnZ,
          kind: 'kingdom',
          label: kd.shortName,
          kingdom: kId,
          portalColor: kd.colorHex,
        });
      });
      for (const v of this.vendors) {
        blips.push({
          id: `v_${v.vendorType}`,
          x: v.x,
          z: v.z,
          kind: 'vendor',
          label:
            v.vendorType === 'healer'
              ? 'Curas'
              : v.vendorType === 'armorer'
                ? 'Herrero'
                : v.vendorType === 'vault'
                  ? 'Baúl'
                  : v.vendorType === 'stable'
                    ? 'Establo'
                    : 'Libros',
        });
      }
    }
    for (const p of this.portals) {
      blips.push({
        id: p.id,
        x: p.x,
        z: p.z,
        kind: 'portal',
        label: MAP_CONFIGS[p.targetMap].name,
        portalColor: p.colorHex,
      });
    }
    for (const st of this.structures) {
      blips.push({ id: st.data.id, x: st.data.x, z: st.data.z, kind: 'camp' });
    }
    for (const d of this.groundDrops) {
      blips.push({ id: d.id, x: d.x, z: d.z, kind: 'drop', label: d.label });
    }
    for (const avatar of this.remoteAvatars.values()) {
      blips.push({
        id: `p_${avatar.state.uid}`,
        x: avatar.targetX,
        z: avatar.targetZ,
        kind: 'player',
        label: avatar.state.name,
        level: avatar.state.level,
        kingdom: avatar.state.kingdom,
      });
    }
    for (const e of this.enemies) {
      if (e.alive) {
        blips.push({
          id: e.id,
          x: e.x,
          z: e.z,
          kind: 'enemy',
          label: e.name,
          level: e.level,
          enemyShape: e.shape,
          kingdom: e.kingdom,
        });
      }
    }
    for (const n of this.resourceNodes) {
      if (!n.depleted) blips.push({ id: n.id, x: n.x, z: n.z, kind: 'node' });
    }
    return blips;
  }

  private emitHud() {
    const quests = this.buildQuests();
    const activeQuest = quests.find((q) => !q.done) || quests[quests.length - 1];
    const isNight = this.saveData.dayTime < 0.22 || this.saveData.dayTime > 0.78;
    const inTown = this.isInTown();
    const inPvpDoubleZone = this.isInPvpDoubleZone();
    const mapCfg = MAP_CONFIGS[this.saveData.currentMap];
    const worldBossEntity = this.enemies.find((e) => e.isWorldBoss && e.alive);
    const worldBossHud: WorldBossHudInfo | null = worldBossEntity
      ? {
          name: worldBossEntity.name,
          level: worldBossEntity.level,
          hp: Math.max(0, Math.round(worldBossEntity.hp)),
          maxHp: worldBossEntity.maxHp,
          mapId: this.saveData.currentMap,
          x: worldBossEntity.x,
          z: worldBossEntity.z,
        }
      : null;

    this.ensureDailyContracts();

    this.onHudUpdate({
      playerName: this.saveData.playerName,
      gender: this.saveData.gender,
      heroClass: this.saveData.heroClass,
      kingdom: this.saveData.kingdom,
      appearance: { ...(this.saveData.appearance ?? DEFAULT_APPEARANCE) },
      clanName: this.saveData.clanName,
      isAdmin: this.saveData.isAdmin,
      vipTier: this.saveData.vipTier ?? 'none',
      chatTitle: this.saveData.chatTitle ?? '',
      auraUnlocked: Boolean(this.saveData.auraUnlocked),
      hasClanLicense: Boolean(this.saveData.hasClanLicense),
      extraVaultSlots: Boolean(this.saveData.extraVaultSlots),
      personalVault: (this.saveData.personalVault ?? []).map((v) => ({ ...v })),
      isFlying: this.saveData.isFlying,
      hasWingsUnlocked: this.hasWingsUnlocked(),
      currentMap: this.saveData.currentMap,
      mapName: mapCfg.name,
      hp: Math.round(this.saveData.hp),
      maxHp: this.getMaxHp(),
      stamina: Math.round(this.saveData.stamina),
      maxStamina: this.getMaxStamina(),
      hunger: Math.round(this.saveData.hunger),
      thirst: Math.round(this.saveData.thirst),
      warmth: Math.round(this.saveData.warmth),
      defense: this.getTotalDefense(),
      xp: this.saveData.xp,
      nextXp: this.saveData.nextXp,
      level: this.saveData.level,
      coins: this.saveData.coins,
      skillPoints: this.saveData.skillPoints,
      skills: { ...this.saveData.skills },
      martialRanks: { ...this.saveData.martialRanks },
      skillCooldowns: { ...this.skillCooldowns },
      comboStep: this.comboStep,
      comboNextStep: this.comboStep >= 4 || this.comboStep <= 0 ? 1 : this.comboStep + 1,
      comboTimeRemaining: this.comboTimer,
      auraActiveRemaining: this.auraTimer,
      blessingRemaining: this.blessingTimer,
      ownedArmors: [...this.saveData.ownedArmors],
      vaultArmors: [...this.saveData.vaultArmors],
      vaultWeapons: [...this.saveData.vaultWeapons],
      equippedArmor: this.saveData.equippedArmor,
      weaponUpgrade: this.saveData.weaponUpgrade ?? 0,
      armorUpgrade: this.saveData.armorUpgrade ?? 0,
      weaponDurability: Math.round(this.saveData.weaponDurability ?? 100),
      armorDurability: Math.round(this.saveData.armorDurability ?? 100),
      ownedHorses: [...this.saveData.ownedHorses],
      equippedHorse: this.saveData.equippedHorse,
      isMounted: this.saveData.isMounted,
      kills: this.saveData.kills,
      dayTime: this.saveData.dayTime,
      dayCount: this.saveData.dayCount,
      isNight,
      nearFire: this.isNearCampfire() || inTown,
      inTown,
      inPvpDoubleZone,
      sectorName: getSectorName(this.saveData.x, this.saveData.z, this.saveData.currentMap),
      equippedWeapon: this.saveData.equippedWeapon,
      inventory: this.saveData.inventory.map((i) => ({ ...i })),
      hotbar: [...this.saveData.hotbar],
      nearbyPrompt: this.getNearbyPrompt(),
      targetEnemy: this.getNearestTargetEnemy(),
      worldBossHud,
      worldBossSpawnIn: worldBossHud ? 0 : Math.max(0, Math.ceil(this.worldBossTimer)),
      dailyContracts: this.saveData.dailyContracts.map((c) => ({ ...c })),
      activeQuest,
      quests,
      beaconRepaired: this.saveData.beaconRepaired,
      isDead: this.saveData.hp <= 0,
      isPointerLocked: this.isPointerLocked,
      toastMessage: this.toastMessage,
      playerX: this.saveData.x,
      playerZ: this.saveData.z,
      playerYaw: this.saveData.yaw,
      structuresCount: this.structures.length,
      mapBlips: this.buildMapBlips(),
      groundDropsCount: this.groundDrops.length,
    });
  }

  public dispose() {
    this.disposed = true;
    this.persistSave();

    if (this.rafId !== null) cancelAnimationFrame(this.rafId);
    if (this.timeoutId !== null) clearTimeout(this.timeoutId);

    window.removeEventListener('resize', this.boundResize);
    window.removeEventListener('keydown', this.boundKeyDown);
    window.removeEventListener('keyup', this.boundKeyUp);
    document.removeEventListener('pointerlockchange', this.boundPointerLockChange);
    window.removeEventListener('mouseup', this.boundMouseUp);

    if (this.renderer) {
      const dom = this.renderer.domElement;
      dom.removeEventListener('mousemove', this.boundMouseMove);
      dom.removeEventListener('mousedown', this.boundMouseDown);
      dom.removeEventListener('wheel', this.boundWheel);
      dom.removeEventListener('webglcontextlost', this.boundContextLost);
      if (dom.parentElement) dom.parentElement.removeChild(dom);
      this.renderer.dispose();
    }

    if (this.envRT) this.envRT.dispose();
    if (this.textures) this.textures.dispose();
    this.audio.dispose();

    if (this.scene) {
      disposeObjectHierarchy(this.scene);
    }
  }
}
