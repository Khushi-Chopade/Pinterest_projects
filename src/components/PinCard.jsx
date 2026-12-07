import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bookmark,
  ExternalLink,
  Heart,
  Link2,
  MoreHorizontal,
  Search,
} from 'lucide-react';
import { usePinterest } from '../context/PinterestContext';
import { SmartImage } from './SmartImage';

export function PinCard({ pin, badgeText = null }) {
  const {
    usersMap,
    likedPinIds,
    savedPinIdsSet,
    toggleLikePin,
    setSaveModalPinId,
    recordPinView,
    showToast,
  } = usePinterest();

  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  const creator = usersMap.get(pin.creatorId);
  const isLiked = likedPinIds.includes(pin.id);
  const isSaved = savedPinIdsSet.has(pin.id);

  const openDetailPage = () => {
    recordPinView(pin.id);
    navigate(`/pin/${pin.id}`);
  };

  return (
    <article className="pin-card">
      <div className="pin-media" onClick={openDetailPage}>
        <SmartImage src={pin.imageUrl} alt={pin.title} category={pin.category} />

        <div className="pin-hover-layer">
          {/* Top-right Save button on hover */}
          <div className="pin-hover-top">
            <div>
              {badgeText && (
                <span
                  style={{
                    fontSize: 11,
                    fontWeight: 700,
                    padding: '5px 10px',
                    borderRadius: 999,
                    background: 'rgba(17, 17, 17, 0.8)',
                    color: '#FFFFFF',
                  }}
                >
                  {badgeText}
                </span>
              )}
            </div>

            <button
              type="button"
              className={`pin-save-btn ${isSaved ? 'saved' : ''}`}
              onClick={(e) => {
                e.stopPropagation();
                setSaveModalPinId(pin.id);
              }}
            >
              {isSaved ? 'Saved' : 'Save'}
            </button>
          </div>

          {/* Bottom-left category chip & bottom-right quick open */}
          <div className="pin-hover-bottom">
            <span
              style={{
                fontSize: 11.5,
                fontWeight: 600,
                padding: '5px 10px',
                borderRadius: 999,
                background: 'rgba(255, 255, 255, 0.92)',
                color: '#111111',
              }}
            >
              {pin.category}
            </span>

            <button
              type="button"
              className="pin-round-action"
              title="Open Pin detail page"
              onClick={(e) => {
                e.stopPropagation();
                openDetailPage();
              }}
            >
              <ExternalLink size={15} />
            </button>
          </div>
        </div>
      </div>

      {/* Card Footer: Title, Creator, Like & Three-Dot Menu */}
      <div className="pin-meta">
        <div className="pin-title-row">
          <h3 className="pin-title" onClick={openDetailPage}>
            {pin.title}
          </h3>
        </div>

        <div className="pin-footer">
          <div className="creator-chip">
            <img
              src={creator?.avatar}
              alt={creator?.name || 'Creator'}
              className="creator-avatar"
            />
            <span className="creator-name">{creator?.name || 'Creator'}</span>
          </div>

          <div className="pin-mini-actions">
            <button
              type="button"
              className={`mini-action-btn ${isLiked ? 'liked' : ''}`}
              onClick={() => toggleLikePin(pin.id)}
              title={isLiked ? 'Unlike Pin' : 'Like Pin'}
            >
              <Heart size={13} fill={isLiked ? 'currentColor' : 'none'} />
              <span>{pin.likes}</span>
            </button>

            <button
              type="button"
              className="mini-action-btn"
              onClick={() => setMenuOpen((o) => !o)}
              aria-label="More Pin options"
              title="More options"
            >
              <MoreHorizontal size={15} />
            </button>

            {menuOpen && (
              <div className="pin-menu-popover">
                <button
                  type="button"
                  className="pin-menu-item"
                  onClick={() => {
                    setMenuOpen(false);
                    setSaveModalPinId(pin.id);
                  }}
                >
                  <Bookmark size={14} /> Save to Board
                </button>
                <button
                  type="button"
                  className="pin-menu-item"
                  onClick={() => {
                    setMenuOpen(false);
                    openDetailPage();
                  }}
                >
                  <ExternalLink size={14} /> Open Pin details
                </button>
                <button
                  type="button"
                  className="pin-menu-item"
                  onClick={() => {
                    setMenuOpen(false);
                    navigate(`/search?q=${encodeURIComponent(pin.category)}`);
                  }}
                >
                  <Search size={14} /> Find similar Pins
                </button>
                <button
                  type="button"
                  className="pin-menu-item"
                  onClick={() => {
                    setMenuOpen(false);
                    if (navigator.clipboard) {
                      navigator.clipboard.writeText(`${window.location.origin}/pin/${pin.id}`);
                    }
                    showToast('Pin link copied to clipboard', 'info');
                  }}
                >
                  <Link2 size={14} /> Copy Pin link
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
