export default async function handler(req, res) {
    // 從網址參數 ?endpoint= 取得真正的 Notion API 路徑
    const { endpoint } = req.query;
    if (!endpoint) {
        return res.status(400).json({ error: '缺少 endpoint 參數' });
    }

    const notionUrl = `https://api.notion.com${endpoint}`;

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
        res.status(500).json({ error: 'Notion 連線失敗', details: error.message });
    }
}