/**
 * Stack — LIFO Action History & Undo Engine
 * -----------------------------------------
 * Time Complexity:
 *   push(action) : O(1)
 *   pop()        : O(1)
 *   peek()       : O(1)
 *   isEmpty()    : O(1)
 * Space Complexity: O(n) where n = stored actions
 */
export class Stack {
  constructor(initialItems = []) {
    this.items = Array.isArray(initialItems) ? [...initialItems] : [];
  }

  /**
   * Pushes an action snapshot onto the top of the stack — O(1).
   */
  push(action) {
    if (!action) return this.items.length;
    const entry = {
      id: action.id || `act-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      timestamp: action.timestamp || new Date().toISOString(),
      ...action,
    };
    this.items.push(entry);
    return this.items.length;
  }

  /**
   * Removes and returns the latest action from the top of the stack — O(1).
   */
  pop() {
    if (this.isEmpty()) return null;
    return this.items.pop();
  }

  /**
   * Returns the latest action without removing it — O(1).
   */
  peek() {
    if (this.isEmpty()) return null;
    return this.items[this.items.length - 1];
  }

  /**
   * Returns true if the stack has no actions — O(1).
   */
  isEmpty() {
    return this.items.length === 0;
  }

  /**
   * Returns the current number of actions in the stack — O(1).
   */
  size() {
    return this.items.length;
  }

  /**
   * Clears all stored actions.
   */
  clear() {
    this.items = [];
  }

  /**
   * Returns a top-to-bottom snapshot (newest action first) for UI / DSA Lab display.
   */
  display() {
    return [...this.items].reverse();
  }

  toJSON() {
    return [...this.items];
  }

  static fromJSON(json) {
    return new Stack(Array.isArray(json) ? json : []);
  }
}
