import * as THREE from 'three';
import {
  ARMOR_CATALOG,
  ArmorId,
  CampStructureType,
  CharacterAppearance,
  DEFAULT_APPEARANCE,
  FaceStyleId,
  FacialDetailId,
  Gender,
  HairStyleId,
  HERO_CLASSES,
  HeroClassId,
  HORSE_CATALOG,
  HorseId,
  ITEM_CATALOG,
  ItemId,
  KingdomId,
  KINGDOMS,
  MapId,
  normalizeArmorId,
  normalizeHeroClass,
  normalizeItemId,
  SKIN_TONES,
  TownVendorType,
  VipTierId,
  WeaponVisualKind,
} from './types';
import { ProceduralTextureSet } from './textures';

export interface WorldCollider {
  x: number;
  z: number;
  radius: number;
}

export interface TownVendorAnchor {
  vendorType: TownVendorType;
  name: string;
  subtitle: string;
  x: number;
  z: number;
}

export interface PortalAnchor {
  id: string;
  label: string;
  sublabel: string;
  targetMap: MapId;
  x: number;
  z: number;
  colorHex: string;
  ringMesh: THREE.Mesh;
}

export type ResourceKind =
  | 'scrap_pile'
  | 'dead_tree'
  | 'supply_crate'
  | 'water_barrel'
  | 'berry_bush'
  | 'radio_wreck'
  | 'iron_vein'
  | 'metal_vein';

export type { WeaponVisualKind };

export interface HorseRigHandle {
  group: THREE.Group;
  body: THREE.Group;
  neckHead: THREE.Group;
  tail: THREE.Group;
  legs: THREE.Group[];
  coatMat: THREE.MeshPhysicalMaterial;
  maneMat: THREE.MeshStandardMaterial;
  saddleMat: THREE.MeshStandardMaterial;
}

export interface SurvivorRig {
  root: THREE.Group;
  bodyPivot: THREE.Group;
  horse: HorseRigHandle;
  torso: THREE.Group;
  head: THREE.Group;
  jawMesh: THREE.Mesh;
  noseGroup: THREE.Group;
  browMeshes: [THREE.Mesh, THREE.Mesh];
  eyeSocketMeshes: [THREE.Mesh, THREE.Mesh];
  eyelashMeshes: THREE.Mesh[];
  capePivot: THREE.Group;
  leftWing: THREE.Mesh;
  rightWing: THREE.Mesh;
  wingGroup: THREE.Group;
  wingMat: THREE.MeshBasicMaterial;
  vipAuraGroup: THREE.Group;
  vipAuraMat: THREE.MeshBasicMaterial;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  maleTorsoGroup: THREE.Group;
  femaleTorsoGroup: THREE.Group;
  femaleSkirtGroup: THREE.Group;
  helmGroup: THREE.Group;
  hairGroups: Record<HairStyleId, THREE.Group>;
  facialDetailGroups: Record<Exclude<FacialDetailId, 'none'>, THREE.Group>;
  classGearGroups: Record<HeroClassId, THREE.Group>;
  ninjaMaskGroup: THREE.Group;
  suraArmGroup: THREE.Group;
  pauldrons: THREE.Group[];
  bicepMeshes: THREE.Mesh[];
  primaryArmorMat: THREE.MeshPhysicalMaterial;
  trimArmorMat: THREE.MeshPhysicalMaterial;
  capeMat: THREE.MeshPhysicalMaterial;
  hairMat: THREE.MeshStandardMaterial;
  skinMat: THREE.MeshPhysicalMaterial;
  lipMat: THREE.MeshStandardMaterial;
  irisMat: THREE.MeshStandardMaterial;
  browMat: THREE.MeshStandardMaterial;
  coreGemMat: THREE.MeshStandardMaterial;
  auraBladeMat: THREE.MeshStandardMaterial;
  weaponAccentMat: THREE.MeshStandardMaterial;
  auraMeshes: THREE.Mesh[];
  weaponMeshes: Record<WeaponVisualKind, THREE.Group>;
  headlampLight: THREE.SpotLight;
  headlampTarget: THREE.Object3D;
}

export interface EnemyRigHandle {
  root: THREE.Group;
  body: THREE.Group;
  head: THREE.Group;
  tail: THREE.Group | null;
  legs: THREE.Group[];
  arms: THREE.Group[];
  eyeMat: THREE.MeshStandardMaterial;
  isHumanoid: boolean;
}

export const PLAYABLE_RADIUS = 88;
export const BEACON_POS = { x: 18, z: -48 };
export const TOWN_POS = { x: -18, z: 18 };
export const TOWN_SAFE_RADIUS = 13.5;
export const PVP_DOUBLE_ZONE = { x: 56, z: -2, radius: 14 };

export function groundHeightAt(x: number, z: number, mapId: MapId = 'yermo'): number {
  const dist = Math.hypot(x, z);

  let h =
    Math.sin(x * 0.045) * Math.cos(z * 0.045) * 1.35 +
    Math.sin(x * 0.11 + 1.2) * Math.sin(z * 0.09 - 0.7) * 0.45 +
    Math.cos((x + z) * 0.025) * 0.9;

  if (mapId === 'yermo') {
    const centerFlat = THREE.MathUtils.smoothstep(dist, 5, 22);
    h *= 0.25 + 0.75 * centerFlat;
    h += Math.exp(-Math.pow((dist - 24) / 7, 2)) * 1.15;

    const townDist = Math.hypot(x - TOWN_POS.x, z - TOWN_POS.z);
    if (townDist < 17) {
      const tBlend = 1 - THREE.MathUtils.smoothstep(townDist, 11.5, 17);
      h = THREE.MathUtils.lerp(h, 0.55, tBlend);
    }

    const roadDist = Math.abs(z - (x * 0.45 - 8));
    if (roadDist < 8.5) {
      const blend = 1 - THREE.MathUtils.smoothstep(roadDist, 4.0, 8.5);
      h = THREE.MathUtils.lerp(h, 0.35, blend * 0.88);
    }
  } else if (mapId === 'ruinas_rojas') {
    h = h * 1.25 + Math.sin(x * 0.08 - z * 0.06) * 0.85;
    const spawnFlat = THREE.MathUtils.smoothstep(dist, 4, 16);
    h *= 0.2 + 0.8 * spawnFlat;
  } else {
    h = h * 1.15 + Math.cos(x * 0.07 + z * 0.07) * 0.9;
    const spawnFlat = THREE.MathUtils.smoothstep(dist, 4, 16);
    h *= 0.2 + 0.8 * spawnFlat;
  }

  if (dist > 82) {
    const ridgeT = THREE.MathUtils.clamp((dist - 82) / 48, 0, 1.35);
    const crag =
      Math.abs(Math.sin(x * 0.14) * Math.cos(z * 0.14)) * 4.5 +
      Math.sin(x * 0.07 - z * 0.08) * 2.2;
    h += ridgeT * ridgeT * 19 + ridgeT * crag;
  }

  return h;
}

export function getSectorName(x: number, z: number, mapId: MapId = 'yermo'): string {
  if (mapId === 'ruinas_rojas') {
    if (Math.hypot(x, z) < 18) return 'Ruinas Antiguas · Altar (Zona Party)';
    return 'Ruinas Antiguas (Zona Party · Nv.200-299)';
  }
  if (mapId === 'abismo_helado') {
    if (Math.hypot(x, z) < 18) return 'Abismo de Guerra · Bastión (Zona PvP)';
    return 'Abismo de Guerra (Zona PvP · Nv.300-400)';
  }
  if (Math.hypot(x - TOWN_POS.x, z - TOWN_POS.z) < TOWN_SAFE_RADIUS + 2) {
    return 'Ciudad de Hierro (Zona Segura)';
  }
  if (Math.hypot(x - PVP_DOUBLE_ZONE.x, z - PVP_DOUBLE_ZONE.z) <= PVP_DOUBLE_ZONE.radius) {
    return 'Mina Sangrienta (PvP 2x Farm)';
  }
  if (Math.hypot(x - KINGDOMS.fuego.spawnX, z - KINGDOMS.fuego.spawnZ) < 13) {
    return 'Bastión del Fuego (Zona RvR)';
  }
  if (Math.hypot(x - KINGDOMS.agua.spawnX, z - KINGDOMS.agua.spawnZ) < 13) {
    return 'Bastión del Agua (Zona RvR)';
  }
  if (Math.hypot(x - KINGDOMS.aire.spawnX, z - KINGDOMS.aire.spawnZ) < 13) {
    return 'Atalaya del Aire (Zona RvR)';
  }
  if (Math.hypot(x - BEACON_POS.x, z - BEACON_POS.z) < 16) return 'Torre de Baliza Norte';
  if (x < -28) return 'Vetas de Hierro Oeste (Nv.100-199)';
  return 'Afueras de Ciudad de Hierro (Nv.1-99)';
}

export function buildWastelandTerrain(textures: ProceduralTextureSet, mapId: MapId): THREE.Mesh {
  const size = 290;
  const segs = 124;
  const geo = new THREE.PlaneGeometry(size, size, segs, segs);
  geo.rotateX(-Math.PI / 2);

  const pos = geo.attributes.position;
  const colors = new Float32Array(pos.count * 3);

  const cDust = new THREE.Color(
    mapId === 'ruinas_rojas' ? '#7d4035' : mapId === 'abismo_helado' ? '#7d92a3' : '#9c8366',
  );
  const cAsh = new THREE.Color(
    mapId === 'ruinas_rojas' ? '#462622' : mapId === 'abismo_helado' ? '#495b6e' : '#65574a',
  );
  const cSalt = new THREE.Color(
    mapId === 'ruinas_rojas' ? '#9c5240' : mapId === 'abismo_helado' ? '#b8d0e0' : '#baa386',
  );
  const cRoad = new THREE.Color('#5a5856');
  const cTown = new THREE.Color('#867969');
  const cRidge = new THREE.Color(
    mapId === 'ruinas_rojas' ? '#361b18' : mapId === 'abismo_helado' ? '#364657' : '#564234',
  );
  const tmpColor = new THREE.Color();

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const y = groundHeightAt(x, z, mapId);
    pos.setY(i, y);

    const dist = Math.hypot(x, z);
    const noise = (Math.sin(x * 0.18) + Math.cos(z * 0.19)) * 0.25 + 0.5;
    tmpColor.copy(cDust).lerp(cAsh, THREE.MathUtils.clamp(noise, 0, 1) * 0.55);

    if (dist < 16) tmpColor.lerp(cSalt, 0.28);

    if (mapId === 'yermo') {
      const townDist = Math.hypot(x - TOWN_POS.x, z - TOWN_POS.z);
      if (townDist < 14) {
        tmpColor.lerp(cTown, 1 - THREE.MathUtils.smoothstep(townDist, 10, 14));
      }
      const roadDist = Math.abs(z - (x * 0.45 - 8));
      if (roadDist < 7.5) {
        const roadBlend = 1 - THREE.MathUtils.smoothstep(roadDist, 3.8, 7.5);
        tmpColor.lerp(cRoad, roadBlend * 0.82);
      }
    }

    if (dist > 82) {
      tmpColor.lerp(cRidge, THREE.MathUtils.clamp((dist - 82) / 36, 0, 0.85));
    }

    colors[i * 3] = tmpColor.r;
    colors[i * 3 + 1] = tmpColor.g;
    colors[i * 3 + 2] = tmpColor.b;
  }

  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.computeVertexNormals();

  const mat = new THREE.MeshStandardMaterial({
    map: textures.groundColor,
    bumpMap: textures.groundBump,
    bumpScale: 0.28,
    vertexColors: true,
    roughness: mapId === 'abismo_helado' ? 0.68 : 0.9,
    metalness: mapId === 'abismo_helado' ? 0.16 : 0.04,
  });

  const mesh = new THREE.Mesh(geo, mat);
  mesh.receiveShadow = true;
  mesh.castShadow = false;
  return mesh;
}

function makeAnatomicalLathe(profile: [number, number][], radialSegments = 18): THREE.LatheGeometry {
  const pts = profile.map(([r, y]) => new THREE.Vector2(Math.max(0.001, r), y));
  const geo = new THREE.LatheGeometry(pts, radialSegments);
  geo.computeVertexNormals();
  return geo;
}

function makeShieldPlateGeo(width: number, height: number, depth: number, bevel = 0.012): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  const hw = width * 0.5;
  const hh = height * 0.5;
  shape.moveTo(0, -hh);
  shape.quadraticCurveTo(hw * 0.85, -hh * 0.55, hw, hh * 0.25);
  shape.quadraticCurveTo(hw * 0.92, hh * 0.88, 0, hh);
  shape.quadraticCurveTo(-hw * 0.92, hh * 0.88, -hw, hh * 0.25);
  shape.quadraticCurveTo(-hw * 0.85, -hh * 0.55, 0, -hh);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 2,
    curveSegments: 8,
  });
  geo.center();
  geo.computeVertexNormals();
  return geo;
}

/**
 * High-Detail Anatomical Dark-Fantasy Hero Rig (HD PBR):
 * Sculpted LatheGeometry torso, athletic V-taper male / hourglass female silhouettes,
 * natural anatomical muscles, curved beveled armor & pauldrons, sculpted head/jaw/nose/lips/eyes,
 * dynamic swept hair locks, articulated boots & fingers, billowing woven cape, and HD weapons.
 */
