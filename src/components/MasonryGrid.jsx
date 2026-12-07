import React from 'react';
import { PinCard } from './PinCard';

export function MasonryGrid({ pins, getBadgeText }) {
  if (!pins || pins.length === 0) {
    return null;
  }

  return (
    <div className="masonry-grid">
      {pins.map((pin, idx) => (
        <PinCard
          key={pin.id}
          pin={pin}
          badgeText={getBadgeText ? getBadgeText(pin, idx) : null}
        />
      ))}
    </div>
  );
}
