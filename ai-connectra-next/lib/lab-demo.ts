import type { Project } from './catalog';
export const demo: Project = {
  id: 'churn-lab',
  discipline: 'business',
  position: 0,
  data: {
    title:
      'Comparative Analysis of Machine Learning Algorithms for Customer Churn Prediction',
    difficulty: 'Intermediate',
    duration: '6–8 hours',
    summary:
      'Compare four classifiers on the same 250 held-out fictional customers. Investigate why the highest accuracy may hide missed departures.',
    problem:
      'Can prior account age, contacts and monthly fee help predict next-month churn? Compare macro F1 and error counts against majority and logistic baselines.',
    practice: {
      records: 1000,
      inputs: ['months', 'contacts', 'fee'],
      output: 'churn (0 retained, 1 left)',
      group: 'customer',
      format: 'generated in Python',
      license: 'CC0 1.0',
      scope: 'Synthetic demonstration only. No real-world inference.',
      activity: 'Repeat the fixed split and explain false negatives.',
    },
    guide: {
      readiness: 'Practice',
      method: 'classification',
      dataset_status: 'Synthetic',
      hardware: 'CPU',
      background: 'Retention analytics',
      research_question:
        'How do fixed classifiers differ in macro F1 and churn recall on the same synthetic test set?',
      learning_objectives: ['Measure ranking and classification errors'],
      prerequisites: 'Python basics',
      dataset: 'Synthetic accounts',
      source: { name: 'Embedded generator', notes: 'Seed 42' },
      baseline: 'Majority check and logistic regression',
      methodology:
        'Decision tree, random forest and support vector machine, with the same repeated-contact feature.',
      workflow: ['Generate', 'Split', 'Transform', 'Fit', 'Evaluate'],
      implementation: [],
      evaluation:
        'Macro F1, churn precision and recall, accuracy, confusion matrix and ROC AUC',
      validation: 'Stratified 75/25 holdout, seed 42. No tuning on test data.',
      deliverables: ['Notebook', 'Error analysis'],
      extensions: [],
      ethics: 'Do not infer why real customers leave.',
      references: [
        {
          label: 'Pedregosa et al., Scikit-learn: Machine Learning in Python',
          url: 'https://jmlr.org/papers/v12/pedregosa11a.html',
        },
      ],
      rubric: [
        { criterion: 'Design', points: 30 },
        { criterion: 'Reproduction', points: 30 },
        { criterion: 'Interpretation', points: 40 },
      ],
      notebook: { id: 'classification', label: 'Churn lab' },
      code_status: 'Executed on synthetic data',
    },
  },
};
