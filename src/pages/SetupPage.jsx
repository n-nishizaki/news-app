import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStorage } from '../hooks/useStorage';
import { DEFAULT_PROFILE, EXPLORATION_MODES } from '../utils/constants';
import styles from './SetupPage.module.css';

export default function SetupPage() {
  const navigate = useNavigate();
  const [, setProfile] = useStorage('user_profile', null);
  const [form, setForm] = useState({ ...DEFAULT_PROFILE });

  const update = (key, value) => setForm((f) => ({ ...f, [key]: value }));

  const handleSave = () => {
    setProfile(form);
    navigate('/');
  };

  return (
    <div className={styles.page}>
      <div className={styles.container}>
        <div className={styles.header}>
          <h1 className={styles.title}>NewsGraph</h1>
          <p className={styles.subtitle}>
            あなたの目標に合わせた情報を届けるパーソナルニュースアプリ
          </p>
        </div>

        <div className={styles.form}>
          <div className={styles.field}>
            <label className={styles.label}>
              現在地
              <span className={styles.hint}>
                職種、スキル、関心領域を記述してください
              </span>
            </label>
            <textarea
              className={styles.textarea}
              value={form.currentState}
              onChange={(e) => update('currentState', e.target.value)}
              rows={3}
              placeholder="例: 医療AI R&D、システム思考、組織設計"
            />
          </div>

          <div className={styles.field}>
            <label className={styles.label}>
              理想
              <span className={styles.hint}>
                3年後/10年後の目標状態を記述してください
              </span>
            </label>
            <textarea
              className={styles.textarea}
              value={form.idealState}
              onChange={(e) => update('idealState', e.target.value)}
              rows={3}
              placeholder="例: 核融合産業への転職、エネルギー×AI"
            />
          </div>

          <div className={styles.field}>
            <label className={styles.label}>探索方針</label>
            <div className={styles.radioGroup}>
              {EXPLORATION_MODES.map((mode) => (
                <label key={mode.value} className={styles.radioLabel}>
                  <input
                    type="radio"
                    name="explorationMode"
                    value={mode.value}
                    checked={form.explorationMode === mode.value}
                    onChange={() => update('explorationMode', mode.value)}
                    className={styles.radio}
                  />
                  <div>
                    <span className={styles.radioText}>{mode.label}</span>
                    <span className={styles.radioDesc}>{mode.description}</span>
                  </div>
                </label>
              ))}
            </div>
          </div>

          <div className={styles.field}>
            <label className={styles.label}>
              除外トピック
              <span className={styles.hint}>避けたい領域をカンマ区切りで入力</span>
            </label>
            <textarea
              className={styles.textarea}
              value={form.excludeTopics}
              onChange={(e) => update('excludeTopics', e.target.value)}
              rows={2}
              placeholder="例: 一般ニュース、エンタメ、スポーツ"
            />
          </div>

          <button className={styles.saveBtn} onClick={handleSave}>
            はじめる
          </button>
        </div>
      </div>
    </div>
  );
}