export function buildSurvivorRig(textures: ProceduralTextureSet): SurvivorRig {
  const root = new THREE.Group();
  const bodyPivot = new THREE.Group();
  root.add(bodyPivot);

  const primaryArmorMat = new THREE.MeshPhysicalMaterial({
    map: textures.ornateArmor,
    bumpMap: textures.armorBump,
    bumpScale: 0.032,
    color: ARMOR_CATALOG.armor_nomad.primaryColor,
    roughness: 0.32,
    metalness: 0.68,
    clearcoat: 0.48,
    clearcoatRoughness: 0.24,
  });
  const trimArmorMat = new THREE.MeshPhysicalMaterial({
    color: ARMOR_CATALOG.armor_nomad.trimColor,
    roughness: 0.22,
    metalness: 0.9,
    clearcoat: 0.55,
    clearcoatRoughness: 0.16,
  });
  const capeMat = new THREE.MeshPhysicalMaterial({
    map: textures.tacticalCloth,
    color: ARMOR_CATALOG.armor_nomad.capeColor,
    roughness: 0.78,
    sheen: 0.45,
    sheenRoughness: 0.75,
    side: THREE.DoubleSide,
  });
  const skinMat = new THREE.MeshPhysicalMaterial({
    map: textures.skinDetail,
    color: 0xd9a680,
    roughness: 0.56,
    metalness: 0.01,
    sheen: 0.28,
    sheenRoughness: 0.65,
    sheenColor: new THREE.Color(0xffd7c2),
  });
  const hairMat = new THREE.MeshStandardMaterial({
    map: textures.hairStrands,
    color: 0x1a1716,
    roughness: 0.58,
    metalness: 0.08,
  });
  const steelMat = new THREE.MeshPhysicalMaterial({
    color: 0xe2e8f0,
    roughness: 0.16,
    metalness: 0.95,
    clearcoat: 0.65,
    clearcoatRoughness: 0.12,
  });
  const darkLeatherMat = new THREE.MeshPhysicalMaterial({
    map: textures.tacticalCloth,
    color: 0x241d19,
    roughness: 0.62,
    metalness: 0.15,
    sheen: 0.2,
  });
  const trousersMat = new THREE.MeshStandardMaterial({
    map: textures.tacticalCloth,
    color: 0x262322,
    roughness: 0.8,
  });
  const coreGemMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0284c7,
    emissiveIntensity: 1.7,
    roughness: 0.15,
  });
  const weaponAccentMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    emissive: 0xb45309,
    emissiveIntensity: 0.65,
    roughness: 0.22,
    metalness: 0.8,
  });
  const auraBladeMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0284c7,
    emissiveIntensity: 0,
    transparent: true,
    opacity: 0,
    roughness: 0.2,
  });

  // Sculpted Anatomical Pelvis
  const pelvisGeo = makeAnatomicalLathe(
    [
      [0.01, -0.09],
      [0.145, -0.07],
      [0.168, 0.0],
      [0.155, 0.08],
      [0.01, 0.09],
    ],
    16,
  );
  const pelvis = new THREE.Mesh(pelvisGeo, trousersMat);
  pelvis.scale.set(1.06, 1.0, 0.78);
  pelvis.position.set(0, 0.92, 0);
  bodyPivot.add(pelvis);

  // Sculpted Athletic Thigh, Calf/Greave & Contoured Boot
  const thighGeo = makeAnatomicalLathe(
    [
      [0.01, -0.22],
      [0.068, -0.2],
      [0.084, -0.09],
      [0.098, 0.05],
      [0.096, 0.18],
      [0.01, 0.21],
    ],
    16,
  );
  const greaveGeo = makeAnatomicalLathe(
    [
      [0.01, -0.21],
      [0.055, -0.19],
      [0.066, -0.08],
      [0.086, 0.06],
      [0.08, 0.19],
      [0.01, 0.21],
    ],
    16,
  );
  const hipPlateGeo = makeShieldPlateGeo(0.14, 0.23, 0.025, 0.008);
  const kneePlateGeo = makeShieldPlateGeo(0.095, 0.115, 0.032, 0.01);

  const makeLeg = (side: -1 | 1) => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.112, 0.91, 0);

    // Curved Tasset Plate hugging outer hip
    const hipPlate = new THREE.Mesh(hipPlateGeo, primaryArmorMat);
    hipPlate.position.set(side * 0.088, -0.08, 0.01);
    hipPlate.rotation.y = side * (Math.PI / 2 - 0.18);
    hipPlate.rotation.x = side * 0.12;
    pivot.add(hipPlate);

    const thigh = new THREE.Mesh(thighGeo, trousersMat);
    thigh.scale.set(0.95, 1, 1.06);
    thigh.position.y = -0.21;
    thigh.castShadow = true;
    pivot.add(thigh);

    // Anatomical Knee Joint & Beveled Patella Guard
    const kneeJoint = new THREE.Mesh(new THREE.SphereGeometry(0.066, 12, 10), trousersMat);
    kneeJoint.position.set(0, -0.42, 0);
    const kneeGuard = new THREE.Mesh(kneePlateGeo, trimArmorMat);
    kneeGuard.position.set(0, -0.42, 0.065);
    pivot.add(kneeJoint, kneeGuard);

    // Sculpted Calf / Armored Greave
    const greave = new THREE.Mesh(greaveGeo, primaryArmorMat);
    greave.scale.set(0.92, 1, 1.08);
    greave.position.y = -0.63;
    greave.castShadow = true;
    pivot.add(greave);

    const greaveRidge = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.016, 0.28, 4, 8),
      trimArmorMat,
    );
    greaveRidge.position.set(0, -0.63, 0.072);
    pivot.add(greaveRidge);

    // Realistic Contoured Boot (ankle cuff, vamp, sculpted toe & heel)
    const bootAnkle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.064, 0.056, 0.11, 14),
      darkLeatherMat,
    );
    bootAnkle.position.set(0, -0.82, -0.005);
    const bootMid = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.056, 0.13, 6, 12),
      darkLeatherMat,
    );
    bootMid.rotation.x = Math.PI / 2;
    bootMid.scale.set(1.02, 0.72, 1);
    bootMid.position.set(0, -0.875, 0.055);
    bootMid.castShadow = true;
    const bootSole = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.058, 0.16, 4, 10),
      trimArmorMat,
    );
    bootSole.rotation.x = Math.PI / 2;
    bootSole.scale.set(1.04, 0.28, 1);
    bootSole.position.set(0, -0.905, 0.06);
    const bootToeCap = new THREE.Mesh(
      new THREE.SphereGeometry(0.054, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.52),
      trimArmorMat,
    );
    bootToeCap.rotation.x = Math.PI * 0.45;
    bootToeCap.scale.set(1.02, 1.35, 0.72);
    bootToeCap.position.set(0, -0.875, 0.125);
    pivot.add(bootAnkle, bootMid, bootSole, bootToeCap);

    return pivot;
  };

  const leftLeg = makeLeg(-1);
  const rightLeg = makeLeg(1);
  bodyPivot.add(leftLeg, rightLeg);

  // Torso Pivot
  const torso = new THREE.Group();
  torso.position.y = 0.94;
  bodyPivot.add(torso);

  // Male Sculpted Athletic Body (Lathe V-Taper + Sculpted Pectoral Cuirass & Neck/Clavicle)
  const maleTorsoGroup = new THREE.Group();
  const maleCoreGeo = makeAnatomicalLathe(
    [
      [0.01, 0.0],
      [0.155, 0.02],
      [0.145, 0.14], // Tapered athletic waist
      [0.185, 0.29], // Ribcage
      [0.238, 0.45], // Broad chest / lats
      [0.215, 0.56], // Trapezius / collar
      [0.095, 0.61],
      [0.01, 0.62],
    ],
    20,
  );
  const mCore = new THREE.Mesh(maleCoreGeo, darkLeatherMat);
  mCore.scale.set(1.02, 1, 0.72);
  mCore.castShadow = true;

  // Sculpted Breastplate Cuirass over Ribcage
  const mCuirassGeo = makeAnatomicalLathe(
    [
      [0.01, 0.21],
      [0.172, 0.23],
      [0.218, 0.34],
      [0.246, 0.46],
      [0.205, 0.55],
      [0.01, 0.56],
    ],
    20,
  );
  const mCuirass = new THREE.Mesh(mCuirassGeo, primaryArmorMat);
  mCuirass.scale.set(1.04, 1, 0.74);
  mCuirass.castShadow = true;

  // Anatomical Collar & Upper Chest Skin
  const mCollarSkin = new THREE.Mesh(
    makeAnatomicalLathe(
      [
        [0.01, 0.52],
        [0.155, 0.53],
        [0.128, 0.59],
        [0.068, 0.63],
        [0.01, 0.64],
      ],
      16,
    ),
    skinMat,
  );
  mCollarSkin.scale.set(1.05, 1, 0.76);
  mCollarSkin.position.set(0, 0.01, 0.012);

  maleTorsoGroup.add(mCore, mCuirass, mCollarSkin);

  // Sculpted Contoured Chest Guard Plate + Crest Gem
  const chestPlate = new THREE.Mesh(makeShieldPlateGeo(0.24, 0.23, 0.036, 0.014), primaryArmorMat);
  chestPlate.position.set(0, 0.41, 0.145);
  chestPlate.rotation.x = -0.14;
  const mChestTrim = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.012, 8, 18), trimArmorMat);
  mChestTrim.position.set(0, 0.42, 0.165);
  mChestTrim.scale.set(1.25, 0.88, 0.45);
  const mChestGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.042, 1), coreGemMat);
  mChestGem.position.set(0, 0.42, 0.182);
  mChestGem.scale.set(0.85, 1.22, 0.42);
  maleTorsoGroup.add(chestPlate, mChestTrim, mChestGem);
  torso.add(maleTorsoGroup);

  // Female Sculpted Realistic Silhouette (Athletic Hourglass + Contoured Bodice + Battle Skirt)
  const femaleTorsoGroup = new THREE.Group();
  const femaleCoreGeo = makeAnatomicalLathe(
    [
      [0.01, 0.0],
      [0.142, 0.02],
      [0.114, 0.15], // Slender waist
      [0.148, 0.3],
      [0.184, 0.43], // Ribcage/shoulders
      [0.162, 0.54],
      [0.075, 0.6],
      [0.01, 0.61],
    ],
    20,
  );
  const fBodice = new THREE.Mesh(femaleCoreGeo, primaryArmorMat);
  fBodice.scale.set(1.0, 1, 0.72);
  fBodice.castShadow = true;

  const fCollarSkin = new THREE.Mesh(
    makeAnatomicalLathe(
      [
        [0.01, 0.48],
        [0.145, 0.49],
        [0.112, 0.57],
        [0.058, 0.62],
        [0.01, 0.63],
      ],
      16,
    ),
    skinMat,
  );
  fCollarSkin.scale.set(1.02, 1, 0.75);
  fCollarSkin.position.set(0, 0.01, 0.01);

  for (const side of [-1, 1]) {
    const fBustCurve = new THREE.Mesh(new THREE.SphereGeometry(0.072, 14, 12), primaryArmorMat);
    fBustCurve.scale.set(1.05, 0.92, 0.96);
    fBustCurve.position.set(side * 0.068, 0.41, 0.112);
    femaleTorsoGroup.add(fBustCurve);
  }
  const fGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.038, 1), coreGemMat);
  fGem.position.set(0, 0.41, 0.165);
  fGem.scale.set(0.82, 1.2, 0.42);
  femaleTorsoGroup.add(fBodice, fCollarSkin, fGem);
  femaleTorsoGroup.visible = false;
  torso.add(femaleTorsoGroup);

  // Female Curved Flared Battle Skirt
  const femaleSkirtGroup = new THREE.Group();
  const fSkirtGeo = makeAnatomicalLathe(
    [
      [0.255, -0.27],
      [0.215, -0.15],
      [0.152, -0.02],
    ],
    22,
  );
  const fSkirt = new THREE.Mesh(fSkirtGeo, capeMat);
  fSkirt.scale.z = 0.84;
  const fSkirtTrim = new THREE.Mesh(new THREE.TorusGeometry(0.248, 0.012, 8, 22), trimArmorMat);
  fSkirtTrim.rotation.x = Math.PI / 2;
  fSkirtTrim.position.y = -0.265;
  fSkirtTrim.scale.y = 0.84;
  femaleSkirtGroup.add(fSkirt, fSkirtTrim);
  femaleSkirtGroup.visible = false;
  torso.add(femaleSkirtGroup);

  // Ornamental Waist Belt + Curved Engraved Buckle & Cloth Tasset
  const belt = new THREE.Mesh(
    makeAnatomicalLathe(
      [
        [0.166, 0.0],
        [0.175, 0.04],
        [0.168, 0.085],
      ],
      18,
    ),
    trimArmorMat,
  );
  belt.scale.z = 0.78;
  belt.position.y = 0.015;
  const beltBuckle = new THREE.Mesh(makeShieldPlateGeo(0.092, 0.088, 0.025, 0.008), steelMat);
  beltBuckle.position.set(0, 0.058, 0.145);
  torso.add(belt, beltBuckle);

  const tassetGeo = new THREE.PlaneGeometry(0.165, 0.36, 4, 8);
  const tPos = tassetGeo.attributes.position;
  for (let i = 0; i < tPos.count; i++) {
    const ty = tPos.getY(i);
    const tx = tPos.getX(i);
    // Curve gently around leg & flutter backward toward bottom
    const zCurve = -Math.abs(tx) * 0.25 - ((0.18 - ty) / 0.36) * 0.04;
    tPos.setZ(i, zCurve);
  }
  tassetGeo.computeVertexNormals();
  const frontTasset = new THREE.Mesh(tassetGeo, capeMat);
  frontTasset.position.set(0, -0.12, 0.148);
  frontTasset.rotation.x = -0.06;
  const frontTassetTrim = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.014, 0.28, 4, 8),
    trimArmorMat,
  );
  frontTassetTrim.position.set(0, -0.12, 0.152);
  frontTassetTrim.rotation.x = -0.06;
  torso.add(frontTasset, frontTassetTrim);

  // Sculpted Billowing Cape (multi-segment curved geometry, no stiff flat card)
  const capePivot = new THREE.Group();
  capePivot.position.set(0, 0.55, -0.125);
  const capeGeo = new THREE.PlaneGeometry(0.56, 1.04, 8, 12);
  const cPos = capeGeo.attributes.position;
  for (let i = 0; i < cPos.count; i++) {
    const cx = cPos.getX(i);
    const cy = cPos.getY(i); // +0.52 top to -0.52 bottom
    const drop = (0.52 - cy) / 1.04; // 0 at shoulders, 1 at hem
    // Taper narrower at shoulders, wider toward hem
    cPos.setX(i, cx * (0.68 + drop * 0.45));
    // Gentle drapery folds & backward billow
    const foldZ = Math.cos(cx * 11) * 0.022 * drop - drop * drop * 0.14;
    cPos.setZ(i, foldZ);
  }
  capeGeo.computeVertexNormals();
  const capeMesh = new THREE.Mesh(capeGeo, capeMat);
  capeMesh.position.set(0, -0.51, -0.03);
  capeMesh.castShadow = true;
  capePivot.add(capeMesh);
  torso.add(capePivot);

  // High-Tier / Admin Wings (HIDDEN at Level 1!)
  const wingGroup = new THREE.Group();
  wingGroup.position.set(0, 0.48, -0.17);
  const wingMat = new THREE.MeshBasicMaterial({
    map: textures.wingEnergy,
    color: 0xfbbf24,
    transparent: true,
    opacity: 0.9,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const wingGeo = new THREE.PlaneGeometry(1.25, 0.98);
  const leftWing = new THREE.Mesh(wingGeo, wingMat);
  leftWing.position.set(-0.6, 0.18, -0.06);
  leftWing.rotation.y = 0.42;
  leftWing.rotation.z = 0.14;
  leftWing.scale.x = -1;

  const rightWing = new THREE.Mesh(wingGeo, wingMat);
  rightWing.position.set(0.6, 0.18, -0.06);
  rightWing.rotation.y = -0.42;
  rightWing.rotation.z = -0.14;

  wingGroup.add(leftWing, rightWing);
  wingGroup.visible = false;
  torso.add(wingGroup);

  const vipAuraGroup = new THREE.Group();
  const vipAuraMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.24,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const vipRingFloor = new THREE.Mesh(new THREE.RingGeometry(0.46, 0.64, 28), vipAuraMat);
  vipRingFloor.rotation.x = -Math.PI / 2;
  vipRingFloor.position.y = -0.88;
  const vipAuraColumn = new THREE.Mesh(
    new THREE.CylinderGeometry(0.44, 0.56, 1.32, 18, 1, true),
    vipAuraMat,
  );
  vipAuraColumn.position.y = -0.22;
  vipAuraGroup.add(vipRingFloor, vipAuraColumn);
  vipAuraGroup.visible = false;
  torso.add(vipAuraGroup);

  // Realistic Sculpted Human Head, Neck, Cranium, Jawline, Facial Features & Multiple Hairstyles
  const head = new THREE.Group();
  head.position.set(0, 0.61, 0);
  torso.add(head);

  const neck = new THREE.Mesh(
    makeAnatomicalLathe(
      [
        [0.01, 0.0],
        [0.065, 0.0],
        [0.053, 0.06],
        [0.051, 0.11],
      ],
      14,
    ),
    skinMat,
  );
  head.add(neck);

  // Anatomical Cranium & Sculpted Cheek/Jaw Taper
  const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.114, 20, 18), skinMat);
  cranium.position.set(0, 0.2, -0.005);
  cranium.scale.set(0.84, 1.04, 0.93);
  cranium.castShadow = true;
  head.add(cranium);

  const jawGeo = makeAnatomicalLathe(
    [
      [0.005, 0.0],
      [0.036, 0.008], // Chin
      [0.068, 0.045], // Jawline
      [0.088, 0.095], // Cheekbones
      [0.094, 0.135],
    ],
    18,
  );
  const jaw = new THREE.Mesh(jawGeo, skinMat);
  jaw.position.set(0, 0.08, 0.018);
  jaw.scale.set(0.86, 0.96, 0.92);
  head.add(jaw);

  // Natural Sculpted Human Nose (balanced bridge + tip + subtle nostrils, never protruding)
  const noseGroup = new THREE.Group();
  const noseBridge = new THREE.Mesh(new THREE.CapsuleGeometry(0.0072, 0.025, 4, 8), skinMat);
  noseBridge.position.set(0, 0.178, 0.093);
  noseBridge.rotation.x = -0.18;
  const noseTip = new THREE.Mesh(new THREE.SphereGeometry(0.0102, 10, 8), skinMat);
  noseTip.position.set(0, 0.163, 0.099);
  noseTip.scale.set(0.95, 0.84, 0.72);
  const nostrilL = new THREE.Mesh(new THREE.SphereGeometry(0.0046, 6, 6), skinMat);
  nostrilL.position.set(-0.0075, 0.161, 0.095);
  const nostrilR = new THREE.Mesh(new THREE.SphereGeometry(0.0046, 6, 6), skinMat);
  nostrilR.position.set(0.0075, 0.161, 0.095);
  noseGroup.add(noseBridge, noseTip, nostrilL, nostrilR);
  head.add(noseGroup);

  // Natural Curved Lips (Upper & Lower)
  const lipMat = new THREE.MeshStandardMaterial({ color: 0xaa6c5b, roughness: 0.52 });
  const upperLip = new THREE.Mesh(new THREE.CapsuleGeometry(0.006, 0.024, 4, 8), lipMat);
  upperLip.rotation.z = Math.PI / 2;
  upperLip.position.set(0, 0.136, 0.099);
  const lowerLip = new THREE.Mesh(new THREE.CapsuleGeometry(0.0065, 0.019, 4, 8), lipMat);
  lowerLip.rotation.z = Math.PI / 2;
  lowerLip.position.set(0, 0.128, 0.097);
  head.add(upperLip, lowerLip);

  // Realistic 3D Eyes (Sclera, Custom Iris Color, Dark Pupil, Sculpted Brows & Shaped Ears)
  const scleraMat = new THREE.MeshStandardMaterial({ color: 0xf6f6f4, roughness: 0.24 });
  const irisMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x1e3a8a,
    emissiveIntensity: 0.25,
    roughness: 0.18,
  });
  const pupilMat = new THREE.MeshStandardMaterial({ color: 0x0b0b0c, roughness: 0.1 });
  const browMat = new THREE.MeshStandardMaterial({ color: 0x1e1815, roughness: 0.72 });

  const eyeSocketMeshes: THREE.Mesh[] = [];
  const browMeshes: THREE.Mesh[] = [];
  const eyelashMeshes: THREE.Mesh[] = [];
  const lashMat = new THREE.MeshStandardMaterial({ color: 0x161211, roughness: 0.55 });
  for (const side of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.02, 10, 10), skinMat);
    ear.scale.set(0.4, 0.92, 0.62);
    ear.rotation.z = -side * 0.14;
    ear.position.set(side * 0.095, 0.182, -0.005);

    const eyeSocket = new THREE.Mesh(new THREE.SphereGeometry(0.0185, 10, 8), scleraMat);
    eyeSocket.scale.set(1.15, 0.62, 0.55);
    eyeSocket.position.set(side * 0.035, 0.194, 0.094);
    eyeSocket.rotation.y = side * 0.18;
    eyeSocketMeshes.push(eyeSocket);

    const iris = new THREE.Mesh(new THREE.SphereGeometry(0.0088, 10, 8), irisMat);
    iris.scale.set(1, 1, 0.55);
    iris.position.set(side * 0.035, 0.194, 0.101);

    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.0046, 8, 8), pupilMat);
    pupil.scale.set(1, 1, 0.5);
    pupil.position.set(side * 0.035, 0.194, 0.104);

    const eyelash = new THREE.Mesh(new THREE.CapsuleGeometry(0.0028, 0.025, 3, 6), lashMat);
    eyelash.position.set(side * 0.037, 0.201, 0.101);
    eyelash.rotation.set(0.18, side * 0.15, Math.PI / 2 - side * 0.18);
    eyelash.visible = false;
    eyelashMeshes.push(eyelash);

    const browCurve = new THREE.Mesh(new THREE.CapsuleGeometry(0.0048, 0.027, 4, 8), browMat);
    browCurve.rotation.z = Math.PI / 2 + side * 0.14;
    browCurve.position.set(side * 0.036, 0.21, 0.098);
    browMeshes.push(browCurve);

    head.add(ear, eyeSocket, iris, pupil, eyelash, browCurve);
  }

  // Facial Details: Scar, Tribal War Paint, Goatee, Full Warrior Beard
  const scarMat = new THREE.MeshStandardMaterial({ color: 0x8f2930, roughness: 0.68 });
  const scarEyeGroup = new THREE.Group();
  const scarCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.048, 0.228, 0.096),
    new THREE.Vector3(-0.038, 0.195, 0.104),
    new THREE.Vector3(-0.026, 0.162, 0.101),
  ]);
  const scarMesh = new THREE.Mesh(new THREE.TubeGeometry(scarCurve, 8, 0.0038, 5, false), scarMat);
  const scarCross = new THREE.Mesh(new THREE.CapsuleGeometry(0.0025, 0.015, 3, 5), scarMat);
  scarCross.position.set(-0.039, 0.178, 0.103);
  scarCross.rotation.z = 0.65;
  scarEyeGroup.add(scarMesh, scarCross);
  scarEyeGroup.visible = false;
  head.add(scarEyeGroup);

  const warPaintGroup = new THREE.Group();
  for (const side of [-1, 1]) {
    const cheekPaint = new THREE.Mesh(new THREE.CapsuleGeometry(0.0042, 0.036, 4, 6), trimArmorMat);
    cheekPaint.position.set(side * 0.056, 0.165, 0.088);
    cheekPaint.rotation.set(0.18, side * 0.38, side * 0.95);
    const underPaint = new THREE.Mesh(new THREE.CapsuleGeometry(0.0035, 0.026, 4, 6), coreGemMat);
    underPaint.position.set(side * 0.044, 0.175, 0.092);
    underPaint.rotation.set(0.14, side * 0.26, Math.PI / 2 - side * 0.18);
    warPaintGroup.add(cheekPaint, underPaint);
  }
  const noseStripe = new THREE.Mesh(new THREE.CapsuleGeometry(0.0036, 0.022, 4, 6), trimArmorMat);
  noseStripe.position.set(0, 0.176, 0.101);
  noseStripe.rotation.z = Math.PI / 2;
  warPaintGroup.add(noseStripe);
  warPaintGroup.visible = false;
  head.add(warPaintGroup);

  const doubleScarGroup = new THREE.Group();
  for (const sSide of [-1, 1]) {
    const sc = new THREE.Mesh(new THREE.CapsuleGeometry(0.0032, 0.044, 4, 6), scarMat);
    sc.position.set(sSide * 0.04, 0.194, 0.099);
    sc.rotation.z = sSide * 0.25;
    doubleScarGroup.add(sc);
  }
  doubleScarGroup.visible = false;
  head.add(doubleScarGroup);

  const mustacheGroup = new THREE.Group();
  for (const mSide of [-1, 1]) {
    const mHalf = new THREE.Mesh(new THREE.CapsuleGeometry(0.006, 0.024, 4, 6), browMat);
    mHalf.position.set(mSide * 0.016, 0.144, 0.101);
    mHalf.rotation.set(0, mSide * 0.24, -mSide * 1.3);
    mustacheGroup.add(mHalf);
  }
  mustacheGroup.visible = false;
  head.add(mustacheGroup);

  const stubbleGroup = new THREE.Group();
  const stubbleBand = new THREE.Mesh(
    new THREE.SphereGeometry(0.088, 14, 10, 0, Math.PI * 2, Math.PI * 0.48, Math.PI * 0.42),
    browMat,
  );
  stubbleBand.position.set(0, 0.135, 0.016);
  stubbleBand.scale.set(0.86, 0.85, 0.92);
  stubbleGroup.add(stubbleBand);
  stubbleGroup.visible = false;
  head.add(stubbleGroup);

  const goateeGroup = new THREE.Group();
  const gStacheL = new THREE.Mesh(new THREE.CapsuleGeometry(0.0055, 0.022, 4, 6), browMat);
  gStacheL.position.set(-0.014, 0.144, 0.101);
  gStacheL.rotation.set(0, -0.22, 1.32);
  const gStacheR = new THREE.Mesh(new THREE.CapsuleGeometry(0.0055, 0.022, 4, 6), browMat);
  gStacheR.position.set(0.014, 0.144, 0.101);
  gStacheR.rotation.set(0, 0.22, -1.32);
  const gChin = new THREE.Mesh(
    makeAnatomicalLathe(
      [
        [0.008, -0.028],
        [0.026, -0.002],
        [0.03, 0.022],
      ],
      12,
    ),
    browMat,
  );
  gChin.position.set(0, 0.095, 0.088);
  gChin.scale.set(0.95, 1.0, 0.62);
  goateeGroup.add(gStacheL, gStacheR, gChin);
  goateeGroup.visible = false;
  head.add(goateeGroup);

  const fullBeardGroup = new THREE.Group();
  const bCurtain = new THREE.Mesh(
    makeAnatomicalLathe(
      [
        [0.018, -0.035],
        [0.068, 0.005],
        [0.088, 0.055],
        [0.092, 0.095],
      ],
      16,
    ),
    browMat,
  );
  bCurtain.position.set(0, 0.082, 0.028);
  bCurtain.scale.set(0.9, 1.0, 0.9);
  const bStacheL = new THREE.Mesh(new THREE.CapsuleGeometry(0.0068, 0.026, 4, 6), browMat);
  bStacheL.position.set(-0.016, 0.144, 0.103);
  bStacheL.rotation.set(0, -0.25, 1.28);
  const bStacheR = new THREE.Mesh(new THREE.CapsuleGeometry(0.0068, 0.026, 4, 6), browMat);
  bStacheR.position.set(0.016, 0.144, 0.103);
  bStacheR.rotation.set(0, 0.25, -1.28);
  fullBeardGroup.add(bCurtain, bStacheL, bStacheR);
  fullBeardGroup.visible = false;
  head.add(fullBeardGroup);

  const beautyMarkGroup = new THREE.Group();
  const bSpot = new THREE.Mesh(new THREE.SphereGeometry(0.0038, 6, 6), lashMat);
  bSpot.position.set(0.044, 0.167, 0.095);
  beautyMarkGroup.add(bSpot);
  beautyMarkGroup.visible = false;
  head.add(beautyMarkGroup);

  const mysticMarkGroup = new THREE.Group();
  const mBind = new THREE.Mesh(new THREE.OctahedronGeometry(0.0072, 0), coreGemMat);
  mBind.scale.set(0.85, 1.35, 0.5);
  mBind.position.set(0, 0.222, 0.098);
  for (const side of [-1, 1]) {
    const mLine = new THREE.Mesh(new THREE.CapsuleGeometry(0.0022, 0.018, 3, 5), trimArmorMat);
    mLine.position.set(side * 0.052, 0.172, 0.088);
    mLine.rotation.set(0.15, side * 0.25, side * 1.12);
    mysticMarkGroup.add(mLine);
  }
  mysticMarkGroup.add(mBind);
  mysticMarkGroup.visible = false;
  head.add(mysticMarkGroup);

  const facialDetailGroups: Record<Exclude<FacialDetailId, 'none'>, THREE.Group> = {
    scar_eye: scarEyeGroup,
    double_scar: doubleScarGroup,
    war_paint: warPaintGroup,
    beauty_mark: beautyMarkGroup,
    mystic_mark: mysticMarkGroup,
    mustache: mustacheGroup,
    stubble_beard: stubbleGroup,
    goatee_beard: goateeGroup,
    full_beard: fullBeardGroup,
  };

  // --- 6 DISTINCT 3D HAIRSTYLES ---
  // 1. Warrior Mane (Melena Guerrera)
  const hairWarriorMane = new THREE.Group();
  const wmCap = new THREE.Mesh(
    new THREE.SphereGeometry(0.12, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.64),
    hairMat,
  );
  wmCap.position.set(0, 0.205, -0.012);
  wmCap.scale.set(0.88, 1.04, 0.97);
  const wmNape = new THREE.Mesh(
    makeAnatomicalLathe(
      [
        [0.06, 0.07],
        [0.095, 0.14],
        [0.102, 0.2],
      ],
      14,
    ),
    hairMat,
  );
  wmNape.scale.set(0.85, 1, 0.72);
  wmNape.position.set(0, 0.01, -0.045);
  const headband = new THREE.Mesh(new THREE.TorusGeometry(0.102, 0.013, 8, 22), capeMat);
  headband.rotation.x = Math.PI / 2 + 0.12;
  headband.scale.set(0.92, 1.02, 1);
  headband.position.set(0, 0.228, -0.004);
  hairWarriorMane.add(wmCap, wmNape, headband);
  for (let s = 0; s < 6; s++) {
    const ang = ((s - 2.5) / 2.5) * 0.78;
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(Math.sin(ang) * 0.055, 0.24, -0.01),
      new THREE.Vector3(Math.sin(ang) * 0.085, 0.31, -0.045),
      new THREE.Vector3(Math.sin(ang) * 0.105, 0.34, -0.105),
    ]);
    hairWarriorMane.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 6, 0.021, 6, false), hairMat));
  }
  for (const side of [-1, 1]) {
    const sideLock = new THREE.Mesh(new THREE.CapsuleGeometry(0.017, 0.072, 4, 8), hairMat);
    sideLock.position.set(side * 0.075, 0.21, 0.075);
    sideLock.rotation.set(0.32, 0, -side * 0.28);
    hairWarriorMane.add(sideLock);
  }
  head.add(hairWarriorMane);

  // 2. Short Fade (Corte Fade / Militar)
  const hairShortFade = new THREE.Group();
  const sfCap = new THREE.Mesh(
    new THREE.SphereGeometry(0.117, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.56),
    hairMat,
  );
  sfCap.position.set(0, 0.21, -0.01);
  sfCap.scale.set(0.86, 1.02, 0.94);
  hairShortFade.add(sfCap);
  for (let row = 0; row < 4; row++) {
    const tuft = new THREE.Mesh(new THREE.ConeGeometry(0.028, 0.068, 6), hairMat);
    tuft.position.set((row % 2 === 0 ? -1 : 1) * 0.018, 0.315 - row * 0.008, 0.052 - row * 0.032);
    tuft.rotation.x = 0.28 - row * 0.14;
    hairShortFade.add(tuft);
  }
  hairShortFade.visible = false;
  head.add(hairShortFade);

  // 3. Samurai Topknot (Coleta Alta / Samurái)
  const hairSamuraiTopknot = new THREE.Group();
  const smCap = new THREE.Mesh(
    new THREE.SphereGeometry(0.118, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.62),
    hairMat,
  );
  smCap.position.set(0, 0.205, -0.01);
  smCap.scale.set(0.86, 1.02, 0.95);
  const smTie = new THREE.Mesh(new THREE.TorusGeometry(0.028, 0.009, 8, 14), trimArmorMat);
  smTie.position.set(0, 0.31, -0.055);
  smTie.rotation.x = Math.PI / 2 - 0.35;
  const tailCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.31, -0.055),
    new THREE.Vector3(0, 0.34, -0.11),
    new THREE.Vector3(0, 0.25, -0.165),
    new THREE.Vector3(0, 0.1, -0.185),
  ]);
  const smTail = new THREE.Mesh(new THREE.TubeGeometry(tailCurve, 10, 0.03, 8, false), hairMat);
  hairSamuraiTopknot.add(smCap, smTie, smTail);
  for (const side of [-1, 1]) {
    const wisp = new THREE.Mesh(new THREE.CapsuleGeometry(0.011, 0.075, 4, 6), hairMat);
    wisp.position.set(side * 0.076, 0.19, 0.068);
    wisp.rotation.set(0.12, 0, -side * 0.15);
    hairSamuraiTopknot.add(wisp);
  }
  hairSamuraiTopknot.visible = false;
  head.add(hairSamuraiTopknot);

  // 4. Long Cascade (Largo Cascada)
  const hairLongCascade = new THREE.Group();
  const lcCap = new THREE.Mesh(
    new THREE.SphereGeometry(0.121, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.66),
    hairMat,
  );
  lcCap.position.set(0, 0.205, -0.012);
  lcCap.scale.set(0.9, 1.04, 0.98);
  const lcCascade = new THREE.Mesh(
    makeAnatomicalLathe(
      [
        [0.145, -0.25],
        [0.125, -0.08],
        [0.095, 0.12],
        [0.098, 0.2],
      ],
      16,
    ),
    hairMat,
  );
  lcCascade.position.set(0, 0.02, -0.082);
  lcCascade.scale.set(0.92, 1, 0.48);
  lcCascade.rotation.x = 0.14;
  const tiara = new THREE.Mesh(new THREE.TorusGeometry(0.102, 0.01, 8, 18, Math.PI), trimArmorMat);
  tiara.position.set(0, 0.244, 0.036);
  tiara.rotation.x = -0.35;
  const tiaraGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.016, 0), coreGemMat);
  tiaraGem.position.set(0, 0.264, 0.092);
  hairLongCascade.add(lcCap, lcCascade, tiara, tiaraGem);
  for (const side of [-1, 1]) {
    const lockCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.088, 0.215, 0.025),
      new THREE.Vector3(side * 0.096, 0.11, 0.062),
      new THREE.Vector3(side * 0.082, -0.02, 0.068),
    ]);
    hairLongCascade.add(new THREE.Mesh(new THREE.TubeGeometry(lockCurve, 7, 0.019, 7, false), hairMat));
  }
  hairLongCascade.visible = false;
  head.add(hairLongCascade);

  // 5. Twin Braids (Trenzas Dobles)
  const hairTwinBraids = new THREE.Group();
  const tbCap = new THREE.Mesh(
    new THREE.SphereGeometry(0.119, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.65),
    hairMat,
  );
  tbCap.position.set(0, 0.205, -0.012);
  tbCap.scale.set(0.89, 1.03, 0.96);
  hairTwinBraids.add(tbCap);
  for (const side of [-1, 1]) {
    const braidCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.095, 0.21, -0.01),
      new THREE.Vector3(side * 0.135, 0.12, -0.025),
      new THREE.Vector3(side * 0.14, 0.0, 0.02),
      new THREE.Vector3(side * 0.115, -0.13, 0.055),
    ]);
    const braid = new THREE.Mesh(new THREE.TubeGeometry(braidCurve, 10, 0.023, 7, false), hairMat);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.026, 0.006, 6, 12), trimArmorMat);
    ring.position.set(side * 0.135, 0.115, -0.02);
    ring.rotation.x = Math.PI / 2;
    const bang = new THREE.Mesh(new THREE.CapsuleGeometry(0.014, 0.052, 4, 6), hairMat);
    bang.position.set(side * 0.048, 0.245, 0.082);
    bang.rotation.set(0.45, 0, -side * 0.35);
    hairTwinBraids.add(braid, ring, bang);
  }
  hairTwinBraids.visible = false;
  head.add(hairTwinBraids);

  // 6. Mohawk Crest (Cresta Bárbara)
  const hairMohawkCrest = new THREE.Group();
  const mcScalp = new THREE.Mesh(
    new THREE.SphereGeometry(0.115, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.5),
    hairMat,
  );
  mcScalp.position.set(0, 0.205, -0.01);
  mcScalp.scale.set(0.5, 1.02, 0.96);
  hairMohawkCrest.add(mcScalp);
  for (let i = 0; i < 6; i++) {
    const fin = new THREE.Mesh(new THREE.ConeGeometry(0.026, 0.105 - i * 0.006, 6), hairMat);
    fin.position.set(0, 0.32 - i * 0.012, 0.065 - i * 0.036);
    fin.rotation.x = 0.25 - i * 0.24;
    hairMohawkCrest.add(fin);
  }
  hairMohawkCrest.visible = false;
  head.add(hairMohawkCrest);

  // 7. Spiky Rebel (Puntas Rebeldes - Masculino)
  const hairSpikyRebel = new THREE.Group();
  const srCap = new THREE.Mesh(
    new THREE.SphereGeometry(0.118, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.58),
    hairMat,
  );
  srCap.position.set(0, 0.205, -0.01);
  srCap.scale.set(0.88, 1.03, 0.96);
  hairSpikyRebel.add(srCap);
  const spikeOffsets: [number, number, number, number, number][] = [
    [0, 0.33, 0.04, 0.4, 0],
    [-0.052, 0.315, 0.02, 0.28, 0.38],
    [0.052, 0.315, 0.02, 0.28, -0.38],
    [-0.036, 0.32, -0.045, -0.32, 0.26],
    [0.036, 0.32, -0.045, -0.32, -0.26],
    [0, 0.295, -0.088, -0.78, 0],
    [-0.072, 0.255, 0.045, 0.36, 0.65],
    [0.072, 0.255, 0.045, 0.36, -0.65],
  ];
  for (const [sx, sy, sz, rx, rz] of spikeOffsets) {
    const sp = new THREE.Mesh(new THREE.ConeGeometry(0.028, 0.095, 6), hairMat);
    sp.position.set(sx, sy, sz);
    sp.rotation.set(rx, 0, rz);
    hairSpikyRebel.add(sp);
  }
  hairSpikyRebel.visible = false;
  head.add(hairSpikyRebel);

  // 8. Knight Sidepart (Corte Caballero - Masculino)
  const hairKnightSidepart = new THREE.Group();
  const ksCap = new THREE.Mesh(
    new THREE.SphereGeometry(0.119, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.62),
    hairMat,
  );
  ksCap.position.set(0, 0.206, -0.012);
  ksCap.scale.set(0.88, 1.03, 0.97);
  const ksSweep = new THREE.Mesh(new THREE.CapsuleGeometry(0.022, 0.085, 5, 8), hairMat);
  ksSweep.position.set(0.022, 0.275, 0.068);
  ksSweep.rotation.set(0.32, 0.15, 1.15);
  const ksBack = new THREE.Mesh(
    makeAnatomicalLathe(
      [
        [0.072, 0.075],
        [0.092, 0.14],
        [0.095, 0.185],
      ],
      12,
    ),
    hairMat,
  );
  ksBack.scale.set(0.84, 1, 0.65);
  ksBack.position.set(0, 0.025, -0.042);
  hairKnightSidepart.add(ksCap, ksSweep, ksBack);
  hairKnightSidepart.visible = false;
  head.add(hairKnightSidepart);

  // 9. High Ponytail (Coleta Alta - Femenino)
  const hairHighPonytail = new THREE.Group();
  const hpCap = new THREE.Mesh(
    new THREE.SphereGeometry(0.118, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.64),
    hairMat,
  );
  hpCap.position.set(0, 0.206, -0.012);
  hpCap.scale.set(0.87, 1.03, 0.96);
  const hpRibbon = new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.011, 8, 14), trimArmorMat);
  hpRibbon.position.set(0, 0.312, -0.058);
  hpRibbon.rotation.x = Math.PI / 2 - 0.4;
  const hpCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.315, -0.062),
    new THREE.Vector3(0, 0.355, -0.135),
    new THREE.Vector3(0, 0.22, -0.195),
    new THREE.Vector3(0, 0.02, -0.175),
  ]);
  const hpTail = new THREE.Mesh(new THREE.TubeGeometry(hpCurve, 12, 0.036, 9, false), hairMat);
  hairHighPonytail.add(hpCap, hpRibbon, hpTail);
  for (const side of [-1, 1]) {
    const bang = new THREE.Mesh(new THREE.CapsuleGeometry(0.014, 0.065, 4, 6), hairMat);
    bang.position.set(side * 0.065, 0.21, 0.072);
    bang.rotation.set(0.28, 0, -side * 0.24);
    hairHighPonytail.add(bang);
  }
  hairHighPonytail.visible = false;
  head.add(hairHighPonytail);

  // 10. Valkyrie Bob (Bob Valkiria - Femenino)
  const hairValkyrieBob = new THREE.Group();
  const vbCap = new THREE.Mesh(
    new THREE.SphereGeometry(0.121, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.68),
    hairMat,
  );
  vbCap.position.set(0, 0.205, -0.012);
  vbCap.scale.set(0.92, 1.04, 0.98);
  hairValkyrieBob.add(vbCap);
  for (const side of [-1, 1]) {
    const cheekBob = new THREE.Mesh(new THREE.CapsuleGeometry(0.028, 0.115, 5, 8), hairMat);
    cheekBob.position.set(side * 0.095, 0.165, 0.012);
    cheekBob.rotation.z = side * 0.14;
    const frontFringe = new THREE.Mesh(new THREE.CapsuleGeometry(0.016, 0.048, 4, 6), hairMat);
    frontFringe.position.set(side * 0.042, 0.258, 0.084);
    frontFringe.rotation.set(0.42, 0, -side * 0.4);
    hairValkyrieBob.add(cheekBob, frontFringe);
  }
  const vbCrown = new THREE.Mesh(new THREE.TorusGeometry(0.104, 0.008, 6, 16, Math.PI), coreGemMat);
  vbCrown.position.set(0, 0.246, 0.032);
  vbCrown.rotation.x = -0.35;
  hairValkyrieBob.add(vbCrown);
  hairValkyrieBob.visible = false;
  head.add(hairValkyrieBob);

  // 11. Twin Buns (Moños Dobles - Femenino)
  const hairTwinBuns = new THREE.Group();
  const tbBase = new THREE.Mesh(
    new THREE.SphereGeometry(0.119, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.65),
    hairMat,
  );
  tbBase.position.set(0, 0.206, -0.012);
  tbBase.scale.set(0.88, 1.03, 0.96);
  hairTwinBuns.add(tbBase);
  for (const side of [-1, 1]) {
    const bun = new THREE.Mesh(new THREE.SphereGeometry(0.056, 12, 10), hairMat);
    bun.position.set(side * 0.102, 0.285, -0.035);
    const bunRing = new THREE.Mesh(new THREE.TorusGeometry(0.042, 0.009, 6, 12), trimArmorMat);
    bunRing.position.set(side * 0.094, 0.278, -0.03);
    bunRing.rotation.set(0.3, 0, -side * 0.65);
    const bunLock = new THREE.Mesh(new THREE.CapsuleGeometry(0.014, 0.068, 4, 6), hairMat);
    bunLock.position.set(side * 0.075, 0.195, 0.066);
    bunLock.rotation.set(0.2, 0, -side * 0.16);
    hairTwinBuns.add(bun, bunRing, bunLock);
  }
  hairTwinBuns.visible = false;
  head.add(hairTwinBuns);

  // 12. Wavy Queen (Melena Ondulada - Femenino)
  const hairWavyQueen = new THREE.Group();
  const wqCap = new THREE.Mesh(
    new THREE.SphereGeometry(0.122, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.68),
    hairMat,
  );
  wqCap.position.set(0, 0.206, -0.014);
  wqCap.scale.set(0.92, 1.05, 0.99);
  hairWavyQueen.add(wqCap);
  for (let w = -2; w <= 2; w++) {
    const waveCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(w * 0.038, 0.225, -0.045),
      new THREE.Vector3(w * 0.052, 0.095, -0.105),
      new THREE.Vector3(w * 0.046, -0.05, -0.085),
      new THREE.Vector3(w * 0.058, -0.18, -0.115),
    ]);
    hairWavyQueen.add(new THREE.Mesh(new THREE.TubeGeometry(waveCurve, 10, 0.026, 7, false), hairMat));
  }
  for (const side of [-1, 1]) {
    const waveSide = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.082, 0.22, 0.042),
      new THREE.Vector3(side * 0.105, 0.11, 0.052),
      new THREE.Vector3(side * 0.092, -0.03, 0.042),
    ]);
    hairWavyQueen.add(new THREE.Mesh(new THREE.TubeGeometry(waveSide, 8, 0.022, 7, false), hairMat));
  }
  hairWavyQueen.visible = false;
  head.add(hairWavyQueen);

  const hairGroups: Record<HairStyleId, THREE.Group> = {
    warrior_mane: hairWarriorMane,
    short_fade: hairShortFade,
    samurai_topknot: hairSamuraiTopknot,
    mohawk_crest: hairMohawkCrest,
    spiky_rebel: hairSpikyRebel,
    knight_sidepart: hairKnightSidepart,
    long_cascade: hairLongCascade,
    twin_braids: hairTwinBraids,
    high_ponytail: hairHighPonytail,
    valkyrie_bob: hairValkyrieBob,
    twin_buns: hairTwinBuns,
    wavy_queen: hairWavyQueen,
  };

  // Ninja Scarf Mask
  const ninjaMaskGroup = new THREE.Group();
  const maskWrap = new THREE.Mesh(
    makeAnatomicalLathe(
      [
        [0.096, 0.09],
        [0.104, 0.135],
        [0.106, 0.175],
      ],
      16,
    ),
    capeMat,
  );
  maskWrap.scale.set(0.9, 1, 0.98);
  maskWrap.position.set(0, 0.005, 0.012);
  const maskScarfTail = new THREE.Mesh(new THREE.PlaneGeometry(0.11, 0.34, 3, 6), capeMat);
  maskScarfTail.position.set(0.055, 0.02, -0.125);
  maskScarfTail.rotation.set(0.35, 0.2, 0.2);
  ninjaMaskGroup.add(maskWrap, maskScarfTail);
  ninjaMaskGroup.visible = false;
  head.add(ninjaMaskGroup);

  // Crested Knight/Paladin Helmet (Nv.40+, sculpted swept crest rather than box)
  const helmGroup = new THREE.Group();
  const helmDome = new THREE.Mesh(
    new THREE.SphereGeometry(0.13, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.64),
    primaryArmorMat,
  );
  helmDome.position.set(0, 0.2, -0.008);
  helmDome.scale.set(0.92, 1.06, 0.98);
  const crestCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.26, 0.1),
    new THREE.Vector3(0, 0.355, 0.01),
    new THREE.Vector3(0, 0.32, -0.13),
    new THREE.Vector3(0, 0.2, -0.18),
  ]);
  const helmCrest = new THREE.Mesh(new THREE.TubeGeometry(crestCurve, 10, 0.022, 8, false), trimArmorMat);
  const helmPlume = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.26, 10), capeMat);
  helmPlume.position.set(0, 0.26, -0.18);
  helmPlume.rotation.x = -2.05;
  helmGroup.add(helmDome, helmCrest, helmPlume);
  for (const side of [-1, 1]) {
    const cheekGuard = new THREE.Mesh(makeShieldPlateGeo(0.065, 0.125, 0.016, 0.006), primaryArmorMat);
    cheekGuard.position.set(side * 0.095, 0.15, 0.04);
    cheekGuard.rotation.y = side * 1.15;
    const wingFin = new THREE.Mesh(makeShieldPlateGeo(0.085, 0.14, 0.012, 0.004), trimArmorMat);
    wingFin.position.set(side * 0.125, 0.245, -0.02);
    wingFin.rotation.y = side * 1.25;
    wingFin.rotation.z = -side * 0.38;
    helmGroup.add(cheekGuard, wingFin);
  }
  helmGroup.visible = false;
  head.add(helmGroup);

  const headlampTarget = new THREE.Object3D();
  headlampTarget.position.set(0, -0.4, 9);
  head.add(headlampTarget);

  const headlampLight = new THREE.SpotLight(0xffdca8, 0, 22, Math.PI * 0.28, 0.45, 1.4);
  headlampLight.position.set(0, 0.25, 0.16);
  headlampLight.target = headlampTarget;
  head.add(headlampLight);

  // Sculpted Anatomical Arms (Deltoid, Muscular Bicep, Elbow, Forearm Vambrace & Sculpted Hand)
  const bicepGeo = makeAnatomicalLathe(
    [
      [0.01, -0.115],
      [0.048, -0.11],
      [0.062, -0.02], // Bicep peak
      [0.064, 0.06],
      [0.056, 0.11],
      [0.01, 0.115],
    ],
    14,
  );
  const vambraceGeo = makeAnatomicalLathe(
    [
      [0.01, -0.115],
      [0.041, -0.11],
      [0.054, -0.01],
      [0.06, 0.08],
      [0.054, 0.11],
      [0.01, 0.115],
    ],
    14,
  );

  const pauldrons: THREE.Group[] = [];
  const bicepMeshes: THREE.Mesh[] = [];
  const makeArm = (side: -1 | 1) => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.238, 0.505, 0);

    const pGroup = new THREE.Group();
    for (let layer = 0; layer < 2; layer++) {
      const plate = new THREE.Mesh(
        new THREE.SphereGeometry(0.106 - layer * 0.015, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.54),
        layer === 0 ? trimArmorMat : primaryArmorMat,
      );
      plate.position.set(side * (0.015 + layer * 0.018), 0.03 - layer * 0.042, 0);
      plate.rotation.z = -side * (0.42 + layer * 0.2);
      plate.scale.set(1.05, 0.85, 1.12);
      plate.castShadow = true;
      pGroup.add(plate);
    }
    pauldrons.push(pGroup);
    pivot.add(pGroup);

    const shoulderBall = new THREE.Mesh(new THREE.SphereGeometry(0.066, 14, 12), skinMat);
    shoulderBall.scale.set(1.0, 1.08, 0.96);
    shoulderBall.position.y = -0.02;
    pivot.add(shoulderBall);

    const bicep = new THREE.Mesh(bicepGeo, skinMat);
    bicep.position.y = -0.135;
    bicep.castShadow = true;
    bicepMeshes.push(bicep);
    pivot.add(bicep);

    const elbowJoint = new THREE.Mesh(new THREE.SphereGeometry(0.048, 10, 10), skinMat);
    elbowJoint.position.y = -0.25;
    const elbowGuard = new THREE.Mesh(makeShieldPlateGeo(0.072, 0.082, 0.025, 0.008), trimArmorMat);
    elbowGuard.position.set(0, -0.25, -0.04);
    pivot.add(elbowJoint, elbowGuard);

    const vambrace = new THREE.Mesh(vambraceGeo, primaryArmorMat);
    vambrace.position.set(0, -0.36, 0.032);
    vambrace.rotation.x = -0.26;
    vambrace.castShadow = true;
    pivot.add(vambrace);

    // Sculpted Anatomical Hand (Palm + Finger Mitt + Thumb)
    const handGroup = new THREE.Group();
    handGroup.position.set(0, -0.47, 0.068);
    handGroup.rotation.x = -0.22;
    const palm = new THREE.Mesh(new THREE.CapsuleGeometry(0.028, 0.036, 4, 8), darkLeatherMat);
    palm.scale.set(0.85, 1, 1.25);
    const fingers = new THREE.Mesh(new THREE.CapsuleGeometry(0.024, 0.032, 4, 8), skinMat);
    fingers.position.set(0, -0.042, 0.012);
    fingers.rotation.x = 0.45;
    fingers.scale.set(0.85, 1, 1.1);
    const thumb = new THREE.Mesh(new THREE.CapsuleGeometry(0.012, 0.025, 4, 6), skinMat);
    thumb.position.set(-side * 0.028, -0.012, 0.026);
    thumb.rotation.set(0.6, 0, side * 0.5);
    handGroup.add(palm, fingers, thumb);
    pivot.add(handGroup);

    return pivot;
  };

  const leftArm = makeArm(-1);
  const rightArm = makeArm(1);
  torso.add(leftArm, rightArm);

  // Class-Distinct Sculpted Silhouettes & Gear on Torso (6 Classes)
  const guerreroGearGroup = new THREE.Group();
  for (const side of [-1, 1]) {
    const hornCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.25, 0.56, 0),
      new THREE.Vector3(side * 0.34, 0.65, -0.02),
      new THREE.Vector3(side * 0.36, 0.75, 0.03),
    ]);
    guerreroGearGroup.add(new THREE.Mesh(new THREE.TubeGeometry(hornCurve, 7, 0.018, 6, false), trimArmorMat));
  }
  torso.add(guerreroGearGroup);

  const magoGearGroup = new THREE.Group();
  const magoRing = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.016, 8, 20), coreGemMat);
  magoRing.position.set(0, 0.44, -0.18);
  magoRing.rotation.x = 0.25;
  const magoOrb = new THREE.Mesh(new THREE.OctahedronGeometry(0.065, 0), coreGemMat);
  magoOrb.position.set(0.29, 0.63, 0.04);
  magoGearGroup.add(magoRing, magoOrb);
  magoGearGroup.visible = false;
  torso.add(magoGearGroup);

  const summonerGearGroup = new THREE.Group();
  for (const side of [-1, 1]) {
    const totemSpike = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.2, 5), trimArmorMat);
    totemSpike.position.set(side * 0.29, 0.64, -0.04);
    totemSpike.rotation.z = -side * 0.35;
    summonerGearGroup.add(totemSpike);
  }
  const spiritGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.06, 0), coreGemMat);
  spiritGem.position.set(-0.29, 0.72, 0.06);
  summonerGearGroup.add(spiritGem);
  summonerGearGroup.visible = false;
  torso.add(summonerGearGroup);

  const ninjaGearGroup = new THREE.Group();
  const nStrap = new THREE.Mesh(new THREE.CapsuleGeometry(0.016, 0.44, 4, 8), darkLeatherMat);
  nStrap.position.set(0, 0.35, 0.148);
  nStrap.rotation.z = 0.68;
  const nKunai = new THREE.Mesh(new THREE.ConeGeometry(0.016, 0.12, 4), steelMat);
  nKunai.position.set(-0.1, 0.41, 0.168);
  nKunai.rotation.z = 0.68;
  ninjaGearGroup.add(nStrap, nKunai);
  ninjaGearGroup.visible = false;
  torso.add(ninjaGearGroup);

  const arqueroGearGroup = new THREE.Group();
  const aStrap = new THREE.Mesh(new THREE.CapsuleGeometry(0.017, 0.45, 4, 8), darkLeatherMat);
  aStrap.position.set(0, 0.35, 0.146);
  aStrap.rotation.z = -0.66;
  const quiver = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.044, 0.42, 10), darkLeatherMat);
  quiver.position.set(-0.08, 0.36, -0.175);
  quiver.rotation.z = -0.45;
  quiver.rotation.x = 0.14;
  const quiverRim = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.011, 6, 12), trimArmorMat);
  quiverRim.position.set(-0.17, 0.54, -0.15);
  quiverRim.rotation.x = Math.PI / 2 + 0.14;
  quiverRim.rotation.y = 0.45;
  arqueroGearGroup.add(aStrap, quiver, quiverRim);
  for (let f = 0; f < 3; f++) {
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.18, 6), steelMat);
    shaft.position.set(-0.17 + (f - 1) * 0.025, 0.59, -0.15 + (f % 2) * 0.02);
    shaft.rotation.z = -0.45;
    const fletch = new THREE.Mesh(new THREE.ConeGeometry(0.016, 0.045, 4), coreGemMat);
    fletch.position.set(-0.2 + (f - 1) * 0.025, 0.66, -0.145 + (f % 2) * 0.02);
    fletch.rotation.z = -0.45;
    arqueroGearGroup.add(shaft, fletch);
  }
  arqueroGearGroup.visible = false;
  torso.add(arqueroGearGroup);

  const ladronGearGroup = new THREE.Group();
  const lBandolier = new THREE.Mesh(new THREE.CapsuleGeometry(0.016, 0.45, 4, 8), darkLeatherMat);
  lBandolier.position.set(0, 0.35, 0.146);
  lBandolier.rotation.z = -0.68;
  const lPouchL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.095, 0.06), darkLeatherMat);
  lPouchL.position.set(-0.16, 0.07, 0.09);
  const lPouchR = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.095, 0.06), darkLeatherMat);
  lPouchR.position.set(0.16, 0.07, 0.09);
  const lBuckle = new THREE.Mesh(new THREE.OctahedronGeometry(0.024, 0), trimArmorMat);
  lBuckle.position.set(0, 0.08, 0.145);
  ladronGearGroup.add(lBandolier, lPouchL, lPouchR, lBuckle);
  for (const side of [-1, 1]) {
    const hipDagger = new THREE.Mesh(new THREE.ConeGeometry(0.018, 0.24, 4), steelMat);
    hipDagger.position.set(side * 0.12, 0.12, -0.15);
    hipDagger.rotation.z = side * 0.55;
    ladronGearGroup.add(hipDagger);
  }
  ladronGearGroup.visible = false;
  torso.add(ladronGearGroup);

  const classGearGroups: Record<HeroClassId, THREE.Group> = {
    guerrero: guerreroGearGroup,
    mago: magoGearGroup,
    summoner: summonerGearGroup,
    ninja: ninjaGearGroup,
    arquero: arqueroGearGroup,
    ladron: ladronGearGroup,
  };

  // Sura Demonic Left Claw
  const suraArmGroup = new THREE.Group();
  const demonicMat = new THREE.MeshStandardMaterial({
    color: 0x581c87,
    emissive: 0xa855f7,
    emissiveIntensity: 1.5,
    roughness: 0.25,
  });
  const suraClaw = new THREE.Mesh(vambraceGeo, demonicMat);
  suraClaw.scale.set(1.18, 1.1, 1.18);
  suraClaw.position.set(0, -0.37, 0.038);
  suraClaw.rotation.x = -0.26;
  const suraSpike = new THREE.Mesh(new THREE.ConeGeometry(0.036, 0.2, 6), demonicMat);
  suraSpike.position.set(-0.058, -0.35, 0.02);
  suraSpike.rotation.z = 0.6;
  suraArmGroup.add(suraClaw, suraSpike);
  suraArmGroup.visible = false;
  leftArm.add(suraArmGroup);

  const handMount = new THREE.Group();
  handMount.position.set(0, -0.47, 0.072);
  rightArm.add(handMount);

  const auraMeshes: THREE.Mesh[] = [];
  const makeAura = (w: number, h: number, l: number, zPos: number) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, l), auraBladeMat);
    m.position.z = zPos;
    auraMeshes.push(m);
    return m;
  };

  // 1. Classic Runic Sword
  const swordGroup = new THREE.Group();
  const swGrip = new THREE.Mesh(new THREE.CylinderGeometry(0.019, 0.021, 0.24, 8), darkLeatherMat);
  swGrip.rotation.x = Math.PI / 2;
  const swPommel = new THREE.Mesh(new THREE.OctahedronGeometry(0.03, 0), trimArmorMat);
  swPommel.position.z = -0.13;
  const swGuard = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.04, 0.048), trimArmorMat);
  swGuard.position.z = 0.13;
  const swBlade = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.095, 0.95), steelMat);
  swBlade.position.z = 0.61;
  const swFuller = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.03, 0.78), weaponAccentMat);
  swFuller.position.z = 0.56;
  const swTip = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.22, 4), steelMat);
  swTip.rotation.x = Math.PI / 2;
  swTip.scale.x = 0.24;
  swTip.position.z = 1.18;
  swordGroup.add(swGrip, swPommel, swGuard, swBlade, swFuller, swTip, makeAura(0.06, 0.14, 1.04, 0.64));

  // 2. Long Halberd / Glaive Spear
  const halberdGroup = new THREE.Group();
  const hbShaft = new THREE.Mesh(
    new THREE.CylinderGeometry(0.021, 0.023, 1.9, 8),
    new THREE.MeshStandardMaterial({ map: textures.charredWood, roughness: 0.85 }),
  );
  hbShaft.rotation.x = Math.PI / 2;
  hbShaft.position.z = 0.46;
  const hbRing = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.1, 8), trimArmorMat);
  hbRing.rotation.x = Math.PI / 2;
  hbRing.position.z = 1.32;
  const hbSpear = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.42, 4), steelMat);
  hbSpear.rotation.x = Math.PI / 2;
  hbSpear.position.z = 1.58;
  const hbCrescent = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.3, 0.26), weaponAccentMat);
  hbCrescent.position.set(0, 0.1, 1.32);
  halberdGroup.add(hbShaft, hbRing, hbSpear, hbCrescent, makeAura(0.07, 0.3, 0.64, 1.38));
  halberdGroup.visible = false;

  // 3. Curved Eastern Sabre / Katana
  const katanaGroup = new THREE.Group();
  const ktGrip = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.02, 0.26, 8), trimArmorMat);
  ktGrip.rotation.x = Math.PI / 2;
  const ktGuard = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.025, 10), trimArmorMat);
  ktGuard.rotation.x = Math.PI / 2;
  ktGuard.position.z = 0.14;
  const ktBlade1 = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.09, 0.72), steelMat);
  ktBlade1.position.set(0, 0.015, 0.5);
  const ktBlade2 = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.095, 0.46), weaponAccentMat);
  ktBlade2.position.set(0, 0.07, 0.99);
  ktBlade2.rotation.x = -0.22;
  katanaGroup.add(ktGrip, ktGuard, ktBlade1, ktBlade2, makeAura(0.055, 0.14, 1.1, 0.72));
  katanaGroup.visible = false;

  // 4. Heavy Two-Handed Greatsword
  const greatswordGroup = new THREE.Group();
  const gsGrip = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.024, 0.32, 8), darkLeatherMat);
  gsGrip.rotation.x = Math.PI / 2;
  const gsGuard = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.055, 0.065), trimArmorMat);
  gsGuard.position.z = 0.18;
  const gsBlade = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.145, 1.18), steelMat);
  gsBlade.position.z = 0.78;
  const gsSpine = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, 1.02), weaponAccentMat);
  gsSpine.position.z = 0.72;
  const gsTip = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.26, 4), steelMat);
  gsTip.rotation.x = Math.PI / 2;
  gsTip.scale.x = 0.25;
  gsTip.position.z = 1.48;
  greatswordGroup.add(gsGrip, gsGuard, gsBlade, gsSpine, gsTip, makeAura(0.08, 0.2, 1.32, 0.85));
  greatswordGroup.visible = false;

  // 5. Dragon / Sovereign Imperial Blade
  const dragonGroup = new THREE.Group();
  const dgGrip = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.026, 0.3, 8), trimArmorMat);
  dgGrip.rotation.x = Math.PI / 2;
  const dgGuard = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.07, 0.075), trimArmorMat);
  dgGuard.position.z = 0.17;
  const dgBlade = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.165, 1.24), weaponAccentMat);
  dgBlade.position.z = 0.8;
  const dgEdge = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.185, 1.18), steelMat);
  dgEdge.position.z = 0.78;
  const dgTip = new THREE.Mesh(new THREE.ConeGeometry(0.092, 0.3, 4), trimArmorMat);
  dgTip.rotation.x = Math.PI / 2;
  dgTip.scale.x = 0.25;
  dgTip.position.z = 1.54;
  dragonGroup.add(dgGrip, dgGuard, dgBlade, dgEdge, dgTip, makeAura(0.09, 0.23, 1.38, 0.88));
  dragonGroup.visible = false;

  // 6. Archangel / Celestial Runic Sword
  const archangelGroup = new THREE.Group();
  const arGrip = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.022, 0.28, 8), trimArmorMat);
  arGrip.rotation.x = Math.PI / 2;
  const arWings = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.06, 0.08), steelMat);
  arWings.position.z = 0.16;
  const arBlade = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.12, 1.15), steelMat);
  arBlade.position.z = 0.76;
  const arCore = new THREE.Mesh(new THREE.BoxGeometry(0.034, 0.045, 1.05), weaponAccentMat);
  arCore.position.z = 0.72;
  const arTip = new THREE.Mesh(new THREE.ConeGeometry(0.062, 0.28, 4), weaponAccentMat);
  arTip.rotation.x = Math.PI / 2;
  arTip.scale.x = 0.24;
  arTip.position.z = 1.46;
  archangelGroup.add(arGrip, arWings, arBlade, arCore, arTip, makeAura(0.075, 0.18, 1.3, 0.84));
  archangelGroup.visible = false;

  // 7. Double-Headed Battle Axe
  const axeGroup = new THREE.Group();
  const axShaft = new THREE.Mesh(
    new THREE.CylinderGeometry(0.023, 0.026, 1.32, 8),
    new THREE.MeshStandardMaterial({ map: textures.charredWood, roughness: 0.85 }),
  );
  axShaft.rotation.x = Math.PI / 2;
  axShaft.position.z = 0.48;
  const axCollar = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.14, 0.18), trimArmorMat);
  axCollar.position.z = 0.98;
  const axBladeTop = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.34, 0.36), steelMat);
  axBladeTop.position.set(0, 0.22, 1.0);
  const axBladeBot = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.34, 0.36), steelMat);
  axBladeBot.position.set(0, -0.22, 1.0);
  const axEdgeTop = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.38, 0.09), weaponAccentMat);
  axEdgeTop.position.set(0, 0.24, 1.18);
  const axEdgeBot = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.38, 0.09), weaponAccentMat);
  axEdgeBot.position.set(0, -0.24, 1.18);
  axeGroup.add(axShaft, axCollar, axBladeTop, axBladeBot, axEdgeTop, axEdgeBot, makeAura(0.07, 0.56, 0.45, 1.02));
  axeGroup.visible = false;

  // 8. Titan War Hammer
  const hammerGroup = new THREE.Group();
  const hmShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.028, 1.4, 8), darkLeatherMat);
  hmShaft.rotation.x = Math.PI / 2;
  hmShaft.position.z = 0.5;
  const hmHead = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.44, 0.28), steelMat);
  hmHead.position.z = 1.14;
  const hmBands = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.14, 0.3), trimArmorMat);
  hmBands.position.z = 1.14;
  const hmFace1 = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.06, 0.24), weaponAccentMat);
  hmFace1.position.set(0, 0.24, 1.14);
  const hmFace2 = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.06, 0.24), weaponAccentMat);
  hmFace2.position.set(0, -0.24, 1.14);
  hammerGroup.add(hmShaft, hmHead, hmBands, hmFace1, hmFace2, makeAura(0.28, 0.52, 0.34, 1.14));
  hammerGroup.visible = false;

  // 9. Phoenix Reaping Scythe
  const scytheGroup = new THREE.Group();
  const scShaft = new THREE.Mesh(
    new THREE.CylinderGeometry(0.021, 0.024, 1.85, 8),
    new THREE.MeshStandardMaterial({ map: textures.charredWood, roughness: 0.85 }),
  );
  scShaft.rotation.x = Math.PI / 2;
  scShaft.position.z = 0.56;
  const scSocket = new THREE.Mesh(new THREE.OctahedronGeometry(0.065, 0), trimArmorMat);
  scSocket.position.z = 1.44;
  const scBlade1 = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.52, 0.16), steelMat);
  scBlade1.position.set(0, 0.26, 1.38);
  scBlade1.rotation.x = 0.32;
  const scBlade2 = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.46, 0.12), weaponAccentMat);
  scBlade2.position.set(0, 0.54, 1.18);
  scBlade2.rotation.x = 0.85;
  scytheGroup.add(scShaft, scSocket, scBlade1, scBlade2, makeAura(0.07, 0.62, 0.45, 1.32));
  scytheGroup.visible = false;

  // 10. Abyssal Titan Trident
  const tridentGroup = new THREE.Group();
  const trShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.024, 1.75, 8), trimArmorMat);
  trShaft.rotation.x = Math.PI / 2;
  trShaft.position.z = 0.5;
  const trCross = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.34, 0.06), trimArmorMat);
  trCross.position.z = 1.32;
  const trMid = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.46, 4), weaponAccentMat);
  trMid.rotation.x = Math.PI / 2;
  trMid.position.z = 1.56;
  const trTop = new THREE.Mesh(new THREE.ConeGeometry(0.034, 0.34, 4), steelMat);
  trTop.rotation.x = Math.PI / 2;
  trTop.position.set(0, 0.15, 1.48);
  const trBot = new THREE.Mesh(new THREE.ConeGeometry(0.034, 0.34, 4), steelMat);
  trBot.rotation.x = Math.PI / 2;
  trBot.position.set(0, -0.15, 1.48);
  tridentGroup.add(trShaft, trCross, trMid, trTop, trBot, makeAura(0.08, 0.38, 0.55, 1.48));
  tridentGroup.visible = false;

  // 11. Celestial Runic Battle Staff
  const staffGroup = new THREE.Group();
  const stShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.024, 1.72, 8), trimArmorMat);
  stShaft.rotation.x = Math.PI / 2;
  stShaft.position.z = 0.52;
  const stCrown = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.022, 8, 16), trimArmorMat);
  stCrown.rotation.y = Math.PI / 2;
  stCrown.position.z = 1.46;
  const stOrb = new THREE.Mesh(new THREE.OctahedronGeometry(0.075, 1), weaponAccentMat);
  stOrb.position.z = 1.46;
  staffGroup.add(stShaft, stCrown, stOrb, makeAura(0.16, 0.24, 0.32, 1.46));
  staffGroup.visible = false;

  // 12. Elven War Bow (Arquero)
  const bowGroup = new THREE.Group();
  const bowCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, -0.58, -0.08),
    new THREE.Vector3(0, -0.28, 0.14),
    new THREE.Vector3(0, 0, 0.2),
    new THREE.Vector3(0, 0.28, 0.14),
    new THREE.Vector3(0, 0.58, -0.08),
  ]);
  const bowLimbs = new THREE.Mesh(new THREE.TubeGeometry(bowCurve, 14, 0.022, 8, false), trimArmorMat);
  const bowGrip = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.2, 8), darkLeatherMat);
  bowGrip.position.set(0, 0, 0.2);
  const bowString = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 1.14, 5), steelMat);
  bowString.position.set(0, 0, -0.08);
  const bowArrowShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.78, 6), weaponAccentMat);
  bowArrowShaft.rotation.x = Math.PI / 2;
  bowArrowShaft.position.set(0, 0.02, 0.28);
  const bowArrowTip = new THREE.Mesh(new THREE.ConeGeometry(0.026, 0.11, 4), steelMat);
  bowArrowTip.rotation.x = Math.PI / 2;
  bowArrowTip.position.set(0, 0.02, 0.7);
  bowGroup.add(bowLimbs, bowGrip, bowString, bowArrowShaft, bowArrowTip, makeAura(0.08, 1.15, 0.34, 0.12));
  bowGroup.visible = false;

  // 13. Curved Stealth Dagger (Ninja / Ladrón)
  const daggerGroup = new THREE.Group();
  const dgGripS = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.018, 0.18, 8), darkLeatherMat);
  dgGripS.rotation.x = Math.PI / 2;
  const dgGuardS = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.032, 0.038), trimArmorMat);
  dgGuardS.position.z = 0.1;
  const dgBladeS = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.068, 0.48), steelMat);
  dgBladeS.position.z = 0.36;
  const dgEdgeS = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.026, 0.42), weaponAccentMat);
  dgEdgeS.position.z = 0.34;
  const dgTipS = new THREE.Mesh(new THREE.ConeGeometry(0.036, 0.16, 4), steelMat);
  dgTipS.rotation.x = Math.PI / 2;
  dgTipS.scale.x = 0.25;
  dgTipS.position.z = 0.66;
  daggerGroup.add(dgGripS, dgGuardS, dgBladeS, dgEdgeS, dgTipS, makeAura(0.045, 0.09, 0.56, 0.38));
  daggerGroup.visible = false;

  // 14. Giant 4-Point Battle Shuriken (Ninja)
  const shurikenGroup = new THREE.Group();
  const shRing = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.018, 8, 16), trimArmorMat);
  shRing.rotation.y = Math.PI / 2;
  shRing.position.z = 0.22;
  const shCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.05, 0), weaponAccentMat);
  shCore.position.z = 0.22;
  shurikenGroup.add(shRing, shCore, makeAura(0.05, 0.42, 0.42, 0.22));
  for (let b = 0; b < 4; b++) {
    const ang = (b * Math.PI) / 2;
    const blade = new THREE.Mesh(new THREE.ConeGeometry(0.048, 0.22, 4), steelMat);
    blade.position.set(0, Math.cos(ang) * 0.18, 0.22 + Math.sin(ang) * 0.18);
    blade.rotation.x = ang;
    blade.scale.x = 0.28;
    shurikenGroup.add(blade);
  }
  shurikenGroup.visible = false;

  // 15. Triple Steel Gauntlet Claws (Ladrón)
  const clawGroup = new THREE.Group();
  const clGauntlet = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.048, 0.18, 8), darkLeatherMat);
  clGauntlet.rotation.x = Math.PI / 2;
  clGauntlet.position.z = 0.08;
  const clBrace = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.055, 0.1), trimArmorMat);
  clBrace.position.z = 0.15;
  clawGroup.add(clGauntlet, clBrace, makeAura(0.08, 0.16, 0.54, 0.38));
  for (const offset of [-0.032, 0, 0.032]) {
    const prong = new THREE.Mesh(new THREE.ConeGeometry(0.014, 0.44, 4), steelMat);
    prong.rotation.x = Math.PI / 2 + 0.08;
    prong.position.set(offset, 0.01, 0.4);
    const prongTip = new THREE.Mesh(new THREE.ConeGeometry(0.01, 0.16, 4), weaponAccentMat);
    prongTip.rotation.x = Math.PI / 2 + 0.08;
    prongTip.position.set(offset, 0.025, 0.56);
    clawGroup.add(prong, prongTip);
  }
  clawGroup.visible = false;

  // 16. Miner Pickaxe
  const pickaxeGroup = new THREE.Group();
  const pkShaft = new THREE.Mesh(
    new THREE.CylinderGeometry(0.022, 0.024, 0.92, 8),
    new THREE.MeshStandardMaterial({ map: textures.charredWood, roughness: 0.88 }),
  );
  pkShaft.rotation.x = Math.PI / 2;
  pkShaft.position.z = 0.34;
  const pkHead = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.56, 0.08), steelMat);
  pkHead.position.set(0, 0.03, 0.76);
  const pkTip1 = new THREE.Mesh(new THREE.ConeGeometry(0.042, 0.2, 4), weaponAccentMat);
  pkTip1.position.set(0, 0.36, 0.78);
  const pkTip2 = new THREE.Mesh(new THREE.ConeGeometry(0.042, 0.18, 4), steelMat);
  pkTip2.rotation.z = Math.PI;
  pkTip2.position.set(0, -0.32, 0.76);
  pickaxeGroup.add(pkShaft, pkHead, pkTip1, pkTip2);
  pickaxeGroup.visible = false;

  handMount.add(
    swordGroup,
    halberdGroup,
    axeGroup,
    katanaGroup,
    greatswordGroup,
    dragonGroup,
    hammerGroup,
    archangelGroup,
    scytheGroup,
    tridentGroup,
    staffGroup,
    bowGroup,
    daggerGroup,
    shurikenGroup,
    clawGroup,
    pickaxeGroup,
  );

  // --- MOUNTABLE 3D WARHORSE RIG ---
  const horseCoatMat = new THREE.MeshPhysicalMaterial({
    color: HORSE_CATALOG.horse_brown.coatColor,
    roughness: 0.62,
    metalness: 0.08,
    sheen: 0.35,
  });
  const horseManeMat = new THREE.MeshStandardMaterial({
    color: HORSE_CATALOG.horse_brown.maneColor,
    roughness: 0.82,
  });
  const horseSaddleMat = new THREE.MeshStandardMaterial({
    color: HORSE_CATALOG.horse_brown.saddleColor,
    roughness: 0.55,
    metalness: 0.2,
  });

  const horseGroup = new THREE.Group();
  horseGroup.visible = false;
  root.add(horseGroup);

  const horseBody = new THREE.Group();
  horseBody.position.y = 0.92;
  horseGroup.add(horseBody);

  const hBarrel = new THREE.Mesh(
    makeAnatomicalLathe(
      [
        [0.01, -0.62],
        [0.24, -0.52],
        [0.275, -0.16],
        [0.255, 0.18],
        [0.28, 0.48],
        [0.21, 0.64],
        [0.01, 0.68],
      ],
      16,
    ),
    horseCoatMat,
  );
  hBarrel.rotation.x = Math.PI / 2;
  hBarrel.scale.set(0.95, 1.0, 1.05);
  hBarrel.castShadow = true;
  horseBody.add(hBarrel);

  const hSaddle = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.14, 0.48), horseSaddleMat);
  hSaddle.position.set(0, 0.24, 0.02);
  const hSaddlePommel = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.12, 0.09), trimArmorMat);
  hSaddlePommel.position.set(0, 0.32, 0.24);
  const hSaddleCantle = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.13, 0.09), trimArmorMat);
  hSaddleCantle.position.set(0, 0.33, -0.2);
  horseBody.add(hSaddle, hSaddlePommel, hSaddleCantle);

  const horseNeckHead = new THREE.Group();
  horseNeckHead.position.set(0, 0.12, 0.52);
  horseBody.add(horseNeckHead);

  const hNeck = new THREE.Mesh(
    makeAnatomicalLathe(
      [
        [0.16, 0.0],
        [0.135, 0.24],
        [0.105, 0.48],
        [0.09, 0.58],
      ],
      14,
    ),
    horseCoatMat,
  );
  hNeck.rotation.x = 0.56;
  hNeck.castShadow = true;
  const hMane = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.54, 0.14), horseManeMat);
  hMane.position.set(0, 0.26, 0.09);
  hMane.rotation.x = 0.56;
  const hCranium = new THREE.Mesh(new THREE.SphereGeometry(0.115, 12, 10), horseCoatMat);
  hCranium.position.set(0, 0.52, 0.32);
  hCranium.scale.set(0.88, 0.96, 1.25);
  const hSnout = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.092, 0.28, 10), horseCoatMat);
  hSnout.rotation.x = Math.PI / 2 + 0.38;
  hSnout.position.set(0, 0.42, 0.49);
  const hBlaze = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.04, 0.24), trimArmorMat);
  hBlaze.rotation.x = 0.38;
  hBlaze.position.set(0, 0.48, 0.46);
  horseNeckHead.add(hNeck, hMane, hCranium, hSnout, hBlaze);

  for (const side of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.028, 0.11, 5), horseCoatMat);
    ear.position.set(side * 0.058, 0.64, 0.28);
    ear.rotation.z = -side * 0.18;
    const bridle = new THREE.Mesh(new THREE.SphereGeometry(0.018, 6, 6), trimArmorMat);
    bridle.position.set(side * 0.068, 0.41, 0.52);
    horseNeckHead.add(ear, bridle);
  }

  const horseTail = new THREE.Group();
  horseTail.position.set(0, 0.12, -0.58);
  const hTailHair = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.62, 8), horseManeMat);
  hTailHair.position.set(0, -0.26, -0.1);
  hTailHair.rotation.x = -0.32;
  horseTail.add(hTailHair);
  horseBody.add(horseTail);

  const horseLegOffsets: [number, number, number][] = [
    [-0.17, -0.12, 0.38],
    [0.17, -0.12, 0.38],
    [-0.17, -0.12, -0.4],
    [0.17, -0.12, -0.4],
  ];
  const horseLegs = horseLegOffsets.map(([lx, ly, lz]) => {
    const legPivot = new THREE.Group();
    legPivot.position.set(lx, ly, lz);
    const upperLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.048, 0.42, 8), horseCoatMat);
    upperLeg.position.y = -0.19;
    upperLeg.castShadow = true;
    const lowerLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.036, 0.38, 8), horseCoatMat);
    lowerLeg.position.y = -0.54;
    const hoof = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.052, 0.09, 8), horseManeMat);
    hoof.position.y = -0.74;
    legPivot.add(upperLeg, lowerLeg, hoof);
    horseBody.add(legPivot);
    return legPivot;
  });

  const horse: HorseRigHandle = {
    group: horseGroup,
    body: horseBody,
    neckHead: horseNeckHead,
    tail: horseTail,
    legs: horseLegs,
    coatMat: horseCoatMat,
    maneMat: horseManeMat,
    saddleMat: horseSaddleMat,
  };

  return {
    root,
    bodyPivot,
    horse,
    torso,
    head,
    jawMesh: jaw,
    noseGroup,
    browMeshes: [browMeshes[0], browMeshes[1]],
    eyeSocketMeshes: [eyeSocketMeshes[0], eyeSocketMeshes[1]],
    eyelashMeshes,
    capePivot,
    leftWing,
    rightWing,
    wingGroup,
    wingMat,
    vipAuraGroup,
    vipAuraMat,
    leftLeg,
    rightLeg,
    leftArm,
    rightArm,
    maleTorsoGroup,
    femaleTorsoGroup,
    femaleSkirtGroup,
    helmGroup,
    hairGroups,
    facialDetailGroups,
    classGearGroups,
    ninjaMaskGroup,
    suraArmGroup,
    pauldrons,
    bicepMeshes,
    primaryArmorMat,
    trimArmorMat,
    capeMat,
    hairMat,
    skinMat,
    lipMat,
    irisMat,
    browMat,
    coreGemMat,
    auraBladeMat,
    weaponAccentMat,
    auraMeshes,
    weaponMeshes: {
      sword: swordGroup,
      spear: halberdGroup,
      axe: axeGroup,
      katana: katanaGroup,
      greatsword: greatswordGroup,
      dragon: dragonGroup,
      hammer: hammerGroup,
      archangel: archangelGroup,
      scythe: scytheGroup,
      trident: tridentGroup,
      staff: staffGroup,
      bow: bowGroup,
      dagger: daggerGroup,
      shuriken: shurikenGroup,
      claw: clawGroup,
      pickaxe: pickaxeGroup,
    },
    headlampLight,
    headlampTarget,
  };
}

