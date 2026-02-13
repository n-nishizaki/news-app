export const DEFAULT_PROFILE = {
  currentState: '医療AI R&D、システム思考、組織設計',
  idealState: '核融合産業への転職、エネルギー×AI',
  explorationMode: 'gradual',
  excludeTopics: '一般ニュース、エンタメ、スポーツ',
  updateFrequency: 'weekly',
  explorationBalance: 'balanced',
};

export const EXPLORATION_MODES = [
  {
    value: 'gradual',
    label: '段階的拡張',
    description: '隣接領域から徐々に広げる（医療AI→製造業AI→エネルギー技術）',
  },
  {
    value: 'leap',
    label: '異分野跳躍',
    description: '異なる分野に大きくジャンプして意外な接点を発見',
  },
];

export const EXPLORATION_BALANCE = [
  { value: 'stable', label: '安定重視', description: '既知70% / 隣接20% / 新規10%' },
  { value: 'balanced', label: 'バランス', description: '既知30% / 隣接40% / 新規30%' },
  { value: 'exploratory', label: '探索重視', description: '既知20% / 隣接30% / 新規50%' },
];

export const UPDATE_FREQUENCIES = [
  { value: 'daily', label: '日次' },
  { value: 'weekly', label: '週次' },
  { value: 'manual', label: '手動' },
];

export const NOVELTY_LABELS = {
  '既知': { bg: 'var(--badge-known)', color: 'var(--badge-known-text)' },
  '隣接': { bg: 'var(--badge-adjacent)', color: 'var(--badge-adjacent-text)' },
  '新規': { bg: 'var(--badge-new)', color: 'var(--badge-new-text)' },
};

export const SECTION_CONFIG = [
  { key: 'gap', label: 'ギャップ領域', filter: (a) => a.relation === '理想に近づく' && a.novelty === '新規', ratio: '20%' },
  { key: 'adjacent', label: '隣接領域', filter: (a) => a.novelty === '隣接', ratio: '30%' },
  { key: 'deep', label: '深化情報', filter: (a) => a.novelty === '既知', ratio: '30%' },
  { key: 'serendipity', label: 'セレンディピティ', filter: (a) => a.novelty === '新規' && a.relation !== '理想に近づく', ratio: '20%' },
];

export const FEEDBACK_OPTIONS = [
  { value: 'useful', label: '役立った', icon: '✓' },
  { value: 'surprising', label: '意外', icon: '!' },
  { value: 'known', label: '既知', icon: '−' },
];

export const MAX_MANUAL_REFRESHES = 3;
