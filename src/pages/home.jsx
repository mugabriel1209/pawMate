// src/pages/Home.jsx
import React, { useState, useEffect } from 'react';
import { MOCK_RECIPES } from '../data/mockData';
import { fetchNotionIngredients } from '../services/notionService';
import { ShieldCheck, Sparkles, Search, ShoppingBag, BookOpen, RefreshCw, Layers, HeartPulse } from 'lucide-react';

export default function Home() {
    const [ingredients, setIngredients] = useState([]);
    const [isLoadingNotion, setIsLoadingNotion] = useState(false);
    const [isSynced, setIsSynced] = useState(false);

    const [classMode, setClassMode] = useState('type'); // 'type' 或 'function'
    const [selectedCategory, setSelectedCategory] = useState("全部");

    const [searchQuery, setSearchQuery] = useState("");
    const [basket, setBasket] = useState([]);
    const [selectedIngredient, setSelectedIngredient] = useState(null);
    const [isProMode, setIsProMode] = useState(false);

    useEffect(() => {
        async function loadNotionData() {
            setIsLoadingNotion(true);
            const notionData = await fetchNotionIngredients();
            if (notionData && notionData.length > 0) {
                setIngredients(notionData);
                setIsSynced(true);
            }
            setIsLoadingNotion(false);
        }
        loadNotionData();
    }, []);

    // 使用 Array.from 確保下拉選單陣列安全生成
    const typeCategories = ["全部", ...Array.from(new Set(ingredients.map(i => i.category)))];

    const functionCategories = ["全部", ...Array.from(new Set(
        ingredients.flatMap(i => i.functionCategory ? i.functionCategory.split('、').map(s => s.trim()) : [])
    )).filter(Boolean)];

    const currentOptions = classMode === 'type' ? typeCategories : functionCategories;

    const filteredIngredients = ingredients.filter(item => {
        let matchesCategory = true;
        if (selectedCategory !== "全部") {
            if (classMode === 'type') {
                matchesCategory = item.category === selectedCategory;
            } else {
                matchesCategory = item.functionCategory && item.functionCategory.includes(selectedCategory);
            }
        }
        const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) || (item.englishName && item.englishName.toLowerCase().includes(searchQuery.toLowerCase()));
        return matchesCategory && matchesSearch;
    });

    const handleModeChange = (mode) => {
        setClassMode(mode);
        setSelectedCategory("全部");
    };

    const toggleBasket = (item) => {
        if (basket.find(b => b.id === item.id)) {
            setBasket(basket.filter(b => b.id !== item.id));
        } else {
            setBasket([...basket, item]);
        }
    };

    return (
        <div className="min-h-screen bg-amber-50/40 pb-24">
            <header className="bg-white shadow-sm sticky top-0 z-20 px-4 py-3">
                <div className="max-w-md mx-auto space-y-1.5">
                    <div className="flex justify-between items-center gap-2">
                        <h1 className="text-lg font-bold text-amber-900 flex items-center gap-1.5 whitespace-nowrap">
                            🐾 毛孩食伴
                            <span className="text-[10px] bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full font-medium">
                                PawMate
                            </span>
                        </h1>

                        <button
                            onClick={() => setIsProMode(!isProMode)}
                            className={`text-xs px-3 py-1.5 rounded-full font-medium transition-all flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer ${isProMode
                                    ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-sm'
                                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                                }`}
                        >
                            <Sparkles className="w-3.5 h-3.5" />
                            {isProMode ? 'Pro 已解鎖' : '切換 Pro 版'}
                        </button>
                    </div>

                    <div className="flex justify-between items-center text-[11px] text-gray-500">
                        <span className="truncate">分享同一張餐桌的營養食譜助手</span>

                        {isLoadingNotion && (
                            <span className="inline-flex items-center gap-1 text-amber-600 font-medium whitespace-nowrap shrink-0">
                                <RefreshCw className="w-3 h-3 animate-spin" /> 同步中...
                            </span>
                        )}
                        {!isLoadingNotion && isSynced && (
                            <span className="bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-medium whitespace-nowrap shrink-0 text-[10px]">
                                ● Notion 已同步
                            </span>
                        )}
                    </div>
                </div>
            </header>

            <main className="max-w-md mx-auto p-4 space-y-5">
                <div className="bg-amber-100/60 border border-amber-200 text-amber-900 text-xs p-3 rounded-xl flex items-start gap-2">
                    <ShieldCheck className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                    <span>本系統提供之食材與食療屬性僅供日常營養科普參考，無法取代專業獸醫師診斷。</span>
                </div>

                <div className="space-y-3">
                    <div className="relative">
                        <Search className="absolute left-3.5 top-3 w-4 h-4 text-gray-400" />
                        <input
                            type="text"
                            placeholder="搜尋食材（例：蛤蜊、冬瓜、秋刀魚...）"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 shadow-sm"
                        />
                    </div>

                    <div className="flex bg-gray-200/70 p-1 rounded-xl text-xs font-medium">
                        <button
                            onClick={() => handleModeChange('type')}
                            className={`flex-1 py-2 rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer ${classMode === 'type' ? 'bg-white text-amber-900 shadow-sm font-bold' : 'text-gray-600 hover:text-gray-900'
                                }`}
                        >
                            <Layers className="w-3.5 h-3.5 text-amber-700" />
                            食材種類分類
                        </button>
                        <button
                            onClick={() => handleModeChange('function')}
                            className={`flex-1 py-2 rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer ${classMode === 'function' ? 'bg-white text-amber-900 shadow-sm font-bold' : 'text-gray-600 hover:text-gray-900'
                                }`}
                        >
                            <HeartPulse className="w-3.5 h-3.5 text-orange-600" />
                            功能保健分類
                        </button>
                    </div>

                    <div className="relative">
                        <select
                            value={selectedCategory}
                            onChange={(e) => setSelectedCategory(e.target.value)}
                            className="w-full bg-white border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-amber-500 shadow-sm cursor-pointer appearance-none"
                        >
                            {currentOptions.map(opt => (
                                <option key={opt} value={opt}>
                                    {opt === "全部" ? (classMode === 'type' ? '📂 全部食材種類' : '✨ 全部功能保健') : opt}
                                </option>
                            ))}
                        </select>
                        <div className="absolute right-3.5 top-3.5 pointer-events-none text-gray-400 text-xs">
                            ▼
                        </div>
                    </div>
                </div>

                <div>
                    <div className="flex justify-between items-center mb-3">
                        <h2 className="text-sm font-bold text-gray-700">可選食材資料庫 ({filteredIngredients.length})</h2>
                        <span className="text-xs text-gray-400">點擊卡片看詳情，或點選加入購物籃</span>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        {filteredIngredients.map(item => {
                            const isInBasket = basket.find(b => b.id === item.id);
                            return (
                                <div
                                    key={item.id}
                                    className={`bg-white border rounded-2xl p-3 shadow-sm transition-all relative overflow-hidden flex flex-col justify-between ${isInBasket ? 'border-amber-500 ring-2 ring-amber-500/20' : 'border-gray-100 hover:shadow-md'
                                        }`}
                                >
                                    <div>
                                        <div className="flex justify-between items-start mb-2">
                                            <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-md truncate max-w-[110px]">
                                                {item.category}
                                            </span>
                                            <button
                                                onClick={() => toggleBasket(item)}
                                                className={`w-7 h-7 rounded-full flex items-center justify-center transition-all shrink-0 cursor-pointer ${isInBasket ? 'bg-amber-600 text-white' : 'bg-gray-100 text-gray-400 hover:bg-amber-100 hover:text-amber-700'
                                                    }`}
                                                title="加入多樣配對購物籃"
                                            >
                                                <ShoppingBag className="w-3.5 h-3.5" />
                                            </button>
                                        </div>

                                        <div onClick={() => setSelectedIngredient(item)} className="cursor-pointer">
                                            <img
                                                src={item.image}
                                                alt={item.name}
                                                onError={(e) => { e.target.src = "https://images.unsplash.com/photo-1540420773420-3366772f4999?w=300"; }}
                                                className="w-full aspect-square object-cover rounded-xl mb-2 bg-gray-100"
                                            />
                                            <h3 className="font-bold text-gray-800 text-base">{item.name}</h3>
                                            <div className="flex flex-wrap gap-1 mt-1 text-[10px]">
                                                <span className="bg-green-50 text-green-700 px-1.5 py-0.5 rounded">狗: {item.dogSafe}</span>
                                                <span className="bg-blue-50 text-blue-700 px-1.5 py-0.5 rounded">貓: {item.catSafe}</span>
                                            </div>
                                        </div>
                                    </div>

                                    {item.warnings && item.warnings.length > 0 && (
                                        <div className="mt-2 flex flex-wrap gap-1">
                                            {item.warnings.map((w, idx) => (
                                                <span key={idx} className="text-[10px] bg-red-50 text-red-600 px-1.5 py-0.5 rounded font-medium">
                                                    {w}
                                                </span>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>

                <div className="space-y-3 pt-2">
                    <h2 className="text-sm font-bold text-gray-700 flex items-center gap-1.5">
                        <BookOpen className="w-4 h-4 text-amber-700" />
                        人寵共食推薦食譜
                    </h2>

                    {MOCK_RECIPES.map(recipe => (
                        <div key={recipe.id} className="bg-white border border-gray-100 rounded-2xl overflow-hidden shadow-sm">
                            <img src={recipe.image} alt={recipe.title} className="w-full h-40 object-cover" />
                            <div className="p-4 space-y-3">
                                <div className="flex gap-1">
                                    {recipe.target.map((t, idx) => (
                                        <span key={idx} className="text-[10px] bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full font-medium">
                                            適用：{t}
                                        </span>
                                    ))}
                                </div>

                                <h3 className="font-bold text-gray-900 text-base">{recipe.title}</h3>

                                <div className="bg-gray-50 p-3 rounded-xl text-xs space-y-1">
                                    <div className="flex justify-between text-gray-600 font-medium">
                                        <span>總熱量：{recipe.baseNutrition.calories} kcal</span>
                                        <span>蛋白質：{recipe.baseNutrition.protein}g</span>
                                        <span>脂肪：{recipe.baseNutrition.fat}g</span>
                                    </div>
                                    {isProMode ? (
                                        <div className="pt-2 border-t border-gray-200 text-amber-800 space-y-1">
                                            <p className="font-bold text-[11px] flex items-center gap-1">
                                                <Sparkles className="w-3 h-3" /> Pro 深度營養明細已解鎖：
                                            </p>
                                            <p className="text-[11px] text-gray-600">• 維生素 A: 120 IU | 維生素 C: 4.2mg</p>
                                            <p className="text-[11px] text-gray-600">• Omega-3: 1.8g | 鈣磷比: 1.2:1 (優良)</p>
                                        </div>
                                    ) : (
                                        <div className="pt-1 text-[11px] text-amber-700 bg-amber-50 p-1.5 rounded text-center">
                                            🔒 升級 Pro 版解鎖微量元素、維生素與胺基酸詳細計算
                                        </div>
                                    )}
                                </div>

                                <div className="bg-orange-50 border border-orange-100 p-3 rounded-xl text-xs text-orange-900 space-y-1">
                                    <p className="font-bold flex items-center gap-1 text-orange-800">
                                        👨‍🍳 人寵分鍋小撇步
                                    </p>
                                    <p className="text-gray-700 leading-relaxed">{recipe.coDiningTip}</p>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </main>

            {basket.length > 0 && (
                <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 p-3 shadow-lg z-30">
                    <div className="max-w-md mx-auto flex justify-between items-center">
                        <div className="text-xs text-gray-700">
                            已選 <span className="font-bold text-amber-700">{basket.length}</span> 項食材：
                            <span className="text-gray-500 ml-1">{basket.map(b => b.name).join(', ')}</span>
                        </div>
                        <button className="bg-amber-600 hover:bg-amber-700 text-white text-xs px-4 py-2 rounded-xl font-medium shadow-sm transition-all cursor-pointer">
                            配對共食食譜 ✨
                        </button>
                    </div>
                </div>
            )}

            {selectedIngredient && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl max-w-sm w-full p-5 space-y-4 shadow-xl max-h-[90vh] overflow-y-auto">
                        <div className="flex justify-between items-start">
                            <div>
                                <span className="text-xs bg-amber-100 text-amber-800 px-2 py-0.5 rounded">{selectedIngredient.category}</span>
                                <h3 className="text-lg font-bold text-gray-900 mt-1">{selectedIngredient.name}</h3>
                            </div>
                            <button
                                onClick={() => setSelectedIngredient(null)}
                                className="text-gray-400 hover:text-gray-600 text-lg font-bold px-2 cursor-pointer"
                            >
                                ✕
                            </button>
                        </div>

                        <img
                            src={selectedIngredient.image}
                            alt={selectedIngredient.name}
                            onError={(e) => { e.target.src = "https://images.unsplash.com/photo-1540420773420-3366772f4999?w=300"; }}
                            className="w-full aspect-square object-cover rounded-xl bg-gray-100"
                        />

                        <div className="space-y-2 text-xs text-gray-600">
                            <p><strong>中醫食療屬性：</strong> {selectedIngredient.qi} / 味{selectedIngredient.flavor}</p>

                            <p>
                                <strong>升糖指數 (GI)：</strong> {selectedIngredient.gi}
                                {selectedIngredient.giLevel && <span className="ml-1.5 font-medium">({selectedIngredient.giLevel})</span>}
                            </p>
                            <p>
                                <strong>升糖負荷 (GL)：</strong> {selectedIngredient.gl}
                                {selectedIngredient.glLevel && <span className="ml-1.5 font-medium">({selectedIngredient.glLevel})</span>}
                            </p>

                            <p><strong>食材特色：</strong> {selectedIngredient.features}</p>

                            <div className="bg-amber-50 p-2.5 rounded-xl text-amber-900 border border-amber-200">
                                <strong>💡 營養師提醒：</strong> {selectedIngredient.notice}
                            </div>
                        </div>

                        <button
                            onClick={() => setSelectedIngredient(null)}
                            className="w-full bg-gray-900 hover:bg-gray-800 text-white text-xs py-2.5 rounded-xl font-medium cursor-pointer"
                        >
                            關閉視窗
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}