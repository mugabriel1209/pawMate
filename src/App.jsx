// src/App.jsx
import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, NavLink, useLocation } from 'react-router-dom';
import { Utensils, ShieldCheck, BookOpen, CalendarCheck, PawPrint } from 'lucide-react';
import { fetchIngredients, fetchRecipes } from './services/notionService';
import { trackPageView } from './utils/analytics';

import HomePage from './pages/HomePage';
import IngredientsPage from './pages/IngredientsPage';
import RecipesPage from './pages/RecipesPage';
import PlannerPage from './pages/PlannerPage';
import MyPetPage from './pages/MyPetPage';

function AppLayout({
    ingredients,
    recipes,
    basket,
    setBasket,
    isPro,
    petProfile,
    weeklyPlan,
    setWeeklyPlan,
    loading
}) {
    const location = useLocation();

    // SPA 路由切換時補發 GA4 page_view
    useEffect(() => {
        trackPageView(`${location.pathname}${location.search}`);
    }, [location.pathname, location.search]);

    return (
        <div className="min-h-screen bg-[#FDFBF7] text-gray-800 max-w-md mx-auto shadow-xl relative flex flex-col">
            {/* 頂部品牌標題列 */}
            <header className="sticky top-0 z-30 bg-[#FDFBF7]/95 backdrop-blur-xs border-b border-amber-100 px-4 py-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <span className="font-bold text-amber-950 text-base tracking-tight">🐾 毛孩食伴</span>
                    <span className="text-[10px] bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full font-semibold">
                        人寵共食
                    </span>
                </div>
                <span className="text-[11px] px-2.5 py-0.5 rounded-full font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
                    ● 先行版
                </span>
            </header>

            {/* 主要頁面內容區 */}
            <main className="flex-1 overflow-y-auto">
                {loading ? (
                    <div className="p-12 text-center text-xs text-amber-800 space-y-2">
                        <p className="animate-pulse font-bold">正在同步資料庫...</p>
                    </div>
                ) : (
                    <Routes>
                        <Route
                            path="/"
                            element={
                                <HomePage
                                    basket={basket}
                                    isPro={isPro}
                                    petProfile={petProfile}
                                />
                            }
                        />
                        <Route
                            path="/ingredients"
                            element={
                                <IngredientsPage
                                    ingredients={ingredients}
                                    recipes={recipes}
                                    basket={basket}
                                    setBasket={setBasket}
                                />
                            }
                        />
                        <Route
                            path="/recipes"
                            element={
                                <RecipesPage
                                    recipes={recipes}
                                    ingredients={ingredients}
                                    basket={basket}
                                    setBasket={setBasket}
                                    isPro={isPro}
                                    petProfile={petProfile}
                                />
                            }
                        />
                        <Route
                            path="/planner"
                            element={
                                <PlannerPage
                                    recipes={recipes}
                                    isPro={isPro}
                                    weeklyPlan={weeklyPlan}
                                    setWeeklyPlan={setWeeklyPlan}
                                />
                            }
                        />
                        <Route
                            path="/mypet"
                            element={
                                <MyPetPage
                                    isPro={isPro}
                                    petProfile={petProfile}
                                />
                            }
                        />
                    </Routes>
                )}
            </main>

            {/* 底部導覽列 */}
            <nav className="sticky bottom-0 z-30 bg-white/95 backdrop-blur-xs border-t border-amber-200/80 px-1 py-1.5 grid grid-cols-5 gap-0.5 shadow-[0_-2px_10px_rgba(0,0,0,0.03)]">
                <NavLink
                    to="/"
                    end
                    className={({ isActive }) =>
                        `flex flex-col items-center justify-center py-1 rounded-xl text-[10px] font-bold transition-all ${
                            isActive ? 'text-amber-700 bg-amber-50' : 'text-gray-400 hover:text-gray-600'
                        }`
                    }
                >
                    <Utensils className="w-4 h-4 mb-0.5" />
                    今日共食
                </NavLink>

                <NavLink
                    to="/ingredients"
                    className={({ isActive }) =>
                        `flex flex-col items-center justify-center py-1 rounded-xl text-[10px] font-bold transition-all ${
                            isActive ? 'text-amber-700 bg-amber-50' : 'text-gray-400 hover:text-gray-600'
                        }`
                    }
                >
                    <ShieldCheck className="w-4 h-4 mb-0.5" />
                    食材庫
                </NavLink>

                <NavLink
                    to="/recipes"
                    className={({ isActive }) =>
                        `flex flex-col items-center justify-center py-1 rounded-xl text-[10px] font-bold transition-all relative ${
                            isActive ? 'text-amber-700 bg-amber-50' : 'text-gray-400 hover:text-gray-600'
                        }`
                    }
                >
                    <BookOpen className="w-4 h-4 mb-0.5" />
                    共食食譜
                    {basket.length > 0 && (
                        <span className="absolute top-0.5 right-2 bg-amber-700 text-white text-[9px] px-1 rounded-full leading-tight">
                            {basket.length}
                        </span>
                    )}
                </NavLink>

                <NavLink
                    to="/planner"
                    className={({ isActive }) =>
                        `flex flex-col items-center justify-center py-1 rounded-xl text-[10px] font-bold transition-all relative ${
                            isActive ? 'text-amber-700 bg-amber-50' : 'text-gray-400 hover:text-gray-600'
                        }`
                    }
                >
                    <CalendarCheck className="w-4 h-4 mb-0.5" />
                    採買排程
                    {!isPro && (
                        <span className="absolute top-1 right-2 w-1.5 h-1.5 bg-amber-500 rounded-full" />
                    )}
                </NavLink>

                <NavLink
                    to="/mypet"
                    className={({ isActive }) =>
                        `flex flex-col items-center justify-center py-1 rounded-xl text-[10px] font-bold transition-all ${
                            isActive ? 'text-amber-700 bg-amber-50' : 'text-gray-400 hover:text-gray-600'
                        }`
                    }
                >
                    <PawPrint className="w-4 h-4 mb-0.5" />
                    我的毛孩
                </NavLink>
            </nav>
        </div>
    );
}

