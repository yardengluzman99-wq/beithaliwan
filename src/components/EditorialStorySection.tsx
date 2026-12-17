import React from 'react';

interface StoryPrinciple {
  id: string;
  title: string;
  arab: string;
  body: string;
  notes: string[];
}

const PRINCIPLES: StoryPrinciple[] = [
  {
    id: 'hall',
    title: 'האולם הוא הבית',
    arab: 'الليوان قلب البيت',
    body: 'המילה ליוואן באה מהפרסית ayvan. בבית בעל האולם המרכזי הליוואן הוא חלל מפלס אחד שחוצה את כל עומק הבית, ממנו נכנסים לכל החדרים, והוא מקום המפגש היומיומי של המשפחה והאורחים.',
    notes: ['אולם מרכזי', 'שלושה חללים', 'סימטריה צירית'],
  },
  {
    id: 'urban',
    title: 'בית של עיר שיוצאת מהחומות',
    arab: 'بيت خارج الأسوار',
    body: 'מסוף המאה ה־19 התרחבו הערים ירושלים, חיפה, יפו, נצרת ורמאללה אל מחוץ לגרעין העתיק. משפחות בנו וילות עצמאיות במרכז המגרש, בסגנון שהתגבש דרך סוחרים ואדריכלים מערי הנמל של הלבנט.',
    notes: ['שלהי המאה ה־19', 'השפעת ביירות', 'וילה במרכז החצר'],
  },
  {
    id: 'materials',
    title: 'אבן גיר, אבלק וקמרונות צולבים',
    arab: 'الحجر الجيري والأبلق',
    body: 'הקירות העבים נבנו באבן דבש וגיר ירושלמי במילוי אבן גוויל, והחזית עוטרה בשלוש קשתות של אבני אבלק אדומות ולבנות. התקרות נוצקו כקמרונות צולבים על אומנות פינתיות, ולעיתים קורו בגג רעפי מרסיי.',
    notes: ['אבן גיר', 'אבלק', 'קמרונות צולבים', 'רעפי מרסיי'],
  },
  {
    id: 'climate',
    title: 'בית שמתאים לאקלים',
    arab: 'تكييف مناخي تقليدي',
    body: 'עובי הקירות מבודד מהחום בקיץ ומשומר חום בחורף. גובה התקרה הקמורה מאפשר לאוויר החם לעלות מעלה, והחלונות הגבוהים הפונים לחצר ולמרפסת יוצרים אוורור מפולש טבעי.',
    notes: ['קירות עבים', 'חלל גבוה', 'אוורור טבעי'],
  },
];

export const EditorialStorySection: React.FC = () => {
  return (
    <section id="story" className="scroll-mt-20 py-16 sm:py-24 lg:py-28">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-10 sm:mb-14">
        <div>
          <div className="text-sm font-medium text-[#8E5B24] mb-2">
            שפה אדריכלית ומבנה חללי
          </div>
          <h2 className="font-ornate text-4xl sm:text-5xl lg:text-6xl font-bold text-[#231C15] leading-[1.08]">
            ארבעה עקרונות שצריך לדעת
          </h2>
        </div>
        <div className="font-arab text-2xl sm:text-3xl text-[#8E5B24]">أركان البيت</div>
      </div>

      <div className="border-t border-[#DED3C0]">
        {PRINCIPLES.map((item) => (
          <article
            key={item.id}
            className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12 py-10 sm:py-12 border-b border-[#DED3C0] items-start"
          >
            <div className="lg:col-span-5">
              <div className="font-arab text-lg text-[#8E5B24] mb-1.5">{item.arab}</div>
              <h3 className="font-ornate text-2xl sm:text-3xl font-bold text-[#231C15] leading-snug">
                {item.title}
              </h3>
            </div>

            <div className="lg:col-span-7 space-y-4">
              <p className="text-lg sm:text-xl text-[#463A2D] leading-relaxed">{item.body}</p>
              <div className="flex flex-wrap items-center gap-2.5 text-sm text-[#8E5B24]">
                {item.notes.map((note, idx) => (
                  <React.Fragment key={note}>
                    {idx > 0 && <span aria-hidden="true">·</span>}
                    <span>{note}</span>
                  </React.Fragment>
                ))}
              </div>
            </div>
          </article>
        ))}
      </div>

      {/* Breathable Editorial Pull-Quote */}
      <blockquote className="py-20 sm:py-28 lg:py-32 max-w-5xl">
        <p className="font-ornate text-3xl sm:text-4xl lg:text-5xl font-normal text-[#231C15] leading-[1.35]">
          ״שלוש הקשתות הפתוחות הופכות את החזית למסך נושם — מחברות בין המרחב הציבורי של החצר לבין מרכז החיים של הבית.״
        </p>
      </blockquote>
    </section>
  );
};
