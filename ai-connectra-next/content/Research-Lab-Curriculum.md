# AI Connectra Research Lab • Student learning guide

**8 overview pages · 125 activities · 30 viva questions**

Start with the research plan and move into a section when you are ready to write. For each activity, read the concept, complete the task in your own words and check the evidence. Keep a record of what you actually measured. Ask your instructor about requirements specific to your university.

**How to read the examples**

All examples use the bundled synthetic customer churn exercise. An example may illustrate a proposed study or a possible decision. Only the saved notebook outputs in the reference table represent executed results. They belong to the demonstration, not to a student. Replace them with your own evidence where appropriate. For other disciplines adapt the outcome, unit, method and evidence. A qualitative study may use coded themes, contrasting cases and quotations with permission. A regression study may use error measures and residual plots.

## Learning sequence

1. Research plan · 3 activities

2. Chapter 1 — Introduction · 20 activities

3. Chapter 2 — Literature Review · 17 activities

4. Chapter 3 — Research Methodology · 30 activities

5. Chapter 4 — Implementation and Experimental Setup · 19 activities

6. Chapter 5 — Results and Discussion · 22 activities

7. Chapter 6 — Conclusion and Future Work · 11 activities

8. Publication and viva preparation · 3 activities

## Research plan template

| Decision | Your working answer |
|---|---|
| Problem and audience |  |
| Question and scope |  |
| Evidence and permissions |  |
| Independent unit and time window |  |
| Baseline or comparison |  |
| Primary measure or analysis approach |  |
| Main risk and mitigation |  |
| Expected deliverable |  |
| Reading, analysis and revision dates |  |

##Research plan

**What question can I answer with the evidence I have?**

Build a one-page plan that names a problem, an outcome, a comparison and a realistic way to collect evidence. Revisit it as your work develops.

### Work through these steps

1. Name the decision and who makes it.
2. Check data access, time and computing limits.
3. Choose a fair comparison and a primary measure.
4. Set dates for reading, analysis, writing and revision.

**Illustrative passage**

> A retention team needs to identify possible departures. The proposed exercise compares four classifiers on fictional accounts.

The first sentence gives the decision a purpose. The second defines a feasible test and makes the synthetic setting explicit.

**What to produce**

A provisional title, a structured abstract outline, a source matrix and a timeline.

**Before moving on**

Can a reader tell what will be studied, with what evidence and by when?

## Working title

**Concept**  
A working title tells readers what you will study and where the evidence comes from.

**Writing activity**  
Write two titles using the task, method and population. Pick the more precise one and explain your choice.

**Churn exercise**  
Comparing four classifiers for next-month churn prediction in synthetic customer records.

**Check your work**  
Remove promises of improved accuracy and words such as revolutionary.

**Title builder**

[Comparison or method] for [task] in [population or setting]

Try a second title that highlights the decision, such as “How often do churn classifiers miss departures? A synthetic customer study.” Decide which title more accurately reflects the planned analysis.

## Abstract

**Concept**  
An abstract is a compact account of the problem, method, main evidence and limits.

**Writing activity**  
Draft one sentence for each component. Mark pending results in a proposal and replace them after the final run.

**Churn exercise**  
In a synthetic holdout of 250 customers, the SVM reached 80% accuracy but missed 39 of 63 departures.

**Check your work**  
Do not present planned experiments as completed work.

**Drafting scaffold**

[Problem and audience]. We investigated [question] using [data and design]. We compared [methods] using [measure]. On [evaluation set], we observed [result and baseline]. This finding is limited by [constraint].

For a proposal, describe the planned evaluation in future tense and omit the result sentence.

## Literature matrix

**Concept**  
A literature matrix puts studies into comparable columns so differences are visible.

**Writing activity**  
Start a row for each paper. Record the citation, question, sample, method, split, metric, result, limitation and page or table.

**Churn exercise**  
A row using a customer-level split should be distinguished from one using random transaction rows.

**Check your work**  
Never fill an unreported field by guessing. Mark it as unreported.

**Copy this structure into your notes**

| Source and locator | Question | Data and unit | Method | Validation | Metric | Finding | Limitation | Relevance |
|---|---|---|---|---|---|---|---|---|
| [Verified citation, page] | | | | | | | | |

##Chapter 1 — Introduction

**Why does this question matter, and exactly what will I investigate?**

Move from the wider problem to a narrow, testable question. Define the scope before readers encounter your methods.

### Work through these steps

1. Describe the setting and affected group.
2. Show what remains uncertain using verified sources.
3. Link the aim to measurable objectives and questions.
4. State what your design can and cannot establish.

**Illustrative passage**

> A missed departure and an unnecessary outreach call have different consequences. This study compares how often four models make each error on fictional accounts.

The first sentence identifies a meaningful trade-off. The second turns it into a measurable comparison.

**What to produce**

A problem statement, a justified question, aligned objectives and explicit boundaries.

**Before moving on**

Can every objective be traced to an answerable question?

## 1.1 Introduction

**Concept**  
The opening introduces the decision before technical detail.

**Writing activity**  
Describe the setting in two sentences and end with the central question.

**Churn exercise**  
Which accounts might leave next month, and how often would the model miss them?

**Check your work**  
Avoid opening with a list of algorithms.

## 1.2 Background of the Study

**Concept**  
Background explains what readers need to know to understand the problem.

**Writing activity**  
Move from the service context to the outcome and then to the specific uncertainty.

**Churn exercise**  
Account age and past support activity are available before the prediction date.

**Check your work**  
Separate general evidence from the assumptions built into your exercise.

## 1.2.1 Historical Background

**Concept**  
Historical background explains how an approach developed over time.

**Writing activity**  
Find dated sources for two changes in practice. Explain what each change made possible.

**Churn exercise**  
Investigate when the studies you selected moved from fixed rules to fitted models.

**Check your work**  
Do not invent a timeline without dated evidence.

## 1.2.2 Current Research Context

**Concept**  
Current context describes how the question is studied today.

**Writing activity**  
Compare two recent verified studies on data, prediction horizon and evaluation.

**Churn exercise**  
Check whether each study predicts next-month churn or departure within a year.

**Check your work**  
Different prediction periods can make raw scores incomparable.

## 1.2.3 Importance of the Research Problem

**Concept**  
Importance explains the practical consequence of an unresolved problem.

**Writing activity**  
Identify the affected group, a decision and the cost of each error type.

**Churn exercise**  
A missed departure may leave a customer without outreach. A false alarm uses staff time.

**Check your work**  
Avoid attaching a monetary value without cost data.

## 1.3 Problem Statement

**Concept**  
A problem statement identifies a specific uncertainty that evidence can resolve.

**Writing activity**  
Write the current situation, the missing information and the consequence of that uncertainty.

**Churn exercise**  
Overall accuracy alone cannot tell the team how many departing customers it will miss.

**Check your work**  
A broad topic such as customer analytics is not a problem statement.

## 1.4 Research Motivation

**Concept**  
Motivation explains why you chose this question and design.

**Writing activity**  
Connect a practical concern to a feature of the proposed comparison.

**Churn exercise**  
Comparing recall alongside accuracy makes missed customers visible.

**Check your work**  
Personal interest alone does not establish research relevance.

## 1.5 Research Gap

