import { useState, useEffect, useCallback } from 'react';
import { useStorage } from '../hooks/useStorage';
import { refreshFeed } from '../utils/api';
import { SECTION_CONFIG, MAX_MANUAL_REFRESHES } from '../utils/constants';
import ArticleCard from '../components/ArticleCard';
import FilterBar from '../components/FilterBar';
import LoadingSpinner from '../components/LoadingSpinner';
import styles from './FeedPage.module.css';

export default function FeedPage() {
  const [profile] = useStorage('user_profile', null);
  const [articles, setArticles] = useStorage('cached_articles', []);
  const [feedback, setFeedback] = useStorage('article_feedback', {});
  const [lastRefresh, setLastRefresh] = useStorage('last_refresh', null);
  const [refreshCount, setRefreshCount] = useStorage('daily_refresh_count', 0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState({
    novelty: null,
    abstraction: null,
    timeframe: null,
  });

  const today = new Date().toISOString().slice(0, 10);

  useEffect(() => {
    const lastDate = lastRefresh?.slice(0, 10);
    if (lastDate !== today) {
      setRefreshCount(0);
    }
  }, [today, lastRefresh, setRefreshCount]);

  const handleRefresh = useCallback(async () => {
    if (!profile) return;
    if (refreshCount >= MAX_MANUAL_REFRESHES) {
      setError(`本日の手動更新回数（${MAX_MANUAL_REFRESHES}回）に達しました`);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const result = await refreshFeed(profile);
      setArticles(result.articles || []);
      if (result.knowledgeGraph) {
        localStorage.setItem('knowledge_graph', JSON.stringify(result.knowledgeGraph));
      }
      if (result.queries) {
        localStorage.setItem('generated_queries', JSON.stringify(result.queries));
      }
      setLastRefresh(new Date().toISOString());
      setRefreshCount((c) => c + 1);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [profile, refreshCount, setArticles, setLastRefresh, setRefreshCount]);

  const handleFeedback = (articleId, value) => {
    setFeedback((prev) => {
      const next = { ...prev };
      if (value === null) {
        delete next[articleId];
      } else {
        next[articleId] = value;
      }
      return next;
    });
  };

  const enrichedArticles = articles.map((a) => ({
    ...a,
    feedback: feedback[a.id] || null,
  }));

  const filtered = enrichedArticles.filter((a) => {
    if (filters.novelty && a.novelty !== filters.novelty) return false;
    if (filters.abstraction && a.abstraction !== filters.abstraction)
      return false;
    if (filters.timeframe && a.timeframe !== filters.timeframe) return false;
    return true;
  });

  const hasActiveFilters = Object.values(filters).some(Boolean);

  const getSectionArticles = (section) =>
    filtered.filter(section.filter);

  return (
    <div className={styles.page}>
      <div className={styles.topBar}>
        <div>
          <h1 className={styles.heading}>フィード</h1>
          {lastRefresh && (
            <p className={styles.lastUpdate}>
              最終更新: {new Date(lastRefresh).toLocaleString('ja-JP')}
            </p>
          )}
        </div>
        <button
          className={styles.refreshBtn}
          onClick={handleRefresh}
          disabled={loading || refreshCount >= MAX_MANUAL_REFRESHES}
        >
          {loading ? '更新中...' : `更新 (${refreshCount}/${MAX_MANUAL_REFRESHES})`}
        </button>
      </div>

      {error && <div className={styles.error}>{error}</div>}

      {loading && <LoadingSpinner message="ニュースを取得・分類中..." />}

      {!loading && articles.length === 0 && (
        <div className={styles.empty}>
          <p>まだニュース記事がありません。</p>
          <p>「更新」ボタンを押してフィードを生成してください。</p>
        </div>
      )}

      {!loading && articles.length > 0 && (
        <>
          <FilterBar filters={filters} onChange={setFilters} />

          {hasActiveFilters ? (
            <div className={styles.section}>
              <h2 className={styles.sectionTitle}>
                フィルタ結果（{filtered.length}件）
              </h2>
              <div className={styles.grid}>
                {filtered.map((a) => (
                  <ArticleCard
                    key={a.id}
                    article={a}
                    onFeedback={handleFeedback}
                  />
                ))}
              </div>
              {filtered.length === 0 && (
                <p className={styles.emptySection}>
                  条件に一致する記事がありません
                </p>
              )}
            </div>
          ) : (
            SECTION_CONFIG.map((section) => {
              const sectionArticles = getSectionArticles(section);
              if (sectionArticles.length === 0) return null;
              return (
                <div key={section.key} className={styles.section}>
                  <h2 className={styles.sectionTitle}>
                    {section.label}
                    <span className={styles.sectionRatio}>{section.ratio}</span>
                  </h2>
                  <div className={styles.grid}>
                    {sectionArticles.map((a) => (
                      <ArticleCard
                        key={a.id}
                        article={a}
                        onFeedback={handleFeedback}
                      />
                    ))}
                  </div>
                </div>
              );
            })
          )}

          {/* Show uncategorized articles */}
          {!hasActiveFilters && (() => {
            const categorized = new Set();
            SECTION_CONFIG.forEach((section) => {
              filtered.filter(section.filter).forEach((a) => categorized.add(a.id));
            });
            const uncategorized = filtered.filter((a) => !categorized.has(a.id));
            if (uncategorized.length === 0) return null;
            return (
              <div className={styles.section}>
                <h2 className={styles.sectionTitle}>その他</h2>
                <div className={styles.grid}>
                  {uncategorized.map((a) => (
                    <ArticleCard
                      key={a.id}
                      article={a}
                      onFeedback={handleFeedback}
                    />
                  ))}
                </div>
              </div>
            );
          })()}
        </>
      )}
    </div>
  );
}
