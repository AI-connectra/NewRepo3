import curriculumJson from '@/content/lab-curriculum.json';
import outline from '@/content/lab-outline.json';
import type { Guide } from '@/lib/guide';
import type { Practice } from '@/lib/practice';

export type OverviewId =
  | 'plan'
  | 'chapter-1'
  | 'chapter-2'
  | 'chapter-3'
  | 'chapter-4'
  | 'chapter-5'
  | 'chapter-6'
  | 'publication';

export type LabSelection =
  | { kind: 'overview'; id: OverviewId }
  | { kind: 'activity'; id: string };

export type OverviewReferenceRun = {
  sourceNote: string;
  headers: string[];
  rows: string[][];
  caption: string;
};

export type OverviewContent = {
  id: OverviewId;
  slug: string;
  groupKey: string;
  title: string;
  guidingQuestion: string;
  explanation: string;
  steps: string[];
  illustrativePassage: string;
  passageExplanation: string;
  expectedDeliverable: string;
  finalCheck: string;
  referenceRun: OverviewReferenceRun | null;
};

export type ActivityExtra = {
  title: string;
  content: string;
};

export type VivaItem = {
  number: number;
  question: string;
  answer: string;
};

export type ActivityContent = {
  id: string;
  slug: string;
  groupKey: string;
  concept: string;
  writingActivity: string;
  churnExercise: string;
  checkYourWork: string;
  extras: ActivityExtra[];
  vivaQuestions: VivaItem[] | null;
};

export type PlanTemplateRow = {
  key: string;
  label: string;
  placeholder: string;
};

type RawCurriculum = {
  version: number;
  overviewCount: number;
  activityCount: number;
  vivaCount: number;
  planTemplateRows: PlanTemplateRow[];
  finalSubmissionChecks: string[];
  overviews: OverviewContent[];
  activities: ActivityContent[];
};

const DATA = curriculumJson as RawCurriculum;

export const CURRICULUM_OVERVIEWS: OverviewContent[] = DATA.overviews;
export const CURRICULUM_ACTIVITIES: ActivityContent[] = DATA.activities;
export const PLAN_TEMPLATE_ROWS: PlanTemplateRow[] = DATA.planTemplateRows;
export const FINAL_SUBMISSION_CHECKS: string[] = DATA.finalSubmissionChecks;

export const OUTLINE_GROUPS = Object.entries(outline) as [string, string[]][];

const OVERVIEW_BY_ID = new Map<string, OverviewContent>(
  CURRICULUM_OVERVIEWS.map((o) => [o.id, o]),
);
const OVERVIEW_BY_GROUP = new Map<string, OverviewContent>(
  CURRICULUM_OVERVIEWS.map((o) => [o.groupKey, o]),
);
const ACTIVITY_BY_ID = new Map<string, ActivityContent>(
  CURRICULUM_ACTIVITIES.map((a) => [a.id, a]),
);
const SELECTION_BY_SLUG = new Map<string, LabSelection>();

for (const o of CURRICULUM_OVERVIEWS) {
  SELECTION_BY_SLUG.set(o.slug, { kind: 'overview', id: o.id });
}
for (const a of CURRICULUM_ACTIVITIES) {
  SELECTION_BY_SLUG.set(a.slug, { kind: 'activity', id: a.id });
}

export function getOverview(id: string): OverviewContent | undefined {
  return OVERVIEW_BY_ID.get(id);
}

export function getOverviewByGroup(groupKey: string): OverviewContent | undefined {
  return OVERVIEW_BY_GROUP.get(groupKey);
}

export function getActivity(id: string): ActivityContent | undefined {
  return ACTIVITY_BY_ID.get(id);
}

export function selectionToSlug(sel: LabSelection): string {
  if (sel.kind === 'overview') return OVERVIEW_BY_ID.get(sel.id)?.slug || sel.id;
  return ACTIVITY_BY_ID.get(sel.id)?.slug || sel.id;
}