**Concept**  
A gap is a documented unanswered question within a defined body of work.

**Writing activity**  
Identify a limitation shared by sources, cite the evidence and propose a feasible response.

**Churn exercise**  
If selected studies report accuracy alone, compare missed departures under a common split.

**Check your work**  
Keep this conditional until the literature review supports it.

## 1.6 Research Aim

**Concept**  
An aim states the overall purpose in one sentence.

**Writing activity**  
Use one verb, a defined outcome and a bounded setting.

**Churn exercise**  
Evaluate the performance of four churn classifiers on synthetic accounts.

**Check your work**  
Avoid guaranteeing a winning method.

## 1.7 Research Objectives

**Concept**  
Objectives translate the aim into observable tasks.

**Writing activity**  
Create an objective-to-evidence table with one output per objective.

**Churn exercise**  
Compare classifiers → held-out score table. Inspect errors → confusion matrices.

**Check your work**  
Remove activities that do not contribute to answering the question.

## 1.7.1 General Objective

**Concept**  
The general objective gives the overarching comparison.

**Writing activity**  
State the main comparison, evaluation population and success criterion.

**Churn exercise**  
Compare macro F1 across four models on unseen synthetic customers.

**Check your work**  
Keep it consistent with the aim.

## 1.7.2 Specific Objectives

**Concept**  
Specific objectives define smaller checks that can be completed independently.

**Writing activity**  
Write three measurable actions and specify how each will be verified.

**Churn exercise**  
Fit the baseline, compare macro F1 and count missed departures.

**Check your work**  
Replace vague verbs like understand with observable actions.

## 1.8 Research Questions

**Concept**  
Research questions determine what the results must answer.

**Writing activity**  
Number each question and map it to an objective and a result table.

**Churn exercise**  
RQ1 asks how macro F1 varies. RQ2 asks which model misses the fewest departures.

**Check your work**  
Avoid asking why customers leave when the design only predicts departures.

**Alignment worksheet**

| Objective | Question | Evidence | Decision rule |
|---|---|---|---|
| Compare classifications | How does macro F1 vary? | Common test table | Compare scores and discuss uncertainty |
| Inspect missed cases | Which model misses fewer departures? | Confusion counts | Compare FN and FP together |

## 1.9 Research Hypotheses, where applicable

**Concept**  
A hypothesis is a prediction that the data could contradict.

**Writing activity**  
Define the comparison, expected direction and what would count as contrary evidence. Explain if the study is exploratory.

**Churn exercise**  
A testable prediction is that the forest has higher recall than logistic regression on new customers.

**Check your work**  
A single observed difference does not establish a population effect.

## 1.10 Significance of the Study

**Concept**  
Significance identifies who could use the findings and how.

**Writing activity**  
Name one audience and one plausible decision, then state the evidence needed for real use.

**Churn exercise**  
Students can learn why choosing a metric changes the apparent ranking.

**Check your work**  
Synthetic scores cannot establish commercial savings.

## 1.11 Research Scope

**Concept**  
Scope records the boundaries you deliberately selected.

**Writing activity**  
Specify population, horizon, variables, models and exclusions.

**Churn exercise**  
One fictional account per row, three input fields and a one-month outcome.

**Check your work**  
Keep the same population and time window throughout.

## 1.12 Research Limitations

**Concept**  
Limitations identify constraints on interpretation.

**Writing activity**  
For each constraint, describe the claim it weakens and one possible remedy.

**Churn exercise**  
A single synthetic split gives limited information about performance over time.

**Check your work**  
A larger synthetic sample alone does not establish external validity.

## 1.13 Expected Research Contributions

**Concept**  
Expected contributions describe the useful outputs you plan to produce.

**Writing activity**  
List the artifact, intended user and method of checking its usefulness.

**Churn exercise**  
A reproducible notebook and a comparison of two types of error.

**Check your work**  
Avoid claiming novelty before checking related work.

## 1.14 Organization of the Thesis

**Concept**  
A thesis roadmap shows how each chapter advances the question.

**Writing activity**  
Write a short sentence for each following chapter and connect it to the previous one.

**Churn exercise**  
Chapter 3 specifies the split. Chapter 4 records how it was implemented.

**Check your work**  
Do not simply copy the table of contents.

## 1.15 Chapter Summary

**Concept**  
The chapter summary closes the argument for the study.

**Writing activity**  
Restate the problem, objective and question. Identify what the review must establish next.

**Churn exercise**  
The review will examine whether existing comparisons count missed departures consistently.

**Check your work**  
Avoid introducing new evidence in the summary.

##Chapter 2 — Literature Review

**What does earlier research establish, and what is still uncertain?**

Organize sources by shared questions and methods. A defensible research gap depends on what the original studies actually report.

### Work through these steps

1. Define search terms and inclusion rules.
2. Read the full methods and results.
3. Compare studies in the matrix.
4. Explain what the comparisons justify investigating next.

**Illustrative passage**

> A random row split may place repeated accounts on both sides of a comparison. The review therefore records the unit of splitting for every study.

The first sentence explains a risk. The second turns that risk into an explicit review criterion.

**What to produce**

A traceable search record, comparison matrix, evidence-based synthesis and proposed research direction.

**Before moving on**

Can you locate the original passage behind every comparison?

## 2.1 Introduction

**Concept**  
The review introduction specifies its boundaries and search process.

**Writing activity**  
Record databases, exact search strings, dates, eligibility criteria and screening counts.

**Churn exercise**  
Try customer churn AND classification AND validation, then log the sources you actually checked.

**Check your work**  
Never invent screening counts or describe an informal search as exhaustive.

## 2.2 Theoretical Background

**Concept**  
Theory explains the reasoning behind the relationships under study.

**Writing activity**  
Define the theoretical idea and explain what observation would be consistent with it.

**Churn exercise**  
A decision-cost framework can distinguish missed departures from unnecessary calls.

**Check your work**  
A plausible explanation is not evidence of causality.

## 2.3 Fundamental Concepts and Definitions

**Concept**  
Definitions give key terms stable meanings across studies.

**Writing activity**  
Write operational definitions and record differences in other authors’ definitions.

**Churn exercise**  
Churn means departure within the month after the prediction date.

**Check your work**  
Do not combine cancellation and inactivity without justification.

## 2.4 Relevant Technologies

**Concept**  
Technology choices affect the evidence you can produce.

**Writing activity**  
Compare two tools on the task they support, constraints and reproducibility.

**Churn exercise**  
A notebook records the steps while a pipeline keeps transformations together with the fitted model.

**Check your work**  
A software feature list is insufficient without explaining its relevance.

## 2.5 Existing Research Approaches

**Concept**  
Approach families organize studies around how they answer a question.

**Writing activity**  
Group papers by analytical strategy and summarize the evidence for each family.

**Churn exercise**  
Separate fixed rules, linear models and nonlinear models.

**Check your work**  
Avoid describing algorithms without connecting them to study designs.

## 2.5.1 Traditional Approaches

**Concept**  
Traditional approaches offer interpretable reference points.

**Writing activity**  
Describe the information a rule uses and its likely failure mode.

**Churn exercise**  
A majority rule predicts that every account stays and misses every departure in this example.

**Check your work**  
Report the reference rule even when it performs poorly.

