import React, { useState, useEffect, useCallback } from 'react';
import {
  Home,
  TrendingUp,
  FileText,
  RefreshCw,
  PieChart,
  Bell,
  Smartphone,
  Headphones,
  Search,
  User,
  Copy,
  X,
  FileSpreadsheet,
  ShieldCheck,
  Briefcase,
  Settings,
  Wallet,
} from 'lucide-react';
import { XmHomeView } from './XmHomeView';
import { XmMarketsView, MarketAsset, XM_MARKET_ASSETS } from './XmMarketsView';
import { XmTradingView } from './XmTradingView';
import { XmPortfolioView, ActivePosition, ClosedPosition } from './XmPortfolioView';
import { XmProfileView } from './XmProfileView';
import { XmSpotView } from './XmSpotView';
import { XmOrderModal } from './XmOrderModal';
import { XmAssetPickerSheet } from './XmAssetPickerSheet';
import {
  BrokerDepositModal,
  BrokerDepositRequest,
  BrokerWithdrawalRequest,
} from './BrokerDepositModal';
import { BrokerAuthModal, BrokerUser } from './BrokerAuthModal';
import { BrokerAdminModal } from './BrokerAdminModal';
import { XmApkModal } from './XmApkModal';
import {
  ZetaSignalModal,
  DAILY_SIGNAL_SLOTS,
  DailySignalSlot,
  ClaimedSignalRecord,
  resolvePlanTier,
} from './ZetaSignalModal';
import { onAuthStateChanged } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  onSnapshot,
  query,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  auth,
  db,
  handleFirestoreError,
  isFirebaseAdmin,
  isVerifiedFirebaseAdmin,
  OperationType,
  signOutFirebaseAccount,
} from '../firebase';
import {
  detectUserCountryAndTimezone,
  formatTimeInTimezone,
  getSignalWindowForToday,
  getTradingDayKey,
  getWithdrawalScheduleInfo,
  MIN_WITHDRAWAL_AMOUNT,
  resolveCountryForTimezone,
} from '../utils/timezones';

interface AccountingEntry {
  id: string;
  label: string;
  detail: string;
  amount: number;
  isPositive: boolean;
  timestamp: string;
}

const getInitialActiveTimezone = (): string => {
  try {
    const userRaw = localStorage.getItem('zetatrade_current_user_v2');
    if (userRaw) {
      const u = JSON.parse(userRaw) as BrokerUser;
      if (u?.timezone) return resolveCountryForTimezone(u.timezone, u.country).timezone;
    }
    const prefRaw = localStorage.getItem('zetatrade_country_pref_v1');
    if (prefRaw) {
      const p = JSON.parse(prefRaw) as { timezone?: string; country?: string };
      if (p?.timezone) return resolveCountryForTimezone(p.timezone, p.country).timezone;
    }
  } catch {}
  return detectUserCountryAndTimezone().timezone;
};

const getTodayStorageKey = (): string =>
  getTradingDayKey(new Date(), getInitialActiveTimezone());