export function slugToSelection(slug: string | null | undefined): LabSelection | null {
  if (!slug) return null;
  return SELECTION_BY_SLUG.get(slug.trim().toLowerCase()) || null;
}

export function selectionKey(sel: LabSelection): string {
  return `${sel.kind}:${sel.id}`;
}

export function isSameSelection(a: LabSelection, b: LabSelection): boolean {
  return a.kind === b.kind && a.id === b.id;
}

export const LINEAR_SEQUENCE: LabSelection[] = OUTLINE_GROUPS.flatMap(([groupKey, items]) => {
  const ov = OVERVIEW_BY_GROUP.get(groupKey);
  const head: LabSelection[] = ov ? [{ kind: 'overview', id: ov.id }] : [];
  const leaves: LabSelection[] = items.map((id) => ({ kind: 'activity', id }));
  return [...head, ...leaves];
});

export function getAdjacentSelections(sel: LabSelection): {
  prev: LabSelection | null;
  next: LabSelection | null;
} {
  const idx = LINEAR_SEQUENCE.findIndex((item) => isSameSelection(item, sel));
  if (idx === -1) return { prev: null, next: null };
  return {
    prev: idx > 0 ? LINEAR_SEQUENCE[idx - 1] : null,
    next: idx < LINEAR_SEQUENCE.length - 1 ? LINEAR_SEQUENCE[idx + 1] : null,
  };
}

export function getSelectionTitle(sel: LabSelection): string {
  if (sel.kind === 'overview') return OVERVIEW_BY_ID.get(sel.id)?.title || sel.id;
  return sel.id;
}

export function getGroupActivities(groupKey: string): string[] {
  return outline[groupKey as keyof typeof outline] || [];
}

const CLASSIFICATION_ONLY_IDS = new Set([
  '3.5.5 Class Distribution',
  '3.6.6 Class Imbalance Handling',
  '5.4.1 Accuracy',
  '5.4.2 Precision',
  '5.4.3 Recall',
  '5.4.4 F1-Score',
  '5.4.5 Confusion Matrix',
  '5.4.6 ROC Curve and AUC',
]);

export function isClassificationProject(guide?: Guide): boolean {
  if (!guide) return false;
  return (
    guide.method?.toLowerCase() === 'classification' ||
    guide.notebook?.id === 'classification'
  );
}

export function getMethodAdaptationNotice(
  activityId: string,
  guide?: Guide,
): string | null {
  if (!CLASSIFICATION_ONLY_IDS.has(activityId)) return null;
  if (isClassificationProject(guide)) return null;
  const family = guide?.notebook?.id || guide?.method || 'non-classification';
  const metricHint =
    family === 'regression' || family === 'forecasting'
      ? 'continuous error metrics (such as MAE, RMSE, residual plots, and domain equation residuals)'
      : family === 'control'
        ? 'control stability, tracking error, constraint violations, and runtime'
        : family === 'clustering'
          ? 'cluster cohesion/separation checks and stability across seeds'
          : family === 'ranking' || family === 'retrieval'
            ? 'ranking metrics (NDCG, Recall@k, MRR) with grouped query splits'
            : `task-appropriate evaluation metrics for ${family}`;
  return `This project uses a ${family} design rather than binary classification, so discrete confusion-matrix counts and ROC curves do not apply directly. Keep this activity key completed for submission consistency by documenting ${metricHint}, or note briefly why this classification metric is inapplicable here.`;
}

