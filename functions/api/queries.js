export async function onRequestPost(context) {
  const { request, env } = context;

  try {
    const { knowledgeGraph, previousQueries = [] } = await request.json();

    if (!knowledgeGraph || !knowledgeGraph.nodes) {
      return Response.json(
        { error: 'knowledgeGraph is required' },
        { status: 400 }
      );
    }

    const prevQueryStr =
      previousQueries.length > 0
        ? previousQueries.map((q) => q.query).join(', ')
        : 'なし';

    const prompt = `ナレッジグラフ: ${JSON.stringify(knowledgeGraph)}
前回のクエリ: ${prevQueryStr}

上記から、今週実行すべき検索クエリを20個生成してください。
配分は以下の通り:
- 既知領域の深化 (6個, 30%)
- 隣接領域の探索 (8個, 40%)
- ブリッジ領域 (4個, 20%)
- セレンディピティ (2個, 10%)

各クエリには「type（既知/隣接/新規）」「query（検索キーワード）」「intent（検索意図）」を含めてください。
前回と重複しないようにしてください。

出力はJSON配列のみで、説明文は不要です:
[
  {"type": "隣接", "query": "製造業 AI PMO 事例", "intent": "組織設計の応用事例"}
]`;

    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': env.CLAUDE_API_KEY,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 2048,
        messages: [{ role: 'user', content: prompt }],
      }),
    });

    if (!response.ok) {
      const err = await response.text();
      return Response.json(
        { error: `Claude API error: ${response.status}`, details: err },
        { status: 502 }
      );
    }

    const data = await response.json();
    const text = data.content?.[0]?.text || '';

    const jsonMatch = text.match(/\[[\s\S]*\]/);
    if (!jsonMatch) {
      return Response.json(
        { error: 'Failed to parse queries from Claude response' },
        { status: 500 }
      );
    }

    const queries = JSON.parse(jsonMatch[0]);

    if (env.NEWS_KV) {
      await env.NEWS_KV.put('generated_queries', JSON.stringify(queries), {
        expirationTtl: 60 * 60 * 24 * 7,
      });
    }

    return Response.json(queries);
  } catch (err) {
    return Response.json({ error: err.message }, { status: 500 });
  }
}
