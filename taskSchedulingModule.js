/**
 * Task Scheduling Module (Exportable)
 * 
 * Production-ready implementations of task scheduling algorithms.
 * Recommended: Use greedyTaskScheduling for all production systems.
 */

// ============================================================================
// GREEDY ALGORITHM (RECOMMENDED FOR PRODUCTION)
// ============================================================================

/**
 * Selects maximum non-overlapping tasks using Greedy approach.
 * 
 * Algorithm: Sort by end time, greedily select earliest-ending task
 * Time Complexity: O(n log n)
 * Space Complexity: O(n)
 * Optimal: Yes (for Activity Selection Problem)
 * Scalability: Excellent (handles 1M+ tasks)
 * 
 * @param {Array<{start: number, end: number}>} tasks - Array of task objects
 * @returns {Array<{start: number, end: number}>} - Selected non-overlapping tasks
 * 
 * @example
 * const tasks = [
 *   { start: 1, end: 3 },
 *   { start: 2, end: 5 },
 *   { start: 4, end: 6 },
 *   { start: 6, end: 7 },
 *   { start: 5, end: 9 },
 *   { start: 8, end: 10 }
 * ];
 * 
 * const result = greedyTaskScheduling(tasks);
 * // Result: [{ start: 1, end: 3 }, { start: 4, end: 6 }, 
 * //          { start: 6, end: 7 }, { start: 8, end: 10 }]
 * // Count: 4
 */
function greedyTaskScheduling(tasks) {
  if (!tasks || tasks.length === 0) return [];
  
  // Create a copy to avoid modifying original array
  const sortedTasks = [...tasks];
  
  // Sort by end time (ascending) - this is the key to greedy optimization
  sortedTasks.sort((a, b) => a.end - b.end);
  
  // Select first task
  const selected = [sortedTasks[0]];
  
  // Greedily select remaining tasks that don't overlap
  for (let i = 1; i < sortedTasks.length; i++) {
    // If task starts after last selected task ends, select it
    if (sortedTasks[i].start >= selected[selected.length - 1].end) {
      selected.push(sortedTasks[i]);
    }
  }
  
  return selected;
}

// ============================================================================
// BRUTE-FORCE ALGORITHM (FOR COMPARISON/EDUCATION)
// ============================================================================

/**
 * Selects maximum non-overlapping tasks using Brute-Force approach.
 * 
 * Algorithm: Generate all 2^n combinations, validate each
 * Time Complexity: O(2^n × n²)
 * Space Complexity: O(2^n)
 * Optimal: Yes
 * Scalability: Poor (max ~20 tasks)
 * 
 * @param {Array<{start: number, end: number}>} tasks - Array of task objects
 * @returns {Array<{start: number, end: number}>} - Selected non-overlapping tasks
 * 
 * @throws {Error} If more than 20 tasks (will take too long)
 * 
 * @note Use only for verification or datasets guaranteed < 20 tasks
 */
function bruteForceTaskScheduling(tasks) {
  if (!tasks || tasks.length === 0) return [];
  
  // Warn if approaching limits
  if (tasks.length > 20) {
    console.warn(`⚠️  Brute-force with ${tasks.length} tasks will be very slow (O(2^n) complexity)`);
  }
  
  // Helper: Check if two tasks overlap
  function taskOverlap(task1, task2) {
    return !(task1.end <= task2.start || task2.end <= task1.start);
  }
  
  // Helper: Check if a task set is valid (no overlaps)
  function isValidSet(taskSet) {
    for (let i = 0; i < taskSet.length; i++) {
      for (let j = i + 1; j < taskSet.length; j++) {
        if (taskOverlap(taskSet[i], taskSet[j])) {
          return false;
        }
      }
    }
    return true;
  }
  
  // Generate all 2^n combinations
  let maxSet = [];
  let maxCount = 0;
  
  for (let mask = 0; mask < 1 << tasks.length; mask++) {
    const currentSet = [];
    
    for (let i = 0; i < tasks.length; i++) {
      if (mask & (1 << i)) {
        currentSet.push(tasks[i]);
      }
    }
    
    // Keep track of largest valid combination
    if (isValidSet(currentSet) && currentSet.length > maxCount) {
      maxSet = [...currentSet];
      maxCount = currentSet.length;
    }
  }
  
  return maxSet;
}

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

/**
 * Calculates the total time covered by selected tasks.
 * @param {Array<{start: number, end: number}>} tasks
 * @returns {number} - Total time units covered
 */
function getTotalCoverage(tasks) {
  return tasks.reduce((sum, task) => sum + (task.end - task.start), 0);
}

