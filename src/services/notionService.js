// src/services/notionService.js

function getPropText(prop) {
  if (!prop) return '';
  switch (prop.type) {
    case 'title':
      return prop.title?.map(t => t.plain_text).join('') || '';
    case 'rich_text':
      return prop.rich_text?.map(t => t.plain_text).join('') || '';
    case 'select':
      return prop.select?.name || '';
    case 'multi_select':
      return prop.multi_select?.map(s => s.name).join('、') || '';
    case 'status':
      return prop.status?.name || '';
    case 'number':
      return prop.number !== null && prop.number !== undefined ? String(prop.number) : '';
    case 'checkbox':
      return prop.checkbox ? 'true' : 'false';
    case 'formula':
      if (prop.formula?.type === 'string') return prop.formula.string || '';
      if (prop.formula?.type === 'number' && prop.formula.number !== null) {
        return String(prop.formula.number);
      }
      return prop.formula?.string || (prop.formula?.number !== null ? String(prop.formula.number) : '');
    case 'rollup': {
      if (prop.rollup?.type === 'array' && Array.isArray(prop.rollup.array)) {
        return prop.rollup.array
          .map(item => getPropText(item))
          .filter(Boolean)
          .join('、');
      }
      if (prop.rollup?.type === 'number' && prop.rollup.number !== null) {
        return String(prop.rollup.number);
      }
      return '';
    }
    default:
      return '';
  }
}

// 取得 multi_select 陣列
function getMultiSelectArray(prop) {
  if (!prop || prop.type !== 'multi_select') return [];
  return prop.multi_select.map(s => s.name);
}

// 取得指定 checkbox 欄位布林值
function getCheckboxFlag(props, keys, exactNames, fallbackKeywords, defaultValue = true) {
  const matchedKey =
    keys.find(k => exactNames.includes(k)) ||
    keys.find(k => exactNames.some(n => k.toLowerCase() === n.toLowerCase())) ||
    keys.find(k => fallbackKeywords.some(kw => k.toLowerCase().includes(kw.toLowerCase())));

  if (!matchedKey) return defaultValue;
  const prop = props[matchedKey];
  if (prop?.type === 'checkbox') return Boolean(prop.checkbox);
  return defaultValue;
}

