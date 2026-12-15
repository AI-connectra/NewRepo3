"""Regenerate the teaching notebook with actual Python output. Run from the app root."""
import json, io, contextlib
from pathlib import Path
cells = []
scope = {}
def step(title, text, code):
    cells.append(dict(cell_type='markdown', id=f'note-{len(cells)}',metadata={},source=f'## {title}\n{text}'))
    buf = io.StringIO()
    with contextlib.redirect_stdout(buf):
        exec(code,scope)
    print(buf.getvalue())
    outputs=[dict(output_type='stream', name='stdout',text=buf.getvalue())]
    if 'chart' in scope:
        outputs.append(dict(output_type='display_data',metadata={},data={'image/png':scope['chart']}))
    cells.append(dict(cell_type='code', id=f'code-{len(cells)}',metadata={},source=code,outputs=outputs,execution_count=len(cells)//2+1))

step('Comparative Analysis of Machine Learning Algorithms for Customer Churn Prediction',
'CC0 synthetic exercise. One row per fictional customer. Predict departure in the next month from prior account age, support contacts in the last quarter and monthly fee in arbitrary units. No real customer data. Run in order with NumPy, pandas, Matplotlib and scikit-learn.',"""import numpy as np, pandas as pd, sklearn, matplotlib, matplotlib.pyplot as plt
from sklearn.model_selection import train_test_split
print(np.__version__,pd.__version__,sklearn.__version__,matplotlib.__version__)
seed = 42
rng = np.random.default_rng(seed)
df = pd.DataFrame(dict(months=rng.integers(1,73,1000), contacts=rng.poisson(2,1000), fee=rng.uniform(10,100,1000)))
logit = -2 - .025*df.months + .42*df.contacts + .014*df.fee + .7*(df.contacts>=4)
y = rng.binomial(1,1/(1+np.exp(-logit)))
assert not df.isna().any().any() and df.index.is_unique
train, test, a, b = train_test_split(df,y,stratify=y,test_size=.25,random_state=seed)
assert set(train.index).isdisjoint(test.index)
print(train.describe().round(2).to_string())
print('Training counts [retained, churned]',np.bincount(a))""")
step('Fit a fixed comparison',
'Use the same split and features throughout. The contact flag encodes repeated calls. Fit scaling only on training rows. Macro F1 gives each class equal weight. Compare the majority check and logistic baseline with three fixed candidates. No test-set tuning.',"""from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.dummy import DummyClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.tree import DecisionTreeClassifier
from sklearn.ensemble import RandomForestClassifier
from sklearn.svm import SVC
from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score, confusion_matrix, roc_curve, roc_auc_score
def features(x):
    return x.assign(repeated=(x.contacts>=4).astype(int))
models = {'Majority':DummyClassifier(strategy='most_frequent'), 'Logistic':LogisticRegression(), 'Tree':DecisionTreeClassifier(max_depth=4,random_state=seed), 'Forest':RandomForestClassifier(n_estimators=100,random_state=seed),'SVM':SVC()}
rows, curves = [], {}
for name, model in models.items():
    pipe = make_pipeline(StandardScaler(),model).fit(features(train),a)
    pred = pipe.predict(features(test))
    score = pipe.decision_function(features(test)) if hasattr(pipe,'decision_function') else pipe.predict_proba(features(test))[:,1]
    if name == 'Logistic':
        probabilities = pipe.predict_proba(features(test))[:,1]
    cm = confusion_matrix(b,pred,labels=[0,1])
    assert cm.sum()==len(b)
    print(name, '[[TN, FP], [FN, TP]]',cm.tolist())
    rows.append([name, accuracy_score(b,pred),precision_score(b,pred,zero_division=0),recall_score(b,pred),f1_score(b,pred,average='macro'),roc_auc_score(b,score)])
    curves[name]=roc_curve(b,score)[:2]
print(pd.DataFrame(rows,columns=['Model','Accuracy','Precision','Recall','Macro F1','ROC AUC']).round(3).to_string(index=False))
print('Precision set to zero when there are no positive predictions.')""")
step('Inspect ranking and errors','Read the axes before interpreting curves. Compare missed churners with false alarms. Does the ordering by AUC match macro F1? Repeat with grouped validation if a customer appears twice. One synthetic split cannot establish superiority.',"""import io, base64
fig, ax = plt.subplots(figsize=(6,4))
for name,(x,y_rate) in curves.items():
    ax.plot(x,y_rate,label=name)
ax.set(xlabel='False positive rate',ylabel='True positive rate',title='Synthetic churn • held-out ROC')
ax.legend()
fig.tight_layout()
buf = io.BytesIO()
fig.savefig(buf,format='png')
chart = base64.b64encode(buf.getvalue()).decode()
plt.show()""")
Path('public/churn-lab.ipynb').write_text(json.dumps(dict(nbformat=4,nbformat_minor=5,metadata={'kernelspec':dict(name='python3',display_name='Python 3',language='python')},cells=cells),ensure_ascii=False,indent=1))

Path('content/churn-scores.json').write_text(json.dumps(list(zip(scope['b'].tolist(),scope['probabilities'].tolist()))))