const FACE_STYLE_CONFIG: Record<
  FaceStyleId,
  { jawScale: [number, number, number]; noseScale: [number, number, number]; browTilt: number; browY: number; eyeScaleY: number }
> = {
  noble: { jawScale: [0.86, 0.96, 0.92], noseScale: [0.95, 0.98, 0.92], browTilt: 0.1, browY: 0.21, eyeScaleY: 0.62 },
  fierce: { jawScale: [0.95, 0.98, 0.96], noseScale: [1.02, 1.0, 0.95], browTilt: 0.28, browY: 0.205, eyeScaleY: 0.54 },
  veteran: { jawScale: [1.0, 1.0, 0.98], noseScale: [1.08, 1.02, 0.98], browTilt: 0.06, browY: 0.204, eyeScaleY: 0.52 },
  nomad: { jawScale: [0.93, 0.98, 0.95], noseScale: [1.0, 1.0, 0.94], browTilt: 0.2, browY: 0.207, eyeScaleY: 0.56 },
  imperial: { jawScale: [0.97, 0.99, 0.96], noseScale: [1.04, 1.02, 0.96], browTilt: 0.16, browY: 0.208, eyeScaleY: 0.58 },
  rogue_m: { jawScale: [0.88, 0.99, 0.94], noseScale: [0.94, 0.99, 0.92], browTilt: 0.24, browY: 0.208, eyeScaleY: 0.57 },
  royal: { jawScale: [0.84, 0.97, 0.92], noseScale: [0.88, 0.96, 0.88], browTilt: -0.04, browY: 0.212, eyeScaleY: 0.65 },
  mystic: { jawScale: [0.8, 1.01, 0.91], noseScale: [0.85, 1.0, 0.88], browTilt: -0.14, browY: 0.214, eyeScaleY: 0.72 },
  agile: { jawScale: [0.78, 0.99, 0.94], noseScale: [0.86, 0.98, 0.88], browTilt: -0.16, browY: 0.213, eyeScaleY: 0.68 },
  youth: { jawScale: [0.81, 0.94, 0.9], noseScale: [0.84, 0.94, 0.85], browTilt: -0.1, browY: 0.213, eyeScaleY: 0.72 },
  empress: { jawScale: [0.83, 0.98, 0.92], noseScale: [0.86, 0.97, 0.87], browTilt: -0.08, browY: 0.214, eyeScaleY: 0.69 },
  valkyrie: { jawScale: [0.86, 0.97, 0.93], noseScale: [0.9, 0.98, 0.9], browTilt: 0.14, browY: 0.211, eyeScaleY: 0.64 },
  scholar: { jawScale: [0.84, 1.0, 0.92], noseScale: [0.9, 1.02, 0.9], browTilt: 0.02, browY: 0.212, eyeScaleY: 0.61 },
};

