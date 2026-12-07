import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Clock, Flame, Hash, Search, Trash2, X } from 'lucide-react';
import { CATEGORIES } from '../data/seedData';
import { usePinterest } from '../context/PinterestContext';
import { MasonryGrid } from '../components/MasonryGrid';

const TRENDING_SEARCHES = ['japandi', 'algorithms', 'easy dinners', '35mm', 'india', 'minimalist'];

export function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQ = searchParams.get('q') || '';

  const {
    pins,
    allUsers,
    searchHashTable,
    searchHistory,
    addSearchHistory,
    clearSearchHistory,
  } = usePinterest();

  const [query, setQuery] = useState(initialQ);
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [creatorFilter, setCreatorFilter] = useState('All');

  useEffect(() => {
    const qParam = searchParams.get('q');
    if (qParam !== null && qParam !== query) {
      setQuery(qParam);
    }
  }, [searchParams]);

  const allIndexedKeys = useMemo(() => searchHashTable.getAllKeys(), [searchHashTable]);

  const suggestions = useMemo(() => {
    const clean = query.trim().toLowerCase();
    if (!clean) return ['minimalist', 'architecture', 'sourdough', 'ceramics', 'keyboard', 'stack'];
    return allIndexedKeys.filter((k) => k.includes(clean) && k !== clean).slice(0, 8);
  }, [query, allIndexedKeys]);

  const searchResult = useMemo(() => {
    const trimmed = query.trim();
    if (!trimmed) {
      let base = [...pins];
      if (categoryFilter !== 'All') base = base.filter((p) => p.category === categoryFilter);
      if (creatorFilter !== 'All') base = base.filter((p) => p.creatorId === creatorFilter);
      return { pins: base, lookups: [], matchedKeys: [], usedHashTable: false };
    }

    const { pinIds, lookups, matchedKeys } = searchHashTable.smartSearchPins(trimmed);
    const pinMap = new Map(pins.map((p) => [p.id, p]));
    let matchedPins = pinIds.map((id) => pinMap.get(id)).filter(Boolean);

    if (categoryFilter !== 'All') {
      matchedPins = matchedPins.filter((p) => p.category === categoryFilter);
    }
    if (creatorFilter !== 'All') {
      matchedPins = matchedPins.filter((p) => p.creatorId === creatorFilter);
    }

    return {
      pins: matchedPins,
      lookups,
      matchedKeys,
      usedHashTable: true,
    };
  }, [query, categoryFilter, creatorFilter, pins, searchHashTable]);

  const applySearch = (term) => {
    setQuery(term);
    if (term.trim()) {
      addSearchHistory(term.trim());
      setSearchParams({ q: term.trim() });
    } else {
      setSearchParams({});
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div className="page-header" style={{ marginBottom: 0 }}>
        <div>
          <h1 className="page-title">Search Pins</h1>
          <p className="page-subtitle">
            Powered by our Hash Table keyword index (<span className="mono">O(1)</span> average lookup).
          </p>
        </div>
      </div>

      <div className="surface-card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            applySearch(query);
          }}
          style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}
        >
          <div style={{ position: 'relative', flex: '1 1 280px' }}>
            <Search
              size={18}
              style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}
            />
            <input
              type="text"
              className="input-field"
              style={{ paddingLeft: 42, paddingRight: 38, borderRadius: 999 }}
              placeholder="Search keywords, tags, categories, or creators..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            {query && (
              <button
                type="button"
                onClick={() => applySearch('')}
                style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}
                aria-label="Clear search"
              >
                <X size={16} />
              </button>
            )}
          </div>

          <select
            className="select-field"
            style={{ width: 'auto', minWidth: 165, borderRadius: 999 }}
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            aria-label="Filter by category"
          >
            <option value="All">All Categories</option>
            {CATEGORIES.map((c) => (
              <option key={c.name} value={c.name}>
                {c.name}
              </option>
            ))}
          </select>

          <select
            className="select-field"
            style={{ width: 'auto', minWidth: 175, borderRadius: 999 }}
            value={creatorFilter}
            onChange={(e) => setCreatorFilter(e.target.value)}
            aria-label="Filter by creator"
          >
            <option value="All">All Creators</option>
            {allUsers.map((u) => (
              <option key={u.id} value={u.id}>
                {u.name}
              </option>
            ))}
          </select>

          <button type="submit" className="btn btn-primary">
            Search
          </button>
        </form>

        {/* Trending Searches & Suggestions & Recent */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
            <span style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--text-muted)', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
              <Flame size={13} color="#E60023" /> Trending:
            </span>
            {TRENDING_SEARCHES.map((t) => (
              <button key={t} type="button" className="tag-badge red-badge" onClick={() => applySearch(t)}>
                {t}
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
            <span style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--text-muted)', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
              <Hash size={13} /> Suggestions:
            </span>
            {suggestions.map((s) => (
              <button key={s} type="button" className="tag-badge" onClick={() => applySearch(s)}>
                {s}
              </button>
            ))}
          </div>
        </div>

        {searchHistory.length > 0 && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
            <span style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--text-muted)', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
              <Clock size={13} /> Recent:
            </span>
            {searchHistory.map((h) => (
              <button key={h} type="button" className="tag-badge" onClick={() => applySearch(h)}>
                {h}
              </button>
            ))}
            <button type="button" className="btn btn-sm btn-ghost" onClick={clearSearchHistory}>
              <Trash2 size={13} /> Clear
            </button>
          </div>
        )}

        {searchResult.usedHashTable && (
          <div
            className="mono"
            style={{
              padding: 10,
              borderRadius: 12,
              background: 'var(--bg-secondary)',
              fontSize: 12,
              display: 'flex',
              flexWrap: 'wrap',
              gap: 10,
            }}
          >
            <strong style={{ color: 'var(--brand-red)' }}>HashTable Lookup:</strong>
            {searchResult.lookups.map((l, idx) => (
              <span key={idx}>
                hash("{l.key}") → Bucket[{l.bucketIndex}] ({l.probes} probe{l.probes === 1 ? '' : 's'}, {l.found ? 'HIT' : 'PREFIX'})
              </span>
            ))}
          </div>
        )}
      </div>

      {searchResult.pins.length > 0 ? (
        <div>
          <div style={{ marginBottom: 14, fontWeight: 700, fontSize: 15 }}>
            {searchResult.pins.length} Pin{searchResult.pins.length === 1 ? '' : 's'} found
          </div>
          <MasonryGrid pins={searchResult.pins} />
        </div>
      ) : (
        <div className="surface-card" style={{ textAlign: 'center', padding: 48 }}>
          <h3 style={{ fontSize: 20, fontWeight: 700, marginBottom: 6 }}>No Pins matched</h3>
          <p className="page-subtitle" style={{ marginBottom: 16 }}>
            Try another keyword or clear your category/creator filters.
          </p>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              setCategoryFilter('All');
              setCreatorFilter('All');
              applySearch('');
            }}
          >
            Reset Search
          </button>
        </div>
      )}
    </div>
  );
}
