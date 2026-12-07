import React, { useMemo, useState } from 'react';
import {
  Cpu,
  Flame,
  Hash,
  Layers,
  Network,
  Play,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  Undo2,
} from 'lucide-react';
import { HashTable } from '../structures/HashTable';
import { Stack } from '../structures/Stack';
import { PriorityQueue } from '../structures/PriorityQueue';
import { usePinterest } from '../context/PinterestContext';

/* ============================================================================
   1. HASH TABLE LAB
============================================================================ */
function HashTableLab() {
  const { searchHashTable } = usePinterest();
  const [mode, setMode] = useState('sandbox'); // 'sandbox' | 'live'

  const [sandboxTable] = useState(() => {
    const ht = new HashTable(11);
    ht.insert('minimalist', ['pin-1', 'pin-7', 'pin-8']);
    ht.insert('japandi', ['pin-7']);
    ht.insert('algorithms', ['pin-22', 'pin-23']);
    ht.insert('india', ['pin-4']);
    ht.insert('fashion', ['pin-1', 'pin-2', 'pin-3']);
    ht.insert('sourdough', ['pin-10']);
    ht.insert('ceramics', ['pin-16']);
    return ht;
  });
  const [version, setVersion] = useState(0);

  const [keyInput, setKeyInput] = useState('architecture');
  const [valInput, setValInput] = useState('pin-7, pin-9');
  const [searchKey, setSearchKey] = useState('japandi');
  const [lastTrace, setLastTrace] = useState(null);

  const activeTable = mode === 'sandbox' ? sandboxTable : searchHashTable;
  const displayData = useMemo(() => activeTable.display(), [activeTable, version, mode]);
  const hashSteps = useMemo(
    () => activeTable.hashWithSteps(searchKey || keyInput),
    [activeTable, searchKey, keyInput]
  );

  const handleInsert = (e) => {
    e.preventDefault();
    if (!keyInput.trim() || mode !== 'sandbox') return;
    const res = sandboxTable.insert(keyInput.trim(), valInput.trim() || 'pin-id');
    setVersion((v) => v + 1);
    setLastTrace({
      op: `insert("${res.key}", "${valInput.trim() || 'pin-id'}")`,
      output: `Bucket[${res.index}] · ${res.collision ? 'Collision handled via chaining' : 'Inserted cleanly'} (chain length: ${res.chainLength})`,
      bucketIndex: res.index,
    });
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (!searchKey.trim()) return;
    const res = activeTable.searchDetailed(searchKey.trim());
    setLastTrace({
      op: `search("${res.key}")`,
      output: res.found
        ? `HIT at Bucket[${res.bucketIndex}] in ${res.probes} probe(s) → ${JSON.stringify(res.value)}`
        : `MISS at Bucket[${res.bucketIndex}] (${res.probes} probe(s) checked)`,
      bucketIndex: res.bucketIndex,
    });
  };

  const handleDelete = () => {
    if (!searchKey.trim() || mode !== 'sandbox') return;
    const idx = sandboxTable.hash(searchKey.trim());
    const deleted = sandboxTable.delete(searchKey.trim());
    setVersion((v) => v + 1);
    setLastTrace({
      op: `delete("${searchKey.trim().toLowerCase()}")`,
      output: deleted ? `Removed from Bucket[${idx}]` : `Key not found in Bucket[${idx}]`,
      bucketIndex: idx,
    });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div className="surface-card" style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 14 }}>
        <div style={{ maxWidth: 680 }}>
          <h2 style={{ fontSize: 20, fontWeight: 700 }}>
            1. Hash Table — Chaining Smart Pin Search
          </h2>
          <p style={{ fontSize: 13.5, color: 'var(--text-secondary)', marginTop: 4 }}>
            Maps keyword strings to bucket indices using a polynomial rolling hash (<code className="mono">(hash * 31 + charCode) % size</code>)
            and resolves collisions via separate chaining arrays.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
          <span className="tag-badge red-badge">Avg Search/Insert/Delete: O(1)</span>
          <span className="tag-badge">Worst Case: O(n)</span>
        </div>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', gap: 8 }}>
          <button
            type="button"
            className={`pill ${mode === 'sandbox' ? 'active' : ''}`}
            style={{ border: '1px solid var(--border-subtle)' }}
            onClick={() => setMode('sandbox')}
          >
            11-Bucket Interactive Lab
          </button>
          <button
            type="button"
            className={`pill ${mode === 'live' ? 'active' : ''}`}
            style={{ border: '1px solid var(--border-subtle)' }}
            onClick={() => setMode('live')}
          >
            Live Pinterest Index ({searchHashTable.size} Buckets)
          </button>
        </div>
        <div className="mono" style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>
          Keys: <strong>{displayData.totalKeys}</strong> · Used: <strong>{displayData.usedBuckets}/{displayData.size}</strong> ·
          Collisions: <strong>{displayData.collisionCount}</strong> · Load Factor: <strong>{displayData.loadFactor}</strong>
        </div>
      </div>

      <div className="grid-2">
        <form onSubmit={handleInsert} className="surface-card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ fontWeight: 700, fontSize: 14 }}>
            Insert / Update Key {mode === 'live' && '(Switch to 11-Bucket Lab to mutate)'}
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <input
              className="input-field"
              style={{ flex: 1, minWidth: 120 }}
              placeholder="Keyword"
              value={keyInput}
              onChange={(e) => setKeyInput(e.target.value)}
              disabled={mode === 'live'}
            />
            <input
              className="input-field"
              style={{ flex: 1, minWidth: 140 }}
              placeholder="Pin IDs / Value"
              value={valInput}
              onChange={(e) => setValInput(e.target.value)}
              disabled={mode === 'live'}
            />
            <button type="submit" className="btn btn-sm btn-primary" disabled={mode === 'live'}>
              <Plus size={14} /> Insert
            </button>
          </div>
        </form>

        <form onSubmit={handleSearch} className="surface-card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ fontWeight: 700, fontSize: 14 }}>Search / Delete Key</div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <input
              className="input-field"
              style={{ flex: 1, minWidth: 150 }}
              placeholder="Search key..."
              value={searchKey}
              onChange={(e) => setSearchKey(e.target.value)}
            />
            <button type="submit" className="btn btn-sm btn-dark">
              <Search size={14} /> Search
            </button>
            <button
              type="button"
              className="btn btn-sm btn-primary"
              onClick={handleDelete}
              disabled={mode === 'live'}
            >
              <Trash2 size={14} /> Delete
            </button>
          </div>
        </form>
      </div>

      <div className="surface-card" style={{ background: 'var(--bg-secondary)', display: 'flex', flexDirection: 'column', gap: 8 }}>
        <div className="mono" style={{ fontSize: 12.5 }}>
          <strong>Hash Computation</strong> for "{hashSteps.key}": → Bucket[{hashSteps.index}]
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
          {hashSteps.steps.slice(0, 12).map((s, i) => (
            <span key={i} className="mono" style={{ fontSize: 11.5, padding: '3px 8px', borderRadius: 8, background: 'var(--bg-elevated)' }}>
              '{s.char}'({s.code}): ({s.prev}×31+{s.code})%{displayData.size}={s.next}
            </span>
          ))}
        </div>
        {lastTrace && (
          <div className="mono" style={{ fontSize: 12.5, color: 'var(--brand-red)', marginTop: 4 }}>
            Output: {lastTrace.op} ⇒ {lastTrace.output}
          </div>
        )}
      </div>

      <div className="surface-card">
        <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 12 }}>
          Bucket Array Visualization (Separate Chaining)
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: 400, overflowY: 'auto' }}>
          {displayData.buckets
            .filter((b) => mode === 'sandbox' || b.entries.length > 0)
            .map((bucket) => {
              const isActive = lastTrace?.bucketIndex === bucket.index;
              return (
                <div
                  key={bucket.index}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    padding: '8px 12px',
                    borderRadius: 12,
                    background: isActive ? 'var(--brand-red-soft)' : 'var(--bg-secondary)',
                    border: isActive ? '1px solid #E60023' : '1px solid var(--border-subtle)',
                    flexWrap: 'wrap',
                  }}
                >
                  <span className="mono" style={{ minWidth: 74, fontWeight: 700, fontSize: 12 }}>
                    Bucket[{bucket.index}]
                  </span>

                  {bucket.entries.length === 0 ? (
                    <span className="mono" style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                      null
                    </span>
                  ) : (
                    bucket.entries.map((entry, idx) => (
                      <React.Fragment key={entry.key}>
                        <span className="tag-badge mono" style={{ fontSize: 12, background: 'var(--bg-elevated)' }}>
                          {entry.key} →{' '}
                          {Array.isArray(entry.value)
                            ? `[${entry.value.slice(0, 3).join(', ')}${entry.value.length > 3 ? '…' : ''}]`
                            : String(entry.value)}
                        </span>
                        {idx < bucket.entries.length - 1 && (
                          <span className="mono" style={{ color: 'var(--brand-red)', fontWeight: 700 }}>
                            →
                          </span>
                        )}
                      </React.Fragment>
                    ))
                  )}
                </div>
              );
            })}
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   2. STACK LAB (LIFO — UNDO LAST ACTION)
============================================================================ */
function StackLab() {
  const { undoStack, undoLastAction, clearUndoStack } = usePinterest();
  const [mode, setMode] = useState('live'); // 'live' | 'sandbox'

  const [sandboxStack] = useState(() => {
    const s = new Stack();
    s.push({ type: 'LIKE_PIN', label: 'Like Pin: "Warm Japandi Living Room"' });
    s.push({ type: 'SAVE_PIN', label: 'Save Pin: "Spiti Valley" → Dream Travel' });
    s.push({ type: 'FOLLOW_USER', label: 'Follow Aanya Verma' });
    return s;
  });
  const [sandboxVersion, setSandboxVersion] = useState(0);
  const [actionInput, setActionInput] = useState('Like Pin: "Sourdough Boule"');
  const [trace, setTrace] = useState('Stack operates on Last-In, First-Out (LIFO) ordering.');

  const activeStack = mode === 'live' ? undoStack : sandboxStack;
  const itemsTopToBottom = useMemo(
    () => activeStack.display(),
    [activeStack, sandboxVersion]
  );

  const handlePush = (e) => {
    e.preventDefault();
    if (mode !== 'sandbox' || !actionInput.trim()) return;
    sandboxStack.push({ type: 'DEMO_ACTION', label: actionInput.trim() });
    setSandboxVersion((v) => v + 1);
    setTrace(`push("${actionInput.trim()}") → Placed on TOP of Stack in O(1).`);
    setActionInput('');
  };

  const handlePop = () => {
    if (mode === 'live') {
      const popped = undoLastAction();
      setTrace(
        popped
          ? `pop() → Reversed "${popped.label}" and restored previous state in O(1)!`
          : 'isEmpty() === true → Stack is empty!'
      );
      return;
    }
    const popped = sandboxStack.pop();
    setSandboxVersion((v) => v + 1);
    setTrace(
      popped
        ? `pop() → Removed "${popped.label}" from TOP of Stack in O(1).`
        : 'isEmpty() === true → Stack Underflow prevented.'
    );
  };

  const handlePeek = () => {
    const top = activeStack.peek();
    setTrace(
      top
        ? `peek() → Top element is "${top.label}" (O(1), Stack unchanged).`
        : 'peek() → null (isEmpty() === true).'
    );
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div className="surface-card" style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 14 }}>
        <div style={{ maxWidth: 680 }}>
          <h2 style={{ fontSize: 20, fontWeight: 700 }}>
            2. Stack (LIFO) — Undo Last Action Engine
          </h2>
          <p style={{ fontSize: 13.5, color: 'var(--text-secondary)', marginTop: 4 }}>
            Stores every Like, Unlike, Save, Unsave, Follow, and Unfollow action along with its
            previous state snapshot. Clicking <strong>Undo</strong> pops the top action (Last-In,
            First-Out) and restores the previous UI state immediately.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
          <span className="tag-badge red-badge">push / pop / peek / isEmpty: O(1)</span>
          <span className="tag-badge">Principle: LIFO</span>
        </div>
      </div>

      {/* Mode Selector & Stats */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', gap: 8 }}>
          <button
            type="button"
            className={`pill ${mode === 'live' ? 'active' : ''}`}
            style={{ border: '1px solid var(--border-subtle)' }}
            onClick={() => setMode('live')}
          >
            Live Pinterest Undo Stack ({undoStack.size()})
          </button>
          <button
            type="button"
            className={`pill ${mode === 'sandbox' ? 'active' : ''}`}
            style={{ border: '1px solid var(--border-subtle)' }}
            onClick={() => setMode('sandbox')}
          >
            Interactive Sandbox Stack
          </button>
        </div>
        <div className="mono" style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>
          size(): <strong>{activeStack.size()}</strong> · isEmpty(): <strong>{String(activeStack.isEmpty())}</strong>
        </div>
      </div>

      {/* Operations */}
      <div className="surface-card" style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
        {mode === 'sandbox' ? (
          <form onSubmit={handlePush} style={{ display: 'flex', gap: 8, flex: '1 1 280px' }}>
            <input
              className="input-field"
              placeholder="Action label to push()..."
              value={actionInput}
              onChange={(e) => setActionInput(e.target.value)}
            />
            <button type="submit" className="btn btn-sm btn-dark">
              <Plus size={14} /> push()
            </button>
          </form>
        ) : (
          <div style={{ flex: '1 1 260px', fontSize: 13, color: 'var(--text-secondary)' }}>
            Like, Save, or Follow any Pin/Creator across Pinterest to push real actions onto this Stack.
          </div>
        )}

        <button type="button" className="btn btn-sm btn-primary" onClick={handlePop} disabled={activeStack.isEmpty()}>
          <Undo2 size={14} /> {mode === 'live' ? 'pop() & Undo Action' : 'pop()'}
        </button>
        <button type="button" className="btn btn-sm btn-secondary" onClick={handlePeek}>
          peek()
        </button>
        {mode === 'live' && !activeStack.isEmpty() && (
          <button type="button" className="btn btn-sm btn-ghost" onClick={clearUndoStack}>
            Clear Stack
          </button>
        )}
      </div>

      <div className="surface-card mono" style={{ background: 'var(--bg-secondary)', fontSize: 12.5, color: 'var(--brand-red)' }}>
        {trace}
      </div>

      {/* Vertical LIFO Stack Visualization */}
      <div className="grid-2">
        <div className="surface-card">
          <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 14 }}>
            Visual LIFO Stack Container (Top → Bottom)
          </div>
          {itemsTopToBottom.length === 0 ? (
            <div
              style={{
                padding: 36,
                textAlign: 'center',
                border: '2px dashed var(--border-strong)',
                borderRadius: 16,
                color: 'var(--text-muted)',
              }}
            >
              Stack is empty (<code className="mono">isEmpty() === true</code>). Perform a Like, Save, or Follow action!
            </div>
          ) : (
            <div
              style={{
                borderLeft: '3px solid var(--text-primary)',
                borderRight: '3px solid var(--text-primary)',
                borderBottom: '3px solid var(--text-primary)',
                borderRadius: '0 0 16px 16px',
                padding: 14,
                display: 'flex',
                flexDirection: 'column',
                gap: 10,
                background: 'var(--bg-secondary)',
              }}
            >
              {itemsTopToBottom.map((item, idx) => (
                <div
                  key={item.id || idx}
                  style={{
                    padding: '12px 14px',
                    borderRadius: 12,
                    background: idx === 0 ? '#E60023' : 'var(--bg-elevated)',
                    color: idx === 0 ? '#FFFFFF' : 'var(--text-primary)',
                    border: idx === 0 ? 'none' : '1px solid var(--border-subtle)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 10,
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 13.5 }}>{item.label}</div>
                    <div className="mono" style={{ fontSize: 11, opacity: 0.85 }}>
                      type: {item.type}
                    </div>
                  </div>
                  {idx === 0 && (
                    <span
                      className="mono"
                      style={{
                        fontSize: 11,
                        fontWeight: 700,
                        padding: '3px 8px',
                        borderRadius: 999,
                        background: 'rgba(255,255,255,0.22)',
                      }}
                    >
                      TOP (peek)
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="surface-card">
          <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 12 }}>
            stack.display() State Snapshot
          </div>
          <pre
            className="mono"
            style={{
              fontSize: 12,
              lineHeight: 1.55,
              padding: 14,
              borderRadius: 12,
              background: 'var(--bg-secondary)',
              maxHeight: 340,
              overflow: 'auto',
            }}
          >
            {JSON.stringify(itemsTopToBottom, null, 2)}
          </pre>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   3. GRAPH LAB
============================================================================ */
function GraphLab() {
  const { graph, allUsers, currentUserId, toggleFollowUser } = usePinterest();
  const [startUserId, setStartUserId] = useState(currentUserId);
  const [algo, setAlgo] = useState('BFS');
  const [edgeTargetId, setEdgeTargetId] = useState(allUsers[4]?.id || '');

  const graphDisplay = useMemo(() => graph.display(), [graph]);
  const traversal = useMemo(
    () => (algo === 'BFS' ? graph.BFS(startUserId) : graph.DFS(startUserId)),
    [graph, algo, startUserId]
  );

  const visitedSet = useMemo(() => new Set(traversal.visited), [traversal]);
  const traversedEdgeSet = useMemo(
    () => new Set(traversal.edgesTraversed.map((e) => `${e.from}->${e.to}`)),
    [traversal]
  );

  const nodePositions = useMemo(() => {
    const cx = 250;
    const cy = 185;
    const radius = 135;
    const map = new Map();
    graphDisplay.vertices.forEach((u, i) => {
      const angle = (2 * Math.PI * i) / Math.max(1, graphDisplay.vertices.length) - Math.PI / 2;
      map.set(u.id, {
        x: cx + radius * Math.cos(angle),
        y: cy + radius * Math.sin(angle),
        user: u,
      });
    });
    return map;
  }, [graphDisplay.vertices]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div className="surface-card" style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 14 }}>
        <div style={{ maxWidth: 680 }}>
          <h2 style={{ fontSize: 20, fontWeight: 700 }}>
            3. Directed Graph — Adjacency List & BFS/DFS Social Connections
          </h2>
          <p style={{ fontSize: 13.5, color: 'var(--text-secondary)', marginTop: 4 }}>
            Vertices represent users and directed edges (<code className="mono">u → v</code>) represent
            following relationships. BFS discovers 2-hop creator recommendations; DFS explores reachable subgraphs.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
          <span className="tag-badge red-badge">BFS / DFS: O(V + E)</span>
          <span className="tag-badge">V={graphDisplay.vertexCount}, E={graphDisplay.edgeCount}</span>
        </div>
      </div>

      <div className="surface-card" style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
          <select className="select-field" style={{ width: 'auto' }} value={startUserId} onChange={(e) => setStartUserId(e.target.value)}>
            {allUsers.map((u) => (
              <option key={u.id} value={u.id}>
                Start: {u.name}
              </option>
            ))}
          </select>
          <button type="button" className={`pill ${algo === 'BFS' ? 'active' : ''}`} style={{ border: '1px solid var(--border-subtle)' }} onClick={() => setAlgo('BFS')}>
            <Play size={12} style={{ display: 'inline', marginRight: 4 }} /> Run BFS
          </button>
          <button type="button" className={`pill ${algo === 'DFS' ? 'active' : ''}`} style={{ border: '1px solid var(--border-subtle)' }} onClick={() => setAlgo('DFS')}>
            <Play size={12} style={{ display: 'inline', marginRight: 4 }} /> Run DFS
          </button>
        </div>

        <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
          <select className="select-field" style={{ width: 'auto' }} value={edgeTargetId} onChange={(e) => setEdgeTargetId(e.target.value)}>
            {allUsers
              .filter((u) => u.id !== currentUserId)
              .map((u) => (
                <option key={u.id} value={u.id}>
                  Target: {u.name}
                </option>
              ))}
          </select>
          <button
            type="button"
            className="btn btn-sm btn-primary"
            onClick={() => edgeTargetId && toggleFollowUser(edgeTargetId)}
          >
            {graph.isFollowing(currentUserId, edgeTargetId) ? 'Unfollow Edge' : 'Follow Edge'}
          </button>
        </div>
      </div>

      <div className="surface-card mono" style={{ background: 'var(--bg-secondary)', fontSize: 12.5 }}>
        <strong style={{ color: 'var(--brand-red)' }}>{algo} Traversal Output:</strong>{' '}
        {traversal.order
          .map((step) => `${graph.users.get(step.userId)?.name.split(' ')[0]}(d=${step.depth})`)
          .join(' → ')}
      </div>

      <div className="grid-2">
        <div className="surface-card">
          <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 10 }}>
            Visual Graph ({algo} Reachable Edges Highlighted)
          </div>
          <svg viewBox="0 0 500 370" style={{ width: '100%', height: 'auto', background: 'var(--bg-secondary)', borderRadius: 14 }}>
            <defs>
              <marker id="arrow-dim" viewBox="0 0 10 10" refX="22" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
                <path d="M 0 0 L 10 5 L 0 10 z" fill="#9ca3af" />
              </marker>
              <marker id="arrow-active" viewBox="0 0 10 10" refX="22" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 0 L 10 5 L 0 10 z" fill="#E60023" />
              </marker>
            </defs>

            {graphDisplay.edges.map((edge) => {
              const p1 = nodePositions.get(edge.from);
              const p2 = nodePositions.get(edge.to);
              if (!p1 || !p2) return null;
              const active = traversedEdgeSet.has(`${edge.from}->${edge.to}`);
              return (
                <line
                  key={`${edge.from}-${edge.to}`}
                  x1={p1.x}
                  y1={p1.y}
                  x2={p2.x}
                  y2={p2.y}
                  stroke={active ? '#E60023' : 'rgba(140,140,140,0.45)'}
                  strokeWidth={active ? 2.2 : 1.2}
                  markerEnd={active ? 'url(#arrow-active)' : 'url(#arrow-dim)'}
                />
              );
            })}

            {Array.from(nodePositions.values()).map(({ x, y, user }) => {
              const isStart = user.id === startUserId;
              const isVisited = visitedSet.has(user.id);
              return (
                <g key={user.id} style={{ cursor: 'pointer' }} onClick={() => setStartUserId(user.id)}>
                  <circle
                    cx={x}
                    cy={y}
                    r={22}
                    fill={isStart ? '#E60023' : isVisited ? '#111111' : '#6B7280'}
                    stroke="#FFFFFF"
                    strokeWidth="2.5"
                  />
                  <text x={x} y={y + 4} textAnchor="middle" fill="#FFFFFF" fontSize="11" fontWeight="700">
                    {user.name.split(' ')[0]}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        <div className="surface-card">
          <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 10 }}>
            Adjacency List Representation
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {graphDisplay.vertices.map((u) => {
              const targets = graphDisplay.adjacency[u.id] || [];
              return (
                <div
                  key={u.id}
                  className="mono"
                  style={{
                    fontSize: 12,
                    padding: '8px 10px',
                    borderRadius: 10,
                    background: u.id === startUserId ? 'var(--brand-red-soft)' : 'var(--bg-secondary)',
                    border: '1px solid var(--border-subtle)',
                  }}
                >
                  <strong>{u.name.split(' ')[0]}</strong> → [
                  {targets.map((tid) => graph.users.get(tid)?.name.split(' ')[0]).join(', ')}]
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   4. PRIORITY QUEUE (MAX BINARY HEAP) LAB
============================================================================ */
function PriorityQueueLab() {
  const { rankedPins } = usePinterest();

  const [demoHeap, setDemoHeap] = useState(() => {
    const pq = new PriorityQueue();
    rankedPins.slice(0, 7).forEach((item) => {
      pq.insert({
        id: item.id,
        label: item.pin.title.slice(0, 22),
        score: Math.round(item.score),
      });
    });
    return pq;
  });
  const [heapVersion, setHeapVersion] = useState(0);
  const [labelInput, setLabelInput] = useState('Featured Pin');
  const [scoreInput, setScoreInput] = useState('950');
  const [heapLog, setHeapLog] = useState('Max-Heap initialized from top 7 Pinterest Pins.');

  const heapNodes = useMemo(() => demoHeap.display(), [demoHeap, heapVersion]);

  const handleInsert = (e) => {
    e.preventDefault();
    const numericScore = Number(scoreInput);
    if (!labelInput.trim() || Number.isNaN(numericScore)) return;
    demoHeap.insert({
      id: `custom-${Date.now()}`,
      label: labelInput.trim().slice(0, 24),
      score: numericScore,
    });
    setHeapVersion((v) => v + 1);
    setHeapLog(`insert("${labelInput.trim()}", ${numericScore}) → heapifyUp() restored Max-Heap in O(log n).`);
  };

  const handleExtractMax = () => {
    const max = demoHeap.extractMax();
    setHeapVersion((v) => v + 1);
    setHeapLog(
      max
        ? `extractMax() removed "${max.label}" (score ${max.score}) → heapifyDown() in O(log n).`
        : 'Heap is empty!'
    );
  };

  const handlePeek = () => {
    const top = demoHeap.peek();
    setHeapLog(
      top
        ? `peek() → "${top.label}" with highest score ${top.score} in O(1).`
        : 'Heap is empty!'
    );
  };

  const handleResetHeap = () => {
    const pq = new PriorityQueue();
    rankedPins.slice(0, 7).forEach((item) => {
      pq.insert({
        id: item.id,
        label: item.pin.title.slice(0, 22),
        score: Math.round(item.score),
      });
    });
    setDemoHeap(pq);
    setHeapVersion((v) => v + 1);
    setHeapLog('Heap reloaded from live Pinterest Pin scores.');
  };

  const svgPositions = useMemo(() => {
    const width = 620;
    const pos = [];
    heapNodes.slice(0, 15).forEach((node, idx) => {
      const level = Math.floor(Math.log2(idx + 1));
      const posInLevel = idx - (Math.pow(2, level) - 1);
      const nodesAtLevel = Math.pow(2, level);
      const x = ((posInLevel + 0.5) / nodesAtLevel) * width;
      const y = 44 + level * 78;
      pos.push({ x, y, node });
    });
    return pos;
  }, [heapNodes]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div className="surface-card" style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 14 }}>
        <div style={{ maxWidth: 680 }}>
          <h2 style={{ fontSize: 20, fontWeight: 700 }}>
            4. Max Priority Queue — Binary Heap for Trending Pins
          </h2>
          <p style={{ fontSize: 13.5, color: 'var(--text-secondary)', marginTop: 4 }}>
            Maintains a complete binary tree in an array where every parent score ≥ children scores.
            Score = <code className="mono">likes×3 + saves×5 + views×0.2 + relevance</code>.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
          <span className="tag-badge red-badge">Insert / ExtractMax: O(log n)</span>
          <span className="tag-badge">Peek: O(1)</span>
        </div>
      </div>

      <form
        onSubmit={handleInsert}
        className="surface-card"
        style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}
      >
        <input
          className="input-field"
          style={{ flex: '1 1 180px' }}
          placeholder="Pin / Item label"
          value={labelInput}
          onChange={(e) => setLabelInput(e.target.value)}
        />
        <input
          type="number"
          className="input-field"
          style={{ width: 120 }}
          placeholder="Score"
          value={scoreInput}
          onChange={(e) => setScoreInput(e.target.value)}
        />
        <button type="submit" className="btn btn-sm btn-dark">
          <Plus size={14} /> insert()
        </button>
        <button type="button" className="btn btn-sm btn-secondary" onClick={handlePeek}>
          peek()
        </button>
        <button type="button" className="btn btn-sm btn-primary" onClick={handleExtractMax}>
          extractMax()
        </button>
        <button type="button" className="btn btn-sm btn-ghost" onClick={handleResetHeap}>
          <RotateCcw size={14} /> Reload Live Pins
        </button>
      </form>

      <div className="surface-card mono" style={{ background: 'var(--bg-secondary)', fontSize: 12.5, color: 'var(--brand-red)' }}>
        {heapLog}
      </div>

      <div className="grid-2">
        <div className="surface-card">
          <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 10 }}>
            Binary Max-Heap Tree Visualization
          </div>
          {svgPositions.length > 0 ? (
            <svg viewBox="0 0 620 310" style={{ width: '100%', height: 'auto', background: 'var(--bg-secondary)', borderRadius: 14 }}>
              {svgPositions.map(({ x, y, node }) => {
                if (node.parentIndex === null || !svgPositions[node.parentIndex]) return null;
                const parent = svgPositions[node.parentIndex];
                return (
                  <line
                    key={`edge-${node.index}`}
                    x1={parent.x}
                    y1={parent.y}
                    x2={x}
                    y2={y}
                    stroke="#6B7280"
                    strokeOpacity="0.55"
                    strokeWidth="2"
                  />
                );
              })}

              {svgPositions.map(({ x, y, node }) => (
                <g key={`node-${node.index}`}>
                  <circle
                    cx={x}
                    cy={y}
                    r={25}
                    fill={node.index === 0 ? '#E60023' : '#111111'}
                    stroke="#FFFFFF"
                    strokeWidth="2.5"
                  />
                  <text x={x} y={y + 4} textAnchor="middle" fill="#FFFFFF" fontSize="12" fontWeight="800">
                    {node.score}
                  </text>
                  <text x={x} y={y + 39} textAnchor="middle" fill="currentColor" fontSize="10" fontWeight="600">
                    {node.label.slice(0, 14)}
                  </text>
                </g>
              ))}
            </svg>
          ) : (
            <div style={{ padding: 24, color: 'var(--text-muted)' }}>Heap is empty.</div>
          )}
        </div>

        <div className="surface-card">
          <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 10 }}>
            Heap Array Layout (priorityQueue.display())
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: 310, overflowY: 'auto' }}>
            {heapNodes.map((n) => (
              <div
                key={n.id}
                className="mono"
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '8px 12px',
                  borderRadius: 10,
                  fontSize: 12,
                  background: n.index === 0 ? 'var(--brand-red-soft)' : 'var(--bg-secondary)',
                  border: '1px solid var(--border-subtle)',
                }}
              >
                <span>
                  <strong>[{n.index}]</strong> {n.label}
                </span>
                <span className="tag-badge">score: {n.score}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   MAIN DSA LAB PAGE
============================================================================ */
export function DSALabPage() {
  const [activeTab, setActiveTab] = useState('hashtable');

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      <div className="page-header" style={{ marginBottom: 0 }}>
        <div>
          <span className="tag-badge red-badge" style={{ marginBottom: 8 }}>
            <Cpu size={13} /> College Project Demonstration
          </span>
          <h1 className="page-title">DSA Lab — Live Data Structures</h1>
          <p className="page-subtitle">
            Interactive visualizations for Hash Table, Stack, Graph, and Max Priority Queue powering Pinterest.
          </p>
        </div>
      </div>

      <div className="grid-4">
        <button
          type="button"
          className="surface-card"
          style={{
            textAlign: 'left',
            borderColor: activeTab === 'hashtable' ? '#E60023' : undefined,
          }}
          onClick={() => setActiveTab('hashtable')}
        >
          <Hash size={20} color="#E60023" style={{ marginBottom: 8 }} />
          <div style={{ fontWeight: 700, fontSize: 15 }}>Hash Table</div>
          <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Smart Search · O(1) avg</div>
        </button>

        <button
          type="button"
          className="surface-card"
          style={{
            textAlign: 'left',
            borderColor: activeTab === 'stack' ? '#E60023' : undefined,
          }}
          onClick={() => setActiveTab('stack')}
        >
          <Layers size={20} color="#E60023" style={{ marginBottom: 8 }} />
          <div style={{ fontWeight: 700, fontSize: 15 }}>Stack (LIFO)</div>
          <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Undo Last Action · O(1)</div>
        </button>

        <button
          type="button"
          className="surface-card"
          style={{
            textAlign: 'left',
            borderColor: activeTab === 'graph' ? '#E60023' : undefined,
          }}
          onClick={() => setActiveTab('graph')}
        >
          <Network size={20} color="#E60023" style={{ marginBottom: 8 }} />
          <div style={{ fontWeight: 700, fontSize: 15 }}>Graph (Adj. List)</div>
          <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>BFS & DFS · O(V + E)</div>
        </button>

        <button
          type="button"
          className="surface-card"
          style={{
            textAlign: 'left',
            borderColor: activeTab === 'heap' ? '#E60023' : undefined,
          }}
          onClick={() => setActiveTab('heap')}
        >
          <Flame size={20} color="#E60023" style={{ marginBottom: 8 }} />
          <div style={{ fontWeight: 700, fontSize: 15 }}>Max Priority Queue</div>
          <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Binary Heap · O(log n)</div>
        </button>
      </div>

      {activeTab === 'hashtable' && <HashTableLab />}
      {activeTab === 'stack' && <StackLab />}
      {activeTab === 'graph' && <GraphLab />}
      {activeTab === 'heap' && <PriorityQueueLab />}
    </div>
  );
}