export function adaptOverviewExample(params: {
  overview: OverviewContent;
  isDemo: boolean;
  title: string;
  guide?: Guide;
  practice?: Practice;
}): {
  label: string;
  passage: string;
  explanation: string;
} {
  const { overview, isDemo, title, guide, practice } = params;
  if (isDemo) {
    return {
      label: 'Illustrative passage (synthetic churn demonstration)',
      passage: overview.illustrativePassage,
      explanation: overview.passageExplanation,
    };
  }
  const unit = practice?.group || 'independent evaluation unit';
  const baseline = guide?.baseline || 'domain baseline';
  const evalText = guide?.evaluation || 'prespecified held-out metrics';
  const valText = guide?.validation || `split by ${unit}`;

  const map: Record<OverviewId, { passage: string; explanation: string }> = {
    plan: {
      passage: `Study "${title}" compares ${baseline} against ${guide?.methodology || 'the candidate extension'} on ${practice ? `${practice.records} ${practice.kind || 'practice'} rows grouped by ${unit}` : 'documented study records'}. Primary evaluation focuses on ${evalText}.`,
      explanation:
        'The first sentence bounds the scope, data unit, and fair comparison. The second identifies how claims will be judged before running final tests.',
    },
    'chapter-1': {
      passage: `The central question for "${title}" asks: ${guide?.research_question || 'how the candidate method compares with a documented baseline under independent evaluation'}. Observed differences are bounded to the test regime.`,
      explanation:
        'The first sentence frames the measurable question using your project scope. The second prevents overclaiming beyond the studied evaluation unit.',
    },
    'chapter-2': {
      passage: `Prior work may use different ${unit} boundaries or preprocessing assumptions. This review therefore records the split unit, baseline, and limitation for every cited source.`,
      explanation:
        'The first sentence identifies a methodological risk across studies. The second converts that risk into an explicit comparison rule.',
    },
    'chapter-3': {
      passage: `Each ${unit} defines the boundary for ${valText}. Preprocessing parameters are fitted on the training partition only, before comparing ${baseline} and the extension.`,
      explanation:
        'The first sentence defines the independent unit and leakage prevention rule. The second establishes a fair baseline comparison protocol.',
    },
    'chapter-4': {
      passage: `[Fill-in example — replace with your own run]: Seed [42] fixed the ${valText} partition. Shape and index assertions confirmed zero overlap on ${unit} between development and test sets.`,
      explanation:
        'The first sentence records your exact reproducible setting. The second documents an executable verification check and its scope.',
    },
    'chapter-5': {
      passage: `[Fill-in example — replace with your own measured run]: On the held-out ${unit} split, [Baseline] achieved [metric = __] while [Extension] achieved [metric = __], with failure cases concentrated in [unseen regime].`,
      explanation:
        'The first sentence pairs measured results on identical held-out units against the baseline. Replace every bracketed placeholder strictly with numbers from your executed notebook.',
    },
    'chapter-6': {
      passage: `Evidence on "${title}" must reflect what actually ran across ${evalText}, acknowledging where ${baseline} matched or outperformed the extension and specifying a next independent test.`,
      explanation:
        'The first sentence ties conclusions directly to measured evidence and negative cases. The second proposes a concrete follow-up grounded in observed limits.',
    },
    publication: {
      passage: `Across the paper, six-slide deck, and viva notes for "${title}", keep the ${unit} count, evaluation metrics (${evalText}), and stated limits identical.`,
      explanation:
        'Consistency across written text, figures, and spoken defense ensures every claim traces cleanly back to saved outputs.',
    },
  };

  return {
    label: 'Project-adapted example guide (replace brackets with your own executed evidence)',
    ...map[overview.id],
  };
}