export const XMPlatform: React.FC = () => {
  // Bottom 5 tabs: 'inicio' | 'mercados' | 'contrato' | 'spot' | 'activos'
  const [activeTab, setActiveTab] = useState<
    'inicio' | 'mercados' | 'contrato' | 'spot' | 'activos'
  >('inicio');

  // Sub-tab inside Activos ('cartera' | 'perfil')
  const [activosSubTab, setActivosSubTab] = useState<'cartera' | 'perfil'>('cartera');

  // Search query synced with Mercados
  const [headerSearch, setHeaderSearch] = useState('');

  // Active trading asset
  const [selectedAsset, setSelectedAsset] = useState<MarketAsset>(XM_MARKET_ASSETS[0]);
  const [currentPrice, setCurrentPrice] = useState<number>(XM_MARKET_ASSETS[0].price);

  // Firebase Admin auth readiness
  const [isFirebaseAdminReady, setIsFirebaseAdminReady] = useState(() =>
    isVerifiedFirebaseAdmin(auth.currentUser)
  );

  // Users & Auth
  const [registeredUsers, setRegisteredUsers] = useState<BrokerUser[]>(() => {
    try {
      const s = localStorage.getItem('zetatrade_users_v3');
      return s ? JSON.parse(s) : [];
    } catch {
      return [];
    }
  });

  const [currentUser, setCurrentUser] = useState<BrokerUser | null>(() => {
    try {
      const s = localStorage.getItem('zetatrade_current_user_v2');
      return s ? JSON.parse(s) : null;
    } catch {
      return null;
    }
  });

  // Real Balance only (starts at $0.00)
  const [realBalance, setRealBalance] = useState<number>(() => {
    try {
      const s = localStorage.getItem('zetatrade_current_user_v2');
      if (s) {
        const parsed = JSON.parse(s) as BrokerUser;
        return Number(parsed.realBalance) || 0;
      }
      return 0;
    } catch {
      return 0;
    }
  });

  // Positions
  const [activePositions, setActivePositions] = useState<ActivePosition[]>([]);
  const [closedPositions, setClosedPositions] = useState<ClosedPosition[]>([]);

  // Accounting ledger
  const [accountingEntries, setAccountingEntries] = useState<AccountingEntry[]>(() => {
    try {
      const s = localStorage.getItem('zetatrade_accounting_v2');
      return s ? JSON.parse(s) : [];
    } catch {
      return [];
    }
  });

  // Daily Signals claimed today
  const [claimedSignals, setClaimedSignals] = useState<Record<string, ClaimedSignalRecord>>(() => {
    try {
      const s = localStorage.getItem(getTodayStorageKey());
      return s ? JSON.parse(s) : {};
    } catch {
      return {};
    }
  });

  const [activeSignalSlot, setActiveSignalSlot] = useState<DailySignalSlot | null>(null);
  const [isSignalModalOpen, setIsSignalModalOpen] = useState(false);
  const [dismissedSlotsThisSession, setDismissedSlotsThisSession] = useState<Record<string, boolean>>({});

  // Deposit requests
  const [deposits, setDeposits] = useState<BrokerDepositRequest[]>(() => {
    try {
      const s = localStorage.getItem('zetatrade_deposits_v3');
      return s ? JSON.parse(s) : [];
    } catch {
      return [];
    }
  });

  // Withdrawal requests
  const [withdrawals, setWithdrawals] = useState<BrokerWithdrawalRequest[]>(() => {
    try {
      const s = localStorage.getItem('zetatrade_withdrawals_v1');
      return s ? JSON.parse(s) : [];
    } catch {
      return [];
    }
  });

  // Modals state
  const [isOrderModalOpen, setIsOrderModalOpen] = useState(false);
  const [orderModalType, setOrderModalType] = useState<'buy' | 'sell'>('buy');
  const [isAssetPickerOpen, setIsAssetPickerOpen] = useState(false);
  const [isDepositModalOpen, setIsDepositModalOpen] = useState(false);
  const [depositModalInitialTab, setDepositModalInitialTab] = useState<'deposit' | 'withdraw'>('deposit');
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isAdminModalOpen, setIsAdminModalOpen] = useState(false);
  const [isApkModalOpen, setIsApkModalOpen] = useState(false);
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);
  const [isAccountingModalOpen, setIsAccountingModalOpen] = useState(false);
  const [copiedReferral, setCopiedReferral] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = useCallback((msg: string, ms = 3200) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), ms);
  }, []);

  // Listen for PWA beforeinstallprompt event on Android Chrome
  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      (window as unknown as { deferredPwaPrompt?: unknown }).deferredPwaPrompt = e;
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  // Real-time market tick simulator
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentPrice((prev) => {
        const vol = prev * 0.0002;
        const delta = (Math.random() - 0.498) * vol;
        return Math.round((prev + delta) * 100) / 100;
      });
    }, 900);
    return () => clearInterval(timer);
  }, []);

  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [guestCountryPref, setGuestCountryPref] = useState<{ country: string; timezone: string }>(() => {
    try {
      const saved = localStorage.getItem('zetatrade_country_pref_v1');
      if (saved) {
        const parsed = JSON.parse(saved) as { timezone?: string };
        if (parsed.timezone) {
          const resolved = resolveCountryForTimezone(parsed.timezone);
          return { country: resolved.country, timezone: resolved.timezone };
        }
      }
    } catch {}
    const detected = detectUserCountryAndTimezone();
    return { country: detected.country, timezone: detected.timezone };
  });

  const activeCountryOpt = resolveCountryForTimezone(
    currentUser?.timezone || guestCountryPref.timezone,
    currentUser?.country || guestCountryPref.country
  );
  const activeTimezone = activeCountryOpt.timezone;
  const activeCountry = currentUser?.country || activeCountryOpt.country;

  // 1-second precision clock for signal countdowns & exact cross-country triggers
  useEffect(() => {
    const tickId = setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => clearInterval(tickId);
  }, []);

  const tradingDayKey = getTradingDayKey(new Date(nowMs), activeTimezone);
  const prevTradingDayKeyRef = React.useRef<string>(tradingDayKey);

  // Sync claimed signals to localStorage only when day key has finished rolling over
  useEffect(() => {
    if (prevTradingDayKeyRef.current !== tradingDayKey) return;
    try {
      localStorage.setItem(tradingDayKey, JSON.stringify(claimedSignals));
    } catch {}
  }, [claimedSignals, tradingDayKey]);

  useEffect(() => {
    if (prevTradingDayKeyRef.current !== tradingDayKey) {
      prevTradingDayKeyRef.current = tradingDayKey;
      try {
        const saved = localStorage.getItem(tradingDayKey);
        setClaimedSignals(saved ? JSON.parse(saved) : {});
      } catch {
        setClaimedSignals({});
      }
      setDismissedSlotsThisSession({});
    }
  }, [tradingDayKey]);

  // Scheduled Daily Signal Checker (exact 10:00 AM, 3:00 PM & 5:00 PM in each user's registered country)
  useEffect(() => {
    if (isSignalModalOpen || realBalance <= 0) return;
    const nowDate = new Date(nowMs);
    const matchingSlot = DAILY_SIGNAL_SLOTS.find((s) => {
      if (claimedSignals[s.id] || dismissedSlotsThisSession[s.id]) return false;
      const { startUtcMs, endUtcMs } = getSignalWindowForToday(s, nowDate, activeTimezone);
      return nowMs >= startUtcMs && nowMs < endUtcMs;
    });
    if (matchingSlot) {
      setActiveSignalSlot(matchingSlot);
      setIsSignalModalOpen(true);
    }
  }, [nowMs, activeTimezone, claimedSignals, dismissedSlotsThisSession, isSignalModalOpen, realBalance]);

  // Sync to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('zetatrade_users_v3', JSON.stringify(registeredUsers));
    } catch {}
  }, [registeredUsers]);

  useEffect(() => {
    try {
      if (currentUser) {
        const { password: _omitted, ...safeUser } = currentUser;
        localStorage.setItem('zetatrade_current_user_v2', JSON.stringify(safeUser));
      } else {
        localStorage.removeItem('zetatrade_current_user_v2');
      }
    } catch {}
  }, [currentUser]);

  useEffect(() => {
    try {
      localStorage.setItem('zetatrade_deposits_v3', JSON.stringify(deposits));
    } catch {}
  }, [deposits]);

  useEffect(() => {
    try {
      localStorage.setItem('zetatrade_withdrawals_v1', JSON.stringify(withdrawals));
    } catch {}
  }, [withdrawals]);

  useEffect(() => {
    try {
      localStorage.setItem('zetatrade_accounting_v2', JSON.stringify(accountingEntries));
    } catch {}
  }, [accountingEntries]);

  // Helper to persist a ZetaTrade user to Firestore when authenticated
  const syncTraderToFirestore = async (user: BrokerUser, throwOnError = false) => {
    if (!auth.currentUser) {
      if (throwOnError) {
        throw new Error('Debes iniciar sesión en Firebase para guardar tu registro en la nube.');
      }
      return;
    }
    const docId = user.id.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 128);
    const resolvedTz = resolveCountryForTimezone(user.timezone || activeTimezone);
    const payload = {
      id: docId,
      uid: docId,
      name: (user.name || 'Trader').slice(0, 120),
      email: (user.email || '').slice(0, 160),
      realBalance: Math.max(0, Number(user.realBalance) || 0),
      demoBalance: 0,
      totalProfit: Math.max(0, Number(user.totalProfit) || 0),
      withdrawnProfit: Math.max(0, Number(user.withdrawnProfit) || 0),
      totalLoss: Math.max(0, Number(user.totalLoss) || 0),
      role: user.role || 'user',
      status: user.status || 'active',
      country: (user.country || resolvedTz.country).slice(0, 80),
      timezone: resolvedTz.timezone.slice(0, 80),
      createdAt: (user.createdAt || new Date().toLocaleDateString('es-ES')).slice(0, 64),
      tradesCount: Number(user.tradesCount) || 0,
      wonTradesCount: Number(user.wonTradesCount) || 0,
    };
    try {
      await setDoc(doc(db, 'zetatrade_users', docId), payload, { merge: true });
    } catch (error) {
      if (throwOnError) {
        throw error;
      }
      try {
        handleFirestoreError(error, OperationType.WRITE, `zetatrade_users/${docId}`);
      } catch {}
    }
  };

  // Real-time Firestore Auth + User Profile + User Deposits & Withdrawals sync
  useEffect(() => {
    let unsubUserDoc: (() => void) | null = null;
    let unsubUserDeposits: (() => void) | null = null;
    let unsubUserWithdrawals: (() => void) | null = null;

    const unsubAuth = onAuthStateChanged(auth, (fbUser) => {
      if (unsubUserDoc) {
        unsubUserDoc();
        unsubUserDoc = null;
      }
      if (unsubUserDeposits) {
        unsubUserDeposits();
        unsubUserDeposits = null;
      }
      if (unsubUserWithdrawals) {
        unsubUserWithdrawals();
        unsubUserWithdrawals = null;
      }

      if (!fbUser) {
        setIsFirebaseAdminReady(false);
        return;
      }

      const email = (fbUser.email || '').toLowerCase();
      const isAdm = isFirebaseAdmin(email);
      setIsFirebaseAdminReady(isVerifiedFirebaseAdmin(fbUser));

      const userRef = doc(db, 'zetatrade_users', fbUser.uid);
      unsubUserDoc = onSnapshot(
        userRef,
        async (snap) => {
          if (!snap.exists()) {
            const detected = detectUserCountryAndTimezone();
            const newProfile: BrokerUser = {
              id: fbUser.uid,
              uid: fbUser.uid,
              name: (fbUser.displayName || email.split('@')[0] || 'Trader').slice(0, 120),
              email,
              realBalance: 0,
              demoBalance: 0,
              totalProfit: 0,
              withdrawnProfit: 0,
              totalLoss: 0,
              role: isAdm ? 'admin' : 'user',
              status: 'active',
              country: detected.country,
              timezone: detected.timezone,
              createdAt: new Date().toLocaleDateString('es-ES', {
                day: '2-digit',
                month: 'short',
                year: 'numeric',
              }),
              tradesCount: 0,
              wonTradesCount: 0,
            };
            try {
              await setDoc(userRef, newProfile);
            } catch {}
            setCurrentUser(newProfile);
            setRealBalance(0);
          } else {
            const raw = snap.data() as BrokerUser;
            const data: BrokerUser = isAdm ? { ...raw, role: 'admin' } : raw;
            setCurrentUser(data);
            setRealBalance(Number(data.realBalance) || 0);
          }
        },
        (error) => {
          try {
            handleFirestoreError(error, OperationType.GET, `zetatrade_users/${fbUser.uid}`);
          } catch {}
        }
      );

      if (!isAdm) {
        const userDepsQuery = query(
          collection(db, 'zetatrade_deposits'),
          where('userId', '==', fbUser.uid),
          limit(50)
        );
        unsubUserDeposits = onSnapshot(
          userDepsQuery,
          (snap) => {
            const myDeps = snap.docs.map((d) => d.data() as BrokerDepositRequest);
            setDeposits(myDeps);
          },
          (error) => {
            try {
              handleFirestoreError(error, OperationType.LIST, 'zetatrade_deposits');
            } catch {}
          }
        );

        const userWdsQuery = query(
          collection(db, 'zetatrade_withdrawals'),
          where('userId', '==', fbUser.uid),
          limit(50)
        );
        unsubUserWithdrawals = onSnapshot(
          userWdsQuery,
          (snap) => {
            const myWds = snap.docs.map((d) => d.data() as BrokerWithdrawalRequest);
            setWithdrawals(myWds);
          },
          (error) => {
            try {
              handleFirestoreError(error, OperationType.LIST, 'zetatrade_withdrawals');
            } catch {}
          }
        );
      }
    });

    return () => {
      if (unsubUserDoc) unsubUserDoc();
      if (unsubUserDeposits) unsubUserDeposits();
      if (unsubUserWithdrawals) unsubUserWithdrawals();
      unsubAuth();
    };
  }, []);

  const fetchAdminCloudData = useCallback(async () => {
    if (!isVerifiedFirebaseAdmin(auth.currentUser)) {
      return;
    }
    try {
      const [usersSnap, depsSnap, wdsSnap] = await Promise.all([
        getDocs(query(collection(db, 'zetatrade_users'), limit(100))),
        getDocs(query(collection(db, 'zetatrade_deposits'), limit(100))),
        getDocs(query(collection(db, 'zetatrade_withdrawals'), limit(100))),
      ]);
      const cloudUsers = usersSnap.docs.map((d) => d.data() as BrokerUser);
      const cloudDeps = depsSnap.docs.map((d) => d.data() as BrokerDepositRequest);
      const cloudWds = wdsSnap.docs.map((d) => d.data() as BrokerWithdrawalRequest);
      setRegisteredUsers(cloudUsers);
      setDeposits(cloudDeps);
      setWithdrawals(cloudWds);
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.LIST, 'zetatrade_admin_fetch');
      } catch {}
    }
  }, []);

  // Real-time cloud listeners while Admin modal is open and Firebase Admin is connected
  useEffect(() => {
    if (!isAdminModalOpen || !isFirebaseAdminReady) return;

    const usersQuery = query(collection(db, 'zetatrade_users'), limit(100));
    const depsQuery = query(collection(db, 'zetatrade_deposits'), limit(100));
    const wdsQuery = query(collection(db, 'zetatrade_withdrawals'), limit(100));

    const unsubUsers = onSnapshot(
      usersQuery,
      (snap) => {
        const cloudUsers = snap.docs.map((d) => d.data() as BrokerUser);
        setRegisteredUsers(cloudUsers);
      },
      (error) => {
        try {
          handleFirestoreError(error, OperationType.LIST, 'zetatrade_users');
        } catch {}
      }
    );

    const unsubDeps = onSnapshot(
      depsQuery,
      (snap) => {
        const cloudDeps = snap.docs.map((d) => d.data() as BrokerDepositRequest);
        setDeposits(cloudDeps);
      },
      (error) => {
        try {
          handleFirestoreError(error, OperationType.LIST, 'zetatrade_deposits');
        } catch {}
      }
    );

    const unsubWds = onSnapshot(
      wdsQuery,
      (snap) => {
        const cloudWds = snap.docs.map((d) => d.data() as BrokerWithdrawalRequest);
        setWithdrawals(cloudWds);
      },
      (error) => {
        try {
          handleFirestoreError(error, OperationType.LIST, 'zetatrade_withdrawals');
        } catch {}
      }
    );

    return () => {
      unsubUsers();
      unsubDeps();
      unsubWds();
    };
  }, [isAdminModalOpen, isFirebaseAdminReady]);

  // Logout handler (clears Firebase auth + local user + resets balance to $0.00 + opens Auth modal)
  const handleLogout = async () => {
    await signOutFirebaseAccount().catch(() => {});
    setCurrentUser(null);
    setRealBalance(0);
    setActivePositions([]);
    try {
      localStorage.removeItem('zetatrade_current_user_v2');
    } catch {}
    showToast('Sesión cerrada correctamente.');
    setIsAuthModalOpen(true);
  };

  // Handle open order modal
  const handleOpenOrder = (type: 'buy' | 'sell') => {
    setOrderModalType(type);
    setIsOrderModalOpen(true);
  };

  // Confirm order execution
  const handleConfirmOrder = (order: {
    type: 'buy' | 'sell';
    lots: number;
    entryPrice: number;
    takeProfit?: number;
    stopLoss?: number;
  }) => {
    const marginReq = Math.round(order.lots * 2000 * 100) / 100;
    if (marginReq > realBalance) {
      setDepositModalInitialTab('deposit');
      setIsDepositModalOpen(true);
      showToast('Saldo Real insuficiente. Deposita un plan desde $10 USD.');
      return;
    }

    setRealBalance((b) => Math.round((b - marginReq) * 100) / 100);

    const newPos: ActivePosition = {
      id: `pos_${Date.now()}`,
      assetSymbol: selectedAsset.symbol,
      type: order.type,
      lots: order.lots,
      entryPrice: order.entryPrice,
      openTime: Date.now(),
      takeProfit: order.takeProfit,
      stopLoss: order.stopLoss,
    };

    setActivePositions((prev) => [newPos, ...prev]);
    showToast(`¡Orden de ${order.type === 'buy' ? 'COMPRA' : 'VENTA'} ejecutada!`);
  };

  // Close position
  const handleClosePosition = (posId: string) => {
    const target = activePositions.find((p) => p.id === posId);
    if (!target) return;

    const diff =
      target.type === 'buy'
        ? currentPrice - target.entryPrice
        : target.entryPrice - currentPrice;
    const pnl = Math.round(diff * target.lots * 100 * 100) / 100;
    const marginReturned = Math.round(target.lots * 2000 * 100) / 100;
    const netReturn = marginReturned + pnl;

    setRealBalance((b) => Math.round(Math.max(0, b + netReturn) * 100) / 100);

    if (currentUser) {
      const updatedFields = (u: BrokerUser): BrokerUser => ({
        ...u,
        realBalance: Math.round(Math.max(0, u.realBalance + pnl) * 100) / 100,
        demoBalance: 0,
        tradesCount: (u.tradesCount || 0) + 1,
        wonTradesCount: (u.wonTradesCount || 0) + (pnl >= 0 ? 1 : 0),
        totalProfit: Math.round(((u.totalProfit || 0) + (pnl >= 0 ? pnl : 0)) * 100) / 100,
        totalLoss: Math.round(((u.totalLoss || 0) + (pnl < 0 ? Math.abs(pnl) : 0)) * 100) / 100,
      });
      const updatedUser = updatedFields(currentUser);
      setRegisteredUsers((prev) =>
        prev.map((u) => (u.id === currentUser.id ? updatedFields(u) : u))
      );
      setCurrentUser(updatedUser);
      void syncTraderToFirestore(updatedUser);
    }

    setActivePositions((prev) => prev.filter((p) => p.id !== posId));
    setClosedPositions((prev) => [
      {
        id: `cp_${Date.now()}`,
        assetSymbol: target.assetSymbol,
        type: target.type,
        lots: target.lots,
        entryPrice: target.entryPrice,
        closePrice: currentPrice,
        pnl,
        closeTime: 'Ahora',
      },
      ...prev,
    ]);

    setAccountingEntries((prev) => [
      {
        id: `acc_${Date.now()}`,
        label: `Cierre ${target.assetSymbol}`,
        detail: `${target.type === 'buy' ? 'Compra' : 'Venta'} ${target.lots}L`,
        amount: Math.abs(pnl),
        isPositive: pnl >= 0,
        timestamp: new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' }),
      },
      ...prev,
    ]);

    showToast(
      `Posición cerrada: ${pnl >= 0 ? `+$${pnl.toFixed(2)} USD` : `-$${Math.abs(pnl).toFixed(2)} USD`}`
    );
  };

  // Settle Daily Signal Profit (5% daily divided into 3 signals)
  const handleSettleSignalProfit = (record: ClaimedSignalRecord) => {
    setClaimedSignals((prev) => ({
      ...prev,
      [record.slotId]: record,
    }));

    setRealBalance((b) => Math.round((b + record.profitUsd) * 100) / 100);

    if (currentUser) {
      const updatedUser: BrokerUser = {
        ...currentUser,
        realBalance: Math.round((currentUser.realBalance + record.profitUsd) * 100) / 100,
        demoBalance: 0,
        tradesCount: (currentUser.tradesCount || 0) + 1,
        wonTradesCount: (currentUser.wonTradesCount || 0) + 1,
        totalProfit: Math.round(((currentUser.totalProfit || 0) + record.profitUsd) * 100) / 100,
      };
      setCurrentUser(updatedUser);
      setRegisteredUsers((prev) =>
        prev.map((u) => (u.id === currentUser.id ? updatedUser : u))
      );
      void syncTraderToFirestore(updatedUser);
    }

    setClosedPositions((prev) => [
      {
        id: `sig_${Date.now()}`,
        assetSymbol: record.pair,
        type: 'buy',
        lots: record.amount,
        entryPrice: record.entryPrice,
        closePrice: record.settlementPrice,
        pnl: record.profitUsd,
        closeTime: record.claimedAt.slice(11, 16),
      },
      ...prev,
    ]);

    setAccountingEntries((prev) => [
      {
        id: `acc_sig_${Date.now()}`,
        label: `Señal ${record.pair}`,
        detail: `5% diario · ${record.entryPrice.toFixed(2)} → ${record.settlementPrice.toFixed(2)}`,
        amount: record.profitUsd,
        isPositive: true,
        timestamp: record.claimedAt,
      },
      ...prev,
    ]);

    showToast(`¡Ganancia de señal +$${record.profitUsd.toFixed(2)} USD acreditada!`, 4000);
  };

  // Quick Spot trade from XmSpotView
  const handleQuickSpotTrade = (
    pair: string,
    side: 'buy' | 'sell',
    usdAmount: number,
    price: number
  ) => {
    if (usdAmount > realBalance) {
      setDepositModalInitialTab('deposit');
      setIsDepositModalOpen(true);
      showToast('Saldo Real insuficiente. Deposita un plan desde $10 USD.');
      return;
    }

    const simulatedPnl = Math.round(usdAmount * (0.015 + Math.random() * 0.025) * 100) / 100;
    setRealBalance((b) => Math.round((b + simulatedPnl) * 100) / 100);

    setClosedPositions((prev) => [
      {
        id: `spot_${Date.now()}`,
        assetSymbol: pair,
        type: side,
        lots: Math.round((usdAmount / price) * 10000) / 10000,
        entryPrice: price,
        closePrice: Math.round(price * 1.008 * 100) / 100,
        pnl: simulatedPnl,
        closeTime: 'Spot',
      },
      ...prev,
    ]);

    setAccountingEntries((prev) => [
      {
        id: `acc_spot_${Date.now()}`,
        label: `Spot ${pair}`,
        detail: `${side === 'buy' ? 'Compra' : 'Venta'} $${usdAmount.toFixed(2)}`,
        amount: simulatedPnl,
        isPositive: true,
        timestamp: new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' }),
      },
      ...prev,
    ]);

    showToast(`Orden Spot ${pair} ejecutada: +$${simulatedPnl.toFixed(2)} USD`);
  };

  const handleSelectAsset = (asset: MarketAsset) => {
    setSelectedAsset(asset);
    setCurrentPrice(asset.price);
    setActiveTab('contrato');
  };

  const handleTriggerSignal = (slot: DailySignalSlot) => {
    setActiveSignalSlot(slot);
    setIsSignalModalOpen(true);
  };

  const userApprovedDepositSum = currentUser
    ? deposits
        .filter(
          (d) =>
            d.status === 'approved' &&
            (d.userId === currentUser.id ||
              d.userEmail.toLowerCase() === currentUser.email.toLowerCase())
        )
        .reduce((acc, d) => acc + (d.amount || 0), 0)
    : 0;

  const baseCapitalWithoutProfits = Math.max(
    0,
    realBalance - (currentUser?.totalProfit || 0)
  );
  const rawPlanBase =
    realBalance <= 0
      ? 0
      : userApprovedDepositSum >= 10
      ? userApprovedDepositSum
      : baseCapitalWithoutProfits >= 10
      ? baseCapitalWithoutProfits
      : realBalance;
  const availableProfit = currentUser
    ? Math.min(
        Math.max(
          0,
          Math.round(
            ((currentUser.totalProfit || 0) - (currentUser.withdrawnProfit || 0)) * 100
          ) / 100
        ),
        Math.max(0, Math.round(realBalance * 100) / 100)
      )
    : 0;

  const activePlanAmount = resolvePlanTier(rawPlanBase)?.plan || 0;

  const handleUpdateCountryTimezone = async (country: string, timezone: string) => {
    setGuestCountryPref({ country, timezone });
    try {
      localStorage.setItem('zetatrade_country_pref_v1', JSON.stringify({ country, timezone }));
    } catch {}
    if (currentUser) {
      const updatedUser: BrokerUser = { ...currentUser, country, timezone };
      setCurrentUser(updatedUser);
      setRegisteredUsers((prev) =>
        prev.map((u) => (u.id === currentUser.id ? updatedUser : u))
      );
      if (auth.currentUser) {
        try {
          await updateDoc(doc(db, 'zetatrade_users', currentUser.id), { country, timezone });
        } catch {}
      }
    }
    showToast(`Zona horaria actualizada a ${country}.`);
  };

  const unclaimedReadyCount =
    realBalance > 0
      ? DAILY_SIGNAL_SLOTS.filter((s) => {
          const { startUtcMs } = getSignalWindowForToday(s, new Date(nowMs), activeTimezone);
          return !claimedSignals[s.id] && nowMs >= startUtcMs;
        }).length
      : 0;

  const userInitials = currentUser
    ? currentUser.name
        .split(' ')
        .map((p) => p[0])
        .join('')
        .slice(0, 2)
        .toUpperCase()
    : '';

  return (
    <div className="min-h-screen bg-[#070c17] text-slate-100 flex flex-col font-sans select-none overflow-x-hidden">
      {/* Top Header */}
      <header className="h-14 bg-[#090f1e] border-b border-slate-800/80 px-2.5 sm:px-4 flex items-center justify-between gap-2 sticky top-0 z-30 shadow-md">
        <div className="flex items-center gap-2 flex-1 min-w-0">
          <button
            type="button"
            onClick={() => {
              if (!currentUser) {
                setIsAuthModalOpen(true);
              } else {
                setActiveTab('activos');
                setActivosSubTab('perfil');
              }
            }}
            title={currentUser ? 'Mi perfil' : 'Iniciar sesión'}
            className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-600 to-indigo-600 text-white font-black text-xs flex items-center justify-center shrink-0 cursor-pointer border border-white/15 shadow-md"
          >
            {currentUser ? userInitials : <User className="w-4 h-4" />}
          </button>

          {/* Search Pill */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setActiveTab('mercados');
            }}
            className="flex items-center gap-1.5 bg-[#1a2030] border border-slate-700/60 focus-within:border-emerald-500/70 rounded-full px-3 py-1.5 flex-1 max-w-[200px] sm:max-w-xs"
          >
            <Search className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <input
              type="text"
              value={headerSearch}
              onChange={(e) => {
                setHeaderSearch(e.target.value);
                if (activeTab !== 'mercados' && e.target.value.trim().length > 0) {
                  setActiveTab('mercados');
                }
              }}
              placeholder="ETH"
              aria-label="Buscar par o instrumento"
              className="bg-transparent text-xs text-white placeholder-slate-400 focus:outline-none w-full"
            />
          </form>

          {/* Real Balance Chip */}
          <button
            type="button"
            onClick={() => {
              setDepositModalInitialTab('deposit');
              setIsDepositModalOpen(true);
            }}
            className="hidden sm:flex items-center gap-1.5 bg-[#0c1427] hover:bg-slate-900 border border-slate-800 px-3 py-1.5 rounded-full transition-all cursor-pointer shrink-0"
            title="Saldo Real · Depositar"
          >
            <Wallet className="w-3.5 h-3.5 text-emerald-400" />
            <span className="font-mono font-bold text-xs text-white tabular-nums">
              ${realBalance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
          </button>
        </div>

        {/* Right Icons */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => {
              const nowDate = new Date(nowMs);
              const times = DAILY_SIGNAL_SLOTS.map((s) =>
                formatTimeInTimezone(
                  getSignalWindowForToday(s, nowDate, activeTimezone).startUtcMs,
                  activeTimezone
                )
              );
              showToast(
                `Soporte ZetaTrade activo. Señales (${activeCountry}): ${times[0]}, ${times[1]} y ${times[2]}.`
              );
            }}
            aria-label="Soporte al cliente"
            className="w-9 h-9 rounded-xl bg-[#0c1427] border border-slate-800/80 flex items-center justify-center text-slate-300 hover:text-white cursor-pointer"
          >
            <Headphones className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => {
              const slot =
                DAILY_SIGNAL_SLOTS.find((s) => !claimedSignals[s.id]) || DAILY_SIGNAL_SLOTS[0];
              handleTriggerSignal(slot);
            }}
            aria-label="Señales y notificaciones"
            className="relative w-9 h-9 rounded-xl bg-[#0c1427] border border-slate-800/80 flex items-center justify-center text-slate-300 hover:text-white cursor-pointer"
          >
            <Bell className="w-4 h-4" />
            {unclaimedReadyCount > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#52a61b] text-white text-[9px] font-black flex items-center justify-center">
                {unclaimedReadyCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setIsApkModalOpen(true)}
            className="hidden sm:flex items-center gap-1 bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/35 text-cyan-300 px-2.5 py-1.5 rounded-xl text-[11px] font-bold cursor-pointer"
            title="Descargar APK / Instalar App"
          >
            <Smartphone className="w-3.5 h-3.5" />
            <span>APK</span>
          </button>
        </div>
      </header>

      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-16 left-1/2 -translate-x-1/2 z-50 bg-[#0d1629] border border-emerald-500/60 text-white text-xs font-bold px-4 py-2.5 rounded-2xl shadow-2xl max-w-[90vw] text-center">
          {toastMessage}
        </div>
      )}

      {/* Active Tab Screen */}
      <main className="flex-1 flex flex-col min-h-0">
        {activeTab === 'inicio' && (
          <XmHomeView
            userBalance={realBalance}
            activePlanAmount={activePlanAmount}
            userTimezone={activeTimezone}
            userCountry={activeCountry}
            nowMs={nowMs}
            onOpenCountrySettings={() => {
              setActiveTab('activos');
              setActivosSubTab('perfil');
            }}
            onNavigateToContrato={() => setActiveTab('contrato')}
            onNavigateToSpot={() => setActiveTab('spot')}
            onNavigateToActivos={() => {
              setActiveTab('activos');
              setActivosSubTab('cartera');
            }}
            onOpenDeposit={(tab = 'deposit') => {
              setDepositModalInitialTab(tab);
              setIsDepositModalOpen(true);
            }}
            onOpenInviteModal={() => setIsInviteModalOpen(true)}
            onOpenAccountingModal={() => setIsAccountingModalOpen(true)}
            onOpenMoreModal={() => {
              setActiveTab('activos');
              setActivosSubTab('perfil');
            }}
            claimedSignals={claimedSignals}
            onTriggerSignal={handleTriggerSignal}
            activePositionsCount={activePositions.length}
          />
        )}

        {activeTab === 'mercados' && (
          <XmMarketsView onSelectAsset={handleSelectAsset} initialSearch={headerSearch} />
        )}

        {activeTab === 'contrato' && (
          <XmTradingView
            assetSymbol={selectedAsset.symbol}
            assetName={selectedAsset.name}
            currentPrice={currentPrice}
            onOpenAssetPicker={() => setIsAssetPickerOpen(true)}
            onOpenOrderModal={handleOpenOrder}
            activePositionsCount={activePositions.length}
          />
        )}

        {activeTab === 'spot' && (
          <XmSpotView
            userBalance={realBalance}
            activePlanAmount={activePlanAmount}
            userTimezone={activeTimezone}
            userCountry={activeCountry}
            nowMs={nowMs}
            claimedSignals={claimedSignals}
            onTriggerSignal={handleTriggerSignal}
            onSelectAssetForContract={handleSelectAsset}
            onQuickSpotTrade={handleQuickSpotTrade}
          />
        )}

        {activeTab === 'activos' && (
          <div className="flex-1 flex flex-col min-h-0">
            <div className="bg-[#090f1e] border-b border-slate-800/80 px-4 py-2.5 flex items-center justify-between max-w-2xl mx-auto w-full">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setActivosSubTab('cartera')}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
                    activosSubTab === 'cartera'
                      ? 'bg-[#52a61b] text-white'
                      : 'bg-slate-900 text-slate-400 hover:text-white'
                  }`}
                >
                  <Briefcase className="w-3.5 h-3.5" />
                  <span>Activos & Cartera</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActivosSubTab('perfil')}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
                    activosSubTab === 'perfil'
                      ? 'bg-[#52a61b] text-white'
                      : 'bg-slate-900 text-slate-400 hover:text-white'
                  }`}
                >
                  <Settings className="w-3.5 h-3.5" />
                  <span>{currentUser?.role === 'admin' ? 'Perfil & Admin' : 'Mi Perfil'}</span>
                </button>
              </div>
              <button
                type="button"
                onClick={() => {
                  setDepositModalInitialTab('deposit');
                  setIsDepositModalOpen(true);
                }}
                className="text-xs font-mono font-bold text-emerald-400 cursor-pointer tabular-nums"
              >
                ${realBalance.toFixed(2)}
              </button>
            </div>

            {activosSubTab === 'cartera' ? (
              <XmPortfolioView
                activePositions={activePositions}
                closedPositions={closedPositions}
                currentPrice={currentPrice}
                onClosePosition={handleClosePosition}
                onNavigateToTrading={() => setActiveTab('contrato')}
              />
            ) : (
              <XmProfileView
                currentUser={currentUser}
                realBalance={realBalance}
                availableProfit={availableProfit}
                activePlanAmount={activePlanAmount}
                userTimezone={activeTimezone}
                userCountry={activeCountry}
                nowMs={nowMs}
                onUpdateCountryTimezone={(country, tz) => {
                  void handleUpdateCountryTimezone(country, tz);
                }}
                userDeposits={
                  currentUser
                    ? deposits.filter(
                        (d) =>
                          d.userId === currentUser.id ||
                          d.userEmail.toLowerCase() === currentUser.email.toLowerCase()
                      )
                    : []
                }
                userWithdrawals={
                  currentUser
                    ? withdrawals.filter(
                        (w) =>
                          w.userId === currentUser.id ||
                          w.userEmail.toLowerCase() === currentUser.email.toLowerCase()
                      )
                    : []
                }
                onOpenAdmin={() => setIsAdminModalOpen(true)}
                onOpenAuth={() => setIsAuthModalOpen(true)}
                onOpenDeposit={() => {
                  setDepositModalInitialTab('deposit');
                  setIsDepositModalOpen(true);
                }}
                onOpenWithdraw={() => {
                  setDepositModalInitialTab('withdraw');
                  setIsDepositModalOpen(true);
                }}
                onOpenApkModal={() => setIsApkModalOpen(true)}
                onLogout={() => {
                  void handleLogout();
                }}
              />
            )}
          </div>
        )}
      </main>

      {/* BOTTOM 5-TAB BAR: Inicio · Mercados · Contrato · Spot · Activos */}
      <nav className="fixed bottom-0 left-0 right-0 h-16 bg-[#0b0e17] border-t border-slate-800/80 px-2 flex items-center justify-around z-40 backdrop-blur-md">
        <button
          type="button"
          onClick={() => setActiveTab('inicio')}
          className={`flex flex-col items-center justify-center flex-1 py-1.5 transition-colors cursor-pointer ${
            activeTab === 'inicio' ? 'text-white font-bold' : 'text-slate-500 hover:text-slate-300'
          }`}
        >
          <Home className="w-5 h-5" />
          <span className="text-[10px] mt-0.5">Inicio</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('mercados')}
          className={`flex flex-col items-center justify-center flex-1 py-1.5 transition-colors cursor-pointer ${
            activeTab === 'mercados' ? 'text-white font-bold' : 'text-slate-500 hover:text-slate-300'
          }`}
        >
          <TrendingUp className="w-5 h-5" />
          <span className="text-[10px] mt-0.5">Mercados</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('contrato')}
          className={`flex flex-col items-center justify-center flex-1 py-1.5 transition-colors cursor-pointer ${
            activeTab === 'contrato' ? 'text-white font-bold' : 'text-slate-500 hover:text-slate-300'
          }`}
        >
          <FileText className="w-5 h-5" />
          <span className="text-[10px] mt-0.5">Contrato</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('spot')}
          className={`flex flex-col items-center justify-center flex-1 py-1.5 transition-colors cursor-pointer relative ${
            activeTab === 'spot' ? 'text-white font-bold' : 'text-slate-500 hover:text-slate-300'
          }`}
        >
          <div className="relative">
            <RefreshCw className="w-5 h-5" />
            {unclaimedReadyCount > 0 && (
              <span className="absolute -top-1 -right-2 bg-[#52a61b] text-white font-black text-[8px] w-3.5 h-3.5 rounded-full flex items-center justify-center">
                {unclaimedReadyCount}
              </span>
            )}
          </div>
          <span className="text-[10px] mt-0.5">Spot</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('activos')}
          className={`flex flex-col items-center justify-center flex-1 py-1.5 transition-colors cursor-pointer relative ${
            activeTab === 'activos' ? 'text-white font-bold' : 'text-slate-500 hover:text-slate-300'
          }`}
        >
          <div className="relative">
            <PieChart className="w-5 h-5" />
            {activePositions.length > 0 && (
              <span className="absolute -top-1 -right-2 bg-emerald-500 text-slate-950 font-black text-[9px] w-4 h-4 rounded-full flex items-center justify-center">
                {activePositions.length}
              </span>
            )}
          </div>
          <span className="text-[10px] mt-0.5">Activos</span>
        </button>
      </nav>

      {/* 3-Step Daily Trading Signal Flow Modal */}
      <ZetaSignalModal
        isOpen={isSignalModalOpen}
        slot={activeSignalSlot}
        userBalance={realBalance}
        planAmount={activePlanAmount}
        userTimezone={activeTimezone}
        userCountry={activeCountry}
        nowMs={nowMs}
        onClose={() => {
          if (activeSignalSlot) {
            setDismissedSlotsThisSession((prev) => ({
              ...prev,
              [activeSignalSlot.id]: true,
            }));
          }
          setIsSignalModalOpen(false);
        }}
        onOpenDeposit={() => {
          setDepositModalInitialTab('deposit');
          setIsDepositModalOpen(true);
        }}
        onSettleProfit={handleSettleSignalProfit}
      />

      {/* Invite a Friend Modal */}
      {isInviteModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <div className="relative w-full max-w-sm bg-[#0c1427] border border-slate-800 rounded-3xl p-6 text-center space-y-4 shadow-2xl">
            <button
              type="button"
              onClick={() => setIsInviteModalOpen(false)}
              className="absolute top-4 right-4 p-2 rounded-full text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
            <h3 className="text-lg font-black text-white">Compartir código QR</h3>
            <p className="text-xs text-slate-400">
              Invita a tus amigos a ZetaTrade y comparte el acceso a las 3 señales diarias.
            </p>
            <div className="mx-auto w-40 h-40 bg-white rounded-2xl p-3 flex items-center justify-center">
              <svg viewBox="0 0 100 100" className="w-full h-full" aria-hidden="true">
                <rect x="6" y="6" width="24" height="24" fill="none" stroke="#0f172a" strokeWidth="4" />
                <rect x="13" y="13" width="10" height="10" fill="#0f172a" />
                <rect x="70" y="6" width="24" height="24" fill="none" stroke="#0f172a" strokeWidth="4" />
                <rect x="77" y="13" width="10" height="10" fill="#0f172a" />
                <rect x="6" y="70" width="24" height="24" fill="none" stroke="#0f172a" strokeWidth="4" />
                <rect x="13" y="77" width="10" height="10" fill="#0f172a" />
                <rect x="38" y="10" width="8" height="8" fill="#0f172a" />
                <rect x="52" y="18" width="10" height="8" fill="#0f172a" />
                <rect x="38" y="38" width="12" height="12" fill="#52a61b" />
                <rect x="56" y="38" width="10" height="10" fill="#0f172a" />
                <rect x="14" y="42" width="16" height="8" fill="#0f172a" />
                <rect x="74" y="44" width="16" height="10" fill="#0f172a" />
                <rect x="40" y="60" width="10" height="14" fill="#0f172a" />
                <rect x="58" y="64" width="12" height="10" fill="#0f172a" />
                <rect x="76" y="72" width="14" height="16" fill="#0f172a" />
                <rect x="42" y="82" width="22" height="8" fill="#0f172a" />
              </svg>
            </div>
            <div className="bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 flex items-center justify-between">
              <span className="font-mono font-bold text-white tracking-wider">87480102</span>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText('87480102');
                  setCopiedReferral(true);
                  setTimeout(() => setCopiedReferral(false), 2000);
                }}
                className="flex items-center gap-1 text-xs font-bold text-emerald-400 hover:text-emerald-300 cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>{copiedReferral ? 'Copiado' : 'Copiar'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Accounting Ledger Modal */}
      {isAccountingModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <div className="relative w-full max-w-md bg-[#0c1427] border border-slate-800 rounded-3xl p-5 space-y-4 shadow-2xl max-h-[82vh] flex flex-col">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <FileSpreadsheet className="w-5 h-5 text-emerald-400" />
                <h3 className="font-black text-base text-white">Registros contables</h3>
              </div>
              <button
                type="button"
                onClick={() => setIsAccountingModalOpen(false)}
                className="p-2 rounded-full text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto space-y-2.5">
              {accountingEntries.length === 0 ? (
                <div className="py-10 text-center text-xs text-slate-400">
                  Aún no hay movimientos liquidados. Deposita un plan o confirma una señal diaria para ver el registro.
                </div>
              ) : (
                accountingEntries.map((entry) => (
                  <div
                    key={entry.id}
                    className="bg-slate-950/80 border border-slate-800 rounded-xl p-3 flex items-center justify-between gap-2"
                  >
                    <div>
                      <div className="font-bold text-xs text-white">{entry.label}</div>
                      <div className="text-[11px] text-slate-400">{entry.detail}</div>
                      <div className="text-[10px] text-slate-500 font-mono mt-0.5">
                        {entry.timestamp}
                      </div>
                    </div>
                    <div
                      className={`font-mono font-black text-sm tabular-nums ${
                        entry.isPositive ? 'text-emerald-400' : 'text-rose-400'
                      }`}
                    >
                      {entry.isPositive ? '+' : '-'}${entry.amount.toFixed(2)}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Order Placement Modal */}
      <XmOrderModal
        isOpen={isOrderModalOpen}
        onClose={() => setIsOrderModalOpen(false)}
        type={orderModalType}
        assetSymbol={selectedAsset.symbol}
        assetName={selectedAsset.name}
        currentPrice={currentPrice}
        userBalance={realBalance}
        isDemo={false}
        onConfirmOrder={handleConfirmOrder}
      />

      {/* Asset Picker Sheet */}
      <XmAssetPickerSheet
        isOpen={isAssetPickerOpen}
        onClose={() => setIsAssetPickerOpen(false)}
        selectedSymbol={selectedAsset.symbol}
        onSelectAsset={handleSelectAsset}
      />

      {/* Cashier / Deposit & Withdraw Modal */}
      <BrokerDepositModal
        isOpen={isDepositModalOpen}
        onClose={() => setIsDepositModalOpen(false)}
        userBalance={realBalance}
        availableProfit={availableProfit}
        nowMs={nowMs}
        userTimezone={activeTimezone}
        userCountry={activeCountry}
        initialTab={depositModalInitialTab}
        onDepositSubmit={async ({ amount, method, receiptImage }) => {
          if (!auth.currentUser || !currentUser) {
            setIsDepositModalOpen(false);
            setIsAuthModalOpen(true);
            showToast('Inicia sesión primero para enviar tu comprobante.');
            throw new Error('Debes iniciar sesión antes de enviar tu comprobante.');
          }

          const cleanId = `dep_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
          const newDep: BrokerDepositRequest = {
            id: cleanId,
            userId: auth.currentUser.uid,
            userName: (currentUser.name || auth.currentUser.displayName || 'Trader').slice(0, 120),
            userEmail: (
              currentUser.email ||
              auth.currentUser.email ||
              'trader@zetatrade.com'
            ).slice(0, 160),
            amount,
            method,
            receiptImage: receiptImage.slice(0, 440000),
            status: 'pending',
            createdAt: new Date().toLocaleString('es-ES', {
              day: '2-digit',
              month: 'short',
              hour: '2-digit',
              minute: '2-digit',
            }),
          };

          try {
            await setDoc(doc(db, 'zetatrade_deposits', cleanId), newDep);
          } catch (err) {
            showToast('Error al guardar el comprobante en Firebase. Intenta nuevamente.');
            try {
              handleFirestoreError(err, OperationType.CREATE, `zetatrade_deposits/${cleanId}`);
            } catch (wrappedErr) {
              throw wrappedErr;
            }
          }

          setDeposits((prev) => [newDep, ...prev.filter((d) => d.id !== cleanId)]);
          showToast(`Comprobante del Plan $${newDep.amount} USD enviado a Firebase para aprobación.`);
        }}
        onWithdrawSubmit={async ({ amount, walletAddress }) => {
          if (!auth.currentUser || !currentUser) {
            setIsDepositModalOpen(false);
            setIsAuthModalOpen(true);
            showToast('Inicia sesión primero para solicitar tu retiro.');
            throw new Error('Debes iniciar sesión antes de solicitar un retiro.');
          }

          const schedule = getWithdrawalScheduleInfo(nowMs, activeTimezone);
          if (!schedule.isWithdrawalDay) {
            throw new Error(
              `Los retiros solo están habilitados los días 10, 20 y 30 de cada mes. Próximo día: ${schedule.nextLabel}.`
            );
          }
          if (amount < MIN_WITHDRAWAL_AMOUNT) {
            throw new Error(`El retiro mínimo es de $${MIN_WITHDRAWAL_AMOUNT} USD en ganancias.`);
          }
          if (amount > availableProfit) {
            throw new Error(
              `Solo puedes retirar ganancias disponibles ($${availableProfit.toFixed(2)} USD).`
            );
          }
          const cleanWallet = walletAddress.trim().slice(0, 140);
          if (cleanWallet.length < 10) {
            throw new Error('Ingresa una dirección USDT BEP-20 válida.');
          }

          const cleanId = `wd_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
          const newWd: BrokerWithdrawalRequest = {
            id: cleanId,
            userId: auth.currentUser.uid,
            userName: (currentUser.name || auth.currentUser.displayName || 'Trader').slice(0, 120),
            userEmail: (
              currentUser.email ||
              auth.currentUser.email ||
              'trader@zetatrade.com'
            ).slice(0, 160),
            amount: Math.round(amount * 100) / 100,
            walletAddress: cleanWallet,
            network: 'BEP-20',
            status: 'pending',
            createdAt: new Date().toLocaleString('es-ES', {
              day: '2-digit',
              month: 'short',
              hour: '2-digit',
              minute: '2-digit',
            }),
          };

          try {
            await setDoc(doc(db, 'zetatrade_withdrawals', cleanId), newWd);
          } catch (err) {
            showToast('Error al guardar la solicitud de retiro en Firebase.');
            try {
              handleFirestoreError(err, OperationType.CREATE, `zetatrade_withdrawals/${cleanId}`);
            } catch (wrappedErr) {
              throw wrappedErr;
            }
          }

          const nextBal = Math.round(Math.max(0, realBalance - newWd.amount) * 100) / 100;
          const nextWithdrawn =
            Math.round(((currentUser.withdrawnProfit || 0) + newWd.amount) * 100) / 100;
          const updatedUser: BrokerUser = {
            ...currentUser,
            realBalance: nextBal,
            withdrawnProfit: nextWithdrawn,
          };

          setWithdrawals((prev) => [newWd, ...prev.filter((w) => w.id !== cleanId)]);
          setRealBalance(nextBal);
          setRegisteredUsers((prev) =>
            prev.map((u) => (u.id === currentUser.id ? updatedUser : u))
          );
          setCurrentUser(updatedUser);
          void syncTraderToFirestore(updatedUser);

          setAccountingEntries((prev) => [
            {
              id: `acc_wd_${Date.now()}`,
              label: 'Solicitud de retiro (Ganancias)',
              detail: `BEP-20: ${cleanWallet.slice(0, 12)}…`,
              amount: newWd.amount,
              isPositive: false,
              timestamp: new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' }),
            },
            ...prev,
          ]);
          showToast(
            `¡Solicitud de retiro por $${newWd.amount.toFixed(2)} USD enviada al administrador!`,
            4000
          );
        }}
      />

      {/* Auth Modal */}
      <BrokerAuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        initialTab="login"
        onLoginSuccess={(user) => {
          setCurrentUser(user);
          setRealBalance(user.realBalance || 0);
          setRegisteredUsers((prev) =>
            prev.some(
              (u) => u.id === user.id || u.email.toLowerCase() === user.email.toLowerCase()
            )
              ? prev
              : [user, ...prev]
          );
          if (user.role === 'admin' || isFirebaseAdmin(user.email)) {
            setIsAdminModalOpen(true);
          }
        }}
        existingUsers={registeredUsers}
        onRegisterUser={async (nu) => {
          await syncTraderToFirestore(nu, true);
          setRegisteredUsers((prev) =>
            prev.some((u) => u.id === nu.id) ? prev : [nu, ...prev]
          );
        }}
      />

      {/* Super Admin Panel Modal */}
      <BrokerAdminModal
        isOpen={isAdminModalOpen}
        onClose={() => setIsAdminModalOpen(false)}
        isAdminSession={Boolean(
          currentUser && (currentUser.role === 'admin' || isFirebaseAdmin(currentUser.email))
        )}
        users={registeredUsers}
        deposits={deposits}
        withdrawals={withdrawals}
        onRefreshCloudData={() => {
          void fetchAdminCloudData();
        }}
        onApproveWithdrawal={async (withdrawalId) => {
          if (!auth.currentUser || !isFirebaseAdmin(auth.currentUser.email)) {
            showToast('Conecta Google Admin arriba para aprobar retiros en Firebase.');
            return;
          }
          const target = withdrawals.find((w) => w.id === withdrawalId);
          if (!target || target.status !== 'pending') return;
          const reviewedAt = new Date().toLocaleString('es-ES', {
            day: '2-digit',
            month: 'short',
            hour: '2-digit',
            minute: '2-digit',
          });
          try {
            await updateDoc(doc(db, 'zetatrade_withdrawals', withdrawalId), {
              status: 'approved',
              reviewedAt,
            });
            setWithdrawals((prev) =>
              prev.map((w) =>
                w.id === withdrawalId ? { ...w, status: 'approved', reviewedAt } : w
              )
            );
            showToast(
              `Retiro de $${target.amount.toFixed(2)} USD marcado como PAGADO para ${target.userName}.`
            );
          } catch (error) {
            showToast('Error al marcar el retiro como pagado en Firebase.');
            try {
              handleFirestoreError(
                error,
                OperationType.UPDATE,
                `zetatrade_withdrawals/${withdrawalId}`
              );
            } catch {}
          }
        }}
        onRejectWithdrawal={async (withdrawalId) => {
          if (!auth.currentUser || !isFirebaseAdmin(auth.currentUser.email)) {
            showToast('Conecta Google Admin arriba para rechazar retiros en Firebase.');
            return;
          }
          const target = withdrawals.find((w) => w.id === withdrawalId);
          if (!target || target.status !== 'pending') return;
          const reviewedAt = new Date().toLocaleString('es-ES', {
            day: '2-digit',
            month: 'short',
            hour: '2-digit',
            minute: '2-digit',
          });
          try {
            await updateDoc(doc(db, 'zetatrade_withdrawals', withdrawalId), {
              status: 'rejected',
              reviewedAt,
            });
            setWithdrawals((prev) =>
              prev.map((w) =>
                w.id === withdrawalId ? { ...w, status: 'rejected', reviewedAt } : w
              )
            );

            const matchedUser = registeredUsers.find(
              (u) =>
                u.id === target.userId ||
                u.email.toLowerCase() === target.userEmail.toLowerCase()
            );
            const targetUserId = matchedUser?.id || target.userId;
            const nextBal =
              Math.round(((matchedUser?.realBalance || 0) + target.amount) * 100) / 100;
            const nextWithdrawn =
              Math.round(Math.max(0, (matchedUser?.withdrawnProfit || 0) - target.amount) * 100) /
              100;

            await updateDoc(doc(db, 'zetatrade_users', targetUserId), {
              realBalance: nextBal,
              withdrawnProfit: nextWithdrawn,
            });

            setRegisteredUsers((prev) =>
              prev.map((u) =>
                u.id === targetUserId
                  ? { ...u, realBalance: nextBal, withdrawnProfit: nextWithdrawn }
                  : u
              )
            );

            if (
              currentUser &&
              (currentUser.id === targetUserId ||
                currentUser.email.toLowerCase() === target.userEmail.toLowerCase())
            ) {
              setRealBalance(nextBal);
              setCurrentUser({
                ...currentUser,
                realBalance: nextBal,
                withdrawnProfit: nextWithdrawn,
              });
            }

            showToast(
              `Retiro rechazado. $${target.amount.toFixed(2)} USD reembolsados a ${target.userName}.`
            );
          } catch (error) {
            showToast('Error al rechazar/reembolsar el retiro en Firebase.');
            try {
              handleFirestoreError(
                error,
                OperationType.UPDATE,
                `zetatrade_withdrawals/${withdrawalId}`
              );
            } catch {}
          }
        }}
        onApproveDeposit={async (depositId) => {
          if (!auth.currentUser || !isFirebaseAdmin(auth.currentUser.email)) {
            showToast('Conecta Google Admin arriba para aprobar comprobantes en Firebase.');
            return;
          }
          const target = deposits.find((d) => d.id === depositId);
          if (!target || target.status !== 'pending') return;

          try {
            await updateDoc(doc(db, 'zetatrade_deposits', depositId), { status: 'approved' });
            setDeposits((prev) =>
              prev.map((d) => (d.id === depositId ? { ...d, status: 'approved' } : d))
            );

            const matchedUser = registeredUsers.find(
              (u) =>
                u.id === target.userId ||
                u.email.toLowerCase() === target.userEmail.toLowerCase()
            );
            const targetUserId = matchedUser?.id || target.userId;
            const nextBal = Math.round(((matchedUser?.realBalance || 0) + target.amount) * 100) / 100;

            await updateDoc(doc(db, 'zetatrade_users', targetUserId), {
              realBalance: nextBal,
            });

            setRegisteredUsers((prev) =>
              prev.map((u) => (u.id === targetUserId ? { ...u, realBalance: nextBal } : u))
            );

            if (
              currentUser &&
              (currentUser.id === targetUserId ||
                currentUser.email.toLowerCase() === target.userEmail.toLowerCase())
            ) {
              setRealBalance(nextBal);
              setCurrentUser({ ...currentUser, realBalance: nextBal });
            }

            setAccountingEntries((prev) => [
              {
                id: `acc_dep_${Date.now()}`,
                label: `Depósito Plan $${target.amount}`,
                detail: 'Aprobado en USDT BEP-20',
                amount: target.amount,
                isPositive: true,
                timestamp: new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' }),
              },
              ...prev,
            ]);

            showToast(
              `Depósito de $${target.amount.toFixed(2)} USD aprobado en Firebase para ${target.userName}.`
            );
          } catch (error) {
            showToast('Error al aprobar el depósito en Firebase.');
            try {
              handleFirestoreError(error, OperationType.UPDATE, `zetatrade_deposits/${depositId}`);
            } catch {}
          }
        }}
        onRejectDeposit={async (depositId) => {
          if (!auth.currentUser || !isFirebaseAdmin(auth.currentUser.email)) {
            showToast('Conecta Google Admin arriba para rechazar comprobantes en Firebase.');
            return;
          }
          try {
            await updateDoc(doc(db, 'zetatrade_deposits', depositId), { status: 'rejected' });
            setDeposits((prev) =>
              prev.map((d) => (d.id === depositId ? { ...d, status: 'rejected' } : d))
            );
            showToast('Comprobante rechazado en Firebase.');
          } catch (error) {
            showToast('Error al rechazar el comprobante en Firebase.');
            try {
              handleFirestoreError(error, OperationType.UPDATE, `zetatrade_deposits/${depositId}`);
            } catch {}
          }
        }}
        onUpdateUserBalance={async (uid, amt) => {
          if (!auth.currentUser || !isFirebaseAdmin(auth.currentUser.email)) {
            showToast('Conecta Google Admin arriba para modificar saldos en Firebase.');
            return;
          }
          try {
            await updateDoc(doc(db, 'zetatrade_users', uid), { realBalance: amt });
            setRegisteredUsers((prev) =>
              prev.map((u) => (u.id === uid ? { ...u, realBalance: amt } : u))
            );
            if (currentUser?.id === uid) setRealBalance(amt);
            showToast(`Saldo real actualizado a $${amt.toFixed(2)} USD.`);
          } catch (error) {
            showToast('Error al actualizar saldo en Firebase.');
            try {
              handleFirestoreError(error, OperationType.UPDATE, `zetatrade_users/${uid}`);
            } catch {}
          }
        }}
        onToggleUserStatus={async (uid) => {
          if (!auth.currentUser || !isFirebaseAdmin(auth.currentUser.email)) {
            showToast('Conecta Google Admin arriba para cambiar estado en Firebase.');
            return;
          }
          const target = registeredUsers.find((u) => u.id === uid);
          if (!target) return;
          const nextStatus = target.status === 'active' ? 'suspended' : 'active';
          try {
            await updateDoc(doc(db, 'zetatrade_users', uid), { status: nextStatus });
            setRegisteredUsers((prev) =>
              prev.map((u) => (u.id === uid ? { ...u, status: nextStatus } : u))
            );
          } catch (error) {
            showToast('Error al actualizar estado en Firebase.');
            try {
              handleFirestoreError(error, OperationType.UPDATE, `zetatrade_users/${uid}`);
            } catch {}
          }
        }}
        onDeleteUser={async (uid) => {
          if (!auth.currentUser || !isFirebaseAdmin(auth.currentUser.email)) {
            showToast('Conecta Google Admin arriba para eliminar usuarios en Firebase.');
            return;
          }
          try {
            await deleteDoc(doc(db, 'zetatrade_users', uid));
            setRegisteredUsers((prev) => prev.filter((u) => u.id !== uid));
            showToast('Usuario eliminado de Firebase.');
          } catch (error) {
            showToast('Error al eliminar usuario en Firebase.');
            try {
              handleFirestoreError(error, OperationType.DELETE, `zetatrade_users/${uid}`);
            } catch {}
          }
        }}
        onAddUser={async (nu) => {
          if (!auth.currentUser || !isFirebaseAdmin(auth.currentUser.email)) {
            showToast('Conecta Google Admin arriba para registrar usuarios en Firebase.');
            return;
          }
          await syncTraderToFirestore(nu, true);
          setRegisteredUsers((prev) => [nu, ...prev]);
          showToast(`Usuario ${nu.name} guardado en Firebase.`);
        }}
      />

      {/* APK & App Installation Modal */}
      <XmApkModal isOpen={isApkModalOpen} onClose={() => setIsApkModalOpen(false)} />
    </div>
  );
};
