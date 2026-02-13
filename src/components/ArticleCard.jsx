import { useState } from 'react';
import { NOVELTY_LABELS, FEEDBACK_OPTIONS } from '../utils/constants';
import styles from './ArticleCard.module.css';

export default function ArticleCard({ article, onFeedback }) {
  const [feedback, setFeedback] = useState(article.feedback || null);

  const noveltyStyle = NOVELTY_LABELS[article.novelty] || {};

  const handleFeedback = (value) => {
    const next = feedback === value ? null : value;
    setFeedback(next);
    onFeedback?.(article.id, next);
  };

  return (
    <div className={styles.card}>
      <div className={styles.badges}>
        <span
          className={styles.badge}
          style={{ background: noveltyStyle.bg, color: noveltyStyle.color }}
        >
          {article.novelty}
        </span>
        <span className={styles.badgeOutline}>{article.abstraction}</span>
        <span className={styles.badgeOutline}>{article.timeframe}</span>
      </div>
      <a
        href={article.url}
        target="_blank"
        rel="noopener noreferrer"
        className={styles.title}
      >
        {article.title}
      </a>
      <p className={styles.description}>{article.description}</p>
      <div className={styles.meta}>
        <span className={styles.source}>{article.source}</span>
        <span className={styles.date}>{article.publishedAt}</span>
      </div>
      <div className={styles.feedbackRow}>
        {FEEDBACK_OPTIONS.map((opt) => (
          <button
            key={opt.value}
            className={`${styles.feedbackBtn} ${
              feedback === opt.value ? styles.feedbackActive : ''
            }`}
            onClick={() => handleFeedback(opt.value)}
          >
            <span className={styles.feedbackIcon}>{opt.icon}</span>
            {opt.label}
          </button>
        ))}
      </div>
    </div>
  );
}
