import express from 'express';
import cors from 'cors';
import { randomUUID } from 'crypto';
import { getDb } from './db';

const app = express();
const PORT = Number(process.env.API_PORT || 5000);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true);

      if (
        /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin) ||
        /^http:\/\/192\.168\.\d+\.\d+(?::\d+)?$/.test(origin)
      ) {
        return callback(null, true);
      }

      return callback(new Error('Not allowed by CORS'));
    },
  })
);
app.use(express.json());

const mapWorkout = (row: any) => ({
  id: row.id,
  userId: row.userId,
  name: row.name,
  description: row.description,
  goal: row.goal,
  exercises: JSON.parse(row.exercisesJson || '[]'),
  duration: row.duration,
  intensity: row.intensity,
  createdAt: row.createdAt,
  updatedAt: row.updatedAt,
});

const mapMeal = (row: any) => ({
  id: row.id,
  userId: row.userId,
  date: row.date,
  type: row.type,
  foods: JSON.parse(row.foodsJson || '[]'),
  totalCalories: row.totalCalories,
  totalProtein: row.totalProtein,
  totalCarbs: row.totalCarbs,
  totalFat: row.totalFat,
  createdAt: row.createdAt,
});

const activityMultiplier: Record<string, number> = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  very_active: 1.725,
  extremely_active: 1.9,
};

const goalCalorieDelta: Record<string, number> = {
  weight_loss: -500,
  muscle_gain: 300,
  general_fitness: 0,
};

function calculateBmr(user: any): number {
  const weight = Number(user.weight || 70);
  const height = Number(user.height || 170);
  const age = Number(user.age || 25);

  if (user.gender === 'male') {
    return Math.round(10 * weight + 6.25 * height - 5 * age + 5);
  }
  if (user.gender === 'female') {
    return Math.round(10 * weight + 6.25 * height - 5 * age - 161);
  }
  return Math.round(10 * weight + 6.25 * height - 5 * age - 80);
}

function getDefaultTargetWeight(user: any): number {
  const current = Number(user.weight || 70);
  if (user.goal === 'weight_loss') return Math.max(40, Math.round((current - 8) * 10) / 10);
  if (user.goal === 'muscle_gain') return Math.round((current + 5) * 10) / 10;
  return current;
}

function buildGoalPlan(user: any) {
  const bmr = Number(user.bmr || calculateBmr(user));
  const multiplier = activityMultiplier[user.activityLevel] || 1.55;
  const maintenanceCalories = Math.round(bmr * multiplier);
  const delta = goalCalorieDelta[user.goal] ?? 0;
  const dailyCalorieTarget = Math.max(1200, maintenanceCalories + delta);
  const currentWeight = Number(user.weight || 70);
  const targetWeight = Number(user.targetWeight ?? getDefaultTargetWeight(user));

  const totalWeightChangeNeededKg = Number((targetWeight - currentWeight).toFixed(1));
  const caloriesToBurnOrGainTotal = Math.round(Math.abs(totalWeightChangeNeededKg) * 7700);
  const weeklyWeightChangeKg = Number((delta / 7700 * 7).toFixed(2));
  const estimatedWeeks = weeklyWeightChangeKg === 0
    ? 0
    : Math.max(1, Math.round(Math.abs(totalWeightChangeNeededKg / weeklyWeightChangeKg)));

  const direction: 'burn' | 'gain' | 'maintain' =
    user.goal === 'weight_loss' ? 'burn' : user.goal === 'muscle_gain' ? 'gain' : 'maintain';

  const dietPlanByGoal: Record<string, string[]> = {
    weight_loss: [
      'Breakfast: Greek yogurt + berries + chia seeds',
      'Lunch: Grilled chicken salad with olive oil and quinoa',
      'Snack: Apple + handful of almonds',
      'Dinner: Salmon + steamed veggies + brown rice (small portion)',
    ],
    muscle_gain: [
      'Breakfast: Oats + banana + peanut butter + whey shake',
      'Lunch: Rice + lean beef/chicken + mixed vegetables',
      'Snack: Eggs + whole grain toast + fruit',
      'Dinner: Pasta or potatoes + protein source + salad',
    ],
    general_fitness: [
      'Breakfast: Eggs + avocado toast + fruit',
      'Lunch: Balanced bowl (protein + grains + vegetables)',
      'Snack: Yogurt + nuts',
      'Dinner: Lean protein + vegetables + moderate carbs',
    ],
  };

  const workoutPlanByGoal: Record<string, string[]> = {
    weight_loss: [
      '4 days/week: 30-45 min cardio (walk, bike, intervals)',
      '3 days/week: Full-body strength circuits',
      'Daily: 8k-10k steps target',
    ],
    muscle_gain: [
      '4-5 days/week: Progressive overload strength split',
      '2 days/week: Short low-intensity cardio',
      'Track lifts weekly and increase reps/weights gradually',
    ],
    general_fitness: [
      '3 days/week: Strength training (full body)',
      '2 days/week: Cardio (20-30 min)',
      '1 day/week: Mobility + recovery session',
    ],
  };

  const goalLabel =
    user.goal === 'weight_loss'
      ? 'Lose Weight'
      : user.goal === 'muscle_gain'
        ? 'Bulk / Gain Muscle'
        : 'General Fitness';

  return {
    goalLabel,
    direction,
    maintenanceCalories,
    dailyCalorieTarget,
    dailyDeltaCalories: delta,
    weeklyWeightChangeKg,
    currentWeight,
    targetWeight,
    totalWeightChangeNeededKg,
    caloriesToBurnOrGainTotal,
    estimatedWeeks,
    dietPlan: dietPlanByGoal[user.goal] || dietPlanByGoal.general_fitness,
    workoutPlan: workoutPlanByGoal[user.goal] || workoutPlanByGoal.general_fitness,
  };
}

