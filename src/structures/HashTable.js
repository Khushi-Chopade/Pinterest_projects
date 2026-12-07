/**
 * HashTable — Smart Search Index with Chaining
 * ---------------------------------------------
 * Average Time Complexity:
 *   insert(key, value) : O(1) average, O(n) worst-case
 *   search(key)        : O(1) average, O(n) worst-case
 *   delete(key)        : O(1) average, O(n) worst-case
 * Space Complexity     : O(n + m) where m = bucket count
 */
export class HashTable {
  constructor(size = 53) {
    this.size = size;
    this.buckets = Array.from({ length: size }, () => []);
  }

  /**
   * Polynomial rolling hash function on normalized lowercase key.
   * Returns an integer bucket index in [0, this.size - 1].
   */
  hash(key) {
    const normalized = String(key).trim().toLowerCase();
    let total = 0;
    const PRIME = 31;
    for (let i = 0; i < normalized.length; i++) {
      const charCode = normalized.charCodeAt(i);
      total = (total * PRIME + charCode) % this.size;
    }
    return total;
  }

  /**
   * Returns hash computation breakdown for educational visualization in DSA Lab.
   */
  hashWithSteps(key) {
    const normalized = String(key).trim().toLowerCase();
    let total = 0;
    const PRIME = 31;
    const steps = [];
    for (let i = 0; i < normalized.length; i++) {
      const char = normalized[i];
      const code = normalized.charCodeAt(i);
      const prev = total;
      total = (total * PRIME + code) % this.size;
      steps.push({ char, code, prev, next: total });
    }
    return { key: normalized, index: total, steps };
  }

  /**
   * Inserts or updates a key-value pair using separate chaining.
   * Returns metadata about bucket index and whether a collision occurred.
   */
  insert(key, value) {
    const normalized = String(key).trim().toLowerCase();
    if (!normalized) return null;

    const index = this.hash(normalized);
    const bucket = this.buckets[index];
    const existingIndex = bucket.findIndex((entry) => entry.key === normalized);

    if (existingIndex !== -1) {
      bucket[existingIndex].value = value;
      return {
        index,
        key: normalized,
        updated: true,
        collision: bucket.length > 1,
        chainLength: bucket.length,
      };
    }

    const hadCollision = bucket.length > 0;
    bucket.push({ key: normalized, value });
    return {
      index,
      key: normalized,
      updated: false,
      collision: hadCollision,
      chainLength: bucket.length,
    };
  }

  /**
   * Indexes a pin ID under a keyword without overwriting existing pin IDs.
   */
  indexPinKeyword(keyword, pinId) {
    const normalized = String(keyword).trim().toLowerCase();
    if (!normalized) return null;
    const existing = this.search(normalized);
    if (Array.isArray(existing)) {
      if (!existing.includes(pinId)) {
        return this.insert(normalized, [...existing, pinId]);
      }
      return { index: this.hash(normalized), key: normalized, updated: false, collision: false };
    }
    return this.insert(normalized, [pinId]);
  }

  /**
   * Searches for an exact key in O(1) average time.
   * Returns the stored value, or null if not found.
   */
  search(key) {
    const normalized = String(key).trim().toLowerCase();
    if (!normalized) return null;
    const index = this.hash(normalized);
    const bucket = this.buckets[index];
    for (let i = 0; i < bucket.length; i++) {
      if (bucket[i].key === normalized) {
        return bucket[i].value;
      }
    }
    return null;
  }

  /**
   * Detailed search returning lookup telemetry (bucket index, probes, chain).
   */
  searchDetailed(key) {
    const normalized = String(key).trim().toLowerCase();
    if (!normalized) {
      return { found: false, key: '', value: null, bucketIndex: -1, probes: 0, chain: [] };
    }
    const bucketIndex = this.hash(normalized);
    const bucket = this.buckets[bucketIndex];
    let probes = 0;
    for (let i = 0; i < bucket.length; i++) {
      probes++;
      if (bucket[i].key === normalized) {
        return {
          found: true,
          key: normalized,
          value: bucket[i].value,
          bucketIndex,
          probes,
          chain: bucket.map((e) => ({ key: e.key, value: e.value })),
        };
      }
    }
    return {
      found: false,
      key: normalized,
      value: null,
      bucketIndex,
      probes,
      chain: bucket.map((e) => ({ key: e.key, value: e.value })),
    };
  }

  /**
   * Multi-word & prefix-assisted search backed by the HashTable buckets.
   * Exact token matches execute O(1) hash lookups first; partial tokens scan keys for autocomplete.
   */
  smartSearchPins(query) {
    const tokens = String(query)
      .trim()
      .toLowerCase()
      .split(/\s+/)
      .filter(Boolean);

    if (tokens.length === 0) {
      return { pinIds: [], lookups: [], matchedKeys: [] };
    }

    const scoreMap = new Map();
    const lookups = [];
    const matchedKeys = new Set();

    for (const token of tokens) {
      const exact = this.searchDetailed(token);
      lookups.push(exact);
      if (exact.found && Array.isArray(exact.value)) {
        matchedKeys.add(exact.key);
        for (const pinId of exact.value) {
          scoreMap.set(pinId, (scoreMap.get(pinId) || 0) + 3);
        }
      }

      // Prefix / substring fallback across indexed keys for responsive UX
      for (let b = 0; b < this.buckets.length; b++) {
        for (const entry of this.buckets[b]) {
          if (entry.key !== token && entry.key.includes(token) && Array.isArray(entry.value)) {
            matchedKeys.add(entry.key);
            for (const pinId of entry.value) {
              scoreMap.set(pinId, (scoreMap.get(pinId) || 0) + 1);
            }
          }
        }
      }
    }

    const pinIds = Array.from(scoreMap.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([id]) => id);

    return {
      pinIds,
      lookups,
      matchedKeys: Array.from(matchedKeys),
    };
  }

  /**
   * Deletes a key from its hashed bucket chain.
   */
  delete(key) {
    const normalized = String(key).trim().toLowerCase();
    if (!normalized) return false;
    const index = this.hash(normalized);
    const bucket = this.buckets[index];
    const entryIndex = bucket.findIndex((entry) => entry.key === normalized);
    if (entryIndex === -1) return false;
    bucket.splice(entryIndex, 1);
    return true;
  }

  /**
   * Returns all indexed keys for autocomplete suggestions.
   */
  getAllKeys() {
    const keys = [];
    for (const bucket of this.buckets) {
      for (const entry of bucket) {
        keys.push(entry.key);
      }
    }
    return keys.sort();
  }

  /**
   * Returns full bucket layout and statistics for DSA Lab visualization.
   */
  display() {
    let totalKeys = 0;
    let usedBuckets = 0;
    let collisionCount = 0;
    const bucketList = this.buckets.map((bucket, index) => {
      if (bucket.length > 0) usedBuckets++;
      if (bucket.length > 1) collisionCount += bucket.length - 1;
      totalKeys += bucket.length;
      return {
        index,
        entries: bucket.map((entry) => ({
          key: entry.key,
          value: entry.value,
        })),
        hasCollision: bucket.length > 1,
      };
    });

    return {
      size: this.size,
      totalKeys,
      usedBuckets,
      collisionCount,
      loadFactor: Number((totalKeys / this.size).toFixed(2)),
      buckets: bucketList,
    };
  }
}
