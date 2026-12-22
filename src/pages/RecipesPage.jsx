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
    ArrowLeft,
    Calculator,
    PieChart,
    ExternalLink
} from 'lucide-react';

const WAITLIST_FORM_URL = 'https://forms.gle/Fiq5wfoaMC5UvJTg7';

// 基準：單人 ＋ 1 隻 10kg 中型犬（已結紮成犬參考 1.4、每日 2 餐）
const BASE_DOG_WEIGHT = 10;
const BASE_DOG_FACTOR = 1.4;
const BASE_DOG_MEALS = 2;
const BASE_DOG_RER = Math.round(70 * Math.pow(BASE_DOG_WEIGHT, 0.75)); // 394 kcal
const BASE_DOG_MEAL_KCAL = Math.round((BASE_DOG_RER * BASE_DOG_FACTOR) / BASE_DOG_MEALS); // 276 kcal
const BASE_DOG_MEAL_GRAMS = Math.round(BASE_DOG_MEAL_KCAL / 1.15); // 約 240g 鮮食

const FACTOR_OPTIONS = {
    cat: [
        { value: 0.9, label: '0.9 減重期 (0.8–1.0)' },
        { value: 1.0, label: '1.0 低活動量／易胖' },
        { value: 1.2, label: '1.2 已結紮成貓 (1.2–1.4)' },
        { value: 1.5, label: '1.5 未結紮成貓 (1.4–1.6)' },
        { value: 2.5, label: '2.5 成長期幼貓' },
        { value: 2.0, label: '2.0 懷孕／哺乳參考 (1.6–6.0)' }
    ],
    dog: [
        { value: 1.0, label: '1.0 減重期 (~1.0)' },
        { value: 1.2, label: '1.2 低活動量／易胖 (1.0–1.4)' },
        { value: 1.4, label: '1.4 已結紮成犬 (1.4–1.6)' },
        { value: 1.7, label: '1.7 未結紮成犬 (1.6–1.8)' },
        { value: 2.5, label: '2.5 成長期幼犬 (2.0–3.0)' },
        { value: 3.0, label: '3.0 懷孕／哺乳起' }
    ]
};

const DEFAULT_PET_PROFILE = {
    name: 'Gabriel',
    species: 'cat',
    weight: 4.5,
    activityFactor: 1.2,
    mealsPerDay: 2,
    allergies: '無',
    autoPortion: true
};

// 依食材關鍵字提供每 100g 宏量營養估算（僅作鮮食參考）
const NUTRITION_PER_100G = [
    { keys: ['水', '高湯', '清湯'], kcal: 0, protein: 0.0, fat: 0.0, carb: 0.0, group: 'water' },
    { keys: ['雞', '里肌', '胸肉', '嫩雞'], kcal: 120, protein: 23.0, fat: 2.2, carb: 0.0, group: 'protein' },
    { keys: ['牛'], kcal: 185, protein: 20.5, fat: 10.8, carb: 0.0, group: 'protein' },
    { keys: ['鮭魚', '鱒魚'], kcal: 195, protein: 20.0, fat: 12.2, carb: 0.0, group: 'protein' },
    { keys: ['鱸魚', '鯛魚', '鱈魚', '魚'], kcal: 105, protein: 19.5, fat: 2.4, carb: 0.0, group: 'protein' },
    { keys: ['豆腐'], kcal: 78, protein: 8.2, fat: 4.5, carb: 2.0, group: 'protein' },
    { keys: ['蛋', '蛋黃'], kcal: 155, protein: 12.6, fat: 10.8, carb: 1.1, group: 'protein' },
    { keys: ['南瓜'], kcal: 34, protein: 1.0, fat: 0.2, carb: 7.8, group: 'carb' },
    { keys: ['地瓜', '紫薯'], kcal: 88, protein: 1.4, fat: 0.2, carb: 20.5, group: 'carb' },
    { keys: ['山藥'], kcal: 84, protein: 2.0, fat: 0.2, carb: 19.0, group: 'carb' },
    { keys: ['馬鈴薯'], kcal: 77, protein: 2.0, fat: 0.1, carb: 17.5, group: 'carb' },
    { keys: ['栗子'], kcal: 170, protein: 3.1, fat: 1.3, carb: 36.5, group: 'carb' },
    { keys: ['米飯', '飯', '燕麥'], kcal: 130, protein: 2.5, fat: 0.3, carb: 28.5, group: 'carb' },
    { keys: ['紅蘿蔔', '胡蘿蔔', '蘿蔔', '白蘿蔔'], kcal: 36, protein: 0.8, fat: 0.1, carb: 8.4, group: 'veg' },
    { keys: ['芹菜', '青花菜', '花椰菜', '蔬菜', '白菜', '冬瓜', '黑木耳'], kcal: 24, protein: 1.5, fat: 0.2, carb: 4.2, group: 'veg' },
    { keys: ['紅棗', '枸杞', '黃耆', '茯苓'], kcal: 140, protein: 4.5, fat: 0.8, carb: 30.0, group: 'herb' }
];

