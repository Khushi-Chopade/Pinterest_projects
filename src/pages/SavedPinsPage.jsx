import React, { useMemo } from 'react';
import { Bookmark, Clock } from 'lucide-react';
import { usePinterest } from '../context/PinterestContext';
import { MasonryGrid } from '../components/MasonryGrid';

export function SavedPinsPage() {
  const { pins, boards, savedPinIdsSet, recentlyViewedIds } = usePinterest();

  const savedPins = useMemo(
    () => pins.filter((p) => savedPinIdsSet.has(p.id)),
    [pins, savedPinIdsSet]
  );

  const recentlyViewedPins = useMemo(() => {
    const map = new Map(pins.map((p) => [p.id, p]));
    return recentlyViewedIds.map((id) => map.get(id)).filter(Boolean);
  }, [pins, recentlyViewedIds]);

  const pinBoardNames = useMemo(() => {
    const map = new Map();
    boards.forEach((b) => {
      b.savedPins.forEach((s) => {
        if (!map.has(s.pinId)) map.set(s.pinId, b.name);
      });
    });
    return map;
  }, [boards]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
      <div className="page-header" style={{ marginBottom: 0 }}>
        <div>
          <h1 className="page-title">Saved Pins</h1>
          <p className="page-subtitle">
            All Pins saved across your boards ({savedPins.length}) plus recently viewed ideas.
          </p>
        </div>
      </div>

      <section>
        <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 14, display: 'flex', alignItems: 'center', gap: 8 }}>
          <Bookmark size={17} color="#E60023" /> All Saved Pins ({savedPins.length})
        </h2>
        {savedPins.length > 0 ? (
          <MasonryGrid
            pins={savedPins}
            getBadgeText={(pin) => pinBoardNames.get(pin.id) || 'Saved'}
          />
        ) : (
          <div className="surface-card">You haven't saved any Pins yet.</div>
        )}
      </section>

      {recentlyViewedPins.length > 0 && (
        <section>
          <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 14, display: 'flex', alignItems: 'center', gap: 8 }}>
            <Clock size={17} /> Recently Viewed Pins
          </h2>
          <MasonryGrid pins={recentlyViewedPins} />
        </section>
      )}
    </div>
  );
}
