import React, { useState } from 'react';
import { Moon, RotateCcw, Sun } from 'lucide-react';
import { CATEGORIES } from '../data/seedData';
import { usePinterest } from '../context/PinterestContext';

export function SettingsPage() {
  const {
    theme,
    setTheme,
    currentUser,
    updateCurrentUserProfile,
    pins,
    boards,
    graph,
    searchHashTable,
    undoStack,
    resetDemoData,
  } = usePinterest();

  const [confirmReset, setConfirmReset] = useState(false);

  const toggleInterest = (categoryName) => {
    const current = currentUser.interests || [];
    const next = current.includes(categoryName)
      ? current.filter((i) => i !== categoryName)
      : [...current, categoryName];
    updateCurrentUserProfile({ interests: next });
  };

  const htStats = searchHashTable.display();
  const graphStats = graph.display();

  return (
    <div style={{ maxWidth: 880, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div className="page-header" style={{ marginBottom: 0 }}>
        <div>
          <h1 className="page-title">Settings</h1>
          <p className="page-subtitle">
            Manage theme appearance, feed interests, and LocalStorage persistence.
          </p>
        </div>
      </div>

      <div className="surface-card" style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 14 }}>
        <div>
          <h2 style={{ fontSize: 17, fontWeight: 700 }}>Theme</h2>
          <p style={{ fontSize: 13.5, color: 'var(--text-secondary)' }}>
            Switch between Pinterest clean white Light Mode and Dark Mode.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button
            type="button"
            className={`btn btn-sm ${theme === 'light' ? 'btn-dark' : 'btn-secondary'}`}
            onClick={() => setTheme('light')}
          >
            <Sun size={15} /> Light
          </button>
          <button
            type="button"
            className={`btn btn-sm ${theme === 'dark' ? 'btn-dark' : 'btn-secondary'}`}
            onClick={() => setTheme('dark')}
          >
            <Moon size={15} /> Dark
          </button>
        </div>
      </div>

      <div className="surface-card">
        <h2 style={{ fontSize: 17, fontWeight: 700, marginBottom: 6 }}>
          Feed Recommendation Interests
        </h2>
        <p style={{ fontSize: 13.5, color: 'var(--text-secondary)', marginBottom: 14 }}>
          Used by the Max Priority Queue to boost relevance scores on Home and Trending.
        </p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {CATEGORIES.map((c) => {
            const active = (currentUser.interests || []).includes(c.name);
            return (
              <button
                key={c.name}
                type="button"
                className={`pill ${active ? 'active' : ''}`}
                style={{ border: '1px solid var(--border-subtle)' }}
                onClick={() => toggleInterest(c.name)}
              >
                {c.name}
              </button>
            );
          })}
        </div>
      </div>

      <div className="surface-card">
        <h2 style={{ fontSize: 17, fontWeight: 700, marginBottom: 12 }}>
          Live Data Structures State
        </h2>
        <div className="grid-4">
          <div style={{ padding: 14, borderRadius: 14, background: 'var(--bg-secondary)' }}>
            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>HashTable Keys</div>
            <div style={{ fontSize: 22, fontWeight: 700 }}>{htStats.totalKeys}</div>
          </div>
          <div style={{ padding: 14, borderRadius: 14, background: 'var(--bg-secondary)' }}>
            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Undo Stack Size</div>
            <div style={{ fontSize: 22, fontWeight: 700 }}>{undoStack.size()}</div>
          </div>
          <div style={{ padding: 14, borderRadius: 14, background: 'var(--bg-secondary)' }}>
            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Graph Edges</div>
            <div style={{ fontSize: 22, fontWeight: 700 }}>{graphStats.edgeCount}</div>
          </div>
          <div style={{ padding: 14, borderRadius: 14, background: 'var(--bg-secondary)' }}>
            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Heap Pins / Boards</div>
            <div style={{ fontSize: 22, fontWeight: 700 }}>{pins.length} / {boards.length}</div>
          </div>
        </div>
      </div>

      <div
        className="surface-card"
        style={{
          borderColor: 'rgba(230, 0, 35, 0.3)',
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 14,
        }}
      >
        <div>
          <h2 style={{ fontSize: 17, fontWeight: 700, color: 'var(--brand-red)' }}>
            Reset Demo Data
          </h2>
          <p style={{ fontSize: 13.5, color: 'var(--text-secondary)' }}>
            Restore sample Pins, Boards, Graph connections, and clear Undo Stack in LocalStorage.
          </p>
        </div>
        {!confirmReset ? (
          <button type="button" className="btn btn-primary" onClick={() => setConfirmReset(true)}>
            <RotateCcw size={15} /> Reset Data
          </button>
        ) : (
          <div style={{ display: 'flex', gap: 8 }}>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                resetDemoData();
                setConfirmReset(false);
              }}
            >
              Confirm Reset
            </button>
            <button type="button" className="btn btn-secondary" onClick={() => setConfirmReset(false)}>
              Cancel
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