function getNutritionProfile(text = '') {
    const lower = String(text || '').toLowerCase();
    return (
        NUTRITION_PER_100G.find((entry) => entry.keys.some((k) => lower.includes(k))) || {
            kcal: 95,
            protein: 8.0,
            fat: 3.0,
            carb: 8.5,
            group: 'veg'
        }
    );
}

function getSpeciesGroupWeight(species, group) {
    if (group === 'water') return 0.15;
    if (species === 'cat') {
        if (group === 'protein') return 0.85;
        if (group === 'carb') return 0.08;
        if (group === 'veg') return 0.07;
        return 0.02;
    }
    if (group === 'protein') return 0.65;
    if (group === 'carb') return 0.20;
    if (group === 'veg') return 0.13;
    return 0.02;
}

function getRecipeIngredientText(recipe) {
    return String(
        recipe?.ingredientsList ||
        recipe?.ingredients_list ||
        recipe?.ingredients ||
        ''
    ).trim();
}

function buildIngredientItems(recipe, ingredients = [], species = 'cat') {
    const rawList = getRecipeIngredientText(recipe);
    if (rawList) {
        const lines = rawList
            .split(/\r?\n|；|;|,|，|、/)
            .map((line) => line.trim())
            .filter(Boolean);

        return lines.map((line, idx) => {
            const match = line.match(/(\d+(?:\.\d+)?)\s*(g|克|ml|毫升)/i);
            const profile = getNutritionProfile(line);
            const potGrams = match
                ? parseFloat(match[1])
                : getSpeciesGroupWeight(species, profile.group) * 100;

            return {
                id: `${idx}-${line.slice(0, 12)}`,
                raw: line,
                potGrams,
                group: profile.group,
                profile
            };
        });
    }

    const relatedIds = Array.isArray(recipe?.relatedIngredientIds)
        ? recipe.relatedIngredientIds
        : [];
    if (!relatedIds.length || !Array.isArray(ingredients) || !ingredients.length) {
        return [];
    }

    const byId = new Map(ingredients.map((ing) => [ing.id, ing]));
    return relatedIds
        .map((id) => byId.get(id))
        .filter(Boolean)
        .map((ing, idx) => {
            const profile = getNutritionProfile(`${ing.name} ${ing.category || ''}`);
            return {
                id: `${ing.id}-${idx}`,
                raw: ing.name,
                potGrams: getSpeciesGroupWeight(species, profile.group) * 100,
                group: profile.group,
                profile
            };
        });
}

