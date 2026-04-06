import path from 'path';
import { randomUUID } from 'crypto';
import sqlite3 from 'sqlite3';
import { open, type Database } from 'sqlite';

let db: Database | null = null;

const nowIso = () => new Date().toISOString();
const today = () => new Date().toISOString().split('T')[0];

export async function getDb(): Promise<Database> {
  if (db) return db;

  db = await open({
    filename: path.resolve(process.cwd(), 'data', 'fitness.db'),
    driver: sqlite3.Database,
  });

  await db.exec('PRAGMA foreign_keys = ON;');
  await createSchema(db);
  await seedData(db);

  return db;
}

async function createSchema(database: Database) {
  await database.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      name TEXT NOT NULL,
      age INTEGER NOT NULL,
      height REAL NOT NULL,
      weight REAL NOT NULL,
      gender TEXT NOT NULL,
      activityLevel TEXT NOT NULL,
      goal TEXT NOT NULL,
      targetWeight REAL,
      dailyCalorieGoal INTEGER NOT NULL,
      bmr INTEGER NOT NULL,
      onboardingComplete INTEGER NOT NULL DEFAULT 0,
      createdAt TEXT NOT NULL,
      updatedAt TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS workouts (
      id TEXT PRIMARY KEY,
      userId TEXT NOT NULL,
      name TEXT NOT NULL,
      description TEXT NOT NULL,
      goal TEXT NOT NULL,
      exercisesJson TEXT NOT NULL,
      duration INTEGER NOT NULL,
      intensity TEXT NOT NULL,
      createdAt TEXT NOT NULL,
      updatedAt TEXT NOT NULL,
      FOREIGN KEY(userId) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS foods (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      calories REAL NOT NULL,
      protein REAL NOT NULL,
      carbs REAL NOT NULL,
      fat REAL NOT NULL,
      servingSize TEXT NOT NULL,
      category TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS weight_entries (
      id TEXT PRIMARY KEY,
      userId TEXT NOT NULL,
      weight REAL NOT NULL,
      date TEXT NOT NULL,
      notes TEXT,
      FOREIGN KEY(userId) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS fitness_tips (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      category TEXT NOT NULL,
      difficulty TEXT NOT NULL,
      relevantFor TEXT,
      createdAt TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS water_logs (
      id TEXT PRIMARY KEY,
      userId TEXT NOT NULL,
      date TEXT NOT NULL,
      amount REAL NOT NULL,
      time TEXT NOT NULL,
      createdAt TEXT NOT NULL,
      FOREIGN KEY(userId) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS meals (
      id TEXT PRIMARY KEY,
      userId TEXT NOT NULL,
      date TEXT NOT NULL,
      type TEXT NOT NULL,
      foodsJson TEXT NOT NULL,
      totalCalories REAL NOT NULL,
      totalProtein REAL NOT NULL,
      totalCarbs REAL NOT NULL,
      totalFat REAL NOT NULL,
      createdAt TEXT NOT NULL,
      FOREIGN KEY(userId) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS workout_logs (
      id TEXT PRIMARY KEY,
      userId TEXT NOT NULL,
      workoutId TEXT NOT NULL,
      completedAt TEXT NOT NULL,
      duration INTEGER NOT NULL,
      caloriesBurned REAL NOT NULL,
      notes TEXT,
      FOREIGN KEY(userId) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY(workoutId) REFERENCES workouts(id) ON DELETE CASCADE
    );
  `);

  const userCols = await database.all<{ name: string }[]>('PRAGMA table_info(users)');
  const hasOnboarding = userCols.some((col: any) => col.name === 'onboardingComplete');
  if (!hasOnboarding) {
    await database.exec('ALTER TABLE users ADD COLUMN onboardingComplete INTEGER NOT NULL DEFAULT 0');
  }

  const hasTargetWeight = userCols.some((col: any) => col.name === 'targetWeight');
  if (!hasTargetWeight) {
    await database.exec('ALTER TABLE users ADD COLUMN targetWeight REAL');
  }
}

async function seedData(database: Database) {
  const userCount = await database.get<{ count: number }>('SELECT COUNT(*) as count FROM users');
  if ((userCount?.count || 0) > 0) return;

  const userId = '1';
  const createdAt = nowIso();
  const updatedAt = nowIso();

  await database.run(
    `INSERT INTO users (id, email, password, name, age, height, weight, gender, activityLevel, goal, dailyCalorieGoal, bmr, createdAt, updatedAt)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      userId,
      'user@example.com',
      'password123',
      'Alex Johnson',
      28,
      180,
      75,
      'male',
      'moderate',
      'muscle_gain',
      2500,
      1700,
      createdAt,
      updatedAt,
    ]
  );

  await database.run('UPDATE users SET onboardingComplete = 1 WHERE id = ?', [userId]);
  await database.run('UPDATE users SET targetWeight = ? WHERE id = ?', [82, userId]);

  const workouts = [
    {
      id: '1',
      name: 'Upper Body Strength',
      description: 'Focus on chest, back, and shoulders',
      goal: 'muscle_gain',
      exercises: [
        { id: '1', name: 'Push Ups', description: 'Upper body exercise', category: 'strength', sets: 3, reps: 12 },
        { id: '5', name: 'Dumbbell Bench Press', description: 'Chest exercise', category: 'strength', sets: 4, reps: 8, weight: 20 },
        { id: '6', name: 'Deadlifts', description: 'Full body exercise', category: 'strength', sets: 3, reps: 5, weight: 40 },
      ],
      duration: 60,
      intensity: 'high',
    },
    {
      id: '2',
      name: 'Lower Body Strength',
      description: 'Focus on legs and glutes',
      goal: 'muscle_gain',
      exercises: [
        { id: '2', name: 'Squats', description: 'Lower body exercise', category: 'strength', sets: 4, reps: 10 },
      ],
      duration: 45,
      intensity: 'high',
    },
    {
      id: '3',
      name: 'Cardio & Core',
      description: 'Cardiovascular and core strengthening',
      goal: 'general_fitness',
      exercises: [
        { id: '3', name: 'Running', description: 'Cardio exercise', category: 'cardio', duration: 30 },
        { id: '4', name: 'Yoga', description: 'Flexibility exercise', category: 'flexibility', duration: 45 },
      ],
      duration: 50,
      intensity: 'moderate',
    },
  ];

  for (const workout of workouts) {
    await database.run(
      `INSERT INTO workouts (id, userId, name, description, goal, exercisesJson, duration, intensity, createdAt, updatedAt)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        workout.id,
        userId,
        workout.name,
        workout.description,
        workout.goal,
        JSON.stringify(workout.exercises),
        workout.duration,
        workout.intensity,
        nowIso(),
        nowIso(),
      ]
    );
  }

  const foods = [
    { id: '1', name: 'Chicken Breast', calories: 165, protein: 31, carbs: 0, fat: 3.6, servingSize: '100g', category: 'protein' },
    { id: '2', name: 'Brown Rice', calories: 111, protein: 2.6, carbs: 23, fat: 0.9, servingSize: '100g cooked', category: 'grains' },
    { id: '3', name: 'Broccoli', calories: 34, protein: 2.8, carbs: 7, fat: 0.4, servingSize: '100g', category: 'vegetables' },
    { id: '4', name: 'Banana', calories: 89, protein: 1.1, carbs: 23, fat: 0.3, servingSize: '1 medium', category: 'fruit' },
    { id: '5', name: 'Eggs', calories: 155, protein: 13, carbs: 1.1, fat: 11, servingSize: '1 large', category: 'protein' },
    { id: '6', name: 'Salmon', calories: 208, protein: 20, carbs: 0, fat: 13, servingSize: '100g', category: 'protein' },
    { id: '7', name: 'Sweet Potato', calories: 86, protein: 1.6, carbs: 20, fat: 0.1, servingSize: '100g', category: 'vegetables' },
    { id: '8', name: 'Almonds', calories: 579, protein: 21, carbs: 22, fat: 50, servingSize: '100g', category: 'oils' },
  ];

  for (const food of foods) {
    await database.run(
      `INSERT INTO foods (id, name, calories, protein, carbs, fat, servingSize, category)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [food.id, food.name, food.calories, food.protein, food.carbs, food.fat, food.servingSize, food.category]
    );
  }

  const tipRecords = [
    { id: '1', title: 'Progressive Overload', description: 'Gradually increase weight or reps to build muscle', category: 'workout', difficulty: 'beginner', relevantFor: 'muscle_gain' },
    { id: '2', title: 'Protein Timing', description: 'Consume protein within 2 hours after workout', category: 'nutrition', difficulty: 'beginner', relevantFor: 'muscle_gain' },
    { id: '3', title: 'Sleep & Recovery', description: 'Get 7-9 hours of sleep for optimal recovery', category: 'recovery', difficulty: 'beginner', relevantFor: null },
    { id: '4', title: 'HIIT Training', description: 'High-intensity interval training burns calories efficiently', category: 'workout', difficulty: 'intermediate', relevantFor: 'weight_loss' },
    { id: '5', title: 'Calorie Deficit', description: 'Create 300-500 calorie deficit for steady weight loss', category: 'nutrition', difficulty: 'intermediate', relevantFor: 'weight_loss' },
    { id: '6', title: 'Stay Hydrated', description: 'Drink 8-10 glasses of water daily for optimal performance', category: 'health', difficulty: 'beginner', relevantFor: null },
  ];

  for (const tip of tipRecords) {
    await database.run(
      `INSERT INTO fitness_tips (id, title, description, category, difficulty, relevantFor, createdAt)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [tip.id, tip.title, tip.description, tip.category, tip.difficulty, tip.relevantFor, nowIso()]
    );
  }

  const weights = [82, 81.5, 80.8, 80, 79.2, 78.5, 75];
  for (let i = 0; i < weights.length; i++) {
    const date = new Date(Date.now() - (weights.length - i - 1) * 5 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    await database.run(
      `INSERT INTO weight_entries (id, userId, weight, date, notes)
       VALUES (?, ?, ?, ?, ?)`,
      [randomUUID(), userId, weights[i], date, i === 0 ? 'Starting weight' : null]
    );
  }

  await database.run(
    `INSERT INTO water_logs (id, userId, date, amount, time, createdAt)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [randomUUID(), userId, today(), 500, new Date().toISOString(), nowIso()]
  );
}
