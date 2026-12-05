import React, { useState, useEffect, useMemo } from 'react';
import { 
  ArrowLeft,
  ArrowUpDown, 
  Flame, 
  Truck, 
  Headphones, 
  Building2,
  MessageCircle,
  ChevronRight
} from 'lucide-react';
import { Product, CartItem, Order, Currency, Coupon, CustomerUser, StoreCategory, BannerConfig } from '../types/store';
import {
  CAT_BOOT_IDS,
  INITIAL_PRODUCTS,
  isProductAllowed,
  REMOVED_CATEGORY_IDS,
  SHOE_BRANDS,
  STORE_CATEGORIES,
} from '../data/initialProducts';
import { ZetaHeader } from './ZetaHeader';
import { ZetaBrandLogo } from './ZetaBrandLogo';
import { ZetaProductCard } from './ZetaProductCard';
import { ZetaProductModal } from './ZetaProductModal';
import { ZetaCartDrawer } from './ZetaCartDrawer';
import { ZetaCheckoutModal } from './ZetaCheckoutModal';
import { ZetaAdminDashboard, AdminTab } from './ZetaAdminDashboard';
import { ZetaWishlistModal } from './ZetaWishlistModal';
import { ZetaAuthModal } from './ZetaAuthModal';
import { formatPrice } from '../utils/storeUtils';
import { onAuthStateChanged } from 'firebase/auth';
import { collection, deleteDoc, doc, getDoc, onSnapshot, setDoc, updateDoc } from 'firebase/firestore';
import { auth, db, handleFirestoreError, isFirebaseAdmin, OperationType, signOutFirebaseAccount } from '../firebase';

const sanitizeId = (id: string) => id.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 128);

const inferProductBrand = (p: Product): string => {
  if (p.brand && p.brand.trim()) return p.brand.trim();
  const hay = `${p.name} ${p.subtitle}`.toLowerCase();
  if (hay.includes('on cloud importado')) return 'On Cloud Importados';
  if (hay.includes('on cloud') || hay.includes('cloudtec')) return 'On Cloud Triple A';
  if (hay.includes('v2k')) return 'V2K Damas';
  if (hay.includes('nike mind')) return 'Nike Mind';
  if (hay.includes('air max')) return 'Air Max 2.0';
  if (hay.includes('p6000') || hay.includes('p-6000')) return 'P6000';
  if (hay.includes('dunk')) return 'NIKE Dunk';
  if (hay.includes('travis') || hay.includes('retro 3')) return 'Retro 3 Travis Scott';
  if (hay.includes('new balance') || hay.includes('9060')) return 'New Balance 9060';
  if (hay.includes('superstar') || hay.includes('adidas')) return 'Adidas Superstar';
  if (hay.includes('jordan')) return 'Jordan Retro 4';
  if (hay.includes('givenchy') || hay.includes('givernchy')) return 'Givenchy';
  if (hay.includes('salomon') || hay.includes('salomón')) return 'Salomon';
  if (/\bacg\b/.test(hay) || hay.includes('all conditions gear')) return 'ACG';
  if (hay.includes('caterpillar') || /\bcat\b/.test(hay)) return 'CAT';
  if (hay.includes('timberland')) return 'Timberland';
  if (hay.includes('vans')) return 'Vans';
  if (hay.includes('nike') || hay.includes('air runner')) return 'Nike';
  if (hay.includes('converse')) return 'Converse';
  return 'Otras Marcas';
};

const isAllowedDefaultOrCustomCategory = (catId: string): boolean => !REMOVED_CATEGORY_IDS.has(catId);

const normalizeCatalogProduct = (p: Product): Product => {
  if (!CAT_BOOT_IDS.has(p.id)) return p;
  return {
    ...p,
    price: 30.0,
    originalPrice: 42.0,
    discountPct: 29,
    wholesaleTiers: [{ minQty: 3, price: 25.0 }],
    features: (p.features || []).map((f) =>
      f.includes('Detal: $25') ? 'Detal: $30 · Mayor: $25' : f,
    ),
  };
};

const sanitizeProductForFirestore = (p: Product): Record<string, unknown> => {
  const cleanId = sanitizeId(p.id);
  const safeImages = (p.images || [])
    .slice(0, 6)
    .map((img) => (img.length > 420000 ? '/zetamall_logo.png' : img));

  const payload: Record<string, unknown> = {
    id: cleanId,
    name: (p.name || 'Producto').slice(0, 180),
    subtitle: (p.subtitle || '').slice(0, 240),
    category: (p.category || 'otros').slice(0, 80),
    price: Math.max(0, Number(p.price) || 0),
    originalPrice: Math.max(0, Number(p.originalPrice) || 0),
    discountPct: Math.min(100, Math.max(0, Number(p.discountPct) || 0)),
    rating: Math.min(5, Math.max(0, Number(p.rating) || 5)),
    reviewCount: Math.max(0, Number(p.reviewCount) || 0),
    images: safeImages,
    colors: (p.colors || ['Estándar']).slice(0, 20).map((c) => c.slice(0, 60)),
    stock: Math.max(0, Number(p.stock) || 0),
    soldCount: Math.max(0, Number(p.soldCount) || 0),
    isFlashDeal: Boolean(p.isFlashDeal),
    isBestSeller: Boolean(p.isBestSeller),
    isNew: Boolean(p.isNew),
    isFeaturedInBanner: Boolean(p.isFeaturedInBanner),
    description: (p.description || '').slice(0, 2000),
    features: (p.features || []).slice(0, 20).map((f) => f.slice(0, 240)),
  };
  if (p.brand && p.brand.trim()) {
    payload.brand = p.brand.trim().slice(0, 80);
  }
  if (p.sizes && p.sizes.length > 0) {
    payload.sizes = p.sizes.slice(0, 20).map((s) => s.slice(0, 40));
  }
  if (p.wholesaleTiers && p.wholesaleTiers.length > 0) {
    payload.wholesaleTiers = p.wholesaleTiers.slice(0, 10);
  }
  return payload;
};

