/**
 * PriorityQueue — Max Binary Heap for Trending & Smart Recommendations
 * --------------------------------------------------------------------
 * Time Complexity:
 *   insert(item)  : O(log n)
 *   extractMax()  : O(log n)
 *   peek()        : O(1)
 * Space Complexity: O(n)
 */
export function calculatePinScore(pin, userInterests = []) {
  const likes = Number(pin.likes || 0);
  const saves = Number(pin.saves || 0);
  const views = Number(pin.views || 0);

  const normalizedInterests = userInterests.map((i) => i.toLowerCase());
  const categoryMatch = normalizedInterests.includes(
    String(pin.category || '').toLowerCase()
  )
    ? 20
    : 0;

  const tagMatches = (pin.tags || []).reduce((acc, tag) => {
    return normalizedInterests.includes(String(tag).toLowerCase()) ? acc + 8 : acc;
  }, 0);

  const relevance = categoryMatch + tagMatches;
  const totalScore = Number(
    (likes * 3 + saves * 5 + views * 0.2 + relevance).toFixed(1)
  );

  return {
    totalScore,
    breakdown: {
      likesPoints: likes * 3,
      savesPoints: saves * 5,
      viewsPoints: Number((views * 0.2).toFixed(1)),
      relevancePoints: relevance,
    },
  };
}

export class PriorityQueue {
  constructor() {
    this.heap = [];
  }

  size() {
    return this.heap.length;
  }

  isEmpty() {
    return this.heap.length === 0;
  }

  /**
   * Returns highest-priority item without removing it — O(1).
   */
  peek() {
    return this.heap.length > 0 ? this.heap[0] : null;
  }

  /**
   * Inserts an item with a numeric `score` (or `{ score, ...data }`) — O(log n).
   */
  insert(item) {
    const normalized =
      typeof item === 'number'
        ? { id: `item-${Date.now()}`, label: `Score ${item}`, score: item }
        : { ...item, score: Number(item.score ?? 0) };
    this.heap.push(normalized);
    this.heapifyUp(this.heap.length - 1);
    return normalized;
  }

  /**
   * Moves element at `index` upward until max-heap property is restored.
   */
  heapifyUp(index) {
    let currentIndex = index;
    while (currentIndex > 0) {
      const parentIndex = Math.floor((currentIndex - 1) / 2);
      if (this.heap[parentIndex].score >= this.heap[currentIndex].score) {
        break;
      }
      [this.heap[parentIndex], this.heap[currentIndex]] = [
        this.heap[currentIndex],
        this.heap[parentIndex],
      ];
      currentIndex = parentIndex;
    }
  }

  /**
   * Removes and returns the maximum-score item — O(log n).
   */
  extractMax() {
    if (this.heap.length === 0) return null;
    if (this.heap.length === 1) return this.heap.pop();

    const max = this.heap[0];
    this.heap[0] = this.heap.pop();
    this.heapifyDown(0);
    return max;
  }

  /**
   * Moves element at `index` downward until max-heap property is restored.
   */
  heapifyDown(index) {
    let currentIndex = index;
    const length = this.heap.length;

    while (true) {
      const leftIndex = 2 * currentIndex + 1;
      const rightIndex = 2 * currentIndex + 2;
      let largestIndex = currentIndex;

      if (
        leftIndex < length &&
        this.heap[leftIndex].score > this.heap[largestIndex].score
      ) {
        largestIndex = leftIndex;
      }

      if (
        rightIndex < length &&
        this.heap[rightIndex].score > this.heap[largestIndex].score
      ) {
        largestIndex = rightIndex;
      }

      if (largestIndex === currentIndex) break;

      [this.heap[currentIndex], this.heap[largestIndex]] = [
        this.heap[largestIndex],
        this.heap[currentIndex],
      ];
      currentIndex = largestIndex;
    }
  }

  /**
   * Extracts all elements in descending score order without mutating the live heap.
   */
  getSortedItems() {
    const clone = new PriorityQueue();
    clone.heap = this.heap.map((item) => ({ ...item }));
    const sorted = [];
    while (!clone.isEmpty()) {
      sorted.push(clone.extractMax());
    }
    return sorted;
  }

  /**
   * Returns heap nodes annotated with tree indices for Binary Heap visualization.
   */
  display() {
    return this.heap.map((item, index) => ({
      index,
      parentIndex: index === 0 ? null : Math.floor((index - 1) / 2),
      leftIndex: 2 * index + 1 < this.heap.length ? 2 * index + 1 : null,
      rightIndex: 2 * index + 2 < this.heap.length ? 2 * index + 2 : null,
      level: Math.floor(Math.log2(index + 1)),
      ...item,
    }));
  }
}
