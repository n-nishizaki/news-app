import { useState } from 'react';
import { useStorage } from '../hooks/useStorage';
import {
  EXPLORATION_MODES,
  EXPLORATION_BALANCE,
  UPDATE_FREQUENCIES,
} from '../utils/constants';
import styles from './SettingsPage.module.css';

export default function SettingsPage() {
  const [profile, setProfile] = useStorage('user_profile', null);
  const [form, setForm] = useState({ ...profile });
  const [saved, setSaved] = useState(false);

  const update = (key, value) => {
    setForm((f) => ({ ...f, [key]: value }));
    setSaved(false);
  };

  const handleSave = () => {
    setProfile(form);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleReset = () => {
    localStorage.clear();
    window.location.href = '/setup';
  };

  return (
    <div className={styles.page}>
      <h1 className={styles.heading}>設定</h1>

      <div className={styles.card}>
        <h2 className={styles.cardTitle}>プロフィール</h2>

        <div className={styles.field}>
          <label className={styles.label}>現在地</label>
          <textarea
            className={styles.textarea}
            value={form.currentState}
            onChange={(e) => update('currentState', e.target.value)}
            rows={3}
          />
        </div>

        <div className={styles.field}>
          <label className={styles.label}>理想</label>
          <textarea
            className={styles.textarea}
            value={form.idealState}
            onChange={(e) => update('idealState', e.target.value)}
            rows={3}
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
          <label className={styles.label}>除外トピック</label>
          <textarea
            className={styles.textarea}
            value={form.excludeTopics}
            onChange={(e) => update('excludeTopics', e.target.value)}
            rows={2}
          />
        </div>
      </div>

      <div className={styles.card}>
        <h2 className={styles.cardTitle}>探索バランス</h2>
        <div className={styles.radioGroup}>
          {EXPLORATION_BALANCE.map((opt) => (
            <label key={opt.value} className={styles.radioLabel}>
              <input
                type="radio"
                name="explorationBalance"
                value={opt.value}
                checked={form.explorationBalance === opt.value}
                onChange={() => update('explorationBalance', opt.value)}
                className={styles.radio}
              />
              <div>
                <span className={styles.radioText}>{opt.label}</span>
                <span className={styles.radioDesc}>{opt.description}</span>
              </div>
            </label>
          ))}
        </div>
      </div>

      <div className={styles.card}>
        <h2 className={styles.cardTitle}>更新頻度</h2>
        <div className={styles.radioGroup}>
          {UPDATE_FREQUENCIES.map((opt) => (
            <label key={opt.value} className={styles.radioLabel}>
              <input
                type="radio"
                name="updateFrequency"
                value={opt.value}
                checked={form.updateFrequency === opt.value}
                onChange={() => update('updateFrequency', opt.value)}
                className={styles.radio}
              />
              <span className={styles.radioText}>{opt.label}</span>
            </label>
          ))}
        </div>
      </div>

      <div className={styles.actions}>
        <button className={styles.saveBtn} onClick={handleSave}>
          {saved ? '保存しました' : '設定を保存'}
        </button>
        <button className={styles.resetBtn} onClick={handleReset}>
          すべてリセット
        </button>
      </div>
    </div>
  );
}
