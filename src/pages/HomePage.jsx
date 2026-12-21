// src/pages/HomePage.jsx
import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Sparkles,
    Clock,
    Refrigerator,
    HeartPulse,
    Lock,
    ChevronRight,
    CalendarPlus,
    Filter,
    ShoppingBag
} from 'lucide-react';

export default function HomePage({
    recipes = [],
    basket = [],
    setBasket,
    isPro,
    petProfile,
    weeklyPlan,
    setWeeklyPlan
}) {
    const navigate = useNavigate();
    const [activeScene, setActiveScene] = useState('all'); // 'all' | 'quick' | 'fridge' | 'gut'
    const [filterByBasket, setFilterByBasket] = useState(true);
    const [selectedRecipe, setSelectedRecipe] = useState(null);

    const basketIds = useMemo(() => new Set(basket.map((item) => item.id)), [basket]);
    const isBasketFiltering = filterByBasket && basket.length > 0;

    // 計算毛孩每日建議熱量 (RER * 係數)
    const dailyKcal = Math.round(
        70 * Math.pow(Number(petProfile.weight) || 4, 0.75) * (petProfile.activityFactor || 1.2)
    );

    // 情境 ＋ 購物籃食材連動篩選
    const filteredRecipes = useMemo(() => {
        return recipes.filter((r) => {
            if (activeScene === 'quick') {
                const isQuick = r.category?.includes('快煮') || (r.steps && r.steps.length < 180);
                if (!isQuick) return false;
            }
            if (activeScene === 'gut') {
                const isGut = r.healthClaims?.some(
                    (c) => c.includes('腸胃') || c.includes('補水') || c.includes('術後')
                );
                if (!isGut) return false;
            }
            if (isBasketFiltering) {
                const relatedIds = r.relatedIngredientIds || [];
                return relatedIds.some((id) => basketIds.has(id));
            }
            return true;
        });
    }, [recipes, activeScene, isBasketFiltering, basketIds]);

    const handleSceneClick = (scene) => {
        if (scene === 'fridge' && !isPro) {
            navigate('/mypet');
            return;
        }
        setActiveScene(activeScene === scene ? 'all' : scene);
    };

    const handleAddToToday = (recipe) => {
        setWeeklyPlan({ ...weeklyPlan, 週一: recipe });
        alert(`已將「${recipe.title}」加入本週共食行事曆（週一）！`);
    };

    return (
        <div className="p-4 space-y-5 pb-20">
            {/* 1. 頂部狀態列 */}
            {isPro ? (
                <div className="bg-gradient-to-r from-amber-100 to-orange-100 border border-amber-300 p-3.5 rounded-2xl flex items-center justify-between shadow-xs">
                    <div className="flex items-center gap-2.5">
                        <span className="text-xl">{petProfile.species === 'dog' ? '🐶' : '🐱'}</span>
                        <div>
                            <p className="text-xs font-bold text-amber-950">
                                {petProfile.name} 的專屬共食模式
                            </p>
                            <p className="text-[11px] text-amber-800">
                                體重 {petProfile.weight}kg ・ 每日建議 {dailyKcal} kcal
                            </p>
                        </div>
                    </div>
                    <button
                        onClick={() => navigate('/mypet')}
                        className="text-[11px] bg-white/90 text-amber-900 px-2.5 py-1 rounded-lg font-bold shadow-xs cursor-pointer"
                    >
                        切換 / 調整
                    </button>
                </div>
            ) : (
                <button
                    onClick={() => navigate('/mypet')}
                    className="w-full bg-gradient-to-r from-amber-800 to-amber-900 text-white p-3.5 rounded-2xl flex items-center justify-between shadow-md cursor-pointer text-left"
                >
                    <div className="space-y-0.5">
                        <p className="text-xs font-bold flex items-center gap-1.5">
                            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                            建立毛孩檔案，解鎖專屬克數精算
                            <span className="text-[10px] bg-amber-500 text-amber-950 px-1.5 py-0.2 rounded font-extrabold">
                                PRO
                            </span>
                        </p>
                        <p className="text-[11px] text-amber-200/90">
                            自動換算每餐鮮食克數與過敏原避雷提醒
                        </p>
                    </div>
                    <ChevronRight className="w-4 h-4 text-amber-300 shrink-0" />
                </button>
            )}

            {/* 購物籃連動篩選條 */}
            {basket.length > 0 && (
                <div className="bg-white border border-amber-200 p-3.5 rounded-2xl shadow-xs space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5 text-xs font-bold text-amber-950">
                            <ShoppingBag className="w-4 h-4 text-amber-700" />
                            <span>已選食材 ({basket.length})</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                            <button
                                type="button"
                                onClick={() => setFilterByBasket((prev) => !prev)}
                                className={`text-[11px] px-2.5 py-1 rounded-lg font-bold flex items-center gap-1 cursor-pointer transition-all ${
                                    filterByBasket
                                        ? 'bg-amber-700 text-white'
                                        : 'bg-amber-50 text-amber-900 hover:bg-amber-100'
                                }`}
                            >
                                <Filter className="w-3 h-3" />
                                {filterByBasket ? '依購物籃篩選中' : '依購物籃篩選'}
                            </button>
                            {setBasket && (
                                <button
                                    type="button"
                                    onClick={() => setBasket([])}
                                    className="text-[11px] text-gray-400 hover:text-gray-700 px-1.5 cursor-pointer"
                                >
                                    清空
                                </button>
                            )}
                        </div>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                        {basket.map((item) => (
                            <span
                                key={item.id}
                                className="text-[11px] bg-amber-100/90 text-amber-900 px-2 py-0.5 rounded-md font-medium"
                            >
                                {item.name}
                            </span>
                        ))}
                    </div>
                </div>
            )}

            {/* 2. 情境快捷入口 */}
            <div className="space-y-2">
                <h2 className="text-xs font-bold text-gray-500 px-0.5">今天想怎麼煮？</h2>
                <div className="grid grid-cols-3 gap-2">
                    <button
                        onClick={() => handleSceneClick('quick')}
                        className={`p-3 rounded-2xl border text-left space-y-1.5 transition-all cursor-pointer ${
                            activeScene === 'quick'
                                ? 'bg-amber-600 text-white border-amber-600 shadow-sm'
                                : 'bg-white border-amber-100 text-gray-800 hover:border-amber-300'
                        }`}
                    >
                        <Clock className={`w-4 h-4 ${activeScene === 'quick' ? 'text-white' : 'text-amber-600'}`} />
                        <p className="text-xs font-bold leading-tight">15分鐘快煮</p>
                    </button>

                    <button
                        onClick={() => handleSceneClick('fridge')}
                        className={`p-3 rounded-2xl border text-left space-y-1.5 transition-all cursor-pointer relative ${
                            activeScene === 'fridge'
                                ? 'bg-amber-600 text-white border-amber-600 shadow-sm'
                                : 'bg-white border-amber-100 text-gray-800 hover:border-amber-300'
                        }`}
                    >
                        <div className="flex items-center justify-between">
                            <Refrigerator
                                className={`w-4 h-4 ${activeScene === 'fridge' ? 'text-white' : 'text-amber-600'}`}
                            />
                            {!isPro && <Lock className="w-3 h-3 text-amber-600" />}
                        </div>
                        <p className="text-xs font-bold leading-tight">
                            冰箱剩食配對
                            {!isPro && (
                                <span className="block text-[9px] text-amber-700 font-extrabold mt-0.5">[PRO]</span>
                            )}
                        </p>
                    </button>

                    <button
                        onClick={() => handleSceneClick('gut')}
                        className={`p-3 rounded-2xl border text-left space-y-1.5 transition-all cursor-pointer ${
                            activeScene === 'gut'
                                ? 'bg-amber-600 text-white border-amber-600 shadow-sm'
                                : 'bg-white border-amber-100 text-gray-800 hover:border-amber-300'
                        }`}
                    >
                        <HeartPulse
                            className={`w-4 h-4 ${activeScene === 'gut' ? 'text-white' : 'text-amber-600'}`}
                        />
                        <p className="text-xs font-bold leading-tight">腸胃溫和食譜</p>
                    </button>
                </div>
            </div>

            {/* 營養師長期餵食提醒 */}
            <div className="bg-amber-50 border border-amber-200/80 rounded-2xl p-3 text-[11px] text-amber-950 leading-relaxed">
                <p className="font-bold text-amber-900 mb-1">💡 營養師「人寵共食」安全提醒</p>
                <p className="text-gray-700">
                    共食料理為無添加營養補充粉之天然鮮食；人類鍋後續調味時，嚴禁混入蔥、蒜、洋蔥或高鹽湯汁，建議使用不同顏色湯匙分鍋。
                </p>
            </div>

            {/* 3. 今日推薦「一鍋兩吃」食譜卡片 */}
            <div className="space-y-3">
                <div className="flex items-center justify-between">
                    <h2 className="text-sm font-bold text-gray-800">
                        {isBasketFiltering
                            ? `符合購物籃食材的共食食譜 (${filteredRecipes.length})`
                            : `🍲 今日推薦「一鍋兩吃」食譜 (${filteredRecipes.length})`}
                    </h2>
                    {(activeScene !== 'all' || isBasketFiltering) && (
                        <button
                            type="button"
                            onClick={() => {
                                setActiveScene('all');
                                setFilterByBasket(false);
                            }}
                            className="text-xs text-amber-700 font-bold cursor-pointer"
                        >
                            顯示全部
                        </button>
                    )}
                </div>

                {filteredRecipes.length === 0 ? (
                    <div className="bg-white border border-gray-100 rounded-2xl p-6 text-center space-y-2.5 shadow-xs">
                        <p className="text-xs font-bold text-gray-800">沒有符合目前篩選條件的食譜</p>
                        <p className="text-[11px] text-gray-500">
                            可切回顯示全部食譜，或至「食材安全庫」調整勾選食材。
                        </p>
                        <div className="flex justify-center gap-2 pt-1">
                            <button
                                type="button"
                                onClick={() => {
                                    setActiveScene('all');
                                    setFilterByBasket(false);
                                }}
                                className="bg-amber-100 text-amber-900 text-xs px-3 py-1.5 rounded-xl font-bold cursor-pointer"
                            >
                                顯示全部食譜
                            </button>
                            <button
                                type="button"
                                onClick={() => navigate('/ingredients')}
                                className="bg-amber-800 text-white text-xs px-3 py-1.5 rounded-xl font-bold cursor-pointer"
                            >
                                前往食材安全庫
                            </button>
                        </div>
                    </div>
                ) : (
                    filteredRecipes.map((recipe) => (
                        <div
                            key={recipe.id}
                            className="bg-white border border-gray-100 rounded-2xl overflow-hidden shadow-sm"
                        >
                            <div className="relative">
                                <img
                                    src={recipe.image}
                                    alt={recipe.title}
                                    onError={(e) => {
                                        e.target.src = '/images/recipes/chicken-chestnut-stew.jpg';
                                    }}
                                    className="w-full h-44 object-cover bg-gray-100"
                                />
                                {recipe.healthClaims?.length > 0 && (
                                    <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                                        {recipe.healthClaims.map((claim, idx) => (
                                            <span
                                                key={idx}
                                                className="text-xs bg-amber-600/95 text-white px-2.5 py-1 rounded-full font-bold shadow-xs"
                                            >
                                                {claim}
                                            </span>
                                        ))}
                                    </div>
                                )}
                            </div>

                            <div className="p-4 space-y-3">
                                <div className="flex justify-between items-start gap-2">
                                    <h3 className="font-bold text-gray-900 text-base">{recipe.title}</h3>
                                    <span className="text-[11px] bg-gray-100 text-gray-600 px-2 py-0.5 rounded shrink-0">
                                        {recipe.category}
                                    </span>
                                </div>

                                {recipe.target?.length > 0 && (
                                    <p className="text-xs text-amber-900 bg-amber-50/80 border border-amber-200/60 px-2.5 py-1 rounded-lg font-medium">
                                        適用對象：{recipe.target.join('、')}
                                    </p>
                                )}

                                {/* 若已開啟 PRO 與一鍵精算，顯示專屬克數提示 */}
                                {isPro && petProfile.autoPortion && (
                                    <div className="bg-emerald-50 border border-emerald-200 px-3 py-2 rounded-xl text-xs text-emerald-900 flex items-center justify-between">
                                        <span>✨ {petProfile.name} 本餐建議鮮食總重：</span>
                                        <span className="font-extrabold text-sm">
                                            約 {Math.round((dailyKcal / 2) * 0.75)} g
                                        </span>
                                    </div>
                                )}

                                {recipe.ingredientsList && (
                                    <div className="bg-gray-50 p-3 rounded-xl text-xs text-gray-700 space-y-1">
                                        <p className="font-bold text-gray-800">🥗 基準食材份量：</p>
                                        <p className="leading-relaxed whitespace-pre-line">{recipe.ingredientsList}</p>
                                    </div>
                                )}

                                <div className="grid grid-cols-2 gap-2 pt-1">
                                    <button
                                        onClick={() => setSelectedRecipe(recipe)}
                                        className="bg-amber-100 hover:bg-amber-200 text-amber-950 text-xs py-2.5 rounded-xl font-bold transition-all cursor-pointer"
                                    >
                                        查看詳情
                                    </button>
                                    <button
                                        onClick={() => (isPro ? handleAddToToday(recipe) : navigate('/planner'))}
                                        className="bg-amber-800 hover:bg-amber-900 text-white text-xs py-2.5 rounded-xl font-bold transition-all cursor-pointer flex items-center justify-center gap-1"
                                    >
                                        <CalendarPlus className="w-3.5 h-3.5" />
                                        排入本週共食
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </div>

            {/* 查看詳情彈窗（含烹調步驟、人寵分鍋小撇步、Pro 進階客製） */}
            {selectedRecipe && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-xs z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl max-w-sm w-full p-5 space-y-4 shadow-xl max-h-[85vh] overflow-y-auto">
                        <div className="flex justify-between items-start gap-2">
                            <h3 className="text-lg font-bold text-gray-900">{selectedRecipe.title}</h3>
                            <button
                                onClick={() => setSelectedRecipe(null)}
                                className="text-gray-400 hover:text-gray-600 font-bold px-2 cursor-pointer"
                            >
                                ✕
                            </button>
                        </div>

                        {selectedRecipe.steps && (
                            <div className="space-y-1.5 text-xs text-gray-700 whitespace-pre-line leading-relaxed">
                                <p className="font-bold text-amber-900 text-sm">📝 詳細烹調步驟：</p>
                                <p>{selectedRecipe.steps}</p>
                            </div>
                        )}

                        {selectedRecipe.coDiningTip && (
                            <div className="bg-orange-50 border border-orange-100 p-3 rounded-xl text-xs text-orange-900 space-y-1">
                                <p className="font-bold text-orange-800">👨‍🍳 人寵分鍋小撇步</p>
                                <p className="text-gray-700 leading-relaxed whitespace-pre-line">
                                    {selectedRecipe.coDiningTip.replace(/([^\n])([0-9]+[、.])/g, '$1\n$2').trim()}
                                </p>
                            </div>
                        )}

                        {(selectedRecipe.dogSpecialNeeds || selectedRecipe.catSpecialNeeds) && (
                            <div className="border border-amber-300/80 bg-amber-50/80 rounded-xl p-3 space-y-2">
                                <div className="flex items-center justify-between">
                                    <span className="text-xs font-bold text-amber-900">✨ Pro 營養師進階客製調整</span>
                                    <span className="text-[10px] bg-amber-600 text-white px-2 py-0.5 rounded-full font-bold">
                                        PRO
                                    </span>
                                </div>
                                {isPro ? (
                                    <div className="space-y-2 text-xs text-gray-700 whitespace-pre-line">
                                        {selectedRecipe.dogSpecialNeeds && (
                                            <p>
                                                <strong>🐶 狗狗：</strong>
                                                {selectedRecipe.dogSpecialNeeds}
                                            </p>
                                        )}
                                        {selectedRecipe.catSpecialNeeds && (
                                            <p>
                                                <strong>🐱 貓貓：</strong>
                                                {selectedRecipe.catSpecialNeeds}
                                            </p>
                                        )}
                                    </div>
                                ) : (
                                    <button
                                        onClick={() => {
                                            setSelectedRecipe(null);
                                            navigate('/mypet');
                                        }}
                                        className="w-full bg-amber-900 text-white text-xs py-2 rounded-xl font-bold cursor-pointer"
                                    >
                                        🔒 免費試用 14 天解鎖犬貓客製建議
                                    </button>
                                )}
                            </div>
                        )}

                        <button
                            onClick={() => setSelectedRecipe(null)}
                            className="w-full bg-gray-900 text-white text-xs py-2.5 rounded-xl font-medium cursor-pointer"
                        >
                            關閉視窗
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}