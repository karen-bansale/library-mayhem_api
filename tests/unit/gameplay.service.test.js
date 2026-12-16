const { pointsFor } = require('../../src/services/gameplay.service');

describe('pointsFor', () => {
  const question = { time_limit_seconds: 15 };

  test('awards full points for an immediate correct answer', () => {
    expect(pointsFor(question, true, 0)).toBe(5);
  });

  test('awards 3 points halfway through the limit', () => {
    expect(pointsFor(question, true, 7500)).toBe(3);
  });

  test('awards 1 point at the time limit', () => {
    expect(pointsFor(question, true, 15000)).toBe(1);
  });

  test('awards 0 for a wrong answer', () => {
    expect(pointsFor(question, false, 0)).toBe(0);
  });

  test('awards 0 one millisecond after the limit', () => {
    expect(pointsFor(question, true, 15001)).toBe(0);
  });
});