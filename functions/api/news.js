export async function onRequestPost(context) {
  const { request, env } = context;

  try {
    const { queries, profile } = await request.json();

    if (!queries || !Array.isArray(queries) || queries.length === 0) {
      return Response.json(
        { error: 'queries array is required' },
        { status: 400 }
      );
    }

    // Fetch news for a subset of queries to stay within rate limits
    const selectedQueries = queries.slice(0, 10);
    const allArticles = [];

    for (const q of selectedQueries) {
      try {
        const newsArticles = await fetchNews(q.query, env.NEWS_API_KEY);
        for (const article of newsArticles) {
          allArticles.push({
            ...article,
            queryType: q.type,
            queryIntent: q.intent,
          });
        }
      } catch {
        // Skip failed queries
      }
    }

    // Deduplicate by title
    const seen = new Set();
    const unique = allArticles.filter((a) => {
      if (seen.has(a.title)) return false;
      seen.add(a.title);
      return true;
    });

    // Classify articles with Claude (batch)
    const classified = await classifyArticles(
      unique.slice(0, 30),
      profile,
      env.CLAUDE_API_KEY
    );

    if (env.NEWS_KV) {
      await env.NEWS_KV.put('cached_articles', JSON.stringify(classified), {
        expirationTtl: 60 * 60 * 24,
      });
    }

    return Response.json({ articles: classified });
  } catch (err) {
    return Response.json({ error: err.message }, { status: 500 });
  }
}

async function fetchNews(query, apiKey) {
  if (!apiKey) {
    return [];
  }

  const params = new URLSearchParams({
    q: query,
    language: 'ja',
    sortBy: 'publishedAt',
    pageSize: '5',
    apiKey,
  });

  const res = await fetch(
    `https://newsapi.org/v2/everything?${params.toString()}`
  );

  if (!res.ok) return [];

  const data = await res.json();
  return (data.articles || []).map((a) => ({
    title: a.title || '',
    description: a.description || '',
    url: a.url || '',
    source: a.source?.name || '',
    publishedAt: a.publishedAt?.slice(0, 10) || '',
    imageUrl: a.urlToImage || '',
  }));
}

async function classifyArticles(articles, profile, claudeApiKey) {
  if (!claudeApiKey || articles.length === 0) {
    // Return with default classification
    return articles.map((a, i) => ({
      id: `article-${Date.now()}-${i}`,
      ...a,
      novelty: '隣接',
      abstraction: '概要',
      timeframe: '事例',
      relation: 'スキル補完',
    }));
  }

  const articleList = articles
    .map(
      (a, i) =>
        `[${i}] タイトル: ${a.title}\n概要: ${a.description}`
    )
    .join('\n\n');

  const prompt = `以下の記事を分類してください。

ユーザーの現在地: ${profile.currentState}
ユーザーの理想: ${profile.idealState}

${articleList}

各記事について以下の軸で分類してください:
1. novelty (新規性): 既知/隣接/新規
2. abstraction (抽象度): 概要/詳細/実装
3. timeframe (時間軸): トレンド/事例/予測
4. relation (関連要素): 理想に近づく/スキル補完/その他

出力はJSON配列のみ（記事のインデックス順）:
[
  {"novelty": "隣接", "abstraction": "詳細", "timeframe": "事例", "relation": "スキル補完"}
]`;

  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': claudeApiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 2048,
        messages: [{ role: 'user', content: prompt }],
      }),
    });

    if (!response.ok) {
      throw new Error(`Claude API error: ${response.status}`);
    }

    const data = await response.json();
    const text = data.content?.[0]?.text || '';
    const jsonMatch = text.match(/\[[\s\S]*\]/);

    if (jsonMatch) {
      const classifications = JSON.parse(jsonMatch[0]);
      return articles.map((a, i) => ({
        id: `article-${Date.now()}-${i}`,
        ...a,
        novelty: classifications[i]?.novelty || '隣接',
        abstraction: classifications[i]?.abstraction || '概要',
        timeframe: classifications[i]?.timeframe || '事例',
        relation: classifications[i]?.relation || 'スキル補完',
      }));
    }
  } catch {
    // Fall through to default classification
  }

  return articles.map((a, i) => ({
    id: `article-${Date.now()}-${i}`,
    ...a,
    novelty: '隣接',
    abstraction: '概要',
    timeframe: '事例',
    relation: 'スキル補完',
  }));
}
