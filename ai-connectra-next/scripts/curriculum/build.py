"""Build offline project starters and dataset cards from explicitly mapped practice designs."""
from pathlib import Path
import base64, csv, gzip, hashlib, json

from practice import SETUP, LOAD, CELLS

ROOT = Path(__file__).resolve().parents[2]
CONTENT = ROOT / "content"
METHOD_REFERENCES = {
    "time":("Hyndman & Athanasopoulos, Forecasting: Principles and Practice","https://otexts.com/fpp3/"),
    "solar":("Hyndman & Athanasopoulos, Forecasting: Principles and Practice","https://otexts.com/fpp3/"),
    "concrete":("Yeh, Modeling of strength of high-performance concrete using artificial neural networks","https://doi.org/10.1016/S0008-8846(98)00165-3"),
    "retrieve":("Manning, Raghavan & Schütze, Evaluation in information retrieval","https://nlp.stanford.edu/IR-book/html/htmledition/evaluation-in-information-retrieval-1.html"),
    "rank":("Järvelin & Kekäläinen, Cumulated gain-based evaluation of IR techniques","https://doi.org/10.1145/582415.582418"),
    "images":("Krizhevsky, Learning Multiple Layers of Features from Tiny Images","https://www.cs.toronto.edu/~kriz/learning-features-2009-TR.pdf"),
    "calibrate":("Guo et al., On Calibration of Modern Neural Networks","https://proceedings.mlr.press/v70/guo17a.html"),
    "mask":("Taha & Hanbury, Metrics for evaluating 3D medical image segmentation","https://doi.org/10.1186/s12880-015-0068-x"),
    "box":("Everingham et al., The PASCAL Visual Object Classes Challenge","https://doi.org/10.1007/s11263-009-0275-4"),
    "anomaly":("Liu, Ting & Zhou, Isolation Forest","https://doi.org/10.1109/ICDM.2008.17"),
    "causal":("Hernán & Robins, Causal Inference: What If","https://www.hsph.harvard.edu/miguel-hernan/causal-inference-book/"),
}
ACTIVITY = {
    "concrete":"Compare Ridge with a training-mean predictor on previously unseen mix designs.",
    "reg":"Fit a standardized Ridge model and compare held-out absolute and squared errors with a training-mean baseline.",
    "class":"Compare a feature-based classifier against the training majority using macro F1 on unseen groups.",
    "anomaly":"Fit a normal-reference detector and score held-out flagged cases with average precision.",
    "time":"Compare persistence, a 24-step lag and Ridge on a chronological one-step forecast.",
    "solar":"Compare persistence, previous-day power and lagged weather regression on a chronological holdout.",
    "box":"Measure matched-box localization error and overlap on individual annotated objects.",
    "mask":"Compare a candidate binary mask with reference pixels and aggregate IoU by independent unit.",
    "policy":"Replay two policies on identical toy scenarios and compare paired costs.",
    "rank":"Compare two candidate orderings with judged relevance and nDCG@3.",
    "retrieve":"Index source passages and evaluate whether a query retrieves the identified source.",
    "text":"Compare a TF-IDF classifier with the training majority on unseen groups.",
    "extract":"Extract labelled fields from structured example text and report exact match per field.",
    "cluster":"Fit a standardized three-cluster baseline and inspect held-out silhouette and feature means.",
    "calibrate":"Compare probability bins with observed frequencies and calculate the Brier score.",
    "causal":"Estimate an assigned-group difference and its sampling uncertainty in a randomized fixture.",
    "audio":"Compare a waveform baseline and a three-sample smoother on paired aligned signals.",
    "images":"Index an independent gallery by RGB histogram and evaluate query precision and recall at ten.",
}
SIZES = {"concrete":160,"reg":160,"class":160,"anomaly":160,"time":192,"solar":336,"box":16,
         "mask":2048,"policy":320,"rank":108,"retrieve":18,"extract":32,"cluster":160,"calibrate":120,
         "causal":160,"audio":3072,"images":72}
def cell(kind, value, idx):
    out={"id":f"step-{idx}","cell_type":kind,"metadata":{},"source":value.strip().splitlines(True)}
    if kind=="code":out.update(outputs=[],execution_count=None)
    return out