// 1. 抓取食材資料庫（先行版預設只顯示 Is_Beta_Open 已打勾）
export async function fetchNotionIngredients({ betaOnly = true } = {}) {
  const token = import.meta.env.VITE_NOTION_TOKEN;
  const databaseId = import.meta.env.VITE_NOTION_DATABASE_ID;

  if (!token || !databaseId) return null;

  try {
    const endpoint = `/v1/databases/${databaseId}/query`;
    const url = import.meta.env.PROD
      ? `/api/proxy?endpoint=${encodeURIComponent(endpoint)}`
      : `/notion-api${endpoint}`;

    const requestBody = betaOnly
      ? {
          filter: {
            property: 'Is_Beta_Open',
            checkbox: { equals: true }
          }
        }
      : {};

    let response = await fetch(url, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Notion-Version': '2022-06-28',
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(requestBody)
    });

    if (!response.ok && betaOnly && response.status === 400) {
      response = await fetch(url, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Notion-Version': '2022-06-28',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({})
      });
    }

    if (!response.ok) throw new Error(`Notion 食材 API 連線失敗: ${response.status}`);

    const data = await response.json();

    const mapped = data.results.map((page, index) => {
      const props = page.properties;
      const keys = Object.keys(props);
      const isBetaOpen = getCheckboxFlag(
        props,
        keys,
        ['Is_Beta_Open'],
        ['beta_open', 'is_beta'],
        true
      );

      const findVal = (keywords) => {
        const matchedKey = keys.find(k => keywords.some(kw => k.toLowerCase().includes(kw.toLowerCase())));
        return matchedKey ? getPropText(props[matchedKey]) : '';
      };

      const catKey =
        keys.find(k => k.trim() === '食材分類' || k.trim().toLowerCase() === 'category') ||
        keys.find(k => k.includes('食材分類'));
      const categoryName = catKey ? getPropText(props[catKey]) : '其他類';

      const funcKey = keys.find(
        k => k.includes('功能分類') || k.includes('功能') || k.includes('保健') || k.toLowerCase().includes('function')
      );
      const functionCategories =
        funcKey && props[funcKey]?.type === 'multi_select'
          ? props[funcKey].multi_select.map(s => s.name)
          : funcKey && getPropText(props[funcKey])
            ? [getPropText(props[funcKey])]
            : ['一般保養'];

      // 優先讀取 Notion「五性」欄位，相容舊欄位「四氣 / 性味 / 屬性」
      const natureKey =
        keys.find(k => k.trim() === '五性') ||
        keys.find(k => k.includes('五性')) ||
        keys.find(k => k.trim() === '四氣' || k.includes('四氣') || k.includes('性味') || k.includes('屬性'));
      const natureValue = natureKey ? getPropText(props[natureKey]) : '';

      const name = findVal(['食材名稱', '名稱', 'name']) || `未命名食材 ${index + 1}`;
      const englishName = findVal(['英文', 'english', 'eng']) || '';

      let imageUrl = 'https://images.unsplash.com/photo-1540420773420-3366772f4999?w=300';
      if (englishName) {
        const cleanEngName = englishName.trim().toLowerCase().replace(/\s+/g, '-');
        imageUrl = `/images/ingredients/${cleanEngName}.jpg`;
      }

      const giKey = keys.find(k => k.toLowerCase().includes('gi值') || k.toLowerCase() === 'gi');
      const glKey = keys.find(k => k.toLowerCase().includes('gl值') || k.toLowerCase() === 'gl');

      const rawGi = giKey ? getPropText(props[giKey]) : '';
      const rawGl = glKey ? getPropText(props[glKey]) : '';

      const giVal = rawGi !== '' ? rawGi : '0';
      const glVal = rawGl !== '' ? rawGl : '0';

      const giNum = parseFloat(giVal) || 0;
      const glNum = parseFloat(glVal) || 0;

      let giLevel = '🟢 低GI';
      if (giVal !== '' && !isNaN(giNum)) {
        if (giNum <= 55) giLevel = '🟢 低GI';
        else if (giNum <= 69) giLevel = '🟡 中GI';
        else giLevel = '🔴 高GI';
      }

      let glLevel = '🟢 低GL';
      if (glVal !== '' && !isNaN(glNum)) {
        if (glNum <= 10) glLevel = '🟢 低GL';
        else if (glNum <= 19) glLevel = '🟡 中GL';
        else glLevel = '🔴 高GL';
      }

      const warningKey = keys.find(
        k => k.includes('警') || k.includes('禁') || k.includes('風險') || k.toLowerCase().includes('warn')
      );
      let warnings = [];
      if (warningKey && props[warningKey]?.multi_select) {
        warnings = props[warningKey].multi_select.map(w => `⚠️ ${w.name}`);
      } else if (warningKey && getPropText(props[warningKey])) {
        warnings = [`⚠️ ${getPropText(props[warningKey])}`];
      }

      const finalNature = natureValue || '平性';

      return {
        id: page.id || String(index + 1),
        name,
        englishName,
        isBetaOpen,
        category: categoryName || '其他類',
        functionCategories: functionCategories.length > 0 ? functionCategories : ['一般保養'],
        functionCategory: functionCategories[0] || '一般保養',
        dogSafe: findVal(['適合狗狗', '狗狗', '狗', 'dog']) || '適量',
        catSafe: findVal(['適合貓咪', '貓咪', '貓', 'cat']) || '適量',
        nature: finalNature,
        qi: finalNature,
        flavor: findVal(['五味', '味道', 'flavor']) || '甘',
        gi: giVal,
        giLevel,
        gl: glVal,
        glLevel,
        features: findVal(['食材特色', '營養', '功效', '特色', '備註', '說明', 'feature']) || '尚未填寫食材特色說明。',
        warnings,
        notice: findVal(['注意事項', '營養師提醒', '提醒', '餵食方式', 'notice']) || '餵食前請確認無過敏反應，並依毛孩體型調整份量。',
        image: imageUrl
      };
    });

    return betaOnly ? mapped.filter(item => item.isBetaOpen) : mapped;
  } catch (error) {
    console.error('讀取 Notion 食材資料發生錯誤:', error);
    return null;
  }
}

