/**
 * Mock Data Service for Demo
 * Now backed by the SQL API.
 */

import { User, Workout, MealEntry, FoodItem, WeightEntry, FitnessTip, WaterLog, GoalPlan } from '../types';
import { apiGet, apiSend } from './apiClient';

export const MOCK_USER: User = {
  id: '1',
  email: 'user@example.com',
  name: 'Alex Johnson',
  age: 28,
  height: 180,
  weight: 75,
  gender: 'male',
  activityLevel: 'moderate',
  goal: 'muscle_gain',
  targetWeight: 82,
  dailyCalorieGoal: 2500,
  bmr: 1700,
  onboardingComplete: true,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

const getUserId = () => {
  const token = localStorage.getItem('accessToken') || '';
  return token.startsWith('token-') ? token.replace('token-', '') : '1';
};

export const mockDataService = {
  getUser: async (): Promise<User> => {
    try {
      return await apiGet<User>('/auth/me');
    } catch {
      return MOCK_USER;
    }
  },

  getWorkouts: async (query?: string, intensity: string = 'all'): Promise<Workout[]> => {
    const params = new URLSearchParams({ userId: getUserId(), intensity });
    if (query) params.set('query', query);
    return apiGet<Workout[]>(`/workouts?${params.toString()}`);
  },

  createWorkout: async (workout: Partial<Workout>): Promise<Workout> => {
    return apiSend<Workout>('/workouts', 'POST', {
      ...workout,
      userId: getUserId(),
    });
  },

  logWorkout: async (payload: { workoutId: string; duration: number; caloriesBurned: number; notes?: string }) => {
    return apiSend('/workout-logs', 'POST', {
      ...payload,
      userId: getUserId(),
    });
  },

  getFoods: async (query?: string): Promise<FoodItem[]> => {
    const params = query ? `?query=${encodeURIComponent(query)}` : '';
    return apiGet<FoodItem[]>(`/foods${params}`);
  },

  getMealsForDate: async (date: string): Promise<MealEntry[]> => {
    const params = new URLSearchParams({ userId: getUserId(), date });
    return apiGet<MealEntry[]>(`/meals?${params.toString()}`);
  },

  saveMeal: async (payload: {
    date: string;
    type: MealEntry['type'];
    foods: any[];
    totalCalories: number;
    totalProtein: number;
    totalCarbs: number;
    totalFat: number;
  }): Promise<MealEntry> => {
    return apiSend<MealEntry>('/meals', 'POST', {
      ...payload,
      userId: getUserId(),
    });
  },

  getWeightHistory: async (): Promise<WeightEntry[]> => {
    const params = new URLSearchParams({ userId: getUserId() });
    return apiGet<WeightEntry[]>(`/progress/weight-history?${params.toString()}`);
  },

  addWeightEntry: async (weight: number, notes?: string) => {
    return apiSend('/progress/weight-history', 'POST', {
      userId: getUserId(),
      weight,
      notes,
    });
  },

  getTips: async (): Promise<FitnessTip[]> => {
    return apiGet<FitnessTip[]>('/tips');
  },

  getWaterLogsForDate: async (date: string): Promise<WaterLog[]> => {
    const params = new URLSearchParams({ userId: getUserId(), date });
    return apiGet<WaterLog[]>(`/water-logs?${params.toString()}`);
  },

  addWaterLog: async (amount: number, date?: string): Promise<WaterLog> => {
    return apiSend<WaterLog>('/water-logs', 'POST', {
      userId: getUserId(),
      amount,
      date: date || new Date().toISOString().split('T')[0],
      time: new Date().toISOString(),
    });
  },

  getGoalPlan: async (): Promise<GoalPlan> => {
    const userId = getUserId();
    return apiGet<GoalPlan>(`/users/${userId}/goal-plan`);
  },
};
