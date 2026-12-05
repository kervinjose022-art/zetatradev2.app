import React, { useEffect, useRef, useState } from 'react';
import {
  Archive,
  Award,
  Backpack,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Coins,
  Compass,
  Copy,
  Crown,
  Download,
  Droplets,
  ExternalLink,
  Eye,
  Feather,
  Flame,
  Hammer,
  HandCoins,
  Heart,
  LogOut,
  Map as MapIcon,
  MessageSquare,
  Moon,
  MousePointerClick,
  Palette,
  Pickaxe,
  Radio,
  RotateCcw,
  ScrollText,
  Send,
  Shield,
  ShieldAlert,
  Skull,
  Smartphone,
  Sparkles,
  Store,
  Sun,
  Sword,
  Thermometer,
  Upload,
  User,
  UserCheck,
  Users,
  Utensils,
  Volume2,
  VolumeX,
  Wrench,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import warcityLogoImg from '../assets/images/warcity_logo_1795972958972.jpg';
import {
  ACCOUNT_TIER_PACKAGES,
  AccountTierLevel,
  ARMOR_CATALOG,
  ArmorId,
  BEP20_WALLET_ADDRESS,
  CharacterAppearance,
  CLAN_CREATION_COST,
  CRAFTING_RECIPES,
  DEFAULT_APPEARANCE,
  EYE_COLORS,
  FACE_STYLES,
  FACIAL_DETAILS,
  Gender,
  getUpgradeSpec,
  HAIR_COLORS,
  HAIR_STYLES,
  HERO_CLASS_ORDER,
  HERO_CLASSES,
  HeroClassId,
  HORSE_CATALOG,
  HORSE_ORDER,
  HudSnapshot,
  InteractionType,
  ITEM_CATALOG,
  ItemId,
  KingdomId,
  KINGDOMS,
  MAP_CONFIGS,
  MARTIAL_SKILLS,
  PlayerProgressSave,
  RemotePlayerState,
  REPAIR_COST_PER_POINT,
  sanitizeAppearanceForGender,
  SKIN_TONES,
  SkillBookId,
  SkillStats,
  TIERED_ARMORS_ORDER,
  TIERED_WEAPONS_ORDER,
  TownVendorType,
  WarCityChatMsg,
  WarCityInteractionDoc,
  WarCityTierRequestDoc,
  WarCityWithdrawalDoc,
} from './types';
import { ArmorIcon, HorseIcon, ItemIcon, SkillBookIcon } from './ItemIcon';
import { EquipmentInventoryPanel } from './EquipmentInventoryPanel';
import { hasSavedSurvivalProgress, SurvivalEngine } from './SurvivalEngine';
import { PLAYABLE_RADIUS, PVP_DOUBLE_ZONE, TOWN_POS, TOWN_SAFE_RADIUS } from './world';
import {
  adminApproveTierRequest,
  adminApproveWithdrawal,
  adminRejectTierRequest,
  adminRejectWithdrawal,
  adminSetAccountLevel,
  createWarCityTierRequest,
  createWarCityWithdrawal,
  getFriendlyAuthError,
  loadWarCityAccount,
  loginWarCityAdminAccount,
  loginWarCityEmailAccount,
  loginWarCityGoogleAccount,
  logoutWarCityAccount,
  publishWarCityPresence,
  registerWarCityEmailAccount,
  respondWarCityInteraction,
  saveWarCityAccount,
  sendWarCityChat,
  sendWarCityInteraction,
  subscribeAllWarCityAccounts,
  subscribeMyWarCityAccount,
  subscribeWarCityChat,
  subscribeWarCityInteractions,
  subscribeWarCityPlayers,
  subscribeWarCityTierRequests,
  subscribeWarCityWithdrawals,
  WarCityAccountDoc,
  WarCityAuthSession,
} from './onlineService';

type DrawerTab =
  | 'craft'
  | 'bag'
  | 'skills'
  | 'map'
  | 'social'
  | 'contracts'
  | 'admin'
  | 'shop_healer'
  | 'shop_armorer'
  | 'shop_skillmaster'
  | 'shop_vault'
  | 'shop_stable'
  | null;

const SHOP_HEALER_ITEMS: ItemId[] = [
  'hp_potion_s',
  'hp_potion_l',
  'energy_elixir',
  'bandage',
  'clean_water',
  'cooked_meat',
];

const SHOP_SCROLL_ITEMS: ItemId[] = [
  'scroll_town',
  'scroll_crimson',
  'scroll_frost',
  'scroll_blessing',
];

// Materiales de minería/caza (Hierro, Metal, Mitrilo, Colmillo, Esencia, Emblema) NO se venden en NPC
const SHOP_MINING_AND_WEAPONS: ItemId[] = [
  'miner_pickaxe',
  ...TIERED_WEAPONS_ORDER,
];

function compressReceiptFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('No se pudo leer la imagen'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Formato de imagen no válido'));
      img.onload = () => {
        const maxSide = 820;
        const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas no disponible'));
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        let dataUrl = canvas.toDataURL('image/jpeg', 0.72);
        if (dataUrl.length > 340000) {
          dataUrl = canvas.toDataURL('image/jpeg', 0.52);
        }
        resolve(dataUrl);
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

function formatGameClock(dayTime: number): string {
  const totalMinutes = Math.floor(dayTime * 24 * 60) % (24 * 60);
  const hh = String(Math.floor(totalMinutes / 60)).padStart(2, '0');
  const mm = String(Math.floor((totalMinutes % 60) / 10) * 10).padStart(2, '0');
  return `${hh}:${mm}`;
}

const MonsterBlipShape: React.FC<{
  bx: number;
  bz: number;
  shape?: 'beast' | 'warrior' | 'boss';
  level?: number;
  kingdom?: KingdomId;
  fullMode: boolean;
}> = ({ bx, bz, shape = 'beast', level = 1, kingdom, fullMode }) => {
  const s = fullMode ? 1.05 : 1.08;
  const r = 4.3 * s;
  const fillCol = kingdom ? KINGDOMS[kingdom].colorHex : shape === 'boss' ? '#b91c1c' : shape === 'warrior' ? '#ea580c' : '#dc2626';
  if (shape === 'boss') {
    return (
      <g>
        <polygon
          points={`${bx},${bz - r * 1.45} ${bx + r * 0.65},${bz - r * 0.45} ${bx + r * 1.35},${bz - r * 0.9} ${bx + r * 0.9},${bz + r * 0.95} ${bx - r * 0.9},${bz + r * 0.95} ${bx - r * 1.35},${bz - r * 0.9} ${bx - r * 0.65},${bz - r * 0.45}`}
          fill={fillCol}
          stroke="#fef08a"
          strokeWidth="1.2"
        />
        <text
          x={bx}
          y={bz - r * 1.75}
          textAnchor="middle"
          fill="#fef08a"
          stroke="#450a0a"
          strokeWidth="2.2"
          paintOrder="stroke"
          fontSize={fullMode ? '9' : '7.5'}
          fontWeight="bold"
          fontFamily="monospace"
        >
          N{level}
        </text>
      </g>
    );
  }
  if (shape === 'warrior') {
    return (
      <g>
        <polygon
          points={`${bx},${bz - r * 1.25} ${bx + r * 1.1},${bz} ${bx},${bz + r * 1.25} ${bx - r * 1.1},${bz}`}
          fill={fillCol}
          stroke="#1c1917"
          strokeWidth="1"
        />
        <line
          x1={bx - r * 0.52}
          y1={bz - r * 0.52}
          x2={bx + r * 0.52}
          y2={bz + r * 0.52}
          stroke="#fff7ed"
          strokeWidth="1.15"
        />
        <text
          x={bx}
          y={bz - r * 1.45}
          textAnchor="middle"
          fill="#fff7ed"
          stroke="#431407"
          strokeWidth="2.1"
          paintOrder="stroke"
          fontSize={fullMode ? '8.2' : '7.2'}
          fontWeight="bold"
          fontFamily="monospace"
        >
          N{level}
        </text>
      </g>
    );
  }
  return (
    <g>
      <polygon
        points={`${bx - r},${bz - r * 0.9} ${bx - r * 0.35},${bz - r * 0.25} ${bx + r * 0.35},${bz - r * 0.25} ${bx + r},${bz - r * 0.9} ${bx + r * 0.85},${bz + r * 0.6} ${bx},${bz + r * 1.15} ${bx - r * 0.85},${bz + r * 0.6}`}
        fill={fillCol}
        stroke="#1c1917"
        strokeWidth="0.95"
      />
      <text
        x={bx}
        y={bz - r * 1.2}
        textAnchor="middle"
        fill="#fef2f2"
        stroke="#450a0a"
        strokeWidth="2"
        paintOrder="stroke"
        fontSize={fullMode ? '7.8' : '7'}
        fontWeight="bold"
        fontFamily="monospace"
      >
        N{level}
      </text>
    </g>
  );
};

const RadarMapSvg: React.FC<{
  hud: HudSnapshot;
  size: number;
  fullMode?: boolean;
}> = ({ hud, size, fullMode = false }) => {
  const centerWorldX = fullMode ? 0 : hud.playerX;
  const centerWorldZ = fullMode ? 0 : hud.playerZ;
  const halfSpan = fullMode ? PLAYABLE_RADIUS : 38;

  const toX = (wx: number) => ((wx - centerWorldX + halfSpan) / (halfSpan * 2)) * size;
  const toZ = (wz: number) => ((wz - centerWorldZ + halfSpan) / (halfSpan * 2)) * size;
  const scaleLen = (meters: number) => (meters / (halfSpan * 2)) * size;

  const px = toX(hud.playerX);
  const pz = toZ(hud.playerZ);
  const deg = (hud.playerYaw * 180) / Math.PI;

  const palette =
    hud.currentMap === 'ruinas_rojas'
      ? {
          bg: '#cf957e',
          contour: '#b9765f',
          ridge: '#8f5240',
          road: '#b38370',
          roadEdge: '#e6c6b8',
          label: '#431407',
        }
      : hud.currentMap === 'abismo_helado'
        ? {
            bg: '#c2dae8',
            contour: '#9dc2d8',
            ridge: '#5d849e',
            road: '#9cb7c9',
            roadEdge: '#eef7fc',
            label: '#0c4a6e',
          }
        : {
            bg: '#d9c5a0',
            contour: '#c4ab7e',
            ridge: '#947851',
            road: '#b0a28f',
            roadEdge: '#efe5d2',
            label: '#3f2e18',
          };

  const townX = toX(TOWN_POS.x);
  const townZ = toZ(TOWN_POS.z);
  const townR = scaleLen(TOWN_SAFE_RADIUS);

  // Corner bastion towers of Ciudad WarCity
  const towerOffsets = [
    [-0.78, -0.78],
    [0.78, -0.78],
    [-0.78, 0.78],
    [0.78, 0.78],
  ];

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      className="block rounded-sm"
      style={{ backgroundColor: palette.bg }}
    >
      {/* Topographical elevation rings & grid */}
      <circle
        cx={toX(0)}
        cy={toZ(0)}
        r={scaleLen(PLAYABLE_RADIUS)}
        fill={palette.bg}
        stroke={palette.ridge}
        strokeWidth={fullMode ? 3.5 : 2}
      />
      <circle
        cx={toX(0)}
        cy={toZ(0)}
        r={scaleLen(PLAYABLE_RADIUS * 0.76)}
        fill="none"
        stroke={palette.contour}
        strokeWidth="1.2"
        strokeDasharray="6 4"
      />
      <circle
        cx={toX(0)}
        cy={toZ(0)}
        r={scaleLen(PLAYABLE_RADIUS * 0.48)}
        fill="none"
        stroke={palette.contour}
        strokeWidth="1"
      />
      <line x1={0} y1={size / 2} x2={size} y2={size / 2} stroke="rgba(63,46,24,0.12)" strokeWidth="0.9" />
      <line x1={size / 2} y1={0} x2={size / 2} y2={size} stroke="rgba(63,46,24,0.12)" strokeWidth="0.9" />

      {hud.currentMap === 'yermo' && (
        <>
          {/* Bright Mining Quarries & Surrounding Zone Highlights */}
          <ellipse
            cx={toX(-50)}
            cy={toZ(-20)}
            rx={scaleLen(18)}
            ry={scaleLen(14)}
            fill="rgba(148,163,184,0.28)"
            stroke="rgba(71,85,105,0.45)"
            strokeWidth="1"
            strokeDasharray="3 3"
          />
          <ellipse
            cx={toX(48)}
            cy={toZ(14)}
            rx={scaleLen(17)}
            ry={scaleLen(15)}
            fill="rgba(180,83,9,0.16)"
            stroke="rgba(146,64,14,0.35)"
            strokeWidth="1"
            strokeDasharray="3 3"
          />

          {/* Imperial Cross-Road & Branch to Ciudad WarCity + Beacon */}
          <line
            x1={toX(-82)}
            y1={toZ(-82 * 0.45 - 8)}
            x2={toX(82)}
            y2={toZ(82 * 0.45 - 8)}
            stroke={palette.roadEdge}
            strokeWidth={fullMode ? 8.5 : 6.5}
            strokeLinecap="round"
          />
          <line
            x1={toX(-82)}
            y1={toZ(-82 * 0.45 - 8)}
            x2={toX(82)}
            y2={toZ(82 * 0.45 - 8)}
            stroke={palette.road}
            strokeWidth={fullMode ? 5.5 : 4.2}
            strokeLinecap="round"
          />
          <line
            x1={toX(-4)}
            y1={toZ(-9.8)}
            x2={townX}
            y2={townZ}
            stroke={palette.roadEdge}
            strokeWidth={fullMode ? 6.5 : 5}
          />
          <line
            x1={toX(-4)}
            y1={toZ(-9.8)}
            x2={townX}
            y2={townZ}
            stroke={palette.road}
            strokeWidth={fullMode ? 4 : 3.2}
          />
          <line
            x1={toX(0)}
            y1={toZ(-8)}
            x2={toX(18)}
            y2={toZ(-48)}
            stroke={palette.roadEdge}
            strokeWidth={fullMode ? 4.5 : 3.5}
            strokeDasharray="5 3"
          />

          {/* Ciudad WarCity Architectural Plan */}
          <g>
            {/* Outer safe-zone meadow ring */}
            <circle
              cx={townX}
              cy={townZ}
              r={townR * 1.08}
              fill="rgba(16,185,129,0.22)"
              stroke="#059669"
              strokeWidth={fullMode ? 1.8 : 1.5}
              strokeDasharray="4 2"
            />
            {/* Cobblestone Citadel Base */}
            <circle
              cx={townX}
              cy={townZ}
              r={townR * 0.88}
              fill="#e7dec8"
              stroke="#78716c"
              strokeWidth={fullMode ? 2.6 : 2}
            />
            {/* East Main Gate Opening */}
            <rect
              x={townX + townR * 0.72}
              y={townZ - townR * 0.22}
              width={townR * 0.3}
              height={townR * 0.44}
              fill={palette.road}
            />
            {/* Inner paved streets */}
            <line
              x1={townX - townR * 0.82}
              y1={townZ}
              x2={townX + townR * 0.88}
              y2={townZ}
              stroke="#f5efe2"
              strokeWidth={fullMode ? 3.5 : 2.6}
            />
            <line
              x1={townX}
              y1={townZ - townR * 0.82}
              x2={townX}
              y2={townZ + townR * 0.82}
              stroke="#f5efe2"
              strokeWidth={fullMode ? 3.5 : 2.6}
            />
            {/* Central Fountain Plaza */}
            <circle
              cx={townX}
              cy={townZ}
              r={Math.max(3, townR * 0.22)}
              fill="#f5efe2"
              stroke="#a8a29e"
              strokeWidth="1"
            />
            <circle cx={townX} cy={townZ} r={Math.max(1.8, townR * 0.12)} fill="#0ea5e9" />

            {/* 4 Corner Fortified Bastion Towers */}
            {towerOffsets.map(([ox, oz], idx) => (
              <rect
                key={idx}
                x={townX + townR * ox - (fullMode ? 3 : 2.2)}
                y={townZ + townR * oz - (fullMode ? 3 : 2.2)}
                width={fullMode ? 6 : 4.4}
                height={fullMode ? 6 : 4.4}
                fill="#57534e"
                stroke="#fef3c7"
                strokeWidth="0.8"
              />
            ))}

            {fullMode && (
              <>
                <text
                  x={townX}
                  y={townZ + townR + 12}
                  textAnchor="middle"
                  fill="#065f46"
                  stroke="#f5efe2"
                  strokeWidth="2.4"
                  paintOrder="stroke"
                  fontSize="9.5"
                  fontWeight="bold"
                  fontFamily="monospace"
                >
                  CIUDAD WARCITY
                </text>
                <text
                  x={toX(-52)}
                  y={toZ(-20)}
                  textAnchor="middle"
                  fill={palette.label}
                  fontSize="7.5"
                  fontWeight="bold"
                  fontFamily="monospace"
                >
                  MINAS DE HIERRO
                </text>
                <text
                  x={toX(50)}
                  y={toZ(15)}
                  textAnchor="middle"
                  fill={palette.label}
                  fontSize="7.5"
                  fontWeight="bold"
                  fontFamily="monospace"
                >
                  CAÑÓN MINERAL
                </text>
              </>
            )}
          </g>

          {/* Zona PvP Alto Riesgo 2x */}
          <circle
            cx={toX(PVP_DOUBLE_ZONE.x)}
            cy={toZ(PVP_DOUBLE_ZONE.z)}
            r={scaleLen(PVP_DOUBLE_ZONE.radius)}
            fill="rgba(225,29,72,0.2)"
            stroke="#e11d48"
            strokeWidth={fullMode ? 1.8 : 1.2}
            strokeDasharray="3 2"
          />
          {fullMode && (
            <text
              x={toX(PVP_DOUBLE_ZONE.x)}
              y={toZ(PVP_DOUBLE_ZONE.z) + scaleLen(PVP_DOUBLE_ZONE.radius) + 9}
              textAnchor="middle"
              fill="#9f1239"
              stroke="#fff1f2"
              strokeWidth="2"
              paintOrder="stroke"
              fontSize="7.2"
              fontWeight="bold"
              fontFamily="monospace"
            >
              MINA PVP 2X
            </text>
          )}
        </>
      )}

      {/* Map Blips */}
      {hud.mapBlips.map((b) => {
        const bx = toX(b.x);
        const bz = toZ(b.z);
        if (bx < -12 || bx > size + 12 || bz < -12 || bz > size + 12) return null;

        if (b.kind === 'node') {
          return (
            <circle
              key={b.id}
              cx={bx}
              cy={bz}
              r={fullMode ? 2.2 : 1.8}
              fill="#475569"
              stroke="#e2e8f0"
              strokeWidth="0.5"
              opacity={0.78}
            />
          );
        }
        if (b.kind === 'drop') {
          return (
            <polygon
              key={b.id}
              points={`${bx},${bz - 4.5} ${bx + 3.8},${bz} ${bx},${bz + 4.5} ${bx - 3.8},${bz}`}
              fill="#f59e0b"
              stroke="#451a03"
              strokeWidth="0.9"
            />
          );
        }
        if (b.kind === 'player') {
          const pCol = b.kingdom ? KINGDOMS[b.kingdom].colorHex : '#0284c7';
          return (
            <g key={b.id}>
              <circle cx={bx} cy={bz} r={3.8} fill={pCol} stroke="#ffffff" strokeWidth="1.15" />
              {fullMode && (
                <text
                  x={bx}
                  y={bz - 5}
                  textAnchor="middle"
                  fill="#0f172a"
                  stroke="#f8fafc"
                  strokeWidth="2"
                  paintOrder="stroke"
                  fontSize="7.2"
                  fontWeight="bold"
                  fontFamily="monospace"
                >
                  {b.label}
                </text>
              )}
            </g>
          );
        }
        if (b.kind === 'kingdom') {
          const kColor = b.portalColor || (b.kingdom ? KINGDOMS[b.kingdom].colorHex : '#f59e0b');
          return (
            <g key={b.id}>
              <circle
                cx={bx}
                cy={bz}
                r={fullMode ? 11 : 7}
                fill={kColor}
                fillOpacity={0.22}
                stroke={kColor}
                strokeWidth={fullMode ? 1.5 : 1.1}
                strokeDasharray="3 2"
              />
              <polygon
                points={`${bx},${bz - 4.5} ${bx + 4},${bz} ${bx},${bz + 4.5} ${bx - 4},${bz}`}
                fill={kColor}
                stroke="#1c1917"
                strokeWidth="0.9"
              />
              {fullMode && b.label && (
                <text
                  x={bx}
                  y={bz - 7}
                  textAnchor="middle"
                  fill="#1c1917"
                  stroke="#fffbeb"
                  strokeWidth="2.1"
                  paintOrder="stroke"
                  fontSize="7.4"
                  fontWeight="bold"
                  fontFamily="monospace"
                >
                  {b.label}
                </text>
              )}
            </g>
          );
        }
        if (b.kind === 'camp') {
          return (
            <rect
              key={b.id}
              x={bx - 2.8}
              y={bz - 2.8}
              width={5.6}
              height={5.6}
              fill="#ea580c"
              stroke="#fff7ed"
              strokeWidth="0.7"
            />
          );
        }
        if (b.kind === 'vendor') {
          return (
            <g key={b.id}>
              <rect
                x={bx - 3.4}
                y={bz - 3.4}
                width={6.8}
                height={6.8}
                rx={1.2}
                fill="#059669"
                stroke="#ffffff"
                strokeWidth="0.9"
              />
              <text
                x={bx}
                y={bz - 5}
                textAnchor="middle"
                fill="#064e3b"
                stroke="#ecfdf5"
                strokeWidth="1.9"
                paintOrder="stroke"
                fontSize={fullMode ? '7' : '6.2'}
                fontWeight="bold"
                fontFamily="monospace"
              >
                {b.label}
              </text>
            </g>
          );
        }
        if (b.kind === 'portal') {
          const c = b.portalColor || '#0284c7';
          return (
            <g key={b.id}>
              <circle cx={bx} cy={bz} r={fullMode ? 7.5 : 6.2} fill={c} fillOpacity={0.32} stroke="#0f172a" strokeWidth="1.6" />
              <circle cx={bx} cy={bz} r={fullMode ? 3.3 : 2.6} fill={c} stroke="#ffffff" strokeWidth="0.9" />
              <text
                x={bx}
                y={bz - (fullMode ? 9.5 : 8)}
                textAnchor="middle"
                fill="#0f172a"
                stroke="#f8fafc"
                strokeWidth="2.2"
                paintOrder="stroke"
                fontSize={fullMode ? '8' : '6.8'}
                fontWeight="bold"
                fontFamily="monospace"
              >
                {b.label}
              </text>
            </g>
          );
        }
        if (b.kind === 'enemy') {
          return (
            <MonsterBlipShape
              key={b.id}
              bx={bx}
              bz={bz}
              shape={b.enemyShape}
              level={b.level}
              kingdom={b.kingdom}
              fullMode={fullMode}
            />
          );
        }
        if (b.kind === 'town') {
          return <rect key={b.id} x={bx - 3.5} y={bz - 3.5} width={7} height={7} fill="#059669" stroke="#ffffff" strokeWidth="1" />;
        }
        if (b.kind === 'beacon') {
          return (
            <polygon
              key={b.id}
              points={`${bx},${bz - 6.5} ${bx + 5.5},${bz + 4.5} ${bx - 5.5},${bz + 4.5}`}
              fill={hud.beaconRepaired ? '#0284c7' : '#d97706'}
              stroke="#1c1917"
              strokeWidth="1"
            />
          );
        }
        return null;
      })}

      {/* Full-map Compass Letters */}
      {fullMode && (
        <>
          <text x={size / 2} y={11} textAnchor="middle" fill={palette.label} fontSize="9" fontWeight="bold" fontFamily="monospace">N</text>
          <text x={size / 2} y={size - 4} textAnchor="middle" fill={palette.label} fontSize="9" fontWeight="bold" fontFamily="monospace">S</text>
          <text x={8} y={size / 2 + 3} textAnchor="middle" fill={palette.label} fontSize="9" fontWeight="bold" fontFamily="monospace">O</text>
          <text x={size - 8} y={size / 2 + 3} textAnchor="middle" fill={palette.label} fontSize="9" fontWeight="bold" fontFamily="monospace">E</text>
        </>
      )}

      {/* Player Orientation Arrow */}
      <g transform={`translate(${px}, ${pz}) rotate(${-deg})`}>
        <polygon
          points={`0,${fullMode ? 8 : 6.5} ${fullMode ? 5.2 : 4.3},${fullMode ? -5.5 : -4.4} 0,${fullMode ? -2.8 : -2.2} ${fullMode ? -5.2 : -4.3},${fullMode ? -5.5 : -4.4}`}
          fill="#facc15"
          stroke="#1c1917"
          strokeWidth="1.2"
        />
      </g>
    </svg>
  );
};

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

const LIVE_WARCITY_URL = 'https://warcityonline1.vercel.app/';

export const SurvivalGame: React.FC = () => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<SurvivalEngine | null>(null);
  const lookTouchRef = useRef<{
    id: number;
    x: number;
    y: number;
    startX: number;
    startY: number;
    moved: boolean;
  } | null>(null);
  const pinchRef = useRef<{ dist: number; midX: number; midY: number } | null>(null);
  const joyTouchRef = useRef<{ id: number; cx: number; cy: number } | null>(null);
  const deferredInstallRef = useRef<BeforeInstallPromptEvent | null>(null);

  const [hud, setHud] = useState<HudSnapshot | null>(null);
  const [started, setStarted] = useState(false);
  const [hasSave, setHasSave] = useState(() => hasSavedSurvivalProgress());
  const [drawer, setDrawer] = useState<DrawerTab>(null);
  const [muted, setMuted] = useState(false);
  const [webglFailed, setWebglFailed] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [joyKnob, setJoyKnob] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isTouchDevice, setIsTouchDevice] = useState(false);
  const [graphicsQuality, setGraphicsQuality] = useState<'hd' | 'ultra'>('ultra');
  const [showApkModal, setShowApkModal] = useState(false);
  const [canInstallPwa, setCanInstallPwa] = useState(false);
  const [directApkUrl, setDirectApkUrl] = useState<string>(() => {
    const envUrl = (import.meta.env.VITE_APK_URL as string | undefined)?.trim();
    return envUrl || '';
  });
  const [copiedGameUrl, setCopiedGameUrl] = useState(false);
  const [logoDownloaded, setLogoDownloaded] = useState(false);
  const [shopClassFilter, setShopClassFilter] = useState<'all' | HeroClassId>('all');

  // Account & Creation State
  const [authTab, setAuthTab] = useState<'login' | 'register'>('login');
  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [playerNameInput, setPlayerNameInput] = useState('Guerrero');
  const [selectedGender, setSelectedGender] = useState<Gender>('male');
  const [selectedClass, setSelectedClass] = useState<HeroClassId>('guerrero');
  const [selectedKingdom, setSelectedKingdom] = useState<KingdomId>('tierra');
  const [appearance, setAppearance] = useState<CharacterAppearance>(DEFAULT_APPEARANCE);
  const [showcaseTab, setShowcaseTab] = useState<'hero' | 'style' | 'account'>('hero');
  const [showcasePanelOpen, setShowcasePanelOpen] = useState(true);
  const [showcaseCamMode, setShowcaseCamMode] = useState<'focused' | 'closeup' | 'lineup'>('focused');
  const [useUpgradeScroll, setUseUpgradeScroll] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [session, setSession] = useState<WarCityAuthSession | null>(null);
  const sessionRef = useRef<WarCityAuthSession | null>(null);
  sessionRef.current = session;
  const processedPvpIdsRef = useRef<Set<string>>(new Set());
  const processedTradeRefundsRef = useRef<Set<string>>(new Set());
  const processedWhisperIdsRef = useRef<Set<string>>(new Set());

  // Online Multiplayer Social & Chat State
  const [remotePlayers, setRemotePlayers] = useState<RemotePlayerState[]>([]);
  const [chatMsgs, setChatMsgs] = useState<WarCityChatMsg[]>([]);
  const [chatChannel, setChatChannel] = useState<'global' | 'clan' | 'trade'>('global');
  const [chatInput, setChatInput] = useState('');
  const [quickSpeechInput, setQuickSpeechInput] = useState('');
  const [clanInput, setClanInput] = useState('');
  const [interactions, setInteractions] = useState<WarCityInteractionDoc[]>([]);
  const [selectedPlayer, setSelectedPlayer] = useState<RemotePlayerState | null>(null);
  const [whisperText, setWhisperText] = useState('');
  const [tradeCoins, setTradeCoins] = useState(0);
  const [tradeItemId, setTradeItemId] = useState<string>('');
  const [partyMembers, setPartyMembers] = useState<string[]>([]);
  const [onlineBanner, setOnlineBanner] = useState<string | null>(null);

  // USDT BEP-20 Tier Purchase, Withdrawals & Admin Panel State
  const [selectedTier, setSelectedTier] = useState<AccountTierLevel>(1);
  const [txHashInput, setTxHashInput] = useState('');
  const [receiptImage, setReceiptImage] = useState('');
  const [receiptBusy, setReceiptBusy] = useState(false);
  const [copiedWallet, setCopiedWallet] = useState(false);
  const [tierSuccessMsg, setTierSuccessMsg] = useState<string | null>(null);
  const [adminAccounts, setAdminAccounts] = useState<WarCityAccountDoc[]>([]);
  const [tierRequests, setTierRequests] = useState<WarCityTierRequestDoc[]>([]);
  const [withdrawals, setWithdrawals] = useState<WarCityWithdrawalDoc[]>([]);
  const [showWithdrawModal, setShowWithdrawModal] = useState(false);
  const [withdrawAmount, setWithdrawAmount] = useState(100);
  const [withdrawWallet, setWithdrawWallet] = useState('');
  const [withdrawBusy, setWithdrawBusy] = useState(false);
  const [withdrawMsg, setWithdrawMsg] = useState<string | null>(null);
  const [adminSearch, setAdminSearch] = useState('');
  const [previewReceipt, setPreviewReceipt] = useState<WarCityTierRequestDoc | null>(null);

  useEffect(() => {
    const coarse = window.matchMedia?.('(pointer: coarse)').matches || 'ontouchstart' in window;
    setIsTouchDevice(Boolean(coarse));

    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      deferredInstallRef.current = e as BeforeInstallPromptEvent;
      setCanInstallPwa(true);
    };
    window.addEventListener('beforeinstallprompt', onBeforeInstall);

    // Check if an APK binary has been placed in /public/warcity-online.apk
    if (!import.meta.env.VITE_APK_URL) {
      fetch('/warcity-online.apk', { method: 'HEAD' })
        .then((res) => {
          const ct = res.headers.get('content-type') || '';
          if (res.ok && !ct.includes('text/html')) {
            setDirectApkUrl('/warcity-online.apk');
          }
        })
        .catch(() => {});
    }

    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
    };
  }, []);

  useEffect(() => {
    const el = mountRef.current;
    if (!el) return;

    const handleOpenVendor = (vendor: TownVendorType) => {
      setDrawer(`shop_${vendor}` as DrawerTab);
    };

    const engine = new SurvivalEngine(
      el,
      (snapshot) => setHud(snapshot),
      handleOpenVendor,
      () => setWebglFailed(true),
      true,
      (remote) => setSelectedPlayer(remote),
      (cid) => setSelectedClass(cid),
      (target, damage, attackLabel) => {
        const curSession = sessionRef.current;
        const eng = engineRef.current;
        if (!curSession || curSession.isLocalFallback || !eng) return;
        const s = eng.exportSaveData();
        sendWarCityInteraction({
          fromName: s.playerName,
          fromLevel: s.level,
          fromKingdom: s.kingdom,
          toUid: target.uid,
          toName: target.name,
          type: 'pvp_hit',
          payloadText: attackLabel,
          damage,
        }).catch(() => {});
      },
    );
    let cloudSyncTimer: number | null = null;
    engine.setCloudPersistHook(() => {
      const curSession = sessionRef.current;
      if (!curSession || curSession.isLocalFallback) return;
      if (cloudSyncTimer !== null) window.clearTimeout(cloudSyncTimer);
      cloudSyncTimer = window.setTimeout(() => {
        cloudSyncTimer = null;
        const latestSession = sessionRef.current;
        if (!latestSession || latestSession.isLocalFallback) return;
        saveWarCityAccount(latestSession.uid, engine.exportSaveData(), latestSession.isAdmin).catch(
          () => {},
        );
      }, 450);
    });
    engineRef.current = engine;

    return () => {
      if (cloudSyncTimer !== null) window.clearTimeout(cloudSyncTimer);
      engine.dispose();
      engineRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!started) {
      engineRef.current?.setShowcaseViewMode(showcaseCamMode, showcasePanelOpen);
    }
  }, [started, showcaseCamMode, showcasePanelOpen]);

  const updateAppearance = (partial: Partial<CharacterAppearance>) => {
    setAppearance((prev) => {
      const next = { ...prev, ...partial };
      return next;
    });
    engineRef.current?.setAppearance(partial);
  };

  // Online Firestore presence & real-time subscriptions when signed into Firebase
  useEffect(() => {
    if (!started || !session || session.isLocalFallback || !hud) return;

    const mapId = hud.currentMap;
    const unsubPlayers = subscribeWarCityPlayers(mapId, (list) => {
      setRemotePlayers(list);
      engineRef.current?.syncRemotePlayers(list, session.uid);
    });

    return () => {
      unsubPlayers();
    };
  }, [started, session, hud?.currentMap]);

  useEffect(() => {
    if (!started || !session || session.isLocalFallback) return;

    const unsubMyAcct = subscribeMyWarCityAccount(session.uid, (acc) => {
      engineRef.current?.syncCloudAccountDoc(acc);
    });
    const unsubTierReqs = subscribeWarCityTierRequests(session.uid, session.isAdmin, (items) =>
      setTierRequests(items),
    );
    const unsubWithdrawals = subscribeWarCityWithdrawals(session.uid, session.isAdmin, (items) =>
      setWithdrawals(items),
    );
    const unsubAllAccts = subscribeAllWarCityAccounts(session.isAdmin, (accounts) =>
      setAdminAccounts(accounts),
    );
    const unsubChat = subscribeWarCityChat((msgs) => setChatMsgs(msgs));
    const unsubInt = subscribeWarCityInteractions(session.uid, (items) => {
      for (const item of items) {
        if (
          item.type === 'pvp_hit' &&
          item.status === 'pending' &&
          item.toUid === session.uid &&
          !processedPvpIdsRef.current.has(item.id)
        ) {
          processedPvpIdsRef.current.add(item.id);
          respondWarCityInteraction(item.id, 'accepted').catch(() => {});
          engineRef.current?.receivePvpHit(
            item.fromName,
            item.fromKingdom || 'tierra',
            item.damage || 15,
            item.payloadText || 'Ataque',
          );
        }
        if (
          item.type === 'trade' &&
          item.fromUid === session.uid &&
          (item.status === 'declined' || item.status === 'cancelled') &&
          !processedTradeRefundsRef.current.has(item.id)
        ) {
          processedTradeRefundsRef.current.add(item.id);
          engineRef.current?.applyTradeTransfer(
            item.offerCoins || 0,
            (item.offerItemId as ItemId) || undefined,
          );
          setOnlineBanner(`${item.toName} rechazó el comercio: tus Yuanes/ítems fueron devueltos.`);
        }
        if (
          item.type === 'whisper' &&
          item.status === 'pending' &&
          item.toUid === session.uid &&
          !processedWhisperIdsRef.current.has(item.id)
        ) {
          processedWhisperIdsRef.current.add(item.id);
          setOnlineBanner(`Privado de ${item.fromName}: "${item.payloadText || ''}"`);
        }
      }
      setInteractions(items);
    });

    return () => {
      unsubMyAcct();
      unsubTierReqs();
      unsubWithdrawals();
      unsubAllAccts();
      unsubChat();
      unsubInt();
    };
  }, [started, session]);

  useEffect(() => {
    engineRef.current?.setPartyCount(partyMembers.length + 1);
  }, [partyMembers.length]);

  // Publish player coordinates & save periodically to Firestore
  useEffect(() => {
    if (!started || !session || session.isLocalFallback) return;

    const pushPresence = () => {
      const eng = engineRef.current;
      if (!eng) return;
      const s = eng.exportSaveData();
      const sp = eng.getRecentSpeech();
      publishWarCityPresence(session.uid, {
        name: s.playerName,
        gender: s.gender,
        heroClass: s.heroClass,
        kingdom: s.kingdom,
        level: s.level,
        armorId: s.equippedArmor,
        weaponId: s.equippedWeapon,
        horseId: s.equippedHorse,
        isMounted: s.isMounted,
        mapId: s.currentMap,
        x: s.x,
        z: s.z,
        yOffset: s.isFlying ? 1.48 : 0,
        yaw: s.yaw,
        clanName: s.clanName,
        isAdmin: s.isAdmin,
        vipTier: s.vipTier || 'none',
        chatTitle: s.chatTitle || '',
        isFlying: s.isFlying,
        speechText: sp.text,
        speechAt: sp.at,
      }).catch(() => {});
    };

    const flushCloudSave = () => {
      const eng = engineRef.current;
      if (!eng) return;
      saveWarCityAccount(session.uid, eng.exportSaveData(), session.isAdmin).catch(() => {});
    };

    const onVisibilityChange = () => {
      if (document.visibilityState === 'hidden') flushCloudSave();
    };

    pushPresence();
    const presenceTimer = window.setInterval(pushPresence, 1100);
    const cloudSaveTimer = window.setInterval(flushCloudSave, 10000);
    window.addEventListener('pagehide', flushCloudSave);
    document.addEventListener('visibilitychange', onVisibilityChange);

    return () => {
      flushCloudSave();
      window.clearInterval(presenceTimer);
      window.clearInterval(cloudSaveTimer);
      window.removeEventListener('pagehide', flushCloudSave);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [started, session]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!started) return;
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;

      if (e.code === 'KeyB' || e.code === 'KeyI' || e.code === 'Tab') {
        e.preventDefault();
        setDrawer((prev) => {
          const next = prev === 'bag' ? null : 'bag';
          if (next) engineRef.current?.exitPointerLock();
          return next;
        });
      } else if (e.code === 'KeyK') {
        e.preventDefault();
        setDrawer((prev) => {
          const next = prev === 'skills' ? null : 'skills';
          if (next) engineRef.current?.exitPointerLock();
          return next;
        });
      } else if (e.code === 'KeyM') {
        e.preventDefault();
        setDrawer((prev) => {
          const next = prev === 'map' ? null : 'map';
          if (next) engineRef.current?.exitPointerLock();
          return next;
        });
      } else if (e.code === 'KeyC') {
        e.preventDefault();
        setDrawer((prev) => {
          const next = prev === 'social' ? null : 'social';
          if (next) engineRef.current?.exitPointerLock();
          return next;
        });
      } else if (e.code === 'Escape') {
        setDrawer(null);
        setSelectedPlayer(null);
        setConfirmReset(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [started]);

  const enterWorldWithSession = async (
    nextSession: WarCityAuthSession,
    forceFresh = false,
  ) => {
    const eng = engineRef.current;
    if (!eng) return;

    let cloudSave: PlayerProgressSave | null = null;
    if (!nextSession.isLocalFallback) {
      try {
        const acct = await loadWarCityAccount(nextSession.uid);
        if (acct?.saveJson) {
          cloudSave = JSON.parse(acct.saveJson) as PlayerProgressSave;
        }
      } catch {
        // Fallback to initial save if cloud read fails
      }
    }

    // Never allow stale browser localStorage (e.g. previous guest/Admin Nv.400) to bleed into a brand-new cloud account
    if (forceFresh || (!cloudSave && !nextSession.isLocalFallback)) {
      eng.resetNewGame();
    }

    eng.applyAccountProfile({
      playerName: cloudSave?.playerName || playerNameInput.trim() || nextSession.displayName,
      gender: cloudSave?.gender || selectedGender,
      heroClass: cloudSave?.heroClass || selectedClass,
      kingdom: cloudSave?.kingdom || selectedKingdom,
      appearance: cloudSave?.appearance || appearance,
      isAdmin: nextSession.isAdmin,
      savedData: cloudSave,
    });

    if (!nextSession.isLocalFallback) {
      saveWarCityAccount(nextSession.uid, eng.exportSaveData(), nextSession.isAdmin).catch(() => {});
    }

    setSession(nextSession);
    eng.startOrResume();
    setStarted(true);
    setConfirmReset(false);
  };

  const handleReceiptChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAuthError(null);
    setReceiptBusy(true);
    try {
      const compressed = await compressReceiptFile(file);
      setReceiptImage(compressed);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'No se pudo procesar el comprobante.');
    } finally {
      setReceiptBusy(false);
    }
  };

  const handleCopyBep20Wallet = async () => {
    try {
      await navigator.clipboard.writeText(BEP20_WALLET_ADDRESS);
      setCopiedWallet(true);
      window.setTimeout(() => setCopiedWallet(false), 2400);
    } catch {
      setCopiedWallet(false);
    }
  };

  const handleEmailAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setTierSuccessMsg(null);
    const cleanEmail = emailInput.trim();
    const cleanPass = passwordInput.trim();
    const cleanName = playerNameInput.trim();

    if (authTab === 'register' && cleanName.length < 2) {
      setAuthError('Escribe un nombre de personaje (mínimo 2 letras).');
      return;
    }
    if (!cleanEmail || !cleanEmail.includes('@')) {
      setAuthError('Ingresa un correo electrónico válido.');
      return;
    }
    if (cleanPass.length < 6) {
      setAuthError('La contraseña debe tener al menos 6 caracteres.');
      return;
    }
    if (authTab === 'register' && selectedTier !== 1 && !receiptImage) {
      setAuthError(
        `Adjunta la captura del comprobante USDT BEP-20 para solicitar Nivel ${selectedTier}.`,
      );
      return;
    }

    setAuthBusy(true);
    try {
      const nextSession =
        authTab === 'register'
          ? await registerWarCityEmailAccount(cleanEmail, cleanPass, cleanName)
          : await loginWarCityEmailAccount(cleanEmail, cleanPass);
      await enterWorldWithSession(nextSession, authTab === 'register');

      if (authTab === 'register' && selectedTier !== 1 && receiptImage) {
        const pkg = ACCOUNT_TIER_PACKAGES.find((p) => p.level === selectedTier);
        if (pkg && pkg.priceUsdt > 0) {
          await createWarCityTierRequest({
            playerName: cleanName,
            email: cleanEmail,
            heroClass: selectedClass,
            requestedLevel: pkg.level as 100 | 200 | 300 | 400,
            priceUsdt: pkg.priceUsdt as 10 | 20 | 30 | 35 | 40 | 50,
            txHash: txHashInput,
            receiptImage,
          });
          setOnlineBanner(
            `Comprobante enviado (${pkg.label}). El Administrador activará tu nivel al verificarlo.`,
          );
          setReceiptImage('');
          setTxHashInput('');
          setSelectedTier(1);
        }
      }
    } catch (err) {
      setAuthError(getFriendlyAuthError(err));
    } finally {
      setAuthBusy(false);
    }
  };

  const handleGoogleEnter = async () => {
    setAuthError(null);
    setAuthBusy(true);
    try {
      const nextSession = await loginWarCityGoogleAccount();
      await enterWorldWithSession(nextSession);
    } catch (err) {
      setAuthError(getFriendlyAuthError(err));
    } finally {
      setAuthBusy(false);
    }
  };

  const handleAdminEnter = async () => {
    setAuthError(null);
    setAuthBusy(true);
    try {
      const nextSession = await loginWarCityAdminAccount();
      await enterWorldWithSession(nextSession);
    } catch (err) {
      const msg = err instanceof Error ? err.message : getFriendlyAuthError(err);
      setAuthError(msg);
    } finally {
      setAuthBusy(false);
    }
  };

  const handleGuestStart = async (fresh = false) => {
    const guestSession: WarCityAuthSession = {
      uid: `local_${Date.now()}`,
      email: null,
      displayName: playerNameInput.trim() || 'Guerrero',
      isAdmin: false,
      emailVerified: false,
      isLocalFallback: true,
    };
    await enterWorldWithSession(guestSession, fresh);
  };

  const handleLogout = async () => {
    const eng = engineRef.current;
    if (eng && session && !session.isLocalFallback) {
      await saveWarCityAccount(session.uid, eng.exportSaveData(), session.isAdmin).catch(() => {});
    }
    await logoutWarCityAccount().catch(() => {});
    eng?.showCreationShowcase();
    setStarted(false);
    setDrawer(null);
    setSelectedPlayer(null);
    setSession(null);
  };

  const toggleGraphicsQuality = () => {
    const next = graphicsQuality === 'ultra' ? 'hd' : 'ultra';
    setGraphicsQuality(next);
    engineRef.current?.setGraphicsQuality(next);
  };

  const handleSendChat = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = chatInput.trim();
    if (!clean || !hud) return;
    engineRef.current?.showPlayerSpeechBubble(clean);
    setChatInput('');
    if (!session || session.isLocalFallback) {
      setOnlineBanner('Burbuja mostrada arriba del personaje (inicia sesión online para chat global).');
      return;
    }
    await sendWarCityChat(
      hud.playerName,
      hud.level,
      hud.kingdom,
      hud.clanName,
      chatChannel,
      clean,
      hud.chatTitle,
    );
  };

  const handleQuickSpeechSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = quickSpeechInput.trim();
    if (!clean || !hud) return;
    engineRef.current?.showPlayerSpeechBubble(clean);
    setQuickSpeechInput('');
    if (session && !session.isLocalFallback) {
      await sendWarCityChat(
        hud.playerName,
        hud.level,
        hud.kingdom,
        hud.clanName,
        'global',
        clean,
        hud.chatTitle,
      ).catch(() => {});
    }
  };

  const handleWithdrawSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!hud) return;
    setWithdrawMsg(null);
    if (!session || session.isLocalFallback) {
      setWithdrawMsg('Inicia sesión con tu cuenta online para solicitar retiros.');
      return;
    }
    const cleanAmount = Math.round(withdrawAmount);
    if (cleanAmount < 100) {
      setWithdrawMsg('El retiro mínimo es de 100 Yuanes.');
      return;
    }
    if (cleanAmount > hud.coins) {
      setWithdrawMsg(`Saldo insuficiente (tienes ${hud.coins} Yuanes).`);
      return;
    }
    const cleanWallet = withdrawWallet.trim();
    if (cleanWallet.length < 8) {
      setWithdrawMsg('Ingresa una billetera BEP-20 o cuenta válida (mín. 8 caracteres).');
      return;
    }
    setWithdrawBusy(true);
    try {
      const ok = engineRef.current?.spendYuanes(
        cleanAmount,
        `Solicitud de retiro enviada: -${cleanAmount} Yuanes`,
      );
      if (!ok) {
        setWithdrawMsg('No se pudo descontar los Yuanes.');
        return;
      }
      try {
        await createWarCityWithdrawal({
          playerName: hud.playerName,
          email: session.email || '',
          amountYuanes: cleanAmount,
          walletAddress: cleanWallet,
        });
      } catch (writeErr) {
        engineRef.current?.refundYuanes(cleanAmount, 'Error al registrar retiro · Yuanes devueltos');
        throw writeErr;
      }
      setWithdrawMsg(`¡Solicitud de retiro de ${cleanAmount} Yuanes enviada al Administrador!`);
      setWithdrawWallet('');
    } catch (err) {
      setWithdrawMsg(err instanceof Error ? err.message : 'Error al enviar retiro.');
    } finally {
      setWithdrawBusy(false);
    }
  };

  const handleSendInteraction = async (type: InteractionType) => {
    if (!selectedPlayer || !hud) return;
    if (!session || session.isLocalFallback) {
      setOnlineBanner('Inicia sesión online para enviar Party, Duelo, Clan, Privado o Comercio.');
      return;
    }
    const cleanCoins = type === 'trade' ? Math.max(0, Math.round(tradeCoins)) : 0;
    const cleanItem = type === 'trade' ? (tradeItemId as ItemId | '') : '';
    if (type === 'trade') {
      if (cleanCoins <= 0 && !cleanItem) {
        setOnlineBanner('Ingresa una cantidad de Yuanes o elige un ítem para comerciar.');
        return;
      }
      if (cleanCoins > hud.coins) {
        setOnlineBanner(`No tienes suficientes Yuanes (${hud.coins} Y disponibles).`);
        return;
      }
      if (cleanItem && getQty(cleanItem) <= 0) {
        setOnlineBanner('No tienes ese ítem en tu mochila.');
        return;
      }
      // Escrow items/Yuanes from sender immediately so trade is fair (refunded if declined)
      engineRef.current?.applyTradeTransfer(-cleanCoins, undefined, cleanItem || undefined);
    }

    try {
      await sendWarCityInteraction({
        fromName: hud.playerName,
        fromLevel: hud.level,
        fromKingdom: hud.kingdom,
        toUid: selectedPlayer.uid,
        toName: selectedPlayer.name,
        type,
        payloadText:
          type === 'whisper'
            ? whisperText || '¡Hola guerrero!'
            : type === 'clan'
              ? hud.clanName || 'Orden de WarCity'
              : '',
        offerCoins: cleanCoins,
        offerItemId: cleanItem,
      });
    } catch {
      if (type === 'trade') {
        engineRef.current?.applyTradeTransfer(cleanCoins, cleanItem || undefined);
      }
      setOnlineBanner('No se pudo enviar la interacción online. Reintenta en un momento.');
      return;
    }
    setWhisperText('');
    setTradeCoins(0);
    setTradeItemId('');
    setOnlineBanner(
      type === 'trade'
        ? `Oferta de comercio (${cleanCoins} Y${cleanItem ? ` + ${ITEM_CATALOG[cleanItem]?.shortName}` : ''}) enviada a ${selectedPlayer.name}.`
        : type === 'whisper'
          ? `Mensaje privado enviado a ${selectedPlayer.name}.`
          : `Solicitud (${type}) enviada a ${selectedPlayer.name}.`,
    );
    setSelectedPlayer(null);
  };

  const handleRespondInteraction = async (
    item: WarCityInteractionDoc,
    status: 'accepted' | 'declined',
  ) => {
    await respondWarCityInteraction(item.id, status);
    if (status === 'accepted') {
      if (item.type === 'party') {
        setPartyMembers((prev) => Array.from(new Set([...prev, item.fromName])));
        setOnlineBanner(`Te uniste a la Party con ${item.fromName}`);
      } else if (item.type === 'clan' && item.payloadText) {
        engineRef.current?.setClanName(item.payloadText, false);
        setOnlineBanner(`Ahora perteneces al clan <${item.payloadText}>`);
      } else if (item.type === 'trade') {
        engineRef.current?.applyTradeTransfer(
          item.offerCoins || 0,
          (item.offerItemId as ItemId) || undefined,
        );
        setOnlineBanner(
          `Comercio completado con ${item.fromName}: +${item.offerCoins || 0} Y${item.offerItemId ? ` + ${ITEM_CATALOG[item.offerItemId as ItemId]?.shortName || item.offerItemId}` : ''}`,
        );
      } else if (item.type === 'duel') {
        setOnlineBanner(`¡Duelo aceptado contra ${item.fromName}!`);
      } else if (item.type === 'whisper') {
        setOnlineBanner(`Mensaje privado leído de ${item.fromName}`);
      }
    }
  };

  const toggleMute = () => {
    const next = !muted;
    setMuted(next);
    engineRef.current?.setMuted(next);
  };

  const openDrawer = (tab: DrawerTab) => {
    setDrawer((prev) => {
      const next = prev === tab ? null : tab;
      if (next) engineRef.current?.exitPointerLock();
      return next;
    });
  };

  const getQty = (itemId: ItemId) => hud?.inventory.find((i) => i.itemId === itemId)?.qty ?? 0;

  const handleJoyStart = (e: React.TouchEvent) => {
    e.stopPropagation();
    if (joyTouchRef.current) return;
    const t = e.changedTouches[0];
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    joyTouchRef.current = { id: t.identifier, cx, cy };
    updateJoyFromTouch(t.clientX, t.clientY, cx, cy);
  };

  const handleJoyMove = (e: React.TouchEvent) => {
    e.stopPropagation();
    const ref = joyTouchRef.current;
    if (!ref) return;
    for (let i = 0; i < e.changedTouches.length; i++) {
      const t = e.changedTouches[i];
      if (t.identifier === ref.id) {
        updateJoyFromTouch(t.clientX, t.clientY, ref.cx, ref.cy);
      }
    }
  };

  const handleJoyEnd = (e: React.TouchEvent) => {
    e.stopPropagation();
    const ref = joyTouchRef.current;
    if (!ref) return;
    for (let i = 0; i < e.changedTouches.length; i++) {
      if (e.changedTouches[i].identifier === ref.id) {
        joyTouchRef.current = null;
        setJoyKnob({ x: 0, y: 0 });
        engineRef.current?.setVirtualMove(0, 0);
        engineRef.current?.setVirtualSprint(false);
      }
    }
  };

  const updateJoyFromTouch = (tx: number, ty: number, cx: number, cy: number) => {
    const maxR = 36;
    const dx = tx - cx;
    const dy = ty - cy;
    const dist = Math.hypot(dx, dy);
    const clamped = Math.min(dist, maxR);
    const ang = Math.atan2(dy, dx);
    const kx = Math.cos(ang) * clamped;
    const ky = Math.sin(ang) * clamped;
    setJoyKnob({ x: kx, y: ky });
    engineRef.current?.setVirtualMove(kx / maxR, -ky / maxR);
    engineRef.current?.setVirtualSprint(dist > maxR * 0.88);
  };

  const handleLookTouchStart = (e: React.TouchEvent) => {
    if (e.targetTouches.length >= 2) {
      const t0 = e.targetTouches[0];
      const t1 = e.targetTouches[1];
      pinchRef.current = {
        dist: Math.max(10, Math.hypot(t1.clientX - t0.clientX, t1.clientY - t0.clientY)),
        midX: (t0.clientX + t1.clientX) * 0.5,
        midY: (t0.clientY + t1.clientY) * 0.5,
      };
      lookTouchRef.current = null;
      return;
    }
    if (e.targetTouches.length === 1) {
      const t = e.targetTouches[0];
      pinchRef.current = null;
      lookTouchRef.current = {
        id: t.identifier,
        x: t.clientX,
        y: t.clientY,
        startX: t.clientX,
        startY: t.clientY,
        moved: false,
      };
    }
  };

  const handleLookTouchMove = (e: React.TouchEvent) => {
    if (e.targetTouches.length >= 2) {
      const t0 = e.targetTouches[0];
      const t1 = e.targetTouches[1];
      const dist = Math.max(10, Math.hypot(t1.clientX - t0.clientX, t1.clientY - t0.clientY));
      const midX = (t0.clientX + t1.clientX) * 0.5;
      const midY = (t0.clientY + t1.clientY) * 0.5;

      if (pinchRef.current) {
        const factor = pinchRef.current.dist / dist;
        engineRef.current?.scaleZoom(factor);
        engineRef.current?.addLookDelta(
          (midX - pinchRef.current.midX) * 0.65,
          (midY - pinchRef.current.midY) * 0.55,
        );
      }
      pinchRef.current = { dist, midX, midY };
      lookTouchRef.current = null;
      return;
    }

    const ref = lookTouchRef.current;
    if (!ref || e.targetTouches.length !== 1) return;
    const t = e.targetTouches[0];
    if (t.identifier === ref.id) {
      const dx = t.clientX - ref.x;
      const dy = t.clientY - ref.y;
      if (Math.hypot(t.clientX - ref.startX, t.clientY - ref.startY) > 7) {
        ref.moved = true;
      }
      engineRef.current?.addLookDelta(dx, dy);
      ref.x = t.clientX;
      ref.y = t.clientY;
    }
  };

  const handleLookTouchEnd = (e: React.TouchEvent) => {
    if (e.targetTouches.length < 2) {
      pinchRef.current = null;
    }
    const ref = lookTouchRef.current;
    if (e.targetTouches.length === 0) {
      if (ref && !ref.moved) {
        engineRef.current?.handleCanvasTap(ref.startX, ref.startY);
      }
      lookTouchRef.current = null;
    } else if (e.targetTouches.length === 1) {
      const t = e.targetTouches[0];
      lookTouchRef.current = {
        id: t.identifier,
        x: t.clientX,
        y: t.clientY,
        startX: t.clientX,
        startY: t.clientY,
        moved: true,
      };
    }
  };

  const handleInstallPwa = async () => {
    const promptEv = deferredInstallRef.current;
    if (!promptEv) return;
    await promptEv.prompt();
    const res = await promptEv.userChoice.catch(() => ({ outcome: 'dismissed' as const }));
    if (res.outcome === 'accepted') {
      deferredInstallRef.current = null;
      setCanInstallPwa(false);
    }
  };

  const handleDownloadLogoPng = () => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = 512;
      canvas.height = 512;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(img, 0, 0, 512, 512);
        canvas.toBlob((blob) => {
          if (!blob) return;
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = 'warcity-logo-512.png';
          document.body.appendChild(a);
          a.click();
          a.remove();
          URL.revokeObjectURL(url);
          setLogoDownloaded(true);
          window.setTimeout(() => setLogoDownloaded(false), 3000);
        }, 'image/png');
      }
    };
    img.src = warcityLogoImg;
  };

  const handleCopyGameUrl = async () => {
    const targetUrl =
      window.location.hostname.includes('vercel.app') ? window.location.origin : LIVE_WARCITY_URL;
    try {
      await navigator.clipboard.writeText(targetUrl);
      setCopiedGameUrl(true);
      window.setTimeout(() => setCopiedGameUrl(false), 2600);
    } catch {
      setCopiedGameUrl(false);
    }
  };

  if (webglFailed) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-[#0b090a] text-stone-200 p-6">
        <div className="max-w-md border border-rose-700/50 bg-[#151011] p-6 rounded-sm">
          <h1 className="font-display text-2xl font-bold text-amber-400">WARCITY: REINOS DE HIERRO</h1>
          <p className="mt-2 text-sm text-stone-300">
            Tu navegador no pudo inicializar WebGL. Activa la aceleración de hardware para jugar en 3D.
          </p>
        </div>
      </div>
    );
  }

  const isShopTab =
    drawer === 'shop_healer' ||
    drawer === 'shop_armorer' ||
    drawer === 'shop_skillmaster' ||
    drawer === 'shop_vault' ||
    drawer === 'shop_stable';

  const pendingIncoming = interactions.filter(
    (i) => session && i.toUid === session.uid && i.status === 'pending' && i.type !== 'pvp_hit',
  );

  const visiblePlayers = remotePlayers.filter((p) => !session || p.uid !== session.uid);

  return (
    <div
      className="relative w-full h-full overflow-hidden bg-[#0a0809] touch-none"
      onContextMenu={(e) => e.preventDefault()}
    >
      <div
        ref={mountRef}
        className="w-full h-full touch-none"
        onTouchStart={handleLookTouchStart}
        onTouchMove={handleLookTouchMove}
        onTouchEnd={handleLookTouchEnd}
        onTouchCancel={handleLookTouchEnd}
      />

      {/* FULL-SCREEN TOUCH CAMERA ORBIT + 2-FINGER PINCH-TO-ZOOM */}
      {isTouchDevice && !drawer && !selectedPlayer && !showApkModal && (
        <div
          className="fixed inset-0 z-[5] pointer-events-auto touch-none"
          onTouchStart={handleLookTouchStart}
          onTouchMove={handleLookTouchMove}
          onTouchEnd={handleLookTouchEnd}
          onTouchCancel={handleLookTouchEnd}
        />
      )}

      {/* WARCITY LANDING & ACCOUNT PORTAL */}
      {!started && (
        <div className="absolute inset-0 z-20 flex flex-col justify-between p-2 sm:p-4 pointer-events-none">
          {/* Top Bar */}
          <div className="w-full flex items-center justify-between gap-2 max-w-6xl mx-auto pointer-events-auto">
            <div className="flex items-center gap-2 px-2 py-1 bg-[#0e0a0b]/92 border border-rose-700/60 rounded-sm min-w-0">
              <img
                src={warcityLogoImg}
                alt="WARCITY Logo"
                className="w-7 h-7 sm:w-8 sm:h-8 rounded-sm border border-amber-500/60 object-cover shrink-0"
              />
              <div className="min-w-0">
                <span className="text-[10px] sm:text-[11px] font-mono tracking-wider uppercase text-amber-300 font-bold truncate block">
                  WARCITY // REINOS DE HIERRO
                </span>
                <span className="text-[9px] font-mono text-stone-400 hidden sm:block">
                  Toca un PJ · Arrastra para rotar · Pellizca para zoom
                </span>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => setShowApkModal(true)}
                className="px-2 sm:px-2.5 py-1.5 bg-amber-600 hover:bg-amber-500 text-stone-950 rounded-sm text-[10px] sm:text-[11px] font-display font-bold uppercase flex items-center gap-1 cursor-pointer shadow"
                title="Descargar APK / Instalar en Android"
              >
                <Smartphone className="w-3.5 h-3.5" />
                <span>APK</span>
              </button>
              <button
                type="button"
                onClick={toggleGraphicsQuality}
                className="px-2 py-1.5 bg-[#0e0a0b]/92 border border-sky-500/50 hover:border-sky-400 rounded-sm text-[10px] font-mono font-bold text-sky-300 cursor-pointer"
                title="Cambiar resolución gráfica HD / Ultra"
              >
                {graphicsQuality === 'ultra' ? 'ULTRA' : 'HD'}
              </button>
              <button
                type="button"
                onClick={toggleMute}
                className="p-1.5 bg-[#0e0a0b]/92 border border-stone-700 hover:border-amber-500/50 rounded-sm text-stone-200 cursor-pointer"
              >
                {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Left-Side Miniature Hero Selector Strip (Clear 3D View in Center!) */}
          <div className="flex items-start justify-start pointer-events-none my-auto">
            <div className="bg-[#0d0a0b]/92 border border-rose-700/55 p-1.5 rounded-sm flex flex-col gap-1 pointer-events-auto shadow-xl max-w-[116px] sm:max-w-[132px]">
              <div className="text-[8px] sm:text-[9px] font-mono uppercase text-amber-300/90 px-1 font-bold tracking-wider">
                Elegir Héroe
              </div>
              {HERO_CLASS_ORDER.map((cid) => {
                const cls = HERO_CLASSES[cid];
                const active = selectedClass === cid;
                return (
                  <button
                    key={cid}
                    type="button"
                    onClick={() => {
                      setSelectedClass(cid);
                      engineRef.current?.setHeroClass(cid);
                      if (showcaseCamMode === 'lineup') setShowcaseCamMode('focused');
                    }}
                    className={`px-1.5 py-1 rounded-sm border text-left flex items-center gap-1.5 cursor-pointer transition-colors ${
                      active
                        ? 'bg-amber-600/25 border-amber-400 text-amber-200'
                        : 'bg-stone-900/90 border-stone-800 text-stone-300 hover:border-stone-600'
                    }`}
                  >
                    <span
                      className="w-2.5 h-6 rounded-sm shrink-0 border border-white/20"
                      style={{ backgroundColor: cls.accentHex }}
                    />
                    <div className="min-w-0">
                      <div className="font-display font-bold text-[10px] sm:text-[11px] leading-tight truncate">
                        {cls.name}
                      </div>
                      <div className="text-[8px] font-mono text-stone-400 leading-tight truncate">
                        {cls.title.split(' ')[0]}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Bottom Showcase Dock (Unobstructed 3D stage above!) */}
          <div className="flex flex-col md:flex-row md:items-end justify-end md:justify-between gap-2 max-w-6xl w-full mx-auto min-h-0">
            {/* Compact Camera & Visibility Toolbar */}
            <div className="w-full md:w-auto md:order-2 flex flex-col items-stretch md:items-end gap-1.5 pointer-events-none">
              <div className="flex items-center justify-between md:justify-end gap-1.5 pointer-events-auto">
                <div className="flex items-center gap-1 bg-[#0e0a0b]/92 border border-stone-700/80 p-1 rounded-sm">
                  <button
                    type="button"
                    onClick={() => setShowcaseCamMode('focused')}
                    className={`px-2 py-1 rounded-sm text-[10px] font-mono font-bold uppercase cursor-pointer ${
                      showcaseCamMode === 'focused'
                        ? 'bg-amber-600 text-stone-950'
                        : 'bg-stone-900 text-amber-200 hover:bg-stone-800'
                    }`}
                  >
                    Centrar PJ
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowcaseCamMode('closeup')}
                    className={`px-2 py-1 rounded-sm text-[10px] font-mono font-bold uppercase flex items-center gap-1 cursor-pointer ${
                      showcaseCamMode === 'closeup'
                        ? 'bg-amber-600 text-stone-950'
                        : 'bg-stone-900 text-amber-200 hover:bg-stone-800'
                    }`}
                  >
                    <Eye className="w-3 h-3" />
                    <span>Rostro</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowcaseCamMode('lineup')}
                    className={`px-2 py-1 rounded-sm text-[10px] font-mono font-bold uppercase cursor-pointer ${
                      showcaseCamMode === 'lineup'
                        ? 'bg-amber-600 text-stone-950'
                        : 'bg-stone-900 text-amber-200 hover:bg-stone-800'
                    }`}
                  >
                    Ver 6 PJ
                  </button>
                  <button
                    type="button"
                    onClick={() => engineRef.current?.zoomBy(-0.7)}
                    className="p-1 bg-stone-900 hover:bg-stone-800 border border-stone-700 text-stone-200 rounded-sm cursor-pointer"
                    title="Acercar cámara"
                  >
                    <ZoomIn className="w-3.5 h-3.5 text-amber-300" />
                  </button>
                  <button
                    type="button"
                    onClick={() => engineRef.current?.resetCameraBehindPlayer()}
                    className="p-1 bg-stone-900 hover:bg-stone-800 border border-stone-700 text-stone-200 rounded-sm cursor-pointer"
                    title="Centrar vista"
                  >
                    <RotateCcw className="w-3.5 h-3.5 text-emerald-300" />
                  </button>
                  <button
                    type="button"
                    onClick={() => engineRef.current?.zoomBy(0.7)}
                    className="p-1 bg-stone-900 hover:bg-stone-800 border border-stone-700 text-stone-200 rounded-sm cursor-pointer"
                    title="Alejar cámara"
                  >
                    <ZoomOut className="w-3.5 h-3.5 text-sky-300" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setShowcasePanelOpen((open) => !open)}
                  className="px-2.5 py-1.5 bg-[#0e0a0b]/95 border border-amber-500/70 hover:border-amber-400 text-amber-200 rounded-sm text-[10px] font-mono font-bold uppercase flex items-center gap-1 cursor-pointer shadow"
                >
                  {showcasePanelOpen ? (
                    <>
                      <ChevronDown className="w-3.5 h-3.5" />
                      <span>Ocultar Cuadro</span>
                    </>
                  ) : (
                    <>
                      <ChevronUp className="w-3.5 h-3.5" />
                      <span>Mostrar Cuadro</span>
                    </>
                  )}
                </button>
              </div>

              {!showcasePanelOpen && (
                <div className="w-full md:w-[440px] bg-[#0d0a0b]/92 border border-rose-700/60 p-2 rounded-sm flex items-center justify-between gap-2 pointer-events-auto shadow-xl">
                  <div className="flex flex-wrap items-center gap-1 min-w-0">
                    {HERO_CLASS_ORDER.map((cid) => {
                      const cls = HERO_CLASSES[cid];
                      const active = selectedClass === cid;
                      return (
                        <button
                          key={cid}
                          type="button"
                          onClick={() => {
                            setSelectedClass(cid);
                            engineRef.current?.setHeroClass(cid);
                          }}
                          className={`px-2 py-1 text-[10px] font-display font-bold uppercase rounded-sm border cursor-pointer ${
                            active
                              ? 'bg-amber-600 border-amber-400 text-stone-950'
                              : 'bg-stone-900 border-stone-800 text-stone-300'
                          }`}
                        >
                          {cls.name}
                        </button>
                      );
                    })}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setShowcaseTab('account');
                      setShowcasePanelOpen(true);
                    }}
                    className="px-2.5 py-1 bg-rose-700 hover:bg-rose-600 text-white text-[10px] font-display font-bold uppercase rounded-sm shrink-0 cursor-pointer"
                  >
                    Entrar
                  </button>
                </div>
              )}
            </div>

            {/* Expandable Compact Character & Login Dock */}
            {showcasePanelOpen && (
              <div className="md:order-1 md:max-w-[420px] w-full max-h-[41vh] sm:max-h-[46vh] md:max-h-[78vh] overflow-y-auto scrollbar-thin bg-[#0d0a0b]/94 border border-rose-700/60 p-2.5 sm:p-3.5 rounded-sm shadow-2xl pointer-events-auto">
                {/* Compact Header + 3 Navigation Tabs */}
                <div className="flex items-center justify-between gap-2 border-b border-stone-800 pb-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <img
                      src={warcityLogoImg}
                      alt="Emblema WARCITY"
                      className="w-7 h-7 sm:w-8 sm:h-8 rounded-sm border border-amber-500/70 object-cover shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <h1 className="font-display text-base sm:text-lg font-bold tracking-tight text-amber-400 leading-none">
                          WARCITY
                        </h1>
                        <span className="text-[9px] font-mono px-1.5 py-0.5 bg-stone-900 border border-stone-700 text-stone-300 rounded-sm">
                          Nv.1–400
                        </span>
                      </div>
                      <div className="text-[9px] font-mono text-stone-400 truncate mt-0.5">
                        {HERO_CLASSES[selectedClass].name} · {KINGDOMS[selectedKingdom].shortName} ·{' '}
                        {FACE_STYLES.find((f) => f.id === appearance.faceStyle)?.name || 'Noble'}
                      </div>
                    </div>
                  </div>
                  <div className="text-[9px] font-mono text-amber-300 uppercase shrink-0 hidden sm:block">
                    HD 3D
                  </div>
                </div>

                {/* Main 3 Tabs */}
                <div className="grid grid-cols-3 gap-1 mt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setShowcaseTab('hero');
                      setShowcaseCamMode('focused');
                    }}
                    className={`py-1.5 px-1.5 text-[10px] sm:text-[11px] font-display font-bold uppercase rounded-sm flex items-center justify-center gap-1 cursor-pointer ${
                      showcaseTab === 'hero'
                        ? 'bg-amber-600 text-stone-950'
                        : 'bg-stone-900 text-stone-300 hover:bg-stone-800'
                    }`}
                  >
                    <User className="w-3 h-3" />
                    <span>1. Héroe</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowcaseTab('style');
                      setShowcaseCamMode('closeup');
                    }}
                    className={`py-1.5 px-1.5 text-[10px] sm:text-[11px] font-display font-bold uppercase rounded-sm flex items-center justify-center gap-1 cursor-pointer ${
                      showcaseTab === 'style'
                        ? 'bg-amber-600 text-stone-950'
                        : 'bg-stone-900 text-stone-300 hover:bg-stone-800'
                    }`}
                  >
                    <Palette className="w-3 h-3" />
                    <span>2. Rostro/Pelo</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowcaseTab('account')}
                    className={`py-1.5 px-1.5 text-[10px] sm:text-[11px] font-display font-bold uppercase rounded-sm flex items-center justify-center gap-1 cursor-pointer ${
                      showcaseTab === 'account'
                        ? 'bg-rose-700 text-white'
                        : 'bg-stone-900 text-stone-300 hover:bg-stone-800'
                    }`}
                  >
                    <Crown className="w-3 h-3" />
                    <span>3. Entrar</span>
                  </button>
                </div>

                {/* TAB 1: NAME, CLASS, GENDER & REALM */}
                {showcaseTab === 'hero' && (
                  <div className="mt-2 space-y-2">
                    <div>
                      <div className="text-[10px] font-mono text-amber-300/90 mb-1 flex items-center justify-between">
                        <span>Nombre del Personaje:</span>
                        <span className="text-stone-400">Máx. 24 letras</span>
                      </div>
                      <input
                        type="text"
                        value={playerNameInput}
                        onChange={(e) => setPlayerNameInput(e.target.value)}
                        placeholder="Escribe el nombre de tu héroe..."
                        maxLength={24}
                        className="w-full px-2.5 py-1.5 bg-[#141112] border border-amber-500/45 focus:border-amber-400 rounded-sm text-xs text-stone-100 outline-none"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-1.5">
                      {(['male', 'female'] as Gender[]).map((g) => (
                        <button
                          key={g}
                          type="button"
                          onClick={() => {
                            setSelectedGender(g);
                            setAppearance((prev) => sanitizeAppearanceForGender(prev, g));
                            engineRef.current?.setGender(g);
                          }}
                          className={`py-1 px-2 border rounded-sm text-[10px] font-mono font-bold uppercase cursor-pointer ${
                            selectedGender === g
                              ? 'border-amber-400 bg-amber-950/40 text-amber-300'
                              : 'border-stone-800 bg-stone-900/80 text-stone-400'
                          }`}
                        >
                          {g === 'male' ? 'Hombre' : 'Mujer'}
                        </button>
                      ))}
                    </div>

                    <div>
                      <div className="text-[10px] font-mono text-stone-400 mb-1 flex items-center justify-between">
                        <span>Modelo / Clase (clic en 3D o aquí):</span>
                        <span className="text-amber-300 font-bold">
                          {HERO_CLASSES[selectedClass].title}
                        </span>
                      </div>
                      <div className="grid grid-cols-3 gap-1">
                        {HERO_CLASS_ORDER.map((cid) => {
                          const cls = HERO_CLASSES[cid];
                          const active = selectedClass === cid;
                          return (
                            <button
                              key={cid}
                              type="button"
                              onClick={() => {
                                setSelectedClass(cid);
                                engineRef.current?.setHeroClass(cid);
                              }}
                              className={`p-1.5 text-left border rounded-sm cursor-pointer transition-colors ${
                                active
                                  ? 'bg-stone-900 border-amber-400 text-stone-100'
                                  : 'bg-[#121010] border-stone-800 text-stone-400 hover:border-stone-600'
                              }`}
                            >
                              <div className="font-display font-bold text-[10px] sm:text-[11px] truncate">
                                {cls.name}
                              </div>
                              <div className="text-[8px] sm:text-[9px] font-mono text-stone-400 truncate">
                                {cls.bonusText}
                              </div>
                              <div
                                className="h-0.5 w-full mt-1 rounded-full"
                                style={{ backgroundColor: cls.accentHex }}
                              />
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div>
                      <div className="text-[10px] font-mono text-stone-400 mb-1 flex items-center justify-between gap-1">
                        <span>Reino Elemental:</span>
                        <span
                          className="font-bold truncate"
                          style={{ color: KINGDOMS[selectedKingdom].colorHex }}
                        >
                          {KINGDOMS[selectedKingdom].motto}
                        </span>
                      </div>
                      <div className="grid grid-cols-4 gap-1">
                        {(Object.keys(KINGDOMS) as KingdomId[]).map((kId) => {
                          const kDef = KINGDOMS[kId];
                          const active = selectedKingdom === kId;
                          return (
                            <button
                              key={kId}
                              type="button"
                              onClick={() => {
                                setSelectedKingdom(kId);
                                engineRef.current?.setKingdom(kId);
                              }}
                              className={`py-1 px-1 border rounded-sm text-center cursor-pointer transition-colors ${
                                active
                                  ? 'bg-stone-900 text-white font-bold'
                                  : 'bg-[#121010] border-stone-800 text-stone-400 hover:border-stone-600'
                              }`}
                              style={active ? { borderColor: kDef.colorHex } : undefined}
                            >
                              <div className="flex items-center justify-center gap-1 text-[10px] font-mono uppercase">
                                <span
                                  className="w-2 h-2 rounded-full shrink-0"
                                  style={{ backgroundColor: kDef.colorHex }}
                                />
                                <span>{kDef.shortName}</span>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-1.5 pt-0.5">
                      <button
                        type="button"
                        onClick={() => {
                          setShowcaseTab('style');
                          setShowcaseCamMode('closeup');
                        }}
                        className="py-1.5 px-2 bg-stone-900 hover:bg-stone-800 border border-amber-500/50 text-amber-200 text-[10px] font-display font-bold uppercase rounded-sm cursor-pointer"
                      >
                        Editar Rostro y Pelo →
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowcaseTab('account')}
                        className="py-1.5 px-2 bg-amber-600 hover:bg-amber-500 text-stone-950 text-[10px] font-display font-bold uppercase rounded-sm cursor-pointer"
                      >
                        Ir a Entrar →
                      </button>
                    </div>
                  </div>
                )}

                {/* TAB 2: FACE, HAIRSTYLE, SKIN, EYES & FACIAL DETAILS */}
                {showcaseTab === 'style' && (
                  <div className="mt-2 space-y-2">
                    {/* Face Structure / Facciones */}
                    <div>
                      <div className="text-[10px] font-mono text-stone-400 mb-1 flex items-center justify-between">
                        <span>Facciones y Rostro:</span>
                        <span className="text-amber-300 font-bold truncate ml-2">
                          {FACE_STYLES.find((f) => f.id === appearance.faceStyle)?.desc}
                        </span>
                      </div>
                      <div className="grid grid-cols-3 sm:grid-cols-6 gap-1">
                        {FACE_STYLES.filter((f) => f.gender === selectedGender).map((def) => {
                          const active = appearance.faceStyle === def.id;
                          return (
                            <button
                              key={def.id}
                              type="button"
                              onClick={() => updateAppearance({ faceStyle: def.id })}
                              className={`py-1 px-1 text-[9px] font-mono border rounded-sm cursor-pointer truncate ${
                                active
                                  ? 'bg-amber-600 border-amber-400 text-stone-950 font-bold'
                                  : 'bg-stone-900 border-stone-800 text-stone-300 hover:border-stone-600'
                              }`}
                            >
                              {def.name}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Hairstyles */}
                    <div>
                      <div className="text-[10px] font-mono text-stone-400 mb-1">
                        Peinados 3D ({selectedGender === 'female' ? 'Femeninos' : 'Masculinos'}):
                      </div>
                      <div className="grid grid-cols-3 gap-1">
                        {HAIR_STYLES.filter((h) => h.gender === selectedGender).map((def) => {
                          const active = appearance.hairStyle === def.id;
                          return (
                            <button
                              key={def.id}
                              type="button"
                              onClick={() => updateAppearance({ hairStyle: def.id })}
                              className={`py-1 px-1.5 text-[10px] font-mono border rounded-sm cursor-pointer truncate ${
                                active
                                  ? 'bg-amber-600 border-amber-400 text-stone-950 font-bold'
                                  : 'bg-stone-900 border-stone-800 text-stone-300 hover:border-stone-600'
                              }`}
                            >
                              {def.name}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Facial Details (Scars / Beard / Makeup) */}
                    <div>
                      <div className="text-[10px] font-mono text-stone-400 mb-1">
                        {selectedGender === 'female'
                          ? 'Cicatrices y Rasgos Femeninos:'
                          : 'Cicatrices, Pintura y Barba:'}
                      </div>
                      <div className="grid grid-cols-4 gap-1">
                        {FACIAL_DETAILS.filter(
                          (fd) => fd.gender === 'all' || fd.gender === selectedGender,
                        ).map((def) => {
                          const active = appearance.facialDetail === def.id;
                          return (
                            <button
                              key={def.id}
                              type="button"
                              onClick={() => updateAppearance({ facialDetail: def.id })}
                              className={`py-1 px-1 text-[9px] font-mono border rounded-sm cursor-pointer truncate ${
                                active
                                  ? 'bg-rose-700 border-rose-400 text-white font-bold'
                                  : 'bg-stone-900 border-stone-800 text-stone-300 hover:border-stone-600'
                              }`}
                            >
                              {def.name}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Skin, Hair & Eye Color Swatches */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-0.5">
                      <div>
                        <div className="text-[9px] font-mono text-stone-400 mb-1">Tono de Piel</div>
                        <div className="flex flex-wrap gap-1.5">
                          {SKIN_TONES.map((tone) => (
                            <button
                              key={tone.id}
                              type="button"
                              onClick={() => updateAppearance({ skinTone: tone.hex })}
                              title={tone.name}
                              className={`w-5 h-5 rounded-full border-2 cursor-pointer ${
                                appearance.skinTone === tone.hex
                                  ? 'border-amber-400 scale-110'
                                  : 'border-stone-700'
                              }`}
                              style={{ backgroundColor: tone.hex }}
                            />
                          ))}
                        </div>
                      </div>

                      <div>
                        <div className="text-[9px] font-mono text-stone-400 mb-1">Color de Pelo</div>
                        <div className="flex flex-wrap gap-1.5">
                          {HAIR_COLORS.map((hc) => (
                            <button
                              key={hc.id}
                              type="button"
                              onClick={() => updateAppearance({ hairColor: hc.hex })}
                              title={hc.name}
                              className={`w-5 h-5 rounded-full border-2 cursor-pointer ${
                                appearance.hairColor === hc.hex
                                  ? 'border-amber-400 scale-110'
                                  : 'border-stone-700'
                              }`}
                              style={{ backgroundColor: hc.hex }}
                            />
                          ))}
                        </div>
                      </div>

                      <div>
                        <div className="text-[9px] font-mono text-stone-400 mb-1">Color de Ojos</div>
                        <div className="flex flex-wrap gap-1.5">
                          {EYE_COLORS.map((ec) => (
                            <button
                              key={ec.id}
                              type="button"
                              onClick={() => updateAppearance({ eyeColor: ec.hex })}
                              title={ec.name}
                              className={`w-5 h-5 rounded-full border-2 cursor-pointer ${
                                appearance.eyeColor === ec.hex
                                  ? 'border-amber-400 scale-110'
                                  : 'border-stone-700'
                              }`}
                              style={{ backgroundColor: ec.hex }}
                            />
                          ))}
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setShowcaseTab('account');
                        setShowcaseCamMode('focused');
                      }}
                      className="w-full py-1.5 bg-amber-600 hover:bg-amber-500 text-stone-950 font-display font-bold uppercase text-[11px] rounded-sm cursor-pointer"
                    >
                      Listo · Entrar al Mundo →
                    </button>
                  </div>
                )}

                {/* TAB 3: ACCOUNT / LOGIN / REGISTER */}
                {showcaseTab === 'account' && (
                  <div className="mt-2">
                    <div className="grid grid-cols-2 gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setAuthTab('login');
                          setAuthError(null);
                        }}
                        className={`py-1.5 text-[11px] font-display font-bold uppercase rounded-sm cursor-pointer ${
                          authTab === 'login'
                            ? 'bg-rose-700 text-white'
                            : 'bg-stone-900 text-stone-400 hover:text-stone-200'
                        }`}
                      >
                        Cuenta Existente
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setAuthTab('register');
                          setAuthError(null);
                        }}
                        className={`py-1.5 text-[11px] font-display font-bold uppercase rounded-sm cursor-pointer ${
                          authTab === 'register'
                            ? 'bg-amber-600 text-stone-950'
                            : 'bg-stone-900 text-stone-400 hover:text-stone-200'
                        }`}
                      >
                        Registrar Cuenta
                      </button>
                    </div>

                    <form onSubmit={handleEmailAuthSubmit} className="mt-2 space-y-1.5">
                      {authTab === 'register' && (
                        <>
                          <input
                            type="text"
                            value={playerNameInput}
                            onChange={(e) => setPlayerNameInput(e.target.value)}
                            placeholder="Nombre de tu personaje"
                            maxLength={24}
                            className="w-full px-3 py-1.5 bg-[#141112] border border-stone-700 focus:border-amber-500 rounded-sm text-xs text-stone-100 outline-none"
                          />

                          {/* Selección de Pack / Nivel USDT BEP-20 */}
                          <div className="bg-stone-950/90 border border-stone-800 p-2 rounded-sm space-y-1.5">
                            <div className="flex items-center justify-between text-[10px] font-mono">
                              <span className="text-amber-300 font-bold uppercase">
                                Elige Pack de Personaje:
                              </span>
                              <span className="text-stone-400">BEP-20 (BSC)</span>
                            </div>
                            <div className="grid grid-cols-5 gap-1">
                              {ACCOUNT_TIER_PACKAGES.map((pkg) => {
                                const active = selectedTier === pkg.level;
                                return (
                                  <button
                                    key={pkg.level}
                                    type="button"
                                    onClick={() => {
                                      setSelectedTier(pkg.level);
                                      setAuthError(null);
                                    }}
                                    className={`py-1 px-1 border rounded-sm text-center cursor-pointer ${
                                      active
                                        ? 'bg-amber-600 border-amber-300 text-stone-950 font-bold'
                                        : 'bg-stone-900 border-stone-800 text-stone-300 hover:border-stone-600'
                                    }`}
                                  >
                                    <div className="text-[9px] font-display font-bold leading-tight truncate">
                                      {pkg.label.replace('Pack ', '')}
                                    </div>
                                    <div className="text-[9px] font-mono leading-tight">
                                      Nv.{pkg.level}
                                    </div>
                                    <div className="text-[8px] font-mono leading-tight opacity-90">
                                      {pkg.priceUsdt === 0 ? 'Gratis' : `${pkg.priceUsdt}$`}
                                    </div>
                                  </button>
                                );
                              })}
                            </div>

                            {(() => {
                              const activePkg = ACCOUNT_TIER_PACKAGES.find((p) => p.level === selectedTier);
                              if (!activePkg) return null;
                              return (
                                <div className="bg-stone-900/80 border border-amber-500/35 px-2 py-1.5 rounded-sm space-y-0.5">
                                  <div className="text-[10px] font-display font-bold text-amber-300 flex items-center justify-between">
                                    <span>
                                      {activePkg.label} (Nv.{activePkg.level})
                                    </span>
                                    <span className="font-mono text-emerald-300">
                                      {activePkg.priceUsdt === 0 ? 'GRATIS' : `${activePkg.priceUsdt} USDT`}
                                    </span>
                                  </div>
                                  <ul className="text-[9px] font-mono text-stone-300 space-y-0.5 leading-tight">
                                    {activePkg.perks.map((perk) => (
                                      <li key={perk}>• {perk}</li>
                                    ))}
                                  </ul>
                                </div>
                              );
                            })()}

                            {selectedTier !== 1 && (
                              <div className="border-t border-stone-800 pt-1.5 space-y-1.5">
                                <div className="flex items-center justify-between gap-1 text-[10px] font-mono text-emerald-300">
                                  <span>
                                    Enviar{' '}
                                    <strong>
                                      {ACCOUNT_TIER_PACKAGES.find((p) => p.level === selectedTier)?.priceUsdt} USDT
                                    </strong>{' '}
                                    (Red BEP-20):
                                  </span>
                                  <button
                                    type="button"
                                    onClick={handleCopyBep20Wallet}
                                    className="px-1.5 py-0.5 bg-stone-800 hover:bg-stone-700 text-amber-300 rounded-sm flex items-center gap-1 cursor-pointer"
                                  >
                                    {copiedWallet ? (
                                      <Check className="w-2.5 h-2.5 text-emerald-400" />
                                    ) : (
                                      <Copy className="w-2.5 h-2.5" />
                                    )}
                                    <span>{copiedWallet ? 'Copiado' : 'Copiar'}</span>
                                  </button>
                                </div>
                                <div className="px-2 py-1 bg-stone-900 border border-stone-700 rounded-sm font-mono text-[9px] text-amber-200 break-all select-all">
                                  {BEP20_WALLET_ADDRESS}
                                </div>
                                <input
                                  type="text"
                                  value={txHashInput}
                                  onChange={(e) => setTxHashInput(e.target.value)}
                                  placeholder="Hash Tx (opcional)"
                                  maxLength={120}
                                  className="w-full px-2 py-1 bg-[#141112] border border-stone-700 focus:border-amber-500 rounded-sm text-[10px] font-mono text-stone-100 outline-none"
                                />
                                <label className="flex items-center justify-between gap-2 px-2 py-1.5 bg-stone-900 hover:bg-stone-800 border border-dashed border-amber-500/70 rounded-sm text-[10px] font-mono text-amber-200 cursor-pointer">
                                  <span className="flex items-center gap-1.5 truncate">
                                    <Upload className="w-3.5 h-3.5 shrink-0 text-amber-400" />
                                    <span>
                                      {receiptBusy
                                        ? 'Procesando imagen...'
                                        : receiptImage
                                          ? 'Comprobante cargado ✓ (Cambiar)'
                                          : 'Cargar Comprobante de Pago'}
                                    </span>
                                  </span>
                                  {receiptImage && (
                                    <img
                                      src={receiptImage}
                                      alt="Comprobante"
                                      className="w-6 h-6 object-cover rounded-sm border border-emerald-400 shrink-0"
                                    />
                                  )}
                                  <input
                                    type="file"
                                    accept="image/*"
                                    onChange={handleReceiptChange}
                                    className="hidden"
                                  />
                                </label>
                              </div>
                            )}
                          </div>
                        </>
                      )}

                      <input
                        type="email"
                        value={emailInput}
                        onChange={(e) => setEmailInput(e.target.value)}
                        placeholder="Correo electrónico"
                        className="w-full px-3 py-1.5 bg-[#141112] border border-stone-700 focus:border-amber-500 rounded-sm text-xs text-stone-100 outline-none"
                      />
                      <input
                        type="password"
                        value={passwordInput}
                        onChange={(e) => setPasswordInput(e.target.value)}
                        placeholder="Contraseña (mín. 6 caracteres)"
                        className="w-full px-3 py-1.5 bg-[#141112] border border-stone-700 focus:border-amber-500 rounded-sm text-xs text-stone-100 outline-none"
                      />

                      {authError && (
                        <div className="p-2 bg-rose-950/75 border border-rose-500/70 text-rose-100 text-[11px] rounded-sm space-y-1.5">
                          <div>{authError}</div>
                          <div className="flex gap-1.5">
                            <button
                              type="button"
                              onClick={handleGoogleEnter}
                              className="flex-1 py-1 px-2 bg-stone-900 border border-stone-600 text-stone-100 text-[10px] font-mono rounded-sm cursor-pointer"
                            >
                              Entrar con Google
                            </button>
                            <button
                              type="button"
                              onClick={() => handleGuestStart(true)}
                              className="flex-1 py-1 px-2 bg-amber-600 text-stone-950 font-bold text-[10px] font-mono rounded-sm cursor-pointer"
                            >
                              Crear PJ Local
                            </button>
                          </div>
                        </div>
                      )}

                      {tierSuccessMsg && (
                        <div className="p-2 bg-emerald-950/75 border border-emerald-500/70 text-emerald-200 text-[11px] rounded-sm">
                          {tierSuccessMsg}
                        </div>
                      )}

                      <button
                        type="submit"
                        disabled={authBusy || receiptBusy}
                        className="w-full py-2 bg-amber-600 hover:bg-amber-500 disabled:opacity-60 text-stone-950 font-display font-bold uppercase tracking-wider text-xs rounded-sm cursor-pointer"
                      >
                        {authBusy
                          ? 'Conectando...'
                          : authTab === 'register'
                            ? selectedTier !== 1
                              ? `Subir Comprobante y Registrar (Nv.${selectedTier})`
                              : 'Registrar Cuenta y Entrar'
                            : 'Entrar a mi Cuenta'}
                      </button>
                    </form>

                    <div className="mt-1.5 space-y-1.5">
                      <div className="grid grid-cols-2 gap-1.5">
                        <button
                          type="button"
                          disabled={authBusy}
                          onClick={handleGoogleEnter}
                          className="py-1.5 px-2 bg-stone-900 hover:bg-stone-800 border border-stone-700 text-stone-200 text-[10px] font-mono uppercase rounded-sm cursor-pointer"
                        >
                          Entrar con Google
                        </button>
                        <button
                          type="button"
                          disabled={authBusy}
                          onClick={() => handleGuestStart(authTab === 'register')}
                          className="py-1.5 px-2 bg-stone-900 hover:bg-stone-800 border border-stone-700 text-amber-300 text-[10px] font-mono uppercase rounded-sm cursor-pointer"
                        >
                          {authTab === 'register'
                            ? 'Crear PJ Local'
                            : hasSave
                              ? 'Continuar Local'
                              : 'Modo Local'}
                        </button>
                      </div>

                      <button
                        type="button"
                        disabled={authBusy}
                        onClick={handleAdminEnter}
                        className="w-full py-1.5 px-3 bg-gradient-to-r from-rose-900/90 via-red-800/90 to-amber-800/90 hover:from-rose-800 hover:to-amber-700 border border-amber-400/70 text-amber-200 font-display font-bold uppercase tracking-wide text-[10px] sm:text-[11px] rounded-sm flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Crown className="w-3.5 h-3.5 text-amber-300" />
                        <span>Administrador</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ACTIVE GAMEPLAY HUD */}
      {started && hud && (
        <div className="absolute inset-0 z-10 pointer-events-none flex flex-col justify-between p-1.5 sm:p-3.5">
          {/* Top Bar (Clean non-overlapping responsive widths for 360px+ phones) */}
          <div className="flex items-start justify-between gap-1.5 sm:gap-2 w-full">
            {/* Top-Left Vitals Card */}
            <div className="w-[46%] min-w-0 max-w-[244px] sm:w-[244px] bg-[#0d0a0b]/90 border border-rose-800/45 p-1.5 sm:p-2.5 rounded-sm pointer-events-auto overflow-hidden">
              <div className="flex items-center justify-between gap-1 mb-1">
                <div className="flex items-center gap-1 min-w-0">
                  <span
                    className={`px-1 py-0.5 font-mono font-bold text-[9px] sm:text-[10px] rounded-sm shrink-0 ${
                      hud.isAdmin ? 'bg-rose-700 text-amber-200' : 'bg-amber-600 text-stone-950'
                    }`}
                  >
                    {hud.isAdmin ? `ADM ${hud.level}` : `NV.${hud.level}`}
                  </span>
                  {hud.chatTitle && !hud.isAdmin && (
                    <span className="px-1 py-0.5 bg-amber-500/20 border border-amber-400 text-amber-300 font-mono font-bold text-[8px] sm:text-[9px] rounded-sm shrink-0">
                      {hud.chatTitle}
                    </span>
                  )}
                  <span className="font-display font-bold text-[10px] sm:text-[11px] text-stone-100 truncate">
                    {hud.playerName}
                  </span>
                </div>
                <span className="font-mono text-[9px] sm:text-[10px] text-sky-300 shrink-0 tabular-nums">
                  DEF {hud.defense}
                </span>
              </div>

              <div className="flex items-center justify-between text-[9px] sm:text-[10px] font-mono mb-1 gap-1">
                <div className="flex items-center gap-1 shrink-0">
                  <span className="text-amber-300 flex items-center gap-0.5 font-bold tabular-nums">
                    <Coins className="w-2.5 h-2.5 sm:w-3 sm:h-3" /> {hud.coins} Y
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setWithdrawMsg(null);
                      setShowWithdrawModal(true);
                    }}
                    className="px-1 py-0.2 bg-emerald-700/80 hover:bg-emerald-600 border border-emerald-400/70 text-white font-mono font-bold text-[8px] sm:text-[9px] rounded-sm cursor-pointer"
                    title="Retirar Yuanes"
                  >
                    Retirar
                  </button>
                </div>
                <span
                  className="px-1 py-0.2 rounded-sm font-bold text-[8px] sm:text-[9px] border shrink-0"
                  style={{
                    color: KINGDOMS[hud.kingdom].colorHex,
                    borderColor: KINGDOMS[hud.kingdom].colorHex,
                  }}
                >
                  {KINGDOMS[hud.kingdom].shortName}
                </span>
                <span className="text-stone-400 truncate">
                  {hud.clanName ? `<${hud.clanName}>` : HERO_CLASSES[hud.heroClass].name}
                </span>
              </div>

              <div className="space-y-1">
                <div>
                  <div className="flex justify-between text-[10px] font-mono">
                    <span className="text-rose-400 flex items-center gap-0.5">
                      <Heart className="w-2.5 h-2.5" /> HP
                    </span>
                    <span className="text-stone-200">
                      {hud.hp}/{hud.maxHp}
                    </span>
                  </div>
                  <div className="h-1.5 bg-stone-900 rounded-sm overflow-hidden">
                    <div
                      className="h-full bg-rose-600 transition-all duration-150"
                      style={{ width: `${Math.max(0, (hud.hp / hud.maxHp) * 100)}%` }}
                    />
                  </div>
                </div>

                <div className="h-1 bg-stone-900 rounded-sm overflow-hidden">
                  <div
                    className="h-full bg-amber-500 transition-all duration-75"
                    style={{ width: `${Math.max(0, (hud.stamina / hud.maxStamina) * 100)}%` }}
                  />
                </div>

                <div className="grid grid-cols-3 gap-1 text-[9px] sm:text-[10px] font-mono pt-0.5">
                  <div className="bg-stone-900/90 px-1 py-0.5 rounded-sm flex items-center justify-between">
                    <Utensils className="w-2.5 h-2.5 text-orange-400" />
                    <span className={hud.hunger < 25 ? 'text-rose-400' : 'text-stone-200'}>{hud.hunger}%</span>
                  </div>
                  <div className="bg-stone-900/90 px-1 py-0.5 rounded-sm flex items-center justify-between">
                    <Droplets className="w-2.5 h-2.5 text-sky-400" />
                    <span className={hud.thirst < 25 ? 'text-rose-400' : 'text-stone-200'}>{hud.thirst}%</span>
                  </div>
                  <div className="bg-stone-900/90 px-1 py-0.5 rounded-sm flex items-center justify-between">
                    {hud.nearFire ? (
                      <Flame className="w-2.5 h-2.5 text-amber-400" />
                    ) : (
                      <Thermometer className="w-2.5 h-2.5 text-cyan-300" />
                    )}
                    <span className="text-stone-200">{hud.warmth}°</span>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 text-[9px] font-mono text-stone-400">
                  <span>XP</span>
                  <div className="flex-1 h-1 bg-stone-900">
                    <div
                      className="h-full bg-emerald-500"
                      style={{ width: `${Math.min(100, (hud.xp / hud.nextXp) * 100)}%` }}
                    />
                  </div>
                  {hud.skillPoints > 0 && (
                    <button
                      type="button"
                      onClick={() => openDrawer('skills')}
                      className="px-1 bg-emerald-600 text-stone-950 font-bold rounded-sm cursor-pointer"
                    >
                      +{hud.skillPoints}
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Center Target, World Boss, PvP 2x & Pending Interactions */}
            <div className="hidden md:flex flex-col items-center gap-1.5 max-w-sm pointer-events-auto">
              {hud.inPvpDoubleZone && (
                <div className="px-3 py-1 bg-rose-950/95 border border-rose-500 text-rose-200 text-[10px] font-mono font-bold uppercase rounded-sm flex items-center gap-1.5">
                  <ShieldAlert className="w-3.5 h-3.5 text-rose-400" />
                  <span>ZONA PVP 2X · BOTÍN, XP Y MONEDAS DOBLES</span>
                </div>
              )}

              {hud.worldBossHud ? (
                <div className="bg-[#180b0e]/94 border border-amber-500/70 px-3.5 py-1.5 rounded-sm min-w-[240px]">
                  <div className="flex items-center justify-between text-[11px] font-display font-bold text-amber-300 gap-2">
                    <span className="flex items-center gap-1 truncate">
                      <Crown className="w-3 h-3 text-rose-400 shrink-0" />
                      NV.{hud.worldBossHud.level} {hud.worldBossHud.name}
                    </span>
                    <span className="font-mono text-[10px] text-rose-200 shrink-0">
                      {hud.worldBossHud.hp}/{hud.worldBossHud.maxHp}
                    </span>
                  </div>
                  <div className="h-1.5 bg-stone-900 rounded-sm overflow-hidden mt-0.5">
                    <div
                      className="h-full bg-gradient-to-r from-rose-600 to-amber-500"
                      style={{
                        width: `${Math.max(0, (hud.worldBossHud.hp / hud.worldBossHud.maxHp) * 100)}%`,
                      }}
                    />
                  </div>
                </div>
              ) : (
                hud.worldBossSpawnIn > 0 && (
                  <div className="px-2.5 py-0.5 bg-[#0d0a0b]/85 border border-stone-700 text-stone-300 text-[10px] font-mono rounded-sm">
                    Jefe Mundial en {Math.ceil(hud.worldBossSpawnIn)}s
                  </div>
                )
              )}

              {(hud.weaponDurability < 20 || hud.armorDurability < 20) && (
                <div className="px-2.5 py-0.5 bg-amber-950/90 border border-amber-500/70 text-amber-200 text-[10px] font-mono rounded-sm">
                  ¡Equipo desgastado! Repara en el Herrero ({hud.weaponDurability}%/{hud.armorDurability}%)
                </div>
              )}

              {hud.targetEnemy && (
                <div className="bg-[#0d0a0b]/92 border border-rose-500/55 px-3.5 py-1.5 rounded-sm min-w-[230px]">
                  <div className="flex items-center justify-between text-xs font-display font-bold text-rose-300 mb-0.5 gap-2">
                    <span className="flex items-center gap-1">
                      {hud.targetEnemy.kingdom && (
                        <span
                          className="px-1 py-0.2 rounded-sm text-[9px] font-mono border"
                          style={{
                            color: KINGDOMS[hud.targetEnemy.kingdom].colorHex,
                            borderColor: KINGDOMS[hud.targetEnemy.kingdom].colorHex,
                          }}
                        >
                          {KINGDOMS[hud.targetEnemy.kingdom].shortName}
                        </span>
                      )}
                      NV.{hud.targetEnemy.level} {hud.targetEnemy.name}
                    </span>
                    <span className="font-mono text-[10px] text-stone-300">
                      {hud.targetEnemy.hp}/{hud.targetEnemy.maxHp}
                    </span>
                  </div>
                  <div className="h-1.5 bg-stone-900 rounded-sm overflow-hidden">
                    <div
                      className="h-full bg-rose-500"
                      style={{ width: `${Math.max(0, (hud.targetEnemy.hp / hud.targetEnemy.maxHp) * 100)}%` }}
                    />
                  </div>
                </div>
              )}

              {pendingIncoming.slice(0, 1).map((req) => (
                <div
                  key={req.id}
                  className="bg-[#151012]/95 border border-sky-400/70 px-3 py-2 rounded-sm text-xs flex items-center gap-2.5"
                >
                  <div className="min-w-0">
                    <div className="font-bold text-sky-300">
                      {req.fromName} (Nv.{req.fromLevel}) · {req.type.toUpperCase()}
                    </div>
                    {req.payloadText && <div className="text-[11px] text-stone-300">{req.payloadText}</div>}
                    {(req.offerCoins || req.offerItemId) && (
                      <div className="text-[10px] font-mono text-amber-300">
                        Oferta: {req.offerCoins || 0} Y{' '}
                        {req.offerItemId ? `+ ${ITEM_CATALOG[req.offerItemId as ItemId]?.shortName || req.offerItemId}` : ''}
                      </div>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRespondInteraction(req, 'accepted')}
                    className="px-2 py-1 bg-emerald-600 text-stone-950 font-bold rounded-sm cursor-pointer"
                  >
                    Aceptar
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRespondInteraction(req, 'declined')}
                    className="px-2 py-1 bg-stone-800 text-stone-300 rounded-sm cursor-pointer"
                  >
                    No
                  </button>
                </div>
              ))}
            </div>

            {/* Top-Right Minimap + WarCity Toolbar */}
            <div className="w-[52%] min-w-0 sm:w-auto sm:max-w-[325px] flex flex-col items-end gap-1 sm:gap-1.5 pointer-events-auto">
              <div className="w-full sm:w-auto flex items-start gap-1.5 bg-[#0d0a0b]/90 border border-stone-700/80 p-1 sm:p-1.5 rounded-sm overflow-hidden">
                <div className="text-right min-w-0 flex-1 pr-0.5">
                  <div className="flex items-center justify-end gap-1 text-[9px] sm:text-xs font-display font-bold uppercase text-stone-100 truncate">
                    <Compass className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-amber-400 shrink-0" />
                    <span className="truncate">{hud.sectorName}</span>
                  </div>
                  <div className="flex items-center justify-end gap-1 text-[8px] sm:text-[10px] font-mono text-stone-400">
                    {hud.isNight ? <Moon className="w-2.5 h-2.5 text-sky-400" /> : <Sun className="w-2.5 h-2.5 text-amber-400" />}
                    <span>
                      D{hud.dayCount} · {formatGameClock(hud.dayTime)}
                    </span>
                  </div>
                  <div className="mt-0.5 text-[8px] sm:text-[9px] font-mono text-amber-300/90 truncate">
                    {hud.activeQuest.title} ({hud.activeQuest.progress}/{hud.activeQuest.target})
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => openDrawer('map')}
                  className="shrink-0 border border-stone-600 hover:border-amber-400 rounded-sm overflow-hidden cursor-pointer"
                  title="Abrir Mapa Completo [M]"
                >
                  <div className="sm:hidden">
                    <RadarMapSvg hud={hud} size={52} />
                  </div>
                  <div className="hidden sm:block">
                    <RadarMapSvg hud={hud} size={70} />
                  </div>
                </button>
              </div>

              <div className="flex flex-wrap justify-end gap-1">
                {hud.equippedHorse !== 'none' && (
                  <button
                    type="button"
                    onClick={() => engineRef.current?.toggleMount()}
                    className={`px-2 py-1 border rounded-sm font-mono font-bold text-[10px] flex items-center gap-1 cursor-pointer ${
                      hud.isMounted
                        ? 'bg-emerald-500 border-emerald-300 text-stone-950'
                        : 'bg-[#0d0a0b]/90 border-emerald-500/60 text-emerald-300'
                    }`}
                    title="Montar / Desmontar Caballo [H]"
                  >
                    <span>{hud.isMounted ? 'Caballo' : 'Montar [H]'}</span>
                  </button>
                )}
                {hud.hasWingsUnlocked && (
                  <button
                    type="button"
                    onClick={() => engineRef.current?.toggleFlight()}
                    className={`px-2 py-1 border rounded-sm font-mono font-bold text-[10px] flex items-center gap-1 cursor-pointer ${
                      hud.isFlying
                        ? 'bg-amber-500 border-amber-300 text-stone-950'
                        : 'bg-[#0d0a0b]/90 border-amber-500/60 text-amber-300'
                    }`}
                    title="Volar y deslizarse [Y]"
                  >
                    <Feather className="w-3 h-3" /> {hud.isFlying ? 'Volando' : 'Volar'}
                  </button>
                )}
                {hud.isAdmin && (
                  <button
                    type="button"
                    onClick={() => openDrawer('admin')}
                    className="px-2 py-1 bg-rose-700 hover:bg-rose-600 border border-amber-400/70 text-amber-200 font-mono font-bold text-[10px] rounded-sm flex items-center gap-1 cursor-pointer"
                    title="Panel de Control Administrador"
                  >
                    <Crown className="w-3 h-3" /> Admin
                  </button>
                )}
                {(hud.inTown || hud.isAdmin) && (
                  <button
                    type="button"
                    onClick={() => openDrawer('shop_vault')}
                    className="px-2 py-1 bg-amber-600 hover:bg-amber-500 text-stone-950 font-mono font-bold text-[10px] rounded-sm flex items-center gap-1 cursor-pointer"
                  >
                    <Archive className="w-3 h-3" /> Baúl
                  </button>
                )}
                {hud.inTown && (
                  <button
                    type="button"
                    onClick={() => openDrawer('shop_armorer')}
                    className="px-2 py-1 bg-emerald-600 hover:bg-emerald-500 text-stone-950 font-mono font-bold text-[10px] rounded-sm flex items-center gap-1 cursor-pointer"
                  >
                    <Store className="w-3 h-3" /> Tiendas
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => openDrawer('contracts')}
                  className="px-2 py-1 bg-[#0d0a0b]/90 border border-amber-500/50 hover:border-amber-400 text-amber-300 font-mono text-[10px] rounded-sm flex items-center gap-1 cursor-pointer"
                  title="Contratos Diarios"
                >
                  <Award className="w-3 h-3" />
                  <span>
                    {hud.dailyContracts.filter((c) => c.progress >= c.target && !c.claimed).length > 0
                      ? '!'
                      : 'Retos'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => openDrawer('social')}
                  className="px-2 py-1 bg-[#0d0a0b]/90 border border-sky-500/50 hover:border-sky-400 text-sky-300 font-mono text-[10px] rounded-sm flex items-center gap-1 cursor-pointer"
                  title="Online, Chat, Party y Comercio [C]"
                >
                  <Users className="w-3 h-3" />
                  <span>{visiblePlayers.length}</span>
                  {pendingIncoming.length > 0 && (
                    <span className="px-1 bg-rose-600 text-white rounded-sm">{pendingIncoming.length}</span>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => openDrawer('map')}
                  className="p-1.5 bg-[#0d0a0b]/88 border border-stone-700 hover:border-amber-500/60 rounded-sm text-stone-200 cursor-pointer"
                  title="Mapa [M]"
                >
                  <MapIcon className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => openDrawer('bag')}
                  className="p-1.5 bg-[#0d0a0b]/88 border border-stone-700 hover:border-amber-500/60 rounded-sm text-stone-200 cursor-pointer"
                  title="Mochila [B]"
                >
                  <Backpack className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => openDrawer('craft')}
                  className="p-1.5 bg-[#0d0a0b]/88 border border-stone-700 hover:border-amber-500/60 rounded-sm text-stone-200 cursor-pointer"
                  title="Crafteo"
                >
                  <Hammer className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => openDrawer('skills')}
                  className="p-1.5 bg-[#0d0a0b]/88 border border-stone-700 hover:border-amber-500/60 rounded-sm text-stone-200 cursor-pointer"
                  title="Habilidades [K]"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                </button>
                {!isTouchDevice && (
                  <button
                    type="button"
                    onClick={() => engineRef.current?.requestPointerLock()}
                    className={`p-1.5 border rounded-sm cursor-pointer ${
                      hud.isPointerLocked
                        ? 'bg-emerald-700 border-emerald-400 text-white'
                        : 'bg-[#0d0a0b]/88 border-stone-700 text-stone-300'
                    }`}
                    title="Fijar ratón"
                  >
                    <MousePointerClick className="w-3.5 h-3.5" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={toggleGraphicsQuality}
                  className="px-1.5 py-1 bg-[#0d0a0b]/88 border border-sky-500/45 hover:border-sky-400 rounded-sm text-[10px] font-mono font-bold text-sky-300 cursor-pointer"
                  title="Calidad gráfica HD / Ultra"
                >
                  {graphicsQuality === 'ultra' ? 'ULTRA' : 'HD'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowApkModal(true)}
                  className="px-1.5 py-1 bg-amber-600 hover:bg-amber-500 text-stone-950 rounded-sm text-[10px] font-mono font-bold flex items-center gap-0.5 cursor-pointer"
                  title="Descargar APK Android"
                >
                  <Smartphone className="w-3 h-3" />
                  <span>APK</span>
                </button>
                <button
                  type="button"
                  onClick={toggleMute}
                  className="p-1.5 bg-[#0d0a0b]/88 border border-stone-700 rounded-sm text-stone-300 cursor-pointer"
                >
                  {muted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset((v) => !v)}
                  className="p-1.5 bg-[#0d0a0b]/88 border border-stone-700 hover:border-rose-500 rounded-sm text-stone-300 cursor-pointer"
                  title="Reiniciar"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="p-1.5 bg-[#0d0a0b]/88 border border-stone-700 hover:border-rose-500 rounded-sm text-stone-300 cursor-pointer"
                  title="Cambiar cuenta"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>

              {confirmReset && (
                <div className="bg-[#161210] border border-rose-500/50 p-2 rounded-sm text-[11px] w-full">
                  <div className="text-stone-200 mb-1.5">¿Reiniciar personaje?</div>
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        engineRef.current?.resetNewGame();
                        setConfirmReset(false);
                      }}
                      className="flex-1 py-1 bg-rose-600 text-white font-mono rounded-sm cursor-pointer"
                    >
                      Sí
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmReset(false)}
                      className="px-2 py-1 bg-stone-800 text-stone-300 font-mono rounded-sm cursor-pointer"
                    >
                      No
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Mobile Enemy + Toasts + Party Bar */}
          <div className="flex flex-col items-center gap-1 pointer-events-none mt-1">
            {hud.inPvpDoubleZone && (
              <div className="md:hidden bg-rose-950/92 border border-rose-500 px-2.5 py-0.5 rounded-sm text-[10px] font-mono font-bold text-rose-200">
                MINA PVP 2X · BOTÍN DOBLE
              </div>
            )}
            {hud.worldBossHud && (
              <div className="md:hidden bg-[#180b0e]/92 border border-amber-500/65 px-2.5 py-1 rounded-sm min-w-[205px]">
                <div className="flex items-center justify-between text-[10px] font-display font-bold text-amber-300">
                  <span>{hud.worldBossHud.name}</span>
                  <span className="font-mono text-[9px] text-rose-200">
                    {hud.worldBossHud.hp}/{hud.worldBossHud.maxHp}
                  </span>
                </div>
                <div className="h-1 bg-stone-900 rounded-sm overflow-hidden mt-0.5">
                  <div
                    className="h-full bg-rose-500"
                    style={{
                      width: `${Math.max(0, (hud.worldBossHud.hp / hud.worldBossHud.maxHp) * 100)}%`,
                    }}
                  />
                </div>
              </div>
            )}
            {hud.targetEnemy && (
              <div className="md:hidden bg-[#0d0a0b]/92 border border-rose-500/55 px-3 py-1 rounded-sm min-w-[195px]">
                <div className="flex items-center justify-between text-[11px] font-display font-bold text-rose-300">
                  <span>
                    NV.{hud.targetEnemy.level} {hud.targetEnemy.name}
                  </span>
                  <span className="font-mono text-[10px]">
                    {hud.targetEnemy.hp}/{hud.targetEnemy.maxHp}
                  </span>
                </div>
                <div className="h-1 bg-stone-900 rounded-sm overflow-hidden mt-0.5">
                  <div
                    className="h-full bg-rose-500"
                    style={{ width: `${Math.max(0, (hud.targetEnemy.hp / hud.targetEnemy.maxHp) * 100)}%` }}
                  />
                </div>
              </div>
            )}
            {(hud.toastMessage || onlineBanner) && (
              <div className="bg-[#0d0a0b]/92 border border-amber-500/55 px-3 py-1 rounded-sm text-[11px] font-mono text-amber-200 text-center max-w-[92vw]">
                {onlineBanner || hud.toastMessage}
              </div>
            )}
            {partyMembers.length > 0 && (
              <div className="bg-[#0d0a0b]/85 border border-emerald-500/45 px-2.5 py-0.5 rounded-sm text-[10px] font-mono text-emerald-300">
                Party ({partyMembers.length + 1} · +{Math.min(75, partyMembers.length * 25)}% Botín):{' '}
                {hud.playerName}, {partyMembers.join(', ')}
              </div>
            )}
          </div>

          {/* Camera drag/pinch handled globally at z-[5] on touch devices */}

          {/* Bottom Dock */}
          <div className="flex flex-col gap-1.5 w-full pointer-events-none z-20">
            {hud.nearbyPrompt && (
              <div className="flex justify-center pointer-events-auto">
                <button
                  type="button"
                  onClick={() => engineRef.current?.interact()}
                  className={`px-3 py-1.5 border rounded-sm text-left flex items-center gap-2.5 cursor-pointer ${
                    hud.nearbyPrompt.kind === 'drop'
                      ? 'bg-amber-950/95 border-amber-400 text-amber-100'
                      : hud.nearbyPrompt.kind === 'portal'
                        ? 'bg-sky-950/95 border-sky-400 text-sky-100'
                        : hud.nearbyPrompt.canInteract
                          ? 'bg-[#17130f]/95 border-amber-500 text-stone-100'
                          : 'bg-[#141210]/90 border-stone-700 text-stone-400'
                  }`}
                >
                  <span className="px-1.5 py-0.5 bg-amber-500 text-stone-950 font-mono font-bold text-[11px] rounded-sm">
                    E
                  </span>
                  <div>
                    <div className="text-[11px] font-display font-bold uppercase leading-tight">
                      {hud.nearbyPrompt.label}
                    </div>
                    <div className="text-[10px] font-mono text-amber-200/90 leading-tight">
                      {hud.nearbyPrompt.sublabel}
                    </div>
                  </div>
                </button>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-center gap-1.5 pointer-events-auto">
              <div className="flex items-center gap-1 bg-[#0d0a0b]/90 border border-indigo-500/35 p-1 rounded-sm max-w-full overflow-x-auto">
                {hud.comboTimeRemaining > 0 && hud.comboStep > 0 && (
                  <div className="px-1.5 py-1 bg-amber-600/25 border border-amber-400 rounded-sm text-center shrink-0">
                    <div className="text-[8px] font-mono font-bold text-amber-300 leading-tight">
                      COMBO x{hud.comboStep}
                    </div>
                    <div className="text-[8px] font-mono text-emerald-300 leading-tight">
                      Sig: {hud.comboNextStep}°
                    </div>
                  </div>
                )}
                {MARTIAL_SKILLS.filter(
                  (sk) =>
                    sk.heroClass === 'all' ||
                    sk.heroClass === hud.heroClass ||
                    (hud.martialRanks[sk.id] ?? 0) > 0,
                )
                  .sort((a, b) => (a.comboStep ?? 0) - (b.comboStep ?? 0))
                  .map((sk) => {
                    const rank = hud.martialRanks[sk.id] ?? 0;
                    const cd = hud.skillCooldowns[sk.id] ?? 0;
                    const isClassSkill = sk.heroClass === hud.heroClass;
                    const isNextCombo =
                      Boolean(sk.comboStep) &&
                      rank > 0 &&
                      cd <= 0 &&
                      hud.comboStep > 0 &&
                      hud.comboTimeRemaining > 0 &&
                      sk.comboStep === hud.comboNextStep;
                    return (
                      <button
                        key={sk.id}
                        type="button"
                        onClick={() => engineRef.current?.castSkill(sk.id)}
                        title={`${sk.name} [${sk.keyHint}]`}
                        className={`relative w-10 h-11 sm:w-12 sm:h-12 border rounded-sm flex flex-col items-center justify-center p-0.5 shrink-0 cursor-pointer ${
                          isNextCombo
                            ? 'bg-amber-950/90 border-amber-300 text-amber-100 ring-1 ring-amber-400'
                            : rank > 0
                              ? cd > 0
                                ? 'bg-stone-900 border-stone-700 text-stone-500'
                                : isClassSkill
                                  ? 'bg-indigo-950/90 border-sky-400/75 text-stone-100 hover:border-amber-400'
                                  : 'bg-stone-900/95 border-amber-500/60 text-stone-100 hover:border-amber-400'
                              : 'bg-stone-950/75 border-stone-800 text-stone-600'
                        }`}
                      >
                        <span className="absolute top-0.5 left-0.5 text-[8px] font-mono text-amber-400 leading-none">
                          {sk.comboStep ? `${sk.comboStep}°${sk.keyHint}` : sk.keyHint}
                        </span>
                        <div className={rank > 0 ? 'opacity-100' : 'opacity-35'}>
                          <SkillBookIcon skillId={sk.id} accent={sk.accentColor} size={18} />
                        </div>
                        <span className="text-[8px] font-mono leading-none truncate w-full text-center mt-0.5">
                          {cd > 0 ? `${Math.ceil(cd)}s` : rank > 0 ? `R${rank}` : 'Libro'}
                        </span>
                      </button>
                    );
                  })}
              </div>

              <div className="flex items-center gap-1 bg-[#0d0a0b]/90 border border-stone-700/80 p-1 rounded-sm">
                {hud.hotbar.map((itemId, idx) => {
                  const def = itemId ? ITEM_CATALOG[itemId] : null;
                  const qty = itemId ? getQty(itemId) : 0;
                  const isEquipped = itemId !== null && hud.equippedWeapon === itemId;
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => engineRef.current?.useHotbarSlot(idx)}
                      className={`relative w-10 h-11 sm:w-12 sm:h-12 border rounded-sm flex flex-col items-center justify-center p-0.5 cursor-pointer ${
                        isEquipped
                          ? 'bg-amber-600/25 border-amber-400 text-amber-200'
                          : def
                            ? 'bg-stone-900/90 border-stone-700 text-stone-200'
                            : 'bg-stone-950/70 border-stone-800/80 text-stone-600'
                      }`}
                    >
                      <span className="absolute top-0.5 left-0.5 text-[8px] font-mono text-stone-400 leading-none">
                        {idx + 1}
                      </span>
                      {itemId && def ? (
                        <>
                          <ItemIcon itemId={itemId} size={22} />
                          <span className="text-[7px] sm:text-[8px] font-mono leading-none text-center truncate w-full">
                            {def.shortName}
                          </span>
                          {qty > 1 && (
                            <span className="absolute top-0.5 right-0.5 text-[8px] font-mono font-bold text-amber-300 leading-none">
                              {qty}
                            </span>
                          )}
                        </>
                      ) : (
                        <span className="text-[9px] font-mono">—</span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-1.5 pointer-events-auto">
              <form
                onSubmit={handleQuickSpeechSubmit}
                className="flex items-center gap-1 bg-[#0d0a0b]/88 border border-stone-700/80 px-1.5 py-0.5 rounded-sm w-full max-w-[300px] sm:max-w-[340px]"
              >
                <MessageSquare className="w-3 h-3 text-amber-400 shrink-0" />
                <input
                  type="text"
                  value={quickSpeechInput}
                  onChange={(e) => setQuickSpeechInput(e.target.value)}
                  placeholder="Hablar arriba del PJ / Chat..."
                  maxLength={90}
                  className="flex-1 min-w-0 bg-transparent text-[11px] font-mono text-stone-100 placeholder:text-stone-500 outline-none"
                />
                <button
                  type="submit"
                  className="px-2 py-0.5 bg-amber-600 hover:bg-amber-500 text-stone-950 font-mono font-bold text-[10px] rounded-sm shrink-0 cursor-pointer"
                >
                  Decir
                </button>
              </form>
            </div>

            <div className="flex items-end justify-between w-full pointer-events-none">
              {isTouchDevice ? (
                <div
                  className="relative w-22 h-22 rounded-sm border border-stone-600/75 bg-[#0d0a0b]/70 pointer-events-auto flex items-center justify-center"
                  onTouchStart={handleJoyStart}
                  onTouchMove={handleJoyMove}
                  onTouchEnd={handleJoyEnd}
                  onTouchCancel={handleJoyEnd}
                >
                  <div
                    className="w-9 h-9 rounded-sm bg-amber-500/85 border border-amber-300"
                    style={{ transform: `translate(${joyKnob.x}px, ${joyKnob.y}px)` }}
                  />
                </div>
              ) : (
                <div className="hidden md:flex items-center gap-2 bg-[#0d0a0b]/82 border border-stone-800 px-3 py-1 rounded-sm text-[11px] font-mono text-stone-400 pointer-events-auto">
                  <span>Arrastra: girar 360°</span>
                  <span>·</span>
                  <span>Rueda: Zoom</span>
                  <span>·</span>
                  <span>Q/R/T/V · Combo 1°Z→2°X→3°G→4°U</span>
                  <span>·</span>
                  <span>F: Atacar</span>
                </div>
              )}

              <div className="flex items-center gap-1.5 pointer-events-auto ml-auto">
                <div className="flex items-center bg-[#0d0a0b]/92 border border-stone-700 rounded-sm overflow-hidden">
                  <button
                    type="button"
                    onClick={() => engineRef.current?.zoomBy(-2.0)}
                    className="p-2 text-stone-200 hover:bg-stone-800 cursor-pointer"
                    title="Acercar cámara"
                  >
                    <ZoomIn className="w-3.5 h-3.5 text-amber-300" />
                  </button>
                  <div className="w-px h-5 bg-stone-800" />
                  <button
                    type="button"
                    onClick={() => engineRef.current?.resetCameraBehindPlayer()}
                    className="p-2 text-stone-200 hover:bg-stone-800 cursor-pointer"
                    title="Centrar vista detrás del personaje"
                  >
                    <RotateCcw className="w-3.5 h-3.5 text-emerald-300" />
                  </button>
                  <div className="w-px h-5 bg-stone-800" />
                  <button
                    type="button"
                    onClick={() => engineRef.current?.zoomBy(2.0)}
                    className="p-2 text-stone-200 hover:bg-stone-800 cursor-pointer"
                    title="Alejar cámara"
                  >
                    <ZoomOut className="w-3.5 h-3.5 text-sky-300" />
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => engineRef.current?.dodge()}
                  className="px-2.5 py-2 sm:px-3 sm:py-2.5 bg-[#0d0a0b]/92 border border-stone-700 hover:border-amber-500 text-stone-200 rounded-sm font-mono text-xs flex items-center gap-1 cursor-pointer"
                >
                  <Shield className="w-4 h-4 text-sky-400" />
                  <span className="hidden sm:inline">Esquivar</span>
                </button>
                <button
                  type="button"
                  onClick={() => engineRef.current?.attack()}
                  className="px-3.5 py-2 sm:px-4 sm:py-2.5 bg-amber-600 hover:bg-amber-500 text-stone-950 font-display font-bold uppercase tracking-wider text-xs rounded-sm flex items-center gap-1.5 cursor-pointer"
                >
                  <Sword className="w-4 h-4" />
                  <span>Atacar</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* CLICKED REMOTE PLAYER SOCIAL MODAL */}
      {started && hud && selectedPlayer && (
        <div className="absolute inset-0 z-40 bg-black/55 flex items-center justify-center p-3">
          <div className="w-full max-w-md bg-[#120e10] border border-sky-500/60 rounded-sm p-4 space-y-3 shadow-2xl">
            <div className="flex items-center justify-between border-b border-stone-800 pb-2">
              <div>
                <div className="font-display font-bold text-base text-sky-300 flex items-center gap-1.5">
                  <UserCheck className="w-4 h-4" />
                  {selectedPlayer.name}
                  {selectedPlayer.kingdom && (
                    <span
                      className="px-1.5 py-0.5 text-[10px] font-mono rounded-sm border"
                      style={{
                        color: KINGDOMS[selectedPlayer.kingdom].colorHex,
                        borderColor: KINGDOMS[selectedPlayer.kingdom].colorHex,
                      }}
                    >
                      {KINGDOMS[selectedPlayer.kingdom].shortName}
                    </span>
                  )}
                </div>
                <div className="text-[11px] font-mono text-stone-400">
                  Nv.{selectedPlayer.level} · {HERO_CLASSES[selectedPlayer.heroClass]?.name} ·{' '}
                  {selectedPlayer.clanName ? `<${selectedPlayer.clanName}>` : 'Sin Clan'}
                </div>
                <div className="text-[10px] font-mono mt-0.5">
                  {(selectedPlayer.kingdom || 'tierra') === hud.kingdom ? (
                    <span className="text-emerald-400">Aliado de tu Reino</span>
                  ) : (
                    <span className="text-rose-400 font-bold">
                      Reino Rival (Atacable con [F] / Skills fuera de Ciudad)
                    </span>
                  )}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedPlayer(null)}
                className="p-1 text-stone-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-3 gap-1.5">
              <button
                type="button"
                onClick={() => handleSendInteraction('party')}
                className="py-2 bg-emerald-700 hover:bg-emerald-600 text-white font-mono text-xs rounded-sm cursor-pointer"
              >
                Party
              </button>
              <button
                type="button"
                onClick={() => handleSendInteraction('duel')}
                className="py-2 bg-rose-700 hover:bg-rose-600 text-white font-mono text-xs rounded-sm cursor-pointer"
              >
                Duelo
              </button>
              <button
                type="button"
                onClick={() => handleSendInteraction('clan')}
                className="py-2 bg-indigo-700 hover:bg-indigo-600 text-white font-mono text-xs rounded-sm cursor-pointer"
              >
                Clan
              </button>
            </div>

            <div className="border-t border-stone-800 pt-2.5 space-y-2">
              <div className="text-[11px] font-mono text-stone-300">Charlar / Susurro</div>
              <div className="flex gap-1.5">
                <input
                  type="text"
                  value={whisperText}
                  onChange={(e) => setWhisperText(e.target.value)}
                  placeholder="Escribe mensaje privado..."
                  className="flex-1 px-2.5 py-1.5 bg-stone-900 border border-stone-700 rounded-sm text-xs text-stone-100 outline-none"
                />
                <button
                  type="button"
                  onClick={() => handleSendInteraction('whisper')}
                  className="px-3 py-1.5 bg-sky-600 hover:bg-sky-500 text-white font-mono text-xs rounded-sm cursor-pointer"
                >
                  Enviar
                </button>
              </div>
            </div>

            <div className="border-t border-stone-800 pt-2.5 space-y-2">
              <div className="text-[11px] font-mono text-amber-300 flex items-center gap-1">
                <HandCoins className="w-3.5 h-3.5" /> Comercio Directo
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                <input
                  type="number"
                  min={0}
                  max={hud.coins}
                  value={tradeCoins}
                  onChange={(e) => setTradeCoins(Number(e.target.value) || 0)}
                  placeholder="Yuanes"
                  className="px-2.5 py-1.5 bg-stone-900 border border-stone-700 rounded-sm text-xs text-stone-100 outline-none"
                />
                <select
                  value={tradeItemId}
                  onChange={(e) => setTradeItemId(e.target.value)}
                  className="px-2 py-1.5 bg-stone-900 border border-stone-700 rounded-sm text-xs text-stone-100 outline-none"
                >
                  <option value="">Sin ítem</option>
                  {hud.inventory.map((slot) => (
                    <option key={slot.itemId} value={slot.itemId}>
                      {ITEM_CATALOG[slot.itemId].shortName} (x{slot.qty})
                    </option>
                  ))}
                </select>
              </div>
              <button
                type="button"
                onClick={() => handleSendInteraction('trade')}
                className="w-full py-2 bg-amber-600 hover:bg-amber-500 text-stone-950 font-display font-bold uppercase text-xs rounded-sm cursor-pointer"
              >
                Enviar Oferta de Comercio
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MAIN DRAWERS */}
      {started && hud && drawer && (
        <div className="absolute inset-0 z-30 bg-black/68 flex items-center justify-center p-2.5 sm:p-5">
          <div
            className={`w-full max-h-[90vh] bg-[#120e10] border border-rose-700/50 rounded-sm flex flex-col overflow-hidden shadow-2xl ${
              drawer === 'bag' ? 'max-w-4xl' : 'max-w-3xl'
            }`}
          >
            <div className="flex items-center justify-between px-2.5 sm:px-4 py-2.5 border-b border-stone-800 bg-[#0d0a0b] gap-2">
              <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
                {isShopTab ? (
                  <>
                    <button
                      type="button"
                      onClick={() => setDrawer('shop_healer')}
                      className={`px-2.5 py-1 text-[11px] sm:text-xs font-display uppercase rounded-sm shrink-0 cursor-pointer ${
                        drawer === 'shop_healer' ? 'bg-emerald-600 text-stone-950 font-bold' : 'bg-stone-900 text-stone-300'
                      }`}
                    >
                      Curas
                    </button>
                    <button
                      type="button"
                      onClick={() => setDrawer('shop_armorer')}
                      className={`px-2.5 py-1 text-[11px] sm:text-xs font-display uppercase rounded-sm shrink-0 cursor-pointer ${
                        drawer === 'shop_armorer' ? 'bg-amber-600 text-stone-950 font-bold' : 'bg-stone-900 text-stone-300'
                      }`}
                    >
                      Herrero / Forja
                    </button>
                    <button
                      type="button"
                      onClick={() => setDrawer('shop_skillmaster')}
                      className={`px-2.5 py-1 text-[11px] sm:text-xs font-display uppercase rounded-sm shrink-0 cursor-pointer ${
                        drawer === 'shop_skillmaster' ? 'bg-indigo-500 text-white font-bold' : 'bg-stone-900 text-stone-300'
                      }`}
                    >
                      Libros / Perg.
                    </button>
                    <button
                      type="button"
                      onClick={() => setDrawer('shop_stable')}
                      className={`px-2.5 py-1 text-[11px] sm:text-xs font-display uppercase rounded-sm shrink-0 cursor-pointer ${
                        drawer === 'shop_stable' ? 'bg-emerald-500 text-stone-950 font-bold' : 'bg-stone-900 text-stone-300'
                      }`}
                    >
                      Establo
                    </button>
                    <button
                      type="button"
                      onClick={() => setDrawer('shop_vault')}
                      className={`px-2.5 py-1 text-[11px] sm:text-xs font-display uppercase rounded-sm shrink-0 cursor-pointer ${
                        drawer === 'shop_vault' ? 'bg-rose-600 text-white font-bold' : 'bg-stone-900 text-stone-300'
                      }`}
                    >
                      Baúl Real (10–400)
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => setDrawer('map')}
                      className={`px-2.5 py-1 text-[11px] sm:text-xs font-display uppercase rounded-sm shrink-0 cursor-pointer ${
                        drawer === 'map' ? 'bg-amber-600 text-stone-950 font-bold' : 'bg-stone-900 text-stone-300'
                      }`}
                    >
                      Mapa
                    </button>
                    <button
                      type="button"
                      onClick={() => setDrawer('bag')}
                      className={`px-2.5 py-1 text-[11px] sm:text-xs font-display uppercase rounded-sm shrink-0 cursor-pointer ${
                        drawer === 'bag' ? 'bg-amber-600 text-stone-950 font-bold' : 'bg-stone-900 text-stone-300'
                      }`}
                    >
                      Equipo ({hud.inventory.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setDrawer('craft')}
                      className={`px-2.5 py-1 text-[11px] sm:text-xs font-display uppercase rounded-sm shrink-0 cursor-pointer ${
                        drawer === 'craft' ? 'bg-amber-600 text-stone-950 font-bold' : 'bg-stone-900 text-stone-300'
                      }`}
                    >
                      Crafteo
                    </button>
                    <button
                      type="button"
                      onClick={() => setDrawer('skills')}
                      className={`px-2.5 py-1 text-[11px] sm:text-xs font-display uppercase rounded-sm shrink-0 cursor-pointer ${
                        drawer === 'skills' ? 'bg-amber-600 text-stone-950 font-bold' : 'bg-stone-900 text-stone-300'
                      }`}
                    >
                      Skills {hud.skillPoints > 0 ? `(+${hud.skillPoints})` : ''}
                    </button>
                    <button
                      type="button"
                      onClick={() => setDrawer('contracts')}
                      className={`px-2.5 py-1 text-[11px] sm:text-xs font-display uppercase rounded-sm shrink-0 cursor-pointer ${
                        drawer === 'contracts' ? 'bg-amber-600 text-stone-950 font-bold' : 'bg-stone-900 text-stone-300'
                      }`}
                    >
                      Contratos
                    </button>
                    <button
                      type="button"
                      onClick={() => setDrawer('social')}
                      className={`px-2.5 py-1 text-[11px] sm:text-xs font-display uppercase rounded-sm shrink-0 cursor-pointer ${
                        drawer === 'social' ? 'bg-sky-600 text-white font-bold' : 'bg-stone-900 text-stone-300'
                      }`}
                    >
                      Online ({visiblePlayers.length})
                    </button>
                    {hud.isAdmin && (
                      <button
                        type="button"
                        onClick={() => setDrawer('admin')}
                        className={`px-2.5 py-1 text-[11px] sm:text-xs font-display uppercase rounded-sm shrink-0 cursor-pointer ${
                          drawer === 'admin' ? 'bg-rose-700 text-amber-200 font-bold' : 'bg-stone-900 text-amber-300'
                        }`}
                      >
                        Panel Admin
                      </button>
                    )}
                  </>
                )}
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <span className="px-2 py-1 bg-stone-900 border border-stone-700 rounded-sm text-xs font-mono text-amber-300 flex items-center gap-1">
                  <Coins className="w-3.5 h-3.5" /> {hud.coins} Y
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setWithdrawMsg(null);
                    setShowWithdrawModal(true);
                  }}
                  className="px-2 py-1 bg-emerald-700 hover:bg-emerald-600 text-white text-[11px] font-mono font-bold rounded-sm cursor-pointer"
                >
                  Retirar
                </button>
                <button
                  type="button"
                  onClick={() => setDrawer(null)}
                  className="p-1 text-stone-400 hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="p-3 sm:p-4 overflow-y-auto scrollbar-thin space-y-3">
              {/* SOCIAL / CHAT / CLAN / ONLINE PLAYERS */}
              {drawer === 'social' && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 bg-stone-900/80 border border-stone-800 p-2.5 rounded-sm">
                    <div className="text-xs font-mono text-stone-300">
                      Clan actual: <strong className="text-amber-300">{hud.clanName || 'Ninguno'}</strong>
                      <span className="text-stone-500 ml-2">
                        ({hud.isAdmin || hud.hasClanLicense ? 'Gratis (Permiso de Clan)' : `Fundar/Cambiar: ${CLAN_CREATION_COST} Y`})
                      </span>
                    </div>
                    <div className="flex gap-1.5">
                      <input
                        type="text"
                        value={clanInput}
                        onChange={(e) => setClanInput(e.target.value)}
                        placeholder="Nombre de Clan..."
                        maxLength={24}
                        className="px-2 py-1 bg-stone-950 border border-stone-700 rounded-sm text-xs text-stone-100 outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (clanInput.trim()) {
                            engineRef.current?.setClanName(clanInput, !hud.isAdmin && !hud.hasClanLicense);
                            setClanInput('');
                          }
                        }}
                        className="px-2.5 py-1 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-mono rounded-sm cursor-pointer"
                      >
                        Fijar Clan {!hud.isAdmin && !hud.hasClanLicense ? `(${CLAN_CREATION_COST} Y)` : ''}
                      </button>
                    </div>
                  </div>

                  {/* Online Players in Realm */}
                  <div>
                    <h4 className="font-display font-bold text-xs uppercase text-sky-300 mb-2">
                      Jugadores en {hud.mapName} (Click para interactuar)
                    </h4>
                    {visiblePlayers.length === 0 ? (
                      <div className="text-xs font-mono text-stone-500 bg-stone-900/50 border border-stone-800 p-3 rounded-sm">
                        No hay otros jugadores conectados en este mapa todavía. También puedes hacer click sobre cualquier jugador en el mundo 3D para charlar, hacer Party, Duelo, Clan o Comercio.
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {visiblePlayers.map((p) => {
                          const pKingdom = p.kingdom || 'tierra';
                          const isEnemyRealm = pKingdom !== hud.kingdom;
                          return (
                            <button
                              key={p.uid}
                              type="button"
                              onClick={() => {
                                setDrawer(null);
                                setSelectedPlayer(p);
                              }}
                              className="p-2.5 border border-stone-800 hover:border-sky-400 bg-stone-900/75 rounded-sm text-left flex items-center justify-between gap-2 cursor-pointer"
                            >
                              <div className="min-w-0">
                                <div className="font-display font-bold text-xs text-stone-100 flex items-center gap-1.5 truncate">
                                  <span
                                    className="px-1 py-0.2 rounded-sm text-[9px] font-mono border shrink-0"
                                    style={{
                                      color: KINGDOMS[pKingdom].colorHex,
                                      borderColor: KINGDOMS[pKingdom].colorHex,
                                    }}
                                  >
                                    {KINGDOMS[pKingdom].shortName}
                                  </span>
                                  <span className="truncate">
                                    {p.isAdmin
                                      ? `[ADMIN] ${p.name}`
                                      : p.chatTitle
                                        ? `${p.chatTitle} ${p.name}`
                                        : p.name}
                                  </span>
                                </div>
                                <div className="text-[10px] font-mono text-stone-400 mt-0.5">
                                  Nv.{p.level} · {HERO_CLASSES[p.heroClass]?.name}{' '}
                                  {p.clanName ? `· <${p.clanName}>` : ''} ·{' '}
                                  <span className={isEnemyRealm ? 'text-rose-400' : 'text-emerald-400'}>
                                    {isEnemyRealm ? 'Rival PvP' : 'Aliado'}
                                  </span>
                                </div>
                              </div>
                              <span className="px-2 py-0.5 bg-sky-600 text-white text-[10px] font-mono rounded-sm shrink-0">
                                Interactuar
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* Real-time Chat */}
                  <div className="border-t border-stone-800 pt-3">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-display font-bold text-xs uppercase text-stone-200 flex items-center gap-1.5">
                        <MessageSquare className="w-3.5 h-3.5 text-amber-400" /> Chat Online WarCity
                      </h4>
                      <div className="flex gap-1">
                        {(['global', 'clan', 'trade'] as const).map((ch) => (
                          <button
                            key={ch}
                            type="button"
                            onClick={() => setChatChannel(ch)}
                            className={`px-2 py-0.5 text-[10px] font-mono uppercase rounded-sm cursor-pointer ${
                              chatChannel === ch ? 'bg-amber-600 text-stone-950 font-bold' : 'bg-stone-800 text-stone-400'
                            }`}
                          >
                            {ch === 'global' ? 'Global' : ch === 'clan' ? 'Clan' : 'Comercio'}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="h-44 overflow-y-auto bg-stone-950/90 border border-stone-800 p-2.5 rounded-sm space-y-1.5 text-xs font-mono">
                      {chatMsgs.filter((m) => m.channel === chatChannel).length === 0 ? (
                        <div className="text-stone-600">Sin mensajes en este canal aún...</div>
                      ) : (
                        chatMsgs
                          .filter((m) => m.channel === chatChannel)
                          .map((m) => (
                            <div key={m.id} className="leading-snug">
                              {m.kingdom && (
                                <span
                                  className="font-bold mr-1"
                                  style={{ color: KINGDOMS[m.kingdom].colorHex }}
                                >
                                  [{KINGDOMS[m.kingdom].shortName}]
                                </span>
                              )}
                              <span className="text-amber-400 font-bold">
                                {m.senderTitle ? (
                                  <span className="text-yellow-300 mr-1">{m.senderTitle}</span>
                                ) : null}
                                [{m.senderName} Nv.{m.senderLevel}]:
                              </span>{' '}
                              <span className="text-stone-200">{m.text}</span>
                            </div>
                          ))
                      )}
                    </div>

                    <form onSubmit={handleSendChat} className="mt-2 flex gap-1.5">
                      <input
                        type="text"
                        value={chatInput}
                        onChange={(e) => setChatInput(e.target.value)}
                        placeholder={`Escribir en ${chatChannel} (también sale arriba del PJ)...`}
                        maxLength={200}
                        className="flex-1 px-3 py-1.5 bg-stone-900 border border-stone-700 rounded-sm text-xs text-stone-100 outline-none"
                      />
                      <button
                        type="submit"
                        className="px-3 py-1.5 bg-amber-600 hover:bg-amber-500 text-stone-950 font-bold rounded-sm flex items-center gap-1 text-xs cursor-pointer"
                      >
                        <Send className="w-3.5 h-3.5" /> Enviar
                      </button>
                    </form>
                  </div>

                  {/* Mensajes Privados (Susurros) y Comercios */}
                  <div className="border-t border-stone-800 pt-3 space-y-2">
                    <h4 className="font-display font-bold text-xs uppercase text-sky-300">
                      Mensajes Privados y Comercios Directos
                    </h4>
                    {interactions.filter((i) => i.type === 'whisper' || i.type === 'trade').length === 0 ? (
                      <div className="text-xs font-mono text-stone-500 bg-stone-900/50 border border-stone-800 p-2.5 rounded-sm">
                        Haz click sobre cualquier jugador en línea para enviarle un mensaje privado o una oferta de comercio.
                      </div>
                    ) : (
                      <div className="space-y-1.5 max-h-44 overflow-y-auto pr-1">
                        {interactions
                          .filter((i) => i.type === 'whisper' || i.type === 'trade')
                          .slice(0, 12)
                          .map((i) => {
                            const isMine = session && i.fromUid === session.uid;
                            return (
                              <div
                                key={i.id}
                                className="border border-stone-800 bg-stone-900/75 px-2.5 py-1.5 rounded-sm text-xs flex items-center justify-between gap-2"
                              >
                                <div className="min-w-0">
                                  <div className="font-mono text-[11px] text-sky-300 truncate">
                                    {i.type === 'whisper' ? '[PRIVADO]' : '[COMERCIO]'}{' '}
                                    {isMine ? `Para ${i.toName}` : `De ${i.fromName}`} ·{' '}
                                    <span className="text-stone-400">{i.status}</span>
                                  </div>
                                  {i.type === 'whisper' ? (
                                    <div className="text-stone-200 text-xs">{i.payloadText}</div>
                                  ) : (
                                    <div className="text-amber-300 font-mono text-[11px]">
                                      {i.offerCoins || 0} Y{' '}
                                      {i.offerItemId
                                        ? `+ ${ITEM_CATALOG[i.offerItemId as ItemId]?.shortName || i.offerItemId}`
                                        : ''}
                                    </div>
                                  )}
                                </div>
                                {!isMine && i.status === 'pending' && (
                                  <div className="flex gap-1 shrink-0">
                                    <button
                                      type="button"
                                      onClick={() => handleRespondInteraction(i, 'accepted')}
                                      className="px-2 py-1 bg-emerald-600 text-stone-950 text-[10px] font-mono font-bold rounded-sm cursor-pointer"
                                    >
                                      {i.type === 'whisper' ? 'Leído' : 'Aceptar'}
                                    </button>
                                    {i.type === 'trade' && (
                                      <button
                                        type="button"
                                        onClick={() => handleRespondInteraction(i, 'declined')}
                                        className="px-2 py-1 bg-stone-800 text-stone-300 text-[10px] font-mono rounded-sm cursor-pointer"
                                      >
                                        Rechazar
                                      </button>
                                    )}
                                  </div>
                                )}
                              </div>
                            );
                          })}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* VAULT CHEST (EL BAÚL REAL NV. 10 - 400) */}
              {drawer === 'shop_vault' && (
                <div className="space-y-4">
                  <div className="text-xs font-mono text-amber-200 bg-rose-950/40 border border-rose-700/50 px-3 py-2 rounded-sm flex items-center justify-between gap-2">
                    <span className="flex items-center gap-2">
                      <Archive className="w-4 h-4 text-amber-400 shrink-0" />
                      Baúl Personal ({hud.personalVault.length}/{hud.extraVaultSlots || hud.isAdmin ? 30 : 12} espacios) y Baúl Real de WarCity.
                    </span>
                    {hud.extraVaultSlots && (
                      <span className="text-[10px] px-1.5 py-0.5 bg-amber-500/20 border border-amber-400 text-amber-300 rounded-sm shrink-0">
                        Baúl Extra Leyenda
                      </span>
                    )}
                  </div>

                  {/* Personal Material & Loot Vault */}
                  <div className="border border-stone-800 bg-stone-900/75 p-2.5 rounded-sm space-y-2">
                    <div className="flex items-center justify-between text-xs font-mono">
                      <span className="text-emerald-300 font-bold uppercase">
                        Baúl Personal ({hud.personalVault.length}/{hud.extraVaultSlots || hud.isAdmin ? 30 : 12})
                      </span>
                      <span className="text-stone-400 text-[10px]">Guarda materiales o saca a tu mochila</span>
                    </div>
                    {hud.personalVault.length === 0 ? (
                      <div className="text-[11px] font-mono text-stone-500">Tu Baúl Personal está vacío.</div>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                        {hud.personalVault.map((slot) => (
                          <div
                            key={slot.itemId}
                            className="border border-stone-800 bg-stone-950/90 px-2 py-1.5 rounded-sm flex items-center justify-between gap-2 text-xs"
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              <ItemIcon itemId={slot.itemId} size={20} />
                              <span className="text-stone-100 truncate">{ITEM_CATALOG[slot.itemId]?.shortName}</span>
                              <span className="font-mono text-amber-300">x{slot.qty}</span>
                            </div>
                            <button
                              type="button"
                              onClick={() => engineRef.current?.withdrawFromPersonalVault(slot.itemId)}
                              className="px-2 py-0.5 bg-emerald-700 hover:bg-emerald-600 text-white text-[10px] font-mono rounded-sm cursor-pointer"
                            >
                              Retirar
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                    {hud.inventory.length > 0 && (
                      <div className="border-t border-stone-800 pt-2">
                        <div className="text-[10px] font-mono text-stone-400 mb-1">
                          Depositar desde Mochila (clic para guardar 1):
                        </div>
                        <div className="flex flex-wrap gap-1">
                          {hud.inventory.map((slot) => (
                            <button
                              key={slot.itemId}
                              type="button"
                              onClick={() => engineRef.current?.depositToPersonalVault(slot.itemId)}
                              className="px-2 py-1 bg-stone-950 hover:bg-stone-800 border border-stone-700 text-stone-200 text-[10px] font-mono rounded-sm flex items-center gap-1 cursor-pointer"
                            >
                              <span>{ITEM_CATALOG[slot.itemId]?.shortName}</span>
                              <span className="text-amber-300">x{slot.qty}</span>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Class Filter */}
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setShopClassFilter('all')}
                      className={`px-2.5 py-1 text-[11px] font-mono uppercase rounded-sm border cursor-pointer ${
                        shopClassFilter === 'all'
                          ? 'bg-amber-600 border-amber-400 text-stone-950 font-bold'
                          : 'bg-stone-900 border-stone-700 text-stone-300'
                      }`}
                    >
                      Todas
                    </button>
                    {HERO_CLASS_ORDER.map((cid) => (
                      <button
                        key={cid}
                        type="button"
                        onClick={() => setShopClassFilter(cid)}
                        className={`px-2.5 py-1 text-[11px] font-mono uppercase rounded-sm border cursor-pointer ${
                          shopClassFilter === cid
                            ? 'bg-amber-600 border-amber-400 text-stone-950 font-bold'
                            : hud.heroClass === cid
                              ? 'bg-stone-900 border-amber-500/60 text-amber-200'
                              : 'bg-stone-900 border-stone-700 text-stone-300'
                        }`}
                      >
                        {HERO_CLASSES[cid].name}{hud.heroClass === cid ? ' ★' : ''}
                      </button>
                    ))}
                  </div>

                  <div>
                    <h4 className="font-display font-bold text-xs uppercase text-amber-300 mb-2">
                      Armaduras del Baúl (Nv. 1 – Nv. 400)
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {TIERED_ARMORS_ORDER.filter(
                        (id) => shopClassFilter === 'all' || ARMOR_CATALOG[id].heroClass === shopClassFilter,
                      ).map((armorId) => {
                        const armor = ARMOR_CATALOG[armorId];
                        const equipped = hud.equippedArmor === armorId;
                        return (
                          <div
                            key={armorId}
                            className={`border p-2.5 rounded-sm flex items-center justify-between gap-2 ${
                              equipped ? 'border-amber-400 bg-amber-950/30' : 'border-stone-800 bg-stone-900/75'
                            }`}
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <div className="w-10 h-10 shrink-0 rounded-sm border border-stone-700 bg-stone-950 flex items-center justify-center">
                                <ArmorIcon armorId={armorId} size={26} />
                              </div>
                              <div className="min-w-0">
                                <div className="font-display font-bold text-xs text-stone-100 truncate flex items-center gap-1.5">
                                  <span className="truncate">{armor.name}</span>
                                  {armor.heroClass && (
                                    <span className="px-1 py-0.5 text-[9px] font-mono uppercase rounded-sm bg-indigo-950 border border-indigo-600/60 text-indigo-200 shrink-0">
                                      {HERO_CLASSES[armor.heroClass].name}
                                    </span>
                                  )}
                                </div>
                                <div className="text-[10px] font-mono text-sky-300">
                                  +{armor.defense} DEF · +{armor.bonusHp} HP {armor.hasWings ? '· Con Alas' : ''}
                                </div>
                              </div>
                            </div>
                            <button
                              type="button"
                              disabled={equipped}
                              onClick={() => engineRef.current?.withdrawVaultEquipment('armor', armorId)}
                              className={`shrink-0 px-2.5 py-1.5 text-[10px] font-mono uppercase rounded-sm ${
                                equipped
                                  ? 'bg-emerald-700 text-white'
                                  : 'bg-amber-600 hover:bg-amber-500 text-stone-950 font-bold cursor-pointer'
                              }`}
                            >
                              {equipped ? 'Equipada' : 'Equipar'}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="border-t border-stone-800 pt-3">
                    <h4 className="font-display font-bold text-xs uppercase text-rose-300 mb-2">
                      Armas del Baúl (Nv. 1 – Nv. 400)
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {TIERED_WEAPONS_ORDER.filter(
                        (id) => shopClassFilter === 'all' || ITEM_CATALOG[id].heroClass === shopClassFilter,
                      ).map((wId) => {
                        const w = ITEM_CATALOG[wId];
                        const equipped = hud.equippedWeapon === wId;
                        return (
                          <div
                            key={wId}
                            className={`border p-2.5 rounded-sm flex items-center justify-between gap-2 ${
                              equipped ? 'border-rose-400 bg-rose-950/30' : 'border-stone-800 bg-stone-900/75'
                            }`}
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <div className="w-10 h-10 shrink-0 rounded-sm border border-stone-700 bg-stone-950 flex items-center justify-center">
                                <ItemIcon itemId={wId} size={24} />
                              </div>
                              <div className="min-w-0">
                                <div className="font-display font-bold text-xs text-stone-100 truncate flex items-center gap-1.5">
                                  <span className="truncate">{w.name}</span>
                                  {w.heroClass && (
                                    <span className="px-1 py-0.5 text-[9px] font-mono uppercase rounded-sm bg-rose-950 border border-rose-600/60 text-rose-200 shrink-0">
                                      {HERO_CLASSES[w.heroClass].name}
                                    </span>
                                  )}
                                </div>
                                <div className="text-[10px] font-mono text-rose-300">
                                  {w.weaponDamage} Daño · Alcance {w.weaponRange}m
                                </div>
                              </div>
                            </div>
                            <button
                              type="button"
                              disabled={equipped}
                              onClick={() => engineRef.current?.withdrawVaultEquipment('weapon', wId)}
                              className={`shrink-0 px-2.5 py-1.5 text-[10px] font-mono uppercase rounded-sm ${
                                equipped
                                  ? 'bg-emerald-700 text-white'
                                  : 'bg-rose-600 hover:bg-rose-500 text-white font-bold cursor-pointer'
                              }`}
                            >
                              {equipped ? 'Equipada' : 'Equipar'}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {/* WORLD MAP */}
              {drawer === 'map' && (
                <div className="flex flex-col sm:flex-row gap-4 items-center sm:items-start">
                  <div className="border border-stone-700 rounded-sm overflow-hidden shrink-0">
                    <RadarMapSvg hud={hud} size={276} fullMode />
                  </div>
                  <div className="flex-1 space-y-2.5 text-xs w-full">
                    <div className="bg-stone-900/80 border border-stone-800 p-2.5 rounded-sm font-mono">
                      <div className="text-amber-300 font-bold">
                        {hud.mapName} — {hud.sectorName}
                      </div>
                      <div className="text-stone-400 mt-0.5">
                        Coords: X {Math.round(hud.playerX)} · Z {Math.round(hud.playerZ)} · {MAP_CONFIGS[hud.currentMap].subtitle}
                      </div>
                    </div>

                    <div className="bg-stone-900/80 border border-stone-800 p-2.5 rounded-sm space-y-1.5">
                      <div className="font-display font-bold uppercase text-amber-300">
                        Zonas de Leveo y Economía WarCity
                      </div>
                      <div className="grid grid-cols-1 gap-1 text-[10px] font-mono">
                        <div className="bg-stone-950/80 border border-stone-800 px-2 py-1 rounded-sm flex justify-between gap-2">
                          <span className="text-emerald-300 font-bold">Nv.1–99 · Afueras Ciudad</span>
                          <span className="text-stone-300">C. Cruda, Cobre, Hierro · 5k–15k Y/h</span>
                        </div>
                        <div className="bg-stone-950/80 border border-stone-800 px-2 py-1 rounded-sm flex justify-between gap-2">
                          <span className="text-sky-300 font-bold">Nv.100–199 · Vetas Oeste</span>
                          <span className="text-stone-300">Hierro Puro, Gemas, Elixir · 25k–50k Y/h</span>
                        </div>
                        <div className="bg-stone-950/80 border border-stone-800 px-2 py-1 rounded-sm flex justify-between gap-2">
                          <span className="text-orange-300 font-bold">Nv.200–299 · Ruinas (Party)</span>
                          <span className="text-stone-300">Acero Osc., Elixir Weapon · 80k–150k Y/h</span>
                        </div>
                        <div className="bg-stone-950/80 border border-stone-800 px-2 py-1 rounded-sm flex justify-between gap-2">
                          <span className="text-rose-300 font-bold">Nv.300–400 · Abismo (PvP)</span>
                          <span className="text-stone-300">Mitrilo, Esencias, Cofres · 250k–500k+ Y/h</span>
                        </div>
                      </div>
                    </div>

                    <div className="bg-stone-900/80 border border-amber-600/30 p-2.5 rounded-sm">
                      <div className="text-[11px] font-mono text-amber-400 flex items-center gap-1">
                        <Radio className="w-3 h-3" /> Objetivo Actual
                      </div>
                      <div className="font-semibold text-stone-100 mt-0.5">{hud.activeQuest.title}</div>
                      <div className="text-stone-400 text-[11px]">{hud.activeQuest.detail}</div>
                    </div>
                  </div>
                </div>
              )}

              {/* HEALER SHOP */}
              {drawer === 'shop_healer' && (
                <div className="space-y-4">
                  <div className="text-xs font-mono text-emerald-300 bg-emerald-950/30 border border-emerald-800/50 px-3 py-2 rounded-sm">
                    Boticario de WarCity — Pociones, raciones, pergaminos y compra de botín.
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {[...SHOP_HEALER_ITEMS, ...SHOP_SCROLL_ITEMS].map((id) => {
                      const item = ITEM_CATALOG[id];
                      const levelOk = !item.reqLevel || hud.isAdmin || hud.level >= item.reqLevel;
                      const price = item.buyPrice ?? 0;
                      const canBuy = levelOk && hud.coins >= price;
                      return (
                        <div key={id} className="border border-stone-800 bg-stone-900/70 p-3 rounded-sm flex flex-col justify-between gap-2">
                          <div className="flex items-start gap-2.5">
                            <div className="w-10 h-10 shrink-0 rounded-sm border border-stone-700 bg-stone-950 flex items-center justify-center">
                              <ItemIcon itemId={id} size={28} />
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center justify-between gap-1">
                                <span className="font-display font-bold text-sm text-stone-100 truncate">{item.name}</span>
                                <span className="font-mono text-xs text-amber-300 shrink-0">{price} Y</span>
                              </div>
                              <p className="text-xs text-stone-400 mt-0.5">{item.description}</p>
                            </div>
                          </div>
                          <button
                            type="button"
                            disabled={!canBuy}
                            onClick={() => engineRef.current?.buyShopItem(id)}
                            className={`py-1.5 text-xs font-display font-bold uppercase rounded-sm ${
                              canBuy ? 'bg-emerald-600 hover:bg-emerald-500 text-stone-950 cursor-pointer' : 'bg-stone-800 text-stone-500 cursor-not-allowed'
                            }`}
                          >
                            {!levelOk ? `Requiere Nv.${item.reqLevel}` : `Comprar (${price} Y)`}
                          </button>
                        </div>
                      );
                    })}
                  </div>

                  <div className="border-t border-stone-800 pt-3">
                    <h4 className="font-display font-bold text-xs uppercase text-stone-300 mb-2">Vender Botín</h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {hud.inventory
                        .filter((s) => Boolean(ITEM_CATALOG[s.itemId].sellPrice))
                        .map((slot) => {
                          const def = ITEM_CATALOG[slot.itemId];
                          return (
                            <div key={slot.itemId} className="border border-stone-800 bg-stone-900/50 px-2.5 py-2 rounded-sm flex items-center justify-between text-xs gap-2">
                              <div className="flex items-center gap-2 min-w-0">
                                <ItemIcon itemId={slot.itemId} size={22} />
                                <span className="text-stone-100 font-semibold truncate">{def.shortName}</span>
                                <span className="font-mono text-stone-400">x{slot.qty}</span>
                              </div>
                              <button
                                type="button"
                                onClick={() => engineRef.current?.sellInventoryItem(slot.itemId)}
                                className="px-2.5 py-1 bg-amber-600/20 border border-amber-500/50 hover:bg-amber-600 hover:text-stone-950 text-amber-300 font-mono rounded-sm shrink-0 cursor-pointer"
                              >
                                +{def.sellPrice} Y
                              </button>
                            </div>
                          );
                        })}
                    </div>
                  </div>
                </div>
              )}

              {/* BLACKSMITH: REPAIR, UPGRADES +0..+10, IRON FORGING & WEAPONS */}
              {drawer === 'shop_armorer' && (() => {
                const missingWepDur = Math.max(0, 100 - hud.weaponDurability);
                const missingArmDur = Math.max(0, 100 - hud.armorDurability);
                const repairCost = (missingWepDur + missingArmDur) * REPAIR_COST_PER_POINT;
                const wepSpec = getUpgradeSpec(hud.weaponUpgrade);
                const armSpec = getUpgradeSpec(hud.armorUpgrade);
                const hasWepMats = wepSpec
                  ? wepSpec.materials.every((m) => getQty(m.itemId) >= m.qty)
                  : false;
                const hasArmMats = armSpec
                  ? armSpec.materials.every((m) => getQty(m.itemId) >= m.qty)
                  : false;

                return (
                <div className="space-y-4">
                  <div className="text-xs font-mono text-amber-300 bg-amber-950/30 border border-amber-800/50 px-3 py-2 rounded-sm space-y-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="flex items-center gap-1.5">
                        <Pickaxe className="w-4 h-4 shrink-0" />
                        Herrero de WarCity — Forja, Reparación y Mejoras +0→+10 (6 Clases).
                      </span>
                      <span className="text-sky-300">
                        Cobre: {getQty('copper_ore')} · Hierro: {getQty('iron_ore')} · H.Puro: {getQty('pure_iron')} · Ac.Osc: {getQty('dark_steel')} · Mitrilo: {getQty('mithril_ore')}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] text-stone-400">
                      <span>
                        Minerales, Gemas ({getQty('minor_gem')}) y Elixir Weapon ({getQty('upgrade_scroll')}) salen al picar Hierro/Metal o de Jefes.
                      </span>
                      <label className="flex items-center gap-1.5 text-sky-300 cursor-pointer font-bold">
                        <input
                          type="checkbox"
                          checked={useUpgradeScroll && getQty('upgrade_scroll') > 0}
                          disabled={getQty('upgrade_scroll') <= 0}
                          onChange={(e) => setUseUpgradeScroll(e.target.checked)}
                          className="accent-sky-400"
                        />
                        <span>Usar Elixir Weapon (+35% éxito +0→+5/+10 · {getQty('upgrade_scroll')})</span>
                      </label>
                    </div>
                  </div>

                  {/* Coin Sinks: Reparación + Forja de Mejora +0 -> +10 */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
                    <div className="border border-stone-800 bg-stone-900/80 p-2.5 rounded-sm flex flex-col justify-between gap-2">
                      <div>
                        <div className="font-display font-bold text-xs uppercase text-emerald-300 flex items-center gap-1.5">
                          <Wrench className="w-3.5 h-3.5" /> Reparar Equipo
                        </div>
                        <div className="text-[11px] font-mono text-stone-300 mt-1">
                          Arma: {hud.weaponDurability}% · Armadura: {hud.armorDurability}%
                        </div>
                      </div>
                      <button
                        type="button"
                        disabled={repairCost <= 0 || hud.coins < repairCost}
                        onClick={() => engineRef.current?.repairEquipment()}
                        className={`py-1.5 text-[11px] font-display font-bold uppercase rounded-sm ${
                          repairCost > 0 && hud.coins >= repairCost
                            ? 'bg-emerald-600 hover:bg-emerald-500 text-stone-950 cursor-pointer'
                            : 'bg-stone-800 text-stone-500 cursor-not-allowed'
                        }`}
                      >
                        {repairCost <= 0 ? 'Equipo al 100%' : `Reparar (${repairCost} Y)`}
                      </button>
                    </div>

                    <div className="border border-rose-800/50 bg-stone-900/80 p-2.5 rounded-sm flex flex-col justify-between gap-2">
                      <div>
                        <div className="font-display font-bold text-xs uppercase text-rose-300">
                          Mejorar Arma (+{hud.weaponUpgrade})
                        </div>
                        {wepSpec ? (
                          <div className="text-[10px] font-mono text-stone-300 mt-1 space-y-0.5">
                            <div>
                              Próx: +{wepSpec.nextLevel} (
                              {Math.min(
                                100,
                                Math.round(
                                  (wepSpec.successRate + (useUpgradeScroll && getQty('upgrade_scroll') > 0 ? 0.35 : 0)) * 100,
                                ),
                              )}
                              % éxito) · {wepSpec.coins} Y
                            </div>
                            <div className="text-amber-200/90">
                              {wepSpec.materials
                                .map((m) => `${ITEM_CATALOG[m.itemId].shortName} ${getQty(m.itemId)}/${m.qty}`)
                                .join(' · ')}
                            </div>
                          </div>
                        ) : (
                          <div className="text-[10px] font-mono text-emerald-400 mt-1">Nivel máximo +10 alcanzado</div>
                        )}
                      </div>
                      <button
                        type="button"
                        disabled={!wepSpec || !hasWepMats || hud.coins < (wepSpec?.coins ?? 0)}
                        onClick={() =>
                          engineRef.current?.upgradeEquippedItem(
                            'weapon',
                            useUpgradeScroll && getQty('upgrade_scroll') > 0,
                          )
                        }
                        className={`py-1.5 text-[11px] font-display font-bold uppercase rounded-sm ${
                          wepSpec && hasWepMats && hud.coins >= wepSpec.coins
                            ? 'bg-rose-600 hover:bg-rose-500 text-white cursor-pointer'
                            : 'bg-stone-800 text-stone-500 cursor-not-allowed'
                        }`}
                      >
                        {!wepSpec ? 'Máximo +10' : `Refinar Arma +${wepSpec.nextLevel}`}
                      </button>
                    </div>

                    <div className="border border-sky-800/50 bg-stone-900/80 p-2.5 rounded-sm flex flex-col justify-between gap-2">
                      <div>
                        <div className="font-display font-bold text-xs uppercase text-sky-300">
                          Mejorar Armadura (+{hud.armorUpgrade})
                        </div>
                        {armSpec ? (
                          <div className="text-[10px] font-mono text-stone-300 mt-1 space-y-0.5">
                            <div>
                              Próx: +{armSpec.nextLevel} (
                              {Math.min(
                                100,
                                Math.round(
                                  (armSpec.successRate + (useUpgradeScroll && getQty('upgrade_scroll') > 0 ? 0.35 : 0)) * 100,
                                ),
                              )}
                              % éxito) · {armSpec.coins} Y
                            </div>
                            <div className="text-amber-200/90">
                              {armSpec.materials
                                .map((m) => `${ITEM_CATALOG[m.itemId].shortName} ${getQty(m.itemId)}/${m.qty}`)
                                .join(' · ')}
                            </div>
                          </div>
                        ) : (
                          <div className="text-[10px] font-mono text-emerald-400 mt-1">Nivel máximo +10 alcanzado</div>
                        )}
                      </div>
                      <button
                        type="button"
                        disabled={!armSpec || !hasArmMats || hud.coins < (armSpec?.coins ?? 0)}
                        onClick={() =>
                          engineRef.current?.upgradeEquippedItem(
                            'armor',
                            useUpgradeScroll && getQty('upgrade_scroll') > 0,
                          )
                        }
                        className={`py-1.5 text-[11px] font-display font-bold uppercase rounded-sm ${
                          armSpec && hasArmMats && hud.coins >= armSpec.coins
                            ? 'bg-sky-600 hover:bg-sky-500 text-white cursor-pointer'
                            : 'bg-stone-800 text-stone-500 cursor-not-allowed'
                        }`}
                      >
                        {!armSpec ? 'Máximo +10' : `Refinar Armadura +${armSpec.nextLevel}`}
                      </button>
                    </div>
                  </div>

                  {/* Class Filter */}
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setShopClassFilter('all')}
                      className={`px-2.5 py-1 text-[11px] font-mono uppercase rounded-sm border cursor-pointer ${
                        shopClassFilter === 'all'
                          ? 'bg-amber-600 border-amber-400 text-stone-950 font-bold'
                          : 'bg-stone-900 border-stone-700 text-stone-300'
                      }`}
                    >
                      Todas
                    </button>
                    {HERO_CLASS_ORDER.map((cid) => (
                      <button
                        key={cid}
                        type="button"
                        onClick={() => setShopClassFilter(cid)}
                        className={`px-2.5 py-1 text-[11px] font-mono uppercase rounded-sm border cursor-pointer ${
                          shopClassFilter === cid
                            ? 'bg-amber-600 border-amber-400 text-stone-950 font-bold'
                            : hud.heroClass === cid
                              ? 'bg-stone-900 border-amber-500/60 text-amber-200'
                              : 'bg-stone-900 border-stone-700 text-stone-300'
                        }`}
                      >
                        {HERO_CLASSES[cid].name}{hud.heroClass === cid ? ' ★' : ''}
                      </button>
                    ))}
                  </div>

                  {/* Forging Iron Armors */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {(Object.keys(ARMOR_CATALOG) as ArmorId[])
                      .filter(
                        (armorId) =>
                          shopClassFilter === 'all' || ARMOR_CATALOG[armorId].heroClass === shopClassFilter,
                      )
                      .map((armorId) => {
                      const armor = ARMOR_CATALOG[armorId];
                      const owned = hud.ownedArmors.includes(armorId);
                      const equipped = hud.equippedArmor === armorId;
                      const isForge = armor.source === 'forge';
                      const needIron = armor.forgeIron ?? 0;
                      const needMetal = armor.forgeMetal ?? 0;
                      const hasMaterials = getQty('iron_ore') >= needIron && getQty('refined_metal') >= needMetal;
                      const levelOk = hud.isAdmin || hud.level >= armor.reqLevel;
                      const canAfford = hud.coins >= armor.price;

                      return (
                        <div
                          key={armorId}
                          className={`border p-3 rounded-sm flex flex-col justify-between gap-2 ${
                            equipped ? 'border-amber-400 bg-amber-950/25' : 'border-stone-800 bg-stone-900/70'
                          }`}
                        >
                          <div className="flex items-start gap-2.5">
                            <div className="w-10 h-10 shrink-0 rounded-sm border border-stone-700 bg-stone-950 flex items-center justify-center">
                              <ArmorIcon armorId={armorId} size={28} />
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center justify-between gap-1">
                                <span className="font-display font-bold text-sm text-stone-100 truncate">{armor.name}</span>
                                <span className="font-mono text-xs text-sky-300 shrink-0">+{armor.defense} DEF</span>
                              </div>
                              <div className="flex items-center gap-1.5 mt-0.5">
                                <span className="px-1.5 py-0.5 text-[9px] font-mono uppercase rounded-sm bg-stone-800 border border-stone-700 text-amber-300">
                                  {armor.heroClass ? HERO_CLASSES[armor.heroClass].name : 'Universal'}
                                </span>
                                {armor.heroClass === hud.heroClass && (
                                  <span className="text-[9px] font-mono text-emerald-400">+12% Maestría</span>
                                )}
                              </div>
                              <p className="text-xs text-stone-400 mt-1">{armor.description}</p>
                              <div className="text-[11px] font-mono text-amber-300/90 mt-1">
                                {isForge
                                  ? `Forja: ${needIron} Hierro + ${needMetal} Metal · Nv.${armor.reqLevel}`
                                  : `Nv.${armor.reqLevel} · +${armor.bonusHp} HP Máx`}
                              </div>
                            </div>
                          </div>

                          <div className="flex gap-1.5">
                            {isForge && !owned ? (
                              <>
                                <button
                                  type="button"
                                  disabled={!hasMaterials}
                                  onClick={() => engineRef.current?.forgeArmorWithIron(armorId)}
                                  className={`flex-1 py-1.5 text-[11px] font-display font-bold uppercase rounded-sm ${
                                    hasMaterials
                                      ? 'bg-sky-600 hover:bg-sky-500 text-white cursor-pointer'
                                      : 'bg-stone-800 text-stone-500 cursor-not-allowed'
                                  }`}
                                >
                                  Forjar ({needIron}H/{needMetal}M)
                                </button>
                                <button
                                  type="button"
                                  disabled={!levelOk || !canAfford}
                                  onClick={() => engineRef.current?.buyOrEquipArmor(armorId)}
                                  className={`px-2.5 py-1.5 text-[11px] font-mono rounded-sm ${
                                    levelOk && canAfford
                                      ? 'bg-amber-600 hover:bg-amber-500 text-stone-950 font-bold cursor-pointer'
                                      : 'bg-stone-800 text-stone-500 cursor-not-allowed'
                                  }`}
                                >
                                  {armor.price} Y
                                </button>
                              </>
                            ) : (
                              <button
                                type="button"
                                disabled={equipped || (!owned && (!levelOk || !canAfford))}
                                onClick={() => engineRef.current?.buyOrEquipArmor(armorId)}
                                className={`w-full py-1.5 text-xs font-display font-bold uppercase rounded-sm ${
                                  equipped
                                    ? 'bg-emerald-700 text-white cursor-default'
                                    : owned
                                      ? 'bg-stone-700 hover:bg-stone-600 text-white cursor-pointer'
                                      : levelOk && canAfford
                                        ? 'bg-amber-600 hover:bg-amber-500 text-stone-950 cursor-pointer'
                                        : 'bg-stone-800 text-stone-500 cursor-not-allowed'
                                }`}
                              >
                                {equipped
                                  ? 'Equipada'
                                  : owned
                                    ? 'Equipar'
                                    : !levelOk
                                      ? `Requiere Nv.${armor.reqLevel}`
                                      : `Comprar (${armor.price} Y)`}
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Pickaxe, Minerals & Weapons */}
                  <div className="border-t border-stone-800 pt-3">
                    <h4 className="font-display font-bold text-xs uppercase text-stone-300 mb-2">
                      Pico de Minero, Minerales y Armas Marciales
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      {SHOP_MINING_AND_WEAPONS.filter(
                        (wId) => shopClassFilter === 'all' || ITEM_CATALOG[wId].heroClass === shopClassFilter,
                      ).map((wId) => {
                        const w = ITEM_CATALOG[wId];
                        const price = w.buyPrice ?? 0;
                        const levelOk = !w.reqLevel || hud.isAdmin || hud.level >= w.reqLevel;
                        const canBuy = levelOk && hud.coins >= price;
                        return (
                          <div key={wId} className="border border-stone-800 bg-stone-900/70 p-2.5 rounded-sm flex flex-col justify-between gap-2">
                            <div>
                              <div className="flex items-center gap-2">
                                <div className="w-8 h-8 shrink-0 rounded-sm border border-stone-700 bg-stone-950 flex items-center justify-center">
                                  <ItemIcon itemId={wId} size={22} />
                                </div>
                                <div className="min-w-0">
                                  <div className="font-display font-bold text-xs text-stone-100 truncate">{w.name}</div>
                                  {w.heroClass && (
                                    <span className="inline-block px-1 py-0.2 text-[9px] font-mono uppercase rounded-sm bg-rose-950 border border-rose-700/60 text-rose-200">
                                      {HERO_CLASSES[w.heroClass].name}
                                    </span>
                                  )}
                                </div>
                              </div>
                              <div className="text-[11px] font-mono text-rose-300 mt-1">
                                {w.weaponDamage ? `${w.weaponDamage} Daño · Nv.${w.reqLevel ?? 1}` : 'Material de Forja'}
                              </div>
                              <p className="text-[11px] text-stone-400 mt-0.5">{w.description}</p>
                            </div>
                            <button
                              type="button"
                              disabled={!canBuy}
                              onClick={() => engineRef.current?.buyShopItem(wId)}
                              className={`py-1.5 text-[11px] font-display font-bold uppercase rounded-sm ${
                                canBuy ? 'bg-amber-600 hover:bg-amber-500 text-stone-950 cursor-pointer' : 'bg-stone-800 text-stone-500 cursor-not-allowed'
                              }`}
                            >
                              {!levelOk ? `Nv.${w.reqLevel}` : `Comprar (${price} Y)`}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
                );
              })()}

              {/* SKILL MASTER */}
              {drawer === 'shop_skillmaster' && (
                <div className="space-y-4">
                  <div className="text-xs font-mono text-indigo-300 bg-indigo-950/35 border border-indigo-800/50 px-3 py-2 rounded-sm flex items-center gap-2">
                    <BookOpen className="w-4 h-4 shrink-0" />
                    <span>Maestro de Libros — Tomos Universales (Q/R/T/V) y Combo Ordenado de 6 Clases (1° Z → 2° X → 3° G → 4° U).</span>
                  </div>

                  {/* Class Filter */}
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setShopClassFilter('all')}
                      className={`px-2.5 py-1 text-[11px] font-mono uppercase rounded-sm border cursor-pointer ${
                        shopClassFilter === 'all'
                          ? 'bg-indigo-600 border-indigo-400 text-white font-bold'
                          : 'bg-stone-900 border-stone-700 text-stone-300'
                      }`}
                    >
                      Todos ({MARTIAL_SKILLS.length})
                    </button>
                    {HERO_CLASS_ORDER.map((cid) => (
                      <button
                        key={cid}
                        type="button"
                        onClick={() => setShopClassFilter(cid)}
                        className={`px-2.5 py-1 text-[11px] font-mono uppercase rounded-sm border cursor-pointer ${
                          shopClassFilter === cid
                            ? 'bg-indigo-600 border-indigo-400 text-white font-bold'
                            : hud.heroClass === cid
                              ? 'bg-stone-900 border-sky-400/60 text-sky-200'
                              : 'bg-stone-900 border-stone-700 text-stone-300'
                        }`}
                      >
                        {HERO_CLASSES[cid].name}{hud.heroClass === cid ? ' ★' : ''}
                      </button>
                    ))}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {MARTIAL_SKILLS.filter(
                      (sk) =>
                        shopClassFilter === 'all' ||
                        sk.heroClass === shopClassFilter ||
                        sk.heroClass === 'all',
                    ).map((sk) => {
                      const rank = hud.martialRanks[sk.id] ?? 0;
                      const nextReqLvl = sk.reqLevel + rank;
                      const price = sk.bookPrice + rank * 45;
                      const maxed = rank >= 5;
                      const levelOk = hud.isAdmin || hud.level >= nextReqLvl;
                      const canBuy = !maxed && levelOk && hud.coins >= price;

                      return (
                        <div key={sk.id} className="border border-stone-800 bg-stone-900/75 p-3 rounded-sm flex flex-col justify-between gap-2.5">
                          <div className="flex items-start gap-2.5">
                            <div className="w-10 h-10 shrink-0 rounded-sm border border-stone-700 bg-stone-950 flex items-center justify-center">
                              <SkillBookIcon skillId={sk.id} accent={sk.accentColor} size={26} />
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center justify-between gap-1">
                                <span className="font-display font-bold text-sm text-stone-100 truncate">{sk.bookName}</span>
                                <span
                                  className="px-1.5 py-0.5 text-[10px] font-mono rounded-sm text-stone-950 font-bold shrink-0"
                                  style={{ backgroundColor: sk.accentColor }}
                                >
                                  [{sk.keyHint}] {rank > 0 ? `R${rank}` : 'Nuevo'}
                                </span>
                              </div>
                              <div className="flex items-center gap-1.5 mt-0.5">
                                <span className="px-1.5 py-0.5 text-[9px] font-mono uppercase rounded-sm bg-stone-800 border border-stone-700 text-amber-300">
                                  {sk.heroClass === 'all' ? 'Todas las Clases' : HERO_CLASSES[sk.heroClass].name}
                                </span>
                                {sk.heroClass === hud.heroClass && (
                                  <span className="text-[9px] font-mono text-emerald-400">+25% Maestría</span>
                                )}
                              </div>
                              <p className="text-xs text-stone-400 mt-1">{sk.description}</p>
                            </div>
                          </div>

                          <button
                            type="button"
                            disabled={!canBuy}
                            onClick={() => engineRef.current?.buySkillBook(sk.id)}
                            className={`py-1.5 text-xs font-display font-bold uppercase rounded-sm ${
                              maxed
                                ? 'bg-emerald-800 text-emerald-200 cursor-default'
                                : canBuy
                                  ? 'bg-indigo-500 hover:bg-indigo-400 text-white cursor-pointer'
                                  : 'bg-stone-800 text-stone-500 cursor-not-allowed'
                            }`}
                          >
                            {maxed ? 'Dominada (M5)' : !levelOk ? `Requiere Nv.${nextReqLvl}` : `Comprar Libro (${price} Y)`}
                          </button>
                        </div>
                      );
                    })}
                  </div>

                  <div className="border-t border-stone-800 pt-3">
                    <h4 className="font-display font-bold text-xs uppercase text-amber-300 mb-2 flex items-center gap-1.5">
                      <ScrollText className="w-3.5 h-3.5" /> Pergaminos
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {SHOP_SCROLL_ITEMS.map((id) => {
                        const item = ITEM_CATALOG[id];
                        const levelOk = !item.reqLevel || hud.isAdmin || hud.level >= item.reqLevel;
                        const price = item.buyPrice ?? 0;
                        const canBuy = levelOk && hud.coins >= price;
                        return (
                          <div key={id} className="border border-stone-800 bg-stone-900/75 p-2.5 rounded-sm flex flex-col justify-between gap-2">
                            <div className="flex items-start gap-2.5">
                              <div className="w-9 h-9 shrink-0 rounded-sm border border-stone-700 bg-stone-950 flex items-center justify-center">
                                <ItemIcon itemId={id} size={24} />
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center justify-between gap-1">
                                  <span className="font-display font-bold text-xs text-stone-100 truncate">{item.name}</span>
                                  <span className="font-mono text-xs text-amber-300 shrink-0">{price} Y</span>
                                </div>
                                <p className="text-[11px] text-stone-400 mt-0.5">{item.description}</p>
                              </div>
                            </div>
                            <button
                              type="button"
                              disabled={!canBuy}
                              onClick={() => engineRef.current?.buyShopItem(id)}
                              className={`py-1.5 text-xs font-display font-bold uppercase rounded-sm ${
                                canBuy ? 'bg-amber-600 hover:bg-amber-500 text-stone-950 cursor-pointer' : 'bg-stone-800 text-stone-500 cursor-not-allowed'
                              }`}
                            >
                              {!levelOk ? `Requiere Nv.${item.reqLevel}` : `Comprar (${price} Y)`}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {/* EQUIPMENT PAPERDOLL + SEPARATE INVENTORY */}
              {drawer === 'bag' && (
                <EquipmentInventoryPanel
                  hud={hud}
                  onUseOrEquipItem={(itemId) => engineRef.current?.useOrEquipItem(itemId)}
                  onEquipArmor={(armorId) => engineRef.current?.buyOrEquipArmor(armorId)}
                  onAssignHotbar={(slotIndex, itemId) =>
                    engineRef.current?.assignHotbarSlot(slotIndex, itemId)
                  }
                  onSellItem={(itemId) => engineRef.current?.sellInventoryItem(itemId)}
                  onToggleFlight={() => engineRef.current?.toggleFlight()}
                />
              )}

              {/* CRAFTING */}
              {drawer === 'craft' && (
                <>
                  <div className="flex items-center justify-between text-xs font-mono text-stone-400 bg-stone-900/70 px-3 py-2 border border-stone-800 rounded-sm">
                    <span>
                      Fogata cercana:{' '}
                      <strong className={hud.nearFire ? 'text-amber-400' : 'text-stone-400'}>
                        {hud.nearFire ? 'ACTIVA' : 'NO'}
                      </strong>
                    </span>
                    <span>Nivel {hud.level}</span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                    {CRAFTING_RECIPES.map((recipe) => {
                      const hasIngredients = recipe.ingredients.every((ing) => getQty(ing.itemId) >= ing.qty);
                      const levelOk = !recipe.reqLevel || hud.isAdmin || hud.level >= recipe.reqLevel;
                      const fireOk = !recipe.requiresCampfire || hud.nearFire;
                      const canCraft = hasIngredients && levelOk && fireOk;

                      return (
                        <div key={recipe.id} className="border border-stone-800 bg-stone-900/65 p-3 rounded-sm flex flex-col justify-between gap-2">
                          <div>
                            <div className="flex items-center justify-between gap-2">
                              <h3 className="font-display font-bold text-sm text-stone-100">{recipe.name}</h3>
                              <span className="text-[10px] font-mono uppercase px-1.5 py-0.5 bg-stone-800 text-stone-300 rounded-sm">
                                {recipe.category}
                              </span>
                            </div>
                            <p className="text-xs text-stone-400 mt-1">{recipe.description}</p>
                            <div className="mt-2 flex flex-wrap gap-1.5">
                              {recipe.ingredients.map((ing) => {
                                const owned = getQty(ing.itemId);
                                const ok = owned >= ing.qty;
                                return (
                                  <span
                                    key={ing.itemId}
                                    className={`text-[11px] font-mono px-1.5 py-0.5 border rounded-sm ${
                                      ok ? 'border-emerald-700/60 bg-emerald-950/40 text-emerald-300' : 'border-rose-800/60 bg-rose-950/30 text-rose-300'
                                    }`}
                                  >
                                    {ITEM_CATALOG[ing.itemId].shortName} {owned}/{ing.qty}
                                  </span>
                                );
                              })}
                            </div>
                          </div>

                          <button
                            type="button"
                            disabled={!canCraft}
                            onClick={() => engineRef.current?.craftRecipe(recipe.id)}
                            className={`w-full py-1.5 text-xs font-display font-bold uppercase tracking-wider rounded-sm ${
                              canCraft ? 'bg-amber-600 hover:bg-amber-500 text-stone-950 cursor-pointer' : 'bg-stone-800 text-stone-500 cursor-not-allowed'
                            }`}
                          >
                            {!levelOk
                              ? `Requiere Nv.${recipe.reqLevel}`
                              : !fireOk
                                ? 'Requiere Fogata'
                                : recipe.buildType
                                  ? 'Construir Aquí'
                                  : 'Fabricar'}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </>
              )}

              {/* SKILLS & QUESTS */}
              {drawer === 'skills' && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 bg-stone-900/80 border border-stone-800 p-3 rounded-sm text-xs font-mono">
                    <span className="text-stone-300">
                      {hud.playerName} ({hud.gender === 'female' ? 'Mujer' : 'Hombre'}) ·{' '}
                      <strong className="text-amber-300">{HERO_CLASSES[hud.heroClass].name}</strong> · Puntos:{' '}
                      <strong className="text-emerald-400 text-sm">{hud.skillPoints}</strong>
                    </span>
                    <span className="text-stone-400">
                      Bajas: {hud.kills} · Armadura: {ARMOR_CATALOG[hud.equippedArmor].shortName}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
                    {(
                      [
                        { key: 'vigor' as keyof SkillStats, title: 'Vigor del Yermo', desc: '+25 HP Máx y +2 Defensa física por rango.' },
                        { key: 'survival' as keyof SkillStats, title: 'Supervivencia', desc: '+15 Estamina, menor hambre/sed y botín extra.' },
                        { key: 'combat' as keyof SkillStats, title: 'Combate Marcial', desc: '+6 Daño base en ataques y habilidades.' },
                      ] as const
                    ).map((s) => (
                      <div key={s.key} className="border border-stone-800 bg-stone-900/70 p-3 rounded-sm flex flex-col justify-between gap-3">
                        <div>
                          <div className="flex items-center justify-between">
                            <span className="font-display font-bold text-sm text-stone-100">{s.title}</span>
                            <span className="font-mono text-xs text-amber-400">Rango {hud.skills[s.key]}</span>
                          </div>
                          <p className="text-xs text-stone-400 mt-1">{s.desc}</p>
                        </div>
                        <button
                          type="button"
                          disabled={hud.skillPoints <= 0}
                          onClick={() => engineRef.current?.upgradeSkill(s.key)}
                          className={`py-1.5 text-xs font-display font-bold uppercase rounded-sm ${
                            hud.skillPoints > 0 ? 'bg-emerald-600 hover:bg-emerald-500 text-stone-950 cursor-pointer' : 'bg-stone-800 text-stone-500 cursor-not-allowed'
                          }`}
                        >
                          Mejorar (+1)
                        </button>
                      </div>
                    ))}
                  </div>

                  <div className="border-t border-stone-800 pt-3">
                    <h4 className="font-display font-bold text-xs uppercase tracking-wider text-stone-300 mb-2">
                      Bitácora de WarCity
                    </h4>
                    <div className="space-y-1.5">
                      {hud.quests.map((q) => (
                        <div
                          key={q.id}
                          className={`px-3 py-2 border rounded-sm flex items-center justify-between text-xs ${
                            q.done ? 'border-emerald-800/60 bg-emerald-950/25 text-emerald-300' : 'border-stone-800 bg-stone-900/50 text-stone-300'
                          }`}
                        >
                          <div>
                            <div className="font-semibold">{q.title}</div>
                            <div className="text-[11px] text-stone-400">{q.detail}</div>
                          </div>
                          <span className="font-mono text-[11px]">
                            {q.done ? 'COMPLETO' : `${q.progress}/${q.target}`}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
              {/* ESTABLO DE MONTURAS */}
              {drawer === 'shop_stable' && (
                <div className="space-y-4">
                  <div className="text-xs font-mono text-emerald-300 bg-emerald-950/35 border border-emerald-800/50 px-3 py-2 rounded-sm flex items-center justify-between gap-2">
                    <span>
                      Establo de WarCity — Compra y equipa caballos de guerra para viajar más rápido. Tecla [H].
                    </span>
                    <span className="text-amber-300 font-bold shrink-0">
                      {hud.equippedHorse !== 'none'
                        ? HORSE_CATALOG[hud.equippedHorse].shortName
                        : 'Sin caballo'}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    {HORSE_ORDER.map((hId) => {
                      const horse = HORSE_CATALOG[hId];
                      const owned = hud.ownedHorses.includes(hId);
                      const equipped = hud.equippedHorse === hId;
                      const levelOk = hud.isAdmin || hud.level >= horse.reqLevel;
                      const canAfford = hud.coins >= horse.price;

                      return (
                        <div
                          key={hId}
                          className={`border p-3 rounded-sm flex flex-col justify-between gap-2.5 ${
                            equipped
                              ? 'border-emerald-400 bg-emerald-950/25'
                              : 'border-stone-800 bg-stone-900/75'
                          }`}
                        >
                          <div>
                            <div className="flex items-center gap-2.5">
                              <div className="w-11 h-11 shrink-0 rounded-sm border border-stone-700 bg-stone-950 flex items-center justify-center">
                                <HorseIcon horseId={hId} size={30} />
                              </div>
                              <div className="min-w-0">
                                <div className="font-display font-bold text-sm text-stone-100 leading-tight">
                                  {horse.name}
                                </div>
                                <div className="text-[10px] font-mono text-emerald-300 mt-0.5">
                                  Vel. x{horse.speedMult.toFixed(2)} · Nv.{horse.reqLevel}
                                </div>
                              </div>
                            </div>
                            <p className="text-xs text-stone-400 mt-2">{horse.description}</p>
                          </div>

                          <button
                            type="button"
                            disabled={equipped || (!owned && (!levelOk || !canAfford))}
                            onClick={() => engineRef.current?.buyOrEquipHorse(hId)}
                            className={`w-full py-1.5 text-xs font-display font-bold uppercase rounded-sm ${
                              equipped
                                ? 'bg-emerald-700 text-white cursor-default'
                                : owned
                                  ? 'bg-stone-700 hover:bg-stone-600 text-white cursor-pointer'
                                  : levelOk && canAfford
                                    ? 'bg-amber-600 hover:bg-amber-500 text-stone-950 cursor-pointer'
                                    : 'bg-stone-800 text-stone-500 cursor-not-allowed'
                            }`}
                          >
                            {equipped
                              ? 'Equipado [H]'
                              : owned
                                ? 'Equipar Caballo'
                                : !levelOk
                                  ? `Requiere Nv.${horse.reqLevel}`
                                  : `Comprar (${horse.price} Y)`}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* CONTRATOS DIARIOS */}
              {drawer === 'contracts' && (
                <div className="space-y-3">
                  <div className="text-xs font-mono text-amber-300 bg-amber-950/30 border border-amber-800/50 px-3 py-2 rounded-sm flex items-center justify-between gap-2">
                    <span className="flex items-center gap-1.5">
                      <Award className="w-4 h-4 shrink-0" />
                      Contratos Diarios de WarCity — Día {hud.dayCount}
                    </span>
                    <span className="text-emerald-300">Recompensa en Yuanes y XP</span>
                  </div>
                  <div className="space-y-2">
                    {hud.dailyContracts.map((c) => {
                      const ready = c.progress >= c.target && !c.claimed;
                      return (
                        <div
                          key={c.id}
                          className={`border p-3 rounded-sm flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 ${
                            c.claimed
                              ? 'border-emerald-800/50 bg-emerald-950/20'
                              : ready
                                ? 'border-amber-400 bg-amber-950/30'
                                : 'border-stone-800 bg-stone-900/75'
                          }`}
                        >
                          <div className="min-w-0 flex-1">
                            <div className="font-display font-bold text-sm text-stone-100">{c.title}</div>
                            <div className="text-xs text-stone-400 mt-0.5">{c.desc}</div>
                            <div className="flex items-center gap-3 text-[11px] font-mono mt-1.5">
                              <span className="text-sky-300">
                                Progreso: {Math.min(c.progress, c.target)}/{c.target}
                              </span>
                              <span className="text-amber-300">
                                Premio: +{c.rewardCoins} Y · +{c.rewardXp} XP
                              </span>
                            </div>
                          </div>
                          <button
                            type="button"
                            disabled={!ready}
                            onClick={() => engineRef.current?.claimDailyContract(c.id)}
                            className={`px-3.5 py-2 text-xs font-display font-bold uppercase rounded-sm shrink-0 ${
                              c.claimed
                                ? 'bg-emerald-800/60 text-emerald-200 cursor-default'
                                : ready
                                  ? 'bg-amber-500 hover:bg-amber-400 text-stone-950 cursor-pointer'
                                  : 'bg-stone-800 text-stone-500 cursor-not-allowed'
                            }`}
                          >
                            {c.claimed ? 'Reclamado ✓' : ready ? 'Reclamar' : 'En Curso'}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* PANEL DE CONTROL ADMINISTRADOR */}
              {drawer === 'admin' && hud.isAdmin && (
                <div className="space-y-4">
                  <div className="bg-rose-950/40 border border-amber-500/60 p-3 rounded-sm flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
                    <span className="text-amber-200 font-bold flex items-center gap-1.5">
                      <Crown className="w-4 h-4 text-amber-300" />
                      Panel de Control Administrador
                    </span>
                    <span className="text-stone-300">
                      Cuentas: {adminAccounts.length} · Pagos Pendientes:{' '}
                      <strong className="text-amber-300">
                        {tierRequests.filter((r) => r.status === 'pending').length}
                      </strong>
                    </span>
                  </div>

                  {/* Solicitudes de Pago USDT BEP-20 */}
                  <div className="space-y-2">
                    <h4 className="font-display font-bold text-xs uppercase text-amber-300">
                      Solicitudes de Nivel USDT BEP-20 ({tierRequests.length})
                    </h4>
                    {tierRequests.length === 0 ? (
                      <div className="text-xs font-mono text-stone-500 bg-stone-900/50 border border-stone-800 p-3 rounded-sm">
                        Sin comprobantes de pago recibidos aún.
                      </div>
                    ) : (
                      <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                        {tierRequests.map((req) => (
                          <div
                            key={req.id}
                            className={`border p-2.5 rounded-sm flex flex-col sm:flex-row sm:items-center justify-between gap-2 ${
                              req.status === 'pending'
                                ? 'border-amber-500/65 bg-amber-950/20'
                                : req.status === 'approved'
                                  ? 'border-emerald-700/60 bg-emerald-950/15'
                                  : 'border-rose-800/60 bg-rose-950/15'
                            }`}
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <button
                                type="button"
                                onClick={() => setPreviewReceipt(req)}
                                className="w-12 h-12 shrink-0 rounded-sm border border-stone-600 overflow-hidden bg-stone-950 cursor-pointer"
                                title="Ver comprobante ampliado"
                              >
                                <img
                                  src={req.receiptImage}
                                  alt="Comprobante"
                                  className="w-full h-full object-cover"
                                />
                              </button>
                              <div className="min-w-0">
                                <div className="font-display font-bold text-xs text-stone-100 truncate">
                                  {req.playerName} · Nv.{req.requestedLevel} (${req.priceUsdt} USDT)
                                </div>
                                <div className="text-[10px] font-mono text-stone-400 truncate">
                                  {req.email} · {HERO_CLASSES[req.heroClass]?.name || req.heroClass}
                                </div>
                                {req.txHash && (
                                  <div className="text-[10px] font-mono text-sky-300 truncate">
                                    Tx: {req.txHash}
                                  </div>
                                )}
                              </div>
                            </div>

                            <div className="flex items-center gap-1.5 shrink-0">
                              {req.status === 'pending' ? (
                                <>
                                  <button
                                    type="button"
                                    onClick={() => adminApproveTierRequest(req)}
                                    className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-500 text-stone-950 text-[10px] font-mono font-bold uppercase rounded-sm flex items-center gap-1 cursor-pointer"
                                  >
                                    <CheckCircle2 className="w-3 h-3" /> Aprobar
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => adminRejectTierRequest(req.id)}
                                    className="px-2.5 py-1 bg-rose-700 hover:bg-rose-600 text-white text-[10px] font-mono uppercase rounded-sm cursor-pointer"
                                  >
                                    Rechazar
                                  </button>
                                </>
                              ) : (
                                <span
                                  className={`px-2 py-0.5 text-[10px] font-mono uppercase rounded-sm ${
                                    req.status === 'approved'
                                      ? 'bg-emerald-800 text-emerald-200'
                                      : 'bg-rose-900 text-rose-200'
                                  }`}
                                >
                                  {req.status === 'approved' ? 'Aprobado' : 'Rechazado'}
                                </span>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Solicitudes de Retiro de Yuanes */}
                  <div className="border-t border-stone-800 pt-3 space-y-2">
                    <h4 className="font-display font-bold text-xs uppercase text-emerald-300">
                      Solicitudes de Retiro de Yuanes ({withdrawals.length})
                    </h4>
                    {withdrawals.length === 0 ? (
                      <div className="text-xs font-mono text-stone-500 bg-stone-900/50 border border-stone-800 p-3 rounded-sm">
                        Sin solicitudes de retiro de Yuanes pendientes.
                      </div>
                    ) : (
                      <div className="space-y-1.5 max-h-52 overflow-y-auto pr-1">
                        {withdrawals.map((wd) => (
                          <div
                            key={wd.id}
                            className={`border p-2.5 rounded-sm flex flex-col sm:flex-row sm:items-center justify-between gap-2 ${
                              wd.status === 'pending'
                                ? 'border-emerald-500/60 bg-emerald-950/20'
                                : 'border-stone-800 bg-stone-900/60'
                            }`}
                          >
                            <div className="min-w-0">
                              <div className="font-display font-bold text-xs text-stone-100 truncate">
                                {wd.playerName} · <span className="text-amber-300">{wd.amountYuanes} Yuanes</span>
                              </div>
                              <div className="text-[10px] font-mono text-stone-400 truncate">
                                {wd.email || wd.uid} · Cuenta/Wallet: <span className="text-sky-300">{wd.walletAddress}</span>
                              </div>
                            </div>
                            <div className="flex items-center gap-1.5 shrink-0">
                              {wd.status === 'pending' ? (
                                <>
                                  <button
                                    type="button"
                                    onClick={() => adminApproveWithdrawal(wd)}
                                    className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-500 text-stone-950 text-[10px] font-mono font-bold uppercase rounded-sm cursor-pointer"
                                  >
                                    Pagar ✓
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => adminRejectWithdrawal(wd)}
                                    className="px-2.5 py-1 bg-rose-700 hover:bg-rose-600 text-white text-[10px] font-mono uppercase rounded-sm cursor-pointer"
                                  >
                                    Rechazar
                                  </button>
                                </>
                              ) : (
                                <span
                                  className={`px-2 py-0.5 text-[10px] font-mono uppercase rounded-sm ${
                                    wd.status === 'approved'
                                      ? 'bg-emerald-800 text-emerald-200'
                                      : 'bg-rose-900 text-rose-200'
                                  }`}
                                >
                                  {wd.status === 'approved' ? 'Pagado' : 'Rechazado'}
                                </span>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Lista de Usuarios Registrados */}
                  <div className="border-t border-stone-800 pt-3 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h4 className="font-display font-bold text-xs uppercase text-sky-300">
                        Usuarios Registrados ({adminAccounts.length})
                      </h4>
                      <input
                        type="text"
                        value={adminSearch}
                        onChange={(e) => setAdminSearch(e.target.value)}
                        placeholder="Buscar nombre o correo..."
                        className="px-2.5 py-1 bg-stone-950 border border-stone-700 rounded-sm text-xs text-stone-100 outline-none"
                      />
                    </div>

                    <div className="space-y-1.5 max-h-64 overflow-y-auto pr-1">
                      {adminAccounts
                        .filter((a) => {
                          const q = adminSearch.trim().toLowerCase();
                          if (!q) return true;
                          return (
                            a.playerName.toLowerCase().includes(q) ||
                            (a.email || '').toLowerCase().includes(q)
                          );
                        })
                        .map((acct) => (
                          <div
                            key={acct.uid}
                            className="border border-stone-800 bg-stone-900/75 p-2.5 rounded-sm flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                          >
                            <div className="min-w-0">
                              <div className="font-display font-bold text-xs text-stone-100 truncate">
                                {acct.playerName} · Nv.{acct.level}{' '}
                                <span className="text-amber-300 font-mono">({acct.coins} Y)</span>
                              </div>
                              <div className="text-[10px] font-mono text-stone-400 truncate">
                                {acct.email || acct.uid} · {HERO_CLASSES[acct.heroClass]?.name || acct.heroClass} ·{' '}
                                {KINGDOMS[acct.kingdom]?.shortName}
                              </div>
                            </div>
                            <div className="flex flex-wrap items-center gap-1 shrink-0">
                              {([1, 100, 200, 300, 400] as AccountTierLevel[]).map((lvl) => (
                                <button
                                  key={lvl}
                                  type="button"
                                  onClick={() => adminSetAccountLevel(acct, lvl)}
                                  className={`px-2 py-1 text-[10px] font-mono rounded-sm border cursor-pointer ${
                                    acct.level === lvl
                                      ? 'bg-amber-600 border-amber-300 text-stone-950 font-bold'
                                      : 'bg-stone-800 hover:bg-stone-700 border-stone-700 text-stone-200'
                                  }`}
                                >
                                  Nv.{lvl}
                                </button>
                              ))}
                            </div>
                          </div>
                        ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* RECEIPT LIGHTBOX PREVIEW (ADMIN) */}
      {previewReceipt && (
        <div
          className="absolute inset-0 z-50 bg-black/82 flex items-center justify-center p-4"
          onClick={() => setPreviewReceipt(null)}
        >
          <div
            className="max-w-lg w-full bg-[#120e10] border border-amber-500/70 rounded-sm p-3 space-y-2.5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-stone-800 pb-2">
              <div className="text-xs font-mono text-amber-300">
                {previewReceipt.playerName} · Nv.{previewReceipt.requestedLevel} (${previewReceipt.priceUsdt} USDT)
              </div>
              <button
                type="button"
                onClick={() => setPreviewReceipt(null)}
                className="p-1 text-stone-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <img
              src={previewReceipt.receiptImage}
              alt="Comprobante BEP-20"
              className="w-full max-h-[65vh] object-contain bg-black rounded-sm"
            />
          </div>
        </div>
      )}

      {/* RETIRO DE YUANES MODAL */}
      {started && hud && showWithdrawModal && (
        <div className="absolute inset-0 z-50 bg-black/78 flex items-center justify-center p-3">
          <div className="w-full max-w-md bg-[#120e10] border border-emerald-500/60 rounded-sm p-4 space-y-3 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-stone-800 pb-2">
              <div className="font-display font-bold text-sm uppercase text-emerald-300 flex items-center gap-1.5">
                <HandCoins className="w-4 h-4" /> Retirar Yuanes (Saldo: {hud.coins} Y)
              </div>
              <button
                type="button"
                onClick={() => setShowWithdrawModal(false)}
                className="p-1 text-stone-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleWithdrawSubmit} className="space-y-2.5">
              <div>
                <label className="block text-[11px] font-mono text-stone-400 mb-1">
                  Cantidad de Yuanes a retirar (mín. 100 Y):
                </label>
                <input
                  type="number"
                  min={100}
                  max={Math.max(100, hud.coins)}
                  value={withdrawAmount}
                  onChange={(e) => setWithdrawAmount(Number(e.target.value) || 0)}
                  className="w-full px-3 py-1.5 bg-stone-900 border border-stone-700 rounded-sm text-xs font-mono text-stone-100 outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-mono text-stone-400 mb-1">
                  Billetera USDT BEP-20 o Cuenta de Retiro:
                </label>
                <input
                  type="text"
                  value={withdrawWallet}
                  onChange={(e) => setWithdrawWallet(e.target.value)}
                  placeholder="0x... o Binance Pay / Datos"
                  maxLength={140}
                  className="w-full px-3 py-1.5 bg-stone-900 border border-stone-700 rounded-sm text-xs font-mono text-stone-100 outline-none"
                />
              </div>

              {withdrawMsg && (
                <div className="p-2 bg-stone-900 border border-amber-500/50 text-amber-200 text-[11px] font-mono rounded-sm">
                  {withdrawMsg}
                </div>
              )}

              <button
                type="submit"
                disabled={withdrawBusy}
                className="w-full py-2 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 text-stone-950 font-display font-bold uppercase text-xs rounded-sm cursor-pointer"
              >
                {withdrawBusy ? 'Enviando...' : 'Solicitar Retiro de Yuanes'}
              </button>
            </form>

            {withdrawals.filter((w) => !session || w.uid === session.uid).length > 0 && (
              <div className="border-t border-stone-800 pt-2.5 space-y-1.5">
                <div className="text-[10px] font-mono uppercase text-stone-400">
                  Historial de tus Retiros:
                </div>
                <div className="space-y-1 max-h-36 overflow-y-auto">
                  {withdrawals
                    .filter((w) => !session || w.uid === session.uid)
                    .map((w) => (
                      <div
                        key={w.id}
                        className="border border-stone-800 bg-stone-950/80 px-2.5 py-1.5 rounded-sm flex items-center justify-between text-[11px] font-mono"
                      >
                        <span className="text-amber-300 font-bold">{w.amountYuanes} Y</span>
                        <span className="text-stone-400 truncate mx-2">{w.walletAddress}</span>
                        <span
                          className={
                            w.status === 'approved'
                              ? 'text-emerald-400'
                              : w.status === 'rejected'
                                ? 'text-rose-400'
                                : 'text-amber-200'
                          }
                        >
                          {w.status === 'approved' ? 'Pagado' : w.status === 'rejected' ? 'Rechazado' : 'Pendiente'}
                        </span>
                      </div>
                    ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* RESPAWN OVERLAY */}
      {started && hud?.isDead && (
        <div className="absolute inset-0 z-40 bg-black/75 flex items-center justify-center p-4">
          <div className="max-w-md w-full bg-[#141010] border border-rose-600/60 p-6 rounded-sm text-center">
            <Skull className="w-10 h-10 text-rose-500 mx-auto mb-3" />
            <h2 className="font-display text-2xl font-bold uppercase text-stone-100">
              Has Colapsado en Batalla
            </h2>
            <p className="mt-2 text-sm text-stone-400">
              Nivel {hud.level} · Despertarás a salvo en Ciudad WarCity conservando tus Yuanes, hierros y armaduras.
            </p>
            <button
              type="button"
              onClick={() => engineRef.current?.respawnAfterDeath()}
              className="mt-5 w-full py-3 bg-amber-600 hover:bg-amber-500 text-stone-950 font-display font-bold uppercase tracking-wider text-sm rounded-sm cursor-pointer"
            >
              Despertar en Ciudad WarCity
            </button>
          </div>
        </div>
      )}

      {/* DESCARGAR APK & WEBINTOAPP MODAL */}
      {showApkModal && (
        <div className="absolute inset-0 z-50 bg-black/78 flex items-center justify-center p-3">
          <div className="w-full max-w-md bg-[#120e10] border border-amber-500/65 rounded-sm p-4 sm:p-5 space-y-3.5 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between gap-2 border-b border-stone-800 pb-2.5">
              <div className="flex items-center gap-2.5 min-w-0">
                <img
                  src={warcityLogoImg}
                  alt="Logo WARCITY"
                  className="w-12 h-12 rounded-sm border border-amber-500/70 object-cover shrink-0"
                />
                <div className="min-w-0">
                  <h3 className="font-display text-base font-bold uppercase text-amber-300 truncate">
                    WARCITY Online — Android APK
                  </h3>
                  <div className="text-[11px] font-mono text-stone-400 truncate">
                    {LIVE_WARCITY_URL}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowApkModal(false)}
                className="p-1.5 text-stone-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Direct APK or Instant PWA Install */}
            <div className="bg-stone-900/85 border border-stone-800 p-3 rounded-sm space-y-2">
              <div className="text-xs font-display font-bold uppercase text-emerald-300 flex items-center gap-1.5">
                <Download className="w-4 h-4" />
                <span>Instalar / Descargar en Android</span>
              </div>

              {directApkUrl ? (
                <a
                  href={directApkUrl}
                  download="warcity-online.apk"
                  className="w-full py-2.5 px-3 bg-emerald-600 hover:bg-emerald-500 text-stone-950 font-display font-bold uppercase text-xs rounded-sm flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>Descargar warcity-online.apk</span>
                </a>
              ) : canInstallPwa ? (
                <button
                  type="button"
                  onClick={handleInstallPwa}
                  className="w-full py-2.5 px-3 bg-emerald-600 hover:bg-emerald-500 text-stone-950 font-display font-bold uppercase text-xs rounded-sm flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Smartphone className="w-4 h-4" />
                  <span>Instalar App Directo en tu Teléfono</span>
                </button>
              ) : (
                <p className="text-[11px] text-stone-300 leading-relaxed">
                  En Chrome Android toca el menú <strong>⋮ → Instalar aplicación</strong> para jugarlo en pantalla completa, o genera tu archivo <strong>.apk</strong> en WebIntoApp con los botones de abajo.
                </p>
              )}
            </div>

            {/* WebIntoApp Generator Helper */}
            <div className="bg-stone-900/85 border border-amber-600/35 p-3 rounded-sm space-y-2.5">
              <div className="text-xs font-display font-bold uppercase text-amber-300">
                Crear APK con WebIntoApp
              </div>
              <p className="text-[11px] text-stone-400 leading-relaxed">
                Descarga el logo oficial 512×512 PNG, copia el enlace de tu juego y súbelos a WebIntoApp para compilar el <strong>.apk</strong> firmado.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={handleDownloadLogoPng}
                  className="py-2 px-2.5 bg-stone-800 hover:bg-stone-700 border border-stone-600 text-stone-100 text-[11px] font-mono rounded-sm flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  {logoDownloaded ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Download className="w-3.5 h-3.5 text-amber-300" />}
                  <span>{logoDownloaded ? 'Logo Descargado' : '1. Logo PNG 512×512'}</span>
                </button>

                <button
                  type="button"
                  onClick={handleCopyGameUrl}
                  className="py-2 px-2.5 bg-stone-800 hover:bg-stone-700 border border-stone-600 text-stone-100 text-[11px] font-mono rounded-sm flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  {copiedGameUrl ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-sky-300" />}
                  <span>{copiedGameUrl ? 'URL Copiada' : '2. Copiar Enlace'}</span>
                </button>
              </div>

              <a
                href="https://www.webintoapp.com/app-maker"
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-2 px-3 bg-amber-600 hover:bg-amber-500 text-stone-950 font-display font-bold uppercase text-xs rounded-sm flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>3. Abrir WebIntoApp App Maker</span>
              </a>

              {!directApkUrl && (
                <div className="text-[10px] font-mono text-stone-400">
                  Tip: Cuando WebIntoApp genere tu archivo, súbelo como <span className="text-amber-300">public/warcity-online.apk</span> a tu repo y este botón lo descargará directo.
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
