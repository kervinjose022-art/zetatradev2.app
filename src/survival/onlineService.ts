import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  updateProfile,
  User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  limit,
  onSnapshot,
  query,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  ADMIN_EMAIL,
  auth,
  db,
  handleFirestoreError,
  isFirebaseAdmin,
  OperationType,
  signInWithGoogleAccount,
  signOutFirebaseAccount,
} from '../firebase';
import {
  ACCOUNT_TIER_PACKAGES,
  BEP20_WALLET_ADDRESS,
  HeroClassId,
  InteractionType,
  KingdomId,
  MapId,
  PlayerProgressSave,
  RemotePlayerState,
  VipTierId,
  WarCityChatMsg,
  WarCityInteractionDoc,
  WarCityTierRequestDoc,
  WarCityWithdrawalDoc,
} from './types';

export interface WarCityAuthSession {
  uid: string;
  email: string | null;
  displayName: string;
  isAdmin: boolean;
  emailVerified: boolean;
  isLocalFallback: boolean;
}

export interface WarCityAccountDoc {
  uid: string;
  playerName: string;
  email?: string;
  gender: 'male' | 'female';
  heroClass: PlayerProgressSave['heroClass'];
  kingdom: KingdomId;
  level: number;
  coins: number;
  equippedArmor: string;
  equippedWeapon: string;
  vipTier?: VipTierId;
  chatTitle?: string;
  currentMap: MapId;
  clanName: string;
  isAdmin: boolean;
  saveJson: string;
  updatedAt: string;
}

function toSession(user: User, fallbackName?: string): WarCityAuthSession {
  const email = user.email ?? null;
  return {
    uid: user.uid,
    email,
    displayName: user.displayName || fallbackName || email?.split('@')[0] || 'Guerrero',
    isAdmin: Boolean(user.emailVerified && isFirebaseAdmin(email)),
    emailVerified: Boolean(user.emailVerified),
    isLocalFallback: false,
  };
}

export function getFriendlyAuthError(err: unknown): string {
  const code =
    typeof err === 'object' && err !== null && 'code' in err
      ? String((err as { code?: unknown }).code)
      : '';
  const msg = err instanceof Error ? err.message : String(err);
  const combined = `${code} ${msg}`;

  if (combined.includes('auth/email-already-in-use')) {
    return 'Ese correo ya está registrado. Cambia a "Cuenta Existente" o entra con Google.';
  }
  if (combined.includes('auth/invalid-email')) {
    return 'El formato del correo electrónico no es válido.';
  }
  if (
    combined.includes('auth/invalid-credential') ||
    combined.includes('auth/wrong-password') ||
    combined.includes('auth/user-not-found')
  ) {
    return 'Correo o contraseña incorrectos.';
  }
  if (combined.includes('auth/weak-password')) {
    return 'La contraseña debe tener al menos 6 caracteres.';
  }
  if (combined.includes('auth/operation-not-allowed')) {
    return 'El proveedor Correo/Contraseña está desactivado en Firebase Auth. Actívalo en Firebase Console o usa "Entrar con Google" / "Modo Local".';
  }
  if (combined.includes('auth/unauthorized-domain')) {
    return 'Este dominio aún no está autorizado en Firebase Authentication (Settings -> Authorized domains).';
  }
  if (combined.includes('auth/network-request-failed')) {
    return 'Sin conexión con Firebase. Verifica tu red o entra en Modo Local.';
  }
  if (combined.includes('auth/too-many-requests')) {
    return 'Demasiados intentos seguidos. Espera unos segundos o entra con Google.';
  }
  if (combined.includes('auth/popup-closed-by-user') || combined.includes('auth/cancelled-popup-request')) {
    return 'Se cerró la ventana de acceso con Google.';
  }
  return `No se pudo autenticar la cuenta (${code || 'error de acceso'}). Usa Google o Modo Local.`;
}

