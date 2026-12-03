// src/App.jsx
import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import IngredientsPage from './pages/IngredientsPage';
import RecipesPage from './pages/RecipesPage';
import ProPage from './pages/ProPage';
import { fetchNotionIngredients, fetchNotionRecipes } from './services/notionService';
import { BookOpen, Sparkles, Utensils, RefreshCw } from 'lucide-react';

export default function App() {
  const [ingredients, setIngredients] = useState([]);
  const [recipes, setRecipes] = useState([]);
  const [isLoadingNotion, setIsLoadingNotion] = useState(false);
  const [isSynced, setIsSynced] = useState(false);
  const [basket, setBasket] = useState([]);

  useEffect(() => {
    async function loadAllNotionData() {
      setIsLoadingNotion(true);
      const [notionIngredients, notionRecipes] = await Promise.all([
        fetchNotionIngredients(),
        fetchNotionRecipes()
      ]);

      if (notionIngredients && notionIngredients.length > 0) {
        setIngredients(notionIngredients);
        setIsSynced(true);
      }
      if (notionRecipes && notionRecipes.length > 0) {
        setRecipes(notionRecipes);
      }
      setIsLoadingNotion(false);
    }
    loadAllNotionData();
  }, []);

  const toggleBasket = (item) => {
    if (basket.find(b => b.id === item.id)) {
      setBasket(basket.filter(b => b.id !== item.id));
    } else {
      setBasket([...basket, item]);
    }
  };

  // 計算包含已選購物籃食材的食譜數量
  const basketIds = basket.map(b => b.id);
  const matchedRecipesCount = basketIds.length > 0
    ? recipes.filter(r => basketIds.some(id => r.relatedIngredientIds.includes(id))).length
    : null; // null 代表尚未選食材，不顯示紅點徽章

  return (
    <Router>
      <div className="min-h-screen bg-amber-50/40 pb-20">
        <header className="bg-white shadow-sm sticky top-0 z-20 px-4 py-3">
          <div className="max-w-md mx-auto flex justify-between items-center">
            <h1 className="text-base font-bold text-amber-900 flex items-center gap-1.5">
              🐾 毛孩食伴
              <span className="text-[10px] bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full font-medium">
                PawMate PWA
              </span>
            </h1>

            <div className="flex items-center gap-2">
              {isLoadingNotion && (
                <span className="inline-flex items-center gap-1 text-xs text-amber-600 font-medium">
                  <RefreshCw className="w-3 h-3 animate-spin" /> 同步中...
                </span>
              )}
              {!isLoadingNotion && isSynced && (
                <span className="bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-medium text-[10px]">
                  ● Notion 已同步
                </span>
              )}
            </div>
          </div>
        </header>

        <main className="max-w-md mx-auto">
          <Routes>
            <Route
              path="/"
              element={
                <IngredientsPage
                  ingredients={ingredients}
                  basket={basket}
                  toggleBasket={toggleBasket}
                />
              }
            />
            <Route
              path="/recipes"
              element={<RecipesPage basket={basket} recipes={recipes} />}
            />
            <Route
              path="/pro"
              element={<ProPage />}
            />
          </Routes>
        </main>

        <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 py-2 px-6 z-30 shadow-lg">
          <div className="max-w-md mx-auto flex justify-around items-center">
            <NavLink to="/" icon={<Utensils className="w-5 h-5" />} label="食材資料庫" />
            <NavLink to="/recipes" icon={<BookOpen className="w-5 h-5" />} label="共食食譜" badge={matchedRecipesCount} />
            <NavLink to="/pro" icon={<Sparkles className="w-5 h-5" />} label="Pro 專區" />
          </div>
        </nav>
      </div>
    </Router>
  );
}

function NavLink({ to, icon, label, badge }) {
  const location = useLocation();
  const isActive = location.pathname === to;

  return (
    <Link
      to={to}
      className={`flex flex-col items-center gap-1 transition-all relative cursor-pointer ${isActive ? 'text-amber-700 font-bold' : 'text-gray-400 hover:text-gray-600 font-medium'
        }`}
    >
      <div className="relative">
        {icon}
        {badge !== null && badge !== undefined && (
          <span className={`absolute -top-1.5 -right-2.5 text-white text-[10px] min-w-[16px] h-4 px-1 rounded-full flex items-center justify-center font-bold ${badge > 0 ? 'bg-red-500' : 'bg-gray-400'
            }`}>
            {badge}
          </span>
        )}
      </div>
      <span className="text-[11px]">{label}</span>
    </Link>
  );
}