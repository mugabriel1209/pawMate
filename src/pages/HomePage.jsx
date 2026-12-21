// src/pages/HomePage.jsx
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Sparkles,
    Clock,
    Refrigerator,
    HeartPulse,
    Lock,
    ChevronRight,
    BookOpen,
    CalendarCheck
} from 'lucide-react';

export default function HomePage({
    basket = [],
    isPro,
    petProfile
}) {
    const navigate = useNavigate();
    const [activeScene, setActiveScene] = useState(null);

    const safeBasket = Array.isArray(basket) ? basket : [];
    const safePet = petProfile || {
        name: 'Gabriel',
        species: 'cat',
        weight: 4.5,
        activityFactor: 1.2,
        autoPortion: true
    };

    const dailyKcal = Math.round(
        70 * Math.pow(Number(safePet.weight) || 4, 0.75) * (Number(safePet.activityFactor) || 1.2)
    );

    const handleSceneClick = (scene) => {
        if (scene === 'fridge' && !isPro) {
            navigate('/mypet');
            return;
        }
        setActiveScene((prev) => (prev === scene ? null : scene));
        navigate('/recipes');
    };

    return (
        <div className="p-4 space-y-5 pb-24">
            {/* 頂部狀態列 */}
            {isPro ? (
                <div className="bg-gradient-to-r from-amber-100 to-orange-100 border border-amber-300 p-3.5 rounded-2xl flex items-center justify-between shadow-xs">
                    <div className="flex items-center gap-2.5">
                        <span className="text-xl">{safePet.species === 'dog' ? '🐶' : '🐱'}</span>
                        <div>
                            <p className="text-xs font-bold text-amber-950">
                                {safePet.name} 的專屬共食模式
                            </p>
                            <p className="text-[11px] text-amber-800">
                                體重 {safePet.weight}kg ・ 每日建議 {dailyKcal} kcal
                            </p>
                        </div>
                    </div>
                    <button
                        type="button"
                        onClick={() => navigate('/mypet')}
                        className="text-[11px] bg-white/90 text-amber-900 px-2.5 py-1 rounded-lg font-bold shadow-xs cursor-pointer"
                    >
                        切換 / 調整
                    </button>
                </div>
            ) : (
                <button
                    type="button"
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

            {/* 情境快捷入口 */}
            <div className="space-y-2">
                <h2 className="text-xs font-bold text-gray-500 px-0.5">今天想怎麼煮？</h2>
                <div className="grid grid-cols-3 gap-2">
                    <button
                        type="button"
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
                        type="button"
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
                        type="button"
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
            <div className="bg-amber-50 border border-amber-200/80 rounded-2xl p-3.5 text-xs text-amber-950 leading-relaxed space-y-1.5">
                <p className="font-bold text-amber-900">💡 營養師「人寵共食」長期餵食提醒</p>
                <p className="text-gray-700">
                    1. 鮮食定位：人寵共食料理屬於「無添加營養補充粉」的天然鮮食。
                </p>
                <p className="text-gray-700">
                    2. 安全禁忌再確認：人類鍋後續調味時，絕對不可將含蔥花、蒜粉、洋蔥、醬油或高鹽分的湯汁混入毛孩碗中，建議使用不同顏色的湯匙進行分鍋，避免誤用。
                </p>
            </div>

            {/* 功能入口卡片 */}
            <div className="grid grid-cols-2 gap-3">
                <button
                    type="button"
                    onClick={() => navigate('/recipes')}
                    className="bg-white border border-amber-200/80 rounded-2xl p-4 text-left space-y-2 shadow-xs hover:border-amber-400 cursor-pointer"
                >
                    <BookOpen className="w-5 h-5 text-amber-700" />
                    <p className="text-sm font-bold text-gray-900">共食食譜</p>
                    <p className="text-[11px] text-gray-500">
                        {safeBasket.length > 0 ? `已選 ${safeBasket.length} 項食材可配對` : '瀏覽一鍋兩吃食譜'}
                    </p>
                </button>

                <button
                    type="button"
                    onClick={() => navigate('/planner')}
                    className="bg-white border border-amber-200/80 rounded-2xl p-4 text-left space-y-2 shadow-xs hover:border-amber-400 cursor-pointer"
                >
                    <CalendarCheck className="w-5 h-5 text-amber-700" />
                    <p className="text-sm font-bold text-gray-900">採買與排程</p>
                    <p className="text-[11px] text-gray-500">
                        {isPro ? '查看本週行事曆與清單' : 'PRO 專屬一週排程'}
                    </p>
                </button>
            </div>
        </div>
    );
}