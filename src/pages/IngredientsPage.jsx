// src/pages/IngredientsPage.jsx
import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Search,
    Check,
    ShoppingBag,
    BookOpen,
    X,
    RotateCcw
} from 'lucide-react';

const DEFAULT_CATEGORIES = ['肉類', '海鮮', '蔬菜', '根莖', '辛香料', '其他類'];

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
    const navigate = useNavigate();
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('全部');
    const [selectedFunction, setSelectedFunction] = useState('全部');
    const [selectedIngredient, setSelectedIngredient] = useState(null);

    const safeBasket = Array.isArray(basket) ? basket : [];
    const safeIngredients = Array.isArray(ingredients) ? ingredients : [];
    const safeRecipes = Array.isArray(recipes) ? recipes : [];

    const basketIds = useMemo(() => new Set(safeBasket.map((item) => item.id)), [safeBasket]);

    // 動態彙整 Notion 的「食材分類」選項
    const categoryOptions = useMemo(() => {
        const set = new Set(DEFAULT_CATEGORIES);
        safeIngredients.forEach((item) => {
            if (item?.category) set.add(String(item.category).trim());
        });
        return ['全部', ...Array.from(set)];
    }, [safeIngredients]);

    // 動態彙整 Notion 的「功能分類（功效）」選項
    const functionOptions = useMemo(() => {
        const set = new Set();
        safeIngredients.forEach((item) => {
            if (Array.isArray(item?.functionCategories)) {
                item.functionCategories.forEach((fn) => {
                    if (fn) set.add(String(fn).trim());
                });
            }
            if (item?.functionCategory) {
                set.add(String(item.functionCategory).trim());
            }
        });
        return ['全部', ...Array.from(set)];
    }, [safeIngredients]);

    const matchedCount = useMemo(() => {
        if (!safeBasket.length || !safeRecipes.length) return 0;
        return safeRecipes.filter((r) =>
            (r.relatedIngredientIds || []).some((id) => basketIds.has(id))
        ).length;
    }, [safeBasket, basketIds, safeRecipes]);

    const filteredIngredients = useMemo(() => {
        const q = searchTerm.trim().toLowerCase();
        const list = safeIngredients.filter((item) => {
            const matchCategory =
                selectedCategory === '全部' ||
                item.category === selectedCategory ||
                (selectedCategory === '辛香料' &&
                    (item.category?.includes('辛') || item.category?.includes('香料')));

            const itemFunctions = [
                ...(Array.isArray(item.functionCategories) ? item.functionCategories : []),
                ...(item.functionCategory ? [item.functionCategory] : [])
            ].map((s) => String(s).trim());

            const matchFunction =
                selectedFunction === '全部' || itemFunctions.includes(selectedFunction);

            const matchText =
                !q ||
                item.name?.toLowerCase().includes(q) ||
                item.englishName?.toLowerCase().includes(q) ||
                item.features?.toLowerCase().includes(q) ||
                itemFunctions.some((fn) => fn.toLowerCase().includes(q));

            return matchCategory && matchFunction && matchText;
        });

        // 已勾選食材排在最前面，其餘維持原本順序
        return [...list].sort((a, b) => {
            const aSel = basketIds.has(a.id) ? 0 : 1;
            const bSel = basketIds.has(b.id) ? 0 : 1;
            return aSel - bSel;
        });
    }, [safeIngredients, searchTerm, selectedCategory, selectedFunction, basketIds]);

    const hasActiveFilter =
        selectedCategory !== '全部' || selectedFunction !== '全部' || searchTerm.trim() !== '';

    const resetFilters = () => {
        setSearchTerm('');
        setSelectedCategory('全部');
        setSelectedFunction('全部');
    };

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
        if (typeof setBasket === 'function') {
            setBasket([]);
        }
    };

    return (
        <div className="p-4 space-y-4 pb-24">
            {/* 1. 已勾選食材排列在最上面 */}
            <div className="bg-white border border-amber-200 rounded-2xl p-3.5 space-y-2.5 shadow-xs">
                <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-amber-950 flex items-center gap-1.5">
                        <ShoppingBag className="w-3.5 h-3.5 text-amber-700" />
                        已選食材 ({safeBasket.length})
                    </span>
                    {safeBasket.length > 0 && (
                        <div className="flex items-center gap-2">
                            <button
                                type="button"
                                onClick={clearBasket}
                                className="text-[11px] text-gray-500 hover:text-gray-800 cursor-pointer"
                            >
                                清空
                            </button>
                            <button
                                type="button"
                                onClick={() => navigate('/recipes')}
                                className="bg-amber-700 hover:bg-amber-800 text-white text-[11px] px-2.5 py-1 rounded-lg font-bold flex items-center gap-1 cursor-pointer"
                            >
                                <BookOpen className="w-3 h-3" /> 食譜 ({matchedCount})
                            </button>
                        </div>
                    )}
                </div>

                {safeBasket.length === 0 ? (
                    <p className="text-[11px] text-gray-400">
                        尚未勾選食材，點選下方食材卡片的「勾選」即可配對食譜。
                    </p>
                ) : (
                    <div className="flex flex-wrap gap-1.5">
                        {safeBasket.map((item) => (
                            <button
                                key={item.id}
                                type="button"
                                onClick={() => toggleBasket(item)}
                                className="text-[11px] bg-amber-100 text-amber-900 px-2.5 py-1 rounded-lg font-medium flex items-center gap-1 cursor-pointer hover:bg-amber-200"
                            >
                                <span>{item.name}</span>
                                <X className="w-3 h-3" />
                            </button>
                        ))}
                    </div>
                )}
            </div>

            {/* 2. 搜尋 ＋ 雙下拉選單（食材分類 / 功效功能分類） */}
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

                <div className="grid grid-cols-2 gap-2">
                    <label className="space-y-1">
                        <span className="block text-[11px] font-bold text-amber-900">食材分類</span>
                        <select
                            value={selectedCategory}
                            onChange={(e) => setSelectedCategory(e.target.value)}
                            className="w-full text-xs bg-[#FDFBF7] border border-amber-200/80 rounded-xl px-2.5 py-2 text-gray-800 font-medium focus:outline-none focus:border-amber-500 cursor-pointer"
                        >
                            {categoryOptions.map((cat) => (
                                <option key={cat} value={cat}>
                                    {cat === '全部' ? '全部分類' : cat}
                                </option>
                            ))}
                        </select>
                    </label>

                    <label className="space-y-1">
                        <span className="block text-[11px] font-bold text-amber-900">功效（功能分類）</span>
                        <select
                            value={selectedFunction}
                            onChange={(e) => setSelectedFunction(e.target.value)}
                            className="w-full text-xs bg-[#FDFBF7] border border-amber-200/80 rounded-xl px-2.5 py-2 text-gray-800 font-medium focus:outline-none focus:border-amber-500 cursor-pointer"
                        >
                            {functionOptions.map((fn) => (
                                <option key={fn} value={fn}>
                                    {fn === '全部' ? '全部功效' : fn}
                                </option>
                            ))}
                        </select>
                    </label>
                </div>

                <div className="flex items-center justify-between text-[11px] text-gray-500">
                    <span>共 {filteredIngredients.length} 項食材</span>
                    {hasActiveFilter && (
                        <button
                            type="button"
                            onClick={resetFilters}
                            className="text-amber-800 font-bold flex items-center gap-1 hover:underline cursor-pointer"
                        >
                            <RotateCcw className="w-3 h-3" /> 重置篩選
                        </button>
                    )}
                </div>
            </div>

            {/* 3. 食材列表 */}
            {filteredIngredients.length === 0 ? (
                <div className="bg-white border border-gray-100 rounded-2xl p-8 text-center space-y-2.5">
                    <p className="text-xs font-bold text-gray-600">找不到符合條件的食材</p>
                    {hasActiveFilter && (
                        <button
                            type="button"
                            onClick={resetFilters}
                            className="bg-amber-100 text-amber-900 text-xs px-3.5 py-1.5 rounded-xl font-bold cursor-pointer"
                        >
                            重置篩選條件
                        </button>
                    )}
                </div>
            ) : (
                <div className="space-y-3">
                    {filteredIngredients.map((item) => {
                        const isSelected = basketIds.has(item.id);
                        const dogBadge = getSafetyBadge(item.dogSafe);
                        const catBadge = getSafetyBadge(item.catSafe);
                        const itemFunctions = Array.isArray(item.functionCategories)
                            ? item.functionCategories
                            : [];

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

                                        {itemFunctions.length > 0 && (
                                            <div className="flex flex-wrap gap-1 pt-0.5">
                                                {itemFunctions.map((fn, idx) => (
                                                    <span
                                                        key={`${item.id}-fn-${idx}`}
                                                        className="text-[10px] bg-amber-50 text-amber-900 border border-amber-200/70 px-1.5 py-0.5 rounded-md"
                                                    >
                                                        {fn}
                                                    </span>
                                                ))}
                                            </div>
                                        )}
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

            {/* 食材詳細卡片彈窗（1:1 圖片） */}
            {selectedIngredient && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-xs z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl max-w-sm w-full p-5 space-y-3 shadow-xl max-h-[85vh] overflow-y-auto">
                        <img
                            src={selectedIngredient.image}
                            alt={selectedIngredient.name}
                            onError={(e) => {
                                e.target.src =
                                    'https://images.unsplash.com/photo-1540420773420-3366772f4999?w=600';
                            }}
                            className="w-full aspect-square rounded-xl object-cover object-center bg-[#FAF5EB]"
                        />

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

                        {Array.isArray(selectedIngredient.functionCategories) &&
                            selectedIngredient.functionCategories.length > 0 && (
                                <div className="flex flex-wrap gap-1.5">
                                    {selectedIngredient.functionCategories.map((fn, idx) => (
                                        <span
                                            key={idx}
                                            className="text-[11px] bg-amber-100 text-amber-900 px-2.5 py-0.5 rounded-full font-bold"
                                        >
                                            ✨ {fn}
                                        </span>
                                    ))}
                                </div>
                            )}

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

                        {(selectedIngredient.giLevel || selectedIngredient.glLevel) && (
                            <div className="grid grid-cols-2 gap-2 text-xs">
                                <div className="bg-gray-50 rounded-xl p-2.5">
                                    <p className="text-[10px] text-gray-500">GI 指標</p>
                                    <p className="font-bold text-gray-800">
                                        {selectedIngredient.giLevel || '低GI'} ({selectedIngredient.gi || '0'})
                                    </p>
                                </div>
                                <div className="bg-gray-50 rounded-xl p-2.5">
                                    <p className="text-[10px] text-gray-500">GL 指標</p>
                                    <p className="font-bold text-gray-800">
                                        {selectedIngredient.glLevel || '低GL'} ({selectedIngredient.gl || '0'})
                                    </p>
                                </div>
                            </div>
                        )}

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
        </div>
    );
}