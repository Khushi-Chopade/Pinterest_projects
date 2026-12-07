import React, { useMemo, useState } from 'react';
import { X } from 'lucide-react';
import { CATEGORIES } from '../data/seedData';
import { usePinterest } from '../context/PinterestContext';
import { SmartImage } from '../components/SmartImage';
import { MasonryGrid } from '../components/MasonryGrid';

export function ExplorePage() {
  const { pins, allUsers, graph, currentUser, currentUserId, toggleFollowUser } =
    usePinterest();
  const [activeCategory, setActiveCategory] = useState(null);
  const [activeTopic, setActiveTopic] = useState(null);

  const popularCreators = useMemo(() => {
    return [...allUsers]
      .filter((u) => u.id !== currentUserId)
      .map((u) => ({
        user: u,
        followers: graph.getFollowers(u.id).length,
        isFollowing: graph.isFollowing(currentUserId, u.id),
      }))
      .sort((a, b) => b.followers - a.followers)
      .slice(0, 4);
  }, [allUsers, graph, currentUserId]);

  const recentPins = useMemo(() => {
    return [...pins]
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 10);
  }, [pins]);

  const filteredPins = useMemo(() => {
    if (activeCategory) {
      return pins.filter((p) => p.category === activeCategory);
    }
    if (activeTopic) {
      const t = activeTopic.toLowerCase();
      return pins.filter(
        (p) =>
          p.category.toLowerCase().includes(t) ||
          p.title.toLowerCase().includes(t) ||
          (p.tags || []).some((tag) => tag.toLowerCase().includes(t))
      );
    }
    return [];
  }, [pins, activeCategory, activeTopic]);

  const recommendedTopics = useMemo(() => {
    const all = CATEGORIES.flatMap((c) => c.topics);
    return Array.from(new Set([...(currentUser.interests || []), ...all])).slice(0, 12);
  }, [currentUser]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
      <div className="page-header" style={{ marginBottom: 0 }}>
        <div>
          <h1 className="page-title">Explore the best of Pinterest</h1>
          <p className="page-subtitle">
            Browse curated categories, trending topics, and popular creators.
          </p>
        </div>
        {(activeCategory || activeTopic) && (
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => {
              setActiveCategory(null);
              setActiveTopic(null);
            }}
          >
            <X size={15} /> Clear ({activeCategory || activeTopic})
          </button>
        )}
      </div>

      {(activeCategory || activeTopic) && (
        <section>
          <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 14 }}>
            {activeCategory || activeTopic} ({filteredPins.length})
          </h2>
          {filteredPins.length > 0 ? (
            <MasonryGrid pins={filteredPins} />
          ) : (
            <div className="surface-card">No pins matched this topic yet.</div>
          )}
        </section>
      )}

      {/* Visual Category Cards */}
      <section>
        <h2 style={{ fontSize: 19, fontWeight: 700, marginBottom: 14 }}>
          Categories for you
        </h2>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
            gap: 16,
          }}
        >
          {CATEGORIES.map((cat) => {
            const count = pins.filter((p) => p.category === cat.name).length;
            const isSelected = activeCategory === cat.name;
            return (
              <div
                key={cat.name}
                onClick={() => {
                  setActiveTopic(null);
                  setActiveCategory(isSelected ? null : cat.name);
                }}
                style={{
                  position: 'relative',
                  height: 185,
                  borderRadius: 20,
                  overflow: 'hidden',
                  cursor: 'pointer',
                  border: isSelected ? '3px solid #E60023' : '1px solid var(--border-subtle)',
                }}
              >
                <SmartImage
                  src={cat.coverImage}
                  alt={cat.name}
                  category={cat.name}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
                <div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    background: 'linear-gradient(to top, rgba(0,0,0,0.78) 12%, rgba(0,0,0,0.12) 100%)',
                    padding: 16,
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'flex-end',
                    color: '#FFFFFF',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h3 style={{ fontSize: 20, fontWeight: 700 }}>{cat.name}</h3>
                    <span
                      style={{
                        fontSize: 11.5,
                        fontWeight: 600,
                        padding: '3px 9px',
                        borderRadius: 999,
                        background: 'rgba(255,255,255,0.22)',
                      }}
                    >
                      {count} Pins
                    </span>
                  </div>
                  <p style={{ fontSize: 12.5, color: 'rgba(255,255,255,0.85)', marginTop: 4 }}>
                    {cat.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Recommended Topics */}
      <section>
        <h2 style={{ fontSize: 19, fontWeight: 700, marginBottom: 12 }}>
          Recommended topics
        </h2>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {recommendedTopics.map((topic) => (
            <button
              key={topic}
              type="button"
              className={`pill ${activeTopic === topic ? 'active' : ''}`}
              style={{ border: '1px solid var(--border-subtle)' }}
              onClick={() => {
                setActiveCategory(null);
                setActiveTopic(activeTopic === topic ? null : topic);
              }}
            >
              {topic}
            </button>
          ))}
        </div>
      </section>

      {/* Popular Creators */}
      <section>
        <h2 style={{ fontSize: 19, fontWeight: 700, marginBottom: 14 }}>
          Popular creators
        </h2>
        <div className="grid-4">
          {popularCreators.map(({ user, followers, isFollowing }) => (
            <div key={user.id} className="surface-card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <img src={user.avatar} alt={user.name} style={{ width: 46, height: 46, borderRadius: '50%' }} />
                <div>
                  <div style={{ fontWeight: 700, fontSize: 15 }}>{user.name}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                    {followers} followers
                  </div>
                </div>
              </div>
              <p style={{ fontSize: 12.5, color: 'var(--text-secondary)', flex: 1 }}>{user.bio}</p>
              <button
                type="button"
                className={`btn btn-sm ${isFollowing ? 'btn-dark' : 'btn-primary'}`}
                onClick={() => toggleFollowUser(user.id)}
              >
                {isFollowing ? 'Following' : 'Follow'}
              </button>
            </div>
          ))}
        </div>
      </section>

      {!activeCategory && !activeTopic && (
        <section>
          <h2 style={{ fontSize: 19, fontWeight: 700, marginBottom: 14 }}>
            Recently added Pins
          </h2>
          <MasonryGrid pins={recentPins} />
        </section>
      )}
    </div>
  );
}
