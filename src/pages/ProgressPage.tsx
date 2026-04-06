import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { Card, Button, Input } from '../components/common';
import { colors } from '../styles/colors';
import { mockDataService } from '../services/mockData';
import { useAsync } from '../hooks';
import { TrendingUp, Award, Target, Zap } from 'lucide-react';
import { calculateBMI } from '../utils/calculations';
import { useMemo, useState } from 'react';

export const ProgressPage = () => {
  const { data: weightData, execute: reloadWeightHistory } = useAsync(() => mockDataService.getWeightHistory(), true);
  const { data: tips } = useAsync(() => mockDataService.getTips(), true);
  const [range, setRange] = useState<'2w' | '1m' | '3m'>('1m');
  const [newWeight, setNewWeight] = useState('');

  const chartData = weightData?.map((entry) => ({
    date: new Date(entry.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    weight: entry.weight,
    bmi: calculateBMI(entry.weight, 180),
  })) || [];

  const filteredChartData = useMemo(() => {
    if (chartData.length === 0) return [];
    if (range === '2w') return chartData.slice(-3);
    if (range === '1m') return chartData.slice(-6);
    return chartData;
  }, [chartData, range]);

  const currentWeight = weightData?.[weightData.length - 1]?.weight || 0;
  const startingWeight = weightData?.[0]?.weight || 0;
  const weightLost = startingWeight - currentWeight;

  const handleAddWeight = async () => {
    const parsed = Number.parseFloat(newWeight);
    if (!Number.isFinite(parsed) || parsed <= 0) return;
    await mockDataService.addWeightEntry(parsed);
    setNewWeight('');
    await reloadWeightHistory();
  };

  return (
    <div className="page-stack">
      <div className="section-head">
        <h1 className="text-3xl font-bold" style={{ color: colors.secondary.main }}>
          Progress & Analytics
        </h1>
        <p style={{ color: colors.text.secondary }}>
          Track your fitness journey with detailed insights
        </p>
      </div>

      {/* Progress Stats */}
      <Card className="section-block">
        <div className="flex flex-col sm:flex-row sm:items-end gap-3">
          <div className="flex-1">
            <h2 className="text-xl font-bold" style={{ color: colors.secondary.main }}>
              Log New Weight Entry
            </h2>
            <p className="text-sm" style={{ color: colors.text.tertiary }}>
              Save today's measurement to SQL history
            </p>
          </div>
          <div className="flex gap-2 items-end w-full sm:w-auto">
            <Input
              type="number"
              placeholder="Weight (kg)"
              value={newWeight}
              onChange={(e) => setNewWeight(e.target.value)}
            />
            <Button
              variant="primary"
              onClick={handleAddWeight}
              style={{ backgroundColor: colors.primary.main, color: colors.primary.contrast }}
            >
              Save
            </Button>
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <Card>
          <div className="flex items-start justify-between">
            <div>
              <div style={{ color: colors.text.tertiary }} className="text-sm">
                Weight Lost
              </div>
              <div className="text-2xl font-bold mt-2" style={{ color: colors.success }}>
                {weightLost.toFixed(1)} kg
              </div>
              <div style={{ color: colors.text.tertiary }} className="text-xs mt-1">
                {((weightLost / startingWeight) * 100).toFixed(1)}% of journey
              </div>
            </div>
            <div
              className="p-3 rounded-lg text-white"
              style={{ backgroundColor: colors.success }}
            >
              <TrendingUp size={20} />
            </div>
          </div>
        </Card>

        <Card>
          <div className="flex items-start justify-between">
            <div>
              <div style={{ color: colors.text.tertiary }} className="text-sm">
                Workouts Done
              </div>
              <div className="text-2xl font-bold mt-2" style={{ color: colors.primary.main }}>
                12
              </div>
              <div style={{ color: colors.text.tertiary }} className="text-xs mt-1">
                This month
              </div>
            </div>
            <div
              className="p-3 rounded-lg text-white"
              style={{ backgroundColor: colors.primary.main }}
            >
              <Zap size={20} />
            </div>
          </div>
        </Card>

        <Card>
          <div className="flex items-start justify-between">
            <div>
              <div style={{ color: colors.text.tertiary }} className="text-sm">
                Streak
              </div>
              <div className="text-2xl font-bold mt-2" style={{ color: colors.primary.main }}>
                8
              </div>
              <div style={{ color: colors.text.tertiary }} className="text-xs mt-1">
                Days in a row
              </div>
            </div>
            <div
              className="p-3 rounded-lg text-white"
              style={{ backgroundColor: colors.primary.main }}
            >
              <Target size={20} />
            </div>
          </div>
        </Card>

        <Card>
          <div className="flex items-start justify-between">
            <div>
              <div style={{ color: colors.text.tertiary }} className="text-sm">
                Achievements
              </div>
              <div className="text-2xl font-bold mt-2" style={{ color: colors.primary.main }}>
                7
              </div>
              <div style={{ color: colors.text.tertiary }} className="text-xs mt-1">
                Badges unlocked
              </div>
            </div>
            <div
              className="p-3 rounded-lg text-white"
              style={{ backgroundColor: colors.primary.main }}
            >
              <Award size={20} />
            </div>
          </div>
        </Card>
      </div>

      {/* Weight Progress Chart */}
      <Card className="section-block">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <h2 className="text-xl font-bold" style={{ color: colors.secondary.main }}>
            Weight Progress
          </h2>
          <div className="inline-flex rounded-xl p-1" style={{ backgroundColor: colors.background.secondary }}>
            {[
              { id: '2w', label: '2W' },
              { id: '1m', label: '1M' },
              { id: '3m', label: '3M' },
            ].map((option) => (
              <button
                key={option.id}
                type="button"
                onClick={() => setRange(option.id as any)}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold"
                style={{
                  backgroundColor: range === option.id ? '#fff' : 'transparent',
                  color: range === option.id ? colors.secondary.main : colors.text.tertiary,
                }}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={filteredChartData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={colors.border.light} />
              <XAxis
                dataKey="date"
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 12, fill: colors.text.tertiary }}
              />
              <YAxis
                yAxisId="left"
                domain={['dataMin - 2', 'dataMax + 2']}
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 12, fill: colors.text.tertiary }}
              />
              <YAxis
                yAxisId="right"
                orientation="right"
                domain={[18, 30]}
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 12, fill: colors.text.tertiary }}
              />
              <Tooltip
                contentStyle={{
                  borderRadius: '8px',
                  border: 'none',
                  backgroundColor: colors.background.primary,
                }}
              />
              <Legend />
              <Line
                yAxisId="left"
                type="monotone"
                dataKey="weight"
                stroke={colors.primary.main}
                name="Weight (kg)"
                strokeWidth={2}
                dot={{ r: 4, fill: colors.primary.main }}
              />
              <Line
                yAxisId="right"
                type="monotone"
                dataKey="bmi"
                stroke={colors.secondary.main}
                name="BMI"
                strokeWidth={2}
                dot={{ r: 4, fill: colors.secondary.main }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </Card>

      <Card className="section-block">
        <h2 className="text-xl font-bold" style={{ color: colors.secondary.main }}>
          BMI Trend Snapshot
        </h2>
        <div className="h-56 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={filteredChartData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={colors.border.light} />
              <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: colors.text.tertiary }} />
              <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: colors.text.tertiary }} />
              <Tooltip />
              <Bar dataKey="bmi" fill={colors.primary.main} radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>

      {/* Achievements */}
      <Card className="section-block">
        <h2 className="text-xl font-bold mb-4" style={{ color: colors.secondary.main }}>
          Recent Achievements
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[
            { icon: '🎯', title: 'First Workout', desc: 'Completed your first workout' },
            { icon: '🔥', title: 'Week Warrior', desc: '7 workouts in a week' },
            { icon: '💪', title: 'Strong Start', desc: 'Logged 100 workouts' },
            { icon: '⭐', title: 'Consistency King', desc: '30-day streak' },
            { icon: '🏆', title: 'Goal Setter', desc: 'Set a fitness goal' },
            { icon: '🌟', title: 'Progress Pro', desc: 'Lost 5kg' },
          ].map((achievement, idx) => (
            <div
              key={idx}
              className="p-4 rounded flex items-center gap-4"
              style={{ backgroundColor: colors.background.secondary }}
            >
              <div className="text-4xl">{achievement.icon}</div>
              <div>
                <div className="font-bold" style={{ color: colors.secondary.main }}>
                  {achievement.title}
                </div>
                <div style={{ color: colors.text.tertiary }} className="text-sm">
                  {achievement.desc}
                </div>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Fitness Tips */}
      <Card className="section-block">
        <h2 className="text-xl font-bold mb-4" style={{ color: colors.secondary.main }}>
          Personalized Tips
        </h2>
        <div className="space-y-3">
          {tips?.slice(0, 3).map((tip) => (
            <div
              key={tip.id}
              className="p-4 rounded border-l-4"
              style={{
                backgroundColor: colors.background.secondary,
                borderLeftColor: colors.primary.main,
              }}
            >
              <div className="font-bold" style={{ color: colors.secondary.main }}>
                {tip.title}
              </div>
              <div style={{ color: colors.text.secondary }} className="text-sm mt-1">
                {tip.description}
              </div>
              <div className="flex gap-2 mt-2">
                <span
                  className="px-2 py-1 rounded text-xs"
                  style={{
                    backgroundColor: colors.primary.light,
                    color: colors.primary.main,
                  }}
                >
                  {tip.category}
                </span>
                <span
                  className="px-2 py-1 rounded text-xs"
                  style={{
                    backgroundColor: '#f0f9ff',
                    color: colors.info,
                  }}
                >
                  {tip.difficulty}
                </span>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
};
