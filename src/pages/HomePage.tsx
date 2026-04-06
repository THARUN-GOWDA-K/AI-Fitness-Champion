import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { motion } from 'motion/react';
import { colors } from '../styles/colors';
import { mockDataService } from '../services/mockData';
import { useAsync } from '../hooks';
import { calculateBMI, calculateProgress } from '../utils/calculations';
import { TrendingUp, Activity, Target, Zap, Clock, Flame, Bot, ScanEye, BrainCircuit } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';

export const HomePage = () => {
  const navigate = useNavigate();
  const { data: user } = useAsync(() => mockDataService.getUser(), true);
  const { data: weightData } = useAsync(() => mockDataService.getWeightHistory(), true);
  const { data: workouts } = useAsync(() => mockDataService.getWorkouts(), true);
  const { data: goalPlan } = useAsync(() => mockDataService.getGoalPlan(), true);

  const chartData = weightData?.map((entry) => ({
    date: new Date(entry.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    weight: entry.weight,
  })) || [];

  const currentWeight = user?.weight || 0;
  const goalWeight = 70;
  const initialWeight = weightData?.[0]?.weight || currentWeight;
  const progress = calculateProgress(initialWeight - currentWeight, initialWeight - goalWeight);
  const [focusDone, setFocusDone] = useState<Record<string, boolean>>(() => {
    const raw = localStorage.getItem('daily-focus-state');
    return raw ? JSON.parse(raw) : {};
  });

  const stats = [
    {
      label: 'Current Weight',
      value: `${currentWeight} kg`,
      hint: `Goal: ${goalWeight} kg`,
      icon: Activity,
      accent: colors.primary.main,
    },
    {
      label: 'BMI Score',
      value: `${calculateBMI(currentWeight, user?.height || 170).toFixed(1)}`,
      hint: 'Healthy zone',
      icon: Target,
      accent: colors.info,
    },
    {
      label: 'Daily Goal',
      value: `${user?.dailyCalorieGoal || 0}`,
      hint: 'Calories per day',
      icon: Flame,
      accent: colors.warning,
    },
    {
      label: 'Overall Progress',
      value: `${progress}%`,
      hint: 'Toward your target',
      icon: TrendingUp,
      accent: colors.success,
    },
  ];

  const trendingTools = [
    {
      id: 'coach',
      title: 'AI Form Coach',
      description: 'Live movement cues and posture correction while training.',
      icon: Bot,
      tag: 'Trending',
    },
    {
      id: 'scan',
      title: 'Macro Vision',
      description: 'Scan meals and receive instant macro estimations.',
      icon: ScanEye,
      tag: 'New',
    },
    {
      id: 'planner',
      title: 'Recovery Pulse',
      description: 'Adaptive rest-day suggestions based on progress velocity.',
      icon: BrainCircuit,
      tag: 'Smart',
    },
  ];

  const dailyFocusItems = useMemo(
    () => [
      { id: 'hydrate', label: 'Drink at least 2L water today' },
      { id: 'workout', label: 'Complete one focused workout block' },
      { id: 'protein', label: 'Hit your daily protein target' },
      { id: 'sleep', label: 'Plan 7+ hours of sleep' },
    ],
    []
  );

  const completedFocusCount = dailyFocusItems.filter((item) => focusDone[item.id]).length;

  const toggleFocusItem = (id: string) => {
    setFocusDone((prev) => {
      const next = { ...prev, [id]: !prev[id] };
      localStorage.setItem('daily-focus-state', JSON.stringify(next));
      return next;
    });
  };

  return (
    <div className="page-stack">
      <motion.div
        className="relative overflow-hidden rounded-3xl border"
        style={{
          background: colors.gradient.light,
          borderColor: colors.border.light,
        }}
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
      >
        <div className="absolute top-0 right-0 w-96 h-96 rounded-full blur-3xl opacity-40" style={{ backgroundColor: colors.primary.main }} />
        <div className="absolute bottom-0 left-0 w-72 h-72 rounded-full blur-3xl opacity-25" style={{ backgroundColor: colors.info }} />
        <motion.div 
          className="relative p-8 sm:p-12"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2, duration: 0.3 }}
        >
          <motion.h1 
            className="text-4xl sm:text-5xl font-bold mb-3" 
            style={{ color: colors.secondary.main }}
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.1, duration: 0.3 }}
          >
            Build Momentum<span className="block" style={{ background: colors.gradient.primary, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>, {user?.name?.split(' ')[0]}</span>
          </motion.h1>
          <motion.p 
            className="text-lg max-w-2xl"
            style={{ color: colors.text.secondary }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2, duration: 0.3 }}
          >
            Your dashboard combines trend-aware tools, dynamic analytics, and clean action flows to keep every session intentional.
          </motion.p>

          <motion.div 
            className="mt-6 flex flex-wrap gap-3"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.3 }}
          >
            {[
              { label: 'Smart routines', bg: colors.primary.light, text: colors.secondary.main },
              { label: 'Trend tools', bg: '#eef2ff', text: '#3730a3' },
              { label: 'Real-time insights', bg: '#ecfeff', text: '#155e75' },
            ].map((badge, idx) => (
              <motion.span 
                key={idx}
                className="px-4 py-2 rounded-full text-sm font-bold transition-all duration-300 hover:scale-110"
                style={{ backgroundColor: badge.bg, color: badge.text }}
                whileHover={{ y: -2 }}
              >
                {badge.label}
              </motion.span>
            ))}
          </motion.div>
        </motion.div>
      </motion.div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <motion.div
              key={stat.label}
              className="stat-card group cursor-pointer"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.06 * index, duration: 0.3 }}
              whileHover={{ y: -6, boxShadow: '0 20px 40px rgba(172, 200, 162, 0.2)' }}
            >
              <div className="flex items-start justify-between mb-4 relative z-10">
                <h3 style={{ color: colors.text.secondary }} className="text-sm font-bold uppercase tracking-wide">
                  {stat.label}
                </h3>
                <motion.div 
                  className="p-3 rounded-xl transition-all duration-300 group-hover:scale-110"
                  style={{ 
                    backgroundColor: `${stat.accent}20`,
                  }}
                  whileHover={{ rotate: 12 }}
                >
                  <Icon size={20} style={{ color: stat.accent }} />
                </motion.div>
              </div>
              <motion.div 
                className="text-3xl font-bold mb-2 gradient-text" 
                style={{ color: stat.accent }}
                animate={{ scale: 1 }}
              >
                {stat.value}
              </motion.div>
              <p style={{ color: colors.text.tertiary }} className="text-sm font-medium">
                {stat.hint}
              </p>
            </motion.div>
          );
        })}
      </div>

      {goalPlan && (
        <motion.div
          className="surface-card p-6 section-block"
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
        >
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <h2 className="text-2xl font-bold" style={{ color: colors.secondary.main }}>
                Goal Blueprint
              </h2>
              <p className="text-sm" style={{ color: colors.text.tertiary }}>
                Personalized calories and plan for {goalPlan.goalLabel}
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/onboarding')}
              className="px-3 py-1.5 rounded-full text-xs font-semibold"
              style={{ backgroundColor: colors.background.secondary, color: colors.text.secondary }}
            >
              Adjust Goal
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="surface-card p-4">
              <div className="text-xs" style={{ color: colors.text.tertiary }}>Daily Calories</div>
              <div className="text-2xl font-bold" style={{ color: colors.secondary.main }}>{goalPlan.dailyCalorieTarget}</div>
            </div>
            <div className="surface-card p-4">
              <div className="text-xs" style={{ color: colors.text.tertiary }}>{goalPlan.direction === 'burn' ? 'Daily Deficit' : goalPlan.direction === 'gain' ? 'Daily Surplus' : 'Daily Delta'}</div>
              <div className="text-2xl font-bold" style={{ color: goalPlan.direction === 'burn' ? colors.danger : goalPlan.direction === 'gain' ? colors.success : colors.info }}>
                {goalPlan.dailyDeltaCalories > 0 ? '+' : ''}{goalPlan.dailyDeltaCalories}
              </div>
            </div>
            <div className="surface-card p-4">
              <div className="text-xs" style={{ color: colors.text.tertiary }}>{goalPlan.direction === 'burn' ? 'Calories to Burn' : goalPlan.direction === 'gain' ? 'Calories to Gain' : 'Calories Adjustment'}</div>
              <div className="text-2xl font-bold" style={{ color: colors.secondary.main }}>{goalPlan.caloriesToBurnOrGainTotal}</div>
            </div>
            <div className="surface-card p-4">
              <div className="text-xs" style={{ color: colors.text.tertiary }}>Est. Timeline</div>
              <div className="text-2xl font-bold" style={{ color: colors.secondary.main }}>{goalPlan.estimatedWeeks || 0} wks</div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="surface-card p-4 section-block">
              <h3 className="font-bold" style={{ color: colors.secondary.main }}>Simple Diet Plan</h3>
              <div className="space-y-2">
                {goalPlan.dietPlan.map((item, idx) => (
                  <div key={idx} className="text-sm p-2 rounded-lg" style={{ backgroundColor: colors.background.secondary, color: colors.text.secondary }}>
                    {item}
                  </div>
                ))}
              </div>
            </div>
            <div className="surface-card p-4 section-block">
              <h3 className="font-bold" style={{ color: colors.secondary.main }}>Workout Plan</h3>
              <div className="space-y-2">
                {goalPlan.workoutPlan.map((item, idx) => (
                  <div key={idx} className="text-sm p-2 rounded-lg" style={{ backgroundColor: colors.background.secondary, color: colors.text.secondary }}>
                    {item}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      )}

      <motion.div
        className="surface-card p-6"
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.25 }}
      >
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-5">
          <div>
            <h2 className="text-2xl font-bold" style={{ color: colors.secondary.main }}>
              Daily Focus Checklist
            </h2>
            <p className="text-sm" style={{ color: colors.text.tertiary }}>
              Finish core habits to keep your momentum strong.
            </p>
          </div>
          <div className="px-3 py-1.5 rounded-full text-sm font-semibold" style={{ backgroundColor: colors.primary.light, color: colors.secondary.main }}>
            {completedFocusCount}/{dailyFocusItems.length} complete
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {dailyFocusItems.map((item, idx) => {
            const done = Boolean(focusDone[item.id]);
            return (
              <motion.button
                type="button"
                key={item.id}
                onClick={() => toggleFocusItem(item.id)}
                className="text-left rounded-xl border-2 px-5 py-4 flex items-center gap-4 transition-all duration-300 group"
                style={{
                  borderColor: done ? colors.success : colors.border.light,
                  backgroundColor: done ? colors.success_light : colors.background.primary,
                }}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.05, duration: 0.2 }}
                whileHover={{ 
                  scale: 1.02,
                  boxShadow: done 
                    ? `0 8px 16px ${colors.success_light}` 
                    : `0 8px 16px ${colors.primary.light}`,
                }}
              >
                <motion.span
                  className="h-6 w-6 rounded-full border-2 flex items-center justify-center text-sm font-bold flex-shrink-0"
                  style={{
                    borderColor: done ? colors.success : colors.border.default,
                    color: done ? colors.success : colors.text.tertiary,
                    backgroundColor: done ? colors.success : 'transparent',
                  }}
                  initial={{ scale: 0.8, rotate: -45 }}
                  animate={{ scale: 1, rotate: 0 }}
                  whileHover={{ scale: 1.15 }}
                  transition={{ type: 'spring', stiffness: 200 }}
                >
                  {done ? '✓' : ''}
                </motion.span>
                <span className="text-sm font-semibold flex-1 group-hover:translate-x-1 transition-transform" style={{ color: done ? colors.success_dark : colors.text.secondary }}>
                  {item.label}
                </span>
                {done && (
                  <motion.span
                    className="text-xs font-bold px-2 py-1 rounded-full"
                    style={{ backgroundColor: colors.success, color: colors.text.inverse }}
                    initial={{ opacity: 0, scale: 0 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ type: 'spring', stiffness: 300 }}
                  >
                    Done
                  </motion.span>
                )}
              </motion.button>
            );
          })}
        </div>
      </motion.div>

      <motion.div
        className="rounded-2xl p-8 border"
        style={{
          backgroundColor: 'rgba(255, 255, 255, 0.8)',
          borderColor: colors.border.light,
        }}
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.4 }}
      >
        <div className="mb-6">
          <h2 className="text-2xl font-bold mb-2" style={{ color: colors.secondary.main }}>
            Weight Progress
          </h2>
          <p style={{ color: colors.text.tertiary }} className="text-sm">
            Your weight journey over time
          </p>
        </div>
        <div className="h-80 w-full" style={{ minWidth: 0 }}>
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ top: 5, right: 30, left: 0, bottom: 5 }}>
                <defs>
                  <linearGradient id="colorWeight" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={colors.primary.main} stopOpacity={0.3} />
                    <stop offset="95%" stopColor={colors.primary.main} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={colors.border.light} />
                <XAxis
                  dataKey="date"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 12, fill: colors.text.tertiary }}
                />
                <YAxis
                  domain={['dataMin - 2', 'dataMax + 2']}
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 12, fill: colors.text.tertiary }}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: '12px',
                    border: 'none',
                    backgroundColor: colors.secondary.main,
                    color: colors.text.inverse,
                    boxShadow: `0 10px 25px rgba(26, 37, 23, 0.15)`,
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="weight"
                  stroke={colors.primary.main}
                  strokeWidth={3}
                  dot={{ r: 5, fill: colors.primary.main, strokeWidth: 2, stroke: colors.background.primary }}
                  activeDot={{ r: 7 }}
                  isAnimationActive
                />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-full rounded-xl border flex flex-col items-center justify-center text-center px-6" style={{ borderColor: colors.border.light, backgroundColor: colors.background.secondary }}>
              <div className="font-semibold" style={{ color: colors.secondary.main }}>
                No weight logs yet
              </div>
              <p className="text-sm mt-1" style={{ color: colors.text.tertiary }}>
                Add your first entry in Progress to start seeing your journey chart.
              </p>
              <button
                type="button"
                onClick={() => navigate('/progress')}
                className="mt-3 px-4 py-2 rounded-lg text-sm font-semibold"
                style={{ backgroundColor: colors.primary.main, color: colors.primary.contrast }}
              >
                Open Progress
              </button>
            </div>
          )}
        </div>
      </motion.div>

      <div>
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold mb-2" style={{ color: colors.secondary.main }}>
              Trending Tools
            </h2>
            <p style={{ color: colors.text.tertiary }} className="text-sm">
              Popular features driving better outcomes this week
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/progress')}
            className="hidden sm:flex items-center gap-2 text-xs px-3 py-1.5 rounded-full cursor-pointer"
            style={{ backgroundColor: '#ecfeff', color: '#0e7490' }}
          >
            <Zap size={14} /> Live updates
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {trendingTools.map((tool, index) => {
            const Icon = tool.icon;
            return (
              <motion.button
                key={tool.title}
                type="button"
                className="rounded-2xl p-6 border relative overflow-hidden text-left cursor-pointer group"
                style={{
                  borderColor: colors.border.light,
                  backgroundColor: '#fff',
                }}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ delay: index * 0.08, duration: 0.32 }}
                whileHover={{ y: -6, boxShadow: colors.shadow.lg }}
                onClick={() => navigate(`/more?tool=${tool.id}`)}
              >
                <div className="absolute -top-16 -right-16 w-40 h-40 rounded-full blur-3xl opacity-0 group-hover:opacity-20 transition-opacity duration-300" style={{ backgroundColor: colors.primary.main }} />
                <motion.span 
                  className="inline-flex items-center px-3 py-1.5 rounded-full text-xs font-bold mb-4 relative z-10"
                  style={{ backgroundColor: colors.secondary.main, color: colors.text.inverse }}
                  animate={{ y: [0, -2, 0] }}
                  transition={{ duration: 3, repeat: Infinity }}
                >
                  {tool.tag}
                </motion.span>
                <div className="flex items-center gap-3 mb-3 relative z-10">
                  <motion.div 
                    className="p-3 rounded-xl"
                    style={{ backgroundColor: colors.primary.light }}
                    whileHover={{ scale: 1.15, rotate: 12 }}
                  >
                    <Icon size={20} style={{ color: colors.primary.main }} />
                  </motion.div>
                  <h3 className="font-bold text-lg" style={{ color: colors.secondary.main }}>{tool.title}</h3>
                </div>
                <p className="text-sm relative z-10 leading-relaxed" style={{ color: colors.text.secondary }}>
                  {tool.description}
                </p>
              </motion.button>
            );
          })}
        </div>
      </div>

      <div>
        <div className="mb-6">
          <h2 className="text-2xl font-bold mb-2" style={{ color: colors.secondary.main }}>
            Recommended Workouts
          </h2>
          <p style={{ color: colors.text.tertiary }} className="text-sm">
            Choose a workout to get started
          </p>
        </div>
        {workouts && workouts.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {workouts.map((workout, index) => (
              <motion.div
                key={workout.id}
                className="rounded-2xl p-6 border transition-all duration-300 group overflow-hidden cursor-pointer"
                style={{
                  backgroundColor: 'rgba(255, 255, 255, 0.8)',
                  borderColor: colors.border.light,
                }}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ delay: 0.05 * index, duration: 0.28 }}
                whileHover={{ y: -8 }}
                onClick={() => navigate(`/workouts?query=${encodeURIComponent(workout.name)}`)}
              >
                <div className="absolute top-0 right-0 w-32 h-32 rounded-full blur-2xl opacity-0 group-hover:opacity-30 transition-opacity duration-300" style={{ backgroundColor: colors.primary.main }} />
                <div className="flex items-start justify-between mb-4 relative z-10">
                  <div className="flex-1">
                    <h3 className="text-lg font-bold mb-1 group-hover:text-primary transition-colors" style={{ color: colors.secondary.main }}>
                      {workout.name}
                    </h3>
                    <p style={{ color: colors.text.tertiary }} className="text-sm line-clamp-2">
                      {workout.description}
                    </p>
                  </div>
                  <motion.div
                    className="px-3 py-1 rounded-lg text-xs font-bold text-white whitespace-nowrap ml-3"
                    style={{ backgroundColor: colors.primary.main }}
                    whileHover={{ scale: 1.1 }}
                  >
                    {workout.intensity.charAt(0).toUpperCase() + workout.intensity.slice(1)}
                  </motion.div>
                </div>

                <motion.div 
                  className="flex items-center gap-4 pt-4 border-t relative z-10"
                  style={{ borderColor: colors.border.light }}
                  initial={{ opacity: 0 }}
                  whileInView={{ opacity: 1 }}
                  transition={{ delay: 0.1, duration: 0.3 }}
                >
                  <div className="flex items-center gap-1" style={{ color: colors.text.tertiary }}>
                    <Clock size={16} />
                    <span className="text-sm font-medium">{workout.duration} min</span>
                  </div>
                  <div className="flex items-center gap-1" style={{ color: colors.text.tertiary }}>
                    <Activity size={16} />
                    <span className="text-sm font-medium">{workout.exercises.length} exercises</span>
                  </div>
                </motion.div>
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8">
            <p style={{ color: colors.text.secondary }}>No workouts available</p>
          </div>
        )}
      </div>
    </div>
  );
};