## 2.5.2 Machine Learning Approaches

**Concept**  
Machine learning approaches fit patterns using training examples.

**Writing activity**  
Compare assumptions, required input preparation and how predictions are evaluated.

**Churn exercise**  
Logistic regression models linear log odds while a tree can represent threshold rules.

**Check your work**  
Do not infer that additional complexity improves generalization.

## 2.5.3 Deep Learning Approaches

**Concept**  
Deep learning approaches can learn representations from complex inputs.

**Writing activity**  
Explain what data structure might justify a neural model and what baseline it must beat in a fair test.

**Churn exercise**  
A sequence of service interactions could motivate a sequence model. The demo only provides aggregate fields.

**Check your work**  
Do not describe neural training as completed if it was never run.

## 2.5.4 Recent Research Developments

**Concept**  
Recent developments should be evaluated against earlier evidence.

**Writing activity**  
Select a publication window and identify one documented change in method or evaluation.

**Churn exercise**  
Check whether newer studies evaluate later cohorts or only random holdouts.

**Check your work**  
Verify publication dates and peer-review status.

## 2.6 Review of Related Studies

**Concept**  
A related-study summary extracts the evidence behind a conclusion.

**Writing activity**  
For each paper, summarize question, sample, design, result and a limitation in your own words.

**Churn exercise**  
Identify the test population before quoting a reported recall value.

**Check your work**  
Keep a page or table locator for numerical claims.

## 2.7 Comparative Analysis of Existing Studies

**Concept**  
Comparative synthesis explains agreements and disagreements.

**Writing activity**  
Group papers with similar tasks, then identify design differences that may explain contrasting results.

**Churn exercise**  
A longer forecast horizon may change the share of positive cases.

**Check your work**  
Avoid ranking models across unrelated datasets.

## 2.8 Literature Review Matrix

**Concept**  
The chapter matrix condenses the working notes into evidence for your argument.

**Writing activity**  
Select the most relevant columns, normalize metric definitions and cite every row.

**Churn exercise**  
Keep macro F1 and positive-class F1 in separate columns.

**Check your work**  
Do not replace a missing score with zero.

## 2.9 Strengths and Weaknesses of Existing Methods

**Concept**  
Strengths and weaknesses depend on the intended use.

**Writing activity**  
Compare interpretability, sample requirements, error patterns and computational cost using documented evidence.

**Churn exercise**  
A short tree can be inspected directly. Its split points may vary across samples.

**Check your work**  
Explain trade-offs without declaring a universal best model.

## 2.10 Research Gap Identification

**Concept**  
Gap identification turns the comparison into a justified question.

**Writing activity**  
Cite the relevant rows, identify the unresolved issue and limit the claim to the reviewed studies.

**Churn exercise**  
If validation protocols differ, a fixed-split comparison can isolate one source of variation.

**Check your work**  
A gap in your reading may not be a gap in the field.

## 2.11 Conceptual Framework

**Concept**  
A conceptual framework connects inputs, processes and outcomes.

**Writing activity**  
Draw the data flow and label each arrow as a measured relationship, transformation or prediction.

**Churn exercise**  
Prior contacts → risk score → predicted departure → error counts.

**Check your work**  
A prediction arrow should not imply a causal mechanism.

## 2.12 Proposed Research Direction

**Concept**  
Research direction explains how your design responds to the review.

**Writing activity**  
Map each documented weakness to a design choice and evaluation check.

**Churn exercise**  
Use identical held-out customers for every model to support paired comparisons.

**Check your work**  
Do not promise to resolve limitations outside your design.

## 2.13 Chapter Summary

**Concept**  
The review summary connects evidence to methodology.

**Writing activity**  
Write one supported conclusion, one unresolved question and one resulting design decision.

**Churn exercise**  
The next chapter specifies how a common holdout will be constructed.

**Check your work**  
Do not add uncited studies at the end.

##Chapter 3 — Research Methodology

**How will I produce evidence that answers the question fairly?**

Specify the design before looking at final test outcomes. Someone reading this chapter should understand what is measured and why each choice is defensible.

### Work through these steps

1. Define the unit, population and outcome.
2. Document data origin and quality rules.
3. Choose a baseline, candidate methods and validation strategy.
4. Specify metrics, reproducibility checks and ethical limits.

**Illustrative passage**

> Each fictional customer contributes one row. A fixed stratified holdout keeps the test customers identical across the four classifiers.

The first sentence defines the unit. The second explains how the comparison controls for differences in the test sample.

**What to produce**

A protocol, data dictionary, workflow, evaluation plan and ethics statement.

**Before moving on**

Could another student reconstruct the design without seeing your results?

## 3.1 Introduction

**Concept**  
The opening gives a map of the design decisions.

**Writing activity**  
Identify the design, unit and primary outcome, then preview how the work will be evaluated.

**Churn exercise**  
This synthetic benchmark compares next-month churn predictions on unseen accounts.

**Check your work**  
Keep final scores in the results chapter.

## 3.2 Research Design

**Concept**  
Research design specifies what kind of evidence the study can provide.

**Writing activity**  
Name the design and explain how it fits the question. Identify which claims it cannot support.

**Churn exercise**  
A predictive benchmark can compare errors but cannot measure the effect of an intervention.

**Check your work**  
Avoid causal claims from a prediction exercise.

## 3.3 Proposed Research Framework

**Concept**  
A research framework identifies the components of your proposed analysis.

**Writing activity**  
Draw an input, transformation, model and evaluation diagram. Define each boundary.

**Churn exercise**  
Account fields feed a feature pipeline, which produces a score for each customer.

**Check your work**  
Keep outcome information outside the predictor path.

## 3.4 Research Workflow

**Concept**  
A workflow specifies the order of operations and decision points.

**Writing activity**  
Number each step and identify what must be fixed before testing.

**Churn exercise**  
Generate data, split accounts, fit preprocessing on training data, fit models, evaluate once.

**Check your work**  
Avoid selecting model settings after inspecting the test scores.

## 3.5 Dataset Description

**Concept**  
A dataset description tells readers what each observation represents.

**Writing activity**  
State data source, unit, size, inputs, outcome, coverage and restrictions.

**Churn exercise**  
The demonstration generates 1,000 fictional accounts with three original inputs.

**Check your work**  
Do not describe the generated records as company data.

## 3.5.1 Dataset Source

**Concept**  
Provenance links the data to its origin and permissions.

**Writing activity**  
Record creator, version, license, access date and the file or generator used.

**Churn exercise**  
The project notebook labels its embedded exercise data CC0 and sets seed 42.

**Check your work**  
A public download alone does not establish reuse rights.

## 3.5.2 Data Collection

**Concept**  
Collection explains how observations entered the study.

**Writing activity**  
Describe sampling or generation, inclusion rules and when the outcome is observed.

**Churn exercise**  
The exercise samples inputs and draws a binary outcome from a specified probability.

**Check your work**  
Separate simulated labels from observations collected in the field.

## 3.5.3 Dataset Characteristics

**Concept**  
Characteristics summarize the structure of the sample.

**Writing activity**  
Describe row count, variable types, independent units, time coverage and repeated observations.

**Churn exercise**  
Each of the 1,000 generated rows represents a different fictional customer.

