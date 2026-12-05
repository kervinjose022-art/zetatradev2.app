import React, { useMemo, useState } from 'react';
import { Feather, Pickaxe, Shield, Sword, User } from 'lucide-react';
import {
  ARMOR_CATALOG,
  ArmorId,
  Gender,
  HERO_CLASSES,
  HudSnapshot,
  ITEM_CATALOG,
  ItemCategory,
  ItemId,
  UPGRADE_STAT_STEP,
} from './types';
import { ArmorIcon, ItemIcon } from './ItemIcon';

interface EquipmentInventoryPanelProps {
  hud: HudSnapshot;
  onUseOrEquipItem: (itemId: ItemId) => void;
  onEquipArmor: (armorId: ArmorId) => void;
  onAssignHotbar: (slotIndex: number, itemId: ItemId) => void;
  onSellItem: (itemId: ItemId) => void;
  onToggleFlight: () => void;
}

type BagFilter = 'all' | 'gear' | 'consumable' | 'material';

const BodySilhouetteSvg: React.FC<{
  gender: Gender;
  armorColor: string;
  trimColor: string;
  showWings: boolean;
}> = ({ gender, armorColor, trimColor, showWings }) => {
  const isFemale = gender === 'female';
  return (
    <svg
      viewBox="0 0 120 184"
      className="w-[104px] h-[160px] sm:w-[116px] sm:h-[178px] mx-auto block select-none"
      aria-label={isFemale ? 'Silueta femenina equipada' : 'Silueta masculina equipada'}
    >
      <defs>
        <radialGradient id="warBodyGlow" cx="50%" cy="42%" r="52%">
          <stop offset="0%" stopColor={trimColor} stopOpacity="0.22" />
          <stop offset="100%" stopColor={trimColor} stopOpacity="0" />
        </radialGradient>
      </defs>

      <circle cx="60" cy="84" r="54" fill="url(#warBodyGlow)" />

      {/* Alas detrás del cuerpo solo si están activas y desbloqueadas */}
      {showWings && (
        <g opacity="0.88">
          <path
            d="M44 58 L8 24 L14 54 L6 74 L30 82 L45 72 Z"
            fill={trimColor}
            fillOpacity="0.26"
            stroke={trimColor}
            strokeWidth="1.4"
          />
          <path
            d="M42 64 L16 42 L22 68 L38 74"
            fill="none"
            stroke="#fef08a"
            strokeOpacity="0.55"
            strokeWidth="1"
          />
          <path
            d="M76 58 L112 24 L106 54 L114 74 L90 82 L75 72 Z"
            fill={trimColor}
            fillOpacity="0.26"
            stroke={trimColor}
            strokeWidth="1.4"
          />
          <path
            d="M78 64 L104 42 L98 68 L82 74"
            fill="none"
            stroke="#fef08a"
            strokeOpacity="0.55"
            strokeWidth="1"
          />
        </g>
      )}

      {/* Sombra de base */}
      <ellipse cx="60" cy="174" rx="28" ry="5" fill="#000000" fillOpacity="0.5" />

      {/* Cabello largo femenino detrás */}
      {isFemale && (
        <path
          d="M47 22 C42 30 41 44 44 55 L50 52 L70 52 L76 55 C79 44 78 30 73 22 Z"
          fill="#292524"
          stroke={trimColor}
          strokeOpacity="0.45"
          strokeWidth="0.8"
        />
      )}

      {/* Cabeza y cuello */}
      <circle cx="60" cy="24" r="10.5" fill="#3a2f2a" stroke={trimColor} strokeWidth="1.1" />
      {!isFemale ? (
        <path d="M50 20 L54 11 L60 14 L66 11 L70 20 Z" fill="#1c1917" />
      ) : (
        <path d="M49.5 21 C51 12 69 12 70.5 21 C66 17 54 17 49.5 21 Z" fill="#1c1917" />
      )}
      <rect x="56" y="34" width="8" height="7" rx="2" fill="#3a2f2a" />

      {/* Brazos descubiertos estilo Metin2 + brazaletes */}
      {isFemale ? (
        <>
          <path
            d="M43 44 L31 68 L28 95 L35 96 L39 73 L46 53 Z"
            fill="#3a2f2a"
            stroke="#57534e"
            strokeWidth="1"
          />
          <path
            d="M77 44 L89 68 L92 95 L85 96 L81 73 L74 53 Z"
            fill="#3a2f2a"
            stroke="#57534e"
            strokeWidth="1"
          />
        </>
      ) : (
        <>
          <path
            d="M39 43 L25 69 L23 98 L31 99 L35 74 L43 54 Z"
            fill="#3a2f2a"
            stroke="#57534e"
            strokeWidth="1"
          />
          <path
            d="M81 43 L95 69 L97 98 L89 99 L85 74 L77 54 Z"
            fill="#3a2f2a"
            stroke="#57534e"
            strokeWidth="1"
          />
        </>
      )}

      {/* Brazaletes metálicos */}
      <path
        d={isFemale ? 'M29 77 L37 78 L35 92 L28 91 Z' : 'M24 78 L34 79 L32 95 L23 94 Z'}
        fill={armorColor}
        stroke={trimColor}
        strokeWidth="1"
      />
      <path
        d={isFemale ? 'M91 77 L83 78 L85 92 L92 91 Z' : 'M96 78 L86 79 L88 95 L97 94 Z'}
        fill={armorColor}
        stroke={trimColor}
        strokeWidth="1"
      />

      {/* Torso y coraza */}
      {isFemale ? (
        <path
          d="M44 42 L76 42 L71 67 L67 84 L53 84 L49 67 Z"
          fill={armorColor}
          stroke={trimColor}
          strokeWidth="1.4"
        />
      ) : (
        <path
          d="M39 41 L81 41 L75 68 L71 86 L49 86 L45 68 Z"
          fill={armorColor}
          stroke={trimColor}
          strokeWidth="1.4"
        />
      )}

      {/* Hombreras */}
      <path
        d={isFemale ? 'M41 41 L51 40 L47 50 L39 48 Z' : 'M36 40 L49 39 L45 52 L34 49 Z'}
        fill={armorColor}
        stroke={trimColor}
        strokeWidth="1.2"
      />
      <path
        d={isFemale ? 'M79 41 L69 40 L73 50 L81 48 Z' : 'M84 40 L71 39 L75 52 L86 49 Z'}
        fill={armorColor}
        stroke={trimColor}
        strokeWidth="1.2"
      />

      {/* Emblema central y cinturón */}
      <polygon points="60,48 66,57 60,67 54,57" fill={trimColor} fillOpacity="0.85" />
      <rect
        x={isFemale ? '49' : '47'}
        y="83"
        width={isFemale ? '22' : '26'}
        height="7"
        rx="1.5"
        fill="#1c1917"
        stroke={trimColor}
        strokeWidth="1.2"
      />
      <circle cx="60" cy="86.5" r="2.2" fill={trimColor} />

      {/* Falda marcial / faldón y piernas */}
      {isFemale ? (
        <>
          <path
            d="M49 90 L71 90 L77 115 L64 112 L60 118 L56 112 L43 115 Z"
            fill={armorColor}
            fillOpacity="0.92"
            stroke={trimColor}
            strokeWidth="1.1"
          />
          <path d="M48 113 L56 113 L54 166 L44 166 Z" fill="#292524" stroke="#57534e" strokeWidth="1" />
          <path d="M64 113 L72 113 L76 166 L66 166 Z" fill="#292524" stroke="#57534e" strokeWidth="1" />
        </>
      ) : (
        <>
          <path
            d="M47 90 L73 90 L76 108 L64 108 L60 100 L56 108 L44 108 Z"
            fill={armorColor}
            fillOpacity="0.9"
            stroke={trimColor}
            strokeWidth="1.1"
          />
          <path d="M46 105 L57 105 L55 166 L42 166 Z" fill="#262423" stroke="#57534e" strokeWidth="1" />
          <path d="M63 105 L74 105 L78 166 L65 166 Z" fill="#262423" stroke="#57534e" strokeWidth="1" />
        </>
      )}

      {/* Grebas y botas */}
      <path d="M43 136 L55 136 L54 168 L41 168 Z" fill={armorColor} stroke={trimColor} strokeWidth="1" />
      <path d="M65 136 L77 136 L79 168 L66 168 Z" fill={armorColor} stroke={trimColor} strokeWidth="1" />
    </svg>
  );
};

