import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { HashTable } from '../structures/HashTable';
import { Stack } from '../structures/Stack';
import { Graph } from '../structures/Graph';
import { PriorityQueue, calculatePinScore } from '../structures/PriorityQueue';
import {
  INITIAL_BOARDS,
  INITIAL_GRAPH_EDGES,
  INITIAL_NOTIFICATIONS,
  INITIAL_PINS,
  INITIAL_TEAM_MEMBERS,
  INITIAL_USERS,
} from '../data/seedData';

const STORAGE_KEY = 'pinterest_dsa_platform_state_v1';
const CURRENT_USER_ID = 'user-1';

const PinterestContext = createContext(null);

function createInitialGraphData() {
  const graph = new Graph();
  INITIAL_USERS.forEach((user) => graph.addUser(user));
  INITIAL_GRAPH_EDGES.forEach(([from, to]) => graph.followUser(from, to));
  return graph.toJSON();
}

function getDefaultPersistedState() {
  return {
    pins: INITIAL_PINS,
    likedPinIds: ['pin-4', 'pin-20', 'pin-22'],
    boards: INITIAL_BOARDS,
    graphData: createInitialGraphData(),
    undoStack: [],
    recentlyViewedIds: ['pin-20', 'pin-7', 'pin-22'],
    searchHistory: ['minimalist', 'japandi', 'easy dinners', 'algorithms'],
    notifications: INITIAL_NOTIFICATIONS,
    teamMembers: INITIAL_TEAM_MEMBERS,
    theme: 'light',
    currentUserId: CURRENT_USER_ID,
  };
}

function loadInitialState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return getDefaultPersistedState();
    const parsed = JSON.parse(raw);
    return {
      ...getDefaultPersistedState(),
      ...parsed,
    };
  } catch {
    return getDefaultPersistedState();
  }
}

function buildSearchHashTable(pins, usersMap) {
  const ht = new HashTable(53);
  for (const pin of pins) {
    const creator = usersMap.get(pin.creatorId);
    const words = [
      pin.category,
      ...(pin.tags || []),
      ...String(pin.title || '')
        .toLowerCase()
        .replace(/[^a-z0-9\s]/g, ' ')
        .split(/\s+/),
      ...String(pin.description || '')
        .toLowerCase()
        .replace(/[^a-z0-9\s]/g, ' ')
        .split(/\s+/),
      ...(creator
        ? [
            ...String(creator.name).toLowerCase().split(/\s+/),
            String(creator.username).toLowerCase().replace('@', ''),
          ]
        : []),
    ].filter((w) => w && w.length >= 2);

    const uniqueKeywords = new Set(words.map((w) => w.toLowerCase()));
    uniqueKeywords.forEach((kw) => ht.indexPinKeyword(kw, pin.id));
  }
  return ht;
}

