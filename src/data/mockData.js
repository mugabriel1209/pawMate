// src/data/mockData.js

export const MOCK_INGREDIENTS = [
    {
        id: "1",
        name: "櫛瓜",
        category: "蔬菜類",
        dogSafe: "安全",
        catSafe: "安全",
        qi: "平性",
        flavor: "甘",
        gi: 15,
        giLevel: "低GI",
        features: "富含水分與膳食纖維，低熱量，對腸胃負擔小。",
        warnings: [],
        notice: "適合減肥中的毛孩，水煮或烘乾皆宜。",
        image: "https://images.unsplash.com/photo-1599818823056-3e7587825d19?w=300"
    },
    {
        id: "2",
        name: "秋刀魚",
        category: "魚類與海鮮",
        dogSafe: "適量",
        catSafe: "適量",
        qi: "平性",
        flavor: "鹹",
        gi: 0,
        giLevel: "低GI",
        features: "富含 Omega-3 脂肪酸，有益皮膚與心血管健康。",
        warnings: ["⚠️ 細小刺", "⚠️ 高脂"],
        notice: "必須完全去除細刺並煮熟，貓狗食用皆需控制份量。",
        image: "https://images.unsplash.com/photo-1534482421-64566f976cfa?w=300"
    },
    {
        id: "3",
        name: "雞胗",
        category: "肉類與海鮮",
        dogSafe: "安全",
        catSafe: "安全",
        qi: "平性",
        flavor: "甘",
        gi: 0,
        giLevel: "低GI",
        features: "高蛋白、低脂肪，富含鐵質與維生素 B 群。",
        warnings: [],
        notice: "質地較硬，建議切碎或煮軟後再餵食。",
        image: "https://images.unsplash.com/photo-1607623814075-e51df1bdc82f?w=300"
    },
    {
        id: "4",
        name: "枸杞",
        category: "中藥材類",
        dogSafe: "安全",
        catSafe: "適量",
        qi: "平性",
        flavor: "甘",
        gi: 25,
        giLevel: "低GI",
        features: "滋補肝腎，明目抗氧化。",
        warnings: [],
        notice: "用量不宜過多，每日幾顆即可。",
        image: "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=300"
    }
];

export const MOCK_RECIPES = [
    {
        id: "recipe-1",
        title: "鮮香秋刀魚櫛瓜溫沙拉（人寵共食款）",
        image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600",
        target: ["狗狗", "貓咪"],
        qi: "平性",
        flavor: "甘、鹹",
        constitution: ["平和體質", "氣虛體質"],
        baseNutrition: {
            calories: 220,
            protein: 18.5,
            fat: 12.0
        },
        ingredientsList: [
            { name: "秋刀魚", amount: "60g" },
            { name: "櫛瓜", amount: "40g" },
            { name: "雞胗", amount: "30g" },
            { name: "枸杞", amount: "3g" }
        ],
        videoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
        steps: [
            { step: 1, desc: "將秋刀魚徹底去鱗、去內臟並用清水洗淨，小心挑除所有細刺。" },
            { step: 2, desc: "櫛瓜切成容易入口的小圓片，雞胗切小碎丁。" },
            { step: 3, desc: "將所有食材放入蒸鍋中，大火蒸煮 12 分鐘至完全熟透。" }
        ],
        coDiningTip: "【分鍋時機】在步驟 3 蒸熟後，先盛出毛孩專屬的 1/2 份量（完全無油無鹽、放涼備用）。剩下的 1/2 份量留在鍋中，飼主可加入少許海鹽、黑胡椒與橄欖油拌勻，就是一盤香氣四溢的減醣溫沙拉！",
        safetyTip: "毛孩食用前務必確認魚刺已全數剔除，且所有食材皆須放涼至常溫再餵食，切勿添加任何辛香料。"
    }
];