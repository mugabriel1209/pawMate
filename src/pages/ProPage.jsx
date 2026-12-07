// src/pages/ProPage.jsx
import React from 'react';
import { Sparkles, Award, ExternalLink, ClipboardCheck } from 'lucide-react';

export default function ProPage() {
    return (
        <div className="p-4 space-y-5 pb-16">
            {/* Pro 方案推廣卡片 */}
            <div className="bg-gradient-to-r from-amber-500 to-orange-500 text-white p-5 rounded-2xl shadow-md space-y-3">
                <div className="flex items-center gap-2">
                    <Sparkles className="w-6 h-6 text-yellow-200" />
                    <h2 className="font-bold text-lg">PawMate Pro 專業版模式</h2>
                </div>
                <p className="text-xs text-amber-100 leading-relaxed">
                    解鎖完整中醫九大體質對應、微量元素、維生素分析、胺基酸平衡與精準熱量計算，為您的毛孩打造專屬的日常食療方針。
                </p>
                <button className="bg-white text-amber-900 text-xs px-4 py-2 rounded-xl font-bold shadow cursor-pointer hover:bg-amber-50 transition-all">
                     ✨ Pro方案即將開放 ✨ {/* 立即升級 Pro 方案 ✨ */}
                </button>
            </div>

            {/* 外部毛孩體質測驗導流卡片 */}
            <div className="bg-amber-50 border border-amber-200 p-4 rounded-2xl shadow-sm space-y-3">
                <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-amber-900 flex items-center gap-1.5">
                        <ClipboardCheck className="w-4 h-4 text-amber-700" />
                        不知道毛孩是什麼體質嗎？
                    </h3>
                    <span className="text-[10px] bg-amber-200/70 text-amber-800 px-2 py-0.5 rounded-full font-medium">
                        線上檢測
                    </span>
                </div>

                <p className="text-xs text-gray-600 leading-relaxed">
                    透過專業的中獸醫體質評估問卷，快速了解毛孩目前的陰陽氣血狀態（如氣虛、陰虛、濕熱等），測完後再回來挑選最適合的共食食材！
                </p>

                <a
                    href="https://www.padore.pet/assessment-home"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full bg-amber-800 hover:bg-amber-900 text-white text-xs py-2.5 px-4 rounded-xl font-medium flex items-center justify-center gap-1.5 shadow-sm transition-all"
                >
                    <span>前往進行毛孩體質測驗</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                </a>
            </div>

            {/* 中醫九大體質科普說明 */}
            <div className="bg-white border border-gray-100 p-4 rounded-2xl shadow-sm space-y-3">
                <h3 className="text-sm font-bold text-gray-800 flex items-center gap-1.5">
                    <Award className="w-4 h-4 text-amber-700" />
                    中醫九大體質與食療指南
                </h3>
                <p className="text-xs text-gray-600 leading-relaxed">
                    中醫認為寵物與人一樣具備不同的體質屬性。透過精準的體質對應，您可以避免寒涼食物引發腸胃不適，或過度溫補造成上火，給予毛孩最溫和的日常養護。
                </p>
            </div>
        </div>
    );
}