// 2. 抓取共食食譜資料庫（支援 Is_Beta_Open 先行版、Is_Demo_Open PRO 版）
export async function fetchNotionRecipes({ isPro = false } = {}) {
  const token = import.meta.env.VITE_NOTION_TOKEN;
  const recipesDbId = import.meta.env.VITE_NOTION_RECIPES_DATABASE_ID;

  if (!token || !recipesDbId) return null;

  try {
    const endpoint = `/v1/databases/${recipesDbId}/query`;
    const url = import.meta.env.PROD
      ? `/api/proxy?endpoint=${encodeURIComponent(endpoint)}`
      : `/notion-api${endpoint}`;

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Notion-Version': '2022-06-28',
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({})
    });

    if (!response.ok) throw new Error(`Notion 食譜 API 連線失敗: ${response.status}`);

    const data = await response.json();

    const mapped = data.results.map((page, index) => {
      const props = page.properties;
      const keys = Object.keys(props);

      const isBetaOpen = getCheckboxFlag(
        props,
        keys,
        ['Is_Beta_Open'],
        ['beta_open', 'is_beta'],
        true
      );
      const isDemoOpen = getCheckboxFlag(
        props,
        keys,
        ['Is_Demo_Open'],
        ['demo_open', 'is_demo'],
        false
      );

      const findVal = (keywords) => {
        const matchedKey = keys.find(k => keywords.some(kw => k.toLowerCase().includes(kw.toLowerCase())));
        return matchedKey ? getPropText(props[matchedKey]) : '';
      };

      const title = findVal(['食譜名稱', '名稱', 'title', 'name']) || `未命名食譜 ${index + 1}`;
      const englishCode = findVal(['英文代號', '英文', 'english', 'code']) || '';

      let imageUrl = 'https://images.unsplash.com/photo-1545231095-3f2847990176?w=600';
      if (englishCode) {
        const cleanCode = englishCode.trim().toLowerCase().replace(/\s+/g, '-');
        imageUrl = `/images/recipes/${cleanCode}.jpg`;
      }

      const healthKey = keys.find(k => k.includes('健康訴求') || k.includes('訴求') || k.includes('功效'));
      const healthClaims = healthKey ? getMultiSelectArray(props[healthKey]) : [];

      const targetKey = keys.find(k => k.includes('適用對象') || k.includes('對象') || k.includes('target'));
      const target = targetKey ? getMultiSelectArray(props[targetKey]) : ['全齡毛孩'];

      const relationKey = keys.find(k => props[k]?.type === 'relation');
      const relatedIngredientIds = relationKey ? props[relationKey].relation.map(r => r.id) : [];

      const ingredientListKey =
        keys.find(k => k.trim() === '食材份量清單' || k.trim() === '食材分量清單') ||
        keys.find(k => k.includes('份量') || k.includes('分量') || k.includes('食材清單'));

      const ingredientsList = ingredientListKey
        ? getPropText(props[ingredientListKey])
        : (findVal(['食材份量清單', '食材分量清單', '份量', '分量', '食材']) || '');

      return {
        id: page.id || String(index + 1),
        title,
        englishCode,
        isBetaOpen,
        isDemoOpen,
        image: imageUrl,
        category: findVal(['食譜分類', '分類', 'category']) || '主食類',
        healthClaims,
        target,
        relatedIngredientIds,
        ingredientsList,
        coDiningTip: findVal(['分鍋', '小撇步', 'tip']) || '起鍋前先盛出無調味寵物份量，人類份量再依喜好調味。',
        steps: findVal(['烹調步驟', '步驟', 'step']) || '',
        dogSpecialNeeds: findVal(['狗狗特殊營養需求', '狗狗特殊', 'dogSpecial']) || '',
        catSpecialNeeds: findVal(['貓貓特殊營養需求', '貓貓特殊', 'catSpecial']) || ''
      };
    });

    return mapped.filter(recipe => (isPro ? (recipe.isBetaOpen || recipe.isDemoOpen) : recipe.isBetaOpen));
  } catch (error) {
    console.error('讀取 Notion 食譜資料發生錯誤:', error);
    return null;
  }
}

// 相容舊版 App.jsx 的具名匯出
export async function fetchIngredients(options) {
  const result = await fetchNotionIngredients(options);
  return Array.isArray(result) ? result : [];
}

export async function fetchRecipes(options) {
  const result = await fetchNotionRecipes(options);
  return Array.isArray(result) ? result : [];
}