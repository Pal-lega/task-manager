import React, { useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { getQuoteOfTheDay } from '../utils/quotes.ts';

export function DailyMotivationCard() {
  const [offset, setOffset] = useState(0);
  const [imgFailed, setImgFailed] = useState(false);
  const quote = getQuoteOfTheDay(offset);

  return (
    <div className="glass-card rounded-2xl overflow-hidden grid grid-cols-1 md:grid-cols-12 items-stretch">
      <div className="md:col-span-8 p-5 sm:p-6 flex flex-col justify-between gap-4">
        <div>
          <div className="flex items-center justify-between gap-3">
            <span className="text-xs font-medium text-[#806B58]">Daily Motivation</span>
            <button
              type="button"
              onClick={() => setOffset((prev) => prev + 1)}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#806B58] hover:text-[#30351F] cozy-transition whitespace-nowrap shrink-0"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Another reflection</span>
            </button>
          </div>
          <blockquote className="mt-3 font-display text-lg sm:text-xl leading-relaxed text-[#30351F]">
            “{quote.text}”
          </blockquote>
        </div>

        <p className="text-xs font-medium text-[#806B58]">— {quote.author}</p>
      </div>

      <div className="md:col-span-4 relative min-h-[150px] bg-[#E5EDE0]">
        {!imgFailed ? (
          <img
            src="/src/assets/images/dashboard_morning_tea_1797601700764.jpg"
            alt="Cozy desk journal and herbal tea"
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-[#B8C9AE]/50 via-[#FFF5EA] to-[#F5B99B]/40 flex items-center justify-center p-4 text-xs text-[#806B58]">
            Cozy workspace
          </div>
        )}
      </div>
    </div>
  );
}
