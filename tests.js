/**
 * Comprehensive Test Suite for Task Scheduling Algorithms
 * 
 * Validates correctness, performance, and edge cases.
 * Run with: npm test or node tests.js
 */

// Import algorithms (adjust path as needed)
const {
  greedyTaskScheduling,
  bruteForceTaskScheduling,
  getTotalCoverage,
  hasOverlaps,
  generateRandomTasks,
  compareAlgorithms
} = require('./taskSchedulingModule.js');

// ============================================================================
// TEST FRAMEWORK
// ============================================================================

class TestRunner {
  constructor(name) {
    this.name = name;
    this.tests = [];
    this.passed = 0;
    this.failed = 0;
  }

  test(description, testFn) {
    this.tests.push({ description, testFn });
  }

  async run() {
    console.log(`\n${'='.repeat(60)}`);
    console.log(`🧪 TEST SUITE: ${this.name}`);
    console.log('='.repeat(60));

    for (const { description, testFn } of this.tests) {
      try {
        await testFn();
        console.log(`✓ ${description}`);
        this.passed++;
      } catch (error) {
        console.error(`✗ ${description}`);
        console.error(`  Error: ${error.message}`);
        this.failed++;
      }
    }

    console.log(`\n${'-'.repeat(60)}`);
    console.log(`Results: ${this.passed} passed, ${this.failed} failed`);
    console.log('='.repeat(60));

    return this.failed === 0;
  }
}

// Assertion helpers
function assertEquals(actual, expected, message) {
  if (JSON.stringify(actual) !== JSON.stringify(expected)) {
    throw new Error(`${message}\nExpected: ${JSON.stringify(expected)}\nActual: ${JSON.stringify(actual)}`);
  }
}

function assertGreaterThan(actual, threshold, message) {
  if (actual <= threshold) {
    throw new Error(`${message} (${actual} should be > ${threshold})`);
  }
}

function assertTrue(condition, message) {
  if (!condition) {
    throw new Error(message);
  }
}

function assertFalse(condition, message) {
  if (condition) {
    throw new Error(message);
  }
}

// ============================================================================
// TEST SUITES
// ============================================================================

// Test Suite 1: Basic Functionality
const basicTests = new TestRunner('Basic Functionality');

basicTests.test('Greedy with sample input returns 4 tasks', () => {
  const tasks = [
    { start: 1, end: 3 },
    { start: 2, end: 5 },
    { start: 4, end: 6 },
    { start: 6, end: 7 },
    { start: 5, end: 9 },
    { start: 8, end: 10 }
  ];
  const result = greedyTaskScheduling(tasks);
  assertEquals(result.length, 4, 'Should select 4 tasks');
});

basicTests.test('Brute-Force with sample input returns 4 tasks', () => {
  const tasks = [
    { start: 1, end: 3 },
    { start: 2, end: 5 },
    { start: 4, end: 6 },
    { start: 6, end: 7 },
    { start: 5, end: 9 },
    { start: 8, end: 10 }
  ];
  const result = bruteForceTaskScheduling(tasks);
  assertEquals(result.length, 4, 'Should select 4 tasks');
});

basicTests.test('Both algorithms return identical results', () => {
  const tasks = [
    { start: 1, end: 3 },
    { start: 2, end: 5 },
    { start: 4, end: 6 },
    { start: 6, end: 7 },
    { start: 5, end: 9 },
    { start: 8, end: 10 }
  ];
  const greedy = greedyTaskScheduling(tasks);
  const brute = bruteForceTaskScheduling(tasks);
  assertEquals(greedy.length, brute.length, 'Should select same count');
});

basicTests.test('Empty input returns empty array', () => {
  const result = greedyTaskScheduling([]);
  assertEquals(result.length, 0, 'Should return empty array');
});

basicTests.test('Single task returns that task', () => {
  const tasks = [{ start: 5, end: 10 }];
  const result = greedyTaskScheduling(tasks);
  assertEquals(result.length, 1, 'Should return 1 task');
  assertEquals(result[0].start, 5, 'Should return correct task');
});

