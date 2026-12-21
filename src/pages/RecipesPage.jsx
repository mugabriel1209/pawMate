// src/pages/RecipesPage.jsx
import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    BookOpen,
    ShoppingBag,
    Filter,
    Lock,
    Sparkles,
    X,
    ArrowLeft
} from 'lucide-react';

export default function RecipesPage({
    recipes = [],
    basket = [],
    setBasket,
    isPro = false
}) {
    const navigate = useNavigate();
    const [onlyMatched, setOnlyMatched] = useState(true);
    const [selectedRecipe, setSelectedRecipe] = useState(null);

    const safeRecipes = Array.isArray(recipes) ? recipes : [];
    const safeBasket = Array.isArray(basket) ? basket : [];
    const basketIds = useMemo(() => new Set(safeBasket.map((b) => b.id)), [safeBasket]);

    const isFiltering = onlyMatched && safeBasket.length > 0;

    const displayedRecipes = useMemo(() => {
        if (!isFiltering) return safeRecipes;

        return safeRecipes
            .map((r) => {
                const relatedIds = Array.isArray(r.relatedIngredientIds) ? r.relatedIngredientIds : [];
                const matchCount = relatedIds.filter((id) => basketIds.has(id)).length;
                return { recipe: r, matchCount };
            })
            .filter((entry) => entry.matchCount > 0)
            .sort((a, b) => b.matchCount - a.matchCount)
            .map((entry) => entry.recipe);
    }, [safeRecipes, isFiltering, basketIds]);

    const clearBasket = () => {
        if (typeof setBasket === 'function') {
            setBasket([]);
        }
    };

    return (
        <div className="p-4 space-y-5 pb-24">
            {/* 1. 已勾選食材排列在最上面 */}
            <div className="bg-white border border-amber-200 p-4 rounded-2xl shadow-xs space-y-3">
                <div className="flex justify-between items-center gap-2">
                    <h2 className="text-sm font-bold text-amber-900 flex items-center gap-1.5">
                        <ShoppingBag className="w-4 h-4 text-amber-700" />
                        已選食材 ({safeBasket.length})
                    </h2>
                    <div className="flex items-center gap-1.5">
                        {safeBasket.length > 0 && (
                            <>
                                <button
                                    type="button"
                                    onClick={() => setOnlyMatched((prev) => !prev)}
                                    className={`text-xs px-2.5 py-1 rounded-lg font-medium flex items-center gap-1 cursor-pointer transition-all ${
                                        onlyMatched
                                            ? 'bg-amber-600 text-white'
                                            : 'bg-amber-100 text-amber-800 hover:bg-amber-200'
                                    }`}
                                >
                                    <Filter className="w-3 h-3" />
                                    {onlyMatched ? '已篩選關聯' : '顯示全部'}
                                </button>
                                <button
                                    type="button"
                                    onClick={clearBasket}
                                    className="text-xs text-gray-500 hover:text-gray-800 px-1.5 py-1 cursor-pointer"
                                >
                                    清空
                                </button>
                            </>
                        )}
                    </div>
                </div>

                {safeBasket.length === 0 ? (
                    <div className="flex items-center justify-between gap-2 text-xs text-gray-500">
                        <span>尚未勾選食材，目前顯示全部共食食譜。</span>
                        <button
                            type="button"
                            onClick={() => navigate('/ingredients')}
                            className="text-amber-800 font-bold shrink-0 hover:underline cursor-pointer flex items-center gap-1"
                        >
                            <ArrowLeft className="w-3.5 h-3.5" /> 去勾選
                        </button>
                    </div>
                ) : (
                    <div className="flex flex-wrap gap-1.5">
                        {safeBasket.map((item) => (
                            <span
                                key={item.id}
                                className="text-xs bg-amber-100 text-amber-900 px-2.5 py-1 rounded-lg font-medium"
                            >
                                {item.name}
                            </span>
                        ))}
                    </div>
                )}
            </div>

            {/* 2. 營養師「人寵共食」長期餵食提醒 */}
            <div className="bg-amber-50 border border-amber-200/90 rounded-2xl p-3.5 space-y-2 text-xs text-amber-950 leading-relaxed shadow-xs">
                <p className="font-bold text-amber-900 flex items-center gap-1.5 text-sm">
                    <span>💡</span> 營養師的「人寵共食」長期餵食提醒
                </p>
                <div className="space-y-1.5 text-gray-700">
                    <p>
                        <strong className="text-amber-900 font-bold">1. 鮮食定位：</strong>
                        人寵共食料理屬於「無添加營養補充粉」的天然鮮食。
                    </p>
                    <p>
                        <strong className="text-amber-900 font-bold">2. 安全禁忌再確認：</strong>
                        人類鍋後續調味時，絕對不可將含蔥花、蒜粉、洋蔥、醬油或高鹽分的湯汁混入毛孩碗中，建議使用不同顏色的湯匙進行分鍋，避免誤用。
                    </p>
                </div>
            </div>

            {/* 3. 食譜列表標題 */}
            <div className="flex justify-between items-center">
                <h2 className="text-sm font-bold text-gray-700 flex items-center gap-1.5">
                    <BookOpen className="w-4 h-4 text-amber-700" />
                    {isFiltering
                        ? `符合所選食材的食譜 (${displayedRecipes.length})`
                        : `人寵共食推薦食譜 (${displayedRecipes.length})`}
                </h2>
            </div>

            {/* 空狀態 */}
            {displayedRecipes.length === 0 ? (
                <div className="bg-white border border-gray-100 rounded-2xl p-8 text-center space-y-3 shadow-xs">
                    <p className="text-sm font-bold text-gray-700">找不到符合所選食材的食譜</p>
                    <p className="text-xs text-gray-400 leading-relaxed">
                        請確認 Notion 食譜的 Relation 欄位已關聯這些食材，或改為顯示全部食譜。
                    </p>
                    <div className="flex justify-center gap-2">
                        {isFiltering && (
                            <button
                                type="button"
                                onClick={() => setOnlyMatched(false)}
                                className="bg-amber-100 hover:bg-amber-200 text-amber-900 text-xs px-4 py-2 rounded-xl font-bold cursor-pointer"
                            >
                                顯示全部食譜 ({safeRecipes.length})
                            </button>
                        )}
                        <button
                            type="button"
                            onClick={() => navigate('/ingredients')}
                            className="bg-amber-800 hover:bg-amber-900 text-white text-xs px-4 py-2 rounded-xl font-bold cursor-pointer"
                        >
                            回食材安全庫
                        </button>
                    </div>
                </div>
            ) : (
                <div className="space-y-4">
                    {displayedRecipes.map((recipe) => {
                        const hasDetails =
                            recipe.steps ||
                            recipe.coDiningTip ||
                            recipe.dogSpecialNeeds ||
                            recipe.catSpecialNeeds;

                        const relatedIds = Array.isArray(recipe.relatedIngredientIds)
                            ? recipe.relatedIngredientIds
                            : [];
                        const matchedCount = relatedIds.filter((id) => basketIds.has(id)).length;

                        return (
                            <div
                                key={recipe.id}
                                className="bg-white rounded-2xl overflow-hidden shadow-xs border border-gray-100"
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
                                    <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                                        {matchedCount > 0 && (
                                            <span className="text-xs bg-emerald-700/95 text-white px-2.5 py-1 rounded-full font-bold shadow-xs">
                                                符合 {matchedCount} 項食材
                                            </span>
                                        )}
                                        {recipe.healthClaims?.map((claim, idx) => (
                                            <span
                                                key={idx}
                                                className="text-xs bg-amber-600/95 text-white px-2.5 py-1 rounded-full font-bold shadow-xs"
                                            >
                                                {claim}
                                            </span>
                                        ))}
                                    </div>
                                </div>

                                <div className="p-4 space-y-3">
                                    <div className="flex justify-between items-start gap-2">
                                        <h3 className="font-bold text-gray-900 text-base">{recipe.title}</h3>
                                        <span className="text-[11px] bg-gray-100 text-gray-600 px-2 py-0.5 rounded shrink-0">
                                            {recipe.category}
                                        </span>
                                    </div>

                                    {recipe.target?.length > 0 && (
                                        <p className="text-xs text-amber-900/90 bg-amber-50/80 border border-amber-200/60 px-2.5 py-1 rounded-lg font-medium">
                                            適用對象：{recipe.target.join('、')}
                                        </p>
                                    )}

                                    {recipe.ingredientsList && (
                                        <div className="bg-gray-50 p-3 rounded-xl text-xs text-gray-700 space-y-1">
                                            <p className="font-bold text-gray-800">🥗 基準食材份量：</p>
                                            <p className="leading-relaxed whitespace-pre-line">
                                                {recipe.ingredientsList}
                                            </p>
                                        </div>
                                    )}

                                    {hasDetails && (
                                        <button
                                            type="button"
                                            onClick={() => setSelectedRecipe(recipe)}
                                            className="w-full bg-amber-50 hover:bg-amber-100 text-amber-900 text-xs py-2.5 rounded-xl font-bold transition-all cursor-pointer"
                                        >
                                            查看詳情
                                        </button>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {/* 食譜詳情彈窗 */}
            {selectedRecipe && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-xs z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl max-w-sm w-full p-5 space-y-4 shadow-xl max-h-[85vh] overflow-y-auto">
                        <div className="flex justify-between items-start gap-2">
                            <h3 className="text-lg font-bold text-gray-900">{selectedRecipe.title}</h3>
                            <button
                                type="button"
                                onClick={() => setSelectedRecipe(null)}
                                className="text-gray-400 hover:text-gray-600 font-bold px-2 cursor-pointer"
                            >
                                <X className="w-4 h-4" />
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
                            <div className="border border-amber-300/80 bg-gradient-to-br from-amber-50/90 to-yellow-50/60 rounded-xl p-3 space-y-2">
                                <div className="flex items-center justify-between">
                                    <span className="text-xs font-bold text-amber-900 flex items-center gap-1">
                                        <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                                        Pro 營養師進階客製調整
                                    </span>
                                    <span className="text-[10px] bg-amber-600 text-white px-2 py-0.5 rounded-full font-bold">
                                        PRO 專屬
                                    </span>
                                </div>

                                {isPro ? (
                                    <div className="space-y-2 text-xs text-gray-700 whitespace-pre-line leading-relaxed">
                                        {selectedRecipe.dogSpecialNeeds && (
                                            <div className="bg-white/80 p-2.5 rounded-lg border border-amber-200/50">
                                                <p className="font-bold text-amber-900 mb-1">🐶 狗狗特殊營養需求：</p>
                                                <p>{selectedRecipe.dogSpecialNeeds}</p>
                                            </div>
                                        )}
                                        {selectedRecipe.catSpecialNeeds && (
                                            <div className="bg-white/80 p-2.5 rounded-lg border border-amber-200/50">
                                                <p className="font-bold text-amber-900 mb-1">🐱 貓貓特殊營養需求：</p>
                                                <p>{selectedRecipe.catSpecialNeeds}</p>
                                            </div>
                                        )}
                                    </div>
                                ) : (
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setSelectedRecipe(null);
                                            navigate('/mypet');
                                        }}
                                        className="w-full bg-amber-900 hover:bg-amber-800 text-white text-xs py-2 rounded-xl font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                                    >
                                        <Lock className="w-3 h-3" /> 前往我的毛孩解鎖 PRO 調整
                                    </button>
                                )}
                            </div>
                        )}

                        <button
                            type="button"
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