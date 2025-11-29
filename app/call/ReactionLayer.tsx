'use client';

import React, { useEffect, useRef, useState } from 'react';

interface EmojiReaction {
  id: string;
  emoji: string;
  x: number;
  y: number;
  timestamp: number;
}

interface ReactionLayerProps {
  reactions: EmojiReaction[];
  onReactionComplete?: (id: string) => void;
}

export const ReactionLayer: React.FC<ReactionLayerProps> = ({
  reactions,
  onReactionComplete,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [activeReactions, setActiveReactions] = useState<EmojiReaction[]>([]);

  useEffect(() => {
    setActiveReactions(reactions);
  }, [reactions]);

  useEffect(() => {
    const timers: NodeJS.Timeout[] = [];

    activeReactions.forEach((reaction) => {
      const timer = setTimeout(() => {
        setActiveReactions((prev) => prev.filter((r) => r.id !== reaction.id));
        if (onReactionComplete) {
          onReactionComplete(reaction.id);
        }
      }, 2000);

      timers.push(timer);
    });

    return () => {
      timers.forEach((timer) => clearTimeout(timer));
    };
  }, [activeReactions, onReactionComplete]);

  return (
    <div
      ref={containerRef}
      className="absolute inset-0 pointer-events-none overflow-hidden z-10"
    >
      {activeReactions.map((reaction) => (
        <div
          key={reaction.id}
          className="absolute animate-emoji-burst"
          style={{
            left: `${reaction.x}%`,
            top: `${reaction.y}%`,
            transform: 'translate(-50%, -50%)',
          }}
        >
          <span className="text-4xl">{reaction.emoji}</span>
        </div>
      ))}
    </div>
  );
};

