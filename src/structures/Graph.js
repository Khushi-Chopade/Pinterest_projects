/**
 * Graph — Social Connections Network (Adjacency List)
 * ---------------------------------------------------
 * Vertices: Users
 * Directed Edges: u -> v means user u follows user v
 * Traversal Complexity (BFS / DFS): O(V + E)
 */
export class Graph {
  constructor() {
    this.adjacencyList = new Map(); // userId -> Set<targetUserId>
    this.users = new Map(); // userId -> user profile object
  }

  /**
   * Adds a user vertex to the graph.
   */
  addUser(user) {
    if (!user || !user.id) return false;
    this.users.set(user.id, { ...user });
    if (!this.adjacencyList.has(user.id)) {
      this.adjacencyList.set(user.id, new Set());
    }
    return true;
  }

  /**
   * Updates stored user metadata.
   */
  updateUser(userId, updates) {
    const existing = this.users.get(userId);
    if (!existing) return null;
    const updated = { ...existing, ...updates };
    this.users.set(userId, updated);
    return updated;
  }

  /**
   * Creates a directed edge: followerId follows targetId.
   */
  followUser(followerId, targetId) {
    if (!followerId || !targetId || followerId === targetId) return false;
    if (!this.adjacencyList.has(followerId)) this.adjacencyList.set(followerId, new Set());
    if (!this.adjacencyList.has(targetId)) this.adjacencyList.set(targetId, new Set());
    const following = this.adjacencyList.get(followerId);
    if (following.has(targetId)) return false;
    following.add(targetId);
    return true;
  }

  /**
   * Removes the directed edge followerId -> targetId.
   */
  unfollowUser(followerId, targetId) {
    if (!this.adjacencyList.has(followerId)) return false;
    return this.adjacencyList.get(followerId).delete(targetId);
  }

  /**
   * Checks whether followerId follows targetId.
   */
  isFollowing(followerId, targetId) {
    const following = this.adjacencyList.get(followerId);
    return following ? following.has(targetId) : false;
  }

  /**
   * Returns all user IDs that follow userId (incoming edges).
   */
  getFollowers(userId) {
    const followers = [];
    for (const [candidateId, followingSet] of this.adjacencyList.entries()) {
      if (followingSet.has(userId)) {
        followers.push(candidateId);
      }
    }
    return followers;
  }

  /**
   * Returns all user IDs that userId follows (outgoing edges).
   */
  getFollowing(userId) {
    const following = this.adjacencyList.get(userId);
    return following ? Array.from(following) : [];
  }

  /**
   * Breadth-First Search starting from startUserId.
   * Complexity: O(V + E)
   */
  BFS(startUserId) {
    if (!this.adjacencyList.has(startUserId)) {
      return { order: [], visited: [], edgesTraversed: [] };
    }

    const visited = new Set([startUserId]);
    const queue = [{ userId: startUserId, depth: 0, via: null }];
    const order = [];
    const edgesTraversed = [];

    while (queue.length > 0) {
      const current = queue.shift();
      order.push(current);

      const neighbors = this.getFollowing(current.userId);
      for (const neighborId of neighbors) {
        edgesTraversed.push({ from: current.userId, to: neighborId });
        if (!visited.has(neighborId)) {
          visited.add(neighborId);
          queue.push({
            userId: neighborId,
            depth: current.depth + 1,
            via: current.userId,
          });
        }
      }
    }

    return {
      order,
      visited: order.map((item) => item.userId),
      edgesTraversed,
    };
  }

  /**
   * Depth-First Search starting from startUserId.
   * Complexity: O(V + E)
   */
  DFS(startUserId) {
    if (!this.adjacencyList.has(startUserId)) {
      return { order: [], visited: [], edgesTraversed: [] };
    }

    const visited = new Set();
    const order = [];
    const edgesTraversed = [];

    const explore = (userId, depth, via) => {
      visited.add(userId);
      order.push({ userId, depth, via });

      const neighbors = this.getFollowing(userId);
      for (const neighborId of neighbors) {
        edgesTraversed.push({ from: userId, to: neighborId });
        if (!visited.has(neighborId)) {
          explore(neighborId, depth + 1, userId);
        }
      }
    };

    explore(startUserId, 0, null);
    return {
      order,
      visited: order.map((item) => item.userId),
      edgesTraversed,
    };
  }

  /**
   * Uses BFS 2-hop discovery + shared interest overlap to recommend users to follow.
   */
  getSuggestedUsers(userId) {
    const alreadyFollowing = new Set(this.getFollowing(userId));
    const bfsResult = this.BFS(userId);
    const currentUser = this.users.get(userId);
    const myInterests = new Set((currentUser?.interests || []).map((i) => i.toLowerCase()));

    const depthMap = new Map();
    for (const entry of bfsResult.order) {
      depthMap.set(entry.userId, entry);
    }

    const suggestions = [];
    for (const [candidateId, candidate] of this.users.entries()) {
      if (candidateId === userId || alreadyFollowing.has(candidateId)) continue;

      const bfsEntry = depthMap.get(candidateId);
      const sharedInterests = (candidate.interests || []).filter((i) =>
        myInterests.has(i.toLowerCase())
      );
      const followerCount = this.getFollowers(candidateId).length;

      let reason = 'Popular creator on Pinterest';
      let score = followerCount;

      if (bfsEntry && bfsEntry.depth === 2) {
        const mutualUser = this.users.get(bfsEntry.via);
        reason = `Followed by ${mutualUser?.name || bfsEntry.via}`;
        score += 10;
      } else if (sharedInterests.length > 0) {
        reason = `Shares interest in ${sharedInterests.slice(0, 2).join(' & ')}`;
        score += sharedInterests.length * 4;
      }

      suggestions.push({
        user: candidate,
        reason,
        sharedInterests,
        hopDistance: bfsEntry ? bfsEntry.depth : Infinity,
        followerCount,
        score,
      });
    }

    return suggestions.sort((a, b) => b.score - a.score);
  }

  /**
   * Returns adjacency list & edge list for DSA Lab visualization.
   */
  display() {
    const vertices = Array.from(this.users.values());
    const edges = [];
    const adjacency = {};
    for (const [fromId, set] of this.adjacencyList.entries()) {
      adjacency[fromId] = Array.from(set);
      for (const toId of set) {
        edges.push({ from: fromId, to: toId });
      }
    }
    return {
      vertexCount: vertices.length,
      edgeCount: edges.length,
      vertices,
      edges,
      adjacency,
    };
  }

  toJSON() {
    const adjacency = {};
    for (const [userId, set] of this.adjacencyList.entries()) {
      adjacency[userId] = Array.from(set);
    }
    return {
      users: Array.from(this.users.values()),
      adjacency,
    };
  }

  static fromJSON(json) {
    const graph = new Graph();
    if (!json) return graph;
    (json.users || []).forEach((user) => graph.addUser(user));
    const adjacency = json.adjacency || {};
    Object.entries(adjacency).forEach(([fromId, targets]) => {
      (targets || []).forEach((toId) => graph.followUser(fromId, toId));
    });
    return graph;
  }
}