export async function registerWarCityEmailAccount(
  email: string,
  password: string,
  playerName: string,
): Promise<WarCityAuthSession> {
  const cleanEmail = email.trim();
  const cleanName = playerName.trim().slice(0, 28) || 'Guerrero';
  const cred = await createUserWithEmailAndPassword(auth, cleanEmail, password);
  try {
    await updateProfile(cred.user, { displayName: cleanName });
  } catch {
    // Non-fatal if displayName sync delays
  }
  return toSession(cred.user, cleanName);
}

export async function loginWarCityEmailAccount(
  email: string,
  password: string,
): Promise<WarCityAuthSession> {
  const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
  return toSession(cred.user);
}

export async function loginWarCityGoogleAccount(): Promise<WarCityAuthSession> {
  const cred = await signInWithGoogleAccount();
  return toSession(cred.user);
}

export async function loginWarCityAdminAccount(): Promise<WarCityAuthSession> {
  const current = auth.currentUser;
  if (current && isFirebaseAdmin(current.email) && current.emailVerified) {
    return toSession(current, 'Admin Kervin');
  }
  const cred = await signInWithGoogleAccount();
  if (!isFirebaseAdmin(cred.user.email)) {
    await signOutFirebaseAccount();
    throw new Error(`Solo la cuenta autorizada (${ADMIN_EMAIL}) puede ingresar como Administrador.`);
  }
  return toSession(cred.user, 'Administrador');
}

export async function logoutWarCityAccount(): Promise<void> {
  if (auth.currentUser) {
    try {
      await removeWarCityPresence(auth.currentUser.uid);
    } catch {
      // Ignore cleanup errors on logout
    }
    await signOutFirebaseAccount();
  }
}