**Check your work**  
The number of rows may exceed the number of independent units in other studies.

## 3.5.4 Feature Description

**Concept**  
A feature dictionary explains exactly what a predictor measures.

**Writing activity**  
Record names, units, allowed ranges, timing and availability at prediction.

**Churn exercise**  
months is account age in months. contacts counts prior-quarter interactions. fee is monthly cost in arbitrary units.

**Check your work**  
Exclude fields that become available only after departure.

## 3.5.5 Class Distribution

**Concept**  
Class distribution shows how common each outcome is.

**Writing activity**  
Count labels and calculate percentages by partition. Explain how prevalence affects evaluation.

**Churn exercise**  
The test partition contains 63 departures and 187 retained accounts.

**Check your work**  
For continuous outcomes, describe the distribution and range instead.

## 3.5.6 Data Quality

**Concept**  
Quality checks establish whether observations satisfy the study rules.

**Writing activity**  
Define tests for missing values, out-of-range fields, invalid labels and repeated IDs.

**Churn exercise**  
Check for negative contact counts and unknown outcome codes.

**Check your work**  
A complete table may still contain systematic measurement errors.

## 3.6 Data Preprocessing

**Concept**  
Preprocessing converts raw observations into consistent inputs.

**Writing activity**  
Specify each transformation, the data used to fit it and the check applied afterward.

**Churn exercise**  
The reference pipeline fits a scaler separately within each training pipeline.

**Check your work**  
Never estimate preprocessing parameters using the held-out outcomes or features.

## 3.6.1 Missing Value Handling

**Concept**  
Handling missing values requires a documented policy.

**Writing activity**  
Measure missingness, select a rule and justify the possible bias it introduces.

**Churn exercise**  
The demonstration stops on incomplete inputs. A real study could compare training-fold imputation strategies.

**Check your work**  
Do not assume that missing always means zero.

## 3.6.2 Duplicate Removal

**Concept**  
Duplicate handling prevents repeated observations from distorting performance.

**Writing activity**  
Define the uniqueness key and distinguish accidental duplication from genuine follow-up records.

**Churn exercise**  
Repeated transactions for one customer may need grouped splitting rather than deletion.

**Check your work**  
Identical feature values do not prove that two customers are the same.

## 3.6.3 Outlier Detection

**Concept**  
Outlier assessment distinguishes rare values from likely errors.

**Writing activity**  
Define plausible ranges, inspect unusual records and record any exclusions.

**Churn exercise**  
A negative account age is invalid. High support activity may be genuine.

**Check your work**  
Do not automatically discard rare cases that matter to the question.

## 3.6.4 Data Encoding

**Concept**  
Encoding maps categories to model inputs.

**Writing activity**  
Identify nominal and ordered fields. Specify how unseen levels will be handled.

**Churn exercise**  
An added plan type could use one-hot encoding fitted on training accounts.

**Check your work**  
Do not impose numerical order on unrelated plan names.

## 3.6.5 Normalization and Standardization

**Concept**  
Scaling changes feature magnitudes so distance calculations are meaningful.

**Writing activity**  
Explain the transformation and where its parameters come from. Check how constant features are handled.

**Churn exercise**  
Standardization subtracts the training mean and divides by the training standard deviation for nonconstant fields.

**Check your work**  
Test data must use the training transformation.

## 3.6.6 Class Imbalance Handling

**Concept**  
Imbalance handling addresses uneven outcome frequencies.

**Writing activity**  
Choose whether to test weighting or resampling and define how it will be evaluated.

**Churn exercise**  
Compare class weights inside training folds and measure departure recall alongside precision.

**Check your work**  
Never oversample the full dataset before splitting.

## 3.7 Exploratory Data Analysis

**Concept**  
Exploratory analysis helps identify structure and potential issues.

**Writing activity**  
Inspect training summaries, distributions and relationships. Label discoveries as exploratory.

**Churn exercise**  
Plot training contact counts by outcome and check for sparse regions.

**Check your work**  
Do not use the held-out test set to design new predictors.

## 3.8 Feature Engineering

**Concept**  
Feature engineering builds a new input from available information.

**Writing activity**  
Define the formula, rationale and time of availability. Plan a comparison without the new input.

**Churn exercise**  
The repeated-contact indicator equals one for four or more prior contacts.

**Check your work**  
A useful-looking threshold still needs independent testing.

## 3.9 Feature Selection

**Concept**  
Feature selection determines which inputs are retained.

**Writing activity**  
Describe the candidate list, selection criterion and where selection occurs inside validation.

**Churn exercise**  
A proposed extension can compare all inputs against a smaller subset chosen in training folds.

**Check your work**  
Selecting on the full sample leaks information into evaluation.

## 3.10 Proposed Algorithms

**Concept**  
An algorithm description explains how a method turns inputs into predictions.

**Writing activity**  
For each method, describe its decision rule, key assumption and a plausible failure mode.

**Churn exercise**  
The tree partitions accounts by feature thresholds. A forest averages across many trees.

**Check your work**  
Distinguish the four fitted classifiers from the majority sanity check.

## 3.11 Mathematical Formulation

**Concept**  
A mathematical formulation connects symbols to the research task.

**Writing activity**  
Define every symbol, state the equation and interpret one numerical case.

**Churn exercise**  
For logistic regression, p = 1/(1 + exp(−z)), where z is the intercept plus weighted inputs. At z = 0, p = 0.5.

**Check your work**  
Do not call a raw SVM decision score a probability.

## 3.12 Model Architecture

**Concept**  
Architecture describes how components connect from data to output.

**Writing activity**  
Specify the input shape, fitted transformations, estimator and output type.

**Churn exercise**  
Three original inputs plus the contact flag yield four model features.

**Check your work**  
Keep architecture separate from the software installation instructions.

## 3.13 Training and Validation Strategy

**Concept**  
Validation estimates how a method handles unseen observations.

**Writing activity**  
Choose a split that respects grouping or time. Reserve the test set and explain any internal validation.

**Churn exercise**  
The demo uses a fixed stratified 75/25 holdout. Repeated customers would require grouping.

**Check your work**  
A random split may be invalid for predicting a later time period.

## 3.14 Hyperparameter Optimization

**Concept**  
Optimization selects settings using only development data.

**Writing activity**  
Prespecify candidate ranges, selection metric, budget and stopping rule. State when no search is conducted.

**Churn exercise**  
The reference tree uses depth four without a search. A follow-up could compare depths inside training folds.

**Check your work**  
Never select the best settings from the final holdout.

## 3.15 Performance Evaluation Metrics

**Concept**  
Metrics define what counts as useful performance.

**Writing activity**  
Choose a primary measure and secondary checks. Explain the consequence of each error and any undefined-value rule.

**Churn exercise**  
Macro F1 weights both classes equally. Churn recall shows how many departures were detected.

**Check your work**  
Use other measures such as MAE for continuous outcomes when appropriate.

## 3.16 Ethical Considerations

**Concept**  
Ethics addresses permission, potential harm and accountability.

**Writing activity**  
Describe data rights, affected groups, approval requirements and safeguards. State the actual approval status.

**Churn exercise**  
The exercise uses fictional accounts. A real outreach system would require a separate impact review.

