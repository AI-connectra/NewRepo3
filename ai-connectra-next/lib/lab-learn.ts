export const viva = [
  [
    'What is the outcome?',
    'A binary indicator of departure in the next month.',
  ],
  [
    'What does one row represent?',
    'One fictional customer at the prediction date.',
  ],
  [
    'What is the research question?',
    'How do fixed classifiers compare on unseen customers under the same protocol?',
  ],
  [
    'Why use synthetic data?',
    'It lets us check the pipeline without exposing private records.',
  ],
  [
    'Can this study establish causality?',
    'No. It compares predictions without randomizing any intervention.',
  ],
  [
    'What determines the generated label?',
    'A probability derived from age of the account, contacts and fee, followed by a random draw.',
  ],
  [
    'Why set a seed?',
    'It lets others reproduce the generated data and split with matching software.',
  ],
  [
    'Why stratify?',
    'To keep class proportions similar across the two partitions.',
  ],
  [
    'What if customers repeat?',
    'Keep all rows for each customer together when testing generalization to new people.',
  ],
  [
    'What would leak the target?',
    'A cancellation confirmation recorded after prediction.',
  ],
  [
    'What happens to missing values?',
    'The example checks for them and stops. Real data needs a documented training-only policy.',
  ],
  [
    'Why create a contact flag?',
    'It represents a possible threshold effect. Test its value by removing it under the same protocol.',
  ],
  [
    'Why scale?',
    'Distance-based kernels are sensitive to feature ranges. Fit the scaler on training data.',
  ],
  [
    'Why a majority baseline?',
    'It shows the accuracy possible without learning any feature relationship.',
  ],
  [
    'Why logistic regression?',
    'It supplies a simple linear model of the log odds.',
  ],
  ['What controls tree complexity?', 'Here the depth is capped at four.'],
  [
    'Why a forest?',
    'Averaging randomized trees can reduce variance. It may still perform worse.',
  ],
  [
    'How does the SVM rank examples?',
    'The signed decision score measures position relative to the boundary.',
  ],
  [
    'How would you tune?',
    'Use folds within training data and freeze choices before final testing.',
  ],
  [
    'How do you read the matrix?',
    'Rows are actual labels, columns are predictions, ordered retained then churned.',
  ],
  [
    'What is a false negative?',
    'A customer who leaves despite being predicted to stay.',
  ],
  [
    'What is precision?',
    'The share of predicted departures that really depart.',
  ],
  ['What is recall?', 'The share of actual departures detected.'],
  [
    'Why macro F1?',
    'It averages the class-specific F1 values with equal class weights.',
  ],
  [
    'Why can accuracy mislead?',
    'A majority prediction can be correct often yet miss all departures.',
  ],
  [
    'What does ROC AUC summarize?',
    'How well the score ranks positive cases above negative cases across thresholds.',
  ],
  [
    'Why might metrics disagree?',
    'Ranking and decisions at one threshold measure different properties.',
  ],
  [
    'How should a threshold be selected?',
    'Specify error costs and compare thresholds on validation data.',
  ],
  [
    'How uncertain is the comparison?',
    'One split is insufficient. Estimate paired differences over repeats or bootstrap held-out customers.',
  ],
  [
    'What is the next study?',
    'Predefine the protocol and validate on a permitted later cohort before discussing real-world use.',
  ],
];
export function lesson(s: string) {
  const tips: [RegExp, string][] = [
    [
      /Working title/,
      'Combine the task, method and scope. Try two alternatives, then remove unsupported words like “superior”. Example structure — Comparing [methods] for [outcome] in [population].',
    ],
    [
      /^Abstract/,
      'Write one sentence each for problem, aim, data, method, measured result and limitation. Leave results blank until you run the experiment.',
    ],
    [
      /^5\.4\.5\b/,
      'Label rows as actual classes and columns as predicted classes, keep the class order explicit, and verify that the four cells sum to the exact evaluation partition count.',
    ],
    [
      /^(Literature matrix|2\.8 Literature Review Matrix)$/i,
      'Use one row per source. Record its full citation, population, split, baseline, metric and limitation. Check each detail against the original publication.',
    ],
    [
      /^Paper/,
      'Outline a short introduction, methods, results and discussion. Check the target journal’s author instructions and disclosure requirements.',
    ],
    [
      /^Slides/,
      'Plan six slides covering the question, gap, data, method, one readable result and limitations. Rehearse a one-minute explanation of the figure.',
    ],
    [
      /^Viva/,
      'Answer without notes, check your answer against your notebook and revise one weak point.',
    ],
    [
      /gap/i,
      'Compare two documented studies. Identify a specific unresolved issue and describe what evidence could resolve it. Avoid claiming nobody has studied it.',
    ],
    [
      /objective|aim/i,
      'Start with a measurable verb. Pair each objective with a test and a criterion for evaluating it.',
    ],
    [
      /hypothes/i,
      'State a falsifiable prediction and the outcome that would contradict it. Label the prediction as untested.',
    ],
    [
      /^1\./,
      'Describe the affected group and the decision they face. Narrow the scope to a question your data can answer.',
    ],
    [
      /^2\./,
      'Contrast approaches using primary sources. Explain how differences in data or validation limit comparison.',
    ],
    [
      /^3\.5/,
      'Record provenance, permitted use, unit, fields, ranges, missing values and exclusions. Give one check another researcher can repeat.',
    ],
    [
      /^3\.6/,
      'Describe the rule, why it is needed and how to test it. Fit any learned transformation only on the training partition.',
    ],
    [
      /^3\./,
      'Specify the procedure before seeing the test set. Justify your choice against an alternative and identify a possible failure.',
    ],
    [
      /^4\./,
      'Name the dependencies, versions and inputs. Record the exact implementation step, seed and a check that would expose an error.',
    ],
    [
      /^5\./,
      'Insert an observed output, identify the split and metric, compare it with a baseline and discuss one uncertainty. Mark unsupported interpretations as hypotheses.',
    ],
    [
      /^6\./,
      'Connect the conclusion to a question and measured evidence. Name one limitation and a feasible follow-up test.',
    ],
  ];
  return tips.find(([pattern]) => pattern.test(s))?.[1];
}
