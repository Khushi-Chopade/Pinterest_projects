import React, { useMemo, useState } from 'react';
import {
  GitBranch,
  MapPin,
  Network,
  UserCheck,
  UserPlus,
  Users,
} from 'lucide-react';
import { usePinterest } from '../context/PinterestContext';

export function CommunityPage() {
  const {
    allUsers,
    usersMap,
    graph,
    currentUser,
    currentUserId,
    toggleFollowUser,
    pins,
  } = usePinterest();

  const [inspectUserId, setInspectUserId] = useState(currentUserId);
  const [traversalMode, setTraversalMode] = useState('BFS');

  const suggestions = useMemo(
    () => graph.getSuggestedUsers(currentUserId),
    [graph, currentUserId]
  );

  const traversalResult = useMemo(() => {
    return traversalMode === 'BFS'
      ? graph.BFS(inspectUserId)
      : graph.DFS(inspectUserId);
  }, [graph, inspectUserId, traversalMode]);

  const inspectedUser = usersMap.get(inspectUserId) || currentUser;
  const inspectedFollowers = graph.getFollowers(inspectedUser.id);
  const inspectedFollowing = graph.getFollowing(inspectedUser.id);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <div className="page-header" style={{ marginBottom: 0 }}>
        <div>
          <h1 className="page-title">Community</h1>
          <p className="page-subtitle">
            Social connections modeled as a directed Graph (<span className="mono">O(V + E)</span> BFS/DFS traversal).
          </p>
        </div>
      </div>

      {/* Suggested Creators */}
      <section>
        <h2 style={{ fontSize: 19, fontWeight: 700, marginBottom: 14 }}>
          Suggested Creators (Graph BFS 2-Hop Discovery)
        </h2>
        {suggestions.length > 0 ? (
          <div className="grid-3">
            {suggestions.slice(0, 6).map(({ user, reason, followerCount }) => (
              <div key={user.id} className="surface-card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <img src={user.avatar} alt={user.name} style={{ width: 46, height: 46, borderRadius: '50%' }} />
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 15 }}>{user.name}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                      {user.username} · {followerCount} followers
                    </div>
                  </div>
                </div>
                <span className="tag-badge red-badge" style={{ alignSelf: 'flex-start' }}>
                  {reason}
                </span>
                <p style={{ fontSize: 13, color: 'var(--text-secondary)', flex: 1 }}>{user.bio}</p>
                <button
                  type="button"
                  className="btn btn-sm btn-primary"
                  onClick={() => toggleFollowUser(user.id)}
                >
                  <UserPlus size={14} /> Follow
                </button>
              </div>
            ))}
          </div>
        ) : (
          <div className="surface-card">You are following all creators in the network.</div>
        )}
      </section>

      {/* Graph Traversal & Connection Explorer */}
      <section className="surface-card" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 12, alignItems: 'center' }}>
          <div>
            <h2 style={{ fontSize: 18, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8 }}>
              <GitBranch size={17} color="#E60023" /> Social Graph Traversal Explorer
            </h2>
            <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
              Inspect followers, following lists, and live BFS / DFS traversal from any user vertex.
            </p>
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <select
              className="select-field"
              style={{ width: 'auto' }}
              value={inspectUserId}
              onChange={(e) => setInspectUserId(e.target.value)}
            >
              {allUsers.map((u) => (
                <option key={u.id} value={u.id}>
                  Inspect: {u.name}
                </option>
              ))}
            </select>
            <button
              type="button"
              className={`pill ${traversalMode === 'BFS' ? 'active' : ''}`}
              onClick={() => setTraversalMode('BFS')}
            >
              BFS
            </button>
            <button
              type="button"
              className={`pill ${traversalMode === 'DFS' ? 'active' : ''}`}
              onClick={() => setTraversalMode('DFS')}
            >
              DFS
            </button>
          </div>
        </div>

        <div className="grid-2">
          <div style={{ padding: 14, borderRadius: 14, background: 'var(--bg-secondary)' }}>
            <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 8 }}>
              Followers ({inspectedFollowers.length})
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {inspectedFollowers.length > 0 ? (
                inspectedFollowers.map((fid) => (
                  <span key={fid} className="tag-badge">
                    {usersMap.get(fid)?.name || fid}
                  </span>
                ))
              ) : (
                <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>No followers</span>
              )}
            </div>
          </div>

          <div style={{ padding: 14, borderRadius: 14, background: 'var(--bg-secondary)' }}>
            <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 8 }}>
              Following ({inspectedFollowing.length})
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {inspectedFollowing.length > 0 ? (
                inspectedFollowing.map((tid) => (
                  <span key={tid} className="tag-badge red-badge">
                    {usersMap.get(tid)?.name || tid}
                  </span>
                ))
              ) : (
                <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>Not following anyone</span>
              )}
            </div>
          </div>
        </div>

        <div style={{ padding: 14, borderRadius: 14, background: 'var(--bg-secondary)' }}>
          <div className="mono" style={{ fontSize: 12.5, fontWeight: 700, marginBottom: 8, color: 'var(--brand-red)' }}>
            {traversalMode}({inspectedUser.name}) Order — O(V + E):
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
            {traversalResult.order.map((step, idx) => (
              <React.Fragment key={step.userId}>
                <span className="tag-badge">
                  {usersMap.get(step.userId)?.name || step.userId} (d={step.depth})
                </span>
                {idx < traversalResult.order.length - 1 && <span>→</span>}
              </React.Fragment>
            ))}
          </div>
        </div>
      </section>

      {/* All Creators */}
      <section>
        <h2 style={{ fontSize: 19, fontWeight: 700, marginBottom: 14, display: 'flex', alignItems: 'center', gap: 8 }}>
          <Users size={18} /> All Creators ({allUsers.length})
        </h2>
        <div className="grid-3">
          {allUsers.map((user) => {
            const followersCount = graph.getFollowers(user.id).length;
            const followingCount = graph.getFollowing(user.id).length;
            const pinCount = pins.filter((p) => p.creatorId === user.id).length;
            const isSelf = user.id === currentUserId;
            const isFollowing = !isSelf && graph.isFollowing(currentUserId, user.id);

            return (
              <div key={user.id} className="surface-card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <img src={user.avatar} alt={user.name} style={{ width: 50, height: 50, borderRadius: '50%' }} />
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 15.5 }}>{user.name}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                      {user.role} · <MapPin size={11} style={{ display: 'inline' }} /> {user.location}
                    </div>
                  </div>
                </div>

                <p style={{ fontSize: 13, color: 'var(--text-secondary)', flex: 1 }}>{user.bio}</p>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {(user.interests || []).map((i) => (
                    <span key={i} className="tag-badge" style={{ fontSize: 11 }}>
                      {i}
                    </span>
                  ))}
                </div>

                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    paddingTop: 10,
                    borderTop: '1px solid var(--border-subtle)',
                    fontSize: 12.5,
                    color: 'var(--text-secondary)',
                  }}
                >
                  <span><strong>{followersCount}</strong> Followers</span>
                  <span><strong>{followingCount}</strong> Following</span>
                  <span><strong>{pinCount}</strong> Pins</span>
                </div>

                <div style={{ display: 'flex', gap: 8 }}>
                  {!isSelf ? (
                    <button
                      type="button"
                      className={`btn btn-sm ${isFollowing ? 'btn-dark' : 'btn-primary'}`}
                      style={{ flex: 1 }}
                      onClick={() => toggleFollowUser(user.id)}
                    >
                      {isFollowing ? (
                        <>
                          <UserCheck size={14} /> Following
                        </>
                      ) : (
                        <>
                          <UserPlus size={14} /> Follow
                        </>
                      )}
                    </button>
                  ) : (
                    <span className="tag-badge" style={{ flex: 1, justifyContent: 'center' }}>
                      Active User
                    </span>
                  )}
                  <button
                    type="button"
                    className="btn btn-sm btn-secondary"
                    onClick={() => setInspectUserId(user.id)}
                  >
                    <Network size={14} /> Graph
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
