/**
 * Fitness & Nutrition Calculations
 */

/**
 * Calculate BMI (Body Mass Index)
 * @param weight in kg
 * @param height in cm
 * @returns BMI value
 */
export const calculateBMI = (weight: number, height: number): number => {
  const heightInMeters = height / 100;
  return weight / (heightInMeters * heightInMeters);
};

/**
 * Get BMI category
 * @param bmi BMI value
 * @returns BMI category string
 */
export const getBMICategory = (
  bmi: number
): 'underweight' | 'healthy' | 'overweight' | 'obese' => {
  if (bmi < 18.5) return 'underweight';
  if (bmi < 25) return 'healthy';
  if (bmi < 30) return 'overweight';
  return 'obese';
};

/**
 * Calculate water intake goal
 * @param weight User's weight in kg
 * @returns Daily water goal in ml
 */
export const calculateWaterGoal = (weight: number): number => {
  // General recommendation: 30-35 ml per kg of body weight
  return Math.round(weight * 35);
};

/**
 * Calculate progress percentage
 * @param current Current value
 * @param target Target value
 * @returns Percentage (0-100)
 */
export const calculateProgress = (current: number, target: number): number => {
  if (target === 0) return 0;
  return Math.min(Math.round((current / target) * 100), 100);
};
