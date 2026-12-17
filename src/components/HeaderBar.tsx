import React from 'react';
import { BookOpen } from 'lucide-react';

interface HeaderBarProps {
  onOpenArchive: () => void;
}

export const HeaderBar: React.FC<HeaderBarProps> = ({ onOpenArchive }) => {
  return (
    <header className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 sm:px-5 py-2.5 sm:py-3 bg-[#FBF9F4] border-b border-[#D8CEBC] z-30 shrink-0">
      {/* Zone 1: Brand Title & Traditional Calligraphic Arabic */}
      <div className="flex items-center gap-2.5 sm:gap-3.5 min-w-0">
        <div
          className="w-9 h-9 sm:w-10 sm:h-10 rounded-sm bg-[#EFE9DC] border border-[#8E5B24]/40 flex items-center justify-center text-[#8E5B24] shrink-0"
          aria-hidden="true"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M3 21V11C3 7.5 5.5 5 7.5 4C9.5 5 10.5 7 10.5 10V21" />
            <path d="M10.5 21V10C10.5 6 12 3.5 12 2.5C12 3.5 13.5 6 13.5 10V21" />
            <path d="M13.5 21V10C13.5 7 14.5 5 16.5 4C18.5 5 21 7.5 21 11V21" />
            <line x1="2" y1="21" x2="22" y2="21" />
          </svg>
        </div>

        <div className="flex items-baseline gap-2.5 min-w-0">
          <h1 className="font-ornate text-lg sm:text-2xl font-bold text-[#231C15] whitespace-nowrap tracking-wide">
            בית הליוואן המסורתי
          </h1>
          <span className="hidden sm:inline text-[#8E5B24]/45" aria-hidden="true">
            |
          </span>
          <span className="hidden sm:inline font-arab text-xl text-[#8E5B24] whitespace-nowrap">
            بيت الليوان
          </span>
        </div>
      </div>

      {/* Zone 2: Static Non-Editable Student Name (Desktop) */}
      <div
        aria-label="YARDEN GLUZMAN"
        className="hidden lg:flex items-center px-4 py-1.5 bg-[#EFE9DC] border border-[#8E5B24]/35 rounded-sm select-none shrink-0"
      >
        <span
          dir="ltr"
          className="font-mono-tech text-xs sm:text-sm font-semibold tracking-[0.14em] text-[#6D4418] whitespace-nowrap"
        >
          YARDEN GLUZMAN
        </span>
      </div>

      {/* Zone 3: Primary Action + Compact Mobile Name */}
      <div className="flex items-center gap-2.5 shrink-0 w-full sm:w-auto justify-between sm:justify-end">
        <div
          aria-label="YARDEN GLUZMAN"
          className="flex lg:hidden items-center px-2.5 py-1 bg-[#EFE9DC] border border-[#8E5B24]/35 rounded-sm select-none"
        >
          <span
            dir="ltr"
            className="font-mono-tech text-[11px] font-semibold tracking-[0.12em] text-[#6D4418] whitespace-nowrap"
          >
            YARDEN GLUZMAN
          </span>
        </div>

        <button
          type="button"
          onClick={onOpenArchive}
          className="flex items-center gap-1.5 px-3 sm:px-4 py-1.5 sm:py-2 bg-[#8E5B24] hover:bg-[#76491A] text-[#FBF9F4] text-xs sm:text-sm font-semibold rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <BookOpen className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          <span>ארכיון מחקר · 20 דוגמאות</span>
        </button>
      </div>
    </header>
  );
};
