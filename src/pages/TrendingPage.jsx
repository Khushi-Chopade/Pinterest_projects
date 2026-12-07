import React, { useMemo, useState } from 'react';
import { Award, Bookmark, Flame, Heart, Sparkles } from 'lucide-react';
import { usePinterest } from '../context/PinterestContext';
import { MasonryGrid } from '../components/MasonryGrid';

export function TrendingPage() {
  const { pins, rankedPins, priorityQueue, currentUser } = usePinterest();
  const [activeTab, setActiveTab] = useState('trending');

  const topPeek = priorityQueue.peek();

  const mostLikedPins = useMemo(() => [...pins].sort((a, b) => b.likes - a.likes), [pins]);
  const mostSavedPins = useMemo(() => [...pins].sort((a, b) => b.saves - a.saves), [pins]);
  const recommendedPins = useMemo(
    () => rankedPins.filter((item) => item.breakdown.relevancePoints > 0).map((item) => item.pin),
    [rankedPins]
  );

  const popularCategories = useMemo(() => {
    const counts = new Map();
    pins.forEach((p) => {
      counts.set(p.category, (counts.get(p.category) || 0) + p.likes + p.saves * 2);
    });
    return Array.from(counts.entries())
      .map(([name, engagement]) => ({ name, engagement }))
      .sort((a, b) => b.engagement - a.engagement)
      .slice(0, 5);
  }, [pins]);

  const displayedPins = useMemo(() => {
    if (activeTab === 'trending') return rankedPins.map((r) => r.pin);
    if (activeTab === 'liked') return mostLikedPins;
    if (activeTab === 'saved') return mostSavedPins;
    return recommendedPins;
  }, [activeTab, rankedPins, mostLikedPins, mostSavedPins, recommendedPins]);

  const rankIndexMap = useMemo(() => {
    const map = new Map();
    rankedPins.forEach((entry, idx) => map.set(entry.id, { rank: idx + 1, ...entry }));
    return map;
  }, [rankedPins]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      <div className="page-header" style={{ marginBottom: 0 }}>
        <div>
          <h1 className="page-title">Trending on Pinterest</h1>
          <p className="page-subtitle">
            Ranked via Max Priority Queue (Binary Heap) using Likes(×3) + Saves(×5) + Views(×0.2) + Relevance.
          </p>
        </div>
      </div>

      <div className="grid-2">
        {topPeek && (
          <div className="surface-card" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 700, fontSize: 13, color: 'var(--brand-red)' }}>
              <Award size={16} /> Top Ranked Pin — priorityQueue.peek() in O(1)
            </div>
            <div style={{ fontSize: 20, fontWeight: 700 }}>
              #1 {topPeek.pin.title}
            </div>
            <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
              Heap Score: <strong>{topPeek.score}</strong> (Likes {topPeek.breakdown.likesPoints} + Saves{' '}
              {topPeek.breakdown.savesPoints} + Views {topPeek.breakdown.viewsPoints} + Relevance{' '}
              {topPeek.breakdown.relevancePoints})
            </div>
          </div>
        )}

        <div className="surface-card">
          <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 10 }}>
            Popular Categories
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {popularCategories.map((cat, idx) => (
              <div key={cat.name} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13.5 }}>
                <span><strong>#{idx + 1}</strong> {cat.name}</span>
                <span className="tag-badge">{cat.engagement} pts</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="pill-bar" style={{ marginBottom: 0 }}>
        <button
          type="button"
          className={`pill ${activeTab === 'trending' ? 'active' : ''}`}
          onClick={() => setActiveTab('trending')}
        >
          <Flame size={14} style={{ display: 'inline', marginRight: 5 }} />
          Trending (Heap)
        </button>
        <button
          type="button"
          className={`pill ${activeTab === 'liked' ? 'active' : ''}`}
          onClick={() => setActiveTab('liked')}
        >
          <Heart size={14} style={{ display: 'inline', marginRight: 5 }} />
          Most Liked
        </button>
        <button
          type="button"
          className={`pill ${activeTab === 'saved' ? 'active' : ''}`}
          onClick={() => setActiveTab('saved')}
        >
          <Bookmark size={14} style={{ display: 'inline', marginRight: 5 }} />
          Most Saved
        </button>
        <button
          type="button"
          className={`pill ${activeTab === 'recommended' ? 'active' : ''}`}
          onClick={() => setActiveTab('recommended')}
        >
          <Sparkles size={14} style={{ display: 'inline', marginRight: 5 }} />
          Recommended for {currentUser.name.split(' ')[0]}
        </button>
      </div>

      <MasonryGrid
        pins={displayedPins}
        getBadgeText={(pin, idx) => {
          const info = rankIndexMap.get(pin.id);
          if (activeTab === 'trending' && info) return `#${info.rank} · ${Math.round(info.score)}`;
          if (activeTab === 'liked') return `${pin.likes} likes`;
          if (activeTab === 'saved') return `${pin.saves} saves`;
          return idx < 3 ? 'Top Match' : 'For You';
        }}
      />
    </div>
  );
}
