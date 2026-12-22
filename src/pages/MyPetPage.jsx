// src/pages/MyPetPage.jsx
import React from 'react';
import {
    Sparkles,
    Lock,
    ExternalLink,
    ShieldAlert,
    PawPrint
} from 'lucide-react';

const WAITLIST_FORM_URL = 'https://forms.gle/Fiq5wfoaMC5UvJTg7';

const DEFAULT_PET_PROFILE = {
    name: 'Gabriel',
    species: 'cat',
    weight: 4.5,
    activityFactor: 1.2,
    allergies: '無',
    autoPortion: true
};

export default function MyPetPage({
    isPro = false,
    petProfile = DEFAULT_PET_PROFILE
}) {
    const safePet = { ...DEFAULT_PET_PROFILE, ...(petProfile || {}) };
    const dailyKcal = Math.round(
        70 * Math.pow(Number(safePet.weight) || 4.5, 0.75) * (Number(safePet.activityFactor) || 1.2)
    );

    const openWaitlistForm = () => {
        window.open(WAITLIST_FORM_URL, '_blank', 'noopener,noreferrer');
    };

    return (
        <div className="p-4 space-y-4 pb-24">
            {/* PRO 禮遇卡片：封鎖自助開啟，改連 Google 表單 */}
            <div className="bg-gradient-to-br from-amber-950 via-amber-900 to-amber-800 text-white rounded-2xl p-4 space-y-3 shadow-md">
                <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold flex items-center gap-1.5 text-amber-200">
                        <Sparkles className="w-4 h-4 text-amber-300" />
                        毛孩食伴 PRO 會員禮遇
                    </span>
                    <span className="text-[10px] bg-amber-400 text-amber-950 px-2.5 py-0.5 rounded-full font-extrabold">
                        先行版封鎖
                    </span>
                </div>

                <h2 className="text-sm font-bold leading-snug">
                    14 天免費解鎖毛孩專屬精算檔案 + 超市智慧採買清單
                </h2>

                <p className="text-[11px] text-amber-100/90 leading-relaxed">
                    先行版暂不開放前台自行切換 PRO；如需搶先體驗犬貓客製調整、體重份量精算與一週排程，請填寫表單登記。
                </p>

                <a
                    href={WAITLIST_FORM_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full bg-amber-400 hover:bg-amber-300 text-amber-950 text-xs py-2.5 px-4 rounded-xl font-extrabold flex items-center justify-center gap-1.5 transition-all shadow-xs"
                >
                    <span>搶先登記解鎖犬貓客製調整</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                </a>
            </div>

            {/* 毛孩專屬檔案卡（維持鎖定遮罩，點擊導向表單） */}
            <div className="bg-white border border-amber-200 rounded-2xl p-4 space-y-3 shadow-xs relative overflow-hidden">
                <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-amber-950 flex items-center gap-1.5">
                        <PawPrint className="w-4 h-4 text-amber-700" />
                        毛孩專屬檔案卡
                    </h3>
                    <span className="text-[10px] bg-amber-100 text-amber-900 px-2.5 py-0.5 rounded-full font-bold">
                        PRO 專屬
                    </span>
                </div>

                <div className="relative rounded-xl overflow-hidden">
                    <div className="grid grid-cols-2 gap-2.5 text-xs filter blur-[3px] select-none pointer-events-none opacity-75">
                        <div className="bg-[#FDFBF7] border border-amber-100 rounded-xl p-2.5">
                            <p className="text-[10px] text-gray-500">毛孩名字</p>
                            <p className="font-bold text-gray-900 mt-0.5">{safePet.name}</p>
                        </div>
                        <div className="bg-[#FDFBF7] border border-amber-100 rounded-xl p-2.5">
                            <p className="text-[10px] text-gray-500">物種</p>
                            <p className="font-bold text-gray-900 mt-0.5">
                                {safePet.species === 'dog' ? '🐶 狗狗' : '🐱 貓咪'}
                            </p>
                        </div>
                        <div className="bg-[#FDFBF7] border border-amber-100 rounded-xl p-2.5">
                            <p className="text-[10px] text-gray-500">目前體重 (kg)</p>
                            <p className="font-bold text-gray-900 mt-0.5">{safePet.weight} kg</p>
                        </div>
                        <div className="bg-[#FDFBF7] border border-amber-100 rounded-xl p-2.5">
                            <p className="text-[10px] text-gray-500">活動量係數</p>
                            <p className="font-bold text-gray-900 mt-0.5">一般成犬成貓 ({safePet.activityFactor})</p>
                        </div>
                        <div className="col-span-2 bg-amber-50/80 border border-amber-200/70 rounded-xl p-2.5 text-center">
                            <p className="text-xs font-bold text-amber-950">
                                每日建議攝取熱量：約 {dailyKcal} kcal / 天
                            </p>
                        </div>
                        <div className="col-span-2 bg-[#FDFBF7] border border-amber-100 rounded-xl p-2.5">
                            <p className="text-[10px] text-gray-500">過敏原與地雷（自動標記避開）</p>
                            <p className="font-bold text-gray-900 mt-0.5">{safePet.allergies || '無'}</p>
                        </div>
                    </div>

                    <div className="absolute inset-0 flex items-center justify-center bg-white/30 backdrop-blur-[1px]">
                        <button
                            type="button"
                            onClick={openWaitlistForm}
                            className="bg-amber-950 hover:bg-amber-900 text-white text-xs px-4 py-2.5 rounded-xl font-bold flex items-center gap-1.5 shadow-lg cursor-pointer"
                        >
                            <Lock className="w-3.5 h-3.5 text-amber-300" />
                            <span>填寫表單登記解鎖</span>
                        </button>
                    </div>
                </div>

                {isPro && (
                    <p className="text-[11px] text-amber-800 bg-amber-50 border border-amber-200/70 rounded-xl px-3 py-2">
                        目前為先行版鎖定模式，已停用前台自助開啟 PRO。
                    </p>
                )}
            </div>

            {/* 鮮食安全指南與免責聲明 */}
            <div className="bg-white border border-gray-100 rounded-2xl p-4 space-y-2 shadow-xs text-xs text-gray-700 leading-relaxed">
                <p className="font-bold text-amber-950 flex items-center gap-1.5">
                    <ShieldAlert className="w-4 h-4 text-amber-700" />
                    鮮食安全指南與免責聲明
                </p>
                <p>
                    本平台提供之食材安全資訊與共食食譜僅供日常膳食參考，不取代獸醫師診斷或專業醫療建議。毛孩若有慢性病、腎臟／泌尿道問題或食物過敏史，調整飲食前請先諮詢獸醫師。
                </p>
            </div>
        </div>
    );
}