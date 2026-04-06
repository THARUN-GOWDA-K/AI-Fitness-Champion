import { describe, expect, it } from 'vitest';
import { calculateBMI, calculateProgress, calculateWaterGoal, getBMICategory } from './calculations';

describe('calculations utilities', () => {
  it('calculates BMI correctly', () => {
    expect(calculateBMI(70, 175)).toBeCloseTo(22.86, 2);
  });

  it('returns healthy BMI category for normal BMI', () => {
    expect(getBMICategory(22.5)).toBe('healthy');
  });

  it('calculates water goal from weight', () => {
    expect(calculateWaterGoal(80)).toBe(2800);
  });

  it('caps progress at 100', () => {
    expect(calculateProgress(140, 100)).toBe(100);
  });

  it('returns zero progress when target is zero', () => {
    expect(calculateProgress(20, 0)).toBe(0);
  });
});
