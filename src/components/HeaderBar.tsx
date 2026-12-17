import React from 'react';

export const HeaderBar: React.FC = () => {
  return (
    <header className="sticky top-0 z-40 bg-[#F7F3EA]/92 backdrop-blur-md border-b border-[#E5DDD0]">
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-6">
        {/* Zone 1: Clean Brand Wordmark & Traditional Arabic Calligraphy */}
        <a href="#top" className="flex items-baseline gap-2.5 min-w-0">
          <span className="font-ornate text-lg sm:text-xl font-bold text-[#231C15] whitespace-nowrap">
            בית הליוואן
          </span>
          <span className="hidden sm:inline text-[#8E5B24]/35" aria-hidden="true">
            ·
          </span>
          <span className="hidden sm:inline font-arab text-lg text-[#8E5B24] whitespace-nowrap">
            بيت الليوان
          </span>
        </a>

        {/* Zone 2: Minimalist Editorial Navigation Links */}
        <nav
          aria-label="ניווט ראשי"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#5C4E3E]"
        >
          <a
            href="#story"
            className="hover:text-[#231C15] transition-colors whitespace-nowrap shrink-0 py-1"
          >
            הסיפור
          </a>
          <a
            href="#studio"
            className="hover:text-[#231C15] transition-colors whitespace-nowrap shrink-0 py-1"
          >
            המודל
          </a>
          <a
            href="#examples"
            className="hover:text-[#231C15] transition-colors whitespace-nowrap shrink-0 py-1"
          >
            20 דוגמאות
          </a>
          <a
            href="#sources"
            className="hover:text-[#231C15] transition-colors whitespace-nowrap shrink-0 py-1"
          >
            מקורות
          </a>
        </nav>

        {/* Zone 3: Static Unframed Author Signature */}
        <div
          dir="ltr"
          aria-label="BY YARDEN GLUZMAN"
          className="font-signature text-sm sm:text-base font-semibold tracking-[0.08em] text-[#6D4418] select-none shrink-0 whitespace-nowrap"
        >
          BY YARDEN GLUZMAN
        </div>
      </div>
    </header>
  );
};
