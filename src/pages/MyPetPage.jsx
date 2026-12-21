// src/pages/MyPetPage.jsx
import React from 'react';
import { Lock, Sparkles, ShieldAlert, CheckCircle2 } from 'lucide-react';

export default function MyPetPage({ isPro, setIsPro, petProfile, setPetProfile }) {
    const dailyKcal = Math.round(
        70 * Math.pow(Number(petProfile.weight) || 4, 0.75) * (petProfile.activityFactor || 1.2)
    );

    return (
        <div className="p-4 space-y-5 pb-20">
            {/* 1. 免費試用體驗卡（14 天免費解鎖毛孩檔案＋採買清單） */}
            <div className="bg-gradient-to-br from-amber-800 to-amber-950 text-white rounded-2xl p-4 space-y-3 shadow-md">
                <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-amber-200 flex items-center gap-1">
                        <Sparkles className="w-4 h-4 text-amber-300" />
                        毛孩食伴 PRO 會員禮遇
                    </span>
                    <span className="text-[10px] bg-amber-400 text-amber-950 px-2 py-0.5 rounded-full font-extrabold">
                        限時體驗
                    </span>
                </div>
                <h2 className="text-base font-bold leading-snug">
                    14 天免費解鎖毛孩專屬精算檔案 ＋ 超市智慧採買清單
                </h2>
                <button
                    onClick={() => setIsPro(!isPro)}
                    className={`w-full py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                        isPro
                            ? 'bg-emerald-500 text-white'
                            : 'bg-amber-300 hover:bg-amber-200 text-amber-950'
                    }`}
                >
                    {isPro ? (
                        <>
                            <CheckCircle2 className="w-4 h-4" /> 已開啟 14 天 PRO 體驗（點此切回免費版預覽）
                        </>
                    ) : (
                        '立即開啟 14 天免費試用'
                    )}
                </button>
            </div>

            {/* 2. 毛孩專屬檔案卡 [PRO 鎖定] */}
            <div className="bg-white border border-amber-200 rounded-2xl p-4 space-y-4 relative overflow-hidden shadow-xs">
                <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-gray-900">🐾 毛孩專屬檔案卡</h3>
                    <span className="text-[10px] bg-amber-100 text-amber-900 px-2 py-0.5 rounded-full font-bold">
                        {isPro ? '已解鎖' : 'PRO 專屬'}
                    </span>
                </div>

                <div className={`space-y-3 text-xs ${!isPro ? 'blur-[3px] pointer-events-none select-none' : ''}`}>
                    <div className="grid grid-cols-2 gap-2.5">
                        <div>
                            <label className="block text-gray-500 mb-1">毛孩名字</label>
                            <input
                                type="text"
                                value={petProfile.name}
                                onChange={(e) => setPetProfile({ ...petProfile, name: e.target.value })}
                                className="w-full border border-gray-200 rounded-xl px-3 py-2 font-bold"
                            />
                        </div>
                        <div>
                            <label className="block text-gray-500 mb-1">物種</label>
                            <select
                                value={petProfile.species}
                                onChange={(e) => setPetProfile({ ...petProfile, species: e.target.value })}
                                className="w-full border border-gray-200 rounded-xl px-3 py-2 font-bold bg-white"
                            >
                                <option value="cat">🐱 貓咪</option>
                                <option value="dog">🐶 狗狗</option>
                            </select>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2.5">
                        <div>
                            <label className="block text-gray-500 mb-1">目前體重 (kg)</label>
                            <input
                                type="number"
                                step="0.1"
                                value={petProfile.weight}
                                onChange={(e) => setPetProfile({ ...petProfile, weight: e.target.value })}
                                className="w-full border border-gray-200 rounded-xl px-3 py-2 font-bold"
                            />
                        </div>
                        <div>
                            <label className="block text-gray-500 mb-1">活動量狀態</label>
                            <select
                                value={petProfile.activityFactor}
                                onChange={(e) => setPetProfile({ ...petProfile, activityFactor: Number(e.target.value) })}
                                className="w-full border border-gray-200 rounded-xl px-3 py-2 font-bold bg-white"
                            >
                                <option value={1.0}>結紮 / 居家低活動 (1.0)</option>
                                <option value={1.2}>一般成犬成貓 (1.2)</option>
                                <option value={1.6}>高活動量 / 成長期 (1.6)</option>
                            </select>
                        </div>
                    </div>

                    <div className="bg-amber-50 border border-amber-200 p-3 rounded-xl flex items-center justify-between">
                        <span className="text-amber-900 font-medium">每日建議攝取熱量 (DER)：</span>
                        <span className="text-base font-extrabold text-amber-950">{dailyKcal} kcal / 天</span>
                    </div>

                    <div>
                        <label className="block text-gray-500 mb-1">過敏原黑名單（自動標記避開）</label>
                        <input
                            type="text"
                            placeholder="例如：牛肉、雞蛋、小麥"
                            value={petProfile.allergies}
                            onChange={(e) => setPetProfile({ ...petProfile, allergies: e.target.value })}
                            className="w-full border border-gray-200 rounded-xl px-3 py-2"
                        />
                    </div>

                    <label className="flex items-center justify-between pt-1 cursor-pointer">
                        <span className="font-bold text-gray-800">首頁食譜卡片開啟「一鍵克數精算」</span>
                        <input
                            type="checkbox"
                            checked={petProfile.autoPortion}
                            onChange={(e) => setPetProfile({ ...petProfile, autoPortion: e.target.checked })}
                            className="w-4 h-4 accent-amber-700"
                        />
                    </label>
                </div>

                {!isPro && (
                    <div className="absolute inset-0 top-10 flex items-center justify-center bg-white/40">
                        <button
                            onClick={() => setIsPro(true)}
                            className="bg-amber-900 text-white text-xs px-4 py-2 rounded-full font-bold shadow-md flex items-center gap-1.5 cursor-pointer"
                        >
                            <Lock className="w-3.5 h-3.5" /> 點擊解鎖毛孩精算檔案
                        </button>
                    </div>
                )}
            </div>

            {/* 3. 鮮食安全指南與免責聲明 */}
            <div className="bg-white border border-gray-200 rounded-2xl p-4 space-y-2 text-xs text-gray-600 leading-relaxed">
                <h3 className="font-bold text-gray-900 flex items-center gap-1.5 text-sm">
                    <ShieldAlert className="w-4 h-4 text-amber-600" />
                    鮮食安全指南與免責聲明
                </h3>
                <p>
                    1. <strong>營養均衡提醒：</strong>「人寵共食」料理定位為無添加綜合營養粉的天然鮮食，若作為毛孩 100% 長期主食，建議定期搭配寵物專用鈣質與微量元素補充品，或與主食罐、乾糧輪替。
                </p>
                <p>
                    2. <strong>絕對禁忌食材：</strong>分鍋烹調時，請務必在人類加入鹽、醬油、蔥、薑、蒜、洋蔥、韭菜、辣椒或高湯粉前，先盛出毛孩份量。
                </p>
                <p>
                    3. <strong>醫療免責聲明：</strong>本平台提供之熱量計算與食譜資訊僅供日常飲食參考，無法取代獸醫師診斷；若毛孩患有腎臟病、胰臟炎、心臟病或食物過敏，請先諮詢獸醫師。
                </p>
            </div>
        </div>
    );
}