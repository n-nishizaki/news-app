import styles from './FilterBar.module.css';

const NOVELTY_OPTIONS = ['すべて', '既知', '隣接', '新規'];
const ABSTRACTION_OPTIONS = ['すべて', '概要', '詳細', '実装'];
const TIMEFRAME_OPTIONS = ['すべて', 'トレンド', '事例', '予測'];

export default function FilterBar({ filters, onChange }) {
  const update = (key, value) => {
    onChange({ ...filters, [key]: value === 'すべて' ? null : value });
  };

  return (
    <div className={styles.bar}>
      <FilterGroup
        label="新規性"
        options={NOVELTY_OPTIONS}
        value={filters.novelty || 'すべて'}
        onChange={(v) => update('novelty', v)}
      />
      <FilterGroup
        label="抽象度"
        options={ABSTRACTION_OPTIONS}
        value={filters.abstraction || 'すべて'}
        onChange={(v) => update('abstraction', v)}
      />
      <FilterGroup
        label="時間軸"
        options={TIMEFRAME_OPTIONS}
        value={filters.timeframe || 'すべて'}
        onChange={(v) => update('timeframe', v)}
      />
    </div>
  );
}

function FilterGroup({ label, options, value, onChange }) {
  return (
    <div className={styles.group}>
      <span className={styles.label}>{label}</span>
      <div className={styles.chips}>
        {options.map((opt) => (
          <button
            key={opt}
            className={`${styles.chip} ${opt === value ? styles.chipActive : ''}`}
            onClick={() => onChange(opt)}
          >
            {opt}
          </button>
        ))}
      </div>
    </div>
  );
}