**Check your work**  
Never invent an ethics approval or exemption.

## 3.17 Data Privacy and Reproducibility

**Concept**  
Privacy and reproducibility require separating shareable procedures from restricted data.

**Writing activity**  
Document access controls, retention, code versions, seeds and a safe reproduction path.

**Churn exercise**  
Share the generator and environment versions while keeping any private source records outside exports.

**Check your work**  
Do not publish secrets or identifying fields in a notebook.

## 3.18 Chapter Summary

**Concept**  
The methods summary connects design decisions to execution.

**Writing activity**  
Recap the unit, comparison, evaluation and checks that the next chapter will implement.

**Churn exercise**  
The implementation must preserve a common holdout and training-only scaling.

**Check your work**  
Do not claim that the method has already succeeded.

##Chapter 4 — Implementation and Experimental Setup

**What exactly did I run, and how can someone repeat it?**

Turn the protocol into a record of the actual environment, code, settings and checks. Explain differences between the planned and executed procedures.

### Work through these steps

1. Record the environment and data version.
2. Run the notebook in order and inspect each check.
3. Fit the reference and candidate methods consistently.
4. Save settings, outputs and an execution log.

**Illustrative passage**

> The reference run used seed 42 to create a stratified split. An index check confirmed that the two partitions did not share row IDs.

The first sentence records a reproducible setting. The second documents a check and its precise scope.

**What to produce**

An executable notebook, configuration table, split checks, run log and saved outputs.

**Before moving on**

Can a classmate rerun the steps with the recorded inputs and settings?

## 4.1 Introduction

**Concept**  
The implementation introduction identifies the artifacts readers can inspect.

**Writing activity**  
Point to the notebook, data source and output files, and explain their order.

**Churn exercise**  
The first code cell generates and splits the data. The following cells compare models and draw ROC curves.

**Check your work**  
Do not repeat the whole rationale from Chapter 3.

## 4.2 Hardware Requirements

**Concept**  
Hardware reporting states what resources were actually used.

**Writing activity**  
Record CPU or accelerator type, available memory and relevant runtime constraints.

**Churn exercise**  
The demo is designed for a CPU. Record the hardware assigned to your own session.

**Check your work**  
A recommended specification is not a measurement of your machine.

## 4.3 Software Requirements

**Concept**  
Software reporting identifies the packages that influence behavior.

**Writing activity**  
Record the language version and package versions printed during execution.

**Churn exercise**  
The saved reference output lists scikit-learn 1.8.0. Check your own version before comparing.

**Check your work**  
Do not copy reference versions into your run log without checking.

## 4.4 Development Environment

**Concept**  
The development environment defines where and how code is executed.

**Writing activity**  
Specify the runtime, file locations, environment variables and working directory without secrets.

**Churn exercise**  
A local run uses the notebook generator. A Colab run executes the downloaded notebook cells.

**Check your work**  
Avoid private absolute file paths that classmates cannot reproduce.

## 4.5 Google Colab Environment Setup

**Concept**  
Colab setup keeps individual work separate from the reference notebook.

**Writing activity**  
Create a private copy, inspect the code, select a runtime, execute in order and save outputs.

**Churn exercise**  
Open your Drive copy in Colab, run the cells and sync the saved notebook back into the lab.

**Check your work**  
Check the signed-in Google account before saving or sharing.

**Lab workflow**

1. Create a private notebook copy and wait for Saved.
2. Create the Drive copy if connected, then open it in Colab. Otherwise download the IPYNB and upload it manually.
3. Inspect code before execution. Run in order and preserve the outputs.
4. Sync or import the saved notebook, inspect a cell and insert the result into the selected section.
5. Add the data version, run date, interpretation and limitation.

## 4.6 Library Installation

**Concept**  
Library installation makes the environment reproducible.

**Writing activity**  
List required packages, install compatible versions when needed and confirm imports in a clean runtime.

**Churn exercise**  
NumPy generates inputs, pandas organizes records, scikit-learn fits models and Matplotlib draws curves.

**Check your work**  
Record changes made during the session before restarting it.

## 4.7 Dataset Loading

**Concept**  
Loading establishes that the program read the intended data.

**Writing activity**  
Identify the file or generator, inspect column names and verify the row count and outcome alignment.

**Churn exercise**  
Check that the generated table has 1,000 rows and its label vector has the same length.

**Check your work**  
Never continue silently when columns are missing or reordered.

## 4.8 Data Exploration

**Concept**  
Exploration documents the checks performed before fitting.

**Writing activity**  
Produce a training summary and explain one observation that affects the implementation.

**Churn exercise**  
The training summary should describe 750 records in the fixed demo.

**Check your work**  
Treat an unexpected count as a reason to check the pipeline.

## 4.9 Data Preprocessing Implementation

**Concept**  
Preprocessing implementation shows where each rule appears in code.

**Writing activity**  
Map each planned rule to a function or cell and describe how you verified it.

**Churn exercise**  
The features function adds the contact flag before the scaler and classifier run.

**Check your work**  
Keep the same feature calculation at training and inference.

## 4.10 Training and Testing Data Preparation

**Concept**  
Partition preparation creates the exact development and test samples.

**Writing activity**  
Record the split function, size, seed, stratification and overlap checks.

**Churn exercise**  
train_test_split uses test_size=0.25, stratify=y and random_state=42.

**Check your work**  
Disjoint row indices alone cannot detect repeated people under different IDs.

## 4.11 Baseline Model Implementation

**Concept**  
A baseline provides a result that other methods can be judged against.

**Writing activity**  
Run a simple check and a meaningful benchmark on the same records. Save both predictions.

**Churn exercise**  
DummyClassifier predicts the majority class. Logistic regression is the fitted comparison baseline.

**Check your work**  
Do not compare a tuned candidate to a deliberately weakened baseline.

## 4.12 Proposed Model Implementation

**Concept**  
Candidate implementation documents the differences under evaluation.

**Writing activity**  
List each estimator, changed settings and the parts of the pipeline held constant.

**Churn exercise**  
Compare a depth-four tree, a 100-tree forest and an SVM with the same input representation.

**Check your work**  
Do not silently change the split between models.

## 4.13 Model Training

**Concept**  
Training fits parameters using the development examples.

**Writing activity**  
Identify the training inputs and label vector, record the fit operation and check prediction shape.

**Churn exercise**  
Each pipeline fits on features(train) and a, then predicts one label per test row.

**Check your work**  
Never fit the estimator on the held-out labels.

## 4.14 Hyperparameter Tuning

**Concept**  
A tuning log records which settings were actually tried.

**Writing activity**  
Report search space, metric, validation scores and tie handling, or explicitly state that settings were fixed.

**Churn exercise**  
The demonstration uses fixed settings and has no tuning history.

**Check your work**  
Do not invent a grid search to make the study appear more extensive.

## 4.15 Model Validation

**Concept**  
Validation implementation confirms that the proposed checks ran.

**Writing activity**  
Record fold or holdout indices, failure checks and any deviation from the protocol.

**Churn exercise**  
The demo asserts that each confusion matrix sums to the 250 test cases.

**Check your work**  
A final test is different from a development validation loop.

## 4.16 Experimental Configuration

**Concept**  
The configuration table groups the settings needed to reproduce a run.

