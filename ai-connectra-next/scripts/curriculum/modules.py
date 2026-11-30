"""Build the eighteen module labs from their exercise and a runnable worked example."""
import json, re
from pathlib import Path
from build import ROOT, cell

labs=[
("functions","MIT OpenCourseWare · Decomposition, Abstraction, and Functions","https://ocw.mit.edu/courses/6-0001-introduction-to-computer-science-and-programming-in-python-fall-2016/resources/lecture-4-decomposition-abstraction-and-functions/",'''def mean(values):
    if not values: raise ValueError("An empty sequence has no arithmetic mean.")
    return sum(values)/len(values)
assert mean([4]) == 4
assert mean([2,4]) == 3
try:
    mean([])
except ValueError as e:
    print(e)
'''),
("dataframes","Corey Schafer · Getting Started with pandas","ZyhVh-qRZPA",'''import pandas as pd
samples=pd.DataFrame({"elapsed_min":[2,4,6,8,10],"distance_km":[.2,.45,None,.9,1.1]})
samples["speed_kmh"]=60*samples.distance_km/samples.elapsed_min
print(samples.dtypes)
print(samples.isna().sum())
print(samples)
'''),
("visualize","Corey Schafer · Creating and Customizing Our First Plots","0No92UJPOhA",'''import matplotlib.pyplot as plt
temperature=[12,14,15,17,18,20,22,24]
demand=[32,31,33,30,29,28,27,29]
fig,ax=plt.subplots(1,2,figsize=(8,3))
ax[0].hist(temperature,bins=4); ax[0].set(xlabel="Temperature (°C)",ylabel="Days")
ax[1].scatter(temperature,demand); ax[1].set(xlabel="Temperature (°C)",ylabel="Demand (kWh)")
fig.tight_layout()
plt.show()
'''),
("vectors","MIT OpenCourseWare · Projection Matrices and Least Squares","https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/resources/lecture-16-projection-matrices-and-least-squares/",'''import numpy as np
def cosine(a,b):
    denom=np.linalg.norm(a)*np.linalg.norm(b)
    if denom==0:raise ValueError("Cosine is undefined for a zero vector.")
    return np.dot(a,b)/denom
a=np.array([1,2,1]); b=np.array([2,3,0])
print(np.dot(a,b),cosine(a,b))
assert np.isclose(cosine(3*a,b),cosine(a,b))
'''),
("sampling","3Blue1Brown · The Central Limit Theorem","zeJD6dqJ5lo",'''import numpy as np
rng=np.random.default_rng(22)
for size in [5,25,100]:
    means=rng.normal(60,10,(1000,size)).mean(axis=1)
    print(size,"empirical SD of sample mean",means.std(),"theoretical SE",10/np.sqrt(size))
'''),
("descent","3Blue1Brown · Gradient Descent","IHZwWFHWa-w",'''import numpy as np
import matplotlib.pyplot as plt
x=np.linspace(-3,6,100)
plt.plot(x,(x-2)**2)
for step in [.08,.85]:
    w=-2.; path=[w]
    for epoch in range(10):
        w-=step*2*(w-2); path.append(w)
    plt.plot(path,(np.array(path)-2)**2,"o-",label=f"step {step}")
plt.xlabel("Parameter"); plt.ylabel("Quadratic loss"); plt.legend(); plt.show()
'''),
("regression-lab","StatQuest · Linear Regression","nk2CQITm_eo",'''import numpy as np
from sklearn.linear_model import LinearRegression
from sklearn.metrics import mean_absolute_error
x=np.arange(20).reshape(-1,1); y=4+2*x[:,0]+np.sin(x[:,0])
fit=LinearRegression().fit(x[:15],y[:15])
for name,pred in [("mean",np.repeat(y[:15].mean(),5)),("linear",fit.predict(x[15:]))]:
    print(name,mean_absolute_error(y[15:],pred),"residuals",y[15:]-pred)
'''),
("classification-lab","StatQuest · Logistic Regression","yIYKR4sgzI8",'''from sklearn.datasets import load_iris
from sklearn.model_selection import train_test_split
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import confusion_matrix, f1_score
import numpy as np
x,y=load_iris(return_X_y=True)
a,b,c,d=train_test_split(x,y,stratify=y,random_state=4)
for name,p in [("majority",np.full(len(d),np.bincount(c).argmax())),("logistic",LogisticRegression(max_iter=400).fit(a,c).predict(b))]:
    print(name,f1_score(d,p,average="macro"));print(confusion_matrix(d,p))
'''),
("anomalies","StatQuest · K-means Clustering","4b5d3muPQmA",'''import numpy as np
rng=np.random.default_rng(8)
reference=rng.normal(0,1,100)
test=np.r_[rng.normal(0,1,30),rng.normal(3,1,8)]
labels=np.r_[np.zeros(30),np.ones(8)]
for q in [.90,.95,.99]:
    flag=test>np.quantile(reference,q)
    print(q,"false positives",sum(flag&(labels==0)),"detected",sum(flag&(labels==1)))
'''),
("network","PyTorch · Training with PyTorch","jF43_wj_DCQ",'''import numpy as np
rng=np.random.default_rng(0)
w1=rng.normal(size=(4,8)); b1=np.zeros(8); w2=rng.normal(size=(8,2)); b2=np.zeros(2)
x=np.array([.2,.4,.1,.9])
logits=np.maximum(0,x@w1+b1)@w2+b2
print("Output",logits,"trainable parameters",sum(v.size for v in [w1,b1,w2,b2]))
'''),
("vision-lab","PyTorch · Transfer Learning for Computer Vision","h-rvIsD7WOo",'''from sklearn.datasets import load_digits
from sklearn.model_selection import GroupShuffleSplit
from sklearn.linear_model import LogisticRegression
import numpy as np
x,y=load_digits(return_X_y=True)
# Duplicate each image to stand in for two views of the same source.
x=np.repeat(x,2,axis=0); y=np.repeat(y,2); group=np.repeat(np.arange(len(y)//2),2)
tr,te=next(GroupShuffleSplit(n_splits=1,random_state=6).split(x,groups=group))
assert set(group[tr]).isdisjoint(group[te])
print("Grouped baseline accuracy",LogisticRegression(max_iter=500).fit(x[tr]/16,y[tr]).score(x[te]/16,y[te]))
'''),
("attention","3Blue1Brown · Attention in Transformers, Step by Step","eMlx5fFNoYc",'''import numpy as np
embeddings=np.array([[1.,0.],[0.,1.],[.7,.3]])
query=np.array([1.,0.])
logits=(embeddings@query)/np.sqrt(embeddings.shape[1])
weights=np.exp(logits-logits.max()); weights/=weights.sum()
print("Attention weights",weights,"weighted context",weights@embeddings)
# Compare the attention order to exact keyword matches on three independently labelled passages.
'''),
("scope","Google for Developers · Machine Learning Generalization","TyT8i8YIcwI",'''scope={"question":"Can hourly solar generation beat yesterday's same-hour baseline?",
       "unit":"site-hour","target":"measured AC power (kW)","metric":"held-out MAE (kW)",
       "baseline":"same hour on previous day","go_criterion":"aligned hourly meter series and documented reuse terms"}
assert all(value.strip() for value in scope.values())
for key,value in scope.items():print(key,value)
'''),
("validation","StatQuest · Cross Validation","fSytzGwwBVw",'''import numpy as np
from sklearn.model_selection import GroupKFold
units=np.repeat(np.arange(12),3); x=np.arange(len(units))
for k,(train,test) in enumerate(GroupKFold(3).split(x,groups=units),1):
    assert set(units[train]).isdisjoint(units[test])
    print(k,"held-out participants",np.unique(units[test]))
'''),
("comparison","Google for Developers · Generalization and Held-out Evidence","TyT8i8YIcwI",'''import pandas as pd
test=pd.DataFrame({"observed":[10,12,18,25],"baseline":[11,11,17,22],"extension":[9,14,19,20]})
for name in ["baseline","extension"]:
    error=(test.observed-test[name]).abs()
    print(name,"MAE",error.mean(),"worst row",error.idxmax())
'''),
("literature","Cochrane · What Is Evidence Synthesis?","nZR0xQmZVQg",'''import pandas as pd
# Two real reading anchors. Populate claims only after inspecting the source.
matrix=pd.DataFrame([
 {"source":"10.1111/ecog.02881","topic":"validation design","population":"","finding":"","limitation":""},
 {"source":"10.1145/3287560.3287596","topic":"model reporting","population":"","finding":"","limitation":""}])
fields=["population","finding","limitation"]
matrix["ready_for_synthesis"]=matrix[fields].ne("").all(axis=1)
print(matrix.to_string(index=False))
# Add three papers relevant to your own question; record a page or table for each extracted finding.
'''),
("manifest","Kirstie Whitaker · The Turing Way, PyData London","IG3PcZ6EhiU",'''import hashlib,json,platform
records=b"row,value\\n1,3\\n2,5\\n3,7\\n"
manifest={"sha256":hashlib.sha256(records).hexdigest(),"python":platform.python_version(),
          "train_ids":[1,2],"test_ids":[3],"seed":42}
assert set(manifest["train_ids"]).isdisjoint(manifest["test_ids"])
print(json.dumps(manifest,indent=2))
'''),
("model-card","Machine Learning Experts · Margaret Mitchell on Model Reporting","FpIxYGyJBbs",'''import pandas as pd
results=pd.DataFrame({"site":["A","A","B","B"],"truth":[1,0,1,1],"predicted":[1,0,0,1]})
results["correct"]=results.truth==results.predicted
card={"scope":"Internal teaching example","unit":"observation","sample":len(results),
      "accuracy_by_site":results.groupby("site").correct.mean().to_dict(),
      "limitations":"Four constructed examples; no operational validation.",
      "oversight":"Review failures before considering a field study."}
print(card)
''')]
def build():
    academy=(ROOT/"lib/academy.ts").read_text()
    titles=re.findall(r"^m\('([^']+)'",academy,re.M)
    assert len(titles)==len(labs)==18
    media={}
    for title,(slug,credit,url,code) in zip(titles,labs):
        media[title]={"notebook":"modules/"+slug,"label":credit,"url":url if url.startswith("https") else "https://www.youtube.com/watch?v="+url}
        out=ROOT/"public/notebooks/modules"/(slug+".ipynb");out.parent.mkdir(exist_ok=True)
        nb={"nbformat":4,"nbformat_minor":5,"metadata":{"kernelspec":{"name":"python3","language":"python","display_name":"Python 3"}},
            "cells":[cell("markdown","# "+title+"\n\nRun the example, change one input, and record the effect. Pair your result with the exercise and completion criteria in the Academy.",0),
                     cell("code",code,1),cell("markdown","## Learning record\n\nDescribe your change, the result you obtained, and one limitation.\n\n["+credit+"]("+media[title]["url"]+")",2)]}
        out.write_text(json.dumps(nb,indent=1,ensure_ascii=False)+"\n")
    (ROOT/"content/module-resources.json").write_text(json.dumps(media,indent=2,ensure_ascii=False)+"\n")
if __name__=="__main__":build()
