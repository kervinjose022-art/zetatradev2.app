import React from 'react';

interface ZetaBrandLogoProps {
  brand: string;
  size?: 'md' | 'lg';
}

export const ZetaBrandLogo: React.FC<ZetaBrandLogoProps> = ({ brand, size = 'md' }) => {
  const normalized = brand.trim().toLowerCase();
  const isLg = size === 'lg';

  if (normalized === 'cat') {
    return (
      <div
        className={`inline-flex items-center justify-center rounded-xl bg-neutral-950 border border-neutral-800 shadow-xs select-none ${
          isLg ? 'px-5 py-2.5' : 'px-4 py-2'
        }`}
      >
        <svg
          viewBox="0 0 120 44"
          className={isLg ? 'h-9 w-auto' : 'h-7 w-auto'}
          aria-label="CAT Logo"
        >
          <text
            x="60"
            y="32"
            textAnchor="middle"
            fill="#FFFFFF"
            fontFamily="system-ui, -apple-system, sans-serif"
            fontWeight="900"
            fontSize="34"
            letterSpacing="2"
          >
            CAT
          </text>
          <polygon points="48,38 72,38 60,21" fill="#FACC15" />
        </svg>
      </div>
    );
  }

  if (normalized === 'timberland') {
    return (
      <div
        className={`inline-flex items-center gap-2 rounded-xl bg-stone-900 border border-amber-500/30 shadow-xs select-none ${
          isLg ? 'px-4 py-2.5' : 'px-3.5 py-2'
        }`}
      >
        <svg
          viewBox="0 0 36 36"
          className={isLg ? 'w-7 h-7 shrink-0' : 'w-6 h-6 shrink-0'}
          aria-hidden="true"
        >
          <circle cx="18" cy="18" r="16" fill="none" stroke="#FBBF24" strokeWidth="2.4" />
          <path
            d="M18 7 C13 11, 10 15, 11 19 C9 20, 10 24, 15 24 L16.5 24 L16.5 29 L19.5 29 L19.5 24 L21 24 C26 24, 27 20, 25 19 C26 15, 23 11, 18 7 Z"
            fill="#FBBF24"
          />
        </svg>
        <span
          className={`font-black tracking-tight text-amber-400 ${
            isLg ? 'text-lg' : 'text-sm'
          }`}
        >
          Timberland
        </span>
      </div>
    );
  }

  if (normalized === 'givenchy' || normalized === 'givernchy') {
    return (
      <div
        className={`inline-flex flex-col items-center justify-center rounded-xl bg-white border border-slate-300 shadow-xs select-none ${
          isLg ? 'px-5 py-2.5' : 'px-4 py-2'
        }`}
      >
        <span
          className={`font-extrabold tracking-[0.26em] text-slate-950 leading-none ${
            isLg ? 'text-base' : 'text-xs'
          }`}
        >
          GIVENCHY
        </span>
        <span className="text-[8px] font-semibold tracking-[0.38em] text-slate-500 mt-1 leading-none">
          PARIS
        </span>
      </div>
    );
  }

  if (normalized === 'salomon' || normalized === 'salomón') {
    return (
      <div
        className={`inline-flex items-center gap-2 rounded-xl bg-slate-900 border border-sky-400/30 shadow-xs select-none ${
          isLg ? 'px-4 py-2.5' : 'px-3.5 py-2'
        }`}
      >
        <svg
          viewBox="0 0 32 32"
          className={isLg ? 'w-7 h-7 shrink-0' : 'w-5 h-5 shrink-0'}
          aria-hidden="true"
        >
          <rect x="2" y="2" width="28" height="28" rx="6" fill="#0284C7" />
          <path
            d="M22 10 H13 C10.5 10 9.5 11.5 10.5 13.5 C11.5 15.5 14 15.5 17.5 16.5 C21 17.5 22 19 21 21 C20 22.5 18 23 14.5 23 H9"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
        </svg>
        <span
          className={`font-black italic tracking-wider text-white uppercase ${
            isLg ? 'text-base' : 'text-xs'
          }`}
        >
          SALOMON
        </span>
      </div>
    );
  }

  if (normalized === 'acg') {
    return (
      <div
        className={`inline-flex items-center gap-2.5 rounded-xl bg-stone-900 border border-emerald-400/30 shadow-xs select-none ${
          isLg ? 'px-4 py-2' : 'px-3.5 py-1.5'
        }`}
      >
        <svg
          viewBox="0 0 44 40"
          className={isLg ? 'w-8 h-8 shrink-0' : 'w-7 h-7 shrink-0'}
          aria-label="ACG Logo"
        >
          <polygon points="22,2 42,38 2,38" fill="#D6C6A5" />
          <text
            x="22"
            y="21"
            textAnchor="middle"
            fill="#1C1917"
            fontFamily="system-ui, sans-serif"
            fontWeight="900"
            fontSize="13"
          >
            a
          </text>
          <text
            x="22"
            y="34"
            textAnchor="middle"
            fill="#1C1917"
            fontFamily="system-ui, sans-serif"
            fontWeight="900"
            fontSize="14"
            letterSpacing="0.5"
          >
            CG
          </text>
        </svg>
        <div className="flex flex-col leading-none text-left">
          <span className={`font-black text-white tracking-wider ${isLg ? 'text-sm' : 'text-xs'}`}>
            NIKE ACG
          </span>
          <span className="text-[8px] font-semibold text-stone-300 uppercase tracking-wider mt-0.5">
            All Conditions
          </span>
        </div>
      </div>
    );
  }

  if (normalized === 'on cloud importados') {
    return (
      <div
        className={`inline-flex items-center gap-2 rounded-xl bg-white border border-slate-300 shadow-xs select-none ${
          isLg ? 'px-4 py-2' : 'px-3.5 py-1.5'
        }`}
      >
        <svg
          viewBox="0 0 36 42"
          className={isLg ? 'w-7 h-8 shrink-0' : 'w-6 h-7 shrink-0'}
          aria-label="On Cloud Importados Logo"
        >
          <circle cx="18" cy="12" r="7.5" fill="none" stroke="#0F172A" strokeWidth="3.2" />
          <path d="M25.5 6 V19.5" stroke="#0F172A" strokeWidth="3.2" strokeLinecap="round" />
          <path
            d="M11 26 A7.5 7.5 0 1 0 25 26"
            fill="none"
            stroke="#0F172A"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          <rect x="13" y="33" width="10" height="7" rx="1.5" fill="#DC2626" />
          <path d="M18 34.5 V38.5 M16 36.5 H20" stroke="#FFFFFF" strokeWidth="1.4" />
        </svg>
        <div className="flex flex-col leading-none text-left">
          <span className={`font-black text-slate-950 tracking-tight ${isLg ? 'text-sm' : 'text-xs'}`}>
            On Cloud
          </span>
          <span className="text-[8px] font-bold text-red-600 uppercase tracking-widest mt-0.5">
            Importados
          </span>
        </div>
      </div>
    );
  }

  if (normalized.includes('on cloud')) {
    return (
      <div
        className={`inline-flex items-center gap-2 rounded-xl bg-slate-950 border border-slate-700 shadow-xs select-none ${
          isLg ? 'px-4 py-2' : 'px-3.5 py-1.5'
        }`}
      >
        <svg
          viewBox="0 0 36 42"
          className={isLg ? 'w-7 h-8 shrink-0' : 'w-6 h-7 shrink-0'}
          aria-label="On Cloud Logo"
        >
          <circle cx="18" cy="12" r="7.5" fill="none" stroke="#FFFFFF" strokeWidth="3.2" />
          <path d="M25.5 6 V19.5" stroke="#FFFFFF" strokeWidth="3.2" strokeLinecap="round" />
          <path
            d="M11 26 A7.5 7.5 0 1 0 25 26"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          <circle cx="18" cy="36" r="1.8" fill="#A3E635" />
        </svg>
        <div className="flex flex-col leading-none text-left">
          <span className={`font-black text-white tracking-tight ${isLg ? 'text-sm' : 'text-xs'}`}>
            On Cloud
          </span>
          <span className="text-[8px] font-bold text-lime-400 uppercase tracking-widest mt-0.5">
            Triple A
          </span>
        </div>
      </div>
    );
  }

  if (normalized === 'vans') {
    return (
      <div
        className={`inline-flex items-center justify-center rounded-xl bg-black border border-neutral-800 shadow-xs select-none ${
          isLg ? 'px-4 py-2' : 'px-3.5 py-1.5'
        }`}
      >
        <svg
          viewBox="0 0 120 44"
          className={isLg ? 'h-8 w-auto' : 'h-6 w-auto'}
          aria-label="Vans Logo"
        >
          <path
            d="M14 10 L27 34 L40 10"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="5"
            strokeLinecap="square"
            strokeLinejoin="miter"
          />
          <line x1="36" y1="10" x2="108" y2="10" stroke="#FFFFFF" strokeWidth="3.5" />
          <text
            x="72"
            y="34"
            textAnchor="middle"
            fill="#FFFFFF"
            fontFamily="system-ui, -apple-system, sans-serif"
            fontWeight="900"
            fontSize="24"
            letterSpacing="2"
          >
            ANS
          </text>
        </svg>
      </div>
    );
  }

  if (normalized.includes('v2k')) {
    return (
      <div
        className={`inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-rose-600 to-pink-600 border border-pink-400/40 shadow-xs select-none ${
          isLg ? 'px-4 py-2' : 'px-3.5 py-1.5'
        }`}
      >
        <svg
          viewBox="0 0 42 22"
          className={isLg ? 'w-8 h-5 shrink-0' : 'w-7 h-4 shrink-0'}
          aria-hidden="true"
        >
          <path
            d="M6 5 C3 10, 4 17, 13 15 L39 4 L15 19 C5 22, 1 15, 6 5 Z"
            fill="#FFFFFF"
          />
        </svg>
        <div className="flex flex-col leading-none text-left">
          <span className={`font-black italic text-white tracking-wide ${isLg ? 'text-sm' : 'text-xs'}`}>
            V2K RUN
          </span>
          <span className="text-[8px] font-bold text-pink-100 uppercase tracking-widest mt-0.5">
            Para Damas
          </span>
        </div>
      </div>
    );
  }

  if (normalized.includes('nike mind')) {
    return (
      <div
        className={`inline-flex items-center gap-2 rounded-xl bg-slate-900 border border-orange-500/40 shadow-xs select-none ${
          isLg ? 'px-4 py-2' : 'px-3.5 py-1.5'
        }`}
      >
        <svg
          viewBox="0 0 36 36"
          className={isLg ? 'w-7 h-7 shrink-0' : 'w-6 h-6 shrink-0'}
          aria-hidden="true"
        >
          <circle cx="18" cy="18" r="15" fill="#F97316" opacity="0.22" />
          <circle cx="12" cy="15" r="3" fill="#F97316" />
          <circle cx="22" cy="12" r="3.5" fill="#38BDF8" />
          <circle cx="24" cy="23" r="3" fill="#F97316" />
          <circle cx="14" cy="24" r="2.5" fill="#A3E635" />
        </svg>
        <div className="flex flex-col leading-none text-left">
          <span className={`font-black text-white tracking-wider ${isLg ? 'text-sm' : 'text-xs'}`}>
            NIKE MIND
          </span>
          <span className="text-[8px] font-bold text-orange-400 uppercase tracking-widest mt-0.5">
            Triple AAA
          </span>
        </div>
      </div>
    );
  }

  if (normalized.includes('jordan')) {
    return (
      <div
        className={`inline-flex items-center gap-2 rounded-xl bg-neutral-950 border border-red-600/40 shadow-xs select-none ${
          isLg ? 'px-4 py-2' : 'px-3.5 py-1.5'
        }`}
      >
        <svg
          viewBox="0 0 36 36"
          className={isLg ? 'w-7 h-7 shrink-0' : 'w-6 h-6 shrink-0'}
          aria-label="Jordan Retro 4 Logo"
        >
          <circle cx="11" cy="7" r="2.6" fill="#EF4444" />
          <path
            d="M11 9.5 L16 14 L22 10 L23.5 12 L18 17.5 L18 22.5 L25 30 L22.5 31.5 L16.5 24.5 L11.5 31.5 L9 30 L14.5 22 L14.5 16.5 L9.5 12 Z"
            fill="#EF4444"
          />
          <circle cx="23.5" cy="9.5" r="2" fill="#FACC15" />
        </svg>
        <div className="flex flex-col leading-none text-left">
          <span className={`font-black text-white tracking-wider ${isLg ? 'text-sm' : 'text-xs'}`}>
            JORDAN
          </span>
          <span className="text-[8px] font-bold text-red-400 uppercase tracking-widest mt-0.5">
            Retro 4
          </span>
        </div>
      </div>
    );
  }

  if (normalized.includes('air max')) {
    return (
      <div
        className={`inline-flex items-center gap-2 rounded-xl bg-slate-950 border border-sky-500/40 shadow-xs select-none ${
          isLg ? 'px-4 py-2' : 'px-3.5 py-1.5'
        }`}
      >
        <svg
          viewBox="0 0 42 26"
          className={isLg ? 'w-8 h-6 shrink-0' : 'w-7 h-5 shrink-0'}
          aria-label="Air Max 2.0 Logo"
        >
          <path
            d="M6 7 C3 12, 4 19, 13 17 L39 6 L15 21 C5 24, 1 17, 6 7 Z"
            fill="#38BDF8"
          />
          <rect x="20" y="16" width="16" height="5" rx="2.5" fill="none" stroke="#FFFFFF" strokeWidth="1.6" />
        </svg>
        <div className="flex flex-col leading-none text-left">
          <span className={`font-black italic text-white tracking-wide ${isLg ? 'text-sm' : 'text-xs'}`}>
            AIR MAX 2.0
          </span>
          <span className="text-[8px] font-bold text-sky-400 uppercase tracking-widest mt-0.5">
            Importado GS
          </span>
        </div>
      </div>
    );
  }

  if (normalized.includes('superstar') || normalized.includes('adidas')) {
    return (
      <div
        className={`inline-flex items-center gap-2 rounded-xl bg-blue-700 border border-blue-400/40 shadow-xs select-none ${
          isLg ? 'px-4 py-2' : 'px-3.5 py-1.5'
        }`}
      >
        <svg
          viewBox="0 0 36 28"
          className={isLg ? 'w-7 h-6 shrink-0' : 'w-6 h-5 shrink-0'}
          aria-label="Adidas Superstar Logo"
        >
          <polygon points="5,24 11,15 15,17 9,24" fill="#FFFFFF" />
          <polygon points="13,24 21,10 25,12 17,24" fill="#FFFFFF" />
          <polygon points="21,24 31,4 35,6 25,24" fill="#FFFFFF" />
        </svg>
        <div className="flex flex-col leading-none text-left">
          <span className={`font-black text-white tracking-wider ${isLg ? 'text-sm' : 'text-xs'}`}>
            ADIDAS
          </span>
          <span className="text-[8px] font-bold text-amber-300 uppercase tracking-widest mt-0.5">
            Superstar
          </span>
        </div>
      </div>
    );
  }

  if (normalized.includes('p6000') || normalized.includes('p-6000')) {
    return (
      <div
        className={`inline-flex items-center gap-2 rounded-xl bg-zinc-900 border border-zinc-500/50 shadow-xs select-none ${
          isLg ? 'px-4 py-2' : 'px-3.5 py-1.5'
        }`}
      >
        <svg
          viewBox="0 0 42 22"
          className={isLg ? 'w-8 h-5 shrink-0' : 'w-7 h-4 shrink-0'}
          aria-hidden="true"
        >
          <path
            d="M6 5 C3 10, 4 17, 13 15 L39 4 L15 19 C5 22, 1 15, 6 5 Z"
            fill="#E4E4E7"
          />
        </svg>
        <div className="flex flex-col leading-none text-left">
          <span className={`font-black italic text-white tracking-wider ${isLg ? 'text-sm' : 'text-xs'}`}>
            NIKE P-6000
          </span>
          <span className="text-[8px] font-bold text-zinc-300 uppercase tracking-widest mt-0.5">
            Running Retro
          </span>
        </div>
      </div>
    );
  }

  if (normalized.includes('dunk')) {
    return (
      <div
        className={`inline-flex items-center gap-2 rounded-xl bg-amber-950 border border-amber-500/40 shadow-xs select-none ${
          isLg ? 'px-4 py-2' : 'px-3.5 py-1.5'
        }`}
      >
        <svg
          viewBox="0 0 42 22"
          className={isLg ? 'w-8 h-5 shrink-0' : 'w-7 h-4 shrink-0'}
          aria-label="NIKE Dunk Logo"
        >
          <path
            d="M6 5 C3 10, 4 17, 13 15 L39 4 L15 19 C5 22, 1 15, 6 5 Z"
            fill="#FBBF24"
          />
        </svg>
        <div className="flex flex-col leading-none text-left">
          <span className={`font-black italic text-white tracking-wider ${isLg ? 'text-sm' : 'text-xs'}`}>
            NIKE DUNK
          </span>
          <span className="text-[8px] font-bold text-amber-300 uppercase tracking-widest mt-0.5">
            SB Low GS
          </span>
        </div>
      </div>
    );
  }

  if (normalized.includes('travis') || normalized.includes('retro 3')) {
    return (
      <div
        className={`inline-flex items-center gap-2 rounded-xl bg-neutral-950 border border-yellow-400/40 shadow-xs select-none ${
          isLg ? 'px-4 py-2' : 'px-3.5 py-1.5'
        }`}
      >
        <svg
          viewBox="0 0 40 36"
          className={isLg ? 'w-7 h-7 shrink-0' : 'w-6 h-6 shrink-0'}
          aria-label="Retro 3 Travis Scott Logo"
        >
          <circle cx="11" cy="7" r="2.5" fill="#FACC15" />
          <path
            d="M11 9.5 L16 14 L22 10 L23.5 12 L18 17.5 L18 22.5 L25 30 L22.5 31.5 L16.5 24.5 L11.5 31.5 L9 30 L14.5 22 L14.5 16.5 L9.5 12 Z"
            fill="#FACC15"
          />
          <path d="M35 12 C37 16, 36 22, 29 20 L10 11 L27 23 C35 26, 39 19, 35 12 Z" fill="#FFFFFF" />
        </svg>
        <div className="flex flex-col leading-none text-left">
          <span className={`font-black text-white tracking-wide ${isLg ? 'text-sm' : 'text-xs'}`}>
            RETRO 3
          </span>
          <span className="text-[8px] font-bold text-yellow-400 uppercase tracking-widest mt-0.5">
            Travis Scott
          </span>
        </div>
      </div>
    );
  }

  if (normalized.includes('new balance') || normalized.includes('9060')) {
    return (
      <div
        className={`inline-flex items-center gap-2 rounded-xl bg-slate-800 border border-slate-500/40 shadow-xs select-none ${
          isLg ? 'px-4 py-2' : 'px-3.5 py-1.5'
        }`}
      >
        <svg
          viewBox="0 0 48 32"
          className={isLg ? 'w-9 h-6 shrink-0' : 'w-8 h-5 shrink-0'}
          aria-label="New Balance 9060 Logo"
        >
          <text
            x="24"
            y="24"
            textAnchor="middle"
            fill="#FFFFFF"
            fontFamily="system-ui, -apple-system, sans-serif"
            fontWeight="900"
            fontStyle="italic"
            fontSize="24"
          >
            NB
          </text>
          <line x1="2" y1="9" x2="14" y2="9" stroke="#CBD5E1" strokeWidth="2.5" />
          <line x1="1" y1="15" x2="12" y2="15" stroke="#CBD5E1" strokeWidth="2.5" />
          <line x1="0" y1="21" x2="10" y2="21" stroke="#CBD5E1" strokeWidth="2.5" />
        </svg>
        <div className="flex flex-col leading-none text-left">
          <span className={`font-black text-white tracking-tight ${isLg ? 'text-sm' : 'text-xs'}`}>
            New Balance
          </span>
          <span className="text-[8px] font-bold text-slate-300 uppercase tracking-widest mt-0.5">
            9060 Importado
          </span>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`inline-flex items-center justify-center rounded-xl bg-slate-900 text-white font-black uppercase tracking-wider shadow-xs select-none ${
        isLg ? 'px-4 py-2 text-sm' : 'px-3 py-1.5 text-xs'
      }`}
    >
      {brand}
    </div>
  );
};