export function applySurvivorArmorAppearance(
  rig: SurvivorRig,
  armorId: ArmorId,
  heroClass: HeroClassId = 'guerrero',
  gender: Gender = 'male',
  level = 1,
  isAdmin = false,
  appearance: CharacterAppearance = DEFAULT_APPEARANCE,
  vipTier: VipTierId = 'none',
  auraUnlocked = false,
  hideMaskForPreview = false,
) {
  const safeArmorId = normalizeArmorId(armorId);
  const safeClass = normalizeHeroClass(heroClass);
  const armor = ARMOR_CATALOG[safeArmorId] ?? ARMOR_CATALOG.armor_nomad;
  const cls = HERO_CLASSES[safeClass] ?? HERO_CLASSES.guerrero;

  if (safeArmorId === 'armor_nomad') {
    rig.primaryArmorMat.color.setHex(cls.primaryTint);
    rig.trimArmorMat.color.setHex(cls.trimTint);
    rig.capeMat.color.setHex(cls.capeTint);
  } else {
    rig.primaryArmorMat.color.setHex(armor.primaryColor);
    rig.trimArmorMat.color.setHex(armor.trimColor);
    rig.capeMat.color.setHex(armor.capeColor);
  }

  // Skin, Lips, Hair, Iris & Brow Colors
  const resolvedSkin = appearance.skinTone || DEFAULT_APPEARANCE.skinTone;
  const skinPreset = SKIN_TONES.find((s) => s.hex.toLowerCase() === resolvedSkin.toLowerCase());
  rig.skinMat.color.set(resolvedSkin);
  rig.lipMat.color.set(skinPreset ? skinPreset.lipHex : '#a15d4e');

  const resolvedHairColor = appearance.hairColor || DEFAULT_APPEARANCE.hairColor;
  rig.hairMat.color.set(resolvedHairColor);
  rig.browMat.color.set(resolvedHairColor);

  const resolvedEyeColor = appearance.eyeColor || DEFAULT_APPEARANCE.eyeColor;
  rig.irisMat.color.set(resolvedEyeColor);
  rig.irisMat.emissive.set(resolvedEyeColor);

  rig.coreGemMat.color.setHex(cls.wingTint);
  rig.coreGemMat.emissive.setHex(cls.wingTint);
  rig.wingMat.color.setHex(
    isAdmin || vipTier === 'leyenda' || armorId === 'armor_imperial_400' || armorId === 'armor_soberano_400'
      ? 0xfbbf24
      : vipTier === 'comandante'
        ? 0xbae6fd
        : armorId === 'armor_sombra_300'
          ? 0xf43f5e
          : cls.wingTint,
  );
  const showVipAura = Boolean(
    auraUnlocked || isAdmin || vipTier === 'veterano' || vipTier === 'comandante' || vipTier === 'leyenda',
  );
  rig.vipAuraGroup.visible = showVipAura;
  rig.vipAuraMat.color.setHex(
    vipTier === 'leyenda' || isAdmin ? 0xfbbf24 : vipTier === 'comandante' ? 0xbae6fd : cls.wingTint,
  );

  // Male vs Female anatomy + Shorter grounded stature
  const isFemale = gender === 'female';
  rig.maleTorsoGroup.visible = !isFemale;
  rig.femaleTorsoGroup.visible = isFemale;
  rig.femaleSkirtGroup.visible = isFemale;
  rig.bicepMeshes.forEach((b) => b.scale.set(isFemale ? 0.8 : 1, 1, isFemale ? 0.8 : 1));
  rig.bodyPivot.scale.set(isFemale ? 0.84 : 0.89, isFemale ? 0.78 : 0.82, isFemale ? 0.86 : 0.9);

  // Face structure ("Facciones")
  const faceCfg = FACE_STYLE_CONFIG[appearance.faceStyle] ?? FACE_STYLE_CONFIG.noble;
  const femJawMult = isFemale ? 0.92 : 1;
  rig.jawMesh.scale.set(
    faceCfg.jawScale[0] * femJawMult,
    faceCfg.jawScale[1],
    faceCfg.jawScale[2],
  );
  rig.noseGroup.scale.set(...faceCfg.noseScale);
  rig.browMeshes[0].rotation.z = Math.PI / 2 - faceCfg.browTilt;
  rig.browMeshes[1].rotation.z = Math.PI / 2 + faceCfg.browTilt;
  rig.browMeshes[0].position.y = faceCfg.browY;
  rig.browMeshes[1].position.y = faceCfg.browY;
  rig.eyeSocketMeshes[0].scale.y = faceCfg.eyeScaleY;
  rig.eyeSocketMeshes[1].scale.y = faceCfg.eyeScaleY;
  rig.eyelashMeshes.forEach((m) => {
    m.visible = isFemale;
  });

  // Class-distinct 3D silhouettes (safely normalized for legacy class/armor IDs)
  const safeArmor = ARMOR_CATALOG[safeArmorId] ?? ARMOR_CATALOG.armor_nomad;
  (Object.keys(rig.classGearGroups) as HeroClassId[]).forEach((cid) => {
    rig.classGearGroups[cid].visible = cid === safeClass;
  });

  // Helmet vs Selected 3D Hairstyle
  const showHelm = safeArmor.reqLevel >= 40;
  rig.helmGroup.visible = showHelm;
  const activeHair: HairStyleId = appearance.hairStyle in rig.hairGroups ? appearance.hairStyle : 'warrior_mane';
  (Object.keys(rig.hairGroups) as HairStyleId[]).forEach((hs) => {
    rig.hairGroups[hs].visible = !showHelm && hs === activeHair;
  });

  // Facial Details (Scar / War Paint / Beards)
  const activeDetail = appearance.facialDetail || 'none';
  (Object.keys(rig.facialDetailGroups) as Exclude<FacialDetailId, 'none'>[]).forEach((fd) => {
    rig.facialDetailGroups[fd].visible = !showHelm && fd === activeDetail;
  });

  rig.ninjaMaskGroup.visible = !hideMaskForPreview && !showHelm && safeClass === 'ninja';
  rig.suraArmGroup.visible = safeClass === 'mago';

  // NO WINGS at Level 1! Only Admin, Lv >= 150, winged armors (Nv.150+), or Comandante/Leyenda packs
  const hasWings = Boolean(
    isAdmin || level >= 150 || safeArmor.hasWings || vipTier === 'comandante' || vipTier === 'leyenda',
  );
  rig.wingGroup.visible = hasWings;
  const wingScale =
    isAdmin || vipTier === 'leyenda' || safeArmorId === 'armor_imperial_400' || safeArmorId === 'armor_soberano_400'
      ? 1.4
      : safeArmor.hasWings || vipTier === 'comandante'
        ? 1.18
        : 1.0;
  rig.wingGroup.scale.setScalar(wingScale);

  const pScale =
    safeArmor.reqLevel >= 150
      ? 1.3
      : safeArmor.reqLevel >= 40
        ? 1.15
        : safeArmor.reqLevel >= 20
          ? 1.02
          : isFemale
            ? 0.72
            : 0.82;
  rig.pauldrons.forEach((p) => p.scale.setScalar(pScale));
}

