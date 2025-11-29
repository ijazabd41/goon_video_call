'use client';

import React, { useEffect, useRef, useState } from 'react';

interface CaptionBoxProps {
  originalText: string;
  translatedText?: string;
  isActive?: boolean;
  participantName?: string;
}

export const CaptionBox: React.FC<CaptionBoxProps> = ({
  originalText,
  translatedText,
  isActive = false,
  participantName,
}) => {
  const [displayText, setDisplayText] = useState('');
  const [displayTranslated, setDisplayTranslated] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (originalText) {
      setDisplayText(originalText);
    }
  }, [originalText]);

  useEffect(() => {
    if (translatedText) {
      setDisplayTranslated(translatedText);
    }
  }, [translatedText]);

  return (
    <div
      ref={containerRef}
      className={`absolute bottom-24 left-0 right-0 px-4 transition-all duration-300 ${
        isActive && (displayText || displayTranslated) ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'
      }`}
    >
      <div className="glass rounded-xl p-4 max-w-2xl mx-auto shadow-xl border border-white/10">
        {participantName && (
          <div className="text-xs text-gray-400 mb-2 font-medium uppercase tracking-wide">{participantName}</div>
        )}
        {displayText && (
          <div className="text-white text-base font-medium mb-2 animate-fade-in leading-relaxed">
            {displayText}
          </div>
        )}
        {displayTranslated && displayTranslated !== displayText && (
          <div className="text-gray-300 text-sm animate-fade-in border-t border-white/10 pt-2 mt-2 italic">
            {displayTranslated}
          </div>
        )}
      </div>
    </div>
  );
};