function starterWorkoutsForGoal(goal: string) {
  if (goal === 'weight_loss') {
    return [
      {
        name: 'Fat Burn Starter',
        description: 'Low-impact cardio + light strength circuit',
        intensity: 'moderate',
        duration: 40,
        exercises: [
          { id: randomUUID(), name: 'Brisk Walk', description: 'Cardio warm-up', category: 'cardio', duration: 20 },
          { id: randomUUID(), name: 'Bodyweight Squats', description: 'Lower body strength', category: 'strength', sets: 3, reps: 15 },
          { id: randomUUID(), name: 'Plank', description: 'Core activation', category: 'strength', sets: 3, reps: 1 },
        ],
      },
      {
        name: 'Cardio Intervals',
        description: 'Short intervals to increase calorie burn',
        intensity: 'high',
        duration: 30,
        exercises: [
          { id: randomUUID(), name: 'Cycling Intervals', description: 'Cardio intervals', category: 'cardio', duration: 20 },
          { id: randomUUID(), name: 'Mountain Climbers', description: 'Metabolic finisher', category: 'strength', sets: 4, reps: 20 },
        ],
      },
    ];
  }

  if (goal === 'muscle_gain') {
    return [
      {
        name: 'Upper Body Bulk',
        description: 'Push and pull strength foundation',
        intensity: 'high',
        duration: 55,
        exercises: [
          { id: randomUUID(), name: 'Bench Press', description: 'Chest strength', category: 'strength', sets: 4, reps: 8 },
          { id: randomUUID(), name: 'Bent-over Rows', description: 'Back strength', category: 'strength', sets: 4, reps: 10 },
          { id: randomUUID(), name: 'Overhead Press', description: 'Shoulder power', category: 'strength', sets: 3, reps: 8 },
        ],
      },
      {
        name: 'Lower Body Power',
        description: 'Build leg strength and volume',
        intensity: 'high',
        duration: 50,
        exercises: [
          { id: randomUUID(), name: 'Squats', description: 'Compound lower body', category: 'strength', sets: 5, reps: 5 },
          { id: randomUUID(), name: 'Romanian Deadlifts', description: 'Posterior chain', category: 'strength', sets: 4, reps: 8 },
          { id: randomUUID(), name: 'Walking Lunges', description: 'Single-leg volume', category: 'strength', sets: 3, reps: 12 },
        ],
      },
    ];
  }

  return [
    {
      name: 'Balanced Full Body',
      description: 'Strength, cardio, and mobility in one plan',
      intensity: 'moderate',
      duration: 45,
      exercises: [
        { id: randomUUID(), name: 'Bodyweight Circuit', description: 'General conditioning', category: 'strength', sets: 3, reps: 12 },
        { id: randomUUID(), name: 'Jog / Walk Combo', description: 'Light cardio', category: 'cardio', duration: 15 },
        { id: randomUUID(), name: 'Stretch Flow', description: 'Mobility and flexibility', category: 'flexibility', duration: 10 },
      ],
    },
  ];
}

