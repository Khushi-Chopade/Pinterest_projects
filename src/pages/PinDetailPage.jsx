import React, { useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Bookmark,
  Eye,
  Heart,
  Link2,
  NotebookPen,
  Tag,
  Trash2,
  UserCheck,
  UserPlus,
} from 'lucide-react';
import { usePinterest } from '../context/PinterestContext';
import { SmartImage } from '../components/SmartImage';
import { MasonryGrid } from '../components/MasonryGrid';

export function PinDetailPage() {
  const { pinId } = useParams();
  const navigate = useNavigate();

  const {
    pins,
    usersMap,
    likedPinIds,
    toggleLikePin,
    boards,
    getBoardsForPin,
    savePinToBoard,
    removePinFromBoard,
    updateSavedPinNote,
    setSaveModalPinId,
    graph,
    currentUserId,
    toggleFollowUser,
    searchHashTable,
    showToast,
  } = usePinterest();

  const pin = useMemo(() => pins.find((p) => p.id === pinId), [pins, pinId]);
  const [quickBoardId, setQuickBoardId] = useState(boards[0]?.boardId || '');
  const [editingBoardId, setEditingBoardId] = useState(null);
  const [noteDraft, setNoteDraft] = useState('');

  const savedInBoards = useMemo(() => {
    if (!pin) return [];
    return getBoardsForPin(pin.id).map((b) => ({
      board: b,
      entry: b.savedPins.find((s) => s.pinId === pin.id),
    }));
  }, [getBoardsForPin, pin]);

  const relatedPins = useMemo(() => {
    if (!pin) return [];
    const q = [pin.category, ...(pin.tags || []).slice(0, 3)].join(' ');
    const { pinIds } = searchHashTable.smartSearchPins(q);
    return pinIds
      .filter((id) => id !== pin.id)
      .map((id) => pins.find((p) => p.id === id))
      .filter(Boolean)
      .slice(0, 10);
  }, [pin, searchHashTable, pins]);

  if (!pin) {
    return (
      <div className="surface-card" style={{ textAlign: 'center', padding: 48 }}>
        <h2 style={{ fontSize: 22, fontWeight: 700, marginBottom: 8 }}>Pin not found</h2>
        <button type="button" className="btn btn-primary" onClick={() => navigate('/')}>
          Back to Home
        </button>
      </div>
    );
  }

  const creator = usersMap.get(pin.creatorId);
  const isLiked = likedPinIds.includes(pin.id);
  const isFollowingCreator =
    creator && creator.id !== currentUserId
      ? graph.isFollowing(currentUserId, creator.id)
      : false;

  return (
    <div style={{ maxWidth: 1120, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 30 }}>
      <div>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => navigate(-1)}
        >
          <ArrowLeft size={16} /> Back
        </button>
      </div>

      {/* Pinterest-style Two-Column Pin Detail Card */}
      <div
        className="surface-card"
        style={{
          padding: 0,
          overflow: 'hidden',
          borderRadius: 28,
          boxShadow: 'var(--shadow-md)',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
        }}
      >
        <div
          style={{
            background: 'var(--bg-secondary)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 20,
          }}
        >
          <SmartImage
            src={pin.imageUrl}
            alt={pin.title}
            category={pin.category}
            style={{
              width: '100%',
              maxHeight: 620,
              objectFit: 'cover',
              borderRadius: 20,
            }}
          />
        </div>

        <div style={{ padding: 28, display: 'flex', flexDirection: 'column', gap: 18 }}>
          {/* Top Action Bar */}
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <button
                type="button"
                className={`btn btn-sm ${isLiked ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => toggleLikePin(pin.id)}
              >
                <Heart size={15} fill={isLiked ? 'currentColor' : 'none'} />
                {pin.likes}
              </button>
              <button
                type="button"
                className="btn btn-sm btn-secondary"
                onClick={() => {
                  if (navigator.clipboard) {
                    navigator.clipboard.writeText(window.location.href);
                  }
                  showToast('Pin link copied to clipboard', 'info');
                }}
                title="Copy link"
              >
                <Link2 size={15} />
              </button>
              <span className="tag-badge">
                <Eye size={13} /> {pin.views}
              </span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <select
                className="select-field"
                style={{ width: 'auto', maxWidth: 170, padding: '8px 12px', borderRadius: 999 }}
                value={quickBoardId}
                onChange={(e) => setQuickBoardId(e.target.value)}
              >
                {boards.map((b) => (
                  <option key={b.boardId} value={b.boardId}>
                    {b.name}
                  </option>
                ))}
              </select>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => savePinToBoard(quickBoardId || boards[0]?.boardId, pin.id)}
              >
                Save
              </button>
            </div>
          </div>

          {/* Title & Description */}
          <div>
            <span className="tag-badge red-badge" style={{ marginBottom: 10 }}>
              {pin.category}
            </span>
            <h1 style={{ fontSize: 28, fontWeight: 700, lineHeight: 1.2, marginBottom: 10 }}>
              {pin.title}
            </h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: 15, lineHeight: 1.6 }}>
              {pin.description}
            </p>
          </div>

          {/* Tags */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {(pin.tags || []).map((tag) => (
              <button
                key={tag}
                type="button"
                className="tag-badge"
                onClick={() => navigate(`/search?q=${encodeURIComponent(tag)}`)}
              >
                <Tag size={11} /> #{tag}
              </button>
            ))}
          </div>

          {/* Creator Info + Follow */}
          {creator && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 12,
                padding: '12px 14px',
                borderRadius: 16,
                background: 'var(--bg-secondary)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <img
                  src={creator.avatar}
                  alt={creator.name}
                  style={{ width: 44, height: 44, borderRadius: '50%' }}
                />
                <div>
                  <div style={{ fontWeight: 700, fontSize: 15 }}>{creator.name}</div>
                  <div style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>
                    {graph.getFollowers(creator.id).length} followers · {creator.role}
                  </div>
                </div>
              </div>

              {creator.id !== currentUserId && (
                <button
                  type="button"
                  className={`btn btn-sm ${isFollowingCreator ? 'btn-dark' : 'btn-secondary'}`}
                  onClick={() => toggleFollowUser(creator.id)}
                >
                  {isFollowingCreator ? (
                    <>
                      <UserCheck size={14} /> Following
                    </>
                  ) : (
                    <>
                      <UserPlus size={14} /> Follow
                    </>
                  )}
                </button>
              )}
            </div>
          )}

          {/* Save with Note Modal Trigger & Saved Boards List */}
          <div style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: 14 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <span style={{ fontWeight: 700, fontSize: 14, display: 'flex', alignItems: 'center', gap: 6 }}>
                <NotebookPen size={15} /> Saved Boards & Personal Notes
              </span>
              <button
                type="button"
                className="btn btn-sm btn-secondary"
                onClick={() => setSaveModalPinId(pin.id)}
              >
                <Bookmark size={14} /> Save with Note
              </button>
            </div>

            {savedInBoards.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {savedInBoards.map(({ board, entry }) => (
                  <div
                    key={board.boardId}
                    style={{
                      padding: 10,
                      borderRadius: 12,
                      background: 'var(--bg-secondary)',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontWeight: 700, fontSize: 13 }}>{board.name}</span>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button
                          type="button"
                          className="btn btn-sm btn-ghost"
                          onClick={() => {
                            setEditingBoardId(board.boardId);
                            setNoteDraft(entry?.note || '');
                          }}
                        >
                          {entry?.note ? 'Edit Note' : '+ Note'}
                        </button>
                        <button
                          type="button"
                          className="btn btn-sm btn-ghost"
                          style={{ color: 'var(--brand-red)' }}
                          onClick={() => removePinFromBoard(board.boardId, pin.id)}
                          title="Unsave from board"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>

                    {editingBoardId === board.boardId ? (
                      <div style={{ display: 'flex', gap: 6, marginTop: 8 }}>
                        <input
                          className="input-field"
                          value={noteDraft}
                          onChange={(e) => setNoteDraft(e.target.value)}
                          placeholder="Write personal note..."
                        />
                        <button
                          type="button"
                          className="btn btn-sm btn-primary"
                          onClick={() => {
                            updateSavedPinNote(board.boardId, pin.id, noteDraft);
                            setEditingBoardId(null);
                          }}
                        >
                          Save
                        </button>
                      </div>
                    ) : (
                      entry?.note && (
                        <div style={{ fontSize: 12.5, color: 'var(--text-secondary)', marginTop: 4 }}>
                          “{entry.note}”
                        </div>
                      )
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                Not saved to any board yet.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Related Ideas Masonry Section */}
      {relatedPins.length > 0 && (
        <section>
          <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 16 }}>
            More like this
          </h2>
          <MasonryGrid pins={relatedPins} />
        </section>
      )}
    </div>
  );
}
