import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Card, Input } from '../components/common';
import { useAuth } from '../hooks';
import { colors } from '../styles/colors';
import { Sparkles, Target, Scale, UserRound, Activity, CheckCircle2 } from 'lucide-react';

type Gender = 'male' | 'female' | 'other';
type ActivityLevel = 'sedentary' | 'light' | 'moderate' | 'very_active' | 'extremely_active';
type Goal = 'weight_loss' | 'muscle_gain' | 'general_fitness';

interface OnboardingForm {
  name: string;
  age: string;
  gender: Gender;
  height: string;
  weight: string;
  targetWeight: string;
  activityLevel: ActivityLevel;
  goal: Goal;
}

export const OnboardingPage = () => {
  const navigate = useNavigate();
  const { user, updateProfile } = useAuth();
  const [saving, setSaving] = useState(false);
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [done, setDone] = useState(false);
  const [targetError, setTargetError] = useState<string | null>(null);

  const defaultTargetWeight =
    user?.targetWeight ||
    (user?.goal === 'weight_loss'
      ? Math.max(40, (user?.weight || 70) - 8)
      : user?.goal === 'muscle_gain'
        ? (user?.weight || 70) + 5
        : user?.weight || 70);

  const [form, setForm] = useState<OnboardingForm>({
    name: user?.name || '',
    age: String(user?.age || 25),
    gender: user?.gender || 'other',
    height: String(user?.height || 170),
    weight: String(user?.weight || 70),
    targetWeight: user?.targetWeight ? String(user.targetWeight) : '',
    activityLevel: user?.activityLevel || 'moderate',
    goal: user?.goal || 'general_fitness',
  });

  const parsedCurrentWeight = Number(form.weight || 0);
  const parsedTargetWeight = Number(form.targetWeight || 0);
  const goalNeedsTarget = form.goal === 'weight_loss' || form.goal === 'muscle_gain';

  const validateTarget = () => {
    setTargetError(null);

    if (!goalNeedsTarget) return true;

    if (!form.targetWeight || !Number.isFinite(parsedTargetWeight) || parsedTargetWeight <= 0) {
      setTargetError('Set a target weight to continue.');
      return false;
    }

    if (form.goal === 'weight_loss' && parsedTargetWeight >= parsedCurrentWeight) {
      setTargetError('For weight loss, target weight must be lower than current weight.');
      return false;
    }

    if (form.goal === 'muscle_gain' && parsedTargetWeight <= parsedCurrentWeight) {
      setTargetError('For bulk/muscle gain, target weight must be higher than current weight.');
      return false;
    }

    return true;
  };

  const goalOptions = useMemo(
    () => [
      { value: 'weight_loss', label: 'Lose Weight' },
      { value: 'muscle_gain', label: 'Bulk (Muscle Gain)' },
      { value: 'general_fitness', label: 'Stay Fit / Recomposition' },
    ] as Array<{ value: Goal; label: string }>,
    []
  );

  const handleSave = async () => {
    if (!validateTarget()) {
      setStep(2);
      return;
    }

    setSaving(true);
    try {
      await updateProfile({
        name: form.name.trim() || user?.name || 'Athlete',
        age: Number(form.age || user?.age || 25),
        gender: form.gender,
        height: Number(form.height || user?.height || 170),
        weight: Number(form.weight || user?.weight || 70),
        targetWeight: goalNeedsTarget
          ? Number(form.targetWeight)
          : Number(form.targetWeight || form.weight || defaultTargetWeight),
        activityLevel: form.activityLevel,
        goal: form.goal,
        onboardingComplete: true,
      } as any);
      setDone(true);
      window.setTimeout(() => navigate('/'), 1000);
    } finally {
      setSaving(false);
    }
  };

  const progress = step === 1 ? 33 : step === 2 ? 66 : 100;

  return (
    <div
      className="min-h-screen p-4 sm:p-6 flex items-center justify-center"
      style={{ background: `linear-gradient(145deg, ${colors.background.secondary}, #ffffff)` }}
    >
      {done && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center"
          style={{ backgroundColor: 'rgba(15,23,42,0.25)', backdropFilter: 'blur(3px)' }}
        >
          <div className="surface-card px-8 py-6 flex items-center gap-3">
            <CheckCircle2 size={26} style={{ color: colors.success }} />
            <div>
              <div className="font-bold" style={{ color: colors.secondary.main }}>Setup complete</div>
              <div className="text-sm" style={{ color: colors.text.tertiary }}>
                Building your personalized plan...
              </div>
            </div>
          </div>
        </div>
      )}

      <Card className="w-full max-w-3xl border section-block" bordered>
        <div className="section-head">
          <div
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold w-fit"
            style={{ backgroundColor: colors.primary.light, color: colors.secondary.main }}
          >
            <Sparkles size={14} /> Welcome Setup
          </div>
          <h1 className="text-3xl font-bold" style={{ color: colors.secondary.main }}>
            Tell Us About You
          </h1>
          <p style={{ color: colors.text.secondary }}>
            We will personalize your workouts, calories, and progress targets from these details.
          </p>
        </div>

        <div className="section-block">
          <div className="flex items-center gap-2">
            {[1, 2, 3].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setStep(n as 1 | 2 | 3)}
                className="px-3 py-1 rounded-full text-xs font-semibold"
                style={{
                  backgroundColor: step === n ? colors.primary.main : colors.background.secondary,
                  color: step === n ? colors.primary.contrast : colors.text.tertiary,
                }}
              >
                Step {n}
              </button>
            ))}
          </div>
          <div className="h-2 rounded-full" style={{ backgroundColor: colors.background.secondary }}>
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{ width: `${progress}%`, backgroundColor: colors.primary.main }}
            />
          </div>
        </div>

        {step === 1 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="Name"
              value={form.name}
              onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
              icon={<UserRound size={16} style={{ color: colors.text.tertiary }} />}
            />
            <Input
              label="Age"
              type="number"
              min={13}
              value={form.age}
              onChange={(e) => setForm((prev) => ({ ...prev, age: e.target.value }))}
              icon={<UserRound size={16} style={{ color: colors.text.tertiary }} />}
            />
            <div>
              <label className="block text-sm font-semibold mb-2" style={{ color: colors.text.secondary }}>
                Gender
              </label>
              <select
                className="w-full px-4 py-2.5 rounded-xl border"
                value={form.gender}
                onChange={(e) => setForm((prev) => ({ ...prev, gender: e.target.value as Gender }))}
                style={{ borderColor: colors.border.light, color: colors.text.secondary }}
              >
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold mb-2" style={{ color: colors.text.secondary }}>
                Activity Level
              </label>
              <select
                className="w-full px-4 py-2.5 rounded-xl border"
                value={form.activityLevel}
                onChange={(e) => setForm((prev) => ({ ...prev, activityLevel: e.target.value as ActivityLevel }))}
                style={{ borderColor: colors.border.light, color: colors.text.secondary }}
              >
                <option value="sedentary">Sedentary</option>
                <option value="light">Lightly Active</option>
                <option value="moderate">Moderately Active</option>
                <option value="very_active">Very Active</option>
                <option value="extremely_active">Extremely Active</option>
              </select>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="Current Weight (kg)"
              type="number"
              min={20}
              value={form.weight}
              onChange={(e) => setForm((prev) => ({ ...prev, weight: e.target.value }))}
              icon={<Scale size={16} style={{ color: colors.text.tertiary }} />}
            />
            <Input
              label="Target Weight (kg)"
              type="number"
              min={20}
              value={form.targetWeight}
              onChange={(e) => {
                setTargetError(null);
                setForm((prev) => ({ ...prev, targetWeight: e.target.value }));
              }}
              icon={<Target size={16} style={{ color: colors.text.tertiary }} />}
            />
            <Input
              label="Height (cm)"
              type="number"
              min={100}
              value={form.height}
              onChange={(e) => setForm((prev) => ({ ...prev, height: e.target.value }))}
              icon={<Scale size={16} style={{ color: colors.text.tertiary }} />}
            />

            <div className="section-block">
              <div className="text-sm font-semibold flex items-center gap-2" style={{ color: colors.text.secondary }}>
                <Target size={16} /> Main Goal
              </div>
              <div className="grid grid-cols-1 gap-2">
                {goalOptions.map((option) => {
                  const active = form.goal === option.value;
                  return (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => {
                        setTargetError(null);
                        setForm((prev) => ({ ...prev, goal: option.value as Goal }));
                      }}
                      className="text-left px-4 py-3 rounded-xl border"
                      style={{
                        borderColor: active ? colors.primary.main : colors.border.light,
                        backgroundColor: active ? colors.primary.light : '#fff',
                        color: active ? colors.secondary.main : colors.text.secondary,
                      }}
                    >
                      <div className="font-semibold">{option.label}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            {targetError && (
              <div
                className="md:col-span-2 p-3 rounded-lg border-l-4 text-sm"
                style={{
                  backgroundColor: '#fff7ed',
                  borderLeftColor: colors.warning,
                  color: colors.secondary.main,
                }}
              >
                {targetError}
              </div>
            )}
          </div>
        )}

        {step === 3 && (
          <div className="section-block">
            <div className="surface-card p-4">
              <div className="text-sm" style={{ color: colors.text.tertiary }}>Goal</div>
              <div className="font-bold text-lg" style={{ color: colors.secondary.main }}>
                {goalOptions.find((g) => g.value === form.goal)?.label}
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <div className="surface-card p-3">
                <div className="text-xs" style={{ color: colors.text.tertiary }}>Age</div>
                <div className="font-bold" style={{ color: colors.secondary.main }}>{form.age}</div>
              </div>
              <div className="surface-card p-3">
                <div className="text-xs" style={{ color: colors.text.tertiary }}>Current</div>
                <div className="font-bold" style={{ color: colors.secondary.main }}>{form.weight} kg</div>
              </div>
              <div className="surface-card p-3">
                <div className="text-xs" style={{ color: colors.text.tertiary }}>Target</div>
                <div className="font-bold" style={{ color: colors.secondary.main }}>{form.targetWeight} kg</div>
              </div>
              <div className="surface-card p-3">
                <div className="text-xs" style={{ color: colors.text.tertiary }}>Activity</div>
                <div className="font-bold text-sm" style={{ color: colors.secondary.main }}>
                  {form.activityLevel.replace('_', ' ')}
                </div>
              </div>
            </div>

            <div className="p-4 rounded-xl" style={{ backgroundColor: colors.background.secondary }}>
              <div className="flex items-center gap-2 text-sm font-semibold" style={{ color: colors.text.secondary }}>
                <Activity size={16} /> Personalized engine will generate:
              </div>
              <ul className="text-sm mt-2 space-y-1" style={{ color: colors.text.tertiary }}>
                <li>Daily calories for your selected goal</li>
                <li>Calories to burn/gain to reach target</li>
                <li>Simple diet plan and workout routine</li>
              </ul>
            </div>
          </div>
        )}

        <div className="flex justify-between items-center">
          <Button
            variant="outline"
            onClick={() => setStep((prev) => (prev > 1 ? ((prev - 1) as 1 | 2 | 3) : prev))}
            disabled={step === 1 || saving}
          >
            Back
          </Button>

          {step < 3 ? (
            <Button
              variant="primary"
              onClick={() => {
                if (step === 2 && !validateTarget()) return;
                setStep((prev) => (prev < 3 ? ((prev + 1) as 1 | 2 | 3) : prev));
              }}
              style={{ backgroundColor: colors.primary.main, color: colors.primary.contrast }}
            >
              Continue
            </Button>
          ) : (
            <Button
              variant="primary"
              loading={saving}
              onClick={handleSave}
              className="min-w-44"
              style={{ backgroundColor: colors.primary.main, color: colors.primary.contrast }}
            >
              Save & Continue
            </Button>
          )}
        </div>
      </Card>
    </div>
  );
};
