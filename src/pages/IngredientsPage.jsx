// src/pages/IngredientsPage.jsx
import React, { useMemo, useState } from 'react';
import {
    Search,
    Check,
    ShoppingBag,
    UtensilsCrossed,
    X,
    ChevronUp,
    ChevronDown
} from 'lucide-react';

const CATEGORIES = ['全部', '肉類', '海鮮', '蔬菜', '根莖', '辛香料', '其他類'];

function getSafetyBadge(value) {
    const text = String(value || '');
    if (text.includes('禁') || text.includes('毒') || text.includes('不可') || text.includes('紅')) {
        return { label: text || '禁忌', cls: 'bg-red-100 text-red-800 border-red-200' };
    }
    if (text.includes('慎') || text.includes('少') || text.includes('黃')) {
        return { label: text || '慎食', cls: 'bg-amber-100 text-amber-800 border-amber-200' };
    }
    return { label: text || '適量', cls: 'bg-emerald-100 text-emerald-800 border-emerald-200' };
}

export default function IngredientsPage({ ingredients = [], recipes = [], basket = [], setBasket }) {
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('全部');
    const [selectedIngredient, setSelectedIngredient] = useState(null);
    const [showMatchedPanel, setShowMatchedPanel] = useState(true);
    const [activeRecipe, setActiveRecipe] = useState(null);

    const safeBasket = Array.isArray(basket) ? basket : [];
    const safeIngredients = Array.isArray(ingredients) ? ingredients : [];
    const safeRecipes = Array.isArray(recipes) ? recipes : [];

    const basketIds = useMemo(() => new Set(safeBasket.map((item) => item.id)), [safeBasket]);

    const filteredIngredients = useMemo(() => {
        const q = searchTerm.trim().toLowerCase();
        return safeIngredients.filter((item) => {
            const matchCategory =
                selectedCategory === '全部' ||
                item.category === selectedCategory ||
                (selectedCategory === '辛香料' &&
                    (item.category?.includes('辛') || item.category?.includes('香料')));

            const matchText =
                !q ||
                item.name?.toLowerCase().includes(q) ||
                item.englishName?.toLowerCase().includes(q) ||
                item.features?.toLowerCase().includes(q);

            return matchCategory && matchText;
        });
    }, [safeIngredients, searchTerm, selectedCategory]);

    const matchedRecipes = useMemo(() => {
        if (!safeBasket.length || !safeRecipes.length) return [];

        return safeRecipes
            .map((recipe) => {
                const relatedIds = Array.isArray(recipe.relatedIngredientIds)
                    ? recipe.relatedIngredientIds
                    : [];
                const matchCount = relatedIds.filter((id) => basketIds.has(id)).length;
                return { recipe, matchCount };
            })
            .filter((entry) => entry.matchCount > 0)
            .sort((a, b) => b.matchCount - a.matchCount)
            .map((entry) => entry.recipe);
    }, [safeBasket, basketIds, safeRecipes]);

    const toggleBasket = (item) => {
        if (typeof setBasket !== 'function') {
            console.warn('setBasket is not a function');
            return;
        }
        setBasket((prev) => {
            const list = Array.isArray(prev) ? prev : [];
            const exists = list.some((b) => b.id === item.id);
            return exists ? list.filter((b) => b.id !== item.id) : [...list, item];
        });
    };

    const clearBasket = () => {
        if (typeof setBasket !== 'function') {
            console.warn('setBasket is not a function');
            return;
        }
        setBasket([]);
    };

    return (
        <div className="p-4 space-y-4 pb-28">
            {/* 搜尋與分類列 */}
            <div className="bg-white border border-amber-200/80 rounded-2xl p-3.5 space-y-3 shadow-xs">
                <div className="relative">
                    <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                        type="text"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        placeholder="搜尋食材名稱、英文或功效..."
                        className="w-full pl-9 pr-3 py-2 text-xs bg-[#FDFBF7] border border-amber-200/70 rounded-xl focus:outline-none focus:border-amber-500"
                    />
                </div>

                <div className="flex gap-1.5 overflow-x-auto pb-0.5">
                    {CATEGORIES.map((cat) => {
                        const active = selectedCategory === cat;
                        return (
                            <button
                                key={cat}
                                type="button"
                                onClick={() => setSelectedCategory(cat)}
                                className={`px-3 py-1.5 rounded-xl text-xs font-bold shrink-0 cursor-pointer transition-all ${
                                    active
                                        ? 'bg-amber-700 text-white shadow-xs'
                                        : 'bg-amber-50 text-amber-900 hover:bg-amber-100'
                                }`}
                            >
                                {cat}
                            </button>
                        );
                    })}
                </div>

                <div className="flex items-center justify-between text-[11px] text-gray-500 pt-0.5">
                    <span>共 {filteredIngredients.length} 項食材</span>
                    <span className="flex items-center gap-1 text-amber-800 font-semibold">
                        <ShoppingBag className="w-3.5 h-3.5" /> 已勾選 {safeBasket.length} 項
                    </span>
                </div>
            </div>

            {/* 食材列表 */}
            {filteredIngredients.length === 0 ? (
                <div className="bg-white border border-gray-100 rounded-2xl p-8 text-center text-xs text-gray-400">
                    找不到符合條件的食材，試試切換分類或清除搜尋關鍵字。
                </div>
            ) : (
                <div className="space-y-3">
                    {filteredIngredients.map((item) => {
                        const isSelected = basketIds.has(item.id);
                        const dogBadge = getSafetyBadge(item.dogSafe);
                        const catBadge = getSafetyBadge(item.catSafe);

                        return (
                            <div
                                key={item.id}
                                className={`bg-white rounded-2xl p-3.5 border transition-all shadow-xs ${
                                    isSelected ? 'border-amber-500 ring-1 ring-amber-400/60' : 'border-gray-100'
                                }`}
                            >
                                <div className="flex gap-3">
                                    <img
                                        src={item.image}
                                        alt={item.name}
                                        onError={(e) => {
                                            e.target.src =
                                                'https://images.unsplash.com/photo-1540420773420-3366772f4999?w=300';
                                        }}
                                        className="w-16 h-16 rounded-xl object-cover bg-gray-100 shrink-0"
                                    />

                                    <div className="flex-1 min-w-0 space-y-1.5">
                                        <div className="flex items-start justify-between gap-2">
                                            <div className="min-w-0">
                                                <h3 className="text-sm font-bold text-gray-900 truncate">
                                                    {item.name}
                                                </h3>
                                                <p className="text-[11px] text-gray-400">
                                                    {item.category} ・ {item.qi} / {item.flavor}
                                                </p>
                                            </div>

                                            <button
                                                type="button"
                                                onClick={() => toggleBasket(item)}
                                                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold flex items-center gap-1 shrink-0 cursor-pointer transition-all ${
                                                    isSelected
                                                        ? 'bg-amber-700 text-white'
                                                        : 'bg-amber-50 text-amber-900 hover:bg-amber-100'
                                                }`}
                                            >
                                                <Check className="w-3 h-3" />
                                                {isSelected ? '已選' : '勾選'}
                                            </button>
                                        </div>

                                        <div className="flex flex-wrap gap-1.5 text-[10px] font-bold">
                                            <span className={`px-2 py-0.5 rounded-md border ${dogBadge.cls}`}>
                                                🐶 {dogBadge.label}
                                            </span>
                                            <span className={`px-2 py-0.5 rounded-md border ${catBadge.cls}`}>
                                                🐱 {catBadge.label}
                                            </span>
                                            {item.giLevel && (
                                                <span className="px-2 py-0.5 rounded-md bg-gray-100 text-gray-700">
                                                    {item.giLevel}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                {item.warnings?.length > 0 && (
                                    <div className="mt-2.5 text-[11px] text-red-700 bg-red-50 border border-red-100 rounded-xl px-2.5 py-1.5">
                                        {item.warnings.join('、')}
                                    </div>
                                )}

                                <button
                                    type="button"
                                    onClick={() => setSelectedIngredient(item)}
                                    className="mt-2.5 w-full text-center text-[11px] font-bold text-amber-900 bg-[#FDFBF7] hover:bg-amber-50 border border-amber-200/70 py-1.5 rounded-xl cursor-pointer"
                                >
                                    查看膳食屬性與提醒
                                </button>
                            </div>
                        );
                    })}
                </div>
            )}

            {/* 勾選食材後即時出現的對應食譜面板 */}
            {safeBasket.length > 0 && (
                <div className="sticky bottom-16 z-20 bg-white/95 backdrop-blur-xs border border-amber-300 rounded-2xl shadow-lg p-3 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                        <button
                            type="button"
                            onClick={() => setShowMatchedPanel((prev) => !prev)}
                            className="flex items-center gap-1.5 text-xs font-bold text-amber-950 cursor-pointer"
                        >
                            <UtensilsCrossed className="w-4 h-4 text-amber-700" />
                            <span>
                                已選 {safeBasket.length} 項食材・可搭配 {matchedRecipes.length} 道食譜
                            </span>
                            {showMatchedPanel ? (
                                <ChevronDown className="w-3.5 h-3.5 text-amber-700" />
                            ) : (
                                <ChevronUp className="w-3.5 h-3.5 text-amber-700" />
                            )}
                        </button>

                        <button
                            type="button"
                            onClick={clearBasket}
                            className="text-[11px] text-gray-500 hover:text-gray-800 cursor-pointer"
                        >
                            清空
                        </button>
                    </div>

                    {showMatchedPanel &&
                        (matchedRecipes.length === 0 ? (
                            <p className="text-[11px] text-gray-500 bg-amber-50/70 rounded-xl px-3 py-2">
                                目前食譜庫尚無直接關聯這組食材的料理（請確認 Notion 食譜的 Relation 欄位已關聯食材）。
                            </p>
                        ) : (
                            <div className="flex gap-2 overflow-x-auto pb-1">
                                {matchedRecipes.map((recipe) => (
                                    <button
                                        key={recipe.id}
                                        type="button"
                                        onClick={() => setActiveRecipe(recipe)}
                                        className="shrink-0 w-44 bg-[#FDFBF7] border border-amber-200/80 rounded-xl p-2 text-left space-y-1.5 hover:border-amber-400 transition-all cursor-pointer"
                                    >
                                        <img
                                            src={recipe.image}
                                            alt={recipe.title}
                                            onError={(e) => {
                                                e.target.src = '/images/recipes/chicken-chestnut-stew.jpg';
                                            }}
                                            className="w-full h-20 object-cover rounded-lg bg-gray-100"
                                        />
                                        <p className="text-xs font-bold text-gray-900 truncate">{recipe.title}</p>
                                        <p className="text-[10px] text-amber-800 font-medium">點擊查看分鍋與步驟</p>
                                    </button>
                                ))}
                            </div>
                        ))}
                </div>
            )}

            {/* 食材詳情彈窗 */}
            {selectedIngredient && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-xs z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl max-w-sm w-full p-5 space-y-3 shadow-xl max-h-[85vh] overflow-y-auto">
                        <div className="flex items-start justify-between gap-2">
                            <div>
                                <h3 className="text-base font-bold text-gray-900">{selectedIngredient.name}</h3>
                                <p className="text-[11px] text-gray-500">
                                    {selectedIngredient.category} ・ 四氣：{selectedIngredient.qi} ・ 五味：
                                    {selectedIngredient.flavor}
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setSelectedIngredient(null)}
                                className="text-gray-400 hover:text-gray-700 cursor-pointer"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </div>

                        <div className="grid grid-cols-2 gap-2 text-xs">
                            <div className="bg-amber-50 rounded-xl p-2.5">
                                <p className="text-[10px] text-gray-500">🐶 狗狗安全度</p>
                                <p className="font-bold text-gray-900">{selectedIngredient.dogSafe}</p>
                            </div>
                            <div className="bg-amber-50 rounded-xl p-2.5">
                                <p className="text-[10px] text-gray-500">🐱 貓咪安全度</p>
                                <p className="font-bold text-gray-900">{selectedIngredient.catSafe}</p>
                            </div>
                        </div>

                        <div className="bg-gray-50 rounded-xl p-3 text-xs text-gray-700 space-y-1">
                            <p className="font-bold text-gray-900">🥗 食材特色</p>
                            <p className="whitespace-pre-line leading-relaxed">{selectedIngredient.features}</p>
                        </div>

                        <div className="bg-orange-50 border border-orange-100 rounded-xl p-3 text-xs text-orange-950 space-y-1">
                            <p className="font-bold text-orange-800">💡 營養師提醒</p>
                            <p className="whitespace-pre-line leading-relaxed">{selectedIngredient.notice}</p>
                        </div>

                        <button
                            type="button"
                            onClick={() => setSelectedIngredient(null)}
                            className="w-full bg-gray-900 text-white text-xs py-2.5 rounded-xl font-bold cursor-pointer"
                        >
                            關閉
                        </button>
                    </div>
                </div>
            )}

            {/* 配對食譜詳情彈窗 */}
            {activeRecipe && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-xs z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl max-w-sm w-full p-5 space-y-3 shadow-xl max-h-[85vh] overflow-y-auto">
                        <div className="flex items-start justify-between gap-2">
                            <h3 className="text-base font-bold text-gray-900">{activeRecipe.title}</h3>
                            <button
                                type="button"
                                onClick={() => setActiveRecipe(null)}
                                className="text-gray-400 hover:text-gray-700 cursor-pointer"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </div>

                        {activeRecipe.ingredientsList && (
                            <div className="bg-gray-50 p-3 rounded-xl text-xs text-gray-700 space-y-1">
                                <p className="font-bold text-gray-900">🥗 基準食材份量</p>
                                <p className="whitespace-pre-line leading-relaxed">{activeRecipe.ingredientsList}</p>
                            </div>
                        )}

                        {activeRecipe.coDiningTip && (
                            <div className="bg-orange-50 border border-orange-100 p-3 rounded-xl text-xs text-orange-950 space-y-1">
                                <p className="font-bold text-orange-800">👨‍🍳 人寵分鍋小撇步</p>
                                <p className="whitespace-pre-line leading-relaxed">
                                    {activeRecipe.coDiningTip.replace(/([^\n])([0-9]+[、.])/g, '$1\n$2').trim()}
                                </p>
                            </div>
                        )}

                        {activeRecipe.steps && (
                            <div className="text-xs text-gray-700 space-y-1">
                                <p className="font-bold text-amber-900">📝 烹調步驟</p>
                                <p className="whitespace-pre-line leading-relaxed">{activeRecipe.steps}</p>
                            </div>
                        )}

                        <button
                            type="button"
                            onClick={() => setActiveRecipe(null)}
                            className="w-full bg-gray-900 text-white text-xs py-2.5 rounded-xl font-bold cursor-pointer"
                        >
                            關閉
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}