/**
 * Checks if a set of tasks has any overlaps.
 * @param {Array<{start: number, end: number}>} tasks
 * @returns {boolean} - True if any tasks overlap
 */
function hasOverlaps(tasks) {
  for (let i = 0; i < tasks.length; i++) {
    for (let j = i + 1; j < tasks.length; j++) {
      const task1 = tasks[i];
      const task2 = tasks[j];
      
      // Tasks overlap if one doesn't end before the other starts
      if (!(task1.end <= task2.start || task2.end <= task1.start)) {
        return true;
      }
    }
  }
  return false;
}

/**
 * Generates random tasks for testing.
 * @param {number} count - Number of tasks to generate
 * @param {number} maxTime - Maximum start/end time
 * @returns {Array<{start: number, end: number}>} - Generated tasks
 */
function generateRandomTasks(count, maxTime = 10000) {
  const tasks = [];
  for (let i = 0; i < count; i++) {
    const start = Math.floor(Math.random() * (maxTime - 1));
    const end = start + Math.floor(Math.random() * 100) + 1;
    tasks.push({ start, end });
  }
  return tasks;
}

/**
 * Compares two algorithms on the same input.
 * @param {Array<{start: number, end: number}>} tasks
 * @returns {Object} - Comparison results
 */
function compareAlgorithms(tasks) {
  const results = {
    inputSize: tasks.length,
    greedy: {
      startTime: performance.now(),
      result: null,
      time: null,
      count: null
    },
    bruteForce: {
      startTime: null,
      result: null,
      time: null,
      count: null,
      skipped: tasks.length > 20
    }
  };
  
  // Run Greedy
  results.greedy.result = greedyTaskScheduling(tasks);
  results.greedy.time = performance.now() - results.greedy.startTime;
  results.greedy.count = results.greedy.result.length;
  
  // Run Brute-Force (if feasible)
  if (!results.bruteForce.skipped) {
    results.bruteForce.startTime = performance.now();
    results.bruteForce.result = bruteForceTaskScheduling(tasks);
    results.bruteForce.time = performance.now() - results.bruteForce.startTime;
    results.bruteForce.count = results.bruteForce.result.length;
  }
  
  results.match = results.greedy.count === results.bruteForce.count;
  
  return results;
}

// ============================================================================
// EXPORTS
// ============================================================================

// For Node.js/CommonJS
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    greedyTaskScheduling,
    bruteForceTaskScheduling,
    getTotalCoverage,
    hasOverlaps,
    generateRandomTasks,
    compareAlgorithms
  };
}

// For ES6 Modules
if (typeof exports !== 'undefined') {
  exports.greedyTaskScheduling = greedyTaskScheduling;
  exports.bruteForceTaskScheduling = bruteForceTaskScheduling;
  exports.getTotalCoverage = getTotalCoverage;
  exports.hasOverlaps = hasOverlaps;
  exports.generateRandomTasks = generateRandomTasks;
  exports.compareAlgorithms = compareAlgorithms;
}

// ============================================================================
// USAGE EXAMPLES
// ============================================================================

/*

// Example 1: Basic usage
const tasks = [
  { start: 1, end: 3 },
  { start: 2, end: 5 },
  { start: 4, end: 6 },
  { start: 6, end: 7 },
  { start: 5, end: 9 },
  { start: 8, end: 10 }
];

const selected = greedyTaskScheduling(tasks);
console.log(`Selected ${selected.length} tasks`);


// Example 2: Compare algorithms
const result = compareAlgorithms(tasks);
console.log(`Greedy: ${result.greedy.time.toFixed(2)}ms | Count: ${result.greedy.count}`);
if (!result.bruteForce.skipped) {
  console.log(`BruteForce: ${result.bruteForce.time.toFixed(2)}ms | Count: ${result.bruteForce.count}`);
  console.log(`Results match: ${result.match}`);
}


// Example 3: Large-scale performance test
const largeTasks = generateRandomTasks(10000);
const comparisonResult = compareAlgorithms(largeTasks);
console.log(`
Performance on 10,000 tasks:
- Greedy: ${comparisonResult.greedy.time.toFixed(2)}ms
- Selected: ${comparisonResult.greedy.count} tasks
- Coverage: ${getTotalCoverage(comparisonResult.greedy.result)} time units
`);


// Example 4: Verify non-overlapping guarantee
const selected = greedyTaskScheduling(tasks);
console.log(`Has overlaps: ${hasOverlaps(selected)}`); // Should be false

*/
