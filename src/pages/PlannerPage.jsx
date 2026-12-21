// src/pages/PlannerPage.jsx
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CalendarDays, ShoppingCart, Lock, CheckSquare, Square, Plus, Trash2 } from 'lucide-react';

const DAYS = ['週一', '週二', '週三', '週四', '週五', '週六', '週日'];

export default function PlannerPage({ recipes = [], isPro, weeklyPlan, setWeeklyPlan }) {
    const navigate = useNavigate();
    const [selectingDay, setSelectingDay] = useState(null);
    const [checkedItems, setCheckedItems] = useState({});

    // 自動彙整本週所有已排程食譜的食材
    const plannedRecipes = Object.values(weeklyPlan).filter(Boolean);
    const aggregatedIngredients = plannedRecipes.flatMap((recipe) =>
        recipe.ingredientsList
            ? recipe.ingredientsList.split(/[、,，\n]+/).map((s) => s.trim()).filter(Boolean)
            : []
    );

    const toggleCheck = (itemKey) => {
        setCheckedItems((prev) => ({ ...prev, [itemKey]: !prev[itemKey] }));
    };

    if (!isPro) {
        return (
            <div className="p-5 space-y-5 pb-20">
                <div className="bg-white border border-amber-200 rounded-3xl p-6 text-center space-y-4 shadow-sm">
                    <div className="w-12 h-12 bg-amber-100 text-amber-800 rounded-2xl flex items-center justify-center mx-auto">
                        <Lock className="w-6 h-6" />
                    </div>
                    <div className="space-y-1.5">
                        <span className="text-[11px] bg-amber-600 text-white px-2.5 py-0.5 rounded-full font-bold">
                            PRO 核心功能
                        </span>
                        <h2 className="text-lg font-bold text-gray-900">本週共食行事曆 ＋ 超市智慧採買單</h2>
                        <p className="text-xs text-gray-500 leading-relaxed">
                            一鍵安排一週人寵共食菜單，系統自動加總所有需要的肉類、蔬菜與辛香料，逛超市不再漏買！
                        </p>
                    </div>
                    <button
                        onClick={() => navigate('/mypet')}
                        className="w-full bg-amber-800 hover:bg-amber-900 text-white text-xs py-3 rounded-xl font-bold shadow-md cursor-pointer"
                    >
                        前往開啟 14 天免費試用體驗
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="p-4 space-y-5 pb-20">
            {/* 1. 本週共食行事曆 */}
            <div className="bg-white border border-amber-200 rounded-2xl p-4 space-y-3 shadow-xs">
                <h2 className="text-sm font-bold text-amber-950 flex items-center gap-1.5">
                    <CalendarDays className="w-4 h-4 text-amber-700" />
                    本週共食行事曆
                </h2>

                <div className="space-y-2">
                    {DAYS.map((day) => {
                        const assigned = weeklyPlan[day];
                        return (
                            <div
                                key={day}
                                className="flex items-center justify-between bg-[#FDFBF7] border border-amber-100 px-3 py-2.5 rounded-xl text-xs"
                            >
                                <span className="font-bold text-amber-900 w-10 shrink-0">{day}</span>
                                {assigned ? (
                                    <div className="flex-1 flex items-center justify-between gap-2">
                                        <span className="font-semibold text-gray-800 truncate">{assigned.title}</span>
                                        <button
                                            onClick={() => setWeeklyPlan({ ...weeklyPlan, [day]: null })}
                                            className="text-gray-400 hover:text-red-500 cursor-pointer"
                                        >
                                            <Trash2 className="w-3.5 h-3.5" />
                                        </button>
                                    </div>
                                ) : (
                                    <button
                                        onClick={() => setSelectingDay(day)}
                                        className="text-amber-700 hover:text-amber-900 font-medium flex items-center gap-1 cursor-pointer"
                                    >
                                        <Plus className="w-3.5 h-3.5" /> 選擇共食料理
                                    </button>
                                )}
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* 2. 超市智慧採買清單 */}
            <div className="bg-white border border-amber-200 rounded-2xl p-4 space-y-3 shadow-xs">
                <div className="flex items-center justify-between">
                    <h2 className="text-sm font-bold text-amber-950 flex items-center gap-1.5">
                        <ShoppingCart className="w-4 h-4 text-amber-700" />
                        超市智慧採買清單 ({aggregatedIngredients.length})
                    </h2>
                    <span className="text-[11px] text-gray-400">依排程自動彙整</span>
                </div>

                {aggregatedIngredients.length === 0 ? (
                    <p className="text-xs text-gray-400 py-4 text-center">
                        上方行事曆尚未排入食譜，點選「選擇共食料理」後將自動產生採買清單。
                    </p>
                ) : (
                    <div className="space-y-2">
                        {aggregatedIngredients.map((item, idx) => {
                            const key = `${item}-${idx}`;
                            const isChecked = !!checkedItems[key];
                            return (
                                <button
                                    key={key}
                                    onClick={() => toggleCheck(key)}
                                    className={`w-full flex items-center gap-2.5 p-2.5 rounded-xl border text-left text-xs transition-all cursor-pointer ${
                                        isChecked
                                            ? 'bg-gray-50 border-gray-100 text-gray-400 line-through'
                                            : 'bg-amber-50/40 border-amber-100 text-gray-800 font-medium'
                                    }`}
                                >
                                    {isChecked ? (
                                        <CheckSquare className="w-4 h-4 text-emerald-600 shrink-0" />
                                    ) : (
                                        <Square className="w-4 h-4 text-amber-600 shrink-0" />
                                    )}
                                    <span>{item}</span>
                                </button>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* 選擇食譜彈窗 */}
            {selectingDay && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-xs z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl max-w-sm w-full p-5 space-y-3 shadow-xl">
                        <div className="flex justify-between items-center">
                            <h3 className="text-sm font-bold text-gray-900">為「{selectingDay}」選擇共食料理</h3>
                            <button onClick={() => setSelectingDay(null)} className="text-gray-400 font-bold cursor-pointer">✕</button>
                        </div>
                        <div className="space-y-2 max-h-64 overflow-y-auto">
                            {recipes.map((r) => (
                                <button
                                    key={r.id}
                                    onClick={() => {
                                        setWeeklyPlan({ ...weeklyPlan, [selectingDay]: r });
                                        setSelectingDay(null);
                                    }}
                                    className="w-full text-left p-3 rounded-xl border border-amber-100 hover:bg-amber-50 text-xs font-bold text-gray-800 cursor-pointer"
                                >
                                    {r.title} <span className="text-gray-400 font-normal">({r.category})</span>
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}