export function updateSurvivorEquippedWeapon(rig: SurvivorRig, weaponId: ItemId) {
  const safeWeapon = normalizeItemId(weaponId);
  const def = ITEM_CATALOG[safeWeapon] ?? ITEM_CATALOG.wasteland_sword;
  const visual: WeaponVisualKind = def.weaponVisual ?? 'sword';
  (Object.keys(rig.weaponMeshes) as WeaponVisualKind[]).forEach((k) => {
    rig.weaponMeshes[k].visible = k === visual;
  });
  const hex = new THREE.Color(def.accentColor || '#f59e0b');
  rig.weaponAccentMat.color.copy(hex);
  rig.weaponAccentMat.emissive.copy(hex);
}

export function applySurvivorHorseState(rig: SurvivorRig, horseId: HorseId, isMounted: boolean) {
  const active = isMounted && horseId !== 'none';
  rig.horse.group.visible = active;
  if (isMounted && horseId !== 'none') {
    const def = HORSE_CATALOG[horseId];
    rig.horse.coatMat.color.setHex(def.coatColor);
    rig.horse.maneMat.color.setHex(def.maneColor);
    rig.horse.saddleMat.color.setHex(def.saddleColor);
    rig.bodyPivot.position.y = 0.45;
  } else {
    rig.bodyPivot.position.y = 0;
  }
}