app.get('/api/health', async (_req, res) => {
  res.json({ success: true, message: 'API healthy' });
});

app.post('/api/auth/register', async (req, res) => {
  try {
    const db = await getDb();
    const now = new Date().toISOString();
    const id = randomUUID();
    const body = req.body || {};

    const existing = await db.get('SELECT id FROM users WHERE email = ?', [body.email]);
    if (existing) {
      return res.status(409).json({ success: false, error: 'Email already exists' });
    }

    const user = {
      id,
      email: body.email,
      password: body.password,
      name: body.name,
      age: Number(body.age || 25),
      height: Number(body.height || 170),
      weight: Number(body.weight || 70),
      gender: body.gender || 'other',
      activityLevel: body.activityLevel || 'moderate',
      goal: body.goal || 'general_fitness',
      targetWeight: body.targetWeight ? Number(body.targetWeight) : null,
      dailyCalorieGoal: 2400,
      bmr: 1650,
      onboardingComplete: 0,
      createdAt: now,
      updatedAt: now,
    };

    const computedBmr = calculateBmr(user);
    const computedTarget = user.targetWeight ?? getDefaultTargetWeight(user);
    const computedPlan = buildGoalPlan({ ...user, bmr: computedBmr, targetWeight: computedTarget });
    user.bmr = computedBmr;
    user.targetWeight = computedTarget;
    user.dailyCalorieGoal = computedPlan.dailyCalorieTarget;

    await db.run(
      `INSERT INTO users (id, email, password, name, age, height, weight, gender, activityLevel, goal, targetWeight, dailyCalorieGoal, bmr, onboardingComplete, createdAt, updatedAt)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        user.id,
        user.email,
        user.password,
        user.name,
        user.age,
        user.height,
        user.weight,
        user.gender,
        user.activityLevel,
        user.goal,
        user.targetWeight,
        user.dailyCalorieGoal,
        user.bmr,
        user.onboardingComplete,
        user.createdAt,
        user.updatedAt,
      ]
    );

    const { password, ...safeUser } = user;
    return res.json({
      success: true,
      data: {
        user: safeUser,
        tokens: {
          accessToken: `token-${safeUser.id}`,
          refreshToken: `refresh-${safeUser.id}`,
          expiresIn: 3600,
        },
      },
    });
  } catch (error) {
    return res.status(500).json({ success: false, error: 'Registration failed' });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const db = await getDb();
    const body = req.body || {};
    const user = await db.get('SELECT * FROM users WHERE email = ? LIMIT 1', [body.email]);
    if (!user || user.password !== body.password) {
      return res.status(401).json({ success: false, error: 'Invalid email or password' });
    }

    const { password, ...safeUser } = user;
    return res.json({
      success: true,
      data: {
        user: safeUser,
        tokens: {
          accessToken: `token-${safeUser.id}`,
          refreshToken: `refresh-${safeUser.id}`,
          expiresIn: 3600,
        },
      },
    });
  } catch (error) {
    return res.status(500).json({ success: false, error: 'Login failed' });
  }
});

app.get('/api/auth/me', async (req, res) => {
  try {
    const db = await getDb();
    const token = String(req.headers.authorization || '').replace('Bearer ', '');
    const userId = token.startsWith('token-') ? token.replace('token-', '') : null;
    if (!userId) {
      return res.status(401).json({ success: false, error: 'Unauthorized' });
    }

    const user = await db.get('SELECT * FROM users WHERE id = ? LIMIT 1', [userId]);
    if (!user) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }

    const { password, ...safeUser } = user;
    return res.json({ success: true, data: safeUser });
  } catch (error) {
    return res.status(500).json({ success: false, error: 'Failed to fetch profile' });
  }
});

app.put('/api/users/:id', async (req, res) => {
  try {
    const db = await getDb();
    const id = req.params.id;
    const updates = req.body || {};

    const existing = await db.get('SELECT * FROM users WHERE id = ?', [id]);
    if (!existing) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }

    const next = {
      ...existing,
      ...updates,
      onboardingComplete: updates.onboardingComplete === undefined ? existing.onboardingComplete : Number(Boolean(updates.onboardingComplete)),
      updatedAt: new Date().toISOString(),
    };

    const nextGoal = String(next.goal || 'general_fitness');
    const nextWeight = Number(next.weight || 0);
    const hasTarget = next.targetWeight !== null && next.targetWeight !== undefined && `${next.targetWeight}`.trim() !== '';
    const nextTarget = hasTarget ? Number(next.targetWeight) : null;

    if (Number(next.onboardingComplete) === 1 && (nextGoal === 'weight_loss' || nextGoal === 'muscle_gain')) {
      if (nextTarget === null || !Number.isFinite(nextTarget) || nextTarget <= 0) {
        return res.status(400).json({ success: false, error: 'Target weight is required for this goal.' });
      }

      if (nextGoal === 'weight_loss' && nextTarget >= nextWeight) {
        return res.status(400).json({ success: false, error: 'Target weight must be lower than current weight for weight loss.' });
      }

      if (nextGoal === 'muscle_gain' && nextTarget <= nextWeight) {
        return res.status(400).json({ success: false, error: 'Target weight must be higher than current weight for muscle gain.' });
      }
    }

    const computedBmr = calculateBmr(next);
    const computedTarget = nextTarget ?? Number(next.targetWeight || getDefaultTargetWeight(next));
    const computedPlan = buildGoalPlan({ ...next, bmr: computedBmr, targetWeight: computedTarget });
    next.bmr = computedBmr;
    next.targetWeight = computedTarget;
    next.dailyCalorieGoal = computedPlan.dailyCalorieTarget;

    await db.run(
      `UPDATE users
       SET name = ?, age = ?, height = ?, weight = ?, gender = ?, activityLevel = ?, goal = ?, targetWeight = ?, dailyCalorieGoal = ?, bmr = ?, onboardingComplete = ?, updatedAt = ?
       WHERE id = ?`,
      [
        next.name,
        next.age,
        next.height,
        next.weight,
        next.gender,
        next.activityLevel,
        next.goal,
        next.targetWeight,
        next.dailyCalorieGoal,
        next.bmr,
        next.onboardingComplete,
        next.updatedAt,
        id,
      ]
    );

    const { password, ...safeUser } = next;
    return res.json({ success: true, data: safeUser });
  } catch (error) {
    return res.status(500).json({ success: false, error: 'Failed to update profile' });
  }
});

app.get('/api/users/:id/goal-plan', async (req, res) => {
  try {
    const db = await getDb();
    const user = await db.get('SELECT * FROM users WHERE id = ?', [req.params.id]);
    if (!user) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }

    const plan = buildGoalPlan(user);
    return res.json({ success: true, data: plan });
  } catch {
    return res.status(500).json({ success: false, error: 'Failed to build goal plan' });
  }
});

app.get('/api/workouts', async (req, res) => {
  try {
    const db = await getDb();
    const userId = String(req.query.userId || '1');
    const query = String(req.query.query || '').toLowerCase();
    const intensity = String(req.query.intensity || 'all');

    let rows = await db.all('SELECT * FROM workouts WHERE userId = ? ORDER BY createdAt DESC', [userId]);

    if (rows.length === 0) {
      const user = await db.get('SELECT goal FROM users WHERE id = ?', [userId]);
      const starterWorkouts = starterWorkoutsForGoal(String(user?.goal || 'general_fitness'));
      const now = new Date().toISOString();

      for (const workout of starterWorkouts) {
        await db.run(
          `INSERT INTO workouts (id, userId, name, description, goal, exercisesJson, duration, intensity, createdAt, updatedAt)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            randomUUID(),
            userId,
            workout.name,
            workout.description,
            String(user?.goal || 'general_fitness'),
            JSON.stringify(workout.exercises),
            workout.duration,
            workout.intensity,
            now,
            now,
          ]
        );
      }

      rows = await db.all('SELECT * FROM workouts WHERE userId = ? ORDER BY createdAt DESC', [userId]);
    }

    let workouts = rows.map(mapWorkout);

    if (query) {
      workouts = workouts.filter(
        (w) => w.name.toLowerCase().includes(query) || w.description.toLowerCase().includes(query)
      );
    }

    if (intensity !== 'all') {
      workouts = workouts.filter((w) => w.intensity === intensity);
    }

    return res.json({ success: true, data: workouts });
  } catch (error) {
    return res.status(500).json({ success: false, error: 'Failed to fetch workouts' });
  }
});