const INITIAL_CUSTOMERS: CustomerUser[] = [
  {
    id: 'usr_carlos_1',
    name: 'Carlos Mendoza',
    email: 'carlos.mendoza@gmail.com',
    phone: '0414-2345678',
    address: 'Av. Bolívar, Res. El Bosque, Apto 4-B',
    city: 'Caracas',
    registeredAt: '10 nov 2026',
    role: 'customer'
  },
  {
    id: 'usr_maria_2',
    name: 'María Valentina Gómez',
    email: 'mariav.gomez@gmail.com',
    phone: '0424-8765432',
    address: 'Urb. Prebo, Calle 137',
    city: 'Valencia',
    registeredAt: '11 nov 2026',
    role: 'customer'
  },
  {
    id: 'usr_alejandro_3',
    name: 'Alejandro Silva',
    email: 'alejandro.silva@hotmail.com',
    phone: '0412-5559876',
    address: 'Av. Las Delicias',
    city: 'Maracay',
    registeredAt: '12 nov 2026',
    role: 'customer'
  }
];

export const ZetaStore: React.FC = () => {
  const [deletedProductIds, setDeletedProductIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('zetamall_deleted_products');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Products list from localStorage or defaults (excluding removed items)
  const [products, setProducts] = useState<Product[]>(() => {
    try {
      const savedDeleted = localStorage.getItem('zetamall_deleted_products');
      const deletedSet = new Set<string>(savedDeleted ? JSON.parse(savedDeleted) : []);
      const saved = localStorage.getItem('zetashop_products');
      if (saved) {
        const parsed: Product[] = (JSON.parse(saved) as Product[])
          .filter((p) => isProductAllowed(p))
          .map(normalizeCatalogProduct);
        const existingIds = new Set(parsed.map((p) => p.id));
        const missingInitial = INITIAL_PRODUCTS.filter(
          (p) => !existingIds.has(p.id) && !deletedSet.has(p.id),
        );
        return [...missingInitial, ...parsed];
      }
      return INITIAL_PRODUCTS.filter((p) => !deletedSet.has(p.id));
    } catch {
      return INITIAL_PRODUCTS;
    }
  });

  // Orders list
  const [orders, setOrders] = useState<Order[]>(() => {
    try {
      const saved = localStorage.getItem('zetashop_orders');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Cart & Wishlist state
  const [cartItems, setCartItems] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem('zetashop_cart');
      const parsed: CartItem[] = saved ? JSON.parse(saved) : [];
      return parsed
        .filter((it) => isProductAllowed(it.product))
        .map((it) => ({ ...it, product: normalizeCatalogProduct(it.product) }));
    } catch {
      return [];
    }
  });

  const [wishlist, setWishlist] = useState<Product[]>(() => {
    try {
      const saved = localStorage.getItem('zetashop_wishlist');
      const parsed: Product[] = saved ? JSON.parse(saved) : [];
      return parsed.filter(isProductAllowed).map(normalizeCatalogProduct);
    } catch {
      return [];
    }
  });

  // Preferences & Mode
  const [currency, setCurrency] = useState<Currency>(() => {
    try {
      return (localStorage.getItem('zetashop_currency') as Currency) || 'USD';
    } catch {
      return 'USD';
    }
  });
  const [isWholesaleMode, setIsWholesaleMode] = useState<boolean>(false);

  // Search & Filtering
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedShoeBrand, setSelectedShoeBrand] = useState<string>('all');
  const [showAllFlatModels, setShowAllFlatModels] = useState(false);
  const [sortBy, setSortBy] = useState<'destacados' | 'precio_bajo' | 'precio_alto' | 'ventas' | 'rating'>('destacados');
  const [filterOnlyFlash, setFilterOnlyFlash] = useState(false);

  // Modals & Drawers
  const [activeProductModal, setActiveProductModal] = useState<Product | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [adminInitialTab, setAdminInitialTab] = useState<AdminTab>('productos');
  const [isWishlistOpen, setIsWishlistOpen] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);

  // Dynamic Store Categories / Catalogs (Only Ropa, Zapatos, Tecnología + any custom created by Admin)
  const [categories, setCategories] = useState<StoreCategory[]>(() => {
    try {
      const saved = localStorage.getItem('zetamall_categories');
      if (saved) {
        const parsed: StoreCategory[] = (JSON.parse(saved) as StoreCategory[])
          .filter((c) => isAllowedDefaultOrCustomCategory(c.id))
          .map((c) => (c.id === 'calzado' ? { ...c, name: 'Zapatos' } : c));
        const existingIds = new Set(parsed.map((c) => c.id));
        const missing = STORE_CATEGORIES.filter((c) => !existingIds.has(c.id));
        return [...missing.filter((m) => m.id === 'all'), ...parsed.filter((c) => c.id !== 'all'), ...missing.filter((m) => m.id !== 'all')];
      }
      return STORE_CATEGORIES;
    } catch {
      return STORE_CATEGORIES;
    }
  });

  // Banner 70% Discount Config (controlled by Admin)
  const [bannerConfig, setBannerConfig] = useState<BannerConfig>(() => {
    const defaultCfg: BannerConfig = {
      badgeText: 'Ofertas Especiales de Temporada',
      discountText: '70% de Descuento',
      subtitleText: 'Mercancía verificada con rebajas directas, precios al mayor y despachos inmediatos por WhatsApp.',
      featuredCategoryId: 'all',
      visibleCatalogIds: STORE_CATEGORIES.filter(c => c.id !== 'all').map(c => c.id)
    };
    try {
      const saved = localStorage.getItem('zetamall_banner_config');
      return saved ? { ...defaultCfg, ...JSON.parse(saved) } : defaultCfg;
    } catch {
      return defaultCfg;
    }
  });

  // Customer Authentication & User Accounts
  const [currentUser, setCurrentUser] = useState<CustomerUser | null>(() => {
    try {
      const saved = localStorage.getItem('zetamall_current_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [registeredUsers, setRegisteredUsers] = useState<CustomerUser[]>(() => {
    try {
      const saved = localStorage.getItem('zetamall_users');
      return saved ? JSON.parse(saved) : INITIAL_CUSTOMERS;
    } catch {
      return INITIAL_CUSTOMERS;
    }
  });

  // Sync to localStorage
  useEffect(() => {
    try { localStorage.setItem('zetamall_deleted_products', JSON.stringify(deletedProductIds)); } catch {}
  }, [deletedProductIds]);

  useEffect(() => {
    try { localStorage.setItem('zetashop_products', JSON.stringify(products)); } catch {}
  }, [products]);

  useEffect(() => {
    try { localStorage.setItem('zetashop_cart', JSON.stringify(cartItems)); } catch {}
  }, [cartItems]);

  useEffect(() => {
    try { localStorage.setItem('zetashop_wishlist', JSON.stringify(wishlist)); } catch {}
  }, [wishlist]);

  useEffect(() => {
    try { localStorage.setItem('zetashop_orders', JSON.stringify(orders)); } catch {}
  }, [orders]);

  useEffect(() => {
    try { localStorage.setItem('zetamall_users', JSON.stringify(registeredUsers)); } catch {}
  }, [registeredUsers]);

  useEffect(() => {
    try { localStorage.setItem('zetamall_categories', JSON.stringify(categories)); } catch {}
  }, [categories]);

  useEffect(() => {
    try { localStorage.setItem('zetamall_banner_config', JSON.stringify(bannerConfig)); } catch {}
  }, [bannerConfig]);

  useEffect(() => {
    try { localStorage.setItem('zetashop_currency', currency); } catch {}
  }, [currency]);

  // Cart operations
  const handleAddToCart = (product: Product, quantity = 1, selectedColor?: string, selectedSize?: string) => {
    setCartItems(prev => {
      const color = selectedColor || product.colors[0] || 'Estándar';
      const size = selectedSize || (product.sizes ? product.sizes[0] : undefined);
      const existingIdx = prev.findIndex(item => 
        item.product.id === product.id && 
        item.selectedColor === color && 
        item.selectedSize === size
      );

      if (existingIdx >= 0) {
        const copy = [...prev];
        copy[existingIdx].quantity += quantity;
        return copy;
      }
      return [...prev, { product, quantity, selectedColor: color, selectedSize: size }];
    });
  };

  const handleUpdateQty = (productId: string, delta: number, color?: string, size?: string) => {
    setCartItems(prev => {
      return prev.map(item => {
        if (item.product.id === productId && item.selectedColor === color && item.selectedSize === size) {
          const newQty = item.quantity + delta;
          return newQty > 0 ? { ...item, quantity: newQty } : null;
        }
        return item;
      }).filter(Boolean) as CartItem[];
    });
  };

  const handleRemoveItem = (productId: string, color?: string, size?: string) => {
    setCartItems(prev => prev.filter(item => 
      !(item.product.id === productId && item.selectedColor === color && item.selectedSize === size)
    ));
  };

  const handleToggleWishlist = (product: Product) => {
    setWishlist(prev => {
      const exists = prev.some(p => p.id === product.id);
      if (exists) return prev.filter(p => p.id !== product.id);
      return [...prev, product];
    });
  };

  const handleBuyNow = (product: Product, quantity = 1, selectedColor?: string, selectedSize?: string) => {
    handleAddToCart(product, quantity, selectedColor, selectedSize);
    setIsCheckoutOpen(true);
  };

  const handleOrderCompleted = (newOrder: Order) => {
    setOrders(prev => [newOrder, ...prev]);
    setCartItems([]);
    setAppliedCoupon(null);
    if (auth.currentUser) {
      const cleanId = sanitizeId(newOrder.id);
      const compactItems = newOrder.items.slice(0, 50).map((it) => ({
        ...it,
        product: {
          ...it.product,
          images: (it.product.images || []).slice(0, 1).map((img) =>
            img.startsWith('data:') && img.length > 2000 ? '/zetamall_logo.png' : img.slice(0, 500)
          ),
        },
      }));
      setDoc(doc(db, 'zetamall_orders', cleanId), {
        id: cleanId,
        userId: auth.currentUser.uid,
        customerName: newOrder.customerName.slice(0, 120),
        customerPhone: newOrder.customerPhone.slice(0, 40),
        customerEmail: (newOrder.customerEmail || '').slice(0, 160),
        shippingAddress: (newOrder.shippingAddress || '').slice(0, 300),
        city: (newOrder.city || 'Venezuela').slice(0, 120),
        items: compactItems,
        subtotal: Math.max(0, Number(newOrder.subtotal) || 0),
        discount: Math.max(0, Number(newOrder.discount) || 0),
        shippingCost: Math.max(0, Number(newOrder.shippingCost) || 0),
        total: Math.max(0, Number(newOrder.total) || 0),
        paymentMethod: (newOrder.paymentMethod || 'whatsapp').slice(0, 40),
        status: newOrder.status || 'pendiente',
        createdAt: (newOrder.createdAt || new Date().toLocaleString('es-ES')).slice(0, 64),
      }).catch((err) => {
        try {
          handleFirestoreError(err, OperationType.CREATE, `zetamall_orders/${cleanId}`);
        } catch {}
      });

      // Keep signed-in customer's phone & address updated in Firestore
      const uid = auth.currentUser.uid;
      const custRef = doc(db, 'zetamall_customers', uid);
      getDoc(custRef)
        .then((snap) => {
          if (snap.exists()) {
            return updateDoc(custRef, {
              phone: newOrder.customerPhone.slice(0, 40),
              address: (newOrder.shippingAddress || '').slice(0, 300),
              city: (newOrder.city || 'Venezuela').slice(0, 120),
            });
          }
          const createdDate = new Date().toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' });
          return setDoc(custRef, {
            id: uid,
            uid,
            name: (auth.currentUser?.displayName || newOrder.customerName || 'Cliente').slice(0, 120),
            email: (auth.currentUser?.email || newOrder.customerEmail || 'cliente@zetamall.com').slice(0, 160),
            phone: newOrder.customerPhone.slice(0, 40),
            address: (newOrder.shippingAddress || '').slice(0, 300),
            city: (newOrder.city || 'Venezuela').slice(0, 120),
            role: isFirebaseAdmin(auth.currentUser?.email) ? 'admin' : 'customer',
            createdAt: createdDate,
            registeredAt: createdDate,
          });
        })
        .catch(() => {});
    }
  };

  // Real-time public catalog sync from Firestore (zetamall_products)
  useEffect(() => {
    const unsubProducts = onSnapshot(
      collection(db, 'zetamall_products'),
      (snap) => {
        if (!snap.empty) {
          const cloudProducts = snap.docs
            .map((d) => d.data() as Product)
            .filter(isProductAllowed)
            .map(normalizeCatalogProduct);
          const cloudIds = new Set(cloudProducts.map((p) => p.id));
          setProducts((prev) => {
            const deletedSet = new Set(deletedProductIds);
            const fallbackProducts = prev
              .filter((p) => isProductAllowed(p) && !cloudIds.has(p.id) && !deletedSet.has(p.id))
              .map(normalizeCatalogProduct);
            return [...cloudProducts, ...fallbackProducts];
          });
        }
      },
      (error) => {
        try {
          handleFirestoreError(error, OperationType.LIST, 'zetamall_products');
        } catch {}
      }
    );

    let unsubOrders: (() => void) | null = null;
    let unsubCustomers: (() => void) | null = null;

    const unsubAuth = onAuthStateChanged(auth, (fbUser) => {
      if (unsubOrders) { unsubOrders(); unsubOrders = null; }
      if (unsubCustomers) { unsubCustomers(); unsubCustomers = null; }
      if (!fbUser) return;

      const admin = isFirebaseAdmin(fbUser.email);
      if (admin) {
        unsubOrders = onSnapshot(
          collection(db, 'zetamall_orders'),
          (snap) => {
            if (!snap.empty) {
              const cloudOrders = snap.docs.map((d) => d.data() as Order);
              const cloudIds = new Set(cloudOrders.map((o) => o.id));
              setOrders((prev) => [...cloudOrders, ...prev.filter((o) => !cloudIds.has(o.id))]);
            }
          },
          (error) => {
            try { handleFirestoreError(error, OperationType.LIST, 'zetamall_orders'); } catch {}
          }
        );
        unsubCustomers = onSnapshot(
          collection(db, 'zetamall_customers'),
          (snap) => {
            if (!snap.empty) {
              const cloudCustomers: CustomerUser[] = snap.docs.map((d) => {
                const raw = d.data() as Partial<CustomerUser> & { createdAt?: string };
                return {
                  id: raw.id || d.id,
                  name: raw.name || 'Cliente',
                  email: raw.email || '',
                  phone: raw.phone || '',
                  address: raw.address || '',
                  city: raw.city || '',
                  registeredAt: raw.registeredAt || raw.createdAt || '',
                  role: raw.role === 'admin' ? 'admin' : 'customer',
                };
              });
              const cloudIds = new Set(cloudCustomers.map((c) => c.id));
              const cloudEmails = new Set(cloudCustomers.map((c) => c.email.toLowerCase()));
              setRegisteredUsers((prev) => [
                ...cloudCustomers,
                ...prev.filter((u) => !cloudIds.has(u.id) && !cloudEmails.has(u.email.toLowerCase())),
              ]);
            }
          },
          (error) => {
            try { handleFirestoreError(error, OperationType.LIST, 'zetamall_customers'); } catch {}
          }
        );
      }
    });

    return () => {
      unsubProducts();
      unsubAuth();
      if (unsubOrders) unsubOrders();
      if (unsubCustomers) unsubCustomers();
    };
  }, [deletedProductIds]);

  // Shoe products & dynamic brand windows for Zapatos section
  const allShoeProducts = useMemo(
    () => products.filter((p) => p.category === 'calzado'),
    [products],
  );

  const shoeBrandCards = useMemo(() => {
    const grouped = new Map<string, Product[]>();
    for (const shoe of allShoeProducts) {
      const b = inferProductBrand(shoe);
      const list = grouped.get(b) || [];
      list.push(shoe);
      grouped.set(b, list);
    }

    const orderedNames: string[] = [];
    for (const meta of SHOE_BRANDS) {
      if (grouped.has(meta.id)) orderedNames.push(meta.id);
    }
    for (const name of grouped.keys()) {
      if (!orderedNames.includes(name)) orderedNames.push(name);
    }

    return orderedNames.map((brandName) => {
      const list = grouped.get(brandName) || [];
      const meta = SHOE_BRANDS.find((m) => m.id === brandName);
      const minPrice = list.reduce((min, p) => Math.min(min, p.price), Infinity);
      return {
        id: brandName,
        name: meta?.name || brandName,
        tagline: meta?.tagline || `${list.length} estilos disponibles`,
        accentBg: meta?.accentBg || 'bg-slate-900 text-white',
        coverImage: list[0]?.images[0] || meta?.coverImage || '/zetamall_logo.png',
        count: list.length,
        minPrice: Number.isFinite(minPrice) ? minPrice : 0,
      };
    });
  }, [allShoeProducts]);

  // Filtered & Sorted Products
  const filteredProducts = useMemo(() => {
    let result = [...products];

    // Category
    if (selectedCategory !== 'all') {
      result = result.filter(p => p.category === selectedCategory);
    }

    // Shoe brand filter when browsing Todo or Zapatos
    if ((selectedCategory === 'calzado' || selectedCategory === 'all') && selectedShoeBrand !== 'all') {
      result = result.filter(p => inferProductBrand(p) === selectedShoeBrand);
    }

    // Search
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(p => 
        p.name.toLowerCase().includes(q) || 
        p.subtitle.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        (p.brand || '').toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q)
      );
    }

    // Flash deals only
    if (filterOnlyFlash) {
      result = result.filter(p => p.isFlashDeal);
    }

    // Sorting (keep clean brand order in 'destacados' mode)
    const brandOrderMap = new Map<string, number>(SHOE_BRANDS.map((b, i) => [b.id, i]));
    if (sortBy === 'precio_bajo') {
      result.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'precio_alto') {
      result.sort((a, b) => b.price - a.price);
    } else if (sortBy === 'ventas') {
      result.sort((a, b) => b.soldCount - a.soldCount);
    } else if (sortBy === 'rating') {
      result.sort((a, b) => b.rating - a.rating);
    } else {
      result.sort((a, b) => {
        const orderA = brandOrderMap.get(inferProductBrand(a)) ?? 999;
        const orderB = brandOrderMap.get(inferProductBrand(b)) ?? 999;
        return orderA - orderB;
      });
    }

    return result;
  }, [products, selectedCategory, selectedShoeBrand, searchQuery, filterOnlyFlash, sortBy]);

  const groupedByBrandSections = useMemo(() => {
    const groups = new Map<string, Product[]>();
    for (const prod of filteredProducts) {
      const label = prod.category === 'calzado'
        ? inferProductBrand(prod)
        : prod.category === 'moda'
          ? 'Ropa'
          : prod.category === 'tecnologia'
            ? 'Tecnología'
            : prod.category;
      const list = groups.get(label) || [];
      list.push(prod);
      groups.set(label, list);
    }

    const orderedKeys: string[] = [];
    for (const b of SHOE_BRANDS) {
      if (groups.has(b.id)) orderedKeys.push(b.id);
    }
    for (const key of groups.keys()) {
      if (!orderedKeys.includes(key)) orderedKeys.push(key);
    }

    return orderedKeys.map((key) => {
      const items = groups.get(key) || [];
      const brandMeta = SHOE_BRANDS.find((b) => b.id === key);
      const minPrice = items.reduce((min, item) => Math.min(min, item.price), Infinity);
      return {
        key,
        title: brandMeta?.name || key,
        tagline: brandMeta?.tagline || `${items.length} productos disponibles`,
        accentBg: brandMeta?.accentBg || 'bg-slate-900 text-white',
        minPrice: Number.isFinite(minPrice) ? minPrice : 0,
        items,
      };
    });
  }, [filteredProducts]);

  const handleSelectCategory = (catId: string) => {
    setSelectedCategory(catId);
    setSelectedShoeBrand('all');
    setShowAllFlatModels(false);
  };

  const isBrandDirectoryView =
    (selectedCategory === 'calzado' || selectedCategory === 'all') &&
    selectedShoeBrand === 'all' &&
    !searchQuery.trim() &&
    !filterOnlyFlash &&
    sortBy === 'destacados' &&
    !showAllFlatModels;

  const cartTotalAmount = cartItems.reduce((acc, item) => acc + (item.product.price * item.quantity), 0);
  const cartTotalCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900 font-sans selection:bg-emerald-600 selection:text-white">
      
      {/* Top Navbar Header */}
      <ZetaHeader 
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        selectedCategory={selectedCategory}
        onSelectCategory={handleSelectCategory}
        categories={categories}
        currency={currency}
        onSelectCurrency={setCurrency}
        isWholesaleMode={isWholesaleMode}
        onToggleWholesale={() => setIsWholesaleMode(!isWholesaleMode)}
        cartCount={cartTotalCount}
        cartTotal={cartTotalAmount}
        onOpenCart={() => setIsCartOpen(true)}
        wishlistCount={wishlist.length}
        onOpenWishlist={() => setIsWishlistOpen(true)}
        onOpenAdmin={() => {
          setAdminInitialTab('productos');
          setIsAdminOpen(true);
        }}
        currentUser={currentUser}
        onOpenAuth={() => setIsAuthOpen(true)}
      />

      {/* Main Content Area - Products Start Directly Here */}
      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 py-5 sm:py-7 w-full space-y-5">
        
        {/* Quick Search Chips & Search bar helper */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
          <span className="text-[11px] font-bold text-slate-500 shrink-0 mr-1">Rápido:</span>
          {[
            { label: '👟 Marcas', category: 'calzado', brand: 'all' },
            { label: '🥾 CAT', category: 'calzado', brand: 'CAT' },
            { label: '🪵 Timberland', category: 'calzado', brand: 'Timberland' },
            { label: '✨ Givenchy', category: 'calzado', brand: 'Givenchy' },
            { label: '🏔️ Salomon', category: 'calzado', brand: 'Salomon' },
            { label: '⛺ ACG', category: 'calzado', brand: 'ACG' },
            { label: '☁️ On Cloud Triple A', category: 'calzado', brand: 'On Cloud Triple A' },
            { label: '🏁 Vans', category: 'calzado', brand: 'Vans' },
            { label: '💗 V2K Damas', category: 'calzado', brand: 'V2K Damas' },
            { label: '⚡ Nike Mind', category: 'calzado', brand: 'Nike Mind' },
            { label: '🇨🇭 On Cloud Importados', category: 'calzado', brand: 'On Cloud Importados' },
            { label: '🏀 Jordan Retro 4', category: 'calzado', brand: 'Jordan Retro 4' },
            { label: '💨 Air Max 2.0', category: 'calzado', brand: 'Air Max 2.0' },
            { label: '⭐ Adidas Superstar', category: 'calzado', brand: 'Adidas Superstar' },
            { label: '🏃 P6000', category: 'calzado', brand: 'P6000' },
            { label: '🛹 NIKE Dunk', category: 'calzado', brand: 'NIKE Dunk' },
            { label: '🌵 Retro 3 Travis Scott', category: 'calzado', brand: 'Retro 3 Travis Scott' },
            { label: '👟 New Balance 9060', category: 'calzado', brand: 'New Balance 9060' },
            { label: '👕 Ropa', category: 'moda' },
            { label: '💻 Tecnología', category: 'tecnologia' },
            { label: '🔥 Ofertas', query: '', filterFlash: true }
          ].map((tag) => (
            <button
              key={tag.label}
              onClick={() => {
                if (tag.filterFlash) {
                  setFilterOnlyFlash(true);
                  setSelectedCategory('all');
                  setSelectedShoeBrand('all');
                  setShowAllFlatModels(false);
                  setSearchQuery('');
                } else if (tag.category) {
                  setSelectedCategory(tag.category);
                  setSelectedShoeBrand(tag.brand || 'all');
                  setShowAllFlatModels(false);
                  setSearchQuery('');
                  setFilterOnlyFlash(false);
                } else {
                  setSearchQuery(tag.query || '');
                  setSelectedCategory('all');
                  setSelectedShoeBrand('all');
                  setShowAllFlatModels(false);
                  setFilterOnlyFlash(false);
                }
              }}
              className="px-3 py-1.5 rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 hover:text-slate-900 text-xs font-medium whitespace-nowrap cursor-pointer transition-colors"
            >
              {tag.label}
            </button>
          ))}
          {(searchQuery || filterOnlyFlash || selectedShoeBrand !== 'all' || showAllFlatModels) && (
            <button
              onClick={() => {
                setSearchQuery('');
                setFilterOnlyFlash(false);
                setSelectedShoeBrand('all');
                setShowAllFlatModels(false);
              }}
              className="px-2.5 py-1.5 rounded-lg bg-rose-50 text-rose-700 border border-rose-200 text-xs font-bold whitespace-nowrap cursor-pointer hover:bg-rose-100"
            >
              ✕ Limpiar filtros
            </button>
          )}
        </div>

        {/* Filter and Sorting Toolbar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200">
          <div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 flex items-baseline gap-2.5 flex-wrap">
              <span>
                {selectedShoeBrand !== 'all'
                  ? selectedShoeBrand
                  : categories.find(c => c.id === selectedCategory)?.name || 'Catálogo'}
              </span>
              {isBrandDirectoryView ? (
                <span className="text-xs font-mono font-semibold text-slate-500 tabular-nums">
                  · {shoeBrandCards.length} marcas · {allShoeProducts.length} modelos
                </span>
              ) : (
                <span className="text-xs font-mono font-semibold text-slate-500 tabular-nums">
                  · {filteredProducts.length} productos
                </span>
              )}
            </h2>
            {isWholesaleMode && (
              <p className="text-xs text-amber-700 font-semibold mt-0.5 flex items-center gap-1">
                <Building2 className="w-3.5 h-3.5" />
                Precios al mayor activos por volumen
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Admin Quick Shortcut if logged in as admin */}
            {currentUser?.role === 'admin' && (
              <button
                onClick={() => {
                  setAdminInitialTab('productos');
                  setIsAdminOpen(true);
                }}
                className="px-3.5 py-1.5 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white transition-all flex items-center gap-1 cursor-pointer shadow-sm"
              >
                <span>+ Subir Producto / Catálogo</span>
              </button>
            )}

            {/* Flash Deal Filter Toggle */}
            <button
              onClick={() => setFilterOnlyFlash(!filterOnlyFlash)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all flex items-center gap-1.5 cursor-pointer ${
                filterOnlyFlash 
                  ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm' 
                  : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              <Flame className={`w-3.5 h-3.5 ${filterOnlyFlash ? 'text-amber-300' : 'text-amber-500'}`} />
              <span>Solo Ofertas</span>
            </button>

            {/* Sort Dropdown */}
            <div className="flex items-center gap-1.5 bg-white border border-slate-200 rounded-xl px-3 py-1.5 text-xs text-slate-600 shadow-xs">
              <ArrowUpDown className="w-3.5 h-3.5 text-slate-400" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                className="bg-transparent text-slate-900 outline-none cursor-pointer font-semibold"
              >
                <option value="destacados" className="bg-white text-slate-900">Destacados</option>
                <option value="ventas" className="bg-white text-slate-900">Más Vendidos</option>
                <option value="rating" className="bg-white text-slate-900">Mejor Calificados</option>
                <option value="precio_bajo" className="bg-white text-slate-900">Menor Precio</option>
                <option value="precio_alto" className="bg-white text-slate-900">Mayor Precio</option>
              </select>
            </div>
          </div>
        </div>

        {/* Brand Logo Category Directory (Frees space by grouping all models inside brand categories) */}
        {isBrandDirectoryView && shoeBrandCards.length > 0 ? (
          <section className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3 className="text-base sm:text-lg font-extrabold text-slate-900">
                  Categorías por Marca
                </h3>
                <p className="text-xs text-slate-500">
                  Toca cualquier marca para abrir y ver todos sus modelos disponibles
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowAllFlatModels(true)}
                className="self-start sm:self-auto px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-700 text-xs font-bold cursor-pointer transition-colors"
              >
                Ver todos juntos ({allShoeProducts.length})
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-4">
              {shoeBrandCards.map((brand) => (
                <button
                  key={brand.id}
                  type="button"
                  onClick={() => {
                    setSelectedShoeBrand(brand.id);
                    setShowAllFlatModels(false);
                  }}
                  className="group rounded-2xl border border-slate-200 hover:border-emerald-500 bg-white hover:bg-emerald-50/25 p-4 text-left transition-all cursor-pointer shadow-xs hover:shadow-md flex flex-col justify-between gap-4"
                >
                  <div className="flex items-center justify-between gap-3">
                    <ZetaBrandLogo brand={brand.id} size="lg" />
                    <div className="w-16 h-16 rounded-xl overflow-hidden bg-slate-100 border border-slate-200 shrink-0">
                      <img
                        src={brand.coverImage}
                        alt={brand.name}
                        referrerPolicy="no-referrer"
                        onError={(e) => {
                          const img = e.currentTarget;
                          if (!img.src.endsWith('/zetamall_logo.png')) {
                            img.src = '/zetamall_logo.png';
                          }
                        }}
                        className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>
                  </div>

                  <div className="flex items-end justify-between gap-3 pt-2 border-t border-slate-100">
                    <div className="min-w-0">
                      <div className="font-extrabold text-sm sm:text-base text-slate-900 truncate">
                        {brand.name}
                      </div>
                      <div className="text-xs text-slate-500 truncate mt-0.5">{brand.tagline}</div>
                      <div className="mt-1.5 flex items-baseline gap-2 flex-wrap">
                        <span className="font-mono tabular-nums font-black text-sm text-emerald-700">
                          {formatPrice(brand.minPrice, currency)}
                        </span>
                        <span className="text-[11px] font-mono tabular-nums text-slate-500">
                          {currency === 'BS'
                            ? formatPrice(brand.minPrice, 'USD')
                            : formatPrice(brand.minPrice, 'BS')}
                        </span>
                      </div>
                    </div>

                    <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-900 group-hover:bg-emerald-600 text-white text-xs font-bold transition-colors shrink-0">
                      <span className="tabular-nums">{brand.count} modelos</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </section>
        ) : filteredProducts.length === 0 ? (
          <div className="py-16 text-center space-y-3">
            <div className="text-4xl">👟</div>
            <h3 className="font-bold text-lg text-slate-900">
              {searchQuery.trim() || filterOnlyFlash
                ? 'No encontramos productos con ese filtro'
                : `Aún no hay productos publicados en ${categories.find(c => c.id === selectedCategory)?.name || 'esta categoría'}`}
            </h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              {searchQuery.trim() || filterOnlyFlash
                ? 'Prueba con otra palabra clave o regresa a las categorías de marcas.'
                : 'Explora nuestras marcas de zapatos disponibles o sube productos desde el panel administrativo.'}
            </p>
            <button
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('all');
                setSelectedShoeBrand('all');
                setShowAllFlatModels(false);
                setFilterOnlyFlash(false);
              }}
              className="px-4 py-2 bg-slate-900 hover:bg-emerald-600 text-white font-bold text-xs rounded-xl cursor-pointer transition-colors"
            >
              Ver Categorías por Marca
            </button>
          </div>
        ) : selectedShoeBrand !== 'all' ? (
          <section className="space-y-4">
            {/* Active Brand Header with Back Button */}
            <div className="rounded-2xl bg-slate-50 border border-slate-200 p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3 flex-wrap">
                <button
                  type="button"
                  onClick={() => setSelectedShoeBrand('all')}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white hover:bg-slate-100 border border-slate-200 text-slate-800 text-xs font-bold cursor-pointer transition-colors shadow-xs"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Todas las Marcas</span>
                </button>
                <ZetaBrandLogo brand={selectedShoeBrand} size="md" />
                <div>
                  <div className="text-sm font-extrabold text-slate-900">
                    {selectedShoeBrand}
                  </div>
                  <div className="text-xs text-slate-500">
                    {filteredProducts.length}{' '}
                    {filteredProducts.length === 1 ? 'modelo disponible' : 'modelos disponibles'}
                  </div>
                </div>
              </div>

              {/* Quick Switcher between Brand Logos */}
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
                {shoeBrandCards.map((b) => (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => setSelectedShoeBrand(b.id)}
                    className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold whitespace-nowrap border transition-colors cursor-pointer shrink-0 ${
                      selectedShoeBrand === b.id
                        ? 'bg-emerald-600 text-white border-emerald-600'
                        : 'bg-white text-slate-700 border-slate-200 hover:border-emerald-400'
                    }`}
                  >
                    {b.name} ({b.count})
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-5">
              {filteredProducts.map((prod) => (
                <ZetaProductCard
                  key={prod.id}
                  product={prod}
                  currency={currency}
                  isWholesaleMode={isWholesaleMode}
                  isWishlisted={wishlist.some((w) => w.id === prod.id)}
                  onToggleWishlist={handleToggleWishlist}
                  onAddToCart={(p) => handleAddToCart(p, 1)}
                  onViewProduct={(p) => setActiveProductModal(p)}
                />
              ))}
            </div>
          </section>
        ) : (selectedCategory === 'calzado' || selectedCategory === 'all') &&
          showAllFlatModels &&
          !searchQuery.trim() &&
          sortBy === 'destacados' ? (
          <div className="space-y-8">
            <div className="flex items-center justify-between bg-slate-50 border border-slate-200 rounded-2xl px-4 py-2.5">
              <span className="text-xs font-bold text-slate-700">
                Mostrando todos los modelos por marca
              </span>
              <button
                type="button"
                onClick={() => setShowAllFlatModels(false)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white hover:bg-slate-100 border border-slate-200 text-slate-800 text-xs font-bold cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Agrupar en Logos</span>
              </button>
            </div>

            {groupedByBrandSections.map((section) => (
              <section key={section.key} className="space-y-3.5 pt-1">
                <div className="flex items-center justify-between gap-3 border-b border-slate-200 pb-2.5">
                  <div className="flex items-center gap-3 min-w-0">
                    <ZetaBrandLogo brand={section.key} size="md" />
                    <div className="min-w-0">
                      <div className="text-xs sm:text-sm font-bold text-slate-900 truncate">
                        {section.tagline}
                      </div>
                      <div className="text-[11px] font-mono tabular-nums text-emerald-700 font-semibold">
                        {formatPrice(section.minPrice, currency)} ·{' '}
                        {currency === 'BS'
                          ? formatPrice(section.minPrice, 'USD')
                          : formatPrice(section.minPrice, 'BS')}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedShoeBrand(section.key)}
                    className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-emerald-50 border border-slate-200 hover:border-emerald-300 text-slate-700 hover:text-emerald-800 text-xs font-bold cursor-pointer transition-colors shrink-0"
                  >
                    Solo {section.title} ({section.items.length})
                  </button>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-5">
                  {section.items.map((prod) => (
                    <ZetaProductCard
                      key={prod.id}
                      product={prod}
                      currency={currency}
                      isWholesaleMode={isWholesaleMode}
                      isWishlisted={wishlist.some((w) => w.id === prod.id)}
                      onToggleWishlist={handleToggleWishlist}
                      onAddToCart={(p) => handleAddToCart(p, 1)}
                      onViewProduct={(p) => setActiveProductModal(p)}
                    />
                  ))}
                </div>
              </section>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-5">
            {filteredProducts.map((prod) => (
              <ZetaProductCard 
                key={prod.id}
                product={prod}
                currency={currency}
                isWholesaleMode={isWholesaleMode}
                isWishlisted={wishlist.some(w => w.id === prod.id)}
                onToggleWishlist={handleToggleWishlist}
                onAddToCart={(p) => handleAddToCart(p, 1)}
                onViewProduct={(p) => setActiveProductModal(p)}
              />
            ))}
          </div>
        )}

        {/* Feature Highlights Strip - Envíos Rápidos & Soporte WhatsApp */}
        <div className="pt-8 border-t border-slate-200">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-2xl mx-auto">
            <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 border border-slate-200 flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-xl bg-emerald-100 text-emerald-700 border border-emerald-200/80 flex items-center justify-center shrink-0">
                <Truck className="w-5 h-5" />
              </div>
              <div>
                <div className="font-bold text-sm text-slate-900">Envíos por ZOOM</div>
                <div className="text-xs text-slate-500 mt-0.5">Despacho seguro a agencias ZOOM</div>
              </div>
            </div>

            <a
              href="https://wa.me/584262139920?text=Hola%20ZetaMall,%20necesito%20atenci%C3%B3n%20personalizada"
              target="_blank"
              rel="noreferrer"
              className="p-4 sm:p-5 rounded-2xl bg-slate-50 hover:bg-emerald-50/70 border border-slate-200 hover:border-emerald-300 flex items-center gap-3.5 transition-colors cursor-pointer"
            >
              <div className="w-11 h-11 rounded-xl bg-emerald-100 text-emerald-700 border border-emerald-200/80 flex items-center justify-center shrink-0">
                <Headphones className="w-5 h-5" />
              </div>
              <div>
                <div className="font-bold text-sm text-slate-900">Soporte WhatsApp</div>
                <div className="text-xs text-slate-500 mt-0.5">Atención personalizada · 0426-2139920</div>
              </div>
            </a>
          </div>
        </div>

      </main>

      {/* Floating WhatsApp Action Button */}
      <a
        href="https://wa.me/584262139920?text=Hola%20ZetaMall,%20tengo%20una%20consulta%20sobre%20un%20producto"
        target="_blank"
        rel="noreferrer"
        title="Chatear con soporte en WhatsApp"
        className="fixed bottom-5 right-5 z-40 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-3 rounded-full shadow-lg shadow-emerald-600/25 flex items-center gap-2 font-bold text-xs cursor-pointer active:scale-95 transition-all group"
      >
        <MessageCircle className="w-5 h-5" />
        <span className="hidden sm:inline">WhatsApp: 0426-2139920</span>
      </a>

      {/* Footer */}
      <footer className="bg-slate-50 border-t border-slate-200 text-slate-600 py-8 px-4 text-center text-xs space-y-2.5">
        <div className="flex items-center justify-center gap-2 flex-wrap">
          <span className="font-black text-slate-900 text-sm">Zeta<span className="text-emerald-600">Mall</span></span>
          <span className="text-slate-400">·</span>
          <span>Tienda Oficial con Envíos por ZOOM y Soporte WhatsApp</span>
        </div>
        <p className="text-[11px] text-slate-500 max-w-md mx-auto">
          Atención directa vía WhatsApp al 0426-2139920 y envíos seguros por ZOOM a todo el país.
        </p>
        <div className="pt-1">
          <a
            href="https://web-shop-mocha.vercel.app/ZetaMall.apk"
            download="ZetaMall.apk"
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-white hover:bg-emerald-50 border border-slate-200 hover:border-emerald-300 text-slate-800 hover:text-emerald-700 font-bold text-xs transition-colors shadow-xs"
          >
            <span>📱 Descargar App Android (ZetaMall.apk)</span>
          </a>
        </div>
        <div className="text-[11px] text-slate-400">
          © 2026 ZetaMall. Todos los derechos reservados.
        </div>
      </footer>

      {/* Modals & Drawers */}
      <ZetaProductModal 
        product={activeProductModal}
        currency={currency}
        isWishlisted={activeProductModal ? wishlist.some(w => w.id === activeProductModal.id) : false}
        onToggleWishlist={handleToggleWishlist}
        onAddToCart={handleAddToCart}
        onBuyNow={handleBuyNow}
        onClose={() => setActiveProductModal(null)}
      />

      <ZetaCartDrawer 
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cartItems={cartItems}
        currency={currency}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onClearCart={() => setCartItems([])}
        appliedCoupon={appliedCoupon}
        onApplyCoupon={setAppliedCoupon}
        onProceedToCheckout={() => setIsCheckoutOpen(true)}
      />

      <ZetaCheckoutModal 
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        cartItems={cartItems}
        currency={currency}
        appliedCoupon={appliedCoupon}
        onOrderCompleted={handleOrderCompleted}
        currentUser={currentUser}
      />

      <ZetaAdminDashboard 
        isOpen={isAdminOpen}
        onClose={() => setIsAdminOpen(false)}
        products={products}
        orders={orders}
        registeredUsers={registeredUsers}
        categories={categories}
        bannerConfig={bannerConfig}
        currency={currency}
        initialTab={adminInitialTab}
        onAddProduct={(p) => {
          setProducts(prev => [p, ...prev]);
          if (auth.currentUser && isFirebaseAdmin(auth.currentUser.email)) {
            const payload = sanitizeProductForFirestore(p);
            const cleanId = String(payload.id);
            setDoc(doc(db, 'zetamall_products', cleanId), payload).catch((err) => {
              try { handleFirestoreError(err, OperationType.CREATE, `zetamall_products/${cleanId}`); } catch {}
            });
          }
        }}
        onDeleteProduct={(id) => {
          setDeletedProductIds(prev => (prev.includes(id) ? prev : [...prev, id]));
          setProducts(prev => prev.filter(p => p.id !== id));
          if (auth.currentUser && isFirebaseAdmin(auth.currentUser.email)) {
            const cleanId = sanitizeId(id);
            deleteDoc(doc(db, 'zetamall_products', cleanId)).catch(() => {});
          }
        }}
        onToggleProductInBanner={(productId) => {
          setProducts(prev => prev.map(p => {
            if (p.id !== productId) return p;
            const updated = { ...p, isFeaturedInBanner: !p.isFeaturedInBanner, isFlashDeal: !p.isFeaturedInBanner || p.isFlashDeal };
            if (auth.currentUser && isFirebaseAdmin(auth.currentUser.email)) {
              const payload = sanitizeProductForFirestore(updated);
              const cleanId = String(payload.id);
              setDoc(doc(db, 'zetamall_products', cleanId), payload, { merge: true }).catch(() => {});
            }
            return updated;
          }));
        }}
        onUpdateBannerConfig={setBannerConfig}
        onAddCategory={(cat) => setCategories(prev => [...prev, cat])}
        onDeleteCategory={(catId) => setCategories(prev => prev.filter(c => c.id !== catId))}
        onUpdateOrderStatus={(id, status) => {
          setOrders(prev => prev.map(o => {
            if (o.id !== id) return o;
            const updated = { ...o, status };
            if (auth.currentUser && isFirebaseAdmin(auth.currentUser.email)) {
              const cleanId = sanitizeId(id);
              updateDoc(doc(db, 'zetamall_orders', cleanId), { status }).catch(() => {});
            }
            return updated;
          }));
        }}
      />

      <ZetaWishlistModal 
        isOpen={isWishlistOpen}
        onClose={() => setIsWishlistOpen(false)}
        wishlist={wishlist}
        currency={currency}
        onRemoveFromWishlist={handleToggleWishlist}
        onAddToCart={(p) => handleAddToCart(p, 1)}
      />

      {/* Customer Registration & Admin Login Modal */}
      <ZetaAuthModal 
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        currentUser={currentUser}
        onLogin={(user) => {
          setCurrentUser(user);
          try {
            localStorage.setItem('zetamall_current_user', JSON.stringify(user));
          } catch {}
        }}
        onLogout={() => {
          setCurrentUser(null);
          void signOutFirebaseAccount().catch(() => {});
          try {
            localStorage.removeItem('zetamall_current_user');
          } catch {}
        }}
        onRegister={(newUser) => {
          setRegisteredUsers(prev => {
            const exists = prev.some(u => u.id === newUser.id || u.email.toLowerCase() === newUser.email.toLowerCase());
            return exists
              ? prev.map(u => (u.id === newUser.id || u.email.toLowerCase() === newUser.email.toLowerCase() ? { ...u, ...newUser } : u))
              : [newUser, ...prev];
          });
          setCurrentUser(newUser);
          if (auth.currentUser) {
            const cleanId = auth.currentUser.uid;
            const createdDate = (newUser.registeredAt || new Date().toLocaleDateString('es-ES')).slice(0, 64);
            const custRef = doc(db, 'zetamall_customers', cleanId);
            getDoc(custRef)
              .then((snap) => {
                if (snap.exists()) {
                  return updateDoc(custRef, {
                    name: newUser.name.slice(0, 120),
                    phone: (newUser.phone || '').slice(0, 40),
                    address: (newUser.address || '').slice(0, 300),
                    city: (newUser.city || '').slice(0, 120),
                    registeredAt: createdDate,
                  });
                }
                return setDoc(custRef, {
                  id: cleanId,
                  uid: cleanId,
                  name: newUser.name.slice(0, 120),
                  email: newUser.email.slice(0, 160),
                  phone: (newUser.phone || '').slice(0, 40),
                  address: (newUser.address || '').slice(0, 300),
                  city: (newUser.city || '').slice(0, 120),
                  role: newUser.role === 'admin' ? 'admin' : 'customer',
                  createdAt: createdDate,
                  registeredAt: createdDate,
                });
              })
              .catch(() => {});
          }
          try {
            localStorage.setItem('zetamall_current_user', JSON.stringify(newUser));
          } catch {}
        }}
        registeredUsers={registeredUsers}
        onOpenAdminDirectly={() => setIsAdminOpen(true)}
      />

    </div>
  );
};