export function animateSurvivorHorse(rig: SurvivorRig, time: number, speedFactor: number, isMounted: boolean) {
  if (!isMounted || !rig.horse.group.visible) return;
  const gallop = speedFactor > 0.08 ? Math.sin(time * 13) * 0.56 * Math.min(1.2, speedFactor) : 0;
  rig.horse.legs[0].rotation.x = gallop;
  rig.horse.legs[1].rotation.x = -gallop * 0.9;
  rig.horse.legs[2].rotation.x = -gallop;
  rig.horse.legs[3].rotation.x = gallop * 0.9;
  const bob = speedFactor > 0.08 ? Math.abs(Math.sin(time * 13)) * 0.045 : Math.sin(time * 2.1) * 0.01;
  rig.horse.body.position.y = 0.92 + bob;
  rig.bodyPivot.position.y = 0.45 + bob;
  rig.horse.neckHead.rotation.x = speedFactor > 0.08 ? Math.sin(time * 13 + 0.5) * 0.08 : Math.sin(time * 1.8) * 0.03;
  rig.horse.tail.rotation.x = speedFactor > 0.08 ? 0.35 + Math.sin(time * 15) * 0.18 : Math.sin(time * 2.2) * 0.06;
  // Rider seated pose on saddle
  rig.leftLeg.rotation.set(-0.55, 0, -0.34);
  rig.rightLeg.rotation.set(-0.55, 0, 0.34);
}

export function buildRemotePlayerTagSprite(
  name: string,
  level: number,
  clanName: string,
  isAdmin: boolean,
  kingdom: KingdomId = 'tierra',
  selfKingdom: KingdomId = 'tierra',
  chatTitle = '',
): THREE.Sprite {
  const kDef = KINGDOMS[kingdom] || KINGDOMS.tierra;
  const isEnemyRealm = kingdom !== selfKingdom;
  const canvas = document.createElement('canvas');
  canvas.width = 400;
  canvas.height = 96;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = isAdmin
      ? 'rgba(120, 20, 20, 0.90)'
      : isEnemyRealm
        ? 'rgba(48, 12, 16, 0.88)'
        : 'rgba(12, 24, 20, 0.86)';
    ctx.strokeStyle = isAdmin || chatTitle ? '#fbbf24' : kDef.colorHex;
    ctx.lineWidth = 3.5;
    ctx.fillRect(10, 14, 380, 68);
    ctx.strokeRect(10, 14, 380, 68);

    ctx.font = 'bold 20px monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = isAdmin || chatTitle ? '#fde047' : '#f8fafc';
    const prefix = chatTitle ? `${chatTitle} ` : '';
    const tag = isAdmin
      ? `[ADMIN · ${kDef.shortName.toUpperCase()} Nv.${level}] ${name}`
      : `${prefix}[${kDef.shortName.toUpperCase()} · Nv.${level}] ${name}`;
    ctx.fillText(tag.slice(0, 32), 200, 44);

    ctx.font = 'bold 14px monospace';
    ctx.fillStyle = isEnemyRealm ? '#fca5a5' : '#86efac';
    const sub = clanName
      ? `<${clanName}> · ${isEnemyRealm ? 'Reino Rival (Atacable)' : 'Aliado de tu Reino'}`
      : isEnemyRealm
        ? 'Reino Rival (Atacable) · Click'
        : 'Aliado de tu Tierra · Click';
    ctx.fillText(sub.slice(0, 38), 200, 68);
  }
  const tex = new THREE.CanvasTexture(canvas);
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(2.5, 0.62, 1);
  return sprite;
}

export function buildSpeechBubbleSprite(text: string): THREE.Sprite {
  const clean = text.trim().slice(0, 90);
  const canvas = document.createElement('canvas');
  canvas.width = 460;
  canvas.height = 136;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Bubble body + pointer triangle
    ctx.fillStyle = 'rgba(18, 14, 16, 0.94)';
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 4;

    const x = 18;
    const y = 10;
    const w = 424;
    const h = 94;
    const r = 18;
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(248, y + h);
    ctx.lineTo(230, y + h + 22);
    ctx.lineTo(212, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.font = 'bold 22px sans-serif';
    ctx.fillStyle = '#fef3c7';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // Simple 2-line word wrap
    const words = clean.split(/\s+/);
    let line1 = '';
    let line2 = '';
    for (const word of words) {
      if (!line2 && (line1 + ' ' + word).trim().length <= 28) {
        line1 = (line1 + ' ' + word).trim();
      } else {
        line2 = (line2 + ' ' + word).trim();
      }
    }
    if (!line2) {
      ctx.fillText(line1.slice(0, 32), 230, 57);
    } else {
      ctx.fillText(line1.slice(0, 30), 230, 42);
      ctx.fillText(line2.slice(0, 30), 230, 74);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(2.9, 0.86, 1);
  return sprite;
}

export function buildGroundDropMesh(kind: 'armor' | 'item' | 'coins', accentHex: number): THREE.Group {
  const g = new THREE.Group();
  const baseMat = new THREE.MeshStandardMaterial({
    color: accentHex,
    emissive: accentHex,
    emissiveIntensity: 0.75,
    roughness: 0.28,
    metalness: 0.65,
  });

  if (kind === 'armor') {
    const chest = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.34, 0.28), baseMat);
    chest.position.y = 0.22;
    const collar = new THREE.Mesh(
      new THREE.TorusGeometry(0.14, 0.04, 6, 12),
      new THREE.MeshStandardMaterial({ color: 0xfef08a, roughness: 0.3 }),
    );
    collar.rotation.x = Math.PI / 2;
    collar.position.y = 0.4;
    g.add(chest, collar);
  } else if (kind === 'coins') {
    const bag = new THREE.Mesh(new THREE.DodecahedronGeometry(0.22, 0), baseMat);
    bag.position.y = 0.2;
    g.add(bag);
  } else {
    const parcel = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), baseMat);
    parcel.position.y = 0.28;
    g.add(parcel);
  }

  const ring = new THREE.Mesh(
    new THREE.RingGeometry(0.32, 0.48, 18),
    new THREE.MeshBasicMaterial({
      color: accentHex,
      transparent: true,
      opacity: 0.75,
      side: THREE.DoubleSide,
    }),
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.05;
  const beam = new THREE.Mesh(
    new THREE.CylinderGeometry(0.05, 0.14, 1.5, 10, 1, true),
    new THREE.MeshBasicMaterial({
      color: accentHex,
      transparent: true,
      opacity: 0.28,
      side: THREE.DoubleSide,
      depthWrite: false,
    }),
  );
  beam.position.y = 0.78;
  g.add(ring, beam);
  return g;
}

export function buildEnemyRig(
  shape: 'beast' | 'warrior' | 'boss',
  accentColorHex: number,
  scale = 1,
): EnemyRigHandle {
  const root = new THREE.Group();
  root.scale.setScalar(scale);

  if (shape === 'beast') {
    const body = new THREE.Group();
    body.position.y = 0.64;
    root.add(body);

    const furMat = new THREE.MeshStandardMaterial({ color: accentColorHex, roughness: 0.78 });
    const maneMat = new THREE.MeshStandardMaterial({ color: 0x1c1917, roughness: 0.85 });
    const eyeMat = new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      emissive: 0xd97706,
      emissiveIntensity: 1.8,
    });

    const chest = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.21, 0.58, 9), furMat);
    chest.rotation.x = Math.PI / 2;
    chest.position.set(0, 0.06, 0.16);
    const abdomen = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.15, 0.52, 9), furMat);
    abdomen.rotation.x = Math.PI / 2;
    abdomen.position.set(0, 0.02, -0.34);
    const mane = new THREE.Mesh(new THREE.DodecahedronGeometry(0.31, 0), maneMat);
    mane.position.set(0, 0.14, 0.36);
    body.add(chest, abdomen, mane);

    for (let s = 0; s < 4; s++) {
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.16, 4), maneMat);
      spike.position.set(0, 0.28 - s * 0.02, 0.24 - s * 0.2);
      spike.rotation.x = -0.35;
      body.add(spike);
    }

    const head = new THREE.Group();
    head.position.set(0, 0.2, 0.56);
    body.add(head);
    const cranium = new THREE.Mesh(new THREE.DodecahedronGeometry(0.19, 0), furMat);
    cranium.position.set(0, 0.05, 0.08);
    const snout = new THREE.Mesh(new THREE.ConeGeometry(0.115, 0.3, 6), furMat);
    snout.rotation.x = Math.PI / 2;
    snout.position.set(0, 0.01, 0.28);
    head.add(cranium, snout);
    for (const side of [-1, 1]) {
      const ear = new THREE.Mesh(new THREE.ConeGeometry(0.052, 0.18, 4), maneMat);
      ear.position.set(side * 0.105, 0.22, 0.04);
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.032, 7, 7), eyeMat);
      eye.position.set(side * 0.082, 0.09, 0.21);
      head.add(ear, eye);
    }

    const tail = new THREE.Group();
    tail.position.set(0, 0.08, -0.6);
    const tailMesh = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.52, 6), maneMat);
    tailMesh.rotation.x = -1.1;
    tailMesh.position.set(0, 0.08, -0.18);
    tail.add(tailMesh);
    body.add(tail);

    const legOffsets: [number, number, number][] = [
      [-0.18, -0.06, 0.32],
      [0.18, -0.06, 0.32],
      [-0.16, -0.08, -0.4],
      [0.16, -0.08, -0.4],
    ];
    const legs = legOffsets.map(([lx, ly, lz]) => {
      const p = new THREE.Group();
      p.position.set(lx, ly, lz);
      const u = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.048, 0.38, 7), furMat);
      u.position.y = -0.17;
      const paw = new THREE.Mesh(new THREE.BoxGeometry(0.082, 0.24, 0.12), maneMat);
      paw.position.set(0, -0.43, 0.03);
      p.add(u, paw);
      body.add(p);
      return p;
    });

    return { root, body, head, tail, legs, arms: [], eyeMat, isHumanoid: false };
  }

  const body = new THREE.Group();
  body.position.y = 0.94;
  root.add(body);

  const isBoss = shape === 'boss';
  const armorMat = new THREE.MeshPhysicalMaterial({
    color: accentColorHex,
    roughness: 0.34,
    metalness: 0.76,
    clearcoat: 0.4,
  });
  const darkSteelMat = new THREE.MeshPhysicalMaterial({
    color: 0x292524,
    roughness: 0.42,
    metalness: 0.68,
    clearcoat: 0.25,
  });
  const capeMat = new THREE.MeshPhysicalMaterial({
    color: isBoss ? 0x450a0a : 0x1c1917,
    roughness: 0.85,
    sheen: 0.4,
    side: THREE.DoubleSide,
  });
  const eyeMat = new THREE.MeshStandardMaterial({
    color: isBoss ? 0xfbbf24 : 0xf97316,
    emissive: isBoss ? 0xef4444 : 0xea580c,
    emissiveIntensity: 2.2,
  });

  const enemyCoreGeo = makeAnatomicalLathe(
    [
      [0.01, -0.09],
      [0.19, -0.04],
      [0.18, 0.14],
      [0.24, 0.3],
      [0.31, 0.48],
      [0.25, 0.59],
      [0.12, 0.65],
      [0.01, 0.66],
    ],
    16,
  );
  const torsoMesh = new THREE.Mesh(enemyCoreGeo, darkSteelMat);
  torsoMesh.scale.set(1, 1, 0.76);
  torsoMesh.castShadow = true;
  body.add(torsoMesh);

  const cuirassGeo = makeAnatomicalLathe(
    [
      [0.01, 0.22],
      [0.21, 0.25],
      [0.29, 0.42],
      [0.32, 0.52],
      [0.23, 0.6],
      [0.01, 0.61],
    ],
    16,
  );
  const chest = new THREE.Mesh(cuirassGeo, armorMat);
  chest.scale.set(1.02, 1, 0.78);
  chest.castShadow = true;
  body.add(chest);

  const chestCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.068, 1), eyeMat);
  chestCore.position.set(0, 0.46, 0.24);
  chestCore.scale.set(1, 1.3, 0.5);
  body.add(chestCore);

  const belt = new THREE.Mesh(
    makeAnatomicalLathe(
      [
        [0.2, 0.0],
        [0.22, 0.045],
        [0.205, 0.09],
      ],
      14,
    ),
    armorMat,
  );
  belt.scale.z = 0.82;
  belt.position.y = 0.02;
  const frontTasset = new THREE.Mesh(makeShieldPlateGeo(0.2, 0.34, 0.028, 0.01), armorMat);
  frontTasset.position.set(0, -0.14, 0.175);
  frontTasset.rotation.x = -0.08;
  body.add(belt, frontTasset);

  const cloak = new THREE.Mesh(new THREE.PlaneGeometry(0.64, 0.98, 6, 8), capeMat);
  cloak.position.set(0, 0.15, -0.21);
  cloak.rotation.x = 0.14;
  body.add(cloak);

  if (isBoss) {
    for (const side of [-1, 1]) {
      const wingBlade = new THREE.Mesh(makeShieldPlateGeo(0.75, 0.42, 0.02, 0.008), capeMat);
      wingBlade.position.set(side * 0.56, 0.65, -0.24);
      wingBlade.rotation.z = side * 0.38;
      wingBlade.rotation.y = -side * 0.35;
      body.add(wingBlade);
    }
  }

  const head = new THREE.Group();
  head.position.set(0, 0.66, 0);
  body.add(head);

  const gorget = new THREE.Mesh(
    makeAnatomicalLathe(
      [
        [0.19, -0.02],
        [0.145, 0.05],
        [0.13, 0.1],
      ],
      14,
    ),
    darkSteelMat,
  );
  const helmDome = new THREE.Mesh(new THREE.SphereGeometry(0.142, 16, 14), darkSteelMat);
  helmDome.scale.set(0.92, 1.12, 1.0);
  helmDome.position.y = 0.2;
  const helmCrest = new THREE.Mesh(makeShieldPlateGeo(0.06, 0.24, 0.18, 0.01), armorMat);
  helmCrest.rotation.x = Math.PI / 2;
  helmCrest.position.set(0, 0.31, -0.02);
  const visorSlit = new THREE.Mesh(new THREE.CapsuleGeometry(0.016, 0.13, 4, 8), eyeMat);
  visorSlit.rotation.z = Math.PI / 2;
  visorSlit.position.set(0, 0.19, 0.132);
  const faceGuard = new THREE.Mesh(makeShieldPlateGeo(0.15, 0.12, 0.05, 0.01), armorMat);
  faceGuard.position.set(0, 0.11, 0.12);
  head.add(gorget, helmDome, helmCrest, visorSlit, faceGuard);

  for (const side of [-1, 1]) {
    const hornCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.11, 0.23, -0.01),
      new THREE.Vector3(side * 0.21, 0.31, -0.03),
      new THREE.Vector3(side * 0.26, 0.44, -0.05),
    ]);
    const horn = new THREE.Mesh(new THREE.TubeGeometry(hornCurve, 8, 0.03, 7, false), armorMat);
    head.add(horn);
  }

  const eThighGeo = makeAnatomicalLathe(
    [
      [0.01, -0.21],
      [0.088, -0.19],
      [0.115, 0.05],
      [0.11, 0.19],
      [0.01, 0.21],
    ],
    12,
  );
  const eGreaveGeo = makeAnatomicalLathe(
    [
      [0.01, -0.21],
      [0.072, -0.19],
      [0.098, 0.06],
      [0.09, 0.19],
      [0.01, 0.21],
    ],
    12,
  );
  const legs = [-1, 1].map((side) => {
    const leg = new THREE.Group();
    leg.position.set(side * 0.145, 0, 0);
    const thigh = new THREE.Mesh(eThighGeo, darkSteelMat);
    thigh.position.y = -0.21;
    const knee = new THREE.Mesh(makeShieldPlateGeo(0.11, 0.12, 0.03, 0.01), armorMat);
    knee.position.set(0, -0.42, 0.068);
    const greave = new THREE.Mesh(eGreaveGeo, armorMat);
    greave.position.y = -0.63;
    const boot = new THREE.Mesh(new THREE.CapsuleGeometry(0.065, 0.14, 5, 10), darkSteelMat);
    boot.rotation.x = Math.PI / 2;
    boot.scale.set(1.05, 0.78, 1);
    boot.position.set(0, -0.86, 0.055);
    leg.add(thigh, knee, greave, boot);
    body.add(leg);
    return leg;
  });

  const eArmUpperGeo = makeAnatomicalLathe(
    [
      [0.01, -0.14],
      [0.066, -0.12],
      [0.086, 0.02],
      [0.08, 0.13],
      [0.01, 0.14],
    ],
    12,
  );
  const arms = [-1, 1].map((side) => {
    const arm = new THREE.Group();
    arm.position.set(side * 0.32, 0.56, 0);

    const p1 = new THREE.Mesh(
      new THREE.SphereGeometry(0.14, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.55),
      armorMat,
    );
    p1.rotation.z = -side * 0.5;
    const pSpike = new THREE.Mesh(new THREE.ConeGeometry(0.042, 0.18, 6), armorMat);
    pSpike.position.set(side * 0.08, 0.13, 0);
    pSpike.rotation.z = -side * 0.45;
    const upper = new THREE.Mesh(eArmUpperGeo, darkSteelMat);
    upper.position.y = -0.15;
    const gauntlet = new THREE.Mesh(eArmUpperGeo, armorMat);
    gauntlet.scale.set(0.92, 0.98, 0.92);
    gauntlet.position.set(0, -0.38, 0.04);
    gauntlet.rotation.x = -0.25;
    arm.add(p1, pSpike, upper, gauntlet);

    if (side === 1) {
      const guard = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.055, 0.06), armorMat);
      guard.position.set(0, -0.5, 0.18);
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.15, 1.15), darkSteelMat);
      blade.position.set(0, -0.5, 0.78);
      const runeEdge = new THREE.Mesh(new THREE.BoxGeometry(0.015, 0.17, 1.05), eyeMat);
      runeEdge.position.set(0, -0.5, 0.76);
      arm.add(guard, blade, runeEdge);
    }
    body.add(arm);
    return arm;
  });

  return { root, body, head, tail: null, legs, arms, eyeMat, isHumanoid: true };
}