export default function App() {
    const [ingredients, setIngredients] = useState([]);
    const [recipes, setRecipes] = useState([]);
    const [basket, setBasket] = useState([]);
    const [loading, setLoading] = useState(true);

    // 先行版封鎖前台自助開啟 PRO
    const isPro = false;

    const [petProfile] = useState({
        name: 'Gabriel',
        species: 'cat',
        weight: 4.5,
        activityFactor: 1.2,
        mealsPerDay: 2,
        allergies: '無',
        autoPortion: true
    });

    const [weeklyPlan, setWeeklyPlan] = useState({
        週一: null,
        週二: null,
        週三: null,
        週四: null,
        週五: null,
        週六: null,
        週日: null
    });

    useEffect(() => {
        let active = true;

        async function loadData() {
            setLoading(true);
            try {
                const [ingData, recData] = await Promise.all([
                    fetchIngredients({ betaOnly: true }),
                    fetchRecipes({ isPro })
                ]);
                if (!active) return;
                setIngredients(ingData || []);
                setRecipes(recData || []);
            } catch (err) {
                console.error('載入資料失敗:', err);
            } finally {
                if (active) setLoading(false);
            }
        }

        loadData();
        return () => {
            active = false;
        };
    }, [isPro]);

    return (
        <Router>
            <AppLayout
                ingredients={ingredients}
                recipes={recipes}
                basket={basket}
                setBasket={setBasket}
                isPro={isPro}
                petProfile={petProfile}
                weeklyPlan={weeklyPlan}
                setWeeklyPlan={setWeeklyPlan}
                loading={loading}
            />
        </Router>
    );
}