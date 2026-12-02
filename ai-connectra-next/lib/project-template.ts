import type { ProjectData } from '@/lib/catalog';
import type { Guide } from '@/lib/guide';
import type { Practice } from '@/lib/practice';

export type PathwayId = 'learn' | 'build' | 'research';

export type PathwaySpec = {
  id: PathwayId;
  badge: string;
  title: string;
  audience: string;
  workload: string;
  summary: string;
  objectives: string[];
  activities: string[];
  outputs: string[];
  deliverables: string[];
  rubric: { criterion: string; points: number; indicator: string }[];
};

export type ResourceCategory = {
  category: string;
  items: { title: string; detail: string; href?: string; status?: string }[];
};

export type MethodologyStage = {
  step: number;
  title: string;
  beginner: string;
  advanced: string;
};

export type HybridProjectModel = {
  pathways: Record<PathwayId, PathwaySpec>;
  resources: ResourceCategory[];
  methodologyStages: MethodologyStage[];
  faqs: { q: string; a: string }[];
  troubleshooting: { issue: string; fix: string }[];
};

/**
 * Builds a reusable, data-driven hybrid academic model (Learn / Build / Research)
 * from any AI Connectra project record without fabricating datasets, metrics, or citations.
 */
export function buildHybridProjectModel(params: {
  id: string;
  disciplineName: string;
  data: ProjectData;
  guide?: Guide;
  practice?: Practice;
}): HybridProjectModel {
  const { id, disciplineName, data, guide, practice } = params;
  const title = data.title;
  const duration = data.duration || '10–12 weeks';
  const method = guide?.method || 'Applied AI';
  const baseline = guide?.baseline || 'Domain and statistical baseline';
  const extension = guide?.methodology || String(data.ai_technique || 'Candidate AI extension');
  const unit = practice?.group || 'independent evaluation unit';
  const inputsText = practice?.inputs?.length
    ? practice.inputs.join(', ')
    : 'documented input features';
  const outputText = practice?.output || 'target variable';

  const pathways: Record<PathwayId, PathwaySpec> = {
    learn: {
      id: 'learn',
      badge: 'PATHWAY A · LEARN',
      title: 'Foundations & Guided Concepts',
      audience: 'Beginners building core domain, math, and ML intuition',
      workload: '3–5 hrs/week · Guided pace',
      summary: `Master the foundational ${disciplineName.toLowerCase()} concepts, prerequisites, and baseline workflow behind "${title}" before attempting advanced extensions.`,
      objectives: [
        `Understand the domain principles and ${method.toLowerCase()} framing for ${title}.`,
        `Learn how ${inputsText} relate to ${outputText} and why ${unit} defines the split boundary.`,
        'Complete the starter notebook and interpret baseline error metrics.',
      ],
      activities: [
        `Review prerequisites: ${guide?.prerequisites || String(data.prerequisites || 'Python notebooks and core domain foundations')}.`,
        'Run the supplied practice notebook and inspect the starter CSV schema.',
        'Complete guided Academy modules covering data preparation and baseline evaluation.',
      ],
      outputs: [
        'Annotated starter notebook with Markdown concept notes',
        'Data dictionary explaining inputs, units, and target encoding',
        'Short written reflection on baseline behavior and limitations',
      ],
      deliverables: [
        'Annotated starter practice notebook (.ipynb)',
        'Data dictionary & unit-encoding summary',
        'Baseline comparison plot (training-mean vs. Ridge/baseline)',
        'Short concept explanation (1–2 pages)',
      ],
      rubric: [
        {
          criterion: `Explain the domain problem and why ${unit} prevents data leakage.`,
          points: 25,
          indicator: 'Clear conceptual explanation with correct unit definition.',
        },
        {
          criterion: `Document inputs (${inputsText}) and target (${outputText}) with units.`,
          points: 25,
          indicator: 'Complete data dictionary separating practice data from study data.',
        },
        {
          criterion: 'Execute the starter notebook cleanly and reproduce baseline outputs.',
          points: 30,
          indicator: 'Reproducible run with no hidden state or leakage.',
        },
        {
          criterion: 'Summarize one baseline limitation and one next learning step.',
          points: 20,
          indicator: 'Accurate reflection grounded in observed outputs.',
        },
      ],
    },
    build: {
      id: 'build',
      badge: 'PATHWAY B · BUILD',
      title: 'Implementation & Model Comparison',
      audience: 'Students implementing end-to-end pipelines, baselines, and extensions',
      workload: `6–8 hrs/week · ${duration}`,
      summary: `Prepare the environment, implement ${baseline}, build the candidate extension (${extension}), and compare them fairly on held-out ${unit} splits.`,
      objectives: guide?.learning_objectives?.length
        ? guide.learning_objectives
        : [
            `Define inputs (${inputsText}) and target (${outputText}) for ${title}.`,
            `Implement ${baseline} with reproducible preprocessing.`,
            `Build and compare ${extension} on held-out ${unit} splits.`,
          ],
      activities: [
        'Set up Python environment and verify local CSV import contract.',
        `Implement ${baseline} and log held-out validation metrics.`,
        `Implement ${extension} and compare accuracy, residuals, and runtime.`,
      ],
      outputs: [
        'Reproducible baseline and extension source code / notebooks',
        'Versioned split manifest and preprocessing pipeline',
        'Side-by-side comparison plots and error analysis',
      ],
      deliverables: guide?.deliverables?.length
        ? guide.deliverables
        : [
            'Simulation / starter notebook and clean source code',
            'Versioned data dictionary and split manifest',
            'Model comparison plots and runtime table',
            'Technical explanation of assumptions and observed failures',
          ],
      rubric: guide?.rubric?.length
        ? guide.rubric.map((r) => ({
            criterion: r.criterion,
            points: r.points,
            indicator: 'Verified via reproducible code, split manifest, and error analysis.',
          }))
        : [
            {
              criterion: `Define ${unit} and justify target measurement.`,
              points: 20,
              indicator: 'Explicit split manifest.',
            },
            {
              criterion: 'Implement reproducible baseline and preprocessing.',
              points: 30,
              indicator: 'Preprocessing fit on training split only.',
            },
            {
              criterion: 'Implement candidate extension and compare on held-out data.',
              points: 30,
              indicator: 'Fair comparison on identical evaluation units.',
            },
            {
              criterion: 'Document failure cases and hardware/runtime limits.',
              points: 20,
              indicator: 'Honest error analysis including regressions.',
            },
          ],
    },
    research: {
      id: 'research',
      badge: 'PATHWAY C · RESEARCH',
      title: 'Hypothesis, Unseen Regimes & Reporting',
      audience: 'Postgraduate and research-oriented learners producing rigorous studies',
      workload: `10–12 hrs/week · ${duration}`,
      summary: `Formulate a falsifiable hypothesis, design an independent-unit evaluation protocol, test generalization under unfamiliar conditions, and produce a research report.`,
      objectives: [
        'Synthesize literature and identify scope limits of existing baselines.',
        `Design an independent-unit (${unit}) experiment testing unseen operating regimes.`,
        'Quantify uncertainty across seeds/splits and analyze failure modes and ethics.',
      ],
      activities: [
        'Review primary sources and document licensing, provenance, and exclusions.',
        'Pre-specify evaluation metrics, physical/domain consistency checks, and seeds.',
        'Test generalization under unfamiliar regimes and draft an IMRaD research report.',
      ],
      outputs: [
        'Pre-specified one-page experimental protocol',
        'Held-out generalization & uncertainty analysis across seeds/regimes',
        'Research report and presentation slides with ethics & limitations',
      ],
      deliverables: [
        'Pre-specified experimental protocol & literature synthesis',
        'Data-generation / acquisition scripts with provenance manifest',
        'Reproducible baseline + extension evaluation suite',
        'Multi-regime generalization plots & failure-mode analysis',
        'Final research report (IMRaD) and presentation slides',
      ],
      rubric: [
        {
          criterion: 'Literature synthesis, research gap, and falsifiable hypothesis.',
          points: 20,
          indicator: 'Explicitly separates starter scope from full study claims.',
        },
        {
          criterion: `Experimental protocol with strict ${unit} isolation and provenance.`,
          points: 20,
          indicator: 'Zero leakage; documented exclusions and data rights.',
        },
        {
          criterion: 'Fair baseline vs. extension comparison and physical/domain consistency.',
          points: 25,
          indicator: 'Identical splits, tuned baselines, and uncertainty quantification.',
        },
        {
          criterion: 'Generalization testing on unfamiliar / out-of-distribution regimes.',
          points: 20,
          indicator: 'Reports both improvements and cases where the baseline wins.',
        },
        {
          criterion: 'Critical limitations, ethics review, and reproducible report/slides.',
          points: 15,
          indicator: 'Transparent boundaries on real-world deployment.',
        },
      ],
    },
  };

  const paperItems = (guide?.references || []).map((r) => ({
    title: r.label,
    detail: 'Verified reference cited in project guide.',
    href: r.url,
  }));

  const resources: ResourceCategory[] = [
    {
      category: 'Research Papers & Primary References',
      items: paperItems.length
        ? paperItems
        : [
            {
              title: 'Primary literature review',
              detail: 'Requires verification with your supervisor or domain bibliography.',
              status: 'Requires verification',
            },
          ],
    },
    {
      category: 'Textbooks & Theoretical Materials',
      items: [
        {
          title: 'Domain & Mathematical Foundations',
          detail: guide?.background || 'Connect domain equations and assumptions to the target.',
        },
        {
          title: 'AI Connectra Academy Pathway',
          detail: 'Open six-stage curriculum covering Python, math, ML, and deep learning.',
          href: '/academy',
        },
      ],
    },
    {
      category: 'Python Tutorials & Starter Notebooks',
      items: [
        {
          title: `${id.toUpperCase()} Practice Starter Notebook (.ipynb)`,
          detail: guide?.notebook?.label || 'Offline starter notebook with CSV import contract.',
          href: `/projects/${encodeURIComponent(id)}/notebook`,
        },
        {
          title: 'Foundational Method Notebooks',
          detail: '13 method demonstrations and templates in the Resource Library.',
          href: '/resources#notebooks',
        },
      ],
    },
    {
      category: 'Simulation & Technical Tools',
      items: (data.tech_stack || ['Python', 'NumPy', 'Scikit-learn']).map((t) => ({
        title: String(t),
        detail: String(data.hardware_target || 'Recommended for local notebook execution.'),
      })),
    },
    {
      category: 'Datasets & Source Documentation',
      items: [
        {
          title: guide?.source?.name || 'Candidate External Data Source',
          detail:
            guide?.source?.notes ||
            'Confirm access, license, and provenance before study use.',
          href: guide?.source?.url,
        },
        ...(practice
          ? [
              {
                title: `Starter Practice Fixture (${practice.records.toLocaleString('en-US')} rows · ${practice.format})`,
                detail: `${practice.kind || 'Practice data'} — ${practice.license}. ${practice.scope}`,
                href: practice.file ? `/datasets/${practice.file}.csv` : undefined,
              },
            ]
          : []),
      ],
    },
    {
      category: 'Templates & Evaluation Guides',
      items: [
        {
          title: 'Research Guides & CSV Templates',
          detail: 'Experiment log, evidence matrix, and research protocol templates.',
          href: '/resources#research',
        },
      ],
    },
  ];

  const methodologyStages: MethodologyStage[] = [
    {
      step: 1,
      title: 'Domain Modelling',
      beginner: `Identify the physical or domain system behind ${title} and list what ${inputsText} and ${outputText} represent.`,
      advanced:
        guide?.background ||
        'Formalize state variables, governing equations, and boundary conditions before selecting model architecture.',
    },
    {
      step: 2,
      title: 'Simulation & Data Acquisition',
      beginner:
        'Start with the 160-row practice table to inspect column names, units, and distributions safely.',
      advanced:
        String(data.data_pipeline || '') ||
        'Generate or acquire versioned trajectories/records with initial conditions and exclusions logged.',
    },
    {
      step: 3,
      title: 'Dataset Split & Leakage Control',
      beginner: `Keep all rows from the same ${unit} together in either training or test so the model cannot memorize answers.`,
      advanced:
        guide?.validation ||
        `Hold out independent ${unit}s or operating regimes; fit scalers and preprocessing on training data only.`,
    },
    {
      step: 4,
      title: 'Domain & Statistical Baseline',
      beginner:
        'Build a simple training-mean or Ridge baseline first so you have an honest benchmark to beat.',
      advanced: `Implement ${baseline} with documented hyperparameters and runtime measurements.`,
    },
    {
      step: 5,
      title: 'Candidate AI Extension',
      beginner:
        'Once the baseline works, test one targeted improvement at a time and record whether it actually helps.',
      advanced: `Implement ${extension}; validate design choices strictly on validation splits before touching the test set.`,
    },
    {
      step: 6,
      title: 'Training, Validation & Consistency',
      beginner:
        'Check that predictions make domain sense (units, bounds, stability) rather than looking only at one average score.',
      advanced:
        'Track training vs. validation loss, equation/constraint residuals, and sensitivity across random seeds.',
    },
    {
      step: 7,
      title: 'Comparative Evaluation',
      beginner:
        'Compare baseline and extension side by side on the exact same held-out test cases, including failures.',
      advanced:
        guide?.evaluation ||
        'Report held-out error, physical consistency, unseen-regime generalization, and compute cost without cherry-picking.',
    },
  ];

  const faqs = [
    {
      q: 'Can I use the starter practice dataset for my final thesis or paper?',
      a: practice
        ? `${practice.scope} Use it to verify your code pipeline, then substitute your verified study or simulation dataset via the CSV import contract.`
        : 'Starter fixtures are for pipeline practice only. Use a verified domain or simulation dataset for empirical claims.',
    },
    {
      q: 'What if the baseline outperforms my neural or physics-informed model?',
      a: 'Report that honestly! Showing where a simpler numerical or linear baseline works better—and analyzing why—is a strong scientific outcome.',
    },
    {
      q: 'Do I need a GPU to run this project?',
      a: String(
        data.hardware_target ||
          'Start at CPU/notebook scale; measure memory and runtime before scaling up.',
      ),
    },
  ];

  const troubleshooting = [
    {
      issue: 'CSV import fails with missing columns',
      fix: `Ensure your CSV header exactly matches the expected inputs (${inputsText}), target (${outputText}), and group column (${unit}).`,
    },
    {
      issue: 'Validation metrics look unrealistically high',
      fix: `Check for data leakage: verify that rows sharing the same ${unit} are never split across training and test sets, and that scalers are fit on training data only.`,
    },
    {
      issue: 'Notebook dependencies missing locally',
      fix: 'Install the pinned notebook environment using `python -m pip install -r public/notebooks/requirements.txt`.',
    },
  ];

  return { pathways, resources, methodologyStages, faqs, troubleshooting };
}