**Writing activity**  
Record run identifier, data version, seed, estimator settings, partition and metric conventions.

**Churn exercise**  
The reference comparison uses seed 42 and sets undefined positive precision to zero.

**Check your work**  
A seed by itself cannot reproduce an undocumented environment.

## 4.17 Implementation Challenges

**Concept**  
Implementation challenges explain how problems were detected and corrected.

**Writing activity**  
For each actual issue, record symptom, diagnosis, change and retest. Mark hypothetical issues as checks only.

**Churn exercise**  
If the output shows fewer than 250 predictions, check filtering and index alignment.

**Check your work**  
Do not report hypothetical failures as events that occurred.

## 4.18 Model Saving and Reproducibility

**Concept**  
Saving makes the work inspectable after the runtime closes.

**Writing activity**  
Save code, dependency versions, split information and outputs. If a model file is needed, test reloading it in a trusted environment.

**Churn exercise**  
The demo saves notebook outputs. Its generator also creates a logistic score file for the browser exercise.

**Check your work**  
A notebook with output does not automatically contain a reusable trained model.

## 4.19 Chapter Summary

**Concept**  
The setup summary connects executed settings to the tables that follow.

**Writing activity**  
Identify the completed run, its checks and the exact outputs used in Chapter 5.

**Churn exercise**  
The saved comparison table and confusion counts provide the evidence for the results section.

**Check your work**  
Exclude scores from old or incompatible runs.

##Chapter 5 — Results and Discussion

**What happened, and how strongly does the evidence support my interpretation?**

Show the evidence before interpreting it. Relate each result to a research question, a baseline and a limitation.

### Work through these steps

1. Identify the run and test population.
2. Present measured outputs with captions and units.
3. Compare methods and examine errors.
4. Discuss uncertainty, practical consequences and limits.

**Illustrative passage**

> The SVM correctly classified 200 of 250 test accounts. It also missed 39 of the 63 departures, so overall accuracy alone hides a substantial error burden.

The first sentence reports a count that can be checked. The second uses a different denominator to explain what that count misses.

**What to produce**

A labeled results table, one interpreted figure, an error analysis and an answer to each research question.

**Before moving on**

Can you trace every numerical claim to a named output and explain its denominator?

### Reference run • synthetic data only

Source within the supplied project — public/churn-lab.ipynb, second code cell. The demonstration uses a stratified holdout of 250 customers, including 63 departures. Values below reproduce the saved output.

| Model | Accuracy | Churn precision | Churn recall | Macro F1 | ROC AUC | TN | FP | FN | TP |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Majority | .748 | .000 | .000 | .428 | .500 | 187 | 0 | 63 | 0 |
| Logistic | .784 | .605 | .413 | .677 | .779 | 170 | 17 | 37 | 26 |
| Tree | .784 | .605 | .413 | .677 | .739 | 170 | 17 | 37 | 26 |
| Forest | .752 | .509 | .460 | .660 | .735 | 159 | 28 | 34 | 29 |
| SVM | .800 | .686 | .381 | .683 | .734 | 176 | 11 | 39 | 24 |

TN means correctly retained, FP means false alarm, FN means missed departure and TP means correctly detected departure. The majority rule predicts no positive cases. Its precision is undefined and the notebook displays zero by convention. The same confusion counts need not imply identical individual predictions or identical rankings.

## 5.1 Introduction

**Concept**  
The opening tells readers which questions the evidence will address.

**Writing activity**  
State the evaluation sample, primary metric and order of results.

**Churn exercise**  
The comparison starts with held-out macro F1 and then examines errors among departing accounts.

**Check your work**  
Identify the data source before introducing a score.

## 5.2 Dataset Analysis Results

**Concept**  
Dataset results describe the observations that entered the final analysis.

**Writing activity**  
Report inclusion counts, exclusions, class proportions and any meaningful partition differences.

**Churn exercise**  
The test set contains 63 departures out of 250 accounts, or 25.2%.

**Check your work**  
Keep the denominator visible when reporting percentages.

## 5.3 Experimental Results

**Concept**  
Experimental results are the outputs from a named run.

**Writing activity**  
Build a table with one row per method, consistent rounding and an explicit baseline.

**Churn exercise**  
In the synthetic reference run, logistic regression and the tree both produced macro F1 of 0.677.

**Check your work**  
Do not replace missing runs with estimated values.

## 5.4 Model Performance Analysis

**Concept**  
Performance analysis relates several metrics to one decision.

**Writing activity**  
Compare the primary measure first, then look for cases in which the secondary measures disagree.

**Churn exercise**  
The SVM had higher accuracy than the forest, while the forest detected more departing accounts.

**Check your work**  
Do not hide a weaker metric behind the strongest one.

## 5.4.1 Accuracy

**Concept**  
Accuracy is the fraction of all decisions that were correct.

**Writing activity**  
Divide true positives plus true negatives by the number of evaluated cases. Compare against majority accuracy.

**Churn exercise**  
For the SVM, (24 + 176)/250 = 0.800. The majority rule achieved 0.748.

**Check your work**  
High accuracy can coexist with many missed positive cases.

## 5.4.2 Precision

**Concept**  
Precision asks how many predicted positive cases were actually positive.

**Writing activity**  
Divide true positives by all positive predictions and state the positive label.

**Churn exercise**  
For logistic regression, 26/(26 + 17) = 0.605 of flagged accounts departed.

**Check your work**  
If there are no positive predictions, record how undefined precision was handled.

## 5.4.3 Recall

**Concept**  
Recall asks how many actual positive cases were detected.

**Writing activity**  
Divide true positives by all actual positives. Connect missed cases to the decision.

**Churn exercise**  
The forest detected 29 of 63 departures, giving recall of 0.460 after rounding.

**Check your work**  
Do not divide by the number of predicted departures.

## 5.4.4 F1-Score

**Concept**  
F1 combines precision and recall. Macro F1 averages the class-specific F1 values equally.

**Writing activity**  
Calculate positive F1 as 2TP/(2TP + FP + FN), repeat for the other class and average.

**Churn exercise**  
Logistic positive F1 is 52/106 ≈ 0.491. Its macro F1 is 0.677 because the retained class is also counted.

**Check your work**  
Always report which averaging rule produced the score.

## 5.4.5 Confusion Matrix

**Concept**  
A confusion matrix separates correct classifications, false alarms and missed cases.

**Writing activity**  
Label rows as actual and columns as predicted. State class order and verify the total.

**Churn exercise**  
For logistic regression the retained row is 170 and 17. The departure row is 37 and 26.

**Check your work**  
Reversing the axes swaps the meanings of false positives and false negatives.

## 5.4.6 ROC Curve and AUC

**Concept**  
A ROC curve plots true positive rate against false positive rate as the threshold changes. AUC summarizes ranking.

**Writing activity**  
Use continuous scores, mark the positive class and explain the trade-off at a chosen threshold.

**Churn exercise**  
Logistic ROC AUC was 0.779, compared with 0.734 for the SVM, although the SVM had higher accuracy.

**Check your work**  
AUC alone does not choose an operating threshold or establish calibration.

## 5.5 Training and Validation Curves

**Concept**  
Learning curves show changes in performance as training size or iteration changes.