export function PinterestProvider({ children }) {
  const [state, setState] = useState(loadInitialState);
  const [saveModalPinId, setSaveModalPinId] = useState(null);
  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, type = 'info') => {
    const id = Date.now();
    setToast({ id, message, type });
    setTimeout(() => {
      setToast((prev) => (prev && prev.id === id ? null : prev));
    }, 3200);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors for oversized uploaded data URLs
    }
  }, [state]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', state.theme || 'light');
  }, [state.theme]);

  // 4 Core Data Structures hydrated from state
  const graph = useMemo(() => Graph.fromJSON(state.graphData), [state.graphData]);
  const undoStack = useMemo(() => Stack.fromJSON(state.undoStack), [state.undoStack]);

  const usersMap = useMemo(() => graph.users, [graph]);
  const currentUser = useMemo(
    () => usersMap.get(state.currentUserId) || INITIAL_USERS[0],
    [usersMap, state.currentUserId]
  );

  // 1. Hash Table for Smart Pin Search
  const searchHashTable = useMemo(
    () => buildSearchHashTable(state.pins, usersMap),
    [state.pins, usersMap]
  );

  // 4. Max Priority Queue for Trending Pins & Personalized Recommendations
  const priorityQueue = useMemo(() => {
    const pq = new PriorityQueue();
    const interests = currentUser?.interests || [];
    state.pins.forEach((pin) => {
      const { totalScore, breakdown } = calculatePinScore(pin, interests);
      pq.insert({
        id: pin.id,
        pin,
        score: totalScore,
        breakdown,
      });
    });
    return pq;
  }, [state.pins, currentUser]);

  const rankedPins = useMemo(() => priorityQueue.getSortedItems(), [priorityQueue]);

  // Saved Pin helpers across flat Boards
  const savedPinIdsSet = useMemo(() => {
    const ids = new Set();
    state.boards.forEach((b) => {
      b.savedPins.forEach((entry) => ids.add(entry.pinId));
    });
    return ids;
  }, [state.boards]);

  const getBoardsForPin = useCallback(
    (pinId) => state.boards.filter((b) => b.savedPins.some((s) => s.pinId === pinId)),
    [state.boards]
  );

  const toggleTheme = useCallback(() => {
    setState((prev) => ({
      ...prev,
      theme: prev.theme === 'dark' ? 'light' : 'dark',
    }));
  }, []);

  const setTheme = useCallback((theme) => {
    setState((prev) => ({ ...prev, theme }));
  }, []);

  const recordPinView = useCallback((pinId) => {
    setState((prev) => {
      const nextViewed = [
        pinId,
        ...prev.recentlyViewedIds.filter((id) => id !== pinId),
      ].slice(0, 12);
      return {
        ...prev,
        recentlyViewedIds: nextViewed,
        pins: prev.pins.map((p) =>
          p.id === pinId ? { ...p, views: (p.views || 0) + 1 } : p
        ),
      };
    });
  }, []);

  // LIKE / UNLIKE PIN -> Pushes onto Undo Stack
  const toggleLikePin = useCallback(
    (pinId) => {
      let actionLabel = '';
      setState((prev) => {
        const wasLiked = prev.likedPinIds.includes(pinId);
        const targetPin = prev.pins.find((p) => p.id === pinId);
        const prevLikesCount = targetPin?.likes ?? 0;

        const likedPinIds = wasLiked
          ? prev.likedPinIds.filter((id) => id !== pinId)
          : [...prev.likedPinIds, pinId];

        const pins = prev.pins.map((p) =>
          p.id === pinId
            ? { ...p, likes: Math.max(0, (p.likes || 0) + (wasLiked ? -1 : 1)) }
            : p
        );

        const nextStack = Stack.fromJSON(prev.undoStack);
        actionLabel = wasLiked ? 'Unlike Pin' : 'Like Pin';
        nextStack.push({
          type: wasLiked ? 'UNLIKE_PIN' : 'LIKE_PIN',
          label: `${actionLabel}: "${targetPin?.title || pinId}"`,
          pinId,
          previousState: {
            wasLiked,
            likesCount: prevLikesCount,
          },
        });

        let notifications = prev.notifications;
        if (!wasLiked && targetPin && targetPin.creatorId === prev.currentUserId) {
          notifications = [
            {
              id: `notif-${Date.now()}`,
              type: 'like',
              actorId: prev.currentUserId,
              message: `You liked your Pin "${targetPin.title}"`,
              createdAt: new Date().toISOString(),
              read: false,
            },
            ...prev.notifications,
          ];
        }

        return {
          ...prev,
          likedPinIds,
          pins,
          notifications,
          undoStack: nextStack.toJSON(),
        };
      });
      if (actionLabel) {
        showToast(`${actionLabel} (pushed to Undo Stack)`, 'info');
      }
    },
    [showToast]
  );

  // SAVE PIN TO BOARD -> Pushes onto Undo Stack
  const savePinToBoard = useCallback(
    (boardId, pinId, { note = '', savedByName } = {}) => {
      let outcome = { ok: false, duplicate: false, boardName: '' };
      setState((prev) => {
        const board = prev.boards.find((b) => b.boardId === boardId);
        if (!board) return prev;
        outcome.boardName = board.name;

        const alreadySaved = board.savedPins.some((s) => s.pinId === pinId);
        if (alreadySaved) {
          outcome.duplicate = true;
          return prev;
        }

        const actor = prev.graphData.users.find((u) => u.id === prev.currentUserId);
        const pin = prev.pins.find((p) => p.id === pinId);
        const prevSavesCount = pin?.saves ?? 0;

        const newEntry = {
          pinId,
          note,
          savedBy: savedByName || actor?.name || 'You',
          savedAt: new Date().toISOString(),
        };

        const boards = prev.boards.map((b) =>
          b.boardId === boardId
            ? { ...b, savedPins: [newEntry, ...b.savedPins] }
            : b
        );

        const pins = prev.pins.map((p) =>
          p.id === pinId ? { ...p, saves: (p.saves || 0) + 1 } : p
        );

        const nextStack = Stack.fromJSON(prev.undoStack);
        nextStack.push({
          type: 'SAVE_PIN',
          label: `Save Pin: "${pin?.title || pinId}" → ${board.name}`,
          pinId,
          boardId,
          previousState: {
            savesCount: prevSavesCount,
          },
        });

        outcome.ok = true;
        return {
          ...prev,
          boards,
          pins,
          undoStack: nextStack.toJSON(),
        };
      });

      if (outcome.duplicate) {
        showToast(`Already saved in "${outcome.boardName}"`, 'warning');
      } else if (outcome.ok) {
        showToast(`Saved to "${outcome.boardName}" (pushed to Undo Stack)`, 'success');
      }
      return outcome;
    },
    [showToast]
  );

  // UNSAVE / REMOVE PIN FROM BOARD -> Pushes onto Undo Stack
  const removePinFromBoard = useCallback(
    (boardId, pinId) => {
      let removedBoardName = '';
      setState((prev) => {
        const board = prev.boards.find((b) => b.boardId === boardId);
        if (!board) return prev;
        const removedEntry = board.savedPins.find((s) => s.pinId === pinId);
        if (!removedEntry) return prev;
        removedBoardName = board.name;

        const pin = prev.pins.find((p) => p.id === pinId);
        const prevSavesCount = pin?.saves ?? 0;

        const boards = prev.boards.map((b) =>
          b.boardId === boardId
            ? { ...b, savedPins: b.savedPins.filter((s) => s.pinId !== pinId) }
            : b
        );

        const pins = prev.pins.map((p) =>
          p.id === pinId ? { ...p, saves: Math.max(0, (p.saves || 0) - 1) } : p
        );

        const nextStack = Stack.fromJSON(prev.undoStack);
        nextStack.push({
          type: 'UNSAVE_PIN',
          label: `Unsave Pin: "${pin?.title || pinId}" from ${board.name}`,
          pinId,
          boardId,
          previousState: {
            removedEntry,
            savesCount: prevSavesCount,
          },
        });

        return {
          ...prev,
          boards,
          pins,
          undoStack: nextStack.toJSON(),
        };
      });
      if (removedBoardName) {
        showToast(`Removed from "${removedBoardName}" (pushed to Undo Stack)`, 'info');
      }
    },
    [showToast]
  );

  // FOLLOW / UNFOLLOW USER -> Pushes onto Undo Stack
  const toggleFollowUser = useCallback(
    (targetUserId) => {
      let nowFollowing = false;
      let targetName = '';
      setState((prev) => {
        const nextGraph = Graph.fromJSON(prev.graphData);
        const target = nextGraph.users.get(targetUserId);
        targetName = target?.name || 'Creator';
        const wasFollowing = nextGraph.isFollowing(prev.currentUserId, targetUserId);

        if (wasFollowing) {
          nextGraph.unfollowUser(prev.currentUserId, targetUserId);
          nowFollowing = false;
        } else {
          nextGraph.followUser(prev.currentUserId, targetUserId);
          nowFollowing = true;
        }

        const nextStack = Stack.fromJSON(prev.undoStack);
        nextStack.push({
          type: wasFollowing ? 'UNFOLLOW_USER' : 'FOLLOW_USER',
          label: `${wasFollowing ? 'Unfollow' : 'Follow'} ${targetName}`,
          targetUserId,
          previousState: {
            wasFollowing,
          },
        });

        const notifications = nowFollowing
          ? [
              {
                id: `notif-${Date.now()}`,
                type: 'follow',
                actorId: targetUserId,
                message: `You started following ${targetName}`,
                createdAt: new Date().toISOString(),
                read: false,
              },
              ...prev.notifications,
            ]
          : prev.notifications;

        return {
          ...prev,
          graphData: nextGraph.toJSON(),
          notifications,
          undoStack: nextStack.toJSON(),
        };
      });

      showToast(
        nowFollowing
          ? `Following ${targetName} (pushed to Undo Stack)`
          : `Unfollowed ${targetName} (pushed to Undo Stack)`,
        nowFollowing ? 'success' : 'info'
      );
    },
    [showToast]
  );

  // UNDO LAST ACTION USING STACK.pop()
  const undoLastAction = useCallback(() => {
    let undoneAction = null;
    setState((prev) => {
      const nextStack = Stack.fromJSON(prev.undoStack);
      if (nextStack.isEmpty()) return prev;
      const action = nextStack.pop();
      undoneAction = action;

      if (action.type === 'LIKE_PIN' || action.type === 'UNLIKE_PIN') {
        const { wasLiked, likesCount } = action.previousState;
        const likedPinIds = wasLiked
          ? Array.from(new Set([...prev.likedPinIds, action.pinId]))
          : prev.likedPinIds.filter((id) => id !== action.pinId);
        const pins = prev.pins.map((p) =>
          p.id === action.pinId ? { ...p, likes: likesCount } : p
        );
        return { ...prev, likedPinIds, pins, undoStack: nextStack.toJSON() };
      }

      if (action.type === 'SAVE_PIN') {
        const boards = prev.boards.map((b) =>
          b.boardId === action.boardId
            ? { ...b, savedPins: b.savedPins.filter((s) => s.pinId !== action.pinId) }
            : b
        );
        const pins = prev.pins.map((p) =>
          p.id === action.pinId
            ? { ...p, saves: action.previousState.savesCount }
            : p
        );
        return { ...prev, boards, pins, undoStack: nextStack.toJSON() };
      }

      if (action.type === 'UNSAVE_PIN') {
        const { removedEntry, savesCount } = action.previousState;
        const boards = prev.boards.map((b) => {
          if (b.boardId !== action.boardId) return b;
          const exists = b.savedPins.some((s) => s.pinId === action.pinId);
          return exists ? b : { ...b, savedPins: [removedEntry, ...b.savedPins] };
        });
        const pins = prev.pins.map((p) =>
          p.id === action.pinId ? { ...p, saves: savesCount } : p
        );
        return { ...prev, boards, pins, undoStack: nextStack.toJSON() };
      }

      if (action.type === 'FOLLOW_USER' || action.type === 'UNFOLLOW_USER') {
        const nextGraph = Graph.fromJSON(prev.graphData);
        if (action.previousState.wasFollowing) {
          nextGraph.followUser(prev.currentUserId, action.targetUserId);
        } else {
          nextGraph.unfollowUser(prev.currentUserId, action.targetUserId);
        }
        return {
          ...prev,
          graphData: nextGraph.toJSON(),
          undoStack: nextStack.toJSON(),
        };
      }

      return { ...prev, undoStack: nextStack.toJSON() };
    });

    if (undoneAction) {
      showToast(`Undid: ${undoneAction.label}`, 'success');
    } else {
      showToast('Nothing to undo — Stack is empty', 'warning');
    }
    return undoneAction;
  }, [showToast]);

  const clearUndoStack = useCallback(() => {
    setState((prev) => ({ ...prev, undoStack: [] }));
    showToast('Cleared Undo Stack', 'info');
  }, [showToast]);

  const createPin = useCallback(
    ({ title, description, category, tags, imageUrl, boardId }) => {
      const newPin = {
        id: `pin-${Date.now()}`,
        title: title.trim(),
        description: description.trim(),
        category,
        tags: tags
          .split(',')
          .map((t) => t.trim().toLowerCase())
          .filter(Boolean),
        imageUrl: imageUrl.trim(),
        creatorId: state.currentUserId,
        likes: 1,
        saves: boardId ? 1 : 0,
        views: 1,
        createdAt: new Date().toISOString(),
      };

      setState((prev) => {
        const actor = prev.graphData.users.find((u) => u.id === prev.currentUserId);
        const boards = boardId
          ? prev.boards.map((b) =>
              b.boardId === boardId
                ? {
                    ...b,
                    savedPins: [
                      {
                        pinId: newPin.id,
                        note: '',
                        savedBy: actor?.name || 'You',
                        savedAt: new Date().toISOString(),
                      },
                      ...b.savedPins,
                    ],
                  }
                : b
            )
          : prev.boards;
        return {
          ...prev,
          pins: [newPin, ...prev.pins],
          boards,
        };
      });

      showToast(`Published "${newPin.title}" and indexed in Hash Table!`, 'success');
      return newPin;
    },
    [state.currentUserId, showToast]
  );

  const updateSavedPinNote = useCallback(
    (boardId, pinId, note) => {
      setState((prev) => ({
        ...prev,
        boards: prev.boards.map((b) =>
          b.boardId === boardId
            ? {
                ...b,
                savedPins: b.savedPins.map((s) =>
                  s.pinId === pinId ? { ...s, note } : s
                ),
              }
            : b
        ),
      }));
      showToast('Personal note saved', 'success');
    },
    [showToast]
  );

  const addBoard = useCallback(
    ({ name, description = '', coverImage = '', visibility = 'public', isCollaborative = false }) => {
      const newBoard = {
        boardId: `board-${Date.now()}`,
        name: name.trim(),
        description: description.trim(),
        coverImage:
          coverImage.trim() || 'https://picsum.photos/seed/pin-board-default/600/450',
        visibility,
        isCollaborative,
        contributors: isCollaborative ? ['user-1', 'user-2', 'user-3', 'user-4'] : ['user-1'],
        savedPins: [],
      };
      setState((prev) => ({
        ...prev,
        boards: [newBoard, ...prev.boards],
      }));
      showToast(`Created board "${newBoard.name}"`, 'success');
      return newBoard;
    },
    [showToast]
  );

  const updateBoard = useCallback(
    (boardId, updates) => {
      setState((prev) => ({
        ...prev,
        boards: prev.boards.map((b) =>
          b.boardId === boardId ? { ...b, ...updates } : b
        ),
      }));
      showToast('Board updated', 'success');
    },
    [showToast]
  );

  const deleteBoard = useCallback(
    (boardId) => {
      setState((prev) => ({
        ...prev,
        boards: prev.boards.filter((b) => b.boardId !== boardId),
      }));
      showToast('Board deleted', 'info');
    },
    [showToast]
  );

  const updateCurrentUserProfile = useCallback(
    (updates) => {
      setState((prev) => {
        const nextGraph = Graph.fromJSON(prev.graphData);
        nextGraph.updateUser(prev.currentUserId, updates);
        return { ...prev, graphData: nextGraph.toJSON() };
      });
      showToast('Profile & preferences updated', 'success');
    },
    [showToast]
  );

  const updateTeamMembers = useCallback(
    (teamMembers) => {
      setState((prev) => ({ ...prev, teamMembers }));
      showToast('Team members updated', 'success');
    },
    [showToast]
  );

  const addSearchHistory = useCallback((term) => {
    const clean = String(term || '').trim();
    if (!clean) return;
    setState((prev) => {
      const next = [
        clean,
        ...prev.searchHistory.filter((t) => t.toLowerCase() !== clean.toLowerCase()),
      ].slice(0, 10);
      return { ...prev, searchHistory: next };
    });
  }, []);

  const clearSearchHistory = useCallback(() => {
    setState((prev) => ({ ...prev, searchHistory: [] }));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
  }, []);

  const resetDemoData = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setState(getDefaultPersistedState());
    setSaveModalPinId(null);
    showToast('Demo data reset to defaults', 'success');
  }, [showToast]);

  const value = {
    pins: state.pins,
    likedPinIds: state.likedPinIds,
    boards: state.boards,
    savedPinIdsSet,
    getBoardsForPin,
    recentlyViewedIds: state.recentlyViewedIds,
    searchHistory: state.searchHistory,
    notifications: state.notifications,
    teamMembers: state.teamMembers,
    theme: state.theme,
    currentUser,
    currentUserId: state.currentUserId,
    usersMap,
    allUsers: Array.from(usersMap.values()),
    // 4 Core Data Structures
    searchHashTable,
    undoStack,
    graph,
    priorityQueue,
    rankedPins,
    // Modals & UI
    saveModalPinId,
    setSaveModalPinId,
    toast,
    showToast,
    // Actions
    toggleTheme,
    setTheme,
    recordPinView,
    toggleLikePin,
    savePinToBoard,
    removePinFromBoard,
    toggleFollowUser,
    undoLastAction,
    clearUndoStack,
    createPin,
    updateSavedPinNote,
    addBoard,
    updateBoard,
    deleteBoard,
    updateCurrentUserProfile,
    updateTeamMembers,
    addSearchHistory,
    clearSearchHistory,
    markAllNotificationsRead,
    resetDemoData,
  };

  return (
    <PinterestContext.Provider value={value}>
      {children}
    </PinterestContext.Provider>
  );
}

export function usePinterest() {
  const ctx = useContext(PinterestContext);
  if (!ctx) throw new Error('usePinterest must be used within PinterestProvider');
  return ctx;
}
