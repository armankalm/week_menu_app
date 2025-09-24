"use client";

import { useEffect, useState } from "react";

// типы данных меню
type MenuData = {
  [day: string]: {
    [meal: string]: {
      [dish: string]: string[];
    };
  };
};

export default function Home() {
  const [menuData, setMenuData] = useState<MenuData | null>(null);
  const [selectedDay, setSelectedDay] = useState<string>("");
  const [mealName, setMealName] = useState<string>("");
  const [mealMenu, setMealMenu] = useState<{ [dish: string]: string[] } | null>(
      null
  );
  const [showAll, setShowAll] = useState(false);

  const days = [
    "Воскресенье",
    "Понедельник",
    "Вторник",
    "Среда",
    "Четверг",
    "Пятница",
    "Суббота",
  ];

  // загружаем данные меню
  useEffect(() => {
    async function loadMenu() {
      try {
        const res = await fetch("/api/menu");
        const data: MenuData = await res.json();
        setMenuData(data);
      } catch (err) {
        console.error("Ошибка загрузки меню:", err);
      }
    }
    loadMenu();
  }, []);

  // вычисляем текущий день и приём пищи (только на клиенте)
  useEffect(() => {
    if (!menuData) return;

    const now = new Date();
    const todayIdx = now.getDay();
    const todayName = days[todayIdx];
    setSelectedDay(todayName);

    const hours = now.getHours();
    let currentMeal = "";
    if (hours >= 6 && hours < 12) currentMeal = "Завтрак";
    else if (hours >= 12 && hours < 18) currentMeal = "Обед";
    else currentMeal = "Ужин";

    setMealName(currentMeal);

    const todayMenu = menuData[todayName];
    setMealMenu(todayMenu?.[currentMeal] || null);
  }, [menuData]);

  // при смене дня или приёма пищи
  useEffect(() => {
    if (!menuData || !selectedDay || !mealName) return;
    setMealMenu(menuData[selectedDay]?.[mealName] || null);
  }, [menuData, selectedDay, mealName]);

  // пока данные грузятся
  if (!menuData) {
    return (
        <main className="p-6">
          <p className="text-gray-600">Меню загружается...</p>
        </main>
    );
  }

  const todayMenu = menuData[selectedDay] || null;

  return (
      <main className="p-6 max-w-3xl mx-auto">
        <h1 className="text-2xl font-bold mb-6">
          Меню: {selectedDay} {showAll ? "" : `— ${mealName}`}
        </h1>

        {/* выбор дня недели */}
        <div className="mb-6">
          <label className="mr-2 font-medium">Выбери день:</label>
          <select
              value={selectedDay}
              onChange={(e) => setSelectedDay(e.target.value)}
              className="border p-2 rounded"
          >
            {days.map((day) => (
                <option key={day} value={day}>
                  {day}
                </option>
            ))}
          </select>
        </div>

        {/* переключение режима */}
        <button
            onClick={() => setShowAll((prev) => !prev)}
            className="mb-6 px-4 py-2 bg-blue-600 text-white rounded-lg shadow hover:bg-blue-700 transition"
        >
          {showAll ? "Показать только текущее" : "Показать все приёмы пищи"}
        </button>

        {/* вывод меню */}
        <div className="space-y-6">
          {showAll
              ? todayMenu &&
              Object.entries(todayMenu).map(([meal, dishes]) => (
                  <MealBlock key={meal} meal={meal} dishes={dishes} />
              ))
              : mealMenu &&
              Object.entries(mealMenu).map(([dish, ingredients]) => (
                  <DishBlock key={dish} dish={dish} ingredients={ingredients} />
              ))}
        </div>
      </main>
  );
}

// компонент: блок с приёмом пищи
function MealBlock({
                     meal,
                     dishes,
                   }: {
  meal: string;
  dishes: { [dish: string]: string[] };
}) {
  return (
      <div className="border rounded-lg p-4 shadow ">
        <h2 className="text-xl font-semibold mb-3">{meal}</h2>
        {Object.entries(dishes).map(([dish, ingredients]) => (
            <DishBlock key={dish} dish={dish} ingredients={ingredients} />
        ))}
      </div>
  );
}

// компонент: блок с блюдом
function DishBlock({ dish, ingredients }: { dish: string; ingredients: string[] }) {
  return (
      <div className="mb-4">
        <h3 className="text-lg font-medium">{dish}</h3>
        <ul className="list-disc list-inside ml-4">
          {ingredients.map((ing, idx) => (
              <li key={idx}>{ing}</li>
          ))}
        </ul>
      </div>
  );
}