// Test Suite 2: Edge Cases
const edgeCaseTests = new TestRunner('Edge Cases');

edgeCaseTests.test('All tasks overlapping - select one', () => {
  const tasks = [
    { start: 1, end: 10 },
    { start: 2, end: 8 },
    { start: 3, end: 7 },
    { start: 4, end: 6 },
    { start: 5, end: 9 }
  ];
  const result = greedyTaskScheduling(tasks);
  assertEquals(result.length, 1, 'Should select 1 task when all overlap');
});

edgeCaseTests.test('All tasks non-overlapping - select all', () => {
  const tasks = [
    { start: 1, end: 2 },
    { start: 2, end: 3 },
    { start: 3, end: 4 },
    { start: 4, end: 5 },
    { start: 5, end: 6 }
  ];
  const result = greedyTaskScheduling(tasks);
  assertEquals(result.length, 5, 'Should select all 5 tasks');
});

edgeCaseTests.test('Adjacent tasks with matching times', () => {
  const tasks = [
    { start: 1, end: 2 },
    { start: 2, end: 3 },
    { start: 3, end: 4 }
  ];
  const result = greedyTaskScheduling(tasks);
  assertEquals(result.length, 3, 'Adjacent tasks should not overlap');
});

edgeCaseTests.test('Duplicate tasks handled correctly', () => {
  const tasks = [
    { start: 1, end: 3 },
    { start: 1, end: 3 },
    { start: 1, end: 3 },
    { start: 3, end: 5 },
    { start: 3, end: 5 }
  ];
  const result = greedyTaskScheduling(tasks);
  // Should select one from first group and one from second
  assertTrue(result.length >= 1, 'Should select at least 1 task');
  assertFalse(hasOverlaps(result), 'Result should have no overlaps');
});

edgeCaseTests.test('Tasks with very large time gaps', () => {
  const tasks = [
    { start: 1, end: 2 },
    { start: 1000, end: 1001 },
    { start: 2000000, end: 2000001 }
  ];
  const result = greedyTaskScheduling(tasks);
  assertEquals(result.length, 3, 'Should select all non-overlapping tasks');
});

// Test Suite 3: Correctness Validation
const correctnessTests = new TestRunner('Correctness Validation');

correctnessTests.test('Result is always non-overlapping', () => {
  for (let i = 0; i < 10; i++) {
    const tasks = generateRandomTasks(50);
    const result = greedyTaskScheduling(tasks);
    assertFalse(
      hasOverlaps(result),
      `Iteration ${i + 1}: Result should have no overlaps`
    );
  }
});

correctnessTests.test('Task count never exceeds possible maximum', () => {
  const tasks = [
    { start: 1, end: 3 },
    { start: 2, end: 5 },
    { start: 4, end: 6 },
    { start: 6, end: 7 },
    { start: 5, end: 9 },
    { start: 8, end: 10 }
  ];
  const result = greedyTaskScheduling(tasks);
  assertGreaterThan(
    tasks.length,
    result.length - 1,
    'Result should not exceed input size'
  );
});

correctnessTests.test('Greedy matches Brute-Force on small inputs', () => {
  for (let size = 1; size <= 15; size++) {
    const tasks = generateRandomTasks(size);
    const greedy = greedyTaskScheduling(tasks);
    const brute = bruteForceTaskScheduling(tasks);
    assertEquals(
      greedy.length,
      brute.length,
      `Size ${size}: Greedy should match Brute-Force`
    );
  }
});

correctnessTests.test('Selected tasks are subset of input', () => {
  const tasks = [
    { start: 1, end: 3 },
    { start: 2, end: 5 },
    { start: 4, end: 6 },
    { start: 6, end: 7 },
    { start: 5, end: 9 },
    { start: 8, end: 10 }
  ];
  const result = greedyTaskScheduling(tasks);
  for (const selectedTask of result) {
    const found = tasks.some(t => t.start === selectedTask.start && t.end === selectedTask.end);
    assertTrue(found, 'Each selected task should be from input');
  }
});

