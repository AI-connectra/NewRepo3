"""Executable notebook cells. Each notebook contains its data contract and an offline fixture."""
SETUP = '''from pathlib import Path
import os
import numpy as np
import pandas as pd
from sklearn.metrics import mean_absolute_error, mean_squared_error, f1_score
from sklearn.model_selection import GroupShuffleSplit
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import Ridge, LogisticRegression

rng = np.random.default_rng(42)
# To run on your observations, set this to a CSV using the exact column names below.
input_csv = os.environ.get("CONNECTRA_INPUT_CSV", "")
'''

LOAD = '''required_columns = list(frame.columns)
if input_csv:
    frame = pd.read_csv(input_csv)
    missing = set(required_columns) - set(frame)
    if missing:
        raise ValueError(f"Missing fields: {sorted(missing)}")
    frame = frame[required_columns].copy()
if frame.empty or frame.isna().any().any():
    raise ValueError("Use complete records and document exclusions before this starter.")
original_input = frame.copy()
print("Data:", input_csv or "embedded synthetic practice sample", "| records:", len(frame))
print(frame.head().to_string(index=False))
# Save the embedded data for inspection or as a template for your own local CSV:
# frame.to_csv("practice-input.csv", index=False)
'''
GROUP = '''if frame[group].nunique() < 2:
    raise ValueError(f"At least two independent {group} groups are required.")
splitter = GroupShuffleSplit(n_splits=1, test_size=0.25, random_state=42)
train_idx, test_idx = next(splitter.split(frame, groups=frame[group]))
train, test = frame.iloc[train_idx], frame.iloc[test_idx]
assert set(train[group]).isdisjoint(test[group])
'''
TABLE = '''# Numerical values are illustrative. Their ranges and dependence have no empirical interpretation.
n = 160
features = rng.uniform(0.1, 1.0, (n, len(inputs)))
frame = pd.DataFrame(features, columns=inputs)
frame[group] = np.repeat(np.arange(20), 8)
signal = 0.7 * features[:, 0] - 0.25 * features[:, 1] + rng.normal(0, 0.11, n)
'''
REG_DATA = TABLE + '''frame[target] = 2 + signal
'''
REG_MODEL = GROUP + '''model = make_pipeline(StandardScaler(), Ridge(alpha=1)).fit(train[inputs], train[target])
for label, pred in [("training mean", np.repeat(train[target].mean(), len(test))),
                    ("ridge", model.predict(test[inputs]))]:
    print(label, {"MAE": mean_absolute_error(test[target], pred),
                  "RMSE": np.sqrt(mean_squared_error(test[target], pred))})
'''
CLASS_DATA = TABLE + '''categories = target.split(",")
frame["observed_class"] = np.asarray(categories)[np.digitize(signal,
    np.quantile(signal, np.arange(1, len(categories)) / len(categories)))]
'''
CLASS_MODEL = GROUP + '''labels = target.split(",")
if not set(frame.observed_class).issubset(labels) or train.observed_class.nunique() < 2:
    raise ValueError("Check the defined class vocabulary and training coverage.")
model = make_pipeline(StandardScaler(), LogisticRegression(max_iter=400)).fit(train[inputs], train.observed_class)
for label, pred in [("most frequent", np.repeat(train.observed_class.mode()[0], len(test))),
                    ("feature classifier", model.predict(test[inputs]))]:
    print(label, "macro F1", f1_score(test.observed_class, pred, labels=labels, average="macro", zero_division=0))
print(pd.crosstab(test.observed_class, model.predict(test[inputs])))
'''
ANOM_MODEL = GROUP + '''from sklearn.ensemble import IsolationForest
from sklearn.metrics import average_precision_score
normal, event = target.split(",")
reference = train[train.observed_class == normal]
if reference.empty or set(test.observed_class) != {normal, event}:
    raise ValueError("Provide normal training examples and both classes in the held-out set.")
detector = make_pipeline(StandardScaler(), IsolationForest(random_state=42)).fit(reference[inputs])
scores = -detector.decision_function(test[inputs])
print("Review prevalence", (test.observed_class == event).mean())
print("Average precision", average_precision_score(test.observed_class == event, scores))
'''
TIME_DATA = '''t = np.tile(np.arange(96), 2)
frame = pd.DataFrame({group: np.repeat(["series-A","series-B"],96),
                      "timestamp": np.tile(pd.date_range("2024-01-01", periods=96, freq="h"),2)})
for i, col in enumerate(inputs):
    frame[col] = np.sin(t / (4 + i)) + rng.normal(0, .12, len(t))
frame[target] = 5 + np.sin(2*np.pi*t/24) + 0.4 * frame[inputs[0]] + rng.normal(0,.15,len(t))
'''
SOLAR_DATA = '''t = np.tile(np.arange(168), 2)
frame = pd.DataFrame({group: np.repeat(["array-A","array-B"],168),
                      "timestamp": np.tile(pd.date_range("2024-06-01", periods=168, freq="h"),2)})
sun = np.maximum(0, np.sin(np.pi * ((t % 24)-6)/12))
frame[inputs[0]] = 850 * sun * rng.uniform(.65, 1, len(t))
frame[inputs[1]] = 17 + 10 * sun
frame[target] = np.maximum(0, 0.012 * frame[inputs[0]] * (1 - .003 * (frame[inputs[1]]-25)))
'''
TIME_MODEL = '''frame["timestamp"] = pd.to_datetime(frame.timestamp)
parts = []
for series_id, series in frame.groupby(group):
    series = series.sort_values("timestamp").copy()
    intervals = series.timestamp.diff().dropna()
    if len(series) < 32 or intervals.nunique() != 1 or intervals.iloc[0] <= pd.Timedelta(0):
        raise ValueError("Use at least 32 equally spaced, unique observations per series.")
    series["prior"] = series[target].shift(1)
    series["seasonal"] = series[target].shift(24)
    for col in inputs:
        series["prior_" + col] = series[col].shift(1)
    parts.append(series.dropna())
design = pd.concat(parts)
times = np.sort(design.timestamp.unique())
cut = times[int(.75 * len(times))]
train, test = design[design.timestamp < cut], design[design.timestamp >= cut]
cols = ["prior", "seasonal"] + ["prior_" + col for col in inputs]
model = make_pipeline(StandardScaler(), Ridge()).fit(train[cols],train[target])
base_mae = mean_absolute_error(test[target],test.prior)
for name, pred in [("persistence",test.prior),("24-step lag",test.seasonal),("ridge",model.predict(test[cols]))]:
    mae = mean_absolute_error(test[target],pred)
    print(name,"MAE",mae,"RMSE",np.sqrt(mean_squared_error(test[target],pred)),
          "skill vs persistence",1-mae/base_mae if base_mae else float("nan"))
predictions = test[[group,"timestamp",target]].assign(predicted=model.predict(test[cols]))
print(predictions.head().to_string(index=False))
# predictions.plot(x="timestamp", y=[target,"predicted"])
'''
CONCRETE_DATA = '''# Seven mix ingredients are kg/m³; curing age is in days and strength is in MPa.
# Fixture values exercise the pipeline only. They are not a strength correlation for engineering use.
mixes = rng.uniform([230,0,0,145,0,870,620], [450,140,110,215,14,1120,880], (40,7))
frame = pd.DataFrame(np.repeat(mixes, 4, axis=0),columns=inputs[:-1])
frame["age_days"] = np.tile([7,14,28,90],len(mixes))
frame[group] = np.repeat(np.arange(len(mixes)),4)
frame[target] = 8 + .06*frame.cement - .045*frame.water + 4*np.log1p(frame.age_days) + rng.normal(0,2,len(frame))
# Optional: set CONNECTRA_UCI_CONCRETE=1 to use Yeh's published table instead.
# Requires internet and: pip install ucimlrepo
if os.environ.get("CONNECTRA_UCI_CONCRETE") == "1" and not input_csv:
    from ucimlrepo import fetch_ucirepo
    raw = fetch_ucirepo(id=165).data
    frame = raw.features.copy()
    # UCI documents the ingredient and age fields in this order.
    if frame.shape != (1030,8):
        raise ValueError("Unexpected UCI dataset release; check column order and units.")
    frame.columns = inputs
    frame[target] = raw.targets.iloc[:,0].to_numpy()
    frame[group] = pd.util.hash_pandas_object(frame[inputs[:-1]], index=False).astype(str)
'''
CONCRETE_MODEL = '''from sklearn.metrics import r2_score
# Always derive groups from the seven ingredients, including when reading a local CSV.
frame[group] = pd.util.hash_pandas_object(frame[inputs[:-1]],index=False).astype(str)
''' + REG_MODEL + '''prediction = model.predict(test[inputs])
errors = test[["age_days",target]].copy()
errors["predicted_mpa"] = prediction
errors["absolute_error_mpa"] = (errors[target]-prediction).abs()
print("Held-out R²", r2_score(test[target], prediction))
print(errors.groupby("age_days").absolute_error_mpa.mean().head(12))
# errors.plot.scatter(x=target,y="predicted_mpa")
'''
MASK_DATA = '''# Long-form pixel table: a reference annotation and an independent candidate mask.
n = 16
y,x = np.indices((n,n))
rows = []
for case in range(8):
    center = 5 + case % 5
    truth = ((x-center)**2 + (y-8)**2 < 10)
    estimate = ((x-center-1)**2 + (y-8)**2 < 12)
    rows.extend((case, f"{inputs[0]}-{case}", int(j), int(i), int(truth[i,j]), int(estimate[i,j]))
                for i,j in np.ndindex(n,n))
frame = pd.DataFrame(rows, columns=[group,inputs[0],"x","y",target,"predicted_mask"])
'''
MASK_MODEL = '''if frame.duplicated([group,inputs[0],"x","y"]).any():
    raise ValueError("Duplicate pixel coordinates.")
if not set(frame[target]).union(frame.predicted_mask).issubset({0,1}):
    raise ValueError("Expected binary masks.")
def overlap(a,b):
    union = (a|b).sum()
    return (a&b).sum()/union if union else np.nan
scores=[]
for unit, pixels in frame.groupby(group):
    truth=pixels[target].astype(bool)
    scores.append([unit, overlap(truth, np.zeros(len(pixels),dtype=bool)),overlap(truth,pixels.predicted_mask.astype(bool))])
scores=pd.DataFrame(scores, columns=[group,"empty_mask_iou","candidate_iou"])
print(scores.to_string(index=False))
print("Mean group IoU (empty unions excluded)", scores.iloc[:,1:].mean().to_dict())
'''
BOX_DATA = '''rows=[]
for unit in range(16):
    x,y=rng.integers(0,45,2)
    w,h=rng.integers(10,24,2)
    rows.append([unit, f"{inputs[0]}-{unit}", target, x,y,x+w,y+h, x+2,y-1,x+w+1,y+h+2])
frame=pd.DataFrame(rows,columns=[group,inputs[0],"object","x1","y1","x2","y2","px1","py1","px2","py2"])
'''
BOX_MODEL = '''# One matched object per row. This tests localization, not missed/extra detections or mAP.
for prefix in ("","p"):
    if (frame[prefix+"x2"]<=frame[prefix+"x1"]).any() or (frame[prefix+"y2"]<=frame[prefix+"y1"]).any():
        raise ValueError("Box corners must have positive width and height.")
w=(np.minimum(frame.x2,frame.px2)-np.maximum(frame.x1,frame.px1)).clip(lower=0)
h=(np.minimum(frame.y2,frame.py2)-np.maximum(frame.y1,frame.py1)).clip(lower=0)
area=(frame.x2-frame.x1)*(frame.y2-frame.y1)
p_area=(frame.px2-frame.px1)*(frame.py2-frame.py1)
iou=w*h/(area+p_area-w*h)
print("Per-group matched-box IoU", iou.groupby(frame[group]).mean().to_dict())
print("Matched boxes with IoU ≥ 0.5", (iou>=.5).mean())
'''
POLICY_DATA = '''rows=[]
for scenario in range(20):
    observations=rng.uniform(.2,1,(8,len(inputs)))
    for step, values in enumerate(observations):
        # Fixed and responsive actions replay identical toy disturbances in this offline comparison.
        for policy, action in [("fixed",.4),("responsive",.7*values[0])]:
            cost=(action-values[0])**2+.03*action**2
            rows.append([scenario,step,*values,policy,cost])
frame=pd.DataFrame(rows,columns=[group,"step",*inputs,"policy",target])
'''
POLICY_MODEL = '''if frame.duplicated([group,"step","policy"]).any():
    raise ValueError("Duplicate decisions in policy replay.")
if (frame.groupby([group,"step"])[inputs].nunique()>1).any().any():
    raise ValueError("Policies must face the same observations in each paired case.")
paired=frame.pivot(index=[group,"step"],columns="policy",values=target)
if set(paired.columns)!={"fixed","responsive"} or paired.isna().any().any():
    raise ValueError("Each scenario and step needs both policies.")
by_case=paired.groupby(level=0).mean()
delta=by_case.responsive-by_case.fixed
print("Mean cost by policy", by_case.mean().to_dict())
print("Paired change (lower is better)",delta.mean(),"scenarios improved",int((delta<0).sum()))
'''
RANK_DATA = '''rows=[]
for query in range(18):
    for item in range(6):
        relevance = int((item+query)%4)
        rows.append((query,f"{inputs[0]}-{item}",relevance,rng.normal(),relevance+rng.normal()))
frame=pd.DataFrame(rows,columns=[group,inputs[0],target,"baseline_score","candidate_score"])
'''
RANK_MODEL = '''from sklearn.metrics import ndcg_score
if frame.duplicated([group,inputs[0]]).any() or (frame[target]<0).any():
    raise ValueError("Each query needs unique candidates and non-negative judged relevance.")
for score in ["baseline_score","candidate_score"]:
    values=[ndcg_score([q[target].to_numpy()], [q[score].to_numpy()], k=3)
            for _,q in frame.groupby(group) if len(q)>=2 and q[target].sum()>0]
    if not values: raise ValueError("No queries with judged relevant candidates.")
    print(score,"mean nDCG@3",np.mean(values),"queries",len(values))
'''
RETRIEVE_DATA = '''rows=[]
for unit in range(6):
    for i, phrase in enumerate(inputs):
        rows.append((unit, f"{unit}-{i}", phrase, f"Record {unit} documents {phrase} in section {i+1}."))
frame=pd.DataFrame(rows, columns=[group,"passage_id","query",target])
'''
RETRIEVE_MODEL = '''from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
hits=[]
for unit, records in frame.groupby(group):
    if records.passage_id.duplicated().any(): raise ValueError("Use unique passage IDs per document.")
    # Gold source = passage_id on the query row. Supply independently worded questions for a real test.
    index=TfidfVectorizer(ngram_range=(1,2))
    corpus=index.fit_transform(records[target])
    ranks=np.argsort(-cosine_similarity(index.transform(records["query"]),corpus),axis=1,kind="stable")
    results=np.array([np.where(order==i)[0][0]+1 for i,order in enumerate(ranks)])
    hits.extend(results)
print("Source hit@1",np.mean(np.asarray(hits)==1),"MRR",np.mean(1/np.asarray(hits)))
'''
TEXT_DATA = '''labels=target.split(",")
rows=[(unit,f"Example {unit} {phrase}",labels[j]) for unit in range(18) for j,phrase in enumerate(inputs)]
frame=pd.DataFrame(rows,columns=[group,"text","label"])
'''
TEXT_MODEL = GROUP + '''from sklearn.feature_extraction.text import TfidfVectorizer
model=make_pipeline(TfidfVectorizer(), LogisticRegression(max_iter=400)).fit(train.text,train.label)
print("Majority F1",f1_score(test.label,np.repeat(train.label.mode()[0],len(test)),average="macro"))
print("Text classifier F1",f1_score(test.label,model.predict(test.text),average="macro"))
'''
EXTRACT_DATA = '''rows=[]
for unit in range(16):
    for i,field in enumerate(inputs):
        value=f"example-{unit}-{i}"
        rows.append([unit, field, f"record {unit} | {field}={value} | end", value])
frame=pd.DataFrame(rows,columns=[group,"field","document",target])
'''
EXTRACT_MODEL = '''import re
def extract(row):
    match=re.search(r"(?:^|\\|)\\s*"+re.escape(row["field"])+r"\\s*=\\s*([^|]+)",row["document"])
    return match.group(1).strip() if match else ""
result=frame.apply(extract,axis=1)
print("Field-level exact match",(result==frame[target].astype(str)).groupby(frame.field).mean().to_dict())
print("Unmatched fields",int((result=="").sum()))
'''
CLUSTER_DATA=TABLE
CLUSTER_MODEL=GROUP + '''from sklearn.cluster import KMeans
from sklearn.metrics import silhouette_score
model=make_pipeline(StandardScaler(),KMeans(n_clusters=3,n_init=10,random_state=42)).fit(train[inputs])
labels=model.predict(test[inputs])
print("Held-out silhouettes",silhouette_score(model[0].transform(test[inputs]),labels))
print(pd.DataFrame(test[inputs]).assign(segment=labels).groupby("segment").mean())
'''
CAL_DATA = '''n=120
p=rng.uniform(.05,.95,n)
frame=pd.DataFrame({group:np.arange(n),inputs[0]:p,inputs[1]:rng.binomial(1,p)})
'''
CAL_MODEL = '''from sklearn.metrics import brier_score_loss
p=frame[inputs[0]]
y=frame[inputs[1]]
if not p.between(0,1).all() or not set(y).issubset({0,1}): raise ValueError("Probabilities and binary outcomes required.")
print("Brier score", brier_score_loss(y,p))
print(frame.groupby(pd.cut(p,[0,.25,.5,.75,1],include_lowest=True),observed=True)[inputs].mean())
'''
CAUSAL_DATA = '''n=160
assigned=rng.binomial(1,.5,n)
response=rng.binomial(1,.3+.08*assigned)
frame=pd.DataFrame({group:np.arange(n),inputs[0]:assigned,inputs[1]:response})
'''
CAUSAL_MODEL = '''if frame[group].duplicated().any():raise ValueError("Use one row per randomized unit.")
control=frame.loc[frame[inputs[0]]==0,inputs[1]]
treated=frame.loc[frame[inputs[0]]==1,inputs[1]]
if min(len(control),len(treated))<2:raise ValueError("Both assignment arms need observations.")
effect=treated.mean()-control.mean()
se=np.sqrt(treated.var()/len(treated)+control.var()/len(control))
print(target,effect,"approximate 95% interval",(effect-1.96*se,effect+1.96*se))
print("Interpreting the contrast causally requires defensible assignment and follow-up.")
'''
AUDIO_DATA = '''rows=[]
for speaker in range(6):
    t=np.arange(512)/8000
    reference=np.sin(2*np.pi*(250+speaker*30)*t)
    candidate=reference+rng.normal(0,.2,len(t))
    rows.extend((speaker,i,reference[i],candidate[i]) for i in range(len(t)))
frame=pd.DataFrame(rows,columns=[group,"sample",*inputs])
'''
AUDIO_MODEL = '''scores=[]
for unit,signal in frame.groupby(group):
    signal=signal.sort_values("sample")
    ref=signal[inputs[0]].to_numpy()
    candidate=signal[inputs[1]].to_numpy()
    # A three-sample smoother is a transparent waveform comparator.
    smooth=np.convolve(candidate,np.ones(3)/3,mode="same")
    for name,wave in [("input",candidate),("smoothed",smooth)]:
        error=np.mean((ref-wave)**2)
        scores.append([unit,name,error])
print(pd.DataFrame(scores,columns=[group,"method","waveform_mse"]).groupby("method").waveform_mse.mean())
print("Use aligned equal-rate recordings. Waveform error alone does not measure intelligibility or pronunciation.")
'''
IMAGES_DATA = '''# Three channel histograms (8 bins each). The offline fixture uses small generated RGB images.
from PIL import Image
rows=[]
for sample in range(72):
    label=sample%3
    img=rng.integers(0,115,(32,32,3),dtype=np.uint8)
    img[:,:,label]+=120
    hist=np.concatenate([np.histogram(img[:,:,c],bins=8,range=(0,256))[0] for c in range(3)])
    rows.append([sample,label,*hist])
bins=[f"{channel}_bin{i}" for channel in inputs for i in range(8)]
frame=pd.DataFrame(rows,columns=[group,target,*bins])
# To use locally obtained CIFAR-10 PNG exports: set CONNECTRA_IMAGE_DIR to a folder containing one subfolder per label.
image_dir=os.environ.get("CONNECTRA_IMAGE_DIR")
if image_dir and not input_csv:
    import hashlib
    rows=[]
    for path in sorted(Path(image_dir).glob("*/*.png")):
        img=np.asarray(Image.open(path).convert("RGB"))
        fingerprint=hashlib.sha256(img.tobytes()).hexdigest()
        hist=np.concatenate([np.histogram(img[:,:,c],bins=8,range=(0,256))[0] for c in range(3)])
        rows.append([fingerprint,path.parent.name,*hist])
    frame=pd.DataFrame(rows,columns=[group,target,*bins]).drop_duplicates(group)
'''
IMAGES_MODEL = GROUP + '''from sklearn.metrics.pairwise import cosine_similarity
ranks=np.argsort(-cosine_similarity(test[bins],train[bins]),axis=1,kind="stable")
k=min(10,len(train))
gallery=train[target].to_numpy()
query=test[target].to_numpy()
relevant=gallery[ranks[:,:k]]==query[:,None]
denom=(gallery[None,:]==query[:,None]).sum(axis=1)
print("Precision@"+str(k),relevant.mean())
print("Recall@"+str(k),np.divide(relevant.sum(axis=1),denom,out=np.zeros(len(query)),where=denom>0).mean())
'''
CELLS = {
    "reg":(REG_DATA,REG_MODEL),"concrete":(CONCRETE_DATA,CONCRETE_MODEL),"class":(CLASS_DATA,CLASS_MODEL),
    "anomaly":(CLASS_DATA,ANOM_MODEL),"solar":(SOLAR_DATA,TIME_MODEL),"time":(TIME_DATA,TIME_MODEL),
    "mask":(MASK_DATA,MASK_MODEL),"box":(BOX_DATA,BOX_MODEL),"policy":(POLICY_DATA,POLICY_MODEL),
    "rank":(RANK_DATA,RANK_MODEL),"retrieve":(RETRIEVE_DATA,RETRIEVE_MODEL),"extract":(EXTRACT_DATA,EXTRACT_MODEL),
    "text":(TEXT_DATA,TEXT_MODEL),"cluster":(CLUSTER_DATA,CLUSTER_MODEL),"causal":(CAUSAL_DATA,CAUSAL_MODEL),
    "calibrate":(CAL_DATA,CAL_MODEL),"audio":(AUDIO_DATA,AUDIO_MODEL),"images":(IMAGES_DATA,IMAGES_MODEL)
}