export async function loadWarCityAccount(uid: string): Promise<WarCityAccountDoc | null> {
  if (!auth.currentUser) return null;
  const path = `warcity_accounts/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'warcity_accounts', uid));
    if (!snap.exists()) return null;
    return snap.data() as WarCityAccountDoc;
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, path);
    return null;
  }
}

export function subscribeMyWarCityAccount(
  uid: string,
  onAccount: (docData: WarCityAccountDoc) => void,
): () => void {
  if (!auth.currentUser) return () => {};
  const path = `warcity_accounts/${uid}`;
  return onSnapshot(
    doc(db, 'warcity_accounts', uid),
    (snap) => {
      if (snap.exists()) {
        onAccount(snap.data() as WarCityAccountDoc);
      }
    },
    (err) => handleFirestoreError(err, OperationType.GET, path),
  );
}

export async function saveWarCityAccount(
  uid: string,
  save: PlayerProgressSave,
  allowAdminFlag: boolean,
): Promise<void> {
  const user = auth.currentUser;
  if (!user) return;
  const path = `warcity_accounts/${uid}`;
  const isVerifiedAdmin = Boolean(allowAdminFlag && user.emailVerified && isFirebaseAdmin(user.email));
  let serialized = JSON.stringify(save);
  if (serialized.length > 58000) {
    const trimmed = { ...save, structures: save.structures.slice(-12) };
    serialized = JSON.stringify(trimmed);
  }
  const payload: WarCityAccountDoc = {
    uid,
    playerName: (save.playerName || 'Guerrero').slice(0, 36),
    email: (user.email || '').slice(0, 160),
    gender: save.gender,
    heroClass: save.heroClass,
    kingdom: save.kingdom || 'tierra',
    level: Math.min(400, Math.max(1, Math.round(save.level))),
    coins: Math.max(0, Math.round(save.coins)),
    equippedArmor: save.equippedArmor,
    equippedWeapon: save.equippedWeapon,
    vipTier: save.vipTier || 'none',
    chatTitle: (save.chatTitle || '').slice(0, 24),
    currentMap: save.currentMap,
    clanName: (save.clanName || '').slice(0, 32),
    isAdmin: isVerifiedAdmin,
    saveJson: serialized,
    updatedAt: new Date().toISOString(),
  };
  try {
    await setDoc(doc(db, 'warcity_accounts', uid), payload, { merge: true });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function publishWarCityPresence(
  uid: string,
  state: Omit<RemotePlayerState, 'uid' | 'lastSeen'>,
): Promise<void> {
  const user = auth.currentUser;
  if (!user || user.uid !== uid) return;
  const path = `warcity_players/${uid}`;
  const isVerifiedAdmin = Boolean(state.isAdmin && user.emailVerified && isFirebaseAdmin(user.email));
  const payload: RemotePlayerState = {
    uid,
    name: (state.name || 'Guerrero').slice(0, 36),
    gender: state.gender,
    heroClass: state.heroClass,
    kingdom: state.kingdom || 'tierra',
    level: Math.min(400, Math.max(1, Math.round(state.level))),
    armorId: state.armorId,
    weaponId: state.weaponId,
    horseId: state.horseId || 'none',
    isMounted: Boolean(state.isMounted),
    vipTier: state.vipTier || 'none',
    chatTitle: (state.chatTitle || '').slice(0, 24),
    mapId: state.mapId,
    x: Number(state.x.toFixed(2)),
    z: Number(state.z.toFixed(2)),
    yOffset: Number((state.yOffset || 0).toFixed(2)),
    yaw: Number(state.yaw.toFixed(3)),
    clanName: (state.clanName || '').slice(0, 32),
    isAdmin: isVerifiedAdmin,
    isFlying: Boolean(state.isFlying),
    speechText: (state.speechText || '').slice(0, 90),
    speechAt: Math.max(0, Math.round(state.speechAt || 0)),
    lastSeen: Date.now(),
  };
  try {
    await setDoc(doc(db, 'warcity_players', uid), payload);
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function removeWarCityPresence(uid: string): Promise<void> {
  if (!auth.currentUser) return;
  const path = `warcity_players/${uid}`;
  try {
    await deleteDoc(doc(db, 'warcity_players', uid));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export function subscribeWarCityPlayers(
  mapId: MapId,
  onPlayers: (players: RemotePlayerState[]) => void,
): () => void {
  if (!auth.currentUser) {
    onPlayers([]);
    return () => {};
  }
  const path = 'warcity_players';
  const q = query(collection(db, path), where('mapId', '==', mapId), limit(40));
  return onSnapshot(
    q,
    (snap) => {
      const cutoff = Date.now() - 120000;
      const list: RemotePlayerState[] = [];
      snap.forEach((d) => {
        const data = d.data() as RemotePlayerState;
        if (data.lastSeen >= cutoff) {
          list.push(data);
        }
      });
      onPlayers(list);
    },
    (err) => {
      handleFirestoreError(err, OperationType.LIST, path);
    },
  );
}

export async function sendWarCityChat(
  senderName: string,
  senderLevel: number,
  kingdom: KingdomId,
  clanName: string,
  channel: 'global' | 'clan' | 'trade',
  text: string,
  senderTitle = '',
): Promise<void> {
  const user = auth.currentUser;
  if (!user) return;
  const clean = text.trim().slice(0, 240);
  if (!clean) return;
  const id = `msg_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  const path = `warcity_chat/${id}`;
  const docData: WarCityChatMsg = {
    id,
    uid: user.uid,
    senderName: (senderName || 'Guerrero').slice(0, 36),
    senderLevel: Math.min(400, Math.max(1, Math.round(senderLevel))),
    senderTitle: senderTitle.slice(0, 24),
    kingdom,
    clanName: (clanName || '').slice(0, 32),
    channel,
    text: clean,
    createdAt: Date.now(),
  };
  try {
    await setDoc(doc(db, 'warcity_chat', id), docData);
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export function subscribeWarCityChat(onMessages: (msgs: WarCityChatMsg[]) => void): () => void {
  if (!auth.currentUser) {
    onMessages([]);
    return () => {};
  }
  const path = 'warcity_chat';
  const q = query(
    collection(db, path),
    where('channel', 'in', ['global', 'clan', 'trade']),
    limit(60),
  );
  return onSnapshot(
    q,
    (snap) => {
      const msgs: WarCityChatMsg[] = [];
      snap.forEach((d) => msgs.push(d.data() as WarCityChatMsg));
      msgs.sort((a, b) => a.createdAt - b.createdAt);
      onMessages(msgs.slice(-40));
    },
    (err) => {
      handleFirestoreError(err, OperationType.LIST, path);
    },
  );
}

export async function sendWarCityInteraction(params: {
  fromName: string;
  fromLevel: number;
  fromKingdom?: KingdomId;
  toUid: string;
  toName: string;
  type: InteractionType;
  payloadText?: string;
  offerCoins?: number;
  offerItemId?: string;
  damage?: number;
}): Promise<void> {
  const user = auth.currentUser;
  if (!user) return;
  const id = `int_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  const path = `warcity_interactions/${id}`;
  const docData: WarCityInteractionDoc = {
    id,
    fromUid: user.uid,
    fromName: (params.fromName || 'Guerrero').slice(0, 36),
    fromLevel: Math.min(400, Math.max(1, Math.round(params.fromLevel))),
    fromKingdom: params.fromKingdom || 'tierra',
    toUid: params.toUid,
    toName: (params.toName || 'Guerrero').slice(0, 36),
    type: params.type,
    status: 'pending',
    payloadText: params.payloadText?.slice(0, 240) ?? '',
    offerCoins: Math.max(0, Math.round(params.offerCoins ?? 0)),
    offerItemId: params.offerItemId ?? '',
    damage: Math.min(50000, Math.max(0, Math.round(params.damage ?? 0))),
    createdAt: Date.now(),
  };
  try {
    await setDoc(doc(db, 'warcity_interactions', id), docData);
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function respondWarCityInteraction(
  interactionId: string,
  status: 'accepted' | 'declined' | 'cancelled',
): Promise<void> {
  if (!auth.currentUser) return;
  const path = `warcity_interactions/${interactionId}`;
  try {
    await updateDoc(doc(db, 'warcity_interactions', interactionId), { status });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export function subscribeWarCityInteractions(
  uid: string,
  onInteractions: (items: WarCityInteractionDoc[]) => void,
): () => void {
  if (!auth.currentUser) {
    onInteractions([]);
    return () => {};
  }
  const path = 'warcity_interactions';
  const qIncoming = query(collection(db, path), where('toUid', '==', uid), limit(25));
  const qOutgoing = query(collection(db, path), where('fromUid', '==', uid), limit(25));

  let incoming: WarCityInteractionDoc[] = [];
  let outgoing: WarCityInteractionDoc[] = [];

  const emitMerged = () => {
    const map = new Map<string, WarCityInteractionDoc>();
    [...incoming, ...outgoing].forEach((i) => map.set(i.id, i));
    const merged = Array.from(map.values()).sort((a, b) => b.createdAt - a.createdAt);
    onInteractions(merged);
  };

  const unsub1 = onSnapshot(
    qIncoming,
    (snap) => {
      incoming = snap.docs.map((d) => d.data() as WarCityInteractionDoc);
      emitMerged();
    },
    (err) => handleFirestoreError(err, OperationType.LIST, path),
  );

  const unsub2 = onSnapshot(
    qOutgoing,
    (snap) => {
      outgoing = snap.docs.map((d) => d.data() as WarCityInteractionDoc);
      emitMerged();
    },
    (err) => handleFirestoreError(err, OperationType.LIST, path),
  );

  return () => {
    unsub1();
    unsub2();
  };
}

export async function createWarCityTierRequest(params: {
  playerName: string;
  email: string;
  heroClass: HeroClassId;
  requestedLevel: 100 | 200 | 300 | 400;
  priceUsdt: 10 | 20 | 30 | 35 | 40 | 50;
  txHash?: string;
  receiptImage: string;
}): Promise<void> {
  const user = auth.currentUser;
  if (!user) return;
  const id = `tier_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  const path = `warcity_tier_requests/${id}`;
  const docData: WarCityTierRequestDoc = {
    id,
    uid: user.uid,
    playerName: (params.playerName || 'Guerrero').slice(0, 36),
    email: (params.email || user.email || 'sin-correo@warcity.app').slice(0, 160),
    heroClass: params.heroClass,
    requestedLevel: params.requestedLevel,
    priceUsdt: params.priceUsdt,
    walletAddress: BEP20_WALLET_ADDRESS,
    txHash: (params.txHash || '').trim().slice(0, 140),
    receiptImage: params.receiptImage.slice(0, 440000),
    status: 'pending',
    createdAt: new Date().toISOString(),
  };
  try {
    await setDoc(doc(db, 'warcity_tier_requests', id), docData);
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export function subscribeWarCityTierRequests(
  uid: string,
  isAdmin: boolean,
  onRequests: (items: WarCityTierRequestDoc[]) => void,
): () => void {
  if (!auth.currentUser) {
    onRequests([]);
    return () => {};
  }
  const path = 'warcity_tier_requests';
  const q = isAdmin
    ? query(collection(db, path), limit(80))
    : query(collection(db, path), where('uid', '==', uid), limit(20));

  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs
        .map((d) => d.data() as WarCityTierRequestDoc)
        .sort((a, b) => (b.createdAt > a.createdAt ? 1 : -1));
      onRequests(list);
    },
    (err) => handleFirestoreError(err, OperationType.LIST, path),
  );
}

export function subscribeAllWarCityAccounts(
  isAdmin: boolean,
  onAccounts: (accounts: WarCityAccountDoc[]) => void,
): () => void {
  if (!auth.currentUser || !isAdmin) {
    onAccounts([]);
    return () => {};
  }
  const path = 'warcity_accounts';
  const q = query(collection(db, path), limit(120));
  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs
        .map((d) => d.data() as WarCityAccountDoc)
        .sort((a, b) => (b.updatedAt > a.updatedAt ? 1 : -1));
      onAccounts(list);
    },
    (err) => handleFirestoreError(err, OperationType.LIST, path),
  );
}