app.post('/api/workouts', async (req, res) => {
  try {
    const db = await getDb();
    const now = new Date().toISOString();
    const body = req.body || {};
    const workout = {
      id: randomUUID(),
      userId: body.userId || '1',
      name: body.name,
      description: body.description || 'Custom workout routine',
      goal: body.goal || 'general_fitness',
      exercises: body.exercises || [],
      duration: Number(body.duration || 30),
      intensity: body.intensity || 'moderate',
      createdAt: now,
      updatedAt: now,
    };

    await db.run(
      `INSERT INTO workouts (id, userId, name, description, goal, exercisesJson, duration, intensity, createdAt, updatedAt)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        workout.id,
        workout.userId,
        workout.name,
        workout.description,
        workout.goal,
        JSON.stringify(workout.exercises),
        workout.duration,
        workout.intensity,
        workout.createdAt,
        workout.updatedAt,
      ]
    );

    return res.json({ success: true, data: workout });
  } catch (error) {
    return res.status(500).json({ success: false, error: 'Failed to create workout' });
  }
});

app.post('/api/workout-logs', async (req, res) => {
  try {
    const db = await getDb();
    const body = req.body || {};
    const log = {
      id: randomUUID(),
      userId: body.userId || '1',
      workoutId: body.workoutId,
      completedAt: new Date().toISOString(),
      duration: Number(body.duration || 30),
      caloriesBurned: Number(body.caloriesBurned || 0),
      notes: body.notes || null,
    };

    await db.run(
      `INSERT INTO workout_logs (id, userId, workoutId, completedAt, duration, caloriesBurned, notes)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [log.id, log.userId, log.workoutId, log.completedAt, log.duration, log.caloriesBurned, log.notes]
    );

    return res.json({ success: true, data: log });
  } catch (error) {
    return res.status(500).json({ success: false, error: 'Failed to log workout' });
  }
});

