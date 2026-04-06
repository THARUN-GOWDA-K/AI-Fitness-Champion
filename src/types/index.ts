/**
 * Core TypeScript types for AI Fitness Companion
 */

// User Types
export interface User {
  id: string;
  email: string;
  name: string;
  age: number;
  height: number;  // in cm
  weight: number;  // in kg
  gender: 'male' | 'female' | 'other';
  activityLevel: 'sedentary' | 'light' | 'moderate' | 'very_active' | 'extremely_active';
  goal: 'weight_loss' | 'muscle_gain' | 'general_fitness';
  targetWeight?: number;
  dailyCalorieGoal: number;
  bmr: number;  // Basal Metabolic Rate
  onboardingComplete: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface GoalPlan {
  goalLabel: string;
  direction: 'burn' | 'gain' | 'maintain';
  maintenanceCalories: number;
  dailyCalorieTarget: number;
  dailyDeltaCalories: number;
  weeklyWeightChangeKg: number;
  currentWeight: number;
  targetWeight: number;
  totalWeightChangeNeededKg: number;
  caloriesToBurnOrGainTotal: number;
  estimatedWeeks: number;
  dietPlan: string[];
  workoutPlan: string[];
}

// Workout Types
export interface Exercise {
  id: string;
  name: string;
  description: string;
  category: 'strength' | 'cardio' | 'flexibility' | 'balance';
  sets?: number;
  reps?: number;
  duration?: number;  // in minutes
  weight?: number;    // in kg
  notes?: string;
}

export interface Workout {
  id: string;
  userId: string;
  name: string;
  description: string;
  goal: 'weight_loss' | 'muscle_gain' | 'general_fitness';
  exercises: Exercise[];
  duration: number;  // in minutes
  intensity: 'low' | 'moderate' | 'high';
  createdAt: string;
  updatedAt: string;
}

export interface WorkoutLog {
  id: string;
  userId: string;
  workoutId: string;
  completedAt: string;
  duration: number;
  exercisesCompleted: WorkoutExerciseLog[];
  notes?: string;
  caloriesBurned: number;
}

export interface WorkoutExerciseLog {
  exerciseId: string;
  setsCompleted: number;
  repsCompleted: number;
  weightUsed?: number;
}

// Nutrition Types
export interface FoodItem {
  id: string;
  name: string;
  calories: number;
  protein: number;      // in grams
  carbs: number;        // in grams
  fat: number;          // in grams
  servingSize: string;
  category: 'fruit' | 'vegetables' | 'protein' | 'grains' | 'dairy' | 'oils' | 'other';
}

export interface MealEntry {
  id: string;
  userId: string;
  date: string;
  type: 'breakfast' | 'lunch' | 'dinner' | 'snack';
  foods: MealFood[];
  totalCalories: number;
  totalProtein: number;
  totalCarbs: number;
  totalFat: number;
  createdAt: string;
}

export interface MealFood {
  foodId: string;
  quantity: number;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

// Progress Types
export interface WeightEntry {
  id: string;
  userId: string;
  weight: number;     // in kg
  date: string;
  notes?: string;
}

export interface ProgressMetrics {
  userId: string;
  date: string;
  weight: number;
  bmi: number;
  workoutsCompleted: number;
  totalCaloriesBurned: number;
  averageCaloriesConsumed: number;
}

// Water Intake Types
export interface WaterLog {
  id: string;
  userId: string;
  date: string;
  amount: number;  // in ml
  time: string;    // HH:mm format
  createdAt: string;
}

// Fitness Tips Types
export interface FitnessTip {
  id: string;
  title: string;
  description: string;
  category: 'nutrition' | 'workout' | 'recovery' | 'motivation' | 'health' | 'lifestyle';
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  relevantFor?: 'weight_loss' | 'muscle_gain' | 'general_fitness';
  createdAt: string;
}

// Auth Types
export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterCredentials extends LoginCredentials {
  name: string;
  age: number;
  height: number;
  weight: number;
  gender: 'male' | 'female' | 'other';
  activityLevel: 'sedentary' | 'light' | 'moderate' | 'very_active' | 'extremely_active';
  goal: 'weight_loss' | 'muscle_gain' | 'general_fitness';
}

// API Response Types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}
