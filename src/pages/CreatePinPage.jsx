import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, ImagePlus, Upload } from 'lucide-react';
import { CATEGORIES } from '../data/seedData';
import { usePinterest } from '../context/PinterestContext';
import { SmartImage } from '../components/SmartImage';

const SAMPLE_PRESETS = [
  { label: 'Studio Desk', url: 'https://picsum.photos/seed/pin-create-desk/600/780' },
  { label: 'Alpine Peak', url: 'https://picsum.photos/seed/pin-create-peak/600/820' },
  { label: 'Ceramic Vase', url: 'https://picsum.photos/seed/pin-create-clay/600/720' },
];

export function CreatePinPage() {
  const { boards, createPin, currentUser } = usePinterest();
  const navigate = useNavigate();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState(CATEGORIES[0].name);
  const [tags, setTags] = useState('');
  const [imageUrl, setImageUrl] = useState(SAMPLE_PRESETS[0].url);
  const [boardId, setBoardId] = useState(boards[0]?.boardId || '');
  const [errors, setErrors] = useState({});

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setErrors((prev) => ({ ...prev, imageUrl: 'Please select a valid image file.' }));
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setImageUrl(String(reader.result));
      setErrors((prev) => ({ ...prev, imageUrl: undefined }));
    };
    reader.readAsDataURL(file);
  };

  const validate = () => {
    const nextErrors = {};
    if (!title.trim() || title.trim().length < 3) {
      nextErrors.title = 'Enter a Pin title (at least 3 characters).';
    }
    if (!description.trim() || description.trim().length < 8) {
      nextErrors.description = 'Enter a description (at least 8 characters).';
    }
    if (!imageUrl.trim()) {
      nextErrors.imageUrl = 'Provide an image URL or upload an image.';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    createPin({ title, description, category, tags, imageUrl, boardId });
    navigate('/');
  };

  return (
    <div style={{ maxWidth: 980, margin: '0 auto' }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Create Pin</h1>
          <p className="page-subtitle">
            Publish a new Pin to the feed, save it to a board, and index its keywords in the Hash Table.
          </p>
        </div>
      </div>

      <div className="grid-2" style={{ alignItems: 'start' }}>
        <form onSubmit={handleSubmit} className="surface-card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div>
            <label className="form-label">Image URL or Upload *</label>
            <input
              type="text"
              className="input-field"
              placeholder="https://..."
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
            />
            {errors.imageUrl && (
              <div style={{ color: 'var(--brand-red)', fontSize: 12, marginTop: 4 }}>
                {errors.imageUrl}
              </div>
            )}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 10 }}>
              <label className="btn btn-sm btn-secondary" style={{ cursor: 'pointer' }}>
                <Upload size={14} /> Upload Image
                <input type="file" accept="image/*" onChange={handleFileUpload} style={{ display: 'none' }} />
              </label>
              {SAMPLE_PRESETS.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  className="tag-badge"
                  onClick={() => setImageUrl(preset.url)}
                >
                  <ImagePlus size={12} /> {preset.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="form-label">Title *</label>
            <input
              type="text"
              className="input-field"
              placeholder="Add a title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
            {errors.title && <div style={{ color: 'var(--brand-red)', fontSize: 12, marginTop: 4 }}>{errors.title}</div>}
          </div>

          <div>
            <label className="form-label">Description *</label>
            <textarea
              className="textarea-field"
              rows={3}
              placeholder="Tell everyone what your Pin is about"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
            {errors.description && <div style={{ color: 'var(--brand-red)', fontSize: 12, marginTop: 4 }}>{errors.description}</div>}
          </div>

          <div className="grid-2" style={{ gap: 12 }}>
            <div>
              <label className="form-label">Category</label>
              <select className="select-field" value={category} onChange={(e) => setCategory(e.target.value)}>
                {CATEGORIES.map((c) => (
                  <option key={c.name} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="form-label">Board</label>
              <select className="select-field" value={boardId} onChange={(e) => setBoardId(e.target.value)}>
                <option value="">None (Feed only)</option>
                {boards.map((b) => (
                  <option key={b.boardId} value={b.boardId}>
                    {b.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="form-label">Tagged Topics (comma-separated)</label>
            <input
              type="text"
              className="input-field"
              placeholder="minimalist, interior, oak"
              value={tags}
              onChange={(e) => setTags(e.target.value)}
            />
          </div>

          <button type="submit" className="btn btn-primary" style={{ marginTop: 6 }}>
            <CheckCircle2 size={16} /> Publish
          </button>
        </form>

        <div className="surface-card">
          <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 12 }}>Pin Preview</div>
          <div className="pin-card" style={{ marginBottom: 0 }}>
            <div className="pin-media" style={{ cursor: 'default' }}>
              <SmartImage
                src={imageUrl}
                alt={title || 'Pin preview'}
                category={category}
                style={{ width: '100%', maxHeight: 390, objectFit: 'cover' }}
              />
            </div>
            <div className="pin-meta">
              <div className="pin-title">{title || 'Your Pin title'}</div>
              <div className="creator-chip">
                <img src={currentUser.avatar} alt={currentUser.name} className="creator-avatar" />
                <span className="creator-name">{currentUser.name}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