app.get('/api/foods', async (req, res) => {
  try {
    const db = await getDb();
    const query = String(req.query.query || '').toLowerCase();
    const rows = await db.all('SELECT * FROM foods ORDER BY name ASC');
    const foods = query
      ? rows.filter((f: any) => String(f.name).toLowerCase().includes(query))
      : rows;
    return res.json({ success: true, data: foods });
  } catch (error) {
    return res.status(500).json({ success: false, error: 'Failed to fetch foods' });
  }
});

app.get('/api/meals', async (req, res) => {
  try {
    const db = await getDb();
    const userId = String(req.query.userId || '1');
    const date = String(req.query.date || '');
    const rows = date
      ? await db.all('SELECT * FROM meals WHERE userId = ? AND date = ? ORDER BY createdAt DESC', [userId, date])
      : await db.all('SELECT * FROM meals WHERE userId = ? ORDER BY createdAt DESC', [userId]);
    return res.json({ success: true, data: rows.map(mapMeal) });
  } catch (error) {
    return res.status(500).json({ success: false, error: 'Failed to fetch meals' });
  }
});

app.post('/api/meals', async (req, res) => {
  try {
    const db = await getDb();
    const body = req.body || {};
    const meal = {
      id: randomUUID(),
      userId: body.userId || '1',
      date: body.date,
      type: body.type || 'snack',
      foods: body.foods || [],
      totalCalories: Number(body.totalCalories || 0),
      totalProtein: Number(body.totalProtein || 0),
      totalCarbs: Number(body.totalCarbs || 0),
      totalFat: Number(body.totalFat || 0),
      createdAt: new Date().toISOString(),
    };

    await db.run(
      `INSERT INTO meals (id, userId, date, type, foodsJson, totalCalories, totalProtein, totalCarbs, totalFat, createdAt)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        meal.id,
        meal.userId,
        meal.date,
        meal.type,
        JSON.stringify(meal.foods),
        meal.totalCalories,
        meal.totalProtein,
        meal.totalCarbs,
        meal.totalFat,
        meal.createdAt,
      ]
    );

    return res.json({ success: true, data: meal });
  } catch (error) {
    return res.status(500).json({ success: false, error: 'Failed to save meal' });
  }
});

app.get('/api/progress/weight-history', async (req, res) => {
  try {
    const db = await getDb();
    const userId = String(req.query.userId || '1');
    let rows = await db.all('SELECT * FROM weight_entries WHERE userId = ? ORDER BY date ASC', [userId]);

    if (rows.length === 0) {
      const user = await db.get('SELECT weight FROM users WHERE id = ?', [userId]);
      if (user?.weight) {
        const entry = {
          id: randomUUID(),
          userId,
          weight: Number(user.weight),
          date: new Date().toISOString().split('T')[0],
          notes: 'Initial weight entry',
        };

        await db.run(
          `INSERT INTO weight_entries (id, userId, weight, date, notes) VALUES (?, ?, ?, ?, ?)`,
          [entry.id, entry.userId, entry.weight, entry.date, entry.notes]
        );
      }

      rows = await db.all('SELECT * FROM weight_entries WHERE userId = ? ORDER BY date ASC', [userId]);
    }

    return res.json({ success: true, data: rows });
  } catch (error) {
    return res.status(500).json({ success: false, error: 'Failed to fetch weight history' });
  }
});

app.post('/api/progress/weight-history', async (req, res) => {
  try {
    const db = await getDb();
    const body = req.body || {};
    const row = {
      id: randomUUID(),
      userId: body.userId || '1',
      weight: Number(body.weight),
      date: body.date || new Date().toISOString().split('T')[0],
      notes: body.notes || null,
    };

    await db.run(
      `INSERT INTO weight_entries (id, userId, weight, date, notes) VALUES (?, ?, ?, ?, ?)`,
      [row.id, row.userId, row.weight, row.date, row.notes]
    );

    return res.json({ success: true, data: row });
  } catch (error) {
    return res.status(500).json({ success: false, error: 'Failed to save weight entry' });
  }
});

app.get('/api/tips', async (_req, res) => {
  try {
    const db = await getDb();
    const rows = await db.all('SELECT * FROM fitness_tips ORDER BY id ASC');
    return res.json({ success: true, data: rows });
  } catch (error) {
    return res.status(500).json({ success: false, error: 'Failed to fetch tips' });
  }
});

app.get('/api/water-logs', async (req, res) => {
  try {
    const db = await getDb();
    const userId = String(req.query.userId || '1');
    const date = String(req.query.date || new Date().toISOString().split('T')[0]);
    const rows = await db.all(
      'SELECT * FROM water_logs WHERE userId = ? AND date = ? ORDER BY createdAt DESC',
      [userId, date]
    );
    return res.json({ success: true, data: rows });
  } catch (error) {
    return res.status(500).json({ success: false, error: 'Failed to fetch water logs' });
  }
});

app.post('/api/water-logs', async (req, res) => {
  try {
    const db = await getDb();
    const body = req.body || {};
    const row = {
      id: randomUUID(),
      userId: body.userId || '1',
      date: body.date || new Date().toISOString().split('T')[0],
      amount: Number(body.amount || 0),
      time: body.time || new Date().toISOString(),
      createdAt: new Date().toISOString(),
    };

    await db.run(
      `INSERT INTO water_logs (id, userId, date, amount, time, createdAt)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [row.id, row.userId, row.date, row.amount, row.time, row.createdAt]
    );

    return res.json({ success: true, data: row });
  } catch (error) {
    return res.status(500).json({ success: false, error: 'Failed to save water log' });
  }
});

app.use((_req, res) => {
  res.status(404).json({ success: false, error: 'Route not found' });
});

app.listen(PORT, async () => {
  await getDb();
  console.log(`SQL API server running on http://localhost:${PORT}`);
});
