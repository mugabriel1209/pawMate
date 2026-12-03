// api/notion/[...path].js
export default async function handler(req, res) {
    // 取得動態路徑陣列並組合成完整的 Notion API 路徑
    const { path } = req.query;
    const targetPath = Array.isArray(path) ? path.join('/') : path;
    const notionUrl = `https://api.notion.com/${targetPath}`;

    try {
        const response = await fetch(notionUrl, {
            method: req.method,
            headers: {
                'Authorization': req.headers['authorization'] || '',
                'Notion-Version': req.headers['notion-version'] || '2022-06-28',
                'Content-Type': 'application/json',
            },
            body: req.method !== 'GET' && req.method !== 'HEAD' ? JSON.stringify(req.body) : undefined,
        });

        const data = await response.json();
        res.status(response.status).json(data);
    } catch (error) {
        res.status(500).json({ error: '代理連線 Notion 失敗', details: error.message });
    }
}