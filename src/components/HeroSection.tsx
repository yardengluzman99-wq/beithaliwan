import React from 'react';
import { ArrowDown } from 'lucide-react';
import { HeroShowcase3D } from './HeroShowcase3D';

export const HeroSection: React.FC = () => {
  return (
    <section className="min-h-[calc(100vh-4.5rem)] flex items-center py-10 sm:py-14 lg:py-16">
      <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
        {/* Right Column (RTL): Monumental Editorial Typography */}
        <div className="lg:col-span-5 space-y-6 lg:space-y-8">
          <div className="flex items-center gap-3 text-sm font-medium text-[#8E5B24]">
            <span>אדריכלות לבנטינית מסורתית</span>
            <span aria-hidden="true">·</span>
            <span className="font-arab text-lg">العمارة التقليدية</span>
          </div>

          <div>
            <h1 className="font-ornate text-5xl sm:text-7xl lg:text-[5.25rem] font-bold text-[#231C15] leading-[1.02] tracking-tight">
              בית
              <br />
              הליוואן
            </h1>
            <div className="font-arab text-3xl sm:text-4xl text-[#8E5B24] mt-3">بيت الليوان</div>
          </div>

          <p className="text-lg sm:text-xl text-[#5C4E3E] leading-relaxed max-w-md">
            אולם אחד שחוצה את הבית מחזית לחזית, חדרי מגורים משני צדדיו ושלוש קשתות הפתוחות אל החצר
            ואל העולם.
          </p>

          <div className="pt-2 flex flex-wrap items-center gap-6">
            <a
              href="#story"
              className="inline-flex items-center gap-2 text-base font-medium text-[#231C15] hover:text-[#8E5B24] transition-colors"
            >
              <span>גלול כדי להכיר את הבית</span>
              <ArrowDown className="w-4 h-4" />
            </a>
            <a
              href="#studio"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#8E5B24] hover:bg-[#76491A] text-[#FBF9F4] text-sm font-medium transition-colors"
            >
              למודל הפרמטרי
            </a>
          </div>
        </div>

        {/* Left Column (RTL): Seamlessly Rendered Rotating 3D Liwan House */}
        <div className="lg:col-span-7 flex items-center justify-center">
          <HeroShowcase3D />
        </div>
      </div>
    </section>
  );
};
