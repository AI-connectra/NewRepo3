'use client';
import scores from '@/content/churn-scores.json';
import { useState } from 'react';
export default function Threshold({ insert }: { insert: (s: string) => void }) {
  const [threshold, change] = useState(50);
  const counts = [0, 0, 0, 0];
  scores.forEach(
    ([actual, p]) => counts[actual * 2 + Number(p >= threshold / 100)]++,
  );
  const [tn, fp, fn, tp] = counts;
  const recall = ((100 * tp) / (tp + fn)).toFixed(1) + '%';
  const precision =
    tp + fp ? ((100 * tp) / (tp + fp)).toFixed(1) + '%' : 'undefined';
  return (
    <details>
      <summary>Live exercise · How many departures will you miss?</summary>
      <p>
        Use the reference logistic model’s 250 synthetic test scores. Lower the
        cutoff and watch how the number of false alarms changes. This
        recalculates decisions in your browser without retraining.
      </p>
      <label>
        Predict departure at {threshold}% or above
        <input
          style={{ width: '100%' }}
          type="range"
          min="0"
          max="100"
          value={threshold}
          onChange={(e) => change(Number(e.target.value))}
        />
      </label>
      <table>
        <thead>
          <tr>
            <th>Actual outcome</th>
            <th>Predicted stay</th>
            <th>Predicted leave</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <th>Stayed</th>
            <td>{tn}</td>
            <td>{fp} false alarms</td>
          </tr>
          <tr>
            <th>Left</th>
            <td>{fn} missed</td>
            <td>{tp}</td>
          </tr>
        </tbody>
      </table>
      <p aria-live="polite">
        Churn recall {recall} · Precision {precision}
      </p>
      <p>
        Use validation data to choose a cutoff in a real study. Exploring test
        scores is for learning only.
      </p>
      <button
        onClick={() =>
          insert(
            'Browser exercise on synthetic reference scores, logistic regression, cutoff ' +
              threshold +
              '%. Counts [TN, FP, FN, TP] = [' +
              counts.join(', ') +
              ']. Churn recall ' +
              recall +
              ', precision ' +
              precision +
              '. Exploratory only.',
          )
        }
      >
        Insert exercise observation
      </button>
    </details>
  );
}