export const EquipmentInventoryPanel: React.FC<EquipmentInventoryPanelProps> = ({
  hud,
  onUseOrEquipItem,
  onEquipArmor,
  onAssignHotbar,
  onSellItem,
  onToggleFlight,
}) => {
  const [filter, setFilter] = useState<BagFilter>('all');
  const [selectedItemId, setSelectedItemId] = useState<ItemId | null>(null);

  const equippedArmor = ARMOR_CATALOG[hud.equippedArmor] ?? ARMOR_CATALOG.armor_nomad;
  const equippedWeapon = ITEM_CATALOG[hud.equippedWeapon] ?? ITEM_CATALOG.wasteland_sword;
  const pickaxeInBag = hud.inventory.find((s) => s.itemId === 'miner_pickaxe');
  const isPickaxeEquipped = hud.equippedWeapon === 'miner_pickaxe';
  const showBodyWings = hud.hasWingsUnlocked && equippedArmor.hasWings;

  const armorHex = `#${equippedArmor.primaryColor.toString(16).padStart(6, '0')}`;
  const rawWeaponDmg = equippedWeapon.weaponDamage ?? 18;
  const upgradedWeaponDmg = Math.round(
    rawWeaponDmg * (1 + (hud.weaponUpgrade || 0) * UPGRADE_STAT_STEP),
  );
  const weaponDamage = Math.round(
    (upgradedWeaponDmg + hud.skills.combat * 6) *
      (hud.heroClass === 'guerrero'
        ? 1.12
        : hud.heroClass === 'arquero'
          ? 1.16
          : hud.heroClass === 'mago'
            ? 1.18
            : 1.02),
  );

  // Ítems en el inventario separados de lo que ya está puesto en la mano del personaje
  const storedInventory = useMemo(() => {
    return hud.inventory
      .map((slot) => {
        const isInHand = slot.itemId === hud.equippedWeapon;
        const storedQty = isInHand ? slot.qty - 1 : slot.qty;
        return {
          itemId: slot.itemId,
          qty: storedQty,
          totalQty: slot.qty,
        };
      })
      .filter((slot) => slot.qty > 0);
  }, [hud.inventory, hud.equippedWeapon]);

  const filteredItems = useMemo(() => {
    return storedInventory.filter((slot) => {
      const cat: ItemCategory = ITEM_CATALOG[slot.itemId].category;
      if (filter === 'gear') return cat === 'arma' || cat === 'herramienta';
      if (filter === 'consumable') return cat === 'consumible' || cat === 'pergamino';
      if (filter === 'material') return cat === 'mineral' || cat === 'recurso' || cat === 'clave';
      return true;
    });
  }, [storedInventory, filter]);

  const activeItemId = useMemo(() => {
    if (selectedItemId && filteredItems.some((i) => i.itemId === selectedItemId)) {
      return selectedItemId;
    }
    return filteredItems[0]?.itemId ?? null;
  }, [filteredItems, selectedItemId]);

  const activeSlot = activeItemId
    ? filteredItems.find((i) => i.itemId === activeItemId) ?? null
    : null;
  const activeDef = activeSlot ? ITEM_CATALOG[activeSlot.itemId] : null;

  const otherOwnedArmors = hud.ownedArmors.filter((id) => id !== hud.equippedArmor);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[340px_1fr] gap-3.5 items-start">
      {/* SECCIÓN 1: FORMA DEL CUERPO Y EQUIPO PUESTO EN EL PERSONAJE */}
      <section className="bg-[#0d0a0b] border border-amber-700/45 rounded-sm p-3 space-y-3">
        <div className="flex items-center justify-between gap-2 border-b border-stone-800 pb-2">
          <div>
            <h3 className="font-display font-bold text-sm uppercase tracking-wide text-amber-300">
              Equipo en el Cuerpo
            </h3>
            <div className="text-[11px] font-mono text-stone-400">
              {hud.gender === 'female' ? 'Guerrera' : 'Guerrero'} · {HERO_CLASSES[hud.heroClass].name} · Nv.{hud.level}
            </div>
          </div>
          <div className="text-right font-mono text-[11px] tabular-nums">
            <div className="text-rose-300 font-bold">ATK {weaponDamage}</div>
            <div className="text-sky-300 font-bold">DEF {hud.defense}</div>
          </div>
        </div>

        {/* Rango / Cabeza */}
        <div className="flex items-center justify-center">
          <div className="px-3 py-1 bg-stone-900/90 border border-stone-700 rounded-sm flex items-center gap-2 text-[11px] font-mono text-stone-200">
            <User className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <span className="truncate">
              {hud.isAdmin ? 'Corona Soberana Admin' : `Rango ${HERO_CLASSES[hud.heroClass].name}`}
            </span>
          </div>
        </div>

        {/* Paperdoll de 3 columnas: Ranuras Izquierda — Silueta del Cuerpo — Ranuras Derecha */}
        <div className="grid grid-cols-[1fr_108px_1fr] sm:grid-cols-[1fr_118px_1fr] gap-2 items-center">
          {/* Columna izquierda: Armadura (Pecho) y Arma (Mano) */}
          <div className="space-y-2.5">
            <div className="border border-amber-500/50 bg-stone-900/85 p-2 rounded-sm">
              <div className="flex items-center justify-between gap-1 text-[10px] font-mono text-stone-400 mb-1">
                <span>PECHO {hud.armorUpgrade > 0 ? `+${hud.armorUpgrade}` : ''}</span>
                <span className="text-sky-300 tabular-nums">+{equippedArmor.defense}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="w-9 h-9 shrink-0 rounded-sm bg-stone-950 border border-stone-700 flex items-center justify-center">
                  <ArmorIcon armorId={hud.equippedArmor} size={24} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-[11px] font-display font-bold text-stone-100 truncate">
                    {equippedArmor.shortName}
                  </div>
                  <div className="text-[10px] font-mono text-emerald-300 tabular-nums">
                    +{equippedArmor.bonusHp} HP ·{' '}
                    <span className={hud.armorDurability < 25 ? 'text-rose-400 font-bold' : 'text-stone-400'}>
                      Dur. {hud.armorDurability}%
                    </span>
                  </div>
                </div>
              </div>
              {hud.equippedArmor !== 'armor_nomad' && (
                <button
                  type="button"
                  onClick={() => onEquipArmor('armor_nomad')}
                  className="mt-1.5 w-full py-1 bg-stone-800 hover:bg-stone-700 text-stone-200 text-[10px] font-mono uppercase rounded-sm cursor-pointer whitespace-nowrap"
                >
                  Guardar
                </button>
              )}
            </div>

            <div className="border border-rose-500/50 bg-stone-900/85 p-2 rounded-sm">
              <div className="flex items-center justify-between gap-1 text-[10px] font-mono text-stone-400 mb-1">
                <span>MANO {hud.weaponUpgrade > 0 ? `+${hud.weaponUpgrade}` : ''}</span>
                <Sword className="w-3 h-3 text-rose-400" />
              </div>
              <div className="flex items-center gap-1.5">
                <div className="w-9 h-9 shrink-0 rounded-sm bg-stone-950 border border-stone-700 flex items-center justify-center">
                  <ItemIcon itemId={hud.equippedWeapon} size={24} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-[11px] font-display font-bold text-stone-100 truncate">
                    {equippedWeapon.shortName}
                  </div>
                  <div className="text-[10px] font-mono text-rose-300 tabular-nums">
                    {upgradedWeaponDmg} Daño ·{' '}
                    <span className={hud.weaponDurability < 25 ? 'text-rose-400 font-bold' : 'text-stone-400'}>
                      Dur. {hud.weaponDurability}%
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Centro: Forma del cuerpo */}
          <div className="relative py-1 rounded-sm bg-[#120e10] border border-stone-800/90 flex items-center justify-center">
            <BodySilhouetteSvg
              gender={hud.gender}
              armorColor={armorHex}
              trimColor={equippedArmor.accentHex}
              showWings={showBodyWings}
            />
          </div>

          {/* Columna derecha: Espalda (Alas) y Cinturón (Pico) */}
          <div className="space-y-2.5">
            <div
              className={`border p-2 rounded-sm ${
                showBodyWings
                  ? 'border-amber-400/60 bg-amber-950/20'
                  : 'border-stone-800 bg-stone-900/65'
              }`}
            >
              <div className="flex items-center justify-between gap-1 text-[10px] font-mono text-stone-400 mb-1">
                <span>ESPALDA</span>
                <Feather className={`w-3 h-3 ${showBodyWings ? 'text-amber-300' : 'text-stone-600'}`} />
              </div>
              {showBodyWings ? (
                <>
                  <div className="text-[11px] font-display font-bold text-amber-300 truncate">
                    Alas Activas
                  </div>
                  <div className="text-[10px] font-mono text-stone-300">
                    {hud.isFlying ? 'Volando' : 'En tierra'}
                  </div>
                  <button
                    type="button"
                    onClick={onToggleFlight}
                    className="mt-1.5 w-full py-1 bg-amber-600 hover:bg-amber-500 text-stone-950 text-[10px] font-mono font-bold uppercase rounded-sm cursor-pointer whitespace-nowrap"
                  >
                    {hud.isFlying ? 'Aterrizar' : 'Volar [Y]'}
                  </button>
                </>
              ) : (
                <>
                  <div className="text-[11px] font-display font-bold text-stone-400 truncate">
                    Sin Alas
                  </div>
                  <div className="text-[10px] font-mono text-stone-500 leading-tight">
                    Set Nv.150+ o Admin
                  </div>
                </>
              )}
            </div>

            <div
              className={`border p-2 rounded-sm ${
                isPickaxeEquipped
                  ? 'border-sky-400/60 bg-sky-950/25'
                  : 'border-stone-800 bg-stone-900/75'
              }`}
            >
              <div className="flex items-center justify-between gap-1 text-[10px] font-mono text-stone-400 mb-1">
                <span>MINERÍA</span>
                <Pickaxe className="w-3 h-3 text-sky-400" />
              </div>
              {isPickaxeEquipped ? (
                <>
                  <div className="text-[11px] font-display font-bold text-sky-300 truncate">
                    Pico en Mano
                  </div>
                  <div className="text-[10px] font-mono text-stone-300">Extracción x3</div>
                </>
              ) : pickaxeInBag ? (
                <>
                  <div className="text-[11px] font-display font-bold text-stone-200 truncate">
                    Pico Listo
                  </div>
                  <button
                    type="button"
                    onClick={() => onUseOrEquipItem('miner_pickaxe')}
                    className="mt-1.5 w-full py-1 bg-sky-600 hover:bg-sky-500 text-white text-[10px] font-mono font-bold uppercase rounded-sm cursor-pointer whitespace-nowrap"
                  >
                    Equipar Pico
                  </button>
                </>
              ) : (
                <>
                  <div className="text-[11px] font-display font-bold text-stone-500 truncate">
                    Sin Pico
                  </div>
                  <div className="text-[10px] font-mono text-stone-500">Herrero 40 Y</div>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Resumen rápido del equipo puesto */}
        <div className="border-t border-stone-800 pt-2.5 space-y-1 text-[11px] font-mono">
          <div className="flex items-center justify-between gap-2 text-stone-300">
            <span className="text-stone-500">Armadura:</span>
            <span className="text-amber-200 truncate">{equippedArmor.name}</span>
          </div>
          <div className="flex items-center justify-between gap-2 text-stone-300">
            <span className="text-stone-500">Arma:</span>
            <span className="text-rose-200 truncate">{equippedWeapon.name}</span>
          </div>
          <div className="flex items-center justify-between gap-2 text-stone-300 tabular-nums">
            <span className="text-stone-500">Vida / Estamina:</span>
            <span className="text-stone-200">
              {hud.hp}/{hud.maxHp} · {Math.round(hud.stamina)}/{hud.maxStamina}
            </span>
          </div>
        </div>
      </section>

      {/* SECCIÓN 2: APARTE — LOS ÍTEMS QUE ESTÁN EN EL INVENTARIO */}
      <section className="space-y-3 min-w-0">
        {/* Sub-bloque A: Armaduras guardadas en mochila (no puestas en el cuerpo) */}
        <div className="bg-[#0d0a0b] border border-stone-800 rounded-sm p-3">
          <div className="flex items-center justify-between gap-2 mb-2">
            <h3 className="font-display font-bold text-xs uppercase tracking-wide text-stone-200 flex items-center gap-1.5">
              <Shield className="w-3.5 h-3.5 text-sky-400" />
              Armaduras en Inventario ({otherOwnedArmors.length})
            </h3>
            <span className="text-[10px] font-mono text-stone-400">
              Toca para vestir
            </span>
          </div>

          {otherOwnedArmors.length === 0 ? (
            <div className="text-[11px] font-mono text-stone-500 py-1">
              No tienes armaduras guardadas aparte; recoge de cuero/lana del suelo, forja con Hierro o abre el Baúl Real.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 max-h-40 overflow-y-auto pr-0.5">
              {otherOwnedArmors.map((armorId) => {
                const a = ARMOR_CATALOG[armorId];
                return (
                  <div
                    key={armorId}
                    className="border border-stone-800 bg-stone-900/75 px-2 py-1.5 rounded-sm flex items-center justify-between gap-2"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <div className="w-8 h-8 shrink-0 rounded-sm bg-stone-950 border border-stone-700 flex items-center justify-center">
                        <ArmorIcon armorId={armorId} size={22} />
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-display font-bold text-stone-100 truncate">
                          {a.shortName}
                        </div>
                        <div className="text-[10px] font-mono text-sky-300 tabular-nums">
                          +{a.defense} DEF · +{a.bonusHp} HP
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onEquipArmor(armorId)}
                      className="px-2.5 py-1.5 bg-amber-600 hover:bg-amber-500 text-stone-950 text-[10px] font-mono font-bold uppercase rounded-sm shrink-0 cursor-pointer whitespace-nowrap"
                    >
                      Equipar
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Sub-bloque B: Cuadrícula de ítems almacenados en la Mochila */}
        <div className="bg-[#0d0a0b] border border-stone-800 rounded-sm p-3 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-display font-bold text-xs uppercase tracking-wide text-stone-200">
              Ítems en Inventario ({storedInventory.length})
            </h3>
            <div className="flex items-center gap-1 bg-stone-900 p-0.5 rounded-sm">
              {(
                [
                  { id: 'all', label: 'Todo' },
                  { id: 'gear', label: 'Armas' },
                  { id: 'consumable', label: 'Curas/Perg.' },
                  { id: 'material', label: 'Minerales' },
                ] as { id: BagFilter; label: string }[]
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilter(tab.id)}
                  className={`px-2 py-1 text-[10px] font-mono rounded-sm cursor-pointer whitespace-nowrap shrink-0 ${
                    filter === tab.id
                      ? 'bg-amber-600 text-stone-950 font-bold'
                      : 'text-stone-400 hover:text-stone-200'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {filteredItems.length === 0 ? (
            <div className="border border-stone-800/80 bg-stone-900/40 rounded-sm p-4 text-center text-xs font-mono text-stone-500">
              No hay ítems guardados en esta categoría.
            </div>
          ) : (
            <div className="grid grid-cols-4 sm:grid-cols-5 gap-1.5">
              {filteredItems.map((slot) => {
                const def = ITEM_CATALOG[slot.itemId];
                const isSelected = activeSlot?.itemId === slot.itemId;
                return (
                  <button
                    key={slot.itemId}
                    type="button"
                    onClick={() => setSelectedItemId(slot.itemId)}
                    className={`relative aspect-square p-1.5 border rounded-sm flex flex-col items-center justify-center gap-0.5 cursor-pointer transition-colors ${
                      isSelected
                        ? 'border-amber-400 bg-amber-950/35'
                        : 'border-stone-800 bg-stone-900/80 hover:border-stone-600'
                    }`}
                    title={def.name}
                  >
                    <ItemIcon itemId={slot.itemId} size={28} />
                    <span className="text-[9px] font-mono text-stone-300 truncate w-full text-center leading-tight">
                      {def.shortName}
                    </span>
                    <span className="absolute top-0.5 right-1 text-[10px] font-mono font-bold text-amber-300 tabular-nums leading-none">
                      x{slot.qty}
                    </span>
                    <span
                      className="w-6 h-0.5 rounded-full mt-0.5"
                      style={{ backgroundColor: def.accentColor }}
                    />
                  </button>
                );
              })}
            </div>
          )}

          {/* Inspector del ítem seleccionado en inventario */}
          {activeSlot && activeDef && (
            <div className="border-t border-stone-800 pt-3 space-y-2.5">
              <div className="flex items-start justify-between gap-2.5">
                <div className="flex items-start gap-2.5 min-w-0">
                  <div className="w-11 h-11 shrink-0 rounded-sm border border-stone-700 bg-stone-950 flex items-center justify-center">
                    <ItemIcon itemId={activeSlot.itemId} size={30} />
                  </div>
                  <div className="min-w-0">
                    <div className="font-display font-bold text-sm text-stone-100 leading-tight">
                      {activeDef.name}
                    </div>
                    <div className="text-[10px] font-mono text-stone-400 mt-0.5 tabular-nums">
                      En mochila: x{activeSlot.qty} · {activeDef.category.toUpperCase()}
                      {activeDef.weaponDamage
                        ? ` · Nv.${activeDef.reqLevel ?? 1} · ${activeDef.weaponDamage} Daño · ${activeDef.weaponRange}m`
                        : ''}
                    </div>
                    <p className="text-xs text-stone-300 mt-1">{activeDef.description}</p>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {(activeDef.category === 'arma' ||
                  activeDef.category === 'herramienta' ||
                  activeDef.category === 'consumible' ||
                  activeDef.category === 'pergamino' ||
                  activeSlot.itemId === 'boss_chest') && (
                  <button
                    type="button"
                    onClick={() => onUseOrEquipItem(activeSlot.itemId)}
                    className={`px-3.5 py-2 text-xs font-display font-bold uppercase rounded-sm cursor-pointer whitespace-nowrap ${
                      activeDef.category === 'pergamino'
                        ? 'bg-sky-600 hover:bg-sky-500 text-white'
                        : activeSlot.itemId === 'boss_chest'
                          ? 'bg-rose-600 hover:bg-rose-500 text-white'
                          : 'bg-amber-600 hover:bg-amber-500 text-stone-950'
                    }`}
                  >
                    {activeSlot.itemId === 'boss_chest'
                      ? 'Abrir Cofre de Guerra'
                      : activeDef.category === 'arma' || activeDef.category === 'herramienta'
                        ? 'Equipar en Cuerpo'
                        : activeDef.category === 'pergamino'
                          ? 'Activar Pergamino'
                          : 'Usar Ahora'}
                  </button>
                )}

                {hud.inTown && activeDef.sellPrice && (
                  <button
                    type="button"
                    onClick={() => onSellItem(activeSlot.itemId)}
                    className="px-3 py-2 bg-stone-800 hover:bg-stone-700 border border-amber-500/40 text-amber-300 text-xs font-mono rounded-sm cursor-pointer whitespace-nowrap tabular-nums"
                  >
                    Vender (+{activeDef.sellPrice} Y)
                  </button>
                )}

                {(activeDef.category === 'arma' ||
                  activeDef.category === 'herramienta' ||
                  activeDef.category === 'consumible' ||
                  activeDef.category === 'pergamino') && (
                  <div className="flex items-center gap-1 ml-auto">
                    <span className="text-[10px] font-mono text-stone-400">Barra:</span>
                    {[0, 1, 2, 3, 4].map((idx) => {
                      const pinned = hud.hotbar[idx] === activeSlot.itemId;
                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => onAssignHotbar(idx, activeSlot.itemId)}
                          className={`w-7 h-7 text-[11px] font-mono font-bold rounded-sm border cursor-pointer tabular-nums ${
                            pinned
                              ? 'bg-emerald-700 border-emerald-400 text-white'
                              : 'bg-stone-900 border-stone-700 text-stone-300 hover:border-amber-400'
                          }`}
                          title={`Asignar a ranura ${idx + 1}`}
                        >
                          {idx + 1}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
