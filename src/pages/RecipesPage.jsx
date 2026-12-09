// src/pages/RecipesPage.jsx
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BookOpen, ShoppingBag, Filter, Lock, Sparkles } from 'lucide-react';

export default function RecipesPage({ basket, recipes = [] }) {
    const navigate = useNavigate();
    // 預設為 true：只要購物籃有選食材，就自動只顯示包含這些食材的食譜
    const [onlyMatched, setOnlyMatched] = useState(true);
    const [selectedRecipe, setSelectedRecipe] = useState(null);

    // 會員狀態（預設 false 為免費版；開發測試時可透過按鈕切換預覽）
    const [isPro] = useState(false);

    const basketIds = basket.map(b => b.id);
    const isFiltering = onlyMatched && basketIds.length > 0;

    const displayedRecipes = isFiltering
        ? recipes.filter(r => basketIds.some(id => r.relatedIngredientIds?.includes(id)))
        : recipes;

    return (
        <div className="p-4 space-y-5 pb-16">
            {/* 購物籃勾選摘要與智能篩選開關 */}
            <div className="bg-white border border-amber-200 p-4 rounded-2xl shadow-sm space-y-3">
                <div className="flex justify-between items-center">
                    <h2 className="text-sm font-bold text-amber-900 flex items-center gap-1.5">
                        <ShoppingBag className="w-4 h-4 text-amber-700" />
                        已選食材購物籃 ({basket.length})
                    </h2>
                    {basket.length > 0 && (
                        <button
                            onClick={() => setOnlyMatched(!onlyMatched)}
                            className={`text-xs px-2.5 py-1 rounded-lg font-medium flex items-center gap-1 cursor-pointer transition-all ${onlyMatched
                                    ? 'bg-amber-600 text-white'
                                    : 'bg-amber-100 text-amber-800 hover:bg-amber-200'
                                }`}
                        >
                            <Filter className="w-3 h-3" />
                            {onlyMatched ? '已篩選含所選食材' : '顯示全部食譜'}
                        </button>
                    )}
                </div>

                {basket.length === 0 ? (
                    <p className="text-xs text-gray-400">
                        尚未勾選食材，目前顯示全部共食食譜；至「食材資料庫」勾選食材即可自動篩選。
                    </p>
                ) : (
                    <div className="flex flex-wrap gap-1.5">
                        {basket.map((item) => (
                            <span
                                key={item.id}
                                className="text-xs bg-amber-100 text-amber-800 px-2.5 py-1 rounded-lg font-medium"
                            >
                                {item.name}
                            </span>
                        ))}
                    </div>
                )}
            </div>

            {/* 營養師「人寵共食」長期餵食提醒 */}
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

            {/* 主要推薦食譜標題列 */}
            <div className="flex justify-between items-center">
                <h2 className="text-sm font-bold text-gray-700 flex items-center gap-1.5">
                    <BookOpen className="w-4 h-4 text-amber-700" />
                    {isFiltering
                        ? `符合所選食材的食譜 (${displayedRecipes.length})`
                        : `人寵共食推薦食譜 (${displayedRecipes.length})`}
                </h2>
            </div>

            {/* 若勾選食材後無符合食譜時的空狀態提示 */}
            {displayedRecipes.length === 0 ? (
                <div className="bg-white border border-gray-100 rounded-2xl p-8 text-center space-y-3 shadow-sm">
                    <p className="text-sm font-bold text-gray-700">找不到包含這些食材的食譜</p>
                    <p className="text-xs text-gray-400 leading-relaxed">
                        食譜主廚 Gabriel 正在研發中！歡迎留言許願，可以回食材庫調整勾選，或先瀏覽全部食譜。
                    </p>
                    {isFiltering && (
                        <button
                            onClick={() => setOnlyMatched(false)}
                            className="bg-amber-100 hover:bg-amber-200 text-amber-900 text-xs px-4 py-2 rounded-xl font-bold transition-all cursor-pointer"
                        >
                            顯示全部食譜 ({recipes.length})
                        </button>
                    )}
                </div>
            ) : (
                <div className="space-y-4">
                    {displayedRecipes.map((recipe) => {
                        const hasDetails =
                            recipe.steps ||
                            recipe.coDiningTip ||
                            recipe.dogSpecialNeeds ||
                            recipe.catSpecialNeeds;

                        return (
                            <div
                                key={recipe.id}
                                className="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100"
                            >
                                {/* 圖片區塊 + 頂端醒目健康訴求徽章 */}
                                <div className="relative">
                                    <img
                                        src={recipe.image}
                                        alt={recipe.title}
                                        onError={(e) => {
                                            e.target.src =
                                                'https://images.unsplash.com/photo-1545231095-3f2847990176?w=600';
                                        }}
                                        className="w-full h-44 object-cover bg-gray-100"
                                    />
                                    {recipe.healthClaims && recipe.healthClaims.length > 0 && (
                                        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                                            {recipe.healthClaims.map((claim, idx) => (
                                                <span
                                                    key={idx}
                                                    className="text-xs bg-amber-600/95 text-white px-2.5 py-1 rounded-full font-bold shadow-sm backdrop-blur-xs"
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

                                    {/* 適用對象（單行呈現） */}
                                    {recipe.target && recipe.target.length > 0 && (
                                        <p className="text-xs text-amber-900/90 bg-amber-50/80 border border-amber-200/60 px-2.5 py-1 rounded-lg font-medium">
                                            適用對象：{recipe.target.join('、')}
                                        </p>
                                    )}

                                    {/* 食材份量清單 */}
                                    {recipe.ingredientsList && (
                                        <div className="bg-gray-50 p-3 rounded-xl text-xs text-gray-700 space-y-1">
                                            <p className="font-bold text-gray-800">🥗 基準食材份量：</p>
                                            <p className="leading-relaxed whitespace-pre-line">
                                                {recipe.ingredientsList}
                                            </p>
                                        </div>
                                    )}

                                    {/* 查看詳情按鈕 */}
                                    {hasDetails && (
                                        <button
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

            {/* 食譜詳情彈窗（整合詳細烹調步驟、人寵分鍋小撇步、Pro 營養師進階客製調整） */}
            {selectedRecipe && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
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

                        {/* 1. 詳細烹調步驟 */}
                        {selectedRecipe.steps && (
                            <div className="space-y-1.5 text-xs text-gray-700 whitespace-pre-line leading-relaxed">
                                <p className="font-bold text-amber-900 text-sm">📝 詳細烹調步驟：</p>
                                <p>{selectedRecipe.steps}</p>
                            </div>
                        )}

                        {/* 2. 人寵分鍋小撇步 */}
                        {selectedRecipe.coDiningTip && (
                            <div className="bg-orange-50 border border-orange-100 p-3 rounded-xl text-xs text-orange-900 space-y-1">
                                <p className="font-bold flex items-center gap-1 text-orange-800">
                                    👨‍🍳 人寵分鍋小撇步
                                </p>
                                <p className="text-gray-700 leading-relaxed whitespace-pre-line">
                                    {selectedRecipe.coDiningTip
                                        .replace(/([^\n])([0-9]+[、.])/g, '$1\n$2')
                                        .trim()}
                                </p>
                            </div>
                        )}

                        {/* 3. Pro 會員專屬：犬貓特殊營養需求調整 */}
                        {(selectedRecipe.dogSpecialNeeds || selectedRecipe.catSpecialNeeds) && (
                            <div className="border border-amber-300/80 bg-gradient-to-br from-amber-50/90 to-yellow-50/60 rounded-xl p-3 relative overflow-hidden">
                                <div className="flex items-center justify-between mb-2">
                                    <span className="text-xs font-bold text-amber-900 flex items-center gap-1">
                                        <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                                        Pro 營養師進階客製調整
                                    </span>
                                    <span className="text-[10px] bg-amber-600 text-white px-2 py-0.5 rounded-full font-bold">
                                        PRO 專屬
                                    </span>
                                </div>

                                {isPro ? (
                                    <div className="space-y-2.5 text-xs text-gray-700 whitespace-pre-line leading-relaxed">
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
                                    <div className="relative">
                                        <div className="text-xs text-gray-500 blur-[4px] select-none pointer-events-none space-y-1.5 py-1">
                                            <p>🐶 狗狗特殊營養需求：針對老犬、過重犬或需控制血糖的食材替換比例與處理細節...</p>
                                            <p>🐱 貓貓特殊營養需求：減少澱粉蔬菜比例與主力蛋白質替換建議...</p>
                                        </div>
                                        <div className="absolute inset-0 flex items-center justify-center">
                                            <button
                                                onClick={() => {
                                                    setSelectedRecipe(null);
                                                    navigate('/pro');
                                                }}
                                                className="bg-amber-900 hover:bg-amber-800 text-white text-xs px-3.5 py-1.5 rounded-full font-bold shadow-md flex items-center gap-1.5 cursor-pointer transition-all"
                                            >
                                                <Lock className="w-3 h-3" />
                                                升級 Pro 解鎖犬貓特殊調整
                                            </button>
                                        </div>
                                    </div>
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