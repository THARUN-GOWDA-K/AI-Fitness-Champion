import { useEffect, useState } from 'react';
import { Card, Button, Input, Modal } from '../components/common';
import { colors } from '../styles/colors';
import { mockDataService } from '../services/mockData';
import { useAsync } from '../hooks';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import { Apple, Plus, Trash2 } from 'lucide-react';

export const NutritionPage = () => {
  const { data: foods } = useAsync(() => mockDataService.getFoods(), true);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const {
    data: savedMeals,
    execute: reloadSavedMeals,
  } = useAsync(() => mockDataService.getMealsForDate(selectedDate), true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFoods, setSelectedFoods] = useState<any[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [pendingFood, setPendingFood] = useState<any | null>(null);
  const [quantity, setQuantity] = useState('1');

  useEffect(() => {
    void reloadSavedMeals();
  }, [selectedDate, reloadSavedMeals]);

  const totalCalories = selectedFoods.reduce((acc, f) => acc + f.calories * f.quantity, 0);
  const totalProtein = selectedFoods.reduce((acc, f) => acc + f.protein * f.quantity, 0);
  const totalCarbs = selectedFoods.reduce((acc, f) => acc + f.carbs * f.quantity, 0);
  const totalFat = selectedFoods.reduce((acc, f) => acc + f.fat * f.quantity, 0);

  const chartData = [
    { name: 'Protein', value: totalProtein * 4, color: colors.primary.main },
    { name: 'Carbs', value: totalCarbs * 4, color: colors.secondary.main },
    { name: 'Fat', value: totalFat * 9, color: colors.warning },
  ];

  const filteredFoods = foods?.filter(f => f.name.toLowerCase().includes(searchQuery.toLowerCase())) || [];

  const addFood = (food: any, qty: number) => {
    setSelectedFoods((prev) => [
      ...prev,
      { ...food, quantity: qty }
    ]);
    setQuantity('1');
  };

  const openAddFoodModal = (food: any) => {
    setPendingFood(food);
    setQuantity('1');
    setShowModal(true);
  };

  const confirmAddFood = () => {
    if (!pendingFood) return;
    const parsedQty = Number.parseFloat(quantity);
    const finalQty = Number.isFinite(parsedQty) && parsedQty > 0 ? parsedQty : 1;
    addFood(pendingFood, finalQty);
    setShowModal(false);
    setPendingFood(null);
  };

  const removeFood = (index: number) => {
    setSelectedFoods(selectedFoods.filter((_, i) => i !== index));
  };

  const saveMeal = async () => {
    if (selectedFoods.length === 0) return;

    await mockDataService.saveMeal({
      date: selectedDate,
      type: 'snack',
      foods: selectedFoods,
      totalCalories,
      totalProtein,
      totalCarbs,
      totalFat,
    });

    setSelectedFoods([]);
    await reloadSavedMeals();
  };

  return (
    <div className="page-stack">
      <div className="section-head">
        <h1 className="text-3xl font-bold" style={{ color: colors.secondary.main }}>
          Nutrition Tracker
        </h1>
        <p style={{ color: colors.text.secondary }}>
          Track your meals and monitor daily nutrition
        </p>
      </div>

      {/* Daily Summary */}
      <Card className="section-block">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <h2 className="text-xl font-bold mb-4" style={{ color: colors.secondary.main }}>
          Today's Intake
        </h2>
          <div className="flex items-center gap-2">
            <label className="text-sm font-semibold" style={{ color: colors.text.secondary }}>
              Date
            </label>
            <Input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
            />
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="p-4 rounded text-center" style={{ backgroundColor: colors.background.secondary }}>
            <div style={{ color: colors.text.tertiary }} className="text-sm">
              Calories
            </div>
            <div className="text-2xl font-bold mt-2" style={{ color: colors.primary.main }}>
              {Math.round(totalCalories)}
            </div>
            <div style={{ color: colors.text.tertiary }} className="text-xs mt-1">
              / 2500 cal
            </div>
          </div>

          <div className="p-4 rounded text-center" style={{ backgroundColor: colors.background.secondary }}>
            <div style={{ color: colors.text.tertiary }} className="text-sm">
              Protein
            </div>
            <div className="text-2xl font-bold mt-2" style={{ color: colors.primary.main }}>
              {Math.round(totalProtein)}g
            </div>
            <div style={{ color: colors.text.tertiary }} className="text-xs mt-1">
              / 150g
            </div>
          </div>

          <div className="p-4 rounded text-center" style={{ backgroundColor: colors.background.secondary }}>
            <div style={{ color: colors.text.tertiary }} className="text-sm">
              Carbs
            </div>
            <div className="text-2xl font-bold mt-2" style={{ color: colors.primary.main }}>
              {Math.round(totalCarbs)}g
            </div>
            <div style={{ color: colors.text.tertiary }} className="text-xs mt-1">
              / 200g
            </div>
          </div>

          <div className="p-4 rounded text-center" style={{ backgroundColor: colors.background.secondary }}>
            <div style={{ color: colors.text.tertiary }} className="text-sm">
              Fat
            </div>
            <div className="text-2xl font-bold mt-2" style={{ color: colors.primary.main }}>
              {Math.round(totalFat)}g
            </div>
            <div style={{ color: colors.text.tertiary }} className="text-xs mt-1">
              / 70g
            </div>
          </div>
        </div>

        {/* Macro Chart */}
        {selectedFoods.length > 0 && (
          <div className="h-48 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={chartData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={2}
                  dataKey="value"
                >
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}
      </Card>

      {/* Add Food */}
      <Card className="section-block">
        <div className="flex gap-2 mb-4">
          <Input
            placeholder="Search foods..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <Button
            variant="primary"
            onClick={() => {
              if (filteredFoods.length > 0) {
                openAddFoodModal(filteredFoods[0]);
              }
            }}
            style={{ backgroundColor: colors.primary.main, color: colors.primary.contrast }}
          >
            <Plus size={20} />
          </Button>
        </div>

        {filteredFoods.length > 0 && (
          <div className="space-y-2">
            {filteredFoods.map((food) => (
              <div
                key={food.id}
                className="flex items-center gap-2 p-3 rounded hover:bg-gray-100 cursor-pointer"
                style={{ backgroundColor: colors.background.secondary }}
                onClick={() => {
                  openAddFoodModal(food);
                }}
              >
                <Apple size={20} style={{ color: colors.primary.main }} />
                <div className="flex-1">
                  <div className="font-semibold" style={{ color: colors.secondary.main }}>
                    {food.name}
                  </div>
                  <div style={{ color: colors.text.tertiary }} className="text-sm">
                    {food.calories} cal • P: {food.protein}g • C: {food.carbs}g • F: {food.fat}g
                  </div>
                </div>
                <Button variant="primary" size="sm" onClick={() => openAddFoodModal(food)}>
                  Add
                </Button>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Logged Foods */}
      {selectedFoods.length > 0 && (
        <Card className="section-block">
          <h3 className="text-lg font-bold mb-4" style={{ color: colors.secondary.main }}>
            Logged Foods ({selectedFoods.length})
          </h3>
          <div className="space-y-2">
            {selectedFoods.map((food, index) => (
              <div
                key={index}
                className="flex items-center justify-between p-3 rounded"
                style={{ backgroundColor: colors.background.secondary }}
              >
                <div>
                  <div className="font-semibold" style={{ color: colors.secondary.main }}>
                    {food.quantity}x {food.name}
                  </div>
                  <div style={{ color: colors.text.tertiary }} className="text-sm">
                    {Math.round(food.calories * food.quantity)} cal
                  </div>
                </div>
                <button
                  onClick={() => removeFood(index)}
                  className="p-2 hover:opacity-70 transition"
                >
                  <Trash2 size={20} style={{ color: colors.danger }} />
                </button>
              </div>
            ))}
          </div>
          <div className="flex justify-end">
            <Button
              variant="primary"
              onClick={saveMeal}
              style={{ backgroundColor: colors.primary.main, color: colors.primary.contrast }}
            >
              Save Meal to Database
            </Button>
          </div>
        </Card>
      )}

      {(savedMeals || []).length > 0 && (
        <Card className="section-block">
          <h3 className="text-lg font-bold" style={{ color: colors.secondary.main }}>
            Saved Meals ({selectedDate})
          </h3>
          <div className="space-y-2">
            {(savedMeals || []).map((meal) => (
              <div key={meal.id} className="p-3 rounded-lg" style={{ backgroundColor: colors.background.secondary }}>
                <div className="flex items-center justify-between">
                  <div className="font-semibold" style={{ color: colors.secondary.main }}>
                    {meal.type.toUpperCase()}
                  </div>
                  <div className="text-sm" style={{ color: colors.text.tertiary }}>
                    {Math.round(meal.totalCalories)} cal
                  </div>
                </div>
                <div className="text-sm mt-1" style={{ color: colors.text.tertiary }}>
                  P {Math.round(meal.totalProtein)}g • C {Math.round(meal.totalCarbs)}g • F {Math.round(meal.totalFat)}g
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      <Modal
        isOpen={showModal}
        title={pendingFood ? `Add ${pendingFood.name}` : 'Add Food'}
        onClose={() => {
          setShowModal(false);
          setPendingFood(null);
        }}
        footer={
          <>
            <Button variant="outline" onClick={() => {
              setShowModal(false);
              setPendingFood(null);
            }}>
              Cancel
            </Button>
            <Button
              variant="primary"
              onClick={confirmAddFood}
              style={{ backgroundColor: colors.primary.main, color: colors.primary.contrast }}
            >
              Add to Log
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          {pendingFood ? (
            <div className="p-3 rounded-lg" style={{ backgroundColor: colors.background.secondary }}>
              <div className="font-semibold" style={{ color: colors.secondary.main }}>
                {pendingFood.name}
              </div>
              <div className="text-sm" style={{ color: colors.text.tertiary }}>
                {pendingFood.calories} cal per serving • P {pendingFood.protein}g • C {pendingFood.carbs}g • F {pendingFood.fat}g
              </div>
            </div>
          ) : (
            <p style={{ color: colors.text.secondary }}>Select a food item to continue.</p>
          )}
          <Input
            label="Servings"
            type="number"
            min={0.25}
            step={0.25}
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
          />
        </div>
      </Modal>
    </div>
  );
};
