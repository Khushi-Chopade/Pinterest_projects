import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Edit3,
  Globe,
  Lock,
  NotebookPen,
  Plus,
  Search,
  Trash2,
  Users,
} from 'lucide-react';
import { usePinterest } from '../context/PinterestContext';
import { SmartImage } from '../components/SmartImage';

export function MyBoardsPage() {
  const {
    boards,
    pins,
    allUsers,
    addBoard,
    updateBoard,
    deleteBoard,
    savePinToBoard,
    removePinFromBoard,
    updateSavedPinNote,
    recordPinView,
  } = usePinterest();

  const navigate = useNavigate();
  const [selectedBoardId, setSelectedBoardId] = useState(boards[0]?.boardId || '');
  const [searchQuery, setSearchQuery] = useState('');
  const [formMode, setFormMode] = useState(null); // 'create' | 'edit' | null
  const [nameInput, setNameInput] = useState('');
  const [descInput, setDescInput] = useState('');
  const [coverInput, setCoverInput] = useState('');
  const [visibilityInput, setVisibilityInput] = useState('public');
  const [collabInput, setCollabInput] = useState(false);

  const [collabContributor, setCollabContributor] = useState('Aanya Verma');
  const [collabPinId, setCollabPinId] = useState(pins[0]?.id || 'pin-1');
  const [editingNotePinId, setEditingNotePinId] = useState(null);
  const [noteInput, setNoteInput] = useState('');

  const pinMap = useMemo(() => new Map(pins.map((p) => [p.id, p])), [pins]);

  const filteredBoards = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return boards;
    return boards.filter(
      (b) =>
        b.name.toLowerCase().includes(q) ||
        (b.description || '').toLowerCase().includes(q)
    );
  }, [boards, searchQuery]);

  const activeBoard = useMemo(
    () => boards.find((b) => b.boardId === selectedBoardId) || boards[0] || null,
    [boards, selectedBoardId]
  );

  const openCreateForm = () => {
    setFormMode('create');
    setNameInput('');
    setDescInput('');
    setCoverInput('https://picsum.photos/seed/pin-board-new/600/450');
    setVisibilityInput('public');
    setCollabInput(false);
  };

  const openEditForm = (board) => {
    setFormMode('edit');
    setNameInput(board.name);
    setDescInput(board.description || '');
    setCoverInput(board.coverImage || '');
    setVisibilityInput(board.visibility || 'public');
    setCollabInput(Boolean(board.isCollaborative));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!nameInput.trim()) return;
    if (formMode === 'create') {
      const created = addBoard({
        name: nameInput,
        description: descInput,
        coverImage: coverInput,
        visibility: visibilityInput,
        isCollaborative: collabInput,
      });
      setSelectedBoardId(created.boardId);
    } else if (formMode === 'edit' && activeBoard) {
      updateBoard(activeBoard.boardId, {
        name: nameInput.trim(),
        description: descInput.trim(),
        coverImage: coverInput.trim(),
        visibility: visibilityInput,
        isCollaborative: collabInput,
        contributors: collabInput ? ['user-1', 'user-2', 'user-3', 'user-4'] : ['user-1'],
      });
    }
    setFormMode(null);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <div className="page-header" style={{ marginBottom: 0 }}>
        <div>
          <h1 className="page-title">Your Boards</h1>
          <p className="page-subtitle">
            Organize saved Pins into public, private, or collaborative group boards.
          </p>
        </div>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
          <div style={{ position: 'relative' }}>
            <Search size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input
              type="text"
              className="input-field"
              style={{ paddingLeft: 34, width: 220, borderRadius: 999 }}
              placeholder="Filter boards..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <button type="button" className="btn btn-primary" onClick={openCreateForm}>
            <Plus size={16} /> Create Board
          </button>
        </div>
      </div>

      {formMode && (
        <form onSubmit={handleSubmit} className="surface-card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <h2 style={{ fontSize: 18, fontWeight: 700 }}>
            {formMode === 'create' ? 'Create new board' : `Edit "${activeBoard?.name}"`}
          </h2>
          <div className="grid-2" style={{ gap: 12 }}>
            <div>
              <label className="form-label">Board Name *</label>
              <input
                className="input-field"
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                placeholder="e.g., Minimalist Architecture"
                required
              />
            </div>
            <div>
              <label className="form-label">Cover Image URL</label>
              <input
                className="input-field"
                value={coverInput}
                onChange={(e) => setCoverInput(e.target.value)}
                placeholder="https://..."
              />
            </div>
          </div>
          <div className="grid-2" style={{ gap: 12 }}>
            <div>
              <label className="form-label">Description</label>
              <input
                className="input-field"
                value={descInput}
                onChange={(e) => setDescInput(e.target.value)}
                placeholder="Describe this board..."
              />
            </div>
            <div>
              <label className="form-label">Board Visibility</label>
              <select
                className="select-field"
                value={visibilityInput}
                onChange={(e) => setVisibilityInput(e.target.value)}
              >
                <option value="public">Public Board</option>
                <option value="private">Private (Secret) Board</option>
              </select>
            </div>
          </div>
          <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13.5, fontWeight: 600 }}>
            <input
              type="checkbox"
              checked={collabInput}
              onChange={(e) => setCollabInput(e.target.checked)}
            />
            Collaborative Group Board (allow team members to pin)
          </label>
          <div style={{ display: 'flex', gap: 8 }}>
            <button type="submit" className="btn btn-sm btn-primary">
              Save Board
            </button>
            <button type="button" className="btn btn-sm btn-secondary" onClick={() => setFormMode(null)}>
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Pinterest-style Boards Grid */}
      <div className="grid-3">
        {filteredBoards.map((board) => {
          const isSelected = activeBoard?.boardId === board.boardId;
          const previewPins = board.savedPins
            .slice(0, 3)
            .map((s) => pinMap.get(s.pinId))
            .filter(Boolean);

          return (
            <div
              key={board.boardId}
              className="surface-card"
              onClick={() => setSelectedBoardId(board.boardId)}
              style={{
                padding: 14,
                cursor: 'pointer',
                border: isSelected ? '2px solid #E60023' : '1px solid var(--border-subtle)',
              }}
            >
              {/* Pinterest 3-slot Board Cover Collage */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '2fr 1fr',
                  gap: 4,
                  height: 155,
                  borderRadius: 16,
                  overflow: 'hidden',
                  marginBottom: 12,
                  background: 'var(--bg-secondary)',
                }}
              >
                <SmartImage
                  src={previewPins[0]?.imageUrl || board.coverImage}
                  alt={board.name}
                  category="Architecture"
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
                <div style={{ display: 'grid', gridTemplateRows: '1fr 1fr', gap: 4 }}>
                  <SmartImage
                    src={previewPins[1]?.imageUrl || board.coverImage}
                    alt={board.name}
                    category="Fashion"
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                  <SmartImage
                    src={previewPins[2]?.imageUrl || board.coverImage}
                    alt={board.name}
                    category="Art"
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                <h3 style={{ fontSize: 17, fontWeight: 700 }}>{board.name}</h3>
                <div style={{ display: 'flex', gap: 5 }}>
                  {board.visibility === 'private' ? (
                    <span className="tag-badge" title="Private board">
                      <Lock size={12} /> Private
                    </span>
                  ) : (
                    <span className="tag-badge" title="Public board">
                      <Globe size={12} /> Public
                    </span>
                  )}
                  {board.isCollaborative && (
                    <span className="tag-badge red-badge" title="Collaborative group board">
                      <Users size={12} /> Group
                    </span>
                  )}
                </div>
              </div>
              <div style={{ fontSize: 12.5, color: 'var(--text-muted)', marginTop: 4 }}>
                {board.savedPins.length} Pin{board.savedPins.length === 1 ? '' : 's'}
              </div>
            </div>
          );
        })}
      </div>

      {/* Selected Board Pins & Actions */}
      {activeBoard && (
        <section className="surface-card" style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
            <div>
              <h2 style={{ fontSize: 22, fontWeight: 700 }}>{activeBoard.name}</h2>
              <p style={{ fontSize: 13.5, color: 'var(--text-secondary)' }}>
                {activeBoard.description || 'Curated Pinterest board.'}
              </p>
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button
                type="button"
                className="btn btn-sm btn-secondary"
                onClick={() => openEditForm(activeBoard)}
              >
                <Edit3 size={14} /> Edit Board
              </button>
              <button
                type="button"
                className="btn btn-sm btn-ghost"
                style={{ color: 'var(--brand-red)' }}
                onClick={() => {
                  deleteBoard(activeBoard.boardId);
                  setSelectedBoardId('');
                }}
              >
                <Trash2 size={14} /> Delete
              </button>
            </div>
          </div>

          {activeBoard.isCollaborative && (
            <div
              style={{
                padding: 14,
                borderRadius: 14,
                background: 'var(--bg-secondary)',
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 10,
              }}
            >
              <div>
                <div style={{ fontWeight: 700, fontSize: 14 }}>Collaborative Group Board</div>
                <div style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>
                  Simulate another group member pinning to "{activeBoard.name}".
                </div>
              </div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <select
                  className="select-field"
                  style={{ width: 'auto' }}
                  value={collabContributor}
                  onChange={(e) => setCollabContributor(e.target.value)}
                >
                  {allUsers.slice(0, 5).map((u) => (
                    <option key={u.id} value={u.name}>
                      {u.name}
                    </option>
                  ))}
                </select>
                <select
                  className="select-field"
                  style={{ width: 'auto', maxWidth: 210 }}
                  value={collabPinId}
                  onChange={(e) => setCollabPinId(e.target.value)}
                >
                  {pins.slice(0, 12).map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.title}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  className="btn btn-sm btn-primary"
                  onClick={() =>
                    savePinToBoard(activeBoard.boardId, collabPinId, {
                      note: `Pinned by ${collabContributor}`,
                      savedByName: collabContributor,
                    })
                  }
                >
                  + Pin to Board
                </button>
              </div>
            </div>
          )}

          {activeBoard.savedPins.length > 0 ? (
            <div className="grid-3">
              {activeBoard.savedPins.map((entry) => {
                const pin = pinMap.get(entry.pinId);
                if (!pin) return null;
                return (
                  <div
                    key={entry.pinId}
                    style={{
                      border: '1px solid var(--border-subtle)',
                      borderRadius: 16,
                      padding: 12,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 10,
                    }}
                  >
                    <div
                      style={{ cursor: 'zoom-in' }}
                      onClick={() => {
                        recordPinView(pin.id);
                        navigate(`/pin/${pin.id}`);
                      }}
                    >
                      <SmartImage
                        src={pin.imageUrl}
                        alt={pin.title}
                        category={pin.category}
                        style={{ width: '100%', height: 185, borderRadius: 12, objectFit: 'cover' }}
                      />
                    </div>
                    <div style={{ fontWeight: 700, fontSize: 14.5 }}>{pin.title}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                      Saved by {entry.savedBy || 'You'}
                    </div>

                    {editingNotePinId === pin.id ? (
                      <div style={{ display: 'flex', gap: 6 }}>
                        <input
                          className="input-field"
                          style={{ padding: '7px 10px', fontSize: 12.5 }}
                          value={noteInput}
                          onChange={(e) => setNoteInput(e.target.value)}
                          placeholder="Personal note..."
                        />
                        <button
                          type="button"
                          className="btn btn-sm btn-primary"
                          onClick={() => {
                            updateSavedPinNote(activeBoard.boardId, pin.id, noteInput);
                            setEditingNotePinId(null);
                          }}
                        >
                          Save
                        </button>
                      </div>
                    ) : (
                      <div style={{ fontSize: 12.5, color: 'var(--text-secondary)', background: 'var(--bg-secondary)', padding: '8px 10px', borderRadius: 10 }}>
                        <NotebookPen size={12} style={{ display: 'inline', marginRight: 5 }} />
                        {entry.note || 'No personal note yet.'}
                      </div>
                    )}

                    <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 'auto' }}>
                      <button
                        type="button"
                        className="btn btn-sm btn-ghost"
                        onClick={() => {
                          setEditingNotePinId(pin.id);
                          setNoteInput(entry.note || '');
                        }}
                      >
                        Edit Note
                      </button>
                      <button
                        type="button"
                        className="btn btn-sm btn-ghost"
                        style={{ color: 'var(--brand-red)' }}
                        onClick={() => removePinFromBoard(activeBoard.boardId, pin.id)}
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div style={{ color: 'var(--text-muted)', fontSize: 14 }}>
              No Pins saved in "{activeBoard.name}" yet.
            </div>
          )}
        </section>
      )}
    </div>
  );
}
