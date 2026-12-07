import React, { useMemo, useState } from 'react';
import { BookmarkCheck, Lock, Users, X } from 'lucide-react';
import { usePinterest } from '../context/PinterestContext';
import { SmartImage } from './SmartImage';

export function SaveToBoardModal() {
  const {
    saveModalPinId,
    setSaveModalPinId,
    pins,
    boards,
    savePinToBoard,
    allUsers,
    currentUser,
  } = usePinterest();

  const [note, setNote] = useState('');
  const [selectedBoardId, setSelectedBoardId] = useState('');
  const [saveAsUser, setSaveAsUser] = useState('');

  const pin = useMemo(
    () => pins.find((p) => p.id === saveModalPinId),
    [pins, saveModalPinId]
  );

  if (!saveModalPinId || !pin) return null;

  const activeBoardId = selectedBoardId || boards[0]?.boardId || '';
  const selectedBoard = boards.find((b) => b.boardId === activeBoardId);

  const handleSave = (e) => {
    e.preventDefault();
    if (!activeBoardId) return;
    const result = savePinToBoard(activeBoardId, pin.id, {
      note: note.trim(),
      savedByName: saveAsUser || currentUser.name,
    });
    if (result.ok) {
      setNote('');
      setSaveModalPinId(null);
    }
  };

  return (
    <div className="modal-backdrop" onClick={() => setSaveModalPinId(null)}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className="modal-close-btn"
          onClick={() => setSaveModalPinId(null)}
          aria-label="Close modal"
        >
          <X size={18} />
        </button>

        <h2 style={{ fontSize: 22, fontWeight: 700, marginBottom: 4 }}>
          Save to board
        </h2>
        <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 16 }}>
          Saving pushes an entry onto the Undo Stack so you can undo anytime.
        </p>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            padding: 12,
            borderRadius: 14,
            background: 'var(--bg-secondary)',
            marginBottom: 16,
          }}
        >
          <SmartImage
            src={pin.imageUrl}
            alt={pin.title}
            category={pin.category}
            style={{ width: 62, height: 62, borderRadius: 12, objectFit: 'cover' }}
          />
          <div>
            <div style={{ fontWeight: 700, fontSize: 14 }}>{pin.title}</div>
            <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
              {pin.category}
            </div>
          </div>
        </div>

        <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div>
            <label className="form-label">Select Board</label>
            <select
              className="select-field"
              value={activeBoardId}
              onChange={(e) => setSelectedBoardId(e.target.value)}
            >
              {boards.map((b) => {
                const alreadyInBoard = b.savedPins.some((s) => s.pinId === pin.id);
                return (
                  <option key={b.boardId} value={b.boardId}>
                    {b.name} ({b.savedPins.length} pins)
                    {b.visibility === 'private' ? ' [Private]' : ''}
                    {b.isCollaborative ? ' [Collaborative]' : ''}
                    {alreadyInBoard ? ' ✓ Already saved' : ''}
                  </option>
                );
              })}
            </select>
          </div>

          {selectedBoard && (
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {selectedBoard.visibility === 'private' && (
                <span className="tag-badge">
                  <Lock size={12} /> Private Board
                </span>
              )}
              {selectedBoard.isCollaborative && (
                <span className="tag-badge red-badge">
                  <Users size={12} /> Collaborative Group Board
                </span>
              )}
            </div>
          )}

          {selectedBoard?.isCollaborative && (
            <div>
              <label className="form-label">Save as Group Contributor</label>
              <select
                className="select-field"
                value={saveAsUser || currentUser.name}
                onChange={(e) => setSaveAsUser(e.target.value)}
              >
                {allUsers
                  .filter((u) => selectedBoard.contributors.includes(u.id))
                  .map((u) => (
                    <option key={u.id} value={u.name}>
                      {u.name} ({u.role})
                    </option>
                  ))}
              </select>
            </div>
          )}

          <div>
            <label className="form-label">Personal Note (Optional)</label>
            <textarea
              className="textarea-field"
              rows={3}
              placeholder="Add a personal note or reminder for this Pin..."
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setSaveModalPinId(null)}
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              <BookmarkCheck size={16} /> Save
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
