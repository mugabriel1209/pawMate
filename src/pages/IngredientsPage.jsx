// src/pages/IngredientsPage.jsx
import React, { useState } from 'react';
import { Search, ShoppingBag, AlertTriangle, Layers, HeartPulse } from 'lucide-react';

export default function IngredientsPage({ ingredients, basket, toggleBasket }) {
    const [searchTerm, setSearchTerm] = useState('');
    // 維持原本的雙模式切換：「食材種類分類」與「功能保健分類」
    const [filterMode, setFilterMode] = useState('category'); // 'category' | 'function'
    const [selectedSubFilter, setSelectedSubFilter] = useState('全部');
    const [selectedItem, setSelectedItem] = useState(null);

    // 切換分類模式時，重置下拉選單為「全部」
    const handleModeChange = (mode) => {
        setFilterMode(mode);
        setSelectedSubFilter('全部');
    };

    // 取得目前模式下的所有不重複分類選項
    const subOptions = filterMode === 'category'
        ? ['全部', ...new Set(ingredients.map(i => i.category).filter(Boolean))]
        : ['全部', ...new Set(ingredients.map(i => i.functionCategory).filter(Boolean))];

    // 1. 關鍵字與分類篩選
    const filteredIngredients = ingredients.filter(item => {
        const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            item.englishName.toLowerCase().includes(searchTerm.toLowerCase());

        const matchesFilter = selectedSubFilter === '全部' || (
            filterMode === 'category'
                ? item.category === selectedSubFilter
                : item.functionCategory === selectedSubFilter
        );

        return matchesSearch && matchesFilter;
    });

    // 2. 已選食材自動置頂排序
    const sortedAndFilteredIngredients = [...filteredIngredients].sort((a, b) => {
        const aIndex = basket.findIndex(item => item.id === a.id);
        const bIndex = basket.findIndex(item => item.id === b.id);

        const aSelected = aIndex !== -1;
        const bSelected = bIndex !== -1;

        if (aSelected && bSelected) return aIndex - bIndex;
        if (aSelected) return -1;
        if (bSelected) return 1;
        return 0;
    });

    return (
        <div className="p-4 space-y-4 pb-20">
            {/* 溫馨提示公告 */}
            <div className="bg-amber-50 border border-amber-200/80 rounded-2xl p-3 flex gap-2.5 text-xs text-amber-900 leading-relaxed shadow-xs">
                <span className="text-base shrink-0">💡</span>
                <p>本系統提供之食材與食療屬性僅供日常營養科普參考，無法取代專業獸醫師診斷。</p>
            </div>

            {/* 搜尋框 */}
            <div className="relative">
                <Search className="absolute left-3.5 top-3 w-4 h-4 text-gray-400" />
                <input
                    type="text"
                    placeholder="搜尋食材（例：蛤蜊、冬瓜、秋刀魚...）"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full bg-white border border-gray-200 rounded-2xl pl-10 pr-4 py-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-amber-500 shadow-sm"
                />
            </div>

            {/* 原本的雙標籤切換列：食材種類分類 vs 功能保健分類 */}
            <div className="bg-gray-100 p-1 rounded-2xl flex items-center gap-1">
                <button
                    onClick={() => handleModeChange('category')}
                    className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${filterMode === 'category'
                        ? 'bg-white text-amber-900 shadow-xs'
                        : 'text-gray-500 hover:text-gray-700'
                        }`}
                >
                    <Layers className="w-3.5 h-3.5 text-amber-700" />
                    食材種類分類
                </button>

                <button
                    onClick={() => handleModeChange('function')}
                    className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${filterMode === 'function'
                        ? 'bg-white text-amber-900 shadow-xs'
                        : 'text-gray-500 hover:text-gray-700'
                        }`}
                >
                    <HeartPulse className="w-3.5 h-3.5 text-orange-500" />
                    功能保健分類
                </button>
            </div>

            {/* 原本的單一下拉選單 */}
            <div className="relative">
                <select
                    value={selectedSubFilter}
                    onChange={(e) => setSelectedSubFilter(e.target.value)}
                    className="w-full bg-white border border-gray-200 rounded-2xl px-4 py-2.5 text-xs font-medium text-gray-700 focus:outline-none focus:ring-2 focus:ring-amber-500 shadow-sm cursor-pointer appearance-none"
                >
                    {subOptions.map(opt => (
                        <option key={opt} value={opt}>
                            {opt === '全部'
                                ? (filterMode === 'category' ? '📁 全部食材種類' : '❤️ 全部功能保健')
                                : (filterMode === 'category' ? `📁 ${opt}` : `❤️ ${opt}`)}
                        </option>
                    ))}
                </select>
                <span className="absolute right-4 top-3 text-gray-400 text-[10px] pointer-events-none">▼</span>
            </div>

            {/* 結果數量與提示 */}
            <div className="flex justify-between items-center text-xs text-gray-500 px-1">
                <span className="font-bold text-gray-800">可選食材資料庫 ({sortedAndFilteredIngredients.length})</span>
                <span>點擊卡片看詳情</span>
            </div>

            {/* 食材卡片網格 */}
            <div className="grid grid-cols-2 gap-3">
                {sortedAndFilteredIngredients.map(item => {
                    const isSelected = basket.some(b => b.id === item.id);

                    return (
                        <div
                            key={item.id}
                            onClick={() => setSelectedItem(item)}
                            className={`bg-white rounded-2xl overflow-hidden border transition-all cursor-pointer shadow-sm flex flex-col justify-between relative group ${isSelected ? 'border-amber-500 ring-2 ring-amber-400/40' : 'border-gray-100 hover:border-gray-200'
                                }`}
                        >
                            {/* 卡片上方：分類標籤與購物籃按鈕 */}
                            <div className="p-3 pb-2 flex justify-between items-center bg-gray-50/50">
                                <span className="text-[10px] bg-white border border-gray-200 text-gray-600 px-2 py-0.5 rounded-md font-medium">
                                    {filterMode === 'category' ? item.category : item.functionCategory}
                                </span>

                                <button
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        toggleBasket(item);
                                    }}
                                    className={`w-7 h-7 rounded-xl flex items-center justify-center transition-all cursor-pointer ${isSelected
                                        ? 'bg-amber-600 text-white shadow-sm'
                                        : 'bg-white border border-gray-200 text-gray-400 hover:text-amber-600'
                                        }`}
                                    title={isSelected ? "從購物籃移除" : "加入購物籃"}
                                >
                                    <ShoppingBag className="w-3.5 h-3.5" />
                                </button>
                            </div>

                            {/* 食材圖片 */}
                            <div className="px-3">
                                <img
                                    src={item.image}
                                    alt={item.name}
                                    onError={(e) => { e.target.src = "https://images.unsplash.com/photo-1540420773420-3366772f4999?w=300"; }}
                                    className="w-full h-28 object-cover rounded-xl bg-gray-100"
                                />
                            </div>

                            {/* 卡片內容 */}
                            <div className="p-3 space-y-2">
                                <div>
                                    <h3 className="font-bold text-gray-900 text-sm">{item.name}</h3>
                                    <p className="text-[10px] text-gray-400 truncate">{item.englishName}</p>
                                </div>

                                {/* 狗貓適用狀態 */}
                                <div className="flex gap-1 text-[10px]">
                                    <span className={`px-1.5 py-0.5 rounded font-medium ${item.dogSafe.includes('安全')
                                            ? 'bg-emerald-50 text-emerald-700'
                                            : item.dogSafe.includes('注意')
                                                ? 'bg-amber-100 text-amber-800'
                                                : 'bg-red-50 text-red-600'
                                        }`}>
                                        狗: {item.dogSafe}
                                    </span>
                                    <span className={`px-1.5 py-0.5 rounded font-medium ${item.catSafe.includes('安全')
                                            ? 'bg-emerald-50 text-emerald-700'
                                            : item.catSafe.includes('注意')
                                                ? 'bg-amber-100 text-amber-800'
                                                : 'bg-red-50 text-red-600'
                                        }`}>
                                        貓: {item.catSafe}
                                    </span>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* 食材詳細資訊彈窗 */}
            {selectedItem && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-3xl max-w-sm w-full p-5 space-y-4 shadow-xl max-h-[85vh] overflow-y-auto">
                        <div className="flex justify-between items-start">
                            <div>
                                <span className="text-[10px] bg-amber-100 text-amber-800 px-2 py-0.5 rounded font-bold">
                                    {selectedItem.category}
                                </span>
                                <h3 className="text-lg font-bold text-gray-900 mt-1">{selectedItem.name}</h3>
                                <p className="text-xs text-gray-400">{selectedItem.englishName}</p>
                            </div>
                            <button
                                onClick={() => setSelectedItem(null)}
                                className="text-gray-400 hover:text-gray-600 font-bold px-2 py-1 cursor-pointer text-sm"
                            >
                                ✕
                            </button>
                        </div>

                        <img
                            src={selectedItem.image}
                            alt={selectedItem.name}
                            onError={(e) => { e.target.src = "https://images.unsplash.com/photo-1540420773420-3366772f4999?w=300"; }}
                            className="w-full aspect-square w-full object-cover rounded-2xl bg-gray-100"
                        />

                        {/* 四氣五味與 GI/GL */}
                        <div className="grid grid-cols-2 gap-2 text-xs">
                            <div className="bg-amber-50/60 border border-amber-100 p-2.5 rounded-xl space-y-0.5">
                                <p className="text-gray-400 text-[10px]">中醫性味</p>
                                <p className="font-bold text-amber-900">{selectedItem.qi} / {selectedItem.flavor}</p>
                            </div>
                            <div className="bg-amber-50/60 border border-amber-100 p-2.5 rounded-xl space-y-0.5">
                                <p className="text-gray-400 text-[10px]">GI / GL 等級</p>
                                <p className="font-bold text-amber-900">{selectedItem.giLevel || '適量'} {selectedItem.glLevel}</p>
                            </div>
                        </div>

                        {/* 食材特色 */}
                        <div className="space-y-1 text-xs">
                            <p className="font-bold text-gray-800">✨ 食材特色與營養功效：</p>
                            <p className="text-gray-600 leading-relaxed bg-gray-50 p-3 rounded-xl">{selectedItem.features}</p>
                        </div>
                        {/* 注意事項 */}
                        <div className="space-y-1 text-xs">
                            <p className="font-bold text-amber-900 flex items-center gap-1">
                                <AlertTriangle className="w-3.5 h-3.5 text-amber-600" /> 營養師餵食提醒：
                            </p>
                            <p className="text-gray-600 leading-relaxed bg-amber-50/60 border border-amber-100 p-3 rounded-xl whitespace-pre-line">
      
                          {selectedItem.notice}
                            </p>
                        </div>

                        {/* 底部加入購物籃按鈕 */}
                        <button
                            onClick={() => {
                                toggleBasket(selectedItem);
                            }}
                            className={`w-full py-3 rounded-2xl font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer ${basket.some(b => b.id === selectedItem.id)
                                ? 'bg-red-50 text-red-600 hover:bg-red-100'
                                : 'bg-amber-600 text-white hover:bg-amber-700 shadow-md'
                                }`}
                        >
                            <ShoppingBag className="w-4 h-4" />
                            {basket.some(b => b.id === selectedItem.id) ? '從購物籃移除' : '加入購物籃配對食譜'}
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}