import { useEffect, useState } from 'react';
import { Card, Button, Modal, Input } from '../components/common';
import { colors } from '../styles/colors';
import { mockDataService } from '../services/mockData';
import { useAsync } from '../hooks';
import { Plus, CheckCircle2, Search } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';

type Intensity = 'low' | 'moderate' | 'high';

export const WorkoutsPage = () => {
  const [searchParams] = useSearchParams();
  const [searchText, setSearchText] = useState('');
  const [intensityFilter, setIntensityFilter] = useState<'all' | Intensity>('all');
  const {
    data: workouts,
    execute: refreshWorkouts,
  } = useAsync(() => mockDataService.getWorkouts(searchText, intensityFilter), true);
  const [selectedWorkout, setSelectedWorkout] = useState<any>(null);
  const [showModal, setShowModal] = useState(false);
  const [completedWorkouts, setCompletedWorkouts] = useState<string[]>([]);
  const [lastCompleted, setLastCompleted] = useState<string | null>(null);
  const [newWorkout, setNewWorkout] = useState<{ name: string; description: string; duration: string; intensity: Intensity }>({
    name: '',
    description: '',
    duration: '30',
    intensity: 'moderate',
  });

  const filteredWorkouts = workouts || [];

  useEffect(() => {
    const query = searchParams.get('query') || '';
    if (query) {
      setSearchText(query);
    }

    const intensity = searchParams.get('intensity');
    if (intensity === 'all' || intensity === 'low' || intensity === 'moderate' || intensity === 'high') {
      setIntensityFilter(intensity);
    }
  }, [searchParams]);

  useEffect(() => {
    void refreshWorkouts();
  }, [searchText, intensityFilter, refreshWorkouts]);

  const completeWorkout = async (workoutId: string) => {
    const current = filteredWorkouts.find((w) => w.id === workoutId);
    if (!current) return;

    await mockDataService.logWorkout({
      workoutId,
      duration: current.duration,
      caloriesBurned: Math.round(current.duration * 8),
    });

    setCompletedWorkouts([...completedWorkouts, workoutId]);
    const logged = current.name || 'Workout';
    setLastCompleted(`${logged} logged successfully`);
    setTimeout(() => {
      setSelectedWorkout(null);
    }, 350);

    setTimeout(() => {
      setLastCompleted(null);
    }, 2800);
  };

  const createWorkout = () => {
    if (!newWorkout.name.trim()) return;

    void mockDataService.createWorkout({
      name: newWorkout.name.trim(),
      description: newWorkout.description.trim() || 'Custom workout routine',
      goal: 'general_fitness',
      duration: Number.parseInt(newWorkout.duration, 10) || 30,
      intensity: newWorkout.intensity as 'low' | 'moderate' | 'high',
      exercises: [],
    }).then(() => {
      setShowModal(false);
      setNewWorkout({ name: '', description: '', duration: '30', intensity: 'moderate' });
      void refreshWorkouts();
    });
  };

  return (
    <div className="page-stack">
      <div className="section-head flex sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold" style={{ color: colors.secondary.main }}>
            My Workouts
          </h1>
          <p style={{ color: colors.text.secondary }}>
            Completed: {completedWorkouts.length} workouts
          </p>
        </div>
        <Button
          variant="primary"
          onClick={() => setShowModal(true)}
          style={{ backgroundColor: colors.primary.main, color: colors.primary.contrast }}
        >
          <Plus size={20} />
          New Workout
        </Button>
      </div>

      {lastCompleted && (
        <div
          className="surface-card px-4 py-3 flex items-center gap-2"
          style={{ color: colors.success }}
        >
          <CheckCircle2 size={18} />
          <span className="font-medium">{lastCompleted}</span>
        </div>
      )}

      <div className="surface-card p-4 sm:p-5 grid grid-cols-1 md:grid-cols-3 gap-3 items-end">
        <div className="md:col-span-2">
          <label className="text-sm font-semibold mb-1 block" style={{ color: colors.text.secondary }}>
            Search workouts
          </label>
          <div className="relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: colors.text.tertiary }} />
            <Input
              placeholder="Type workout name or goal..."
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              className="pl-9"
            />
          </div>
        </div>

        <div>
          <label className="text-sm font-semibold mb-1 block" style={{ color: colors.text.secondary }}>
            Intensity
          </label>
          <select
            value={intensityFilter}
            onChange={(e) => setIntensityFilter(e.target.value as 'all' | Intensity)}
            className="w-full rounded-lg border px-3 py-2.5"
            style={{ borderColor: colors.border.light, color: colors.text.secondary }}
          >
            <option value="all">All</option>
            <option value="low">Low</option>
            <option value="moderate">Moderate</option>
            <option value="high">High</option>
          </select>
        </div>
      </div>

      {/* Workouts Grid */}
      <div className="section-block">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {filteredWorkouts.map((workout) => {
          const isCompleted = completedWorkouts.includes(workout.id);
          return (
            <Card
              key={workout.id}
              className={isCompleted ? 'opacity-60' : ''}
              hoverable
              onClick={() => setSelectedWorkout(workout)}
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <h3 className="font-bold text-lg" style={{ color: colors.secondary.main }}>
                    {workout.name}
                  </h3>
                  <p style={{ color: colors.text.tertiary }} className="text-sm">
                    {workout.description}
                  </p>
                </div>
                {isCompleted && (
                  <div
                    className="px-2 py-1 rounded text-xs font-bold text-white"
                    style={{ backgroundColor: colors.success }}
                  >
                    ✓ Done
                  </div>
                )}
              </div>

              <div className="grid grid-cols-3 gap-2 mb-4">
                <div className="p-2 rounded" style={{ backgroundColor: colors.background.secondary }}>
                  <div style={{ color: colors.text.tertiary }} className="text-xs">
                    Duration
                  </div>
                  <div className="font-bold" style={{ color: colors.secondary.main }}>
                    {workout.duration}m
                  </div>
                </div>
                <div className="p-2 rounded" style={{ backgroundColor: colors.background.secondary }}>
                  <div style={{ color: colors.text.tertiary }} className="text-xs">
                    Exercises
                  </div>
                  <div className="font-bold" style={{ color: colors.secondary.main }}>
                    {workout.exercises.length}
                  </div>
                </div>
                <div className="p-2 rounded" style={{ backgroundColor: colors.background.secondary }}>
                  <div style={{ color: colors.text.tertiary }} className="text-xs">
                    Intensity
                  </div>
                  <div className="font-bold text-xs" style={{ color: colors.primary.main }}>
                    {workout.intensity.toUpperCase().charAt(0)}
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <div style={{ color: colors.text.secondary }} className="text-sm font-semibold">
                  Exercises:
                </div>
                {workout.exercises.map((ex: any) => (
                  <div
                    key={ex.id}
                    className="text-sm p-2 rounded"
                    style={{ backgroundColor: colors.background.secondary, color: colors.text.primary }}
                  >
                    • {ex.name} {ex.sets && `${ex.sets}×${ex.reps}`}
                  </div>
                ))}
              </div>

              <Button
                fullWidth
                variant="primary"
                className="mt-4"
                onClick={(e) => {
                  e.stopPropagation();
                  void completeWorkout(workout.id);
                }}
                style={{ backgroundColor: colors.primary.main, color: colors.primary.contrast }}
              >
                Log Workout
              </Button>
            </Card>
          );
        })}
      </div>
      </div>

      {filteredWorkouts.length === 0 && (
        <div className="surface-card p-6 text-center" style={{ color: colors.text.secondary }}>
          No workouts match your current filters.
        </div>
      )}

      {/* Workout Details Modal */}
      <Modal
        isOpen={!!selectedWorkout}
        title={selectedWorkout?.name || 'Workout Details'}
        onClose={() => setSelectedWorkout(null)}
        footer={
          <>
            <Button variant="outline" onClick={() => setSelectedWorkout(null)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              onClick={() => completeWorkout(selectedWorkout?.id)}
              style={{ backgroundColor: colors.primary.main, color: colors.primary.contrast }}
            >
              Complete & Log
            </Button>
          </>
        }
      >
        {selectedWorkout && (
          <div className="space-y-4">
            <div>
              <h3 style={{ color: colors.text.secondary }} className="font-semibold mb-2">
                Description
              </h3>
              <p style={{ color: colors.text.primary }}>{selectedWorkout.description}</p>
            </div>

            <div>
              <h3 style={{ color: colors.text.secondary }} className="font-semibold mb-2">
                Exercises
              </h3>
              <div className="space-y-2">
                {selectedWorkout.exercises.map((ex: any, i: number) => (
                  <div
                    key={i}
                    className="p-3 rounded"
                    style={{ backgroundColor: colors.background.secondary }}
                  >
                    <div className="font-semibold" style={{ color: colors.secondary.main }}>
                      {i + 1}. {ex.name}
                    </div>
                    {ex.sets && (
                      <div style={{ color: colors.text.tertiary }} className="text-sm">
                        {ex.sets} sets × {ex.reps} reps
                        {ex.weight && ` @ ${ex.weight}kg`}
                      </div>
                    )}
                    {ex.duration && (
                      <div style={{ color: colors.text.tertiary }} className="text-sm">
                        {ex.duration} minutes
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 rounded text-center" style={{ backgroundColor: colors.background.secondary }}>
                <div style={{ color: colors.text.tertiary }} className="text-sm">
                  Total Duration
                </div>
                <div className="text-2xl font-bold mt-1" style={{ color: colors.primary.main }}>
                  {selectedWorkout.duration}m
                </div>
              </div>
              <div className="p-4 rounded text-center" style={{ backgroundColor: colors.background.secondary }}>
                <div style={{ color: colors.text.tertiary }} className="text-sm">
                  Est. Calories
                </div>
                <div className="text-2xl font-bold mt-1" style={{ color: colors.primary.main }}>
                  {Math.round(selectedWorkout.duration * 8)}
                </div>
              </div>
            </div>
          </div>
        )}
      </Modal>

      <Modal
        isOpen={showModal}
        title="Create Workout"
        onClose={() => setShowModal(false)}
        footer={
          <>
            <Button variant="outline" onClick={() => setShowModal(false)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              onClick={createWorkout}
              style={{ backgroundColor: colors.primary.main, color: colors.primary.contrast }}
            >
              Save Workout
            </Button>
          </>
        }
      >
        <div className="section-block">
          <Input
            label="Workout Name"
            value={newWorkout.name}
            onChange={(e) => setNewWorkout((prev) => ({ ...prev, name: e.target.value }))}
            placeholder="e.g. Core Burn 30"
          />
          <Input
            label="Description"
            value={newWorkout.description}
            onChange={(e) => setNewWorkout((prev) => ({ ...prev, description: e.target.value }))}
            placeholder="What is this workout focused on?"
          />
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Duration (min)"
              type="number"
              min={10}
              max={180}
              value={newWorkout.duration}
              onChange={(e) => setNewWorkout((prev) => ({ ...prev, duration: e.target.value }))}
            />
            <div>
              <label className="text-sm font-semibold mb-1 block" style={{ color: colors.text.secondary }}>
                Intensity
              </label>
              <select
                value={newWorkout.intensity}
                onChange={(e) => setNewWorkout((prev) => ({ ...prev, intensity: e.target.value as Intensity }))}
                className="w-full rounded-lg border px-3 py-2.5"
                style={{ borderColor: colors.border.light, color: colors.text.secondary }}
              >
                <option value="low">Low</option>
                <option value="moderate">Moderate</option>
                <option value="high">High</option>
              </select>
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
};