export function adaptActivityExample(params: {
  activity: ActivityContent;
  isDemo: boolean;
  title: string;
  guide?: Guide;
  practice?: Practice;
}): {
  label: string;
  example: string;
  sentenceBreakdown: string[];
} {
  const { activity, isDemo, title, guide, practice } = params;
  if (isDemo) {
    return {
      label: 'Churn demonstration example (public/churn-lab.ipynb)',
      example: activity.churnExercise,
      sentenceBreakdown: [
        'States a concrete decision or measurement drawn from the synthetic churn demonstration.',
        'Shows how the concept applies without extrapolating beyond the 250 held-out synthetic accounts.',
      ],
    };
  }

  const unit = practice?.group || 'evaluation unit';
  const inputs = practice?.inputs?.length ? practice.inputs.join(', ') : 'documented inputs';
  const output = practice?.output || 'target outcome';
  const baseline = guide?.baseline || 'baseline method';
  const method = guide?.method || 'applied AI';
  const isChapter5 = activity.id.startsWith('5.');
  const isChapter4 = activity.id.startsWith('4.');

  if (isChapter5) {
    return {
      label: 'Fill-in template (insert your own executed metrics — do not invent results)',
      example: `[Replace with your run for "${title}"]: On held-out ${unit}s (${practice?.records ?? '__'} rows), ${baseline} scored [${method} metric = __] vs. candidate extension [${method} metric = __]. Inspect worst errors on ${output} using ${inputs}.`,
      sentenceBreakdown: [
        `Sentence 1 reports your actual measured score on ${unit}s alongside the ${baseline} reference.`,
        `Sentence 2 anchors interpretation to specific input/output failure cases (${inputs} -> ${output}) rather than claiming universal superiority.`,
      ],
    };
  }

  if (isChapter4) {
    return {
      label: 'Project implementation example (verify against your notebook run)',
      example: `For "${title}", log your exact runtime, seed, and ${guide?.validation || `split by ${unit}`} before comparing ${baseline} against ${guide?.methodology || 'the extension'} predicting ${output} from ${inputs}.`,
      sentenceBreakdown: [
        `Sentence 1 ties the implementation step directly to your ${unit}-level validation boundary.`,
        'Sentence 2 reminds you to record observed software versions and checks after executing the notebook.',
      ],
    };
  }

  return {
    label: `Adapted example for ${title}`,
    example: `Connect "${activity.id}" to "${title}": specify how ${inputs} inform ${output} across independent ${unit}s, benchmarked fairly against ${baseline}.`,
    sentenceBreakdown: [
      `Sentence 1 grounds the section concept in your project's actual contract (${inputs} -> ${output}).`,
      `Sentence 2 keeps the comparison tied to ${baseline} and ${unit}-level independence.`,
    ],
  };
}

export function buildProjectVivaQuestions(params: {
  isDemo: boolean;
  title: string;
  guide?: Guide;
  practice?: Practice;
  churnViva: VivaItem[];
}): VivaItem[] {
  const { isDemo, title, guide, practice, churnViva } = params;
  if (isDemo) return churnViva;

  const unit = practice?.group || 'independent observation unit';
  const inputs = practice?.inputs?.join(', ') || 'input features';
  const output = practice?.output || 'target variable';
  const baseline = guide?.baseline || 'domain baseline';
  const methodology = guide?.methodology || 'candidate extension';
  const validation = guide?.validation || `group split by ${unit}`;

  return [
    {
      number: 1,
      question: `What exact prediction or estimation task does "${title}" solve?`,
      answer: `It estimates ${output} from ${inputs}. Ground your spoken answer in the exact units and scope recorded in your data dictionary.`,
    },
    {
      number: 2,
      question: `What represents one independent ${unit} in your evaluation?`,
      answer: `Each ${unit} defines the grouping boundary so related records never leak between training and final evaluation (${validation}).`,
    },
    {
      number: 3,
      question: `Why did you choose ${baseline} as your benchmark?`,
      answer: `A domain or statistical baseline shows what simple or standard behavior achieves before adding complexity from ${methodology}.`,
    },
    {
      number: 4,
      question: `How did you prevent data leakage during preprocessing and tuning?`,
      answer: `Fit scalers, encoders, and hyperparameter choices strictly inside the training partition without inspecting held-out ${unit}s.`,
    },
    {
      number: 5,
      question: `Where did ${methodology} outperform or fail compared with ${baseline}?`,
      answer: `Cite exact numbers from your executed notebook, including at least one regime or failure case where the baseline performed better or similarly.`,
    },
    {
      number: 6,
      question: `What ethics, data licensing, and generalization limits apply to this study?`,
      answer: guide?.ethics || 'Separate synthetic practice runs from empirical domain claims and state operating boundaries explicitly.',
    },
  ];
}
