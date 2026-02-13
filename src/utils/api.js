const API_BASE = '/api';

async function request(endpoint, options = {}) {
  const res = await fetch(`${API_BASE}${endpoint}`, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  });
  if (!res.ok) {
    const error = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(error.error || `API error: ${res.status}`);
  }
  return res.json();
}

export async function generateKnowledgeGraph(profile) {
  return request('/knowledge-graph', {
    method: 'POST',
    body: JSON.stringify(profile),
  });
}

export async function generateQueries(knowledgeGraph, previousQueries = []) {
  return request('/queries', {
    method: 'POST',
    body: JSON.stringify({ knowledgeGraph, previousQueries }),
  });
}

export async function fetchAndClassifyNews(queries, profile) {
  return request('/news', {
    method: 'POST',
    body: JSON.stringify({ queries, profile }),
  });
}

export async function refreshFeed(profile) {
  return request('/refresh', {
    method: 'POST',
    body: JSON.stringify(profile),
  });
}