export default function RecipesPage({
    recipes = [],
    ingredients = [],
    basket = [],
    setBasket,
    isPro = false,
    petProfile = DEFAULT_PET_PROFILE
}) {
    const navigate = useNavigate();
    const [onlyMatched, setOnlyMatched] = useState(true);
    const [selectedRecipe, setSelectedRecipe] = useState(null);

    const safePet = { ...DEFAULT_PET_PROFILE, ...(petProfile || {}) };
    const [calcSpecies, setCalcSpecies] = useState(safePet.species === 'dog' ? 'dog' : 'cat');
    const [calcWeight, setCalcWeight] = useState(Number(safePet.weight) || 4.5);
    const [calcFactor, setCalcFactor] = useState(Number(safePet.activityFactor) || 1.2);
    const [calcMeals, setCalcMeals] = useState(Number(safePet.mealsPerDay) || 2);

    const safeRecipes = Array.isArray(recipes) ? recipes : [];
    const safeIngredients = Array.isArray(ingredients) ? ingredients : [];
    const safeBasket = Array.isArray(basket) ? basket : [];
    const basketIds = useMemo(() => new Set(safeBasket.map((b) => b.id)), [safeBasket]);

    const isFiltering = onlyMatched && safeBasket.length > 0;
    const canViewProSuite = Boolean(isPro || selectedRecipe?.isDemoOpen);
    const currentFactorOptions = FACTOR_OPTIONS[calcSpecies] || FACTOR_OPTIONS.cat;

    const handleSpeciesChange = (nextSpecies) => {
        setCalcSpecies(nextSpecies);
        const options = FACTOR_OPTIONS[nextSpecies] || FACTOR_OPTIONS.cat;
        const defaultFactor = nextSpecies === 'dog' ? 1.4 : 1.2;
        if (!options.some((opt) => opt.value === Number(calcFactor))) {
            setCalcFactor(defaultFactor);
        }
    };

    const displayedRecipes = useMemo(() => {
        const withMeta = safeRecipes.map((r, index) => {
            const relatedIds = Array.isArray(r.relatedIngredientIds) ? r.relatedIngredientIds : [];
            const matchCount = relatedIds.filter((id) => basketIds.has(id)).length;
            const isDemo = Boolean(r.isDemoOpen);
            return { recipe: r, matchCount, isDemo, index };
        });

        const filtered = isFiltering
            ? withMeta.filter((entry) => entry.isDemo || entry.matchCount > 0)
            : withMeta;

        return filtered
            .sort((a, b) => {
                if (a.isDemo !== b.isDemo) return a.isDemo ? -1 : 1;
                if (isFiltering && a.matchCount !== b.matchCount) {
                    return b.matchCount - a.matchCount;
                }
                return a.index - b.index;
            })
            .map((entry) => entry.recipe);
    }, [safeRecipes, isFiltering, basketIds]);

    const portionCalc = useMemo(() => {
        const weight = Math.max(0.5, Number(calcWeight) || 4.5);
        const factor = Math.max(0.6, Number(calcFactor) || 1.2);
        const meals = Math.max(1, Math.min(6, Number(calcMeals) || 2));

        const rer = Math.round(70 * Math.pow(weight, 0.75));
        const dailyKcal = Math.round(rer * factor);
        const mealKcal = Math.round(dailyKcal / meals);
        const mealGrams = Math.round(mealKcal / 1.15);
        const ratioToBaseDog = mealGrams / BASE_DOG_MEAL_GRAMS;

        return {
            rer,
            dailyKcal,
            mealKcal,
            mealGrams,
            meals,
            ratioToBaseDog
        };
    }, [calcWeight, calcFactor, calcMeals]);

    const nutritionAnalysis = useMemo(() => {
        if (!selectedRecipe) return null;

        const items = buildIngredientItems(selectedRecipe, safeIngredients, calcSpecies);
        if (!items.length) {
            return {
                hasData: false,
                scaledItems: [],
                totalPotGrams: 0,
                humanGrams: 0,
                totalKcal: 0,
                proteinG: '0.0',
                fatG: '0.0',
                carbG: '0.0',
                proteinPct: 0,
                fatPct: 0,
                carbPct: 0
            };
        }

        const totalPotGrams = items.reduce((sum, it) => sum + it.potGrams, 0) || 100;
        const baseDogShare = Math.min(1, BASE_DOG_MEAL_GRAMS / totalPotGrams);
        const humanGrams = Math.max(0, Math.round(totalPotGrams - totalPotGrams * baseDogShare));

        const scale = portionCalc.mealGrams / Math.min(totalPotGrams, BASE_DOG_MEAL_GRAMS || totalPotGrams);
        const solidItems = items.filter((it) => it.group !== 'water');
        const solidPotSum = solidItems.reduce((sum, it) => sum + it.potGrams, 0) || totalPotGrams;
        const solidScale = portionCalc.mealGrams / solidPotSum;

        let totalKcal = 0;
        let proteinG = 0;
        let fatG = 0;
        let carbG = 0;

        const scaledItems = items.map((it) => {
            const grams =
                it.group === 'water'
                    ? Math.max(10, Math.round(it.potGrams * Math.min(1, scale)))
                    : Math.max(1, Math.round(it.potGrams * solidScale));

            const ratio = grams / 100;
            const kcal = it.profile.kcal * ratio;
            const p = it.profile.protein * ratio;
            const f = it.profile.fat * ratio;
            const c = it.profile.carb * ratio;

            totalKcal += kcal;
            proteinG += p;
            fatG += f;
            carbG += c;

            return {
                id: it.id,
                raw: it.raw,
                potGrams: Math.round(it.potGrams),
                grams,
                dailyGrams: grams * portionCalc.meals,
                kcal: Math.round(kcal)
            };
        });

        const pKcal = proteinG * 4;
        const fKcal = fatG * 9;
        const cKcal = carbG * 4;
        const macroKcalSum = pKcal + fKcal + cKcal || 1;
        const proteinPct = Math.round((pKcal / macroKcalSum) * 100);
        const fatPct = Math.round((fKcal / macroKcalSum) * 100);

        return {
            hasData: true,
            scaledItems,
            totalPotGrams: Math.round(totalPotGrams),
            humanGrams,
            totalKcal: Math.round(totalKcal),
            proteinG: proteinG.toFixed(1),
            fatG: fatG.toFixed(1),
            carbG: carbG.toFixed(1),
            proteinPct,
            fatPct,
            carbPct: Math.max(0, 100 - proteinPct - fatPct)
        };
    }, [selectedRecipe, safeIngredients, calcSpecies, portionCalc.mealGrams, portionCalc.meals]);

    const openRecipeModal = (recipe) => {
        const nextSpecies = safePet.species === 'dog' ? 'dog' : 'cat';
        const options = FACTOR_OPTIONS[nextSpecies] || FACTOR_OPTIONS.cat;
        const profileFactor = Number(safePet.activityFactor);
        const matchedFactor = options.some((opt) => opt.value === profileFactor)
            ? profileFactor
            : (nextSpecies === 'dog' ? 1.4 : 1.2);

        setCalcSpecies(nextSpecies);
        setCalcWeight(Number(safePet.weight) || 4.5);
        setCalcFactor(matchedFactor);
        setCalcMeals(Number(safePet.mealsPerDay) || 2);
        setSelectedRecipe(recipe);
    };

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
                        <span>尚未勾選食材，PRO 示範置頂並顯示全部共食食譜。</span>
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
                        <strong className="text-amber-900 font-bold">1. 鮮食基準：</strong>
                        食譜原清單以「單人 ＋ 1 隻 10kg 中型犬」為基準，屬於無添加營養補充粉之天然鮮食。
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
                        ? `PRO 示範 ＋ 符合所選食材 (${displayedRecipes.length})`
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
                        const relatedIds = Array.isArray(recipe.relatedIngredientIds)
                            ? recipe.relatedIngredientIds
                            : [];
                        const matchedCount = relatedIds.filter((id) => basketIds.has(id)).length;
                        const ingredientText = getRecipeIngredientText(recipe);

                        return (
                            <div
                                key={recipe.id}
                                className={`bg-white rounded-2xl overflow-hidden shadow-xs border ${
                                    recipe.isDemoOpen
                                        ? 'border-amber-400 ring-1 ring-amber-300/60'
                                        : 'border-gray-100'
                                }`}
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
                                        {recipe.isDemoOpen && (
                                            <span className="text-xs bg-amber-900/95 text-amber-200 px-2.5 py-1 rounded-full font-bold shadow-xs">
                                                ⭐ PRO 示範
                                            </span>
                                        )}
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

                                    {ingredientText && (
                                        <div className="bg-gray-50 p-3 rounded-xl text-xs text-gray-700 space-y-1">
                                            <p className="font-bold text-gray-800">🥗 基準食材（單人＋10kg 犬）：</p>
                                            <p className="leading-relaxed whitespace-pre-line">
                                                {ingredientText}
                                            </p>
                                        </div>
                                    )}

                                    <button
                                        type="button"
                                        onClick={() => openRecipeModal(recipe)}
                                        className="w-full bg-amber-50 hover:bg-amber-100 text-amber-900 text-xs py-2.5 rounded-xl font-bold transition-all cursor-pointer"
                                    >
                                        {recipe.isDemoOpen ? '查看詳情與 PRO 示範體驗' : '查看詳情與 PRO 精算'}
                                    </button>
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

                        {/* PRO 完整套件 */}
                        <div className="border border-amber-300/90 bg-gradient-to-br from-amber-50/90 to-yellow-50/60 rounded-2xl p-3.5 space-y-3.5">
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-bold text-amber-950 flex items-center gap-1.5">
                                    <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                                    PRO 膳食精算與客製套件
                                </span>
                                <span className="text-[10px] bg-amber-700 text-white px-2 py-0.5 rounded-full font-bold">
                                    {selectedRecipe.isDemoOpen && !isPro ? '示範體驗' : 'PRO 專屬'}
                                </span>
                            </div>

                            {canViewProSuite ? (
                                <div className="space-y-3.5 text-xs text-gray-800">
                                    {/* A. 毛孩體重份量計算機 */}
                                    <div className="bg-white/90 border border-amber-200/70 rounded-xl p-3 space-y-2.5">
                                        <p className="font-bold text-amber-950 flex items-center gap-1.5">
                                            <Calculator className="w-3.5 h-3.5 text-amber-700" />
                                            毛孩體重份量計算機
                                        </p>
                                        <p className="text-[10px] text-gray-500 bg-amber-50/70 px-2 py-1 rounded-lg">
                                            食譜基準：單人 ＋ 10kg 中型犬（單餐約 {BASE_DOG_MEAL_GRAMS}g）
                                        </p>
                                        <div className="grid grid-cols-2 gap-2 text-[11px]">
                                            <label className="space-y-1">
                                                <span className="text-gray-500">毛孩物種</span>
                                                <select
                                                    value={calcSpecies}
                                                    onChange={(e) => handleSpeciesChange(e.target.value)}
                                                    className="w-full bg-[#FDFBF7] border border-amber-200 rounded-lg px-2 py-1.5 font-medium"
                                                >
                                                    <option value="cat">🐱 貓咪</option>
                                                    <option value="dog">🐶 狗狗</option>
                                                </select>
                                            </label>
                                            <label className="space-y-1">
                                                <span className="text-gray-500">體重 (kg)</span>
                                                <input
                                                    type="number"
                                                    step="0.1"
                                                    min="0.5"
                                                    value={calcWeight}
                                                    onChange={(e) => setCalcWeight(e.target.value)}
                                                    className="w-full bg-[#FDFBF7] border border-amber-200 rounded-lg px-2 py-1.5 font-medium"
                                                />
                                            </label>
                                            <label className="col-span-2 space-y-1">
                                                <span className="text-gray-500">需求因子（AAHA 2021 參考）</span>
                                                <select
                                                    value={calcFactor}
                                                    onChange={(e) => setCalcFactor(Number(e.target.value))}
                                                    className="w-full bg-[#FDFBF7] border border-amber-200 rounded-lg px-2 py-1.5 font-medium"
                                                >
                                                    {currentFactorOptions.map((opt) => (
                                                        <option key={opt.label} value={opt.value}>
                                                            {opt.label}
                                                        </option>
                                                    ))}
                                                </select>
                                            </label>
                                            <label className="col-span-2 space-y-1">
                                                <span className="text-gray-500">每日餐數</span>
                                                <select
                                                    value={calcMeals}
                                                    onChange={(e) => setCalcMeals(Number(e.target.value))}
                                                    className="w-full bg-[#FDFBF7] border border-amber-200 rounded-lg px-2 py-1.5 font-medium"
                                                >
                                                    <option value={2}>2 餐</option>
                                                    <option value={3}>3 餐</option>
                                                    <option value={4}>4 餐</option>
                                                </select>
                                            </label>
                                        </div>

                                        <div className="bg-emerald-50 border border-emerald-200/80 rounded-lg p-2.5 space-y-1">
                                            <div className="flex items-center justify-between">
                                                <div>
                                                    <p className="text-[10px] text-emerald-800">
                                                        RER {portionCalc.rer} kcal ・ 每日 {portionCalc.dailyKcal} kcal
                                                    </p>
                                                    <p className="text-[11px] font-bold text-emerald-950">
                                                        {calcSpecies === 'dog' ? '🐶' : '🐱'} 本餐建議鮮食總重
                                                    </p>
                                                </div>
                                                <span className="text-base font-extrabold text-emerald-800">
                                                    約 {portionCalc.mealGrams} g
                                                </span>
                                            </div>
                                            <p className="text-[10px] text-emerald-800/90">
                                                約為 10kg 基準犬份量的 <strong>{portionCalc.ratioToBaseDog.toFixed(2)}</strong> 倍
                                            </p>
                                        </div>
                                    </div>

                                    {/* B. 食材建議克數與營養成分分析 */}
                                    {nutritionAnalysis && (
                                        <div className="bg-white/90 border border-amber-200/70 rounded-xl p-3 space-y-2">
                                            <div className="flex items-center justify-between">
                                                <p className="font-bold text-amber-950 flex items-center gap-1.5">
                                                    <PieChart className="w-3.5 h-3.5 text-amber-700" />
                                                    一鍋拆算與營養分析
                                                </p>
                                                <span className="text-[10px] text-gray-500">
                                                    {nutritionAnalysis.hasData
                                                        ? `單餐約 ${nutritionAnalysis.totalKcal} kcal`
                                                        : '尚無份量資料'}
                                                </span>
                                            </div>

                                            {nutritionAnalysis.hasData ? (
                                                <>
                                                    <div className="grid grid-cols-2 gap-1.5 text-[10px]">
                                                        <div className="bg-amber-50 border border-amber-200/60 rounded-lg px-2 py-1.5">
                                                            <p className="text-gray-500">一鍋原總重</p>
                                                            <p className="font-bold text-amber-950">約 {nutritionAnalysis.totalPotGrams} g</p>
                                                        </div>
                                                        <div className="bg-orange-50 border border-orange-200/60 rounded-lg px-2 py-1.5">
                                                            <p className="text-gray-500">扣除基準犬後人類份</p>
                                                            <p className="font-bold text-orange-950">約 {nutritionAnalysis.humanGrams} g</p>
                                                        </div>
                                                    </div>

                                                    <div className="grid grid-cols-3 gap-1.5 text-center text-[11px]">
                                                        <div className="bg-amber-50 rounded-lg p-1.5">
                                                            <p className="text-gray-500 text-[10px]">蛋白質</p>
                                                            <p className="font-bold text-amber-950">
                                                                {nutritionAnalysis.proteinG}g ({nutritionAnalysis.proteinPct}%)
                                                            </p>
                                                        </div>
                                                        <div className="bg-orange-50 rounded-lg p-1.5">
                                                            <p className="text-gray-500 text-[10px]">脂肪</p>
                                                            <p className="font-bold text-orange-950">
                                                                {nutritionAnalysis.fatG}g ({nutritionAnalysis.fatPct}%)
                                                            </p>
                                                        </div>
                                                        <div className="bg-emerald-50 rounded-lg p-1.5">
                                                            <p className="text-gray-500 text-[10px]">碳水</p>
                                                            <p className="font-bold text-emerald-950">
                                                                {nutritionAnalysis.carbG}g ({nutritionAnalysis.carbPct}%)
                                                            </p>
                                                        </div>
                                                    </div>

                                                    {nutritionAnalysis.scaledItems.length > 0 && (
                                                        <div className="text-[11px] text-gray-700 space-y-1 pt-1.5 border-t border-gray-100">
                                                            <p className="text-[10px] font-bold text-amber-900">
                                                                先撈出給 {calcSpecies === 'dog' ? '狗狗' : '貓咪'} {calcWeight}kg（單餐／整日）
                                                            </p>
                                                            {nutritionAnalysis.scaledItems.map((it) => (
                                                                <div
                                                                    key={it.id}
                                                                    className="flex items-center justify-between gap-2 bg-[#FDFBF7] px-2 py-1 rounded-lg"
                                                                >
                                                                    <span className="truncate">
                                                                        {it.raw} <span className="text-[10px] text-gray-400">(原 {it.potGrams}g)</span>
                                                                    </span>
                                                                    <span className="shrink-0 font-bold text-amber-950">
                                                                        {it.grams}g <span className="text-[10px] font-normal text-gray-500">/ 日 {it.dailyGrams}g</span>
                                                                    </span>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    )}
                                                </>
                                            ) : (
                                                <p className="text-[11px] text-gray-500 bg-amber-50/70 rounded-lg px-2.5 py-2">
                                                    這道食譜在 Notion 尚未填寫食材份量或關聯食材，補齊後即可自動換算克數。
                                                </p>
                                            )}
                                            <p className="text-[10px] text-gray-400">
                                                ※ 為天然鮮食成分估算值，不含額外營養補充粉；慢性病毛孩請先諮詢獸醫師。
                                            </p>
                                        </div>
                                    )}

                                    {/* C. Pro 營養師進階客製調整 */}
                                    {(selectedRecipe.dogSpecialNeeds || selectedRecipe.catSpecialNeeds) && (
                                        <div className="space-y-2 whitespace-pre-line leading-relaxed">
                                            {selectedRecipe.dogSpecialNeeds && (
                                                <div className="bg-white/90 p-2.5 rounded-lg border border-amber-200/60">
                                                    <p className="font-bold text-amber-900 mb-1">🐶 狗狗特殊營養需求：</p>
                                                    <p>{selectedRecipe.dogSpecialNeeds}</p>
                                                </div>
                                            )}
                                            {selectedRecipe.catSpecialNeeds && (
                                                <div className="bg-white/90 p-2.5 rounded-lg border border-amber-200/60">
                                                    <p className="font-bold text-amber-900 mb-1">🐱 貓貓特殊營養需求：</p>
                                                    <p>{selectedRecipe.catSpecialNeeds}</p>
                                                </div>
                                            )}
                                        </div>
                                    )}

                                    {!isPro && selectedRecipe.isDemoOpen && (
                                        <a
                                            href={WAITLIST_FORM_URL}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="w-full bg-amber-900 hover:bg-amber-800 text-amber-100 text-xs py-2.5 rounded-xl font-bold flex items-center justify-center gap-1.5"
                                        >
                                            <span>喜歡這套精算？登記搶先解鎖全站 PRO</span>
                                            <ExternalLink className="w-3.5 h-3.5" />
                                        </a>
                                    )}
                                </div>
                            ) : (
                                <div className="space-y-2.5 text-xs text-gray-700">
                                    <ul className="space-y-1 text-[11px] text-amber-950">
                                        <li>・毛孩體重份量計算機（依 AAHA 2021 貓狗因子換算）</li>
                                        <li>・一鍋拆算與營養分析（單餐／整日建議克數）</li>
                                        <li>・Pro 營養師進階客製調整（犬貓特殊營養建議）</li>
                                    </ul>
                                    <a
                                        href={WAITLIST_FORM_URL}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="w-full bg-amber-900 hover:bg-amber-800 text-white text-xs py-2.5 rounded-xl font-bold flex items-center justify-center gap-1.5"
                                    >
                                        <Lock className="w-3 h-3" />
                                        <span>填寫表單登記解鎖 PRO 套件</span>
                                        <ExternalLink className="w-3.5 h-3.5" />
                                    </a>
                                </div>
                            )}
                        </div>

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