export function buildResourceNodeMesh(kind: ResourceKind, textures: ProceduralTextureSet): THREE.Group {
  const group = new THREE.Group();
  const metalMat = new THREE.MeshStandardMaterial({
    map: textures.rustedMetal,
    roughness: 0.72,
    metalness: 0.55,
  });
  const woodMat = new THREE.MeshStandardMaterial({
    map: textures.charredWood,
    roughness: 0.92,
    metalness: 0.04,
  });
  const concreteMat = new THREE.MeshStandardMaterial({
    map: textures.weatheredConcrete,
    roughness: 0.9,
    metalness: 0.05,
  });

  if (kind === 'iron_vein') {
    const rockMat = new THREE.MeshStandardMaterial({ color: 0x3b3d42, roughness: 0.88, metalness: 0.2 });
    const oreMat = new THREE.MeshStandardMaterial({
      color: 0x94a3b8,
      emissive: 0x334155,
      emissiveIntensity: 0.35,
      roughness: 0.32,
      metalness: 0.82,
    });
    const base = new THREE.Mesh(new THREE.DodecahedronGeometry(0.75, 0), rockMat);
    base.position.y = 0.42;
    base.scale.set(1.25, 0.85, 1.05);
    group.add(base);
    for (let i = 0; i < 4; i++) {
      const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), oreMat);
      crystal.position.set(Math.cos(i * 1.6) * 0.38, 0.68 + (i % 2) * 0.14, Math.sin(i * 1.6) * 0.36);
      crystal.rotation.set(0.3 * i, i * 0.7, 0.2);
      group.add(crystal);
    }
  } else if (kind === 'metal_vein') {
    const obsMat = new THREE.MeshStandardMaterial({ color: 0x262936, roughness: 0.72, metalness: 0.45 });
    const crystalMat = new THREE.MeshStandardMaterial({
      color: 0x67e8f9,
      emissive: 0x0284c7,
      emissiveIntensity: 0.8,
      roughness: 0.2,
      metalness: 0.9,
    });
    const base = new THREE.Mesh(new THREE.DodecahedronGeometry(0.8, 0), obsMat);
    base.position.y = 0.46;
    base.scale.set(1.2, 0.92, 1.1);
    group.add(base);
    for (let i = 0; i < 5; i++) {
      const shard = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.56, 5), crystalMat);
      shard.position.set(Math.cos(i * 1.25) * 0.34, 0.76, Math.sin(i * 1.25) * 0.34);
      shard.rotation.set(0.25, i, (i % 2 ? 1 : -1) * 0.25);
      group.add(shard);
    }
  } else if (kind === 'scrap_pile') {
    const base = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.42, 0.85), metalMat);
    base.position.y = 0.21;
    base.rotation.y = 0.3;
    const beam = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.16, 1.45), metalMat);
    beam.position.set(0.15, 0.46, 0);
    beam.rotation.set(0.25, -0.5, 0.18);
    const gear = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.07, 6, 12), metalMat);
    gear.position.set(-0.28, 0.45, 0.22);
    gear.rotation.set(0.4, 0.8, 0);
    group.add(base, beam, gear);
  } else if (kind === 'dead_tree') {
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.28, 2.7, 7), woodMat);
    trunk.position.y = 1.35;
    trunk.rotation.z = 0.08;
    const branch1 = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.1, 1.4, 6), woodMat);
    branch1.position.set(-0.42, 2.0, 0.12);
    branch1.rotation.z = 0.85;
    const branch2 = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.09, 1.2, 6), woodMat);
    branch2.position.set(0.38, 2.25, -0.15);
    branch2.rotation.z = -0.75;
    const log = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 1.1, 7), woodMat);
    log.position.set(0.35, 0.12, 0.45);
    log.rotation.set(Math.PI / 2, 0.4, 0);
    group.add(trunk, branch1, branch2, log);
  } else if (kind === 'supply_crate') {
    const crateMat = new THREE.MeshStandardMaterial({ color: 0x4b5842, roughness: 0.78, metalness: 0.18 });
    const trimMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.45, metalness: 0.4 });
    const box = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.65, 0.75), crateMat);
    box.position.y = 0.325;
    const lid = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.12, 0.8), metalMat);
    lid.position.y = 0.68;
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.97, 0.11, 0.16), trimMat);
    stripe.position.y = 0.42;
    group.add(box, lid, stripe);
  } else if (kind === 'water_barrel') {
    const barrelMat = new THREE.MeshStandardMaterial({ color: 0x2b5b7a, roughness: 0.62, metalness: 0.45 });
    const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 1.1, 12), barrelMat);
    drum.position.y = 0.55;
    const ring1 = new THREE.Mesh(new THREE.TorusGeometry(0.43, 0.025, 6, 14), metalMat);
    ring1.rotation.x = Math.PI / 2;
    ring1.position.y = 0.32;
    const ring2 = ring1.clone();
    ring2.position.y = 0.82;
    const funnel = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.12, 0.25, 10, 1, true), metalMat);
    funnel.position.y = 1.22;
    group.add(drum, ring1, ring2, funnel);
  } else if (kind === 'berry_bush') {
    const bushMat = new THREE.MeshStandardMaterial({ color: 0x4d4a35, roughness: 0.92 });
    const berryMat = new THREE.MeshStandardMaterial({
      color: 0xe11d48,
      emissive: 0x881337,
      emissiveIntensity: 0.45,
      roughness: 0.35,
    });
    for (let i = 0; i < 4; i++) {
      const clump = new THREE.Mesh(new THREE.DodecahedronGeometry(0.38 - i * 0.04, 0), bushMat);
      clump.position.set(Math.cos(i * 1.6) * 0.24, 0.32 + (i % 2) * 0.14, Math.sin(i * 1.6) * 0.24);
      group.add(clump);
    }
    for (let b = 0; b < 7; b++) {
      const berry = new THREE.Mesh(new THREE.SphereGeometry(0.065, 7, 7), berryMat);
      berry.position.set(Math.cos(b * 1.1) * 0.34, 0.3 + (b % 3) * 0.14, Math.sin(b * 1.1) * 0.34);
      group.add(berry);
    }
  } else {
    const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.85, 0.8), concreteMat);
    chassis.position.y = 0.425;
    const dish = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.14, 0.28, 12), metalMat);
    dish.position.set(0, 1.05, 0);
    dish.rotation.x = 0.65;
    const core = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.22, 0),
      new THREE.MeshStandardMaterial({
        color: 0x22d3ee,
        emissive: 0x06b6d4,
        emissiveIntensity: 1.1,
      }),
    );
    core.position.set(0, 0.98, 0.28);
    group.add(chassis, dish, core);
  }

  group.traverse((obj) => {
    if (obj instanceof THREE.Mesh) {
      obj.castShadow = true;
      obj.receiveShadow = true;
    }
  });
  return group;
}

export function buildCampStructureMesh(
  type: CampStructureType,
  textures: ProceduralTextureSet,
): { group: THREE.Group; fireLight?: THREE.PointLight; flameGroup?: THREE.Group } {
  const group = new THREE.Group();
  const metalMat = new THREE.MeshStandardMaterial({
    map: textures.rustedMetal,
    roughness: 0.72,
    metalness: 0.55,
  });
  const woodMat = new THREE.MeshStandardMaterial({
    map: textures.charredWood,
    roughness: 0.9,
  });
  const stoneMat = new THREE.MeshStandardMaterial({ color: 0x6b635b, roughness: 0.95 });

  if (type === 'campfire') {
    for (let i = 0; i < 8; i++) {
      const ang = (i / 8) * Math.PI * 2;
      const stone = new THREE.Mesh(new THREE.DodecahedronGeometry(0.15, 0), stoneMat);
      stone.position.set(Math.cos(ang) * 0.48, 0.09, Math.sin(ang) * 0.48);
      stone.scale.set(1.1, 0.65, 1.0);
      group.add(stone);
    }
    for (let j = 0; j < 4; j++) {
      const log = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.075, 0.78, 6), woodMat);
      log.position.y = 0.14;
      log.rotation.z = Math.PI / 2 - 0.3;
      log.rotation.y = (j / 4) * Math.PI;
      group.add(log);
    }
    const flameGroup = new THREE.Group();
    flameGroup.position.y = 0.2;
    const outerFlame = new THREE.Mesh(
      new THREE.ConeGeometry(0.24, 0.64, 7),
      new THREE.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.85 }),
    );
    outerFlame.position.y = 0.28;
    const innerFlame = new THREE.Mesh(
      new THREE.ConeGeometry(0.14, 0.42, 7),
      new THREE.MeshBasicMaterial({ color: 0xfef08a }),
    );
    innerFlame.position.y = 0.22;
    flameGroup.add(outerFlame, innerFlame);
    group.add(flameGroup);

    const fireLight = new THREE.PointLight(0xff8c32, 3.6, 17, 1.6);
    fireLight.position.set(0, 0.75, 0);
    group.add(fireLight);

    return { group, fireLight, flameGroup };
  }

  if (type === 'water_collector') {
    for (let i = 0; i < 3; i++) {
      const ang = (i / 3) * Math.PI * 2;
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, 1.65, 6), woodMat);
      leg.position.set(Math.cos(ang) * 0.45, 0.8, Math.sin(ang) * 0.45);
      leg.rotation.z = Math.cos(ang) * 0.26;
      leg.rotation.x = -Math.sin(ang) * 0.26;
      group.add(leg);
    }
    const tarpMat = new THREE.MeshStandardMaterial({
      map: textures.tacticalCloth,
      color: 0x3b82a6,
      roughness: 0.75,
      side: THREE.DoubleSide,
    });
    const dish = new THREE.Mesh(new THREE.CylinderGeometry(0.82, 0.14, 0.42, 12, 1, true), tarpMat);
    dish.position.y = 1.42;
    const jug = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.26, 0.48, 10),
      new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.35, metalness: 0.2 }),
    );
    jug.position.y = 0.24;
    group.add(dish, jug);
    return { group };
  }

  const clothMat = new THREE.MeshStandardMaterial({
    map: textures.tacticalCloth,
    color: 0x7a6953,
    roughness: 0.88,
  });
  for (const sx of [-1.05, 1.05]) {
    const frontPost = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 1.85, 6), woodMat);
    frontPost.position.set(sx, 0.92, 0.85);
    const backPost = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 1.25, 6), woodMat);
    backPost.position.set(sx, 0.62, -0.85);
    group.add(frontPost, backPost);
  }
  const roof = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.08, 2.2), metalMat);
  roof.position.set(0, 1.58, 0);
  roof.rotation.x = 0.28;
  const mat = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.12, 1.75), clothMat);
  mat.position.set(0, 0.06, -0.05);
  const lantern = new THREE.Mesh(
    new THREE.SphereGeometry(0.11, 8, 8),
    new THREE.MeshStandardMaterial({ color: 0xfbbf24, emissive: 0xf59e0b, emissiveIntensity: 1.2 }),
  );
  lantern.position.set(0.85, 1.45, 0.65);
  const lanternLight = new THREE.PointLight(0xfbbf24, 1.5, 9, 1.8);
  lanternLight.position.set(0.85, 1.38, 0.65);
  group.add(roof, mat, lantern, lanternLight);

  group.traverse((obj) => {
    if (obj instanceof THREE.Mesh) {
      obj.castShadow = true;
      obj.receiveShadow = true;
    }
  });
  return { group };
}

function buildTownVendorStall(vendorType: TownVendorType, textures: ProceduralTextureSet): THREE.Group {
  const g = new THREE.Group();
  const woodMat = new THREE.MeshStandardMaterial({ map: textures.charredWood, roughness: 0.88 });

  if (vendorType === 'vault') {
    // Royal Town Vault Chest on Stone Pedestal
    const stoneMat = new THREE.MeshStandardMaterial({ map: textures.weatheredConcrete, roughness: 0.82 });
    const chestWoodMat = new THREE.MeshStandardMaterial({ color: 0x5c3317, roughness: 0.62 });
    const goldMat = new THREE.MeshStandardMaterial({
      color: 0xfbbf24,
      emissive: 0x92400e,
      emissiveIntensity: 0.45,
      metalness: 0.88,
      roughness: 0.2,
    });
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.36, 1.5), stoneMat);
    plinth.position.y = 0.18;
    const chestBody = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.72, 0.92), chestWoodMat);
    chestBody.position.y = 0.72;
    const chestLid = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 1.38, 10, 1, false, 0, Math.PI), chestWoodMat);
    chestLid.rotation.z = Math.PI / 2;
    chestLid.position.y = 1.08;
    const lock = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), goldMat);
    lock.position.set(0, 0.86, 0.49);
    const trimL = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.76, 0.96), goldMat);
    trimL.position.set(-0.46, 0.72, 0);
    const trimR = trimL.clone();
    trimR.position.x = 0.46;
    const auraOrb = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.22, 0),
      new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xf59e0b, emissiveIntensity: 1.8 }),
    );
    auraOrb.position.set(0, 1.75, 0);
    g.add(plinth, chestBody, chestLid, lock, trimL, trimR, auraOrb);
    g.traverse((o) => {
      if (o instanceof THREE.Mesh) {
        o.castShadow = true;
        o.receiveShadow = true;
      }
    });
    return g;
  }

  const awningColors: Record<Exclude<TownVendorType, 'vault'>, number> = {
    healer: 0x0d9488,
    armorer: 0xb45309,
    skillmaster: 0x4338ca,
    stable: 0x854d0e,
  };
  const robeColors: Record<Exclude<TownVendorType, 'vault'>, number> = {
    healer: 0x115e59,
    armorer: 0x44403c,
    skillmaster: 0x312e81,
    stable: 0x57534e,
  };

  const awningMat = new THREE.MeshStandardMaterial({
    map: textures.tacticalCloth,
    color: awningColors[vendorType],
    roughness: 0.78,
  });

  const counter = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.95, 0.9), woodMat);
  counter.position.set(0, 0.475, 0.4);
  g.add(counter);

  for (const px of [-1.15, 1.15]) {
    for (const pz of [-0.6, 0.7]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 2.5, 6), woodMat);
      post.position.set(px, 1.25, pz);
      g.add(post);
    }
  }
  const roof = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.14, 1.8), awningMat);
  roof.position.set(0, 2.52, 0.05);
  roof.rotation.x = 0.14;
  g.add(roof);

  if (vendorType === 'stable') {
    const hayMat = new THREE.MeshStandardMaterial({ color: 0xca8a04, roughness: 0.94 });
    const hay1 = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.46, 0.52), hayMat);
    hay1.position.set(1.38, 0.23, 0.3);
    const hay2 = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.4, 0.48), hayMat);
    hay2.position.set(-1.35, 0.2, 0.32);
    const trough = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.36, 0.45), woodMat);
    trough.position.set(0, 0.18, 1.08);
    g.add(hay1, hay2, trough);
  }

  const lanternMat = new THREE.MeshStandardMaterial({
    color: awningColors[vendorType],
    emissive: awningColors[vendorType],
    emissiveIntensity: 1.5,
  });
  const lantern = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), lanternMat);
  lantern.position.set(0, 2.2, 0.95);
  g.add(lantern);

  const npcMat = new THREE.MeshStandardMaterial({ color: robeColors[vendorType], roughness: 0.8 });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xd4a482, roughness: 0.75 });
  const npcBody = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 1.15, 10), npcMat);
  npcBody.position.set(0, 0.85, -0.25);
  const npcHead = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 10), skinMat);
  npcHead.position.set(0, 1.58, -0.25);
  const npcHat = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.26, 8), awningMat);
  npcHat.position.set(0, 1.76, -0.25);
  g.add(npcBody, npcHead, npcHat);

  g.traverse((o) => {
    if (o instanceof THREE.Mesh) {
      o.castShadow = true;
      o.receiveShadow = true;
    }
  });
  return g;
}

