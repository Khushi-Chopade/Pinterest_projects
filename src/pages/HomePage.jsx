import React, { useMemo, useState } from 'react';
import { CATEGORIES } from '../data/seedData';
import { usePinterest } from '../context/PinterestContext';
import { MasonryGrid } from '../components/MasonryGrid';

export function HomePage() {
  const { pins, rankedPins } = usePinterest();
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [feedMode, setFeedMode] = useState('foryou');

  const scoreMap = useMemo(() => {
    const map = new Map();
    rankedPins.forEach((entry) => map.set(entry.id, entry.score));
    return map;
  }, [rankedPins]);

  const filteredPins = useMemo(() => {
    let list = [...pins];
    if (selectedCategory !== 'All') {
      list = list.filter((p) => p.category === selectedCategory);
    }

    if (feedMode === 'foryou') {
      list.sort((a, b) => (scoreMap.get(b.id) ?? 0) - (scoreMap.get(a.id) ?? 0));
    } else if (feedMode === 'popular') {
      list.sort((a, b) => b.likes + b.saves - (a.likes + a.saves));
    } else if (feedMode === 'recent') {
      list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }
    return list;
  }, [pins, selectedCategory, feedMode, scoreMap]);

  return (
    <div>
      {/* Clean Pinterest Category Tabs Above Feed */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 10,
          marginBottom: 14,
        }}
      >
        <div className="pill-bar" style={{ marginBottom: 0, flex: 1 }}>
          <button
            type="button"
            className={`pill ${selectedCategory === 'All' ? 'active' : ''}`}
            onClick={() => setSelectedCategory('All')}
          >
            All
          </button>
          {CATEGORIES.map((cat) => (
            <button
              key={cat.name}
              type="button"
              className={`pill ${selectedCategory === cat.name ? 'active' : ''}`}
              onClick={() => setSelectedCategory(cat.name)}
            >
              {cat.name}
            </button>
          ))}
        </div>

        <select
          className="select-field"
          style={{
            width: 'auto',
            padding: '8px 14px',
            borderRadius: 999,
            fontSize: 13.5,
            fontWeight: 600,
          }}
          value={feedMode}
          onChange={(e) => setFeedMode(e.target.value)}
          aria-label="Feed ranking mode"
        >
          <option value="foryou">For you</option>
          <option value="popular">Popular</option>
          <option value="recent">Recent</option>
        </select>
      </div>

      {/* Continuous Pinterest Masonry Feed */}
      {filteredPins.length > 0 ? (
        <MasonryGrid pins={filteredPins} />
      ) : (
        <div className="surface-card" style={{ textAlign: 'center', padding: 48 }}>
          <h3 style={{ fontSize: 18, fontWeight: 700, marginBottom: 8 }}>
            No Pins in this category yet
          </h3>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => setSelectedCategory('All')}
          >
            Show All Pins
          </button>
        </div>
      )}
    </div>
  );
}