export async function adminSetAccountLevel(
  account: WarCityAccountDoc,
  targetLevel: number,
  bonusCoins = 0,
): Promise<void> {
  const user = auth.currentUser;
  if (!user || !user.emailVerified || !isFirebaseAdmin(user.email)) return;
  const clamped = Math.min(400, Math.max(1, Math.round(targetLevel)));
  const path = `warcity_accounts/${account.uid}`;

  let parsedSave: Record<string, unknown> = {};
  try {
    parsedSave = JSON.parse(account.saveJson || '{}') as Record<string, unknown>;
  } catch {
    parsedSave = {};
  }
  const prevLevel = typeof parsedSave.level === 'number' ? parsedSave.level : account.level || 1;
  const prevCoins = typeof parsedSave.coins === 'number' ? parsedSave.coins : account.coins || 0;
  const prevSkillPts = typeof parsedSave.skillPoints === 'number' ? parsedSave.skillPoints : 0;
  const deltaLv = Math.max(0, clamped - prevLevel);
  const newCoins = Math.max(0, Math.round(prevCoins + bonusCoins));

  // Balance: paid tiers unlock level + base +0 pack gear and exact pack perks, NEVER Admin +10 or god privileges.
  const tierArmor =
    clamped >= 400
      ? 'armor_imperial_400'
      : clamped >= 300
        ? 'armor_sombra_300'
        : clamped >= 200
          ? 'armor_titan_200'
          : clamped >= 100
            ? 'armor_fenix_100'
            : undefined;
  const tierWeapon =
    clamped >= 400
      ? 'legendary_imperial_blade'
      : clamped >= 300
        ? 'celestial_blade'
        : clamped >= 200
          ? 'titan_halberd'
          : clamped >= 100
            ? 'archangel_sword'
            : undefined;

  const vipTier: VipTierId =
    clamped >= 400
      ? 'leyenda'
      : clamped >= 300
        ? 'comandante'
        : clamped >= 200
          ? 'veterano'
          : clamped >= 100
            ? 'iniciado'
            : (typeof parsedSave.vipTier === 'string' ? (parsedSave.vipTier as VipTierId) : 'none');

  const ownedArmors = Array.isArray(parsedSave.ownedArmors)
    ? [...(parsedSave.ownedArmors as string[])]
    : ['armor_nomad'];
  if (tierArmor && !ownedArmors.includes(tierArmor)) ownedArmors.push(tierArmor);

  const inventory = Array.isArray(parsedSave.inventory)
    ? [...(parsedSave.inventory as { itemId: string; qty: number }[])]
    : [];
  const addOrIncrease = (itemId: string, qty: number) => {
    const existing = inventory.find((s) => s.itemId === itemId);
    if (existing) existing.qty += qty;
    else inventory.push({ itemId, qty });
  };
  if (tierWeapon && !inventory.some((s) => s.itemId === tierWeapon)) {
    inventory.push({ itemId: tierWeapon, qty: 1 });
  }
  const potionCount = clamped >= 200 ? 50 : clamped >= 100 ? 20 : 0;
  if (potionCount > 0) {
    addOrIncrease('hp_potion_s', potionCount);
    addOrIncrease('hp_potion_l', potionCount);
    addOrIncrease('energy_elixir', potionCount);
  }
  if (clamped >= 400) {
    addOrIncrease('war_crest', 1);
  }

  const ownedHorses = Array.isArray(parsedSave.ownedHorses)
    ? [...(parsedSave.ownedHorses as string[])]
    : [];
  let equippedHorse = typeof parsedSave.equippedHorse === 'string' ? parsedSave.equippedHorse : 'none';
  let isMounted = Boolean(parsedSave.isMounted);
  if (clamped >= 200) {
    if (!ownedHorses.includes('horse_brown')) ownedHorses.push('horse_brown');
    if (equippedHorse === 'none') equippedHorse = 'horse_brown';
    isMounted = true;
  }

  const nextArmor = tierArmor ?? (account.equippedArmor || 'armor_nomad');
  const nextWeapon = tierWeapon ?? (account.equippedWeapon || 'wasteland_sword');
  const chatTitle = clamped >= 400 ? '[Leyenda]' : typeof parsedSave.chatTitle === 'string' ? parsedSave.chatTitle : '';
  const auraUnlocked = Boolean(parsedSave.auraUnlocked) || clamped >= 200;
  const hasClanLicense = Boolean(parsedSave.hasClanLicense) || clamped >= 300;
  const extraVaultSlots = Boolean(parsedSave.extraVaultSlots) || clamped >= 400;

  const nextSave: Record<string, unknown> = {
    ...parsedSave,
    level: clamped,
    coins: newCoins,
    xp: 0,
    nextXp: Math.round(120 + clamped * 45),
    skillPoints: prevSkillPts + deltaLv * 2,
    hp: Math.max(typeof parsedSave.hp === 'number' ? parsedSave.hp : 120, 120 + clamped * 22),
    vipTier,
    chatTitle,
    auraUnlocked,
    hasClanLicense,
    extraVaultSlots,
    ownedHorses,
    equippedHorse,
    isMounted,
    ownedArmors,
    equippedArmor: nextArmor,
    equippedWeapon: nextWeapon,
    weaponUpgrade: 0,
    armorUpgrade: 0,
    weaponDurability: 100,
    armorDurability: 100,
    inventory,
  };

  let serialized = JSON.stringify(nextSave);
  if (serialized.length > 58000 && Array.isArray(nextSave.structures)) {
    serialized = JSON.stringify({ ...nextSave, structures: nextSave.structures.slice(-10) });
  }

  try {
    await updateDoc(doc(db, 'warcity_accounts', account.uid), {
      level: clamped,
      coins: newCoins,
      equippedArmor: nextArmor,
      equippedWeapon: nextWeapon,
      vipTier,
      chatTitle,
      saveJson: serialized,
      updatedAt: new Date().toISOString(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function adminApproveTierRequest(req: WarCityTierRequestDoc): Promise<void> {
  const user = auth.currentUser;
  if (!user || !user.emailVerified || !isFirebaseAdmin(user.email)) return;
  const reqPath = `warcity_tier_requests/${req.id}`;
  try {
    await updateDoc(doc(db, 'warcity_tier_requests', req.id), {
      status: 'approved',
      reviewedAt: new Date().toISOString(),
    });
    const accSnap = await getDoc(doc(db, 'warcity_accounts', req.uid));
    if (accSnap.exists()) {
      const acc = accSnap.data() as WarCityAccountDoc;
      const pkg = ACCOUNT_TIER_PACKAGES.find((p) => p.level === req.requestedLevel);
      await adminSetAccountLevel(acc, req.requestedLevel, pkg?.bonusCoins ?? 0);
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, reqPath);
  }
}

export async function adminRejectTierRequest(requestId: string): Promise<void> {
  const user = auth.currentUser;
  if (!user || !user.emailVerified || !isFirebaseAdmin(user.email)) return;
  const reqPath = `warcity_tier_requests/${requestId}`;
  try {
    await updateDoc(doc(db, 'warcity_tier_requests', requestId), {
      status: 'rejected',
      reviewedAt: new Date().toISOString(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, reqPath);
  }
}

export async function createWarCityWithdrawal(params: {
  playerName: string;
  email: string;
  amountYuanes: number;
  walletAddress: string;
}): Promise<void> {
  const user = auth.currentUser;
  if (!user) return;
  const id = `wd_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  const path = `warcity_withdrawals/${id}`;
  const docData: WarCityWithdrawalDoc = {
    id,
    uid: user.uid,
    playerName: (params.playerName || 'Guerrero').slice(0, 36),
    email: (params.email || user.email || 'sin-correo@warcity.app').slice(0, 160),
    amountYuanes: Math.max(100, Math.round(params.amountYuanes)),
    walletAddress: params.walletAddress.trim().slice(0, 140),
    status: 'pending',
    createdAt: new Date().toISOString(),
  };
  try {
    await setDoc(doc(db, 'warcity_withdrawals', id), docData);
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export function subscribeWarCityWithdrawals(
  uid: string,
  isAdmin: boolean,
  onWithdrawals: (items: WarCityWithdrawalDoc[]) => void,
): () => void {
  if (!auth.currentUser) {
    onWithdrawals([]);
    return () => {};
  }
  const path = 'warcity_withdrawals';
  const q = isAdmin
    ? query(collection(db, path), limit(80))
    : query(collection(db, path), where('uid', '==', uid), limit(25));

  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs
        .map((d) => d.data() as WarCityWithdrawalDoc)
        .sort((a, b) => (b.createdAt > a.createdAt ? 1 : -1));
      onWithdrawals(list);
    },
    (err) => handleFirestoreError(err, OperationType.LIST, path),
  );
}

export async function adminApproveWithdrawal(req: WarCityWithdrawalDoc): Promise<void> {
  const user = auth.currentUser;
  if (!user || !user.emailVerified || !isFirebaseAdmin(user.email)) return;
  const path = `warcity_withdrawals/${req.id}`;
  try {
    await updateDoc(doc(db, 'warcity_withdrawals', req.id), {
      status: 'approved',
      reviewedAt: new Date().toISOString(),
      adminNote: 'Pagado',
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function adminRejectWithdrawal(req: WarCityWithdrawalDoc): Promise<void> {
  const user = auth.currentUser;
  if (!user || !user.emailVerified || !isFirebaseAdmin(user.email)) return;
  const path = `warcity_withdrawals/${req.id}`;
  try {
    await updateDoc(doc(db, 'warcity_withdrawals', req.id), {
      status: 'rejected',
      reviewedAt: new Date().toISOString(),
      adminNote: 'Rechazado (Yuanes devueltos)',
    });
    // Refund Yuanes back into user's cloud save
    const accSnap = await getDoc(doc(db, 'warcity_accounts', req.uid));
    if (accSnap.exists()) {
      const acc = accSnap.data() as WarCityAccountDoc;
      await adminSetAccountLevel(acc, acc.level, req.amountYuanes);
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}
