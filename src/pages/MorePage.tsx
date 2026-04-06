import { useEffect, useState } from 'react';
import { Card, Button, Input } from '../components/common';
import { colors } from '../styles/colors';
import { mockDataService } from '../services/mockData';
import { useAsync } from '../hooks';
import { calculateBMI, calculateWaterGoal, getBMICategory } from '../utils/calculations';
import { motion } from 'motion/react';
import { Zap, Activity, AlertCircle, Sparkles, BrainCircuit, ScanEye, WandSparkles, Clock3, Dumbbell, Salad, BedDouble } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';

export const MorePage = () => {
  const [searchParams] = useSearchParams();
  const { data: user } = useAsync(() => mockDataService.getUser(), true);
  const { data: waterLogs, execute: reloadWaterLogs } = useAsync(
    () => mockDataService.getWaterLogsForDate(new Date().toISOString().split('T')[0]),
    true
  );

  const [waterAmount, setWaterAmount] = useState('250');
  const [bmiHeight, setBmiHeight] = useState(user?.height?.toString() || '180');
  const [bmiWeight, setBmiWeight] = useState(user?.weight?.toString() || '75');
  const [activeTool, setActiveTool] = useState<'coach' | 'scan' | 'planner'>('coach');
  const [coachMinutes, setCoachMinutes] = useState('45');
  const [coachDays, setCoachDays] = useState('4');
  const [mealText, setMealText] = useState('');
  const [recoverySleep, setRecoverySleep] = useState('6.5');
  const [recoveryLoad, setRecoveryLoad] = useState('7');

  useEffect(() => {
    const tool = searchParams.get('tool');
    if (tool === 'coach' || tool === 'scan' || tool === 'planner') {
      setActiveTool(tool);
    }
  }, [searchParams]);

  const currentBMI = calculateBMI(parseFloat(bmiWeight), parseFloat(bmiHeight));
  const waterGoal = calculateWaterGoal(user?.weight || 75);
  const waterIntake = (waterLogs?.reduce((acc, log) => acc + log.amount, 0) || 0);
  const waterPercentage = Math.min((waterIntake / waterGoal) * 100, 100);

  const bmiCategoryKey = getBMICategory(currentBMI);
  const bmiCategory = {
    underweight: { text: 'Underweight', color: '#3B82F6' },
    healthy: { text: 'Healthy', color: colors.success },
    overweight: { text: 'Overweight', color: colors.warning },
    obese: { text: 'Obese', color: colors.danger },
  }[bmiCategoryKey];

  const trendingTools = [
    {
      id: 'coach' as const,
      title: 'Workout Coach',
      description: 'Adaptive intensity recommendations from your latest workouts.',
      icon: BrainCircuit,
      badge: 'Most used',
      accent: '#dbeafe',
    },
    {
      id: 'scan' as const,
      title: 'Nutrition Scanner',
      description: 'Visual macro estimate from quick meal snapshots.',
      icon: ScanEye,
      badge: 'Rising',
      accent: '#ecfeff',
    },
    {
      id: 'planner' as const,
      title: 'Recovery Planner',
      description: 'Smart rest spacing built around your weekly load.',
      icon: WandSparkles,
      badge: 'Smart',
      accent: '#eef2ff',
    },
  ];

  const getCoachPlan = () => {
    const mins = Number.parseFloat(coachMinutes) || 45;
    const days = Number.parseFloat(coachDays) || 4;
    const weekly = mins * days;
    const focus = weekly >= 240 ? 'Strength + hypertrophy split' : weekly >= 150 ? 'Balanced strength/cardio mix' : 'Consistency-first full body plan';
    const caloriesBurn = Math.round((mins * days) * 7.2);
    return { weekly, focus, caloriesBurn };
  };

  const getMacroScan = () => {
    const text = mealText.trim().toLowerCase();
    if (!text) {
      return { protein: 0, carbs: 0, fat: 0, calories: 0, hasInput: false, hasContext: false };
    }

    const foodProfiles = [
      { name: 'egg', aliases: ['egg', 'eggs'], calories: 78, protein: 6.3, carbs: 0.6, fat: 5.3, defaultServing: 1, mode: 'piece' },
      { name: 'chicken', aliases: ['chicken'], calories: 165, protein: 31, carbs: 0, fat: 3.6, defaultServing: 1, mode: 'per100g' },
      { name: 'rice', aliases: ['rice'], calories: 130, protein: 2.4, carbs: 28, fat: 0.3, defaultServing: 1, mode: 'per100g' },
      { name: 'oats', aliases: ['oats', 'oatmeal'], calories: 389, protein: 16.9, carbs: 66.3, fat: 6.9, defaultServing: 0.4, mode: 'per100g' },
      { name: 'milk', aliases: ['milk'], calories: 64, protein: 3.4, carbs: 5, fat: 3.6, defaultServing: 2, mode: 'per100ml' },
      { name: 'banana', aliases: ['banana'], calories: 105, protein: 1.3, carbs: 27, fat: 0.4, defaultServing: 1, mode: 'piece' },
      { name: 'bread', aliases: ['bread', 'toast'], calories: 80, protein: 3, carbs: 15, fat: 1, defaultServing: 1, mode: 'piece' },
      { name: 'salad', aliases: ['salad', 'vegetable', 'veggies', 'broccoli'], calories: 35, protein: 2, carbs: 7, fat: 0.3, defaultServing: 1, mode: 'cup' },
      { name: 'fish', aliases: ['fish', 'salmon'], calories: 206, protein: 22, carbs: 0, fat: 12, defaultServing: 1, mode: 'per100g' },
      { name: 'paneer', aliases: ['paneer', 'tofu'], calories: 265, protein: 18, carbs: 3, fat: 20, defaultServing: 1, mode: 'per100g' },
      { name: 'apple', aliases: ['apple'], calories: 95, protein: 0.5, carbs: 25, fat: 0.3, defaultServing: 1, mode: 'piece' },
    ] as const;

    const escapeRegex = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

    const toServings = (qty: number | null, unit: string | null, mode: string, fallback: number) => {
      if (qty === null) return fallback;
      const u = (unit || '').toLowerCase();

      if (mode === 'per100g') {
        if (u === 'kg') return (qty * 1000) / 100;
        if (u === 'g' || u === 'gram' || u === 'grams') return qty / 100;
        if (u === 'cup' || u === 'cups') return qty * 1.58;
        return qty;
      }

      if (mode === 'per100ml') {
        if (u === 'ml') return qty / 100;
        if (u === 'l' || u === 'liter' || u === 'liters') return (qty * 1000) / 100;
        if (u === 'cup' || u === 'cups') return qty * 2.4;
        return qty;
      }

      if (mode === 'piece') {
        if (u === 'g' || u === 'gram' || u === 'grams') return qty / 50;
        return qty;
      }

      if (mode === 'cup') {
        if (u === 'cup' || u === 'cups') return qty;
        return qty;
      }

      return fallback;
    };

    let totalCalories = 0;
    let totalProtein = 0;
    let totalCarbs = 0;
    let totalFat = 0;
    let recognizedItems = 0;

    for (const food of foodProfiles) {
      const aliasPattern = food.aliases.map(escapeRegex).join('|');
      const regex = new RegExp(`(?:^|\\b)(\\d+(?:\\.\\d+)?)?\\s*(kg|g|gram|grams|ml|l|liter|liters|cup|cups|piece|pieces)?\\s*(?:of\\s+)?(${aliasPattern})\\b`, 'gi');
      const matches = [...text.matchAll(regex)];

      if (matches.length === 0) continue;

      for (const match of matches) {
        const qty = match[1] ? Number.parseFloat(match[1]) : null;
        const unit = match[2] || null;
        const servings = Math.max(0, toServings(qty, unit, food.mode, food.defaultServing));

        if (servings <= 0) continue;

        totalCalories += food.calories * servings;
        totalProtein += food.protein * servings;
        totalCarbs += food.carbs * servings;
        totalFat += food.fat * servings;
        recognizedItems += 1;
      }
    }

    const hasEnoughContext = recognizedItems > 0;
    if (!hasEnoughContext) {
      return { protein: 0, carbs: 0, fat: 0, calories: 0, hasInput: true, hasContext: false };
    }

    return {
      protein: Math.round(totalProtein * 10) / 10,
      carbs: Math.round(totalCarbs * 10) / 10,
      fat: Math.round(totalFat * 10) / 10,
      calories: Math.round(totalCalories),
      hasInput: true,
      hasContext: true,
    };
  };

  const macroScan = getMacroScan();

  const getRecoveryPlan = () => {
    const sleep = Number.parseFloat(recoverySleep) || 7;
    const load = Number.parseFloat(recoveryLoad) || 5;
    const score = Math.max(0, Math.min(100, Math.round((sleep * 12) + (10 - load) * 4)));
    const recommendedRestHours = load >= 8 ? 30 : load >= 6 ? 24 : 18;
    const note = score >= 80 ? 'You are ready for an intense session.' : score >= 60 ? 'Moderate training recommended today.' : 'Prioritize recovery and mobility work.';
    return { score, recommendedRestHours, note };
  };

  const handleAddWater = async () => {
    const amount = Number.parseFloat(waterAmount);
    if (!Number.isFinite(amount) || amount <= 0) return;

    await mockDataService.addWaterLog(amount);
    setWaterAmount('250');
    await reloadWaterLogs();
  };

  return (
    <div className="page-stack">
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
      >
        <h1 className="text-3xl font-bold" style={{ color: colors.secondary.main }}>
          Tool Studio
        </h1>
        <p style={{ color: colors.text.secondary }}>
          Trending tools, dynamic calculators, and personalized quick actions
        </p>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {trendingTools.map((tool, index) => {
          const Icon = tool.icon;
          const isActive = activeTool === tool.id;
          return (
            <motion.button
              key={tool.id}
              type="button"
              className="text-left p-5 rounded-2xl border w-full"
              style={{
                borderColor: isActive ? colors.primary.main : colors.border.light,
                backgroundColor: isActive ? tool.accent : '#fff',
              }}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.07, duration: 0.28 }}
              whileHover={{ y: -3 }}
              onClick={() => setActiveTool(tool.id)}
            >
              <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-semibold mb-3" style={{ backgroundColor: colors.secondary.main, color: colors.text.inverse }}>
                <Sparkles size={12} /> {tool.badge}
              </span>
              <div className="flex items-center gap-2 mb-2">
                <Icon size={18} style={{ color: colors.primary.main }} />
                <h3 className="font-bold" style={{ color: colors.secondary.main }}>{tool.title}</h3>
              </div>
              <p className="text-sm" style={{ color: colors.text.secondary }}>{tool.description}</p>
            </motion.button>
          );
        })}
      </div>

      <motion.div
        className="rounded-2xl p-5 border flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
        style={{ backgroundColor: '#fff', borderColor: colors.border.light }}
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.12, duration: 0.32 }}
      >
        <div>
          <div className="text-xs uppercase tracking-[0.14em]" style={{ color: colors.text.tertiary }}>
            Active tool preview
          </div>
          <h3 className="text-lg font-bold" style={{ color: colors.secondary.main }}>
            {activeTool === 'coach' ? 'Workout Coach: +8% consistency boost' : activeTool === 'scan' ? 'Nutrition Scanner: 91% estimate confidence' : 'Recovery Planner: optimal rest in 19h'}
          </h3>
        </div>
        <div className="inline-flex items-center gap-2 px-3 py-2 rounded-xl" style={{ backgroundColor: colors.background.secondary, color: colors.text.secondary }}>
          <Clock3 size={16} /> Updated moments ago
        </div>
      </motion.div>

      <motion.div
        className="surface-card p-5"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.16, duration: 0.3 }}
      >
        <div className="mb-4">
          <h2 className="text-xl font-bold" style={{ color: colors.secondary.main }}>
            {activeTool === 'coach' ? 'Workout Coach Studio' : activeTool === 'scan' ? 'Nutrition Scanner Studio' : 'Recovery Planner Studio'}
          </h2>
          <p className="text-sm" style={{ color: colors.text.tertiary }}>
            {activeTool === 'coach'
              ? 'Generate training volume and burn estimates based on your available time.'
              : activeTool === 'scan'
                ? 'Estimate calories and macros from a quick meal description.'
                : 'Get a readiness score and rest recommendation from your current recovery signals.'}
          </p>
        </div>

        {activeTool === 'coach' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="Session Minutes"
              type="number"
              min={15}
              max={120}
              value={coachMinutes}
              onChange={(e) => setCoachMinutes(e.target.value)}
              icon={<Dumbbell size={16} style={{ color: colors.text.tertiary }} />}
            />
            <Input
              label="Days Per Week"
              type="number"
              min={1}
              max={7}
              value={coachDays}
              onChange={(e) => setCoachDays(e.target.value)}
              icon={<Activity size={16} style={{ color: colors.text.tertiary }} />}
            />
            <div className="md:col-span-2 grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="surface-card p-3">
                <div className="text-xs" style={{ color: colors.text.tertiary }}>Weekly Minutes</div>
                <div className="text-xl font-bold" style={{ color: colors.secondary.main }}>{getCoachPlan().weekly}</div>
              </div>
              <div className="surface-card p-3">
                <div className="text-xs" style={{ color: colors.text.tertiary }}>Est. Burn / Week</div>
                <div className="text-xl font-bold" style={{ color: colors.secondary.main }}>{getCoachPlan().caloriesBurn} cal</div>
              </div>
              <div className="surface-card p-3">
                <div className="text-xs" style={{ color: colors.text.tertiary }}>Suggested Focus</div>
                <div className="text-sm font-semibold" style={{ color: colors.secondary.main }}>{getCoachPlan().focus}</div>
              </div>
            </div>
          </div>
        )}

        {activeTool === 'scan' && (
          <div className="section-block">
            <label className="text-sm font-semibold" style={{ color: colors.text.secondary }}>Describe your meal</label>
            <textarea
              value={mealText}
              onChange={(e) => setMealText(e.target.value)}
              rows={3}
              className="w-full rounded-xl border px-3 py-2"
              style={{ borderColor: colors.border.light, color: colors.text.secondary }}
              placeholder="Example: oats with milk, banana, peanut butter"
            />
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="surface-card p-3">
                <div className="text-xs" style={{ color: colors.text.tertiary }}>Calories</div>
                <div className="text-xl font-bold" style={{ color: colors.secondary.main }}>{macroScan.calories}</div>
              </div>
              <div className="surface-card p-3">
                <div className="text-xs" style={{ color: colors.text.tertiary }}>Protein</div>
                <div className="text-xl font-bold" style={{ color: colors.secondary.main }}>{macroScan.protein}g</div>
              </div>
              <div className="surface-card p-3">
                <div className="text-xs" style={{ color: colors.text.tertiary }}>Carbs</div>
                <div className="text-xl font-bold" style={{ color: colors.secondary.main }}>{macroScan.carbs}g</div>
              </div>
              <div className="surface-card p-3">
                <div className="text-xs" style={{ color: colors.text.tertiary }}>Fat</div>
                <div className="text-xl font-bold" style={{ color: colors.secondary.main }}>{macroScan.fat}g</div>
              </div>
            </div>
            <div className="text-sm inline-flex items-center gap-2 px-3 py-2 rounded-lg" style={{ backgroundColor: colors.background.secondary, color: colors.text.secondary }}>
              <Salad size={16} />
              {!macroScan.hasInput
                ? 'Add a meal description to generate calorie and macro estimates.'
                : !macroScan.hasContext
                  ? 'Not enough meal context. Include at least one food item (e.g. chicken, rice, eggs).'
                  : 'Estimation uses lightweight ingredient heuristics from your text.'}
            </div>
          </div>
        )}

        {activeTool === 'planner' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="Sleep Last Night (hours)"
              type="number"
              min={3}
              max={10}
              step={0.5}
              value={recoverySleep}
              onChange={(e) => setRecoverySleep(e.target.value)}
              icon={<BedDouble size={16} style={{ color: colors.text.tertiary }} />}
            />
            <Input
              label="Training Load (1-10)"
              type="number"
              min={1}
              max={10}
              value={recoveryLoad}
              onChange={(e) => setRecoveryLoad(e.target.value)}
              icon={<Activity size={16} style={{ color: colors.text.tertiary }} />}
            />
            <div className="md:col-span-2 grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="surface-card p-3">
                <div className="text-xs" style={{ color: colors.text.tertiary }}>Readiness Score</div>
                <div className="text-xl font-bold" style={{ color: colors.secondary.main }}>{getRecoveryPlan().score}/100</div>
              </div>
              <div className="surface-card p-3">
                <div className="text-xs" style={{ color: colors.text.tertiary }}>Suggested Rest</div>
                <div className="text-xl font-bold" style={{ color: colors.secondary.main }}>{getRecoveryPlan().recommendedRestHours}h</div>
              </div>
              <div className="surface-card p-3">
                <div className="text-xs" style={{ color: colors.text.tertiary }}>Recommendation</div>
                <div className="text-sm font-semibold" style={{ color: colors.secondary.main }}>{getRecoveryPlan().note}</div>
              </div>
            </div>
          </div>
        )}
      </motion.div>

      {/* BMI Calculator */}
      <motion.div initial={{ opacity: 0, y: 14 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.25 }}>
      <Card>
        <h2 className="text-xl font-bold mb-4 flex items-center gap-2" style={{ color: colors.secondary.main }}>
          <Activity size={20} style={{ color: colors.primary.main }} />
          BMI Calculator
        </h2>

        <div className="grid grid-cols-2 gap-4 mb-6">
          <Input
            label="Height (cm)"
            type="number"
            value={bmiHeight}
            onChange={(e) => setBmiHeight(e.target.value)}
          />
          <Input
            label="Weight (kg)"
            type="number"
            value={bmiWeight}
            onChange={(e) => setBmiWeight(e.target.value)}
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div
            className="p-4 rounded text-center"
            style={{ backgroundColor: colors.background.secondary }}
          >
            <div style={{ color: colors.text.tertiary }} className="text-sm">
              Your BMI
            </div>
            <div className="text-3xl font-bold mt-2" style={{ color: colors.primary.main }}>
              {currentBMI.toFixed(1)}
            </div>
          </div>

          <div
            className="p-4 rounded text-center"
            style={{ backgroundColor: colors.background.secondary }}
          >
            <div style={{ color: colors.text.tertiary }} className="text-sm">
              Category
            </div>
            <div className="text-2xl font-bold mt-2" style={{ color: bmiCategory.color }}>
              {bmiCategory.text}
            </div>
          </div>
        </div>

        {/* BMI Chart */}
        <div className="mt-6">
          <div className="flex gap-1 h-4 rounded overflow-hidden mb-2">
            <div className="flex-1 bg-blue-400" />
            <div
              style={{
                flex: Math.max(0, 25 - 18.5),
                backgroundColor: colors.success,
              }}
            />
            <div
              style={{
                flex: Math.max(0, 30 - 25),
                backgroundColor: colors.warning,
              }}
            />
            <div
              style={{
                flex: 10,
                backgroundColor: colors.danger,
              }}
            />
          </div>
          <div className="flex justify-between text-xs" style={{ color: colors.text.tertiary }}>
            <span>15</span>
            <span>18.5</span>
            <span>25</span>
            <span>30</span>
            <span>40+</span>
          </div>
        </div>

        <div className="mt-4 p-4 rounded flex gap-2" style={{ backgroundColor: '#f0fdf4', borderLeft: `4px solid ${colors.success}` }}>
          <AlertCircle size={20} style={{ color: colors.success }} />
          <div>
            <div className="font-semibold" style={{ color: colors.success }}>
              Healthy BMI Range
            </div>
            <p style={{ color: colors.success }} className="text-sm">
              Your BMI is in a healthy range. Maintain it with regular exercise and balanced nutrition.
            </p>
          </div>
        </div>
      </Card>
      </motion.div>

      {/* Water Tracker */}
      <motion.div initial={{ opacity: 0, y: 14 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.25 }}>
      <Card>
        <h2 className="text-xl font-bold mb-4 flex items-center gap-2" style={{ color: colors.secondary.main }}>
          <Zap size={20} style={{ color: colors.primary.main }} />
          Water Intake Tracker
        </h2>

        <div className="mb-6">
          <div className="flex items-center justify-between mb-2">
            <div>
              <div style={{ color: colors.text.tertiary }} className="text-sm">
                Daily Goal
              </div>
              <div className="text-2xl font-bold" style={{ color: colors.primary.main }}>
                {waterIntake} / {waterGoal} ml
              </div>
            </div>
            <div
              className="text-center"
              style={{
                width: '80px',
                height: '80px',
                borderRadius: '50%',
                backgroundColor: colors.background.secondary,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                alignItems: 'center',
              }}
            >
              <div style={{ color: colors.primary.main }} className="text-2xl font-bold">
                {Math.round(waterPercentage)}%
              </div>
              <div style={{ color: colors.text.tertiary }} className="text-xs">
                Complete
              </div>
            </div>
          </div>

          {/* Progress Bar */}
          <div
            className="h-4 rounded-full overflow-hidden"
            style={{ backgroundColor: colors.background.secondary }}
          >
            <div
              className="h-full transition-all duration-300"
              style={{
                width: `${waterPercentage}%`,
                backgroundColor: colors.primary.main,
              }}
            />
          </div>
        </div>

        {/* Quick Add Buttons */}
        <div className="grid grid-cols-2 gap-2 mb-4">
          {[250, 500, 750, 1000].map((amount) => (
            <Button
              key={amount}
              variant="outline"
              onClick={() => setWaterAmount(amount.toString())}
              className="text-sm"
            >
              +{amount}ml
            </Button>
          ))}
        </div>

        <div className="flex gap-2">
          <Input
            type="number"
            value={waterAmount}
            onChange={(e) => setWaterAmount(e.target.value)}
            placeholder="Amount (ml)"
          />
          <Button
            variant="primary"
            onClick={handleAddWater}
            style={{ backgroundColor: colors.primary.main, color: colors.primary.contrast }}
          >
            Add Water
          </Button>
        </div>

        {/* Water Log */}
        {waterLogs && waterLogs.length > 0 && (
          <div className="mt-6 pt-6 border-t" style={{ borderColor: colors.border.light }}>
            <h3 style={{ color: colors.text.secondary }} className="font-semibold mb-3">
              Today's Log
            </h3>
            <div className="space-y-2">
              {waterLogs.map((log, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between p-3 rounded"
                  style={{ backgroundColor: colors.background.secondary }}
                >
                  <div>
                    <div className="font-semibold" style={{ color: colors.secondary.main }}>
                      {log.amount} ml
                    </div>
                    <div style={{ color: colors.text.tertiary }} className="text-xs">
                      {new Date(log.time).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </div>
                  </div>
                  <Zap size={20} style={{ color: colors.primary.main }} />
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="mt-4 p-4 rounded flex gap-2" style={{ backgroundColor: '#eff6ff', borderLeft: `4px solid ${colors.info}` }}>
          <AlertCircle size={20} style={{ color: colors.info }} />
          <div>
            <div className="font-semibold" style={{ color: colors.info }}>
              Stay Hydrated
            </div>
            <p style={{ color: colors.info }} className="text-sm">
              Drink water regularly throughout the day for optimal health and performance.
            </p>
          </div>
        </div>
      </Card>
      </motion.div>

      {/* Profile Quick View */}
      <motion.div initial={{ opacity: 0, y: 14 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.25 }}>
      <Card>
        <h2 className="text-xl font-bold mb-4" style={{ color: colors.secondary.main }}>
          Your Profile
        </h2>

        <div className="grid grid-cols-2 gap-4">
          <div
            className="p-4 rounded"
            style={{ backgroundColor: colors.background.secondary }}
          >
            <div style={{ color: colors.text.tertiary }} className="text-sm">
              Name
            </div>
            <div className="font-bold mt-1" style={{ color: colors.secondary.main }}>
              {user?.name}
            </div>
          </div>

          <div
            className="p-4 rounded"
            style={{ backgroundColor: colors.background.secondary }}
          >
            <div style={{ color: colors.text.tertiary }} className="text-sm">
              Email
            </div>
            <div className="font-bold mt-1" style={{ color: colors.secondary.main }}>
              {user?.email}
            </div>
          </div>

          <div
            className="p-4 rounded"
            style={{ backgroundColor: colors.background.secondary }}
          >
            <div style={{ color: colors.text.tertiary }} className="text-sm">
              Goal
            </div>
            <div className="font-bold mt-1" style={{ color: colors.secondary.main }}>
              {user?.goal.replace('_', ' ').toUpperCase()}
            </div>
          </div>

          <div
            className="p-4 rounded"
            style={{ backgroundColor: colors.background.secondary }}
          >
            <div style={{ color: colors.text.tertiary }} className="text-sm">
              Activity Level
            </div>
            <div className="font-bold mt-1" style={{ color: colors.secondary.main }}>
              {user?.activityLevel.replace('_', ' ').toUpperCase()}
            </div>
          </div>
        </div>

        <Button
          fullWidth
          variant="primary"
          className="mt-4"
          style={{ backgroundColor: colors.primary.main, color: colors.primary.contrast }}
        >
          Edit Profile
        </Button>
      </Card>
      </motion.div>
    </div>
  );
};
