export async function onRequestPost(context) {
  const { request, env } = context;

  try {
    const profile = await request.json();
    const { currentState, idealState } = profile;

    if (!currentState || !idealState) {
      return Response.json(
        { error: 'Profile with currentState and idealState is required' },
        { status: 400 }
      );
    }

    // Step 1: Generate knowledge graph
    const graphResponse = await callInternalEndpoint(
      context,
      '/api/knowledge-graph',
      profile
    );
    if (!graphResponse.ok) {
      const err = await graphResponse.json();
      return Response.json(
        { error: `Knowledge graph generation failed: ${err.error}` },
        { status: 502 }
      );
    }
    const knowledgeGraph = await graphResponse.json();

    // Step 2: Generate queries
    let previousQueries = [];
    if (env.NEWS_KV) {
      const cached = await env.NEWS_KV.get('generated_queries');
      if (cached) {
        try {
          previousQueries = JSON.parse(cached);
        } catch {
          // ignore
        }
      }
    }

    const queriesResponse = await callInternalEndpoint(context, '/api/queries', {
      knowledgeGraph,
      previousQueries,
    });
    if (!queriesResponse.ok) {
      const err = await queriesResponse.json();
      return Response.json(
        { error: `Query generation failed: ${err.error}` },
        { status: 502 }
      );
    }
    const queries = await queriesResponse.json();

    // Step 3: Fetch and classify news
    const newsResponse = await callInternalEndpoint(context, '/api/news', {
      queries,
      profile,
    });
    if (!newsResponse.ok) {
      const err = await newsResponse.json();
      return Response.json(
        { error: `News fetch failed: ${err.error}` },
        { status: 502 }
      );
    }
    const newsData = await newsResponse.json();

    return Response.json({
      articles: newsData.articles || [],
      knowledgeGraph,
      queries,
    });
  } catch (err) {
    return Response.json({ error: err.message }, { status: 500 });
  }
}

async function callInternalEndpoint(context, path, body) {
  const url = new URL(path, context.request.url);
  const request = new Request(url.toString(), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  // Re-dispatch through the Pages Functions routing
  const handlerMap = {
    '/api/knowledge-graph': () =>
      import('./knowledge-graph.js').then((m) =>
        m.onRequestPost({ ...context, request })
      ),
    '/api/queries': () =>
      import('./queries.js').then((m) =>
        m.onRequestPost({ ...context, request })
      ),
    '/api/news': () =>
      import('./news.js').then((m) =>
        m.onRequestPost({ ...context, request })
      ),
  };

  const handler = handlerMap[path];
  if (!handler) {
    return Response.json({ error: `Unknown endpoint: ${path}` }, { status: 404 });
  }

  return handler();
}