def main():
    rows=json.loads((CONTENT/"projects.json").read_text())
    designs={}
    for line in (CONTENT/"practice-designs.tsv").read_text().splitlines():
        if line.startswith("#") or not line.strip():continue
        pid,*recipe=line.split("|")
        if pid in designs:raise ValueError("Duplicate project design: "+pid)
        designs[pid]=recipe
    assert len(designs)==len(rows)
    refs={}
    for line in (CONTENT/"domain-sources.tsv").read_text().splitlines():
        if not line or line.startswith("#"):continue
        ids,name,url,note=line.split("|")
        for pid in ids.split():refs[pid]=(name,url,note)
    assert set(refs)<=set(designs)
    research=set("eee-01 eee-04 eee-05 eee-13 eee-28 ece-01 ece-21 ece-25 ece-26 civ-02 civ-08 civ-10 civil-22 civil-26 agr-01 agr-04 agr-20 agriculture-21 agriculture-27 biz-16 business-21 business-29 business-30 hlth-06 hlth-08 hlth-19 hlth-20 healthcare-27 cs-07 cs-12 cs-15 mechanical-06 mechanical-07 mechanical-16 environment-05 environment-11 environment-15 education-02 education-19 education-20".split())
    credits=json.loads((ROOT/"public/datasets/credits.json").read_text())
    sources={pid:(key,card) for key,card in credits.items() for pid in card["ids"]}
    manifest={}
    for r in rows:
        pid=r["id"];d=r["data"];g=d["guide"];mode,raw,target,group=designs[pid];inputs=raw.split(",")
        assert mode in CELLS
        count=SIZES.get(mode,18*len(inputs))
        activity=ACTIVITY[mode]
        dest=CONTENT/"notebooks/projects"/(pid+".ipynb")
        d["researchFocus"]=pid in research
        g["dataset_status"]="Practice data + research source" if pid in refs else "Practice data included"
        practice={"records":count,"inputs":inputs,"output":target,"group":group,"activity":activity,"format":"CSV",
                  "license":"CC0 1.0 (original synthetic fixture)","scope":"Pipeline practice only. Synthetic values and labels cannot support empirical claims."}
        sample_name="embedded synthetic practice sample"
        sample_claim="The supplied practice sample is synthetic. Use its outputs to check the workflow. Obtain independent observations before reporting domain findings."
        recipe_source=None
        if pid in sources:
            key,card=sources[pid]
            file=ROOT/"public/datasets"/(key+".csv")
            with file.open() as handle:count=sum(1 for _ in csv.DictReader(handle))
            practice.update(records=count,kind="Published observations",file=key,license="CC BY 4.0",
                            scope=card["limitations"],credit=card["credit"])
            g["dataset_status"]="Published data included"
            sample_name=card["credit"]
            sample_claim=f"Data: {sample_name}. Source: {card['url']}. Licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). {card['changes']} {card['limitations']}"
            packed=base64.b64encode(gzip.compress(file.read_bytes(),mtime=0)).decode()
            chunks="\n".join("    "+repr(packed[j:j+100]) for j in range(0,len(packed),100))
            recipe_source=("import base64, gzip, io\n# Self-contained copy of the credited CSV in the data card.\n"
                           +"payload = (\n"+chunks+"\n)\nframe = pd.read_csv(io.BytesIO(gzip.decompress(base64.b64decode(payload))))\n")
        else:
            practice["kind"]="Synthetic teaching data"
        d["practice"]=practice
        if pid in refs:
            name,url,note=refs[pid]
            g["source"]={"name":name,"url":url,"notes":note}
        else:
            g["source"]={"name":f"{d['title']} — embedded practice dataset",
                "notes":f"Original deterministic synthetic fixture, {count} rows, CC0 1.0. Export from the notebook. A field or benchmark dataset for the research extension still needs to be acquired and licensed."}
        # Retain the original study scope and add the concrete decisions the student must make.
        if d["description"].startswith("This capstone investigates "):
            d["description"]=f"{activity} For the full capstone, establish the domain baseline ({g['baseline'].rstrip('.')}). Compare the extension on the same evaluation units. Document both improved and failed cases."
        if g["research_question"].startswith("Your project question:"):
            g["research_question"]=(f"How does the proposed method compare with {g['baseline'].rstrip('.')} when evaluated on independent "
                                    +group.replace('_',' ')+" units? Use the following prespecified outcome: "+g["evaluation"])
        if not any(x.startswith("Run the supplied starter") for x in g["implementation"]):
            g["implementation"].insert(0,"Run the supplied starter and inspect the table. Record how "+group.replace("_"," ")+" identifies an independent unit and how "+target.replace("_"," ")+" is encoded.")
        if " Source limitation:" not in g["ethics"]:
            domain_rules={
              "healthcare":"Have qualified reviewers adjudicate the reference labels. Limit reporting to the study population and record patient or site overlap.",
              "business":"Separate historical decisions from observed outcomes. Explain who could be disadvantaged by incorrect scores.",
              "education":"Keep learner records and identifiers private. Interpret activity or agreement with a rubric within the assessment context.",
              "agriculture":"Reserve independent farms, seasons or lots where available. Record crop, climate, sensor and management conditions.",
              "environment":"Report geographic coverage, observation scale and areas with missing evidence. Evaluate transfer across locations.",
              "mechanical":"Record operating regimes, instrument ranges and tolerances. Validate sensor-based conclusions on separate equipment or simulations.",
              "civil":"Report material, site and inspection conditions. Evaluate unfamiliar sites or designs before making engineering claims.",
              "ece":"Document receiver, sampling and channel assumptions. Separate acquisition sessions and simulated channel seeds.",
              "eee":"Document units, operating range and instrumentation. Test unseen operating cases and keep controller studies in simulation.",
              "cs":"Preserve source permissions and dataset versions. Remove identifying fields and evaluate on separate repositories, systems or sessions."
            }
            g["ethics"]=domain_rules[r["discipline"]]+" Source limitation: "+g["source"]["notes"]
        if pid in sources:
            g["dataset"] = sample_claim.replace("[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)","CC BY 4.0")
        if pid in {"civ-10","civil-22"}:
            d["description"]="Predict laboratory compressive strength in MPa from seven mix ingredients and curing age. Compare a training-mean predictor and Ridge regression on compositions held out from training, then inspect errors by age before testing a nonlinear model."
        if pid=="eee-04":
            d["description"]="Forecast the next hour of measured AC power at a photovoltaic array. Evaluate previous-hour and previous-day forecasts against a model using earlier irradiance, temperature and power. Compare errors on the same chronological holdout."
        method_ref=METHOD_REFERENCES.get(mode,("Pedregosa et al., Scikit-learn: Machine Learning in Python","https://jmlr.org/papers/v12/pedregosa11a.html"))
        pairs=[method_ref,("Roberts et al., Cross-validation strategies for structured data","https://doi.org/10.1111/ecog.02881")]
        if pid in refs:pairs.insert(0,refs[pid][:2])
        g["references"]=[{"label":n,"url":u} for n,u in dict.fromkeys(pairs)]
        g["rubric"]=[
            {"criterion":f"Define the observation unit ({group}) and justify how {target.replace('_',' ')} is measured.", "points":15},
            {"criterion":f"Document acquisition, units or annotations for {', '.join(inputs)}. Separate practice data from study data.","points":20},
            {"criterion":activity+" Submit code, inputs and a reproducible run.","points":25},
            {"criterion":"Apply the capstone evaluation protocol and report uncertainty or errors on an independent split: "+g['evaluation'],"points":25},
            {"criterion":"Interpret one failure case in the context of "+d["title"]+" and specify a limit on generalization.","points":15}]
        g["notebook"]["label"]="Project starter with an embedded practice dataset and local CSV import."
        nb_setup=SETUP + f"\ninputs = {inputs!r}\ntarget = {target!r}\ngroup = {group!r}\n"
        load=LOAD
        if mode=="concrete":load=load.replace('"embedded synthetic practice sample"','("UCI 165" if os.environ.get("CONNECTRA_UCI_CONCRETE")=="1" else "embedded synthetic practice sample")')
        if mode=="images":load=load.replace('"embedded synthetic practice sample"','("local PNG gallery" if image_dir else "embedded synthetic practice sample")')
        dataset_cell,model_cell=CELLS[mode]
        if recipe_source:
            dataset_cell=recipe_source
            load=LOAD.replace('"embedded synthetic practice sample"',repr(sample_name))
        dataset_heading=f"{count} rows; {practice['license']}. " + practice['scope']
        tasks=[('markdown',f"# {d['title']}\n\n{activity}\n\n**Research question.** {g['research_question']}\n\n{sample_claim}\n\n**Environment.** Python 3 with NumPy, pandas, Pillow and scikit-learn.\n\n**Input source.** {g['source']['name']}. {g['source']['notes']}"),
               ('code',nb_setup),('markdown',f"## Prepare the input table\n\nInputs: {raw}. Target or label set: {target}. Independent unit: {group}. Dataset: {dataset_heading} To substitute your own observations, set input_csv in the first cell. Preserve the column names printed below."),
               ('code',dataset_cell),('code',load),('markdown',f"## Run the starter\n\n{activity}\n\n**Full capstone baseline:** {g['baseline']}\n\n**Extension:** {g['methodology']}"),
               ('code',model_cell),('markdown',"## Report and extend\n\n"+g['validation']+"\n\n"+g['evaluation']+"\n\n"+"\n".join("- "+i for i in g['deliverables'])+"\n\n### Reading\n"+"\n".join(f"- [{n}]({u})" for n,u in pairs))]
        nb={"nbformat":4,"nbformat_minor":5,"metadata":{"kernelspec":{"name":"python3","language":"python","display_name":"Python 3"}},"cells":[cell(k,v,i) for i,(k,v) in enumerate(tasks)]}
        dest.write_text(json.dumps(nb,ensure_ascii=False,indent=1)+"\n")
        d["notebookSha256"]=hashlib.sha256(dest.read_bytes()).hexdigest()
        manifest[pid]={"title":d["title"],"family":g["notebook"]["id"],"mode":mode,"digest":d["notebookSha256"]}
    (CONTENT/"projects.json").write_text(json.dumps(rows,ensure_ascii=False,indent=2)+"\n")
    (CONTENT/"notebooks/project-index.json").write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+"\n")
if __name__=="__main__":main()