// Test Suite 4: Performance Tests
const performanceTests = new TestRunner('Performance Tests');

performanceTests.test('Greedy handles 1000 tasks in < 1ms', () => {
  const tasks = generateRandomTasks(1000);
  const start = performance.now();
  greedyTaskScheduling(tasks);
  const time = performance.now() - start;
  assertGreaterThan(1, time, 'Should complete in less than 1ms');
});

performanceTests.test('Greedy handles 10000 tasks in < 10ms', () => {
  const tasks = generateRandomTasks(10000);
  const start = performance.now();
  greedyTaskScheduling(tasks);
  const time = performance.now() - start;
  assertGreaterThan(10, time, 'Should complete in less than 10ms');
});

performanceTests.test('Brute-Force scales as O(2^n)', () => {
  const sizes = [10, 12, 14, 16];
  const times = [];

  for (const size of sizes) {
    const tasks = generateRandomTasks(size);
    const start = performance.now();
    bruteForceTaskScheduling(tasks);
    times.push(performance.now() - start);
  }

  // Each size increase by 2 should roughly 4x the time
  for (let i = 1; i < times.length; i++) {
    assertTrue(
      times[i] > times[i - 1],
      `Time should increase with input size`
    );
  }
});

// Test Suite 5: Utility Functions
const utilityTests = new TestRunner('Utility Functions');

utilityTests.test('getTotalCoverage calculates correct value', () => {
  const tasks = [
    { start: 1, end: 3 },
    { start: 4, end: 6 },
    { start: 6, end: 7 }
  ];
  const coverage = getTotalCoverage(tasks);
  assertEquals(coverage, 5, 'Coverage should be 2+2+1=5'); // (3-1) + (6-4) + (7-6) = 2 + 2 + 1 = 5
});

utilityTests.test('hasOverlaps detects overlapping tasks', () => {
  const overlapping = [
    { start: 1, end: 4 },
    { start: 3, end: 6 }
  ];
  assertTrue(hasOverlaps(overlapping), 'Should detect overlapping tasks');
});

utilityTests.test('hasOverlaps returns false for non-overlapping tasks', () => {
  const nonOverlapping = [
    { start: 1, end: 2 },
    { start: 2, end: 3 }
  ];
  assertFalse(hasOverlaps(nonOverlapping), 'Should not detect overlaps in adjacent tasks');
});

utilityTests.test('generateRandomTasks creates valid tasks', () => {
  const tasks = generateRandomTasks(100);
  assertEquals(tasks.length, 100, 'Should generate 100 tasks');
  for (const task of tasks) {
    assertTrue(task.start < task.end, 'start should be < end');
  }
});

// ============================================================================
// RUN ALL TESTS
// ============================================================================

async function runAllTests() {
  console.log('\n\n');
  console.log('╔' + '═'.repeat(58) + '╗');
  console.log('║' + ' '.repeat(15) + 'TASK SCHEDULING TEST SUITE' + ' '.repeat(17) + '║');
  console.log('╚' + '═'.repeat(58) + '╝');

  const allPassed = await Promise.all([
    basicTests.run(),
    edgeCaseTests.run(),
    correctnessTests.run(),
    performanceTests.run(),
    utilityTests.run()
  ]);

  const totalPassed = allPassed.every(p => p);

  console.log('\n\n');
  console.log('╔' + '═'.repeat(58) + '╗');
  if (totalPassed) {
    console.log('║' + ' '.repeat(20) + '✓ ALL TESTS PASSED' + ' '.repeat(21) + '║');
  } else {
    console.log('║' + ' '.repeat(18) + '✗ SOME TESTS FAILED' + ' '.repeat(21) + '║');
  }
  console.log('╚' + '═'.repeat(58) + '╝');
  console.log('\n');

  process.exit(totalPassed ? 0 : 1);
}

// Run tests
runAllTests().catch(error => {
  console.error('Test runner error:', error);
  process.exit(1);
});