function createPortalArch(
  parent: THREE.Group,
  x: number,
  z: number,
  mapId: MapId,
  colorHex: number,
  textures: ProceduralTextureSet,
): THREE.Mesh {
  const g = new THREE.Group();
  g.position.set(x, groundHeightAt(x, z, mapId), z);

  const stoneMat = new THREE.MeshStandardMaterial({
    map: textures.weatheredConcrete,
    roughness: 0.85,
  });
  for (const side of [-1.45, 1.45]) {
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.65, 4.0, 0.65), stoneMat);
    pillar.position.set(side, 2.0, 0);
    pillar.castShadow = true;
    g.add(pillar);
  }
  const lintel = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.55, 0.8), stoneMat);
  lintel.position.set(0, 4.1, 0);
  g.add(lintel);

  const ringMesh = new THREE.Mesh(
    new THREE.TorusGeometry(1.18, 0.11, 8, 24),
    new THREE.MeshStandardMaterial({
      color: colorHex,
      emissive: colorHex,
      emissiveIntensity: 1.9,
    }),
  );
  ringMesh.position.set(0, 2.05, 0);
  g.add(ringMesh);

  const coreDisc = new THREE.Mesh(
    new THREE.CircleGeometry(1.08, 24),
    new THREE.MeshBasicMaterial({
      color: colorHex,
      transparent: true,
      opacity: 0.42,
      side: THREE.DoubleSide,
    }),
  );
  coreDisc.position.set(0, 2.05, 0);
  g.add(coreDisc);

  const pLight = new THREE.PointLight(colorHex, 2.5, 16, 1.6);
  pLight.position.set(0, 2.2, 0.4);
  g.add(pLight);

  parent.add(g);
  return ringMesh;
}

export function buildMapWorld(
  mapId: MapId,
  textures: ProceduralTextureSet,
): {
  worldGroup: THREE.Group;
  colliders: WorldCollider[];
  vendors: TownVendorAnchor[];
  portals: PortalAnchor[];
  beaconCoreMat?: THREE.MeshStandardMaterial;
  beaconLight?: THREE.PointLight;
} {
  const worldGroup = new THREE.Group();
  const colliders: WorldCollider[] = [];
  const vendors: TownVendorAnchor[] = [];
  const portals: PortalAnchor[] = [];
  let beaconCoreMat: THREE.MeshStandardMaterial | undefined;
  let beaconLight: THREE.PointLight | undefined;

  worldGroup.add(buildWastelandTerrain(textures, mapId));

  const concreteMat = new THREE.MeshStandardMaterial({
    map: textures.weatheredConcrete,
    roughness: 0.92,
    metalness: 0.04,
  });
  const rustMat = new THREE.MeshStandardMaterial({
    map: textures.rustedMetal,
    roughness: 0.72,
    metalness: 0.56,
  });

  if (mapId === 'yermo') {
    const tx = TOWN_POS.x;
    const tz = TOWN_POS.z;
    const ty = groundHeightAt(tx, tz, 'yermo');
    const townGroup = new THREE.Group();
    townGroup.position.set(tx, ty, tz);

    const plaza = new THREE.Mesh(new THREE.CylinderGeometry(12.2, 12.6, 0.16, 24), concreteMat);
    plaza.position.y = 0.04;
    plaza.receiveShadow = true;
    townGroup.add(plaza);

    const wallCount = 12;
    for (let i = 0; i < wallCount; i++) {
      if (i === 0 || i === 1 || i === 9) continue;
      const ang = (i / wallCount) * Math.PI * 2;
      const wx = Math.cos(ang) * 12.2;
      const wz = Math.sin(ang) * 12.2;

      const seg = new THREE.Mesh(new THREE.BoxGeometry(5.2, 3.2, 0.9), concreteMat);
      seg.position.set(wx, 1.6, wz);
      seg.rotation.y = -ang + Math.PI / 2;
      seg.castShadow = true;
      seg.receiveShadow = true;
      townGroup.add(seg);

      const battlement = new THREE.Mesh(new THREE.BoxGeometry(5.3, 0.35, 1.05), rustMat);
      battlement.position.set(wx, 3.25, wz);
      battlement.rotation.y = -ang + Math.PI / 2;
      townGroup.add(battlement);

      colliders.push({ x: tx + wx, z: tz + wz, radius: 2.3 });
    }

    for (const gz of [-3.4, 3.4]) {
      const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.9, 4.4, 0.9), concreteMat);
      pillar.position.set(11.8, 2.2, gz);
      const brazier = new THREE.Mesh(
        new THREE.SphereGeometry(0.28, 8, 8),
        new THREE.MeshStandardMaterial({ color: 0xfbbf24, emissive: 0xf59e0b, emissiveIntensity: 1.6 }),
      );
      brazier.position.set(11.8, 4.65, gz);
      townGroup.add(pillar, brazier);
    }
    const gateLight = new THREE.PointLight(0xffaa44, 3.2, 26, 1.4);
    gateLight.position.set(tx + 4, ty + 6, tz);
    worldGroup.add(gateLight);

    const vendorSpecs: {
      type: TownVendorType;
      name: string;
      subtitle: string;
      lx: number;
      lz: number;
      rot: number;
      radius: number;
    }[] = [
      {
        type: 'healer',
        name: 'Boticario de WarCity',
        subtitle: 'Curas, Pergaminos y Venta de Botín',
        lx: -5.2,
        lz: -5.4,
        rot: 0.45,
        radius: 1.3,
      },
      {
        type: 'armorer',
        name: 'Herrero de WarCity',
        subtitle: 'Forja con Hierro/Metal, Picos y Armas',
        lx: 0.4,
        lz: -6.8,
        rot: 0,
        radius: 1.3,
      },
      {
        type: 'skillmaster',
        name: 'Maestro de Libros',
        subtitle: 'Libros de Habilidades y Pergaminos',
        lx: 5.8,
        lz: -4.8,
        rot: -0.5,
        radius: 1.3,
      },
      {
        type: 'vault',
        name: 'Baúl Real de WarCity',
        subtitle: 'Armaduras y Armas Nv. 10–400 Listas',
        lx: -4.8,
        lz: 4.2,
        rot: 0.35,
        radius: 1.1,
      },
      {
        type: 'stable',
        name: 'Establo de WarCity',
        subtitle: 'Compra Caballos para Andar Rápido [H]',
        lx: 4.8,
        lz: 4.2,
        rot: -0.38,
        radius: 1.3,
      },
    ];

    vendorSpecs.forEach((v) => {
      const stall = buildTownVendorStall(v.type, textures);
      stall.position.set(v.lx, 0.1, v.lz);
      stall.rotation.y = v.rot;
      townGroup.add(stall);
      colliders.push({ x: tx + v.lx, z: tz + v.lz, radius: v.radius });
      vendors.push({
        vendorType: v.type,
        name: v.name,
        subtitle: v.subtitle,
        x: tx + v.lx,
        z: tz + v.lz,
      });
    });

    worldGroup.add(townGroup);

    [
      [-26, -26 * 0.45 - 8, 0.2],
      [-4, -4 * 0.45 - 8, -0.15],
      [22, 22 * 0.45 - 8, 0.35],
      [48, 48 * 0.45 - 8, -0.25],
    ].forEach(([px, pz, tilt], idx) => {
      const y = groundHeightAt(px, pz, 'yermo');
      const pier = new THREE.Group();
      pier.position.set(px, y, pz);
      pier.rotation.y = Math.atan2(0.45, 1) + tilt * 0.25;
      const column = new THREE.Mesh(new THREE.BoxGeometry(2.2, 5.4, 2.2), concreteMat);
      column.position.y = 2.6;
      pier.add(column);
      const cap = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.85, 2.4), concreteMat);
      cap.position.y = 5.2;
      pier.add(cap);
      if (idx % 2 === 0) {
        const slab = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.55, 8.8), concreteMat);
        slab.position.set(0, 2.8, 3.6);
        slab.rotation.x = 0.52;
        pier.add(slab);
      }
      worldGroup.add(pier);
      colliders.push({ x: px, z: pz, radius: 1.9 });
    });

    const bx = BEACON_POS.x;
    const bz = BEACON_POS.z;
    const beaconY = groundHeightAt(bx, bz, 'yermo');
    const tower = new THREE.Group();
    tower.position.set(bx, beaconY, bz);
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.8, 4.4), concreteMat);
    plinth.position.y = 0.4;
    tower.add(plinth);
    for (const [lx, lz] of [
      [-1.4, -1.4],
      [1.4, -1.4],
      [-1.4, 1.4],
      [1.4, 1.4],
    ]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.16, 13.5, 6), rustMat);
      leg.position.set(lx * 0.68, 7.1, lz * 0.68);
      leg.rotation.z = lx * 0.065;
      leg.rotation.x = -lz * 0.065;
      tower.add(leg);
    }
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.11, 3.2, 8), rustMat);
    mast.position.y = 14.2;
    tower.add(mast);
    beaconCoreMat = new THREE.MeshStandardMaterial({
      color: 0xef4444,
      emissive: 0xb91c1c,
      emissiveIntensity: 1.4,
      roughness: 0.25,
    });
    const beaconOrb = new THREE.Mesh(new THREE.SphereGeometry(0.38, 12, 12), beaconCoreMat);
    beaconOrb.position.y = 15.8;
    tower.add(beaconOrb);
    beaconLight = new THREE.PointLight(0xef4444, 1.2, 24, 1.6);
    beaconLight.position.set(bx, beaconY + 15.8, bz);
    worldGroup.add(tower, beaconLight);
    colliders.push({ x: bx, z: bz, radius: 2.3 });

    const p1Ring = createPortalArch(worldGroup, 32, 16, 'yermo', 0xef4444, textures);
    portals.push({
      id: 'portal_crimson',
      label: 'Portal: Ruinas Antiguas (Party)',
      sublabel: 'Viajar a Zona Party Nv. 200–299',
      targetMap: 'ruinas_rojas',
      x: 32,
      z: 16,
      colorHex: '#ef4444',
      ringMesh: p1Ring,
    });

    const p2Ring = createPortalArch(worldGroup, -36, -24, 'yermo', 0x38bdf8, textures);
    portals.push({
      id: 'portal_frost',
      label: 'Portal: Abismo de Guerra (PvP)',
      sublabel: 'Viajar a Zona PvP Nv. 300–400',
      targetMap: 'abismo_helado',
      x: -36,
      z: -24,
      colorHex: '#38bdf8',
      ringMesh: p2Ring,
    });

    // 4 Elemental Kingdom Landmarks (Fuego, Agua, Tierra, Aire)
    (['fuego', 'agua', 'aire'] as KingdomId[]).forEach((kId) => {
      const kDef = KINGDOMS[kId];
      const kx = kDef.spawnX;
      const kz = kDef.spawnZ;
      const ky = groundHeightAt(kx, kz, 'yermo');
      const kGroup = new THREE.Group();
      kGroup.position.set(kx, ky, kz);

      const base = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 3.0, 0.45, 8), concreteMat);
      base.position.y = 0.22;
      const obelisk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.32, 0.68, 4.6, 6),
        concreteMat,
      );
      obelisk.position.y = 2.6;
      const crystal = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.62, 0),
        new THREE.MeshStandardMaterial({
          color: kDef.auraHex,
          emissive: kDef.auraHex,
          emissiveIntensity: 1.8,
          roughness: 0.2,
          metalness: 0.5,
        }),
      );
      crystal.position.y = 5.4;
      const halo = new THREE.Mesh(
        new THREE.RingGeometry(3.2, 3.6, 24),
        new THREE.MeshBasicMaterial({
          color: kDef.auraHex,
          transparent: true,
          opacity: 0.55,
          side: THREE.DoubleSide,
        }),
      );
      halo.rotation.x = -Math.PI / 2;
      halo.position.y = 0.14;
      const kLight = new THREE.PointLight(kDef.auraHex, 2.2, 16, 1.6);
      kLight.position.y = 5.4;
      kGroup.add(base, obelisk, crystal, halo, kLight);
      worldGroup.add(kGroup);
      colliders.push({ x: kx, z: kz, radius: 1.6 });
    });

    // High-Risk PvP 2x Farming Zone: Mina Sangrienta
    const py = groundHeightAt(PVP_DOUBLE_ZONE.x, PVP_DOUBLE_ZONE.z, 'yermo');
    const pvpRing = new THREE.Mesh(
      new THREE.RingGeometry(PVP_DOUBLE_ZONE.radius - 0.5, PVP_DOUBLE_ZONE.radius, 48),
      new THREE.MeshBasicMaterial({
        color: 0xe11d48,
        transparent: true,
        opacity: 0.72,
        side: THREE.DoubleSide,
      }),
    );
    pvpRing.rotation.x = -Math.PI / 2;
    pvpRing.position.set(PVP_DOUBLE_ZONE.x, py + 0.16, PVP_DOUBLE_ZONE.z);
    worldGroup.add(pvpRing);

    const pvpMat = new THREE.MeshStandardMaterial({
      color: 0x9f1239,
      emissive: 0xe11d48,
      emissiveIntensity: 0.8,
      roughness: 0.35,
    });
    for (let i = 0; i < 4; i++) {
      const ang = (i / 4) * Math.PI * 2 + Math.PI / 4;
      const px = PVP_DOUBLE_ZONE.x + Math.cos(ang) * (PVP_DOUBLE_ZONE.radius - 0.6);
      const pz = PVP_DOUBLE_ZONE.z + Math.sin(ang) * (PVP_DOUBLE_ZONE.radius - 0.6);
      const ppy = groundHeightAt(px, pz, 'yermo');
      const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.44, 3.6, 6), concreteMat);
      pillar.position.set(px, ppy + 1.8, pz);
      const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.42, 0), pvpMat);
      gem.position.set(px, ppy + 4.1, pz);
      worldGroup.add(pillar, gem);
      colliders.push({ x: px, z: pz, radius: 0.65 });
    }
  } else if (mapId === 'ruinas_rojas') {
    const crystalMat = new THREE.MeshStandardMaterial({
      color: 0xf97316,
      emissive: 0xdc2626,
      emissiveIntensity: 1.2,
      roughness: 0.25,
    });
    for (let i = 0; i < 8; i++) {
      const ang = (i / 8) * Math.PI * 2;
      const ox = Math.cos(ang) * 28;
      const oz = Math.sin(ang) * 28;
      const obelisk = new THREE.Group();
      obelisk.position.set(ox, groundHeightAt(ox, oz, mapId), oz);
      const stone = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.4, 7.5, 6), concreteMat);
      stone.position.y = 3.7;
      const shard = new THREE.Mesh(new THREE.OctahedronGeometry(0.85, 0), crystalMat);
      shard.position.y = 8.1;
      obelisk.add(stone, shard);
      worldGroup.add(obelisk);
      colliders.push({ x: ox, z: oz, radius: 1.7 });
    }

    const pHome = createPortalArch(worldGroup, 0, -14, 'ruinas_rojas', 0x10b981, textures);
    portals.push({
      id: 'portal_yermo',
      label: 'Portal: Ciudad de Hierro',
      sublabel: 'Volver a WarCity (Nv.1-199)',
      targetMap: 'yermo',
      x: 0,
      z: -14,
      colorHex: '#10b981',
      ringMesh: pHome,
    });

    const pFrost = createPortalArch(worldGroup, 36, -18, 'ruinas_rojas', 0x38bdf8, textures);
    portals.push({
      id: 'portal_frost_2',
      label: 'Portal: Abismo de Guerra (PvP)',
      sublabel: 'Avanzar a Zona PvP Nv. 300–400',
      targetMap: 'abismo_helado',
      x: 36,
      z: -18,
      colorHex: '#38bdf8',
      ringMesh: pFrost,
    });
  } else {
    const iceMat = new THREE.MeshStandardMaterial({
      color: 0xbae6fd,
      emissive: 0x0284c7,
      emissiveIntensity: 0.55,
      roughness: 0.18,
      metalness: 0.35,
    });
    for (let i = 0; i < 10; i++) {
      const ang = (i / 10) * Math.PI * 2;
      const ix = Math.cos(ang) * 32;
      const iz = Math.sin(ang) * 32;
      const spire = new THREE.Mesh(new THREE.ConeGeometry(1.6, 9.5, 5), iceMat);
      spire.position.set(ix, groundHeightAt(ix, iz, mapId) + 4.4, iz);
      worldGroup.add(spire);
      colliders.push({ x: ix, z: iz, radius: 1.6 });
    }

    const pHome = createPortalArch(worldGroup, 0, 14, 'abismo_helado', 0x10b981, textures);
    portals.push({
      id: 'portal_yermo_3',
      label: 'Portal: Ciudad WarCity',
      sublabel: 'Volver a WarCity',
      targetMap: 'yermo',
      x: 0,
      z: 14,
      colorHex: '#10b981',
      ringMesh: pHome,
    });
  }

  const rockCount = 280;
  const rockGeo = new THREE.DodecahedronGeometry(0.65, 0);
  const rockMat = new THREE.MeshStandardMaterial({
    map: textures.weatheredConcrete,
    roughness: 0.94,
    metalness: 0.05,
  });
  const rockMesh = new THREE.InstancedMesh(rockGeo, rockMat, rockCount);
  rockMesh.receiveShadow = true;
  const dummy = new THREE.Object3D();
  const color = new THREE.Color();
  let seed = mapId === 'yermo' ? 1337 : mapId === 'ruinas_rojas' ? 4099 : 8831;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let i = 0; i < rockCount; i++) {
    let x = 0;
    let z = 0;
    for (let tries = 0; tries < 5; tries++) {
      const angle = rand() * Math.PI * 2;
      const rad = 8 + Math.pow(rand(), 0.78) * 110;
      x = Math.cos(angle) * rad;
      z = Math.sin(angle) * rad;
      if (mapId !== 'yermo' || Math.hypot(x - TOWN_POS.x, z - TOWN_POS.z) > 16) break;
    }
    const y = groundHeightAt(x, z, mapId);
    const s = 0.45 + rand() * 1.9;
    dummy.position.set(x, y + s * 0.25, z);
    dummy.rotation.set(rand() * 2, rand() * Math.PI * 2, rand() * 2);
    dummy.scale.set(s * (0.9 + rand() * 0.4), s * (0.55 + rand() * 0.45), s * (0.9 + rand() * 0.4));
    dummy.updateMatrix();
    rockMesh.setMatrixAt(i, dummy.matrix);

    const shade = 0.55 + rand() * 0.35;
    if (mapId === 'ruinas_rojas') color.setRGB(shade * 1.15, shade * 0.6, shade * 0.55);
    else if (mapId === 'abismo_helado') color.setRGB(shade * 0.85, shade * 1.0, shade * 1.15);
    else color.setRGB(shade * 1.05, shade * 0.93, shade * 0.8);
    rockMesh.setColorAt(i, color);
  }
  rockMesh.instanceMatrix.needsUpdate = true;
  if (rockMesh.instanceColor) rockMesh.instanceColor.needsUpdate = true;
  rockMesh.computeBoundingSphere();
  worldGroup.add(rockMesh);

  return { worldGroup, colliders, vendors, portals, beaconCoreMat, beaconLight };
}
