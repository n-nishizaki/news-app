import { useEffect, useRef } from 'react';
import cytoscape from 'cytoscape';
import cola from 'cytoscape-cola';
import styles from './KnowledgeGraph.module.css';

cytoscape.use(cola);

const LEVEL_COLORS = {
  '既知': '#3b82f6',
  '隣接': '#f59e0b',
  '新規': '#ec4899',
};

export default function KnowledgeGraph({ data }) {
  const containerRef = useRef(null);
  const cyRef = useRef(null);

  useEffect(() => {
    if (!containerRef.current || !data) return;

    const elements = [];

    (data.nodes || []).forEach((node) => {
      elements.push({
        data: {
          id: node.id,
          label: node.id,
          level: node.level,
          color: LEVEL_COLORS[node.level] || '#6b7280',
        },
      });
    });

    (data.edges || []).forEach((edge, i) => {
      elements.push({
        data: {
          id: `e${i}`,
          source: edge.from,
          target: edge.to,
          label: edge.type,
        },
      });
    });

    if (cyRef.current) {
      cyRef.current.destroy();
    }

    const isDark =
      document.documentElement.getAttribute('data-theme') === 'dark';

    cyRef.current = cytoscape({
      container: containerRef.current,
      elements,
      style: [
        {
          selector: 'node',
          style: {
            label: 'data(label)',
            'background-color': 'data(color)',
            color: isDark ? '#e2e8f0' : '#1a1a2e',
            'font-size': '11px',
            'text-valign': 'bottom',
            'text-margin-y': 6,
            width: 28,
            height: 28,
            'border-width': 2,
            'border-color': isDark ? '#2d3748' : '#e2e4e9',
          },
        },
        {
          selector: 'edge',
          style: {
            label: 'data(label)',
            width: 1.5,
            'line-color': isDark ? '#4a5568' : '#cbd5e0',
            'target-arrow-color': isDark ? '#4a5568' : '#cbd5e0',
            'target-arrow-shape': 'triangle',
            'curve-style': 'bezier',
            'font-size': '9px',
            color: isDark ? '#718096' : '#8e8ea0',
            'text-rotation': 'autorotate',
            'text-margin-y': -8,
          },
        },
      ],
      layout: {
        name: 'cola',
        nodeSpacing: 40,
        edgeLength: 120,
        animate: true,
        randomize: false,
        maxSimulationTime: 2000,
      },
      userZoomingEnabled: true,
      userPanningEnabled: true,
    });

    return () => {
      if (cyRef.current) {
        cyRef.current.destroy();
        cyRef.current = null;
      }
    };
  }, [data]);

  if (!data || !data.nodes || data.nodes.length === 0) {
    return (
      <div className={styles.empty}>
        ナレッジグラフがまだ生成されていません。フィードを更新してください。
      </div>
    );
  }

  return (
    <div className={styles.wrapper}>
      <div className={styles.legend}>
        {Object.entries(LEVEL_COLORS).map(([label, color]) => (
          <span key={label} className={styles.legendItem}>
            <span
              className={styles.legendDot}
              style={{ background: color }}
            />
            {label}
          </span>
        ))}
      </div>
      <div ref={containerRef} className={styles.graph} />
    </div>
  );
}
