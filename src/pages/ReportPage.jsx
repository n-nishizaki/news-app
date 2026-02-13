import { useStorage } from '../hooks/useStorage';
import KnowledgeGraph from '../components/KnowledgeGraph';
import styles from './ReportPage.module.css';

export default function ReportPage() {
  const [knowledgeGraph] = useStorage('knowledge_graph', null);
  const [queries] = useStorage('generated_queries', []);
  const [feedback] = useStorage('article_feedback', {});

  const feedbackCounts = {};
  Object.values(feedback).forEach((v) => {
    feedbackCounts[v] = (feedbackCounts[v] || 0) + 1;
  });

  const recentQueries = queries.slice(0, 20);

  return (
    <div className={styles.page}>
      <h1 className={styles.heading}>探索軸レポート</h1>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>ナレッジグラフ</h2>
        <KnowledgeGraph data={knowledgeGraph} />
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>フィードバックサマリー</h2>
        <div className={styles.statsGrid}>
          <div className={styles.statCard}>
            <span className={styles.statValue}>{feedbackCounts.useful || 0}</span>
            <span className={styles.statLabel}>役立った</span>
          </div>
          <div className={styles.statCard}>
            <span className={styles.statValue}>{feedbackCounts.surprising || 0}</span>
            <span className={styles.statLabel}>意外</span>
          </div>
          <div className={styles.statCard}>
            <span className={styles.statValue}>{feedbackCounts.known || 0}</span>
            <span className={styles.statLabel}>既知</span>
          </div>
        </div>
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>
          生成されたクエリ一覧
          {recentQueries.length > 0 && (
            <span className={styles.count}>{recentQueries.length}件</span>
          )}
        </h2>
        {recentQueries.length === 0 ? (
          <p className={styles.empty}>
            クエリがまだ生成されていません。フィードを更新してください。
          </p>
        ) : (
          <div className={styles.queryList}>
            {recentQueries.map((q, i) => (
              <div key={i} className={styles.queryItem}>
                <span className={styles.queryType}>{q.type}</span>
                <span className={styles.queryText}>{q.query}</span>
                <span className={styles.queryIntent}>{q.intent}</span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