**Writing activity**  
If available, plot training and validation scores against the same x-axis. Explain the gap and variability.

**Churn exercise**  
The reference notebook records one final score per model. To add learning curves, vary training size within development data.

**Check your work**  
Never manufacture epoch histories for models that did not record them.

## 5.6 Comparative Performance Analysis

**Concept**  
A comparative analysis expresses differences using the same units and evaluation set.

**Writing activity**  
Calculate paired differences against a named baseline and check how the ranking changes by metric.

**Churn exercise**  
The SVM exceeded logistic accuracy by 1.6 percentage points but detected two fewer departures.

**Check your work**  
A small numerical difference does not establish reliable superiority.

## 5.7 Statistical Analysis

**Concept**  
Statistical analysis describes uncertainty in a reported estimate or difference.

**Writing activity**  
Identify the independent unit. If paired predictions exist, resample the same units for both models and report the interval method.

**Churn exercise**  
A paired bootstrap would need both models’ predictions for each customer. The aggregate table alone is insufficient.

**Check your work**  
Do not invent confidence intervals or significance tests from rounded scores.

## 5.8 Error Analysis

**Concept**  
Error analysis asks which cases failed and why they deserve attention.

**Writing activity**  
Separate false alarms and misses, inspect permitted examples and label possible explanations as hypotheses.

**Churn exercise**  
The forest missed five fewer departures than the SVM but generated 17 more false alarms.

**Check your work**  
Counts alone do not reveal why individual predictions failed.

## 5.9 Explainability and Feature Importance

**Concept**  
Explainability investigates how inputs influence a fitted prediction.

**Writing activity**  
Name the interpretation method, dataset and score. Check stability across repeats and related features.

**Churn exercise**  
A proposed permutation check would shuffle contacts and measure how much the chosen score changes.

**Check your work**  
Importance does not show that changing a feature causes churn.

## 5.10 Ablation Study, where applicable

**Concept**  
An ablation removes one component to check its contribution.

**Writing activity**  
Repeat the same evaluation with and without the component. Keep the split, budget and model settings fixed.

**Churn exercise**  
Remove the repeated-contact flag and compare paired macro F1 values on development folds.

**Check your work**  
Label this as a proposed extension until both runs exist.

## 5.11 Comparison with Existing Literature

**Concept**  
Comparison with literature locates your results relative to prior evidence.

**Writing activity**  
Select a verified study and compare population, horizon, split and metric definition before discussing scores.

**Churn exercise**  
A real telecom cohort and a synthetic benchmark may justify a methodological comparison without a numerical ranking.

**Check your work**  
Different study populations prevent a straightforward performance claim.

## 5.12 Interpretation of Findings

**Concept**  
Interpretation explains what the evidence supports and what remains uncertain.

**Writing activity**  
Write an observation, a plausible explanation and a competing explanation or check.

**Churn exercise**  
The forest detected more departures. Its larger number of positive predictions may help explain the recall difference.

**Check your work**  
Keep possible mechanisms separate from demonstrated effects.

## 5.13 Discussion of Research Questions

**Concept**  
The discussion of research questions converts tables into explicit answers.

**Writing activity**  
Repeat each question briefly, answer it with an observed value and name the limitation.

**Churn exercise**  
For the recall question, the forest detected 29 departures on this split. Replication on other data remains necessary.

**Check your work**  
Do not silently replace the original question with an easier one.

## 5.14 Practical Implications

**Concept**  
Practical implications connect model errors to a realistic decision.

**Writing activity**  
Explain who acts on the prediction and what resources each action consumes.

**Churn exercise**  
The forest flags 57 accounts, compared with 35 for the SVM. A team with 40 calls available would need a further prioritization rule.

**Check your work**  
The 40-call limit is an illustrative assumption, not a measured business constraint.

## 5.15 Limitations of Experimental Results

**Concept**  
Result limitations describe where a finding may fail to generalize.

**Writing activity**  
Identify how sampling, measurement or model choice narrows your conclusion.

**Churn exercise**  
The data generator includes a contact threshold, which may affect how useful the engineered flag appears.

**Check your work**  
Avoid presenting synthetic patterns as evidence of actual customer behavior.

## 5.16 Chapter Summary

**Concept**  
The chapter summary ranks the evidence by relevance to the questions.

**Writing activity**  
Report the main result, one trade-off and one important uncertainty.

**Churn exercise**  
The SVM had the highest observed macro F1, while the forest detected the most departures. Both findings concern one split.

**Check your work**  
Do not introduce an unreported experiment in the summary.

##Chapter 6 — Conclusion and Future Work

**What can I conclude, and what should be tested next?**

Answer the original question within the limits of the study. Every recommendation should have a clear connection to the evidence.

### Work through these steps

1. Restate the aim briefly.
2. Match each objective to a finding.
3. Separate contributions from limitations.
4. Propose a realistic next investigation.

**Illustrative passage**

> The strongest observed method depended on whether the priority was macro F1 or churn recall. A later independent cohort would help test whether this trade-off persists.

The first sentence gives a bounded conclusion. The second turns a specific uncertainty into a follow-up study.

**What to produce**

A defensible final answer, objective audit, contributions and a prioritized research plan.

**Before moving on**

Does each conclusion have evidence, a boundary and a feasible follow-up?

## 6.1 Introduction

**Concept**  
The conclusion opening brings readers back to the original decision.

**Writing activity**  
Restate the aim and the setting in two sentences using language from Chapter 1.

**Churn exercise**  
The study assessed next-month departure predictions on fictional customer accounts.

**Check your work**  
Avoid beginning with an unrelated new topic.

## 6.2 Summary of the Research

**Concept**  
A study summary condenses the research path into a short account.

**Writing activity**  
Cover the problem, data, comparison and evaluation without repeating implementation details.

**Churn exercise**  
Four classifiers and a majority check were evaluated on the same 250 synthetic test accounts.

**Check your work**  
Include the study population so the scope stays clear.

## 6.3 Major Findings

**Concept**  
Major findings are the results that most directly answer the questions.

**Writing activity**  
Select two or three findings and point each to its supporting table or figure.

**Churn exercise**  
The SVM reached macro F1 of 0.683. The forest achieved the highest churn recall at 0.460.

**Check your work**  
Avoid claiming statistical significance without an appropriate analysis.

## 6.4 Achievement of Research Objectives

**Concept**  
An objective audit links planned work to completed evidence.

**Writing activity**  
List each objective with a status, supporting output and any unfinished step.

**Churn exercise**  
Comparing classifiers was completed. Evaluating a real customer cohort was outside the demo.

**Check your work**  
Honest partial completion is preferable to unsupported success claims.

## 6.5 Research Contributions

**Concept**  
Contributions describe what the research makes available to others.

**Writing activity**  
Name the artifact or insight, its evidence and who can reuse it.

**Churn exercise**  
The exercise supplies a reproducible generator, shared evaluation protocol and an error comparison.

**Check your work**  
Distinguish original work from the instructor’s starting materials.

## 6.6 Theoretical Implications

**Concept**  
Theoretical implications explain how observations relate to a concept.

**Writing activity**  
Connect one finding to a theory or principle. State whether the design provides a genuine test.

**Churn exercise**  
Different rankings illustrate the distinction between discrimination and threshold-based decisions.

