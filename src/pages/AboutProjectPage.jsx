import React, { useState } from 'react';
import {
  Check,
  Code2,
  Cpu,
  Edit3,
  Layers,
  Plus,
  Trash2,
  Users,
} from 'lucide-react';
import { usePinterest } from '../context/PinterestContext';

export function AboutProjectPage() {
  const { teamMembers, updateTeamMembers } = usePinterest();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(teamMembers);

  const handleFieldChange = (id, field, value) => {
    setDraft((prev) =>
      prev.map((m) => (m.id === id ? { ...m, [field]: value } : m))
    );
  };

  const handleAddMember = () => {
    setDraft((prev) => [
      ...prev,
      {
        id: `team-${Date.now()}`,
        name: `Team Member ${prev.length + 1} (Edit Name)`,
        rollNo: 'Roll No. Placeholder',
        role: 'Assigned Module / Contribution',
      },
    ]);
  };

  const handleRemoveMember = (id) => {
    setDraft((prev) => prev.filter((m) => m.id !== id));
  };

  const handleSaveTeam = (e) => {
    e.preventDefault();
    updateTeamMembers(draft);
    setEditing(false);
  };

  return (
    <div style={{ maxWidth: 1040, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 22 }}>
      <div className="page-header" style={{ marginBottom: 0 }}>
        <div>
          <span className="tag-badge red-badge" style={{ marginBottom: 8 }}>
            Group College Project
          </span>
          <h1 className="page-title">Pinterest – Visual Discovery and Data Structures</h1>
          <p className="page-subtitle">
            Academic Data Structures & Full-Stack Web Engineering demonstration built with React and Vite.
          </p>
        </div>
      </div>

      {/* Overview & Objectives */}
      <div className="grid-2">
        <div className="surface-card">
          <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 10 }}>Project Overview</h2>
          <p style={{ fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.65 }}>
            This project recreates Pinterest's clean, responsive visual discovery experience while
            grounding every core user workflow in an explicit JavaScript Data Structure implementation.
            Rather than relying on external paid APIs or static mockups, all search indexing, undo
            state restoration, creator follow networks, and trending pin rankings execute live in the
            browser and persist in LocalStorage.
          </p>
        </div>

        <div className="surface-card">
          <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 10 }}>Project Objectives</h2>
          <ul style={{ paddingLeft: 18, fontSize: 14, color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: 6 }}>
            <li>Deliver a clean Pinterest-style masonry discovery UI with Light and Dark modes.</li>
            <li>Implement four real-world Data Structures in modular JavaScript files.</li>
            <li>Connect each Data Structure directly to interactive user features (Search, Undo, Social Graph, Trending).</li>
            <li>Provide an interactive DSA Lab for live academic viva demonstration and complexity analysis.</li>
          </ul>
        </div>
      </div>

      {/* Four Data Structures */}
      <div className="surface-card">
        <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 14, display: 'flex', alignItems: 'center', gap: 8 }}>
          <Cpu size={18} color="#E60023" /> Four Implemented Data Structures
        </h2>
        <div className="grid-2">
          <div style={{ padding: 14, borderRadius: 14, background: 'var(--bg-secondary)' }}>
            <div style={{ fontWeight: 700, fontSize: 15 }}>1. Hash Table (Chaining) — Smart Pin Search</div>
            <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 4 }}>
              File: <code className="mono">src/structures/HashTable.js</code> · Indexes Pin keywords, categories, tags, and creators using polynomial hashing and chaining buckets. Average lookup: <code className="mono">O(1)</code>.
            </p>
          </div>

          <div style={{ padding: 14, borderRadius: 14, background: 'var(--bg-secondary)' }}>
            <div style={{ fontWeight: 700, fontSize: 15 }}>2. Stack (LIFO) — Undo Last Action</div>
            <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 4 }}>
              File: <code className="mono">src/structures/Stack.js</code> · Records Like, Unlike, Save, Unsave, Follow, and Unfollow snapshots so the Undo button reverses actions in <code className="mono">O(1)</code>.
            </p>
          </div>

          <div style={{ padding: 14, borderRadius: 14, background: 'var(--bg-secondary)' }}>
            <div style={{ fontWeight: 700, fontSize: 15 }}>3. Graph (Adjacency List) — Social Connections</div>
            <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 4 }}>
              File: <code className="mono">src/structures/Graph.js</code> · Models creators as vertices and directed following links as edges, with <code className="mono">O(V + E)</code> BFS & DFS traversal.
            </p>
          </div>

          <div style={{ padding: 14, borderRadius: 14, background: 'var(--bg-secondary)' }}>
            <div style={{ fontWeight: 700, fontSize: 15 }}>4. Priority Queue (Max Binary Heap) — Trending Pins</div>
            <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 4 }}>
              File: <code className="mono">src/structures/PriorityQueue.js</code> · Ranks Pins by weighted engagement and interest relevance in <code className="mono">O(log n)</code> insert/extractMax and <code className="mono">O(1)</code> peek.
            </p>
          </div>
        </div>
      </div>

      {/* Features, Tech Stack & Architecture */}
      <div className="grid-3">
        <div className="surface-card">
          <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 10 }}>Key Features</h3>
          <ul style={{ paddingLeft: 18, fontSize: 13.5, color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: 5 }}>
            <li>Pinterest masonry feed & category tabs</li>
            <li>Dedicated Pin detail page & related ideas</li>
            <li>Public, Private & Collaborative Boards</li>
            <li>Personal notes & duplicate save prevention</li>
            <li>Real-time Undo button (Stack LIFO)</li>
            <li>Recently viewed & Light/Dark mode</li>
          </ul>
        </div>

        <div className="surface-card">
          <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 10, display: 'flex', alignItems: 'center', gap: 6 }}>
            <Code2 size={16} /> Technologies Used
          </h3>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {['React 18', 'Vite', 'React Router', 'JavaScript ES6+', 'HTML5', 'CSS3', 'Lucide Icons', 'LocalStorage API'].map((tech) => (
              <span key={tech} className="tag-badge">
                {tech}
              </span>
            ))}
          </div>
        </div>

        <div className="surface-card">
          <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 10, display: 'flex', alignItems: 'center', gap: 6 }}>
            <Layers size={16} /> Project Architecture
          </h3>
          <pre className="mono" style={{ fontSize: 12, lineHeight: 1.55, color: 'var(--text-secondary)' }}>
{`src/
├── structures/ (HashTable, Stack, Graph, PriorityQueue)
├── context/    (PinterestContext + LocalStorage)
├── data/       (seedData.js)
├── components/ (Layout, PinCard, MasonryGrid, Logo)
└── pages/      (Home, Explore, Search, PinDetail,
                 Boards, Saved, Community, Trending,
                 Profile, DSALab, About, Settings)`}
          </pre>
        </div>
      </div>

      {/* Editable Group Team Members Section (Placeholders only) */}
      <div className="surface-card">
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 12, marginBottom: 14 }}>
          <div>
            <h2 style={{ fontSize: 18, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8 }}>
              <Users size={18} color="#E60023" /> Group Team Members
            </h2>
            <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
              Click "Edit Team Members" to enter your group members' names, roll numbers, and roles.
            </p>
          </div>
          <button
            type="button"
            className="btn btn-sm btn-secondary"
            onClick={() => {
              setDraft(teamMembers);
              setEditing((e) => !e);
            }}
          >
            <Edit3 size={14} /> {editing ? 'Cancel' : 'Edit Team Members'}
          </button>
        </div>

        {!editing ? (
          <div className="grid-2">
            {teamMembers.map((member, index) => (
              <div
                key={member.id}
                style={{
                  padding: 14,
                  borderRadius: 14,
                  background: 'var(--bg-secondary)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 4,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontWeight: 700, fontSize: 15 }}>
                    {index + 1}. {member.name}
                  </span>
                  <span className="tag-badge">{member.rollNo}</span>
                </div>
                <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{member.role}</div>
              </div>
            ))}
          </div>
        ) : (
          <form onSubmit={handleSaveTeam} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {draft.map((member) => (
              <div
                key={member.id}
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 180px 1.2fr auto',
                  gap: 10,
                  alignItems: 'center',
                }}
              >
                <input
                  className="input-field"
                  value={member.name}
                  onChange={(e) => handleFieldChange(member.id, 'name', e.target.value)}
                  placeholder="Member Name"
                />
                <input
                  className="input-field"
                  value={member.rollNo}
                  onChange={(e) => handleFieldChange(member.id, 'rollNo', e.target.value)}
                  placeholder="Roll Number"
                />
                <input
                  className="input-field"
                  value={member.role}
                  onChange={(e) => handleFieldChange(member.id, 'role', e.target.value)}
                  placeholder="Role / Module"
                />
                <button
                  type="button"
                  className="btn btn-sm btn-ghost"
                  style={{ color: 'var(--brand-red)' }}
                  onClick={() => handleRemoveMember(member.id)}
                  title="Remove member"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            ))}

            <div style={{ display: 'flex', gap: 10, marginTop: 4 }}>
              <button type="button" className="btn btn-sm btn-secondary" onClick={handleAddMember}>
                <Plus size={14} /> Add Member
              </button>
              <button type="submit" className="btn btn-sm btn-primary">
                <Check size={14} /> Save Team List
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
