export async function onRequestPost(context) {
  const { request, env } = context;

  try {
    const profile = await request.json();
    const { currentState, idealState, explorationMode } = profile;

    if (!currentState || !idealState) {
      return Response.json(
        { error: 'currentState and idealState are required' },
        { status: 400 }
      );
    }

    const modeLabel =
      explorationMode === 'leap' ? '異分野跳躍' : '段階的拡張（隣接領域から徐々に拡張）';

    const prompt = `ユーザーの現在地: ${currentState}
ユーザーの理想: ${idealState}
探索方針: ${modeLabel}

上記から、現在地から理想に至るために必要な知識領域をグラフ構造(JSON)で出力してください。
各ノードには「id（領域名）」「level（既知/隣接/新規）」「abstraction（具体/抽象）」を含めてください。
エッジには「from」「to」「type（前提知識/応用/事例/隣接）」を含めてください。
ノード数は10〜15個、エッジ数は15〜25個程度にしてください。

出力はJSON形式のみで、説明文は不要です:
{
  "nodes": [{"id": "領域名", "level": "既知", "abstraction": "具体"}],
  "edges": [{"from": "領域名A", "to": "領域名B", "type": "隣接"}]
}`;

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

    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      return Response.json(
        { error: 'Failed to parse knowledge graph from Claude response' },
        { status: 500 }
      );
    }

    const graph = JSON.parse(jsonMatch[0]);

    if (env.NEWS_KV) {
      await env.NEWS_KV.put('knowledge_graph', JSON.stringify(graph), {
        expirationTtl: 60 * 60 * 24 * 7,
      });
    }

    return Response.json(graph);
  } catch (err) {
    return Response.json({ error: err.message }, { status: 500 });
  }
}
