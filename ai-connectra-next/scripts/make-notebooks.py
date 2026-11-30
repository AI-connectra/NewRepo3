"""Build reproducible method exercises and regenerate the project starter notebooks.
Generation uses the included teaching data and licensed, attributed project tables.
Run with --test to execute each distinct method example before writing notebooks.
"""
import json,sys,contextlib,io,hashlib
from pathlib import Path
root=Path(__file__).resolve().parents[1]; out=root/'public/notebooks'; project_out=root/'content/notebooks/projects'; project_out.mkdir(parents=True,exist_ok=True)
common='import numpy as np\nimport sklearn\nfrom sklearn.model_selection import train_test_split\nrng = np.random.default_rng(42)\nprint("NumPy", np.__version__, "scikit-learn", sklearn.__version__)\n'
codes={
'regression':'''from sklearn.datasets import make_regression
from sklearn.dummy import DummyRegressor
from sklearn.linear_model import Ridge
from sklearn.metrics import mean_absolute_error, mean_squared_error
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
X, y = make_regression(n_samples=240, n_features=5, noise=15, random_state=42)
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=.25, random_state=42)
for name, model in [('constant', DummyRegressor()), ('ridge', make_pipeline(StandardScaler(), Ridge(alpha=1)))]:
    model.fit(X_train, y_train)
    pred = model.predict(X_test)
    print(name, 'MAE', round(mean_absolute_error(y_test,pred),3), 'RMSE', round(mean_squared_error(y_test,pred)**.5,3))
''',
'classification':'''from sklearn.datasets import make_classification
from sklearn.dummy import DummyClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import balanced_accuracy_score, f1_score, confusion_matrix
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
X,y=make_classification(n_samples=360,n_features=8,n_informative=4,weights=[.7,.3],random_state=42)
X_train,X_test,y_train,y_test=train_test_split(X,y,test_size=.25,stratify=y,random_state=42)
for name,model in [('majority',DummyClassifier(strategy='most_frequent')),('logistic',make_pipeline(StandardScaler(),LogisticRegression(max_iter=500)))]:
    model.fit(X_train,y_train); pred=model.predict(X_test)
    print(name,'balanced accuracy',round(balanced_accuracy_score(y_test,pred),3),'macro F1',round(f1_score(y_test,pred,average='macro'),3))
    print(confusion_matrix(y_test,pred))
''',
'forecasting':'''from sklearn.linear_model import Ridge
from sklearn.metrics import mean_absolute_error
# A synthetic seasonal signal; one-step ahead only. No future values in features.
t=np.arange(300); y=10+2*np.sin(2*np.pi*t/24)+.01*t+rng.normal(0,.4,len(t))
lag=24; indices=np.arange(lag,len(y)); X=np.column_stack([y[indices-1],y[indices-24],np.sin(2*np.pi*indices/24),np.cos(2*np.pi*indices/24)])
target=y[indices]; cut=int(.75*len(indices)); X_train,X_test=X[:cut],X[cut:]; y_train,y_test=target[:cut],target[cut:]
model=Ridge(alpha=1).fit(X_train,y_train)
for name,pred in [('persistence',X_test[:,0]),('seasonal naive',X_test[:,1]),('ridge',model.predict(X_test))]:
    print(name,'MAE',round(mean_absolute_error(y_test,pred),3))
''',
'vision':'''from sklearn.datasets import load_digits
from sklearn.dummy import DummyClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import f1_score, confusion_matrix
# Built-in teaching images, not a substitute for your domain dataset.
d=load_digits(); X=d.images.reshape(len(d.images),-1)/16; y=d.target
X_train,X_test,y_train,y_test=train_test_split(X,y,test_size=.25,random_state=42,stratify=y)
for name,model in [('majority',DummyClassifier(strategy='most_frequent')),('pixel logistic',LogisticRegression(max_iter=1000))]:
    model.fit(X_train,y_train); pred=model.predict(X_test)
    print(name,'macro F1',round(f1_score(y_test,pred,average='macro'),3))
    print(confusion_matrix(y_test,pred))
''',
'retrieval':'''from sklearn.datasets import load_digits
from sklearn.metrics.pairwise import cosine_similarity
# Disjoint gallery and queries; relevance means same class, not identical object.
d=load_digits(); gallery,queries,gy,qy=train_test_split(d.data,d.target,test_size=.25,random_state=42,stratify=d.target)
scores=cosine_similarity(queries,gallery); ranks=np.argsort(-scores,axis=1,kind='stable')[:,:10]; relevant=(gy[ranks]==qy[:,None]);
precision=relevant.mean(axis=1); recall=relevant.sum(axis=1)/np.array([(gy==q).sum() for q in qy]);
print('Precision@10',round(precision.mean(),3),'Recall@10',round(recall.mean(),3))
''',
'ranking':'''from sklearn.metrics import ndcg_score
# Synthetic graded relevance for four independent held-out queries.
rel=np.array([[3,0,1,2],[0,2,1,3],[2,1,0,3],[1,2,3,0]])
base=np.tile([.4,.3,.2,.1],(4,1)); candidate=np.array([[.9,.1,.3,.5],[.1,.7,.4,.8],[.6,.3,.2,.9],[.4,.7,.9,.1]])
print('Baseline nDCG@3',round(ndcg_score(rel,base,k=3),3))
print('Candidate nDCG@3',round(ndcg_score(rel,candidate,k=3),3))
# The scores above are constructed for teaching, not a trained model.
''',
'anomaly':'''from sklearn.ensemble import IsolationForest
from sklearn.metrics import average_precision_score
normal_train=rng.normal(0,1,(180,3)); normal_test=rng.normal(0,1,(70,3)); abnormal=rng.normal(3,1,(15,3))
X_test=np.vstack([normal_test,abnormal]); y_test=np.r_[np.zeros(len(normal_test)),np.ones(len(abnormal))]
model=IsolationForest(random_state=42,contamination=.05).fit(normal_train)
for name,scores in [('distance',np.linalg.norm(X_test-normal_train.mean(axis=0),axis=1)),('isolation forest',-model.score_samples(X_test))]:
    print(name,'average precision',round(average_precision_score(y_test,scores),3))
''',
'control':'''# Toy simulation only. Never connect this example to physical equipment.
# x[k+1] = 0.8*x[k] + u[k] + disturbance[k], with bounded u.
disturbances=[np.random.default_rng(seed).normal(0,.15,100) for seed in [101,102,103]]
def simulate(policy,noise):
    x=0.; cost=0.; violations=0
    for w in noise:
        u=float(np.clip(policy(x),-.5,.5)); x=.8*x+u+w
        cost+=x*x+.1*u*u; violations+=int(abs(x)>1)
    return cost,violations
for name,policy in [('zero input',lambda x:0),('bounded feedback',lambda x:-.4*x)]:
    results=np.array([simulate(policy,w) for w in disturbances]); print(name,'mean cost',round(results[:,0].mean(),3),'violations',int(results[:,1].sum()))
''',
'audio':'''from sklearn.linear_model import LogisticRegression
from sklearn.metrics import f1_score
# Simulated tones with noise; this is not speech or real acoustic evidence.
sr=8000; t=np.arange(800)/sr; y=np.repeat([0,1],100); signals=np.array([np.sin(2*np.pi*(440 if c==0 else 880)*t+rng.uniform(0,6.28))+rng.normal(0,.4,len(t)) for c in y]);
X=np.abs(np.fft.rfft(signals,axis=1)); X=X/np.maximum(X.sum(axis=1,keepdims=True),1e-12)
X_train,X_test,y_train,y_test=train_test_split(X,y,test_size=.25,stratify=y,random_state=42)
model=LogisticRegression(max_iter=500).fit(X_train,y_train)
print('Synthetic tone macro F1',round(f1_score(y_test,model.predict(X_test),average='macro'),3))
''',
 'text':'''from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import make_pipeline
from sklearn.metrics import f1_score
# Tiny original synthetic messages; no personal information.
train=['cannot log in','password reset needed','account locked','login failed','invoice due','payment receipt','billing charge','refund payment']; labels=[0,0,0,0,1,1,1,1]
test=['reset login password','locked account','payment invoice','billing refund']; truth=[0,0,1,1]
model=make_pipeline(TfidfVectorizer(),LogisticRegression()).fit(train,labels)
print('Teaching macro F1',round(f1_score(truth,model.predict(test),average='macro'),3))
print('Predictions',model.predict(test))
''',
'generation':'''# Original synthetic test rows generated under explicit schema constraints.
# This is a deterministic rule baseline, not a learned generative model.
n=100; qty=rng.integers(1,11,n); unit_price=rng.integers(100,1001,n); total=qty*unit_price
rows=np.column_stack([qty,unit_price,total]); valid=(rows[:,0]>=1)&(rows[:,0]<=10)&(rows[:,2]==rows[:,0]*rows[:,1]);
print('Valid row fraction',valid.mean(),'rows',len(rows)); print(rows[:5]); assert valid.all()
''',
'causal':'''# Randomized synthetic experiment with a known effect; no observational identification claim.
n=1000; treatment=rng.binomial(1,.5,n); covariate=rng.normal(size=n); outcome=2*treatment+covariate+rng.normal(size=n)
a=outcome[treatment==1]; b=outcome[treatment==0]; estimate=a.mean()-b.mean(); se=np.sqrt(a.var(ddof=1)/len(a)+b.var(ddof=1)/len(b))
print('Estimated effect',round(estimate,3),'approximate 95% interval',np.round([estimate-1.96*se,estimate+1.96*se],3),'true synthetic effect: 2')
''',
'clustering':'''from sklearn.datasets import make_blobs
from sklearn.cluster import KMeans
from sklearn.metrics import silhouette_score
X,_=make_blobs(n_samples=300,centers=3,random_state=42)
train,test=train_test_split(X,test_size=.3,random_state=42)
model=KMeans(n_clusters=3,n_init=10,random_state=42).fit(train)
labels=model.predict(test)
print('Held-out silhouette',round(silhouette_score(test,labels),3))
# Cluster labels are arbitrary and do not establish actual population categories.
'''}
def md(s):return {'cell_type':'markdown','metadata':{},'source':s.splitlines(keepends=True)}
def code(s):return {'cell_type':'code','metadata':{},'execution_count':None,'outputs':[],'source':s.splitlines(keepends=True)}
def write(path,cells):
 for i,c in enumerate(cells):c['id']=hashlib.sha256(f'{path.name}:{i}'.encode()).hexdigest()[:12]
 n={'cells':cells,'metadata':{'kernelspec':{'display_name':'Python 3','language':'python','name':'python3'},'language_info':{'name':'python','version':'3'}},'nbformat':4,'nbformat_minor':5};path.write_text(json.dumps(n,indent=1,ensure_ascii=False)+'\n')
results={}
for family,example in codes.items():
 if '--test' in sys.argv:
  with contextlib.redirect_stdout(io.StringIO()) as stream:exec(compile(common+example,family+'.py','exec'),{})
  results[family]=stream.getvalue().strip();print('PASS',family)
 write(out/(family+'.ipynb'),[md(f'# {family.title()} practice\n\nSelf-contained method exercise using synthetic data or a bundled teaching dataset. It does not establish project results. Install the packages in requirements.txt in a Python environment. Fixed settings are for demonstration, not tuned on test data.'),code(common),code(example),md('## Reflect\nExplain the baseline, metrics, data split and limitations. Replace the teaching inputs with permitted domain data and design an appropriate validation split before conducting an actual study.')])
(root/'content/notebooks/methods.json').write_text(json.dumps({f:json.loads((out/(f+'.ipynb')).read_text()) for f in codes},ensure_ascii=False,indent=1)+'\n')
from subprocess import run
run([sys.executable, str(root/'scripts/curriculum/build.py')],check=True)
if results: run([sys.executable,str(root/'scripts/curriculum/verify.py'),'--report'],check=True)