**Check your work**  
Do not claim a new theory from a teaching example.

## 6.7 Practical Implications

**Concept**  
Practical implications translate conclusions into cautious actions.

**Writing activity**  
Identify the decision, required evidence and conditions that must be checked before use.

**Churn exercise**  
A retention team would need to estimate the relative cost of missed cases and unnecessary contacts.

**Check your work**  
Prediction alone cannot demonstrate that outreach improves retention.

## 6.8 Research Limitations

**Concept**  
Research limitations identify remaining threats to the main conclusion.

**Writing activity**  
Prioritize constraints and state which interpretation each affects.

**Churn exercise**  
A synthetic label rule and a single split limit transfer to a changing real customer base.

**Check your work**  
List the implications of each limitation rather than only naming it.

## 6.9 Recommendations

**Concept**  
Recommendations are actions justified by the available evidence.

**Writing activity**  
State the action, audience, reason and a condition for reconsideration.

**Churn exercise**  
Report recall alongside accuracy when missed departures matter to the decision.

**Check your work**  
Do not recommend production deployment from this benchmark.

## 6.10 Future Research Directions

**Concept**  
Future work turns limitations into feasible new experiments.

**Writing activity**  
Specify the new evidence, proposed change, evaluation and criterion for learning something useful.

**Churn exercise**  
Compare the same fixed methods on a permitted later cohort and estimate paired performance differences.

**Check your work**  
Adding a larger model without a research question is insufficient.

## 6.11 Final Conclusion

**Concept**  
The final conclusion is the shortest defensible response to the study aim.

**Writing activity**  
Write one answer, one boundary and one implication. Read it against the original title.

**Churn exercise**  
On these synthetic accounts, the choice of metric changed which model ranked first. Real-world use requires independent evidence.

**Check your work**  
Avoid unsupported claims of universal superiority.

##Publication and viva preparation

**How can I communicate the work and defend my choices?**

Adapt the same evidence to a short paper, a visual presentation and spoken answers. Keep the sample sizes, claims and limitations consistent across formats.

### Work through these steps

1. Choose a central message and audience.
2. Outline the paper and select supporting figures.
3. Build a timed presentation.
4. Practise questions and check every answer against your own evidence.

**Illustrative passage**

> A model can classify most accounts correctly while missing many departures. The SVM confusion matrix shows exactly where those mistakes occur.

The opening gives the audience the main idea. The second sentence identifies the evidence needed to defend it.

**What to produce**

A manuscript outline, a slide storyboard and a rehearsal log.

**Before moving on**

Do the manuscript, slides and spoken answers report the same evidence?

## Paper

**Concept**  
A paper presents one contribution with enough detail to check it.

**Writing activity**  
Outline the title, abstract, introduction, methods, results and discussion. Check venue rules, authorship, citations, disclosure and data availability.

**Churn exercise**  
Lead with the trade-off between overall accuracy and departure detection. Include the baseline and the shared test set.

**Check your work**  
Do not reuse the thesis verbatim without checking the venue and institution’s rules.

## Slides

**Concept**  
Slides turn the argument into a sequence of readable visuals.

**Writing activity**  
Use one slide each for question, gap, data, method, key result and limitation. Add short speaker notes and rehearse to time.

**Churn exercise**  
Place the SVM and forest error counts side by side and explain the cost of extra false alarms.

**Check your work**  
Do not shrink a full notebook table until the audience cannot read it.

**Six-slide rehearsal outline**

1. What problem did you choose, and for whom?
2. What limitation did the literature establish?
3. What do the observations represent?
4. What kept the comparison fair?
5. Which result answers your question, and what trade-off does it reveal?
6. What can you conclude, and what should be tested next?

## Viva notes

**Concept**  
A viva tests ownership of decisions and the ability to reason about alternatives.

**Writing activity**  
Answer each question in your own words, cite an output, acknowledge a limit and propose a check. Record one weak point per rehearsal.

**Churn exercise**  
Why did you use macro F1? It gives the two classes equal weight. I also examined recall to isolate missed departures.

**Check your work**  
Do not memorize an answer that contradicts the experiment you actually ran.

### Viva practice • synthetic churn project

Try answering each question before reading the suggested reasoning. Adapt answers to your actual implementation.

**1. What is the outcome?**  
A binary indicator of departure in the next month.

**2. What does one row represent?**  
One fictional customer at the prediction date.

**3. What is the research question?**  
How do fixed classifiers compare on unseen customers under the same protocol?

**4. Why use synthetic data?**  
It lets us check the pipeline without exposing private records.

**5. Can this study establish causality?**  
No. It compares predictions without randomizing any intervention.

**6. What determines the generated label?**  
A probability derived from age of the account, contacts and fee, followed by a random draw.

**7. Why set a seed?**  
It lets others reproduce the generated data and split with matching software.

**8. Why stratify?**  
To keep class proportions similar across the two partitions.

**9. What if customers repeat?**  
Keep all rows for each customer together when testing generalization to new people.

**10. What would leak the target?**  
A cancellation confirmation recorded after prediction.

**11. What happens to missing values?**  
The example checks for them and stops. Real data needs a documented training-only policy.

**12. Why create a contact flag?**  
It represents a possible threshold effect. Test its value by removing it under the same protocol.

**13. Why scale?**  
Distance-based kernels are sensitive to feature ranges. Fit the scaler on training data.

**14. Why a majority baseline?**  
It shows the accuracy possible without learning any feature relationship.

**15. Why logistic regression?**  
It supplies a simple linear model of the log odds.

**16. What controls tree complexity?**  
Here the depth is capped at four.

**17. Why a forest?**  
Averaging randomized trees can reduce variance. It may still perform worse.

**18. How does the SVM rank examples?**  
The signed decision score measures position relative to the boundary.

**19. How would you tune?**  
Use folds within training data and freeze choices before final testing.

**20. How do you read the matrix?**  
Rows are actual labels, columns are predictions, ordered retained then churned.

**21. What is a false negative?**  
A customer who leaves despite being predicted to stay.

**22. What is precision?**  
The share of predicted departures that really depart.

**23. What is recall?**  
The share of actual departures detected.

**24. Why macro F1?**  
It averages the class-specific F1 values with equal class weights.

**25. Why can accuracy mislead?**  
A majority prediction can be correct often yet miss all departures.

**26. What does ROC AUC summarize?**  
How well the score ranks positive cases above negative cases across thresholds.

**27. Why might metrics disagree?**  
Ranking and decisions at one threshold measure different properties.

**28. How should a threshold be selected?**  
Specify error costs and compare thresholds on validation data.

**29. How uncertain is the comparison?**  
One split is insufficient. Estimate paired differences over repeats or bootstrap held-out customers.

**30. What is the next study?**  
Predefine the protocol and validate on a permitted later cohort before discussing real-world use.

## Final submission check

- [ ] I wrote the text independently and identified assistance according to my institution’s policy.
- [ ] I verified the original sources, figure captions and numbers.
- [ ] I distinguished design assumptions, hypotheses, teaching examples and measured results.
- [ ] I reported negative results, omitted analyses and limitations honestly.
- [ ] I reviewed my export for private information, hidden outputs and credentials.
- [ ] I can explain the main design choices without reading a script.

