import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Edit3, FolderKanban, MapPin, Save, Users } from 'lucide-react';
import { CATEGORIES } from '../data/seedData';
import { usePinterest } from '../context/PinterestContext';
import { MasonryGrid } from '../components/MasonryGrid';
import { SmartImage } from '../components/SmartImage';

export function ProfilePage() {
  const {
    currentUser,
    currentUserId,
    pins,
    boards,
    graph,
    usersMap,
    updateCurrentUserProfile,
  } = usePinterest();

  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(currentUser.name);
  const [bio, setBio] = useState(currentUser.bio);
  const [role, setRole] = useState(currentUser.role || '');
  const [location, setLocation] = useState(currentUser.location || '');
  const [interests, setInterests] = useState(currentUser.interests || []);
  const [activeTab, setActiveTab] = useState('created');

  const followers = graph.getFollowers(currentUserId);
  const following = graph.getFollowing(currentUserId);
  const createdPins = useMemo(
    () => pins.filter((p) => p.creatorId === currentUserId),
    [pins, currentUserId]
  );

  const toggleInterest = (catName) => {
    setInterests((prev) =>
      prev.includes(catName) ? prev.filter((i) => i !== catName) : [...prev, catName]
    );
  };

  const handleSaveProfile = (e) => {
    e.preventDefault();
    updateCurrentUserProfile({
      name: name.trim() || currentUser.name,
      bio: bio.trim(),
      role: role.trim(),
      location: location.trim(),
      interests,
    });
    setEditing(false);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <div className="surface-card" style={{ display: 'flex', flexWrap: 'wrap', gap: 22, alignItems: 'center' }}>
        <img
          src={currentUser.avatar}
          alt={currentUser.name}
          style={{ width: 92, height: 92, borderRadius: '50%' }}
        />

        <div style={{ flex: '1 1 280px' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 10, marginBottom: 6 }}>
            <h1 style={{ fontSize: 28, fontWeight: 700 }}>{currentUser.name}</h1>
            <span className="tag-badge">{currentUser.username}</span>
          </div>
          <p style={{ color: 'var(--text-secondary)', fontSize: 14, maxWidth: 660, marginBottom: 10 }}>
            {currentUser.bio}
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14, fontSize: 13, color: 'var(--text-muted)', marginBottom: 10 }}>
            <span><MapPin size={13} style={{ display: 'inline' }} /> {currentUser.location}</span>
            <span><strong>{followers.length}</strong> followers</span>
            <span><strong>{following.length}</strong> following</span>
            <span><strong>{boards.length}</strong> boards</span>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {(currentUser.interests || []).map((i) => (
              <span key={i} className="tag-badge red-badge" style={{ fontSize: 11.5 }}>
                {i}
              </span>
            ))}
          </div>
        </div>

        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => {
            setName(currentUser.name);
            setBio(currentUser.bio);
            setRole(currentUser.role || '');
            setLocation(currentUser.location || '');
            setInterests(currentUser.interests || []);
            setEditing((v) => !v);
          }}
        >
          <Edit3 size={15} /> {editing ? 'Close' : 'Edit profile'}
        </button>
      </div>

      {editing && (
        <form onSubmit={handleSaveProfile} className="surface-card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <h2 style={{ fontSize: 18, fontWeight: 700 }}>Edit profile</h2>
          <div className="grid-3">
            <div>
              <label className="form-label">Name</label>
              <input className="input-field" value={name} onChange={(e) => setName(e.target.value)} required />
            </div>
            <div>
              <label className="form-label">Role</label>
              <input className="input-field" value={role} onChange={(e) => setRole(e.target.value)} />
            </div>
            <div>
              <label className="form-label">Location</label>
              <input className="input-field" value={location} onChange={(e) => setLocation(e.target.value)} />
            </div>
          </div>
          <div>
            <label className="form-label">About</label>
            <textarea className="textarea-field" rows={2} value={bio} onChange={(e) => setBio(e.target.value)} />
          </div>
          <div>
            <label className="form-label">Interests</label>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {CATEGORIES.map((c) => (
                <button
                  key={c.name}
                  type="button"
                  className={`pill ${interests.includes(c.name) ? 'active' : ''}`}
                  onClick={() => toggleInterest(c.name)}
                >
                  {c.name}
                </button>
              ))}
            </div>
          </div>
          <div>
            <button type="submit" className="btn btn-primary">
              <Save size={15} /> Save
            </button>
          </div>
        </form>
      )}

      <div className="pill-bar" style={{ marginBottom: 0 }}>
        <button type="button" className={`pill ${activeTab === 'created' ? 'active' : ''}`} onClick={() => setActiveTab('created')}>
          Created ({createdPins.length})
        </button>
        <button type="button" className={`pill ${activeTab === 'boards' ? 'active' : ''}`} onClick={() => setActiveTab('boards')}>
          Boards ({boards.length})
        </button>
        <button type="button" className={`pill ${activeTab === 'connections' ? 'active' : ''}`} onClick={() => setActiveTab('connections')}>
          Connections ({followers.length + following.length})
        </button>
      </div>

      {activeTab === 'created' && (
        createdPins.length > 0 ? (
          <MasonryGrid pins={createdPins} />
        ) : (
          <div className="surface-card">
            No created Pins yet. <Link to="/create" style={{ color: 'var(--brand-red)', fontWeight: 700 }}>Create Pin →</Link>
          </div>
        )
      )}

      {activeTab === 'boards' && (
        <div className="grid-3">
          {boards.map((b) => (
            <Link key={b.boardId} to="/boards" className="surface-card" style={{ padding: 14 }}>
              <SmartImage
                src={b.coverImage}
                alt={b.name}
                category="Architecture"
                style={{ width: '100%', height: 140, borderRadius: 12, objectFit: 'cover', marginBottom: 10 }}
              />
              <div style={{ fontWeight: 700, fontSize: 15, display: 'flex', alignItems: 'center', gap: 6 }}>
                <FolderKanban size={15} /> {b.name}
              </div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 3 }}>
                {b.savedPins.length} Pins · {b.visibility}
              </div>
            </Link>
          ))}
        </div>
      )}

      {activeTab === 'connections' && (
        <div className="grid-2">
          <div className="surface-card">
            <h3 style={{ fontSize: 17, fontWeight: 700, marginBottom: 12 }}>
              <Users size={15} style={{ display: 'inline', marginRight: 6 }} />
              Followers ({followers.length})
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {followers.map((id) => {
                const u = usersMap.get(id);
                if (!u) return null;
                return (
                  <div key={id} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <img src={u.avatar} alt={u.name} style={{ width: 38, height: 38, borderRadius: '50%' }} />
                    <div>
                      <div style={{ fontWeight: 600, fontSize: 14 }}>{u.name}</div>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{u.username}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="surface-card">
            <h3 style={{ fontSize: 17, fontWeight: 700, marginBottom: 12 }}>
              Following ({following.length})
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {following.map((id) => {
                const u = usersMap.get(id);
                if (!u) return null;
                return (
                  <div key={id} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <img src={u.avatar} alt={u.name} style={{ width: 38, height: 38, borderRadius: '50%' }} />
                    <div>
                      <div style={{ fontWeight: 600, fontSize: 14 }}>{u.name}</div>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{u.username}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
