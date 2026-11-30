"""Execute each distributed notebook in an isolated namespace and test project CSV replay."""
import contextlib, hashlib, io, json, os, sys, tempfile, traceback
from pathlib import Path

ROOT=Path(__file__).resolve().parents[2]
rows={r["id"]:r["data"] for r in json.loads((ROOT/"content/projects.json").read_text())}
def run(path):
    scope={"__name__":"__main__"}
    with contextlib.redirect_stdout(io.StringIO()):
        for cell in json.loads(path.read_text())["cells"]:
            if cell["cell_type"]=="code":exec(compile("".join(cell["source"]),str(path),"exec"),scope)
    return scope

def verify():
    paths=sorted((ROOT/"content/notebooks/projects").glob("*.ipynb"))
    standalone=sorted((ROOT/"public/notebooks").rglob("*.ipynb"))
    failed=[]
    project_runs={}
    learning_runs={}
    with tempfile.TemporaryDirectory() as tmp:
        for p in paths+standalone:
            try:
                os.environ.pop("CONNECTRA_INPUT_CSV",None)
                scope=run(p)
                if p in paths:
                    frame=scope["original_input"]
                    assert len(frame)==rows[p.stem]["practice"]["records"], (p.stem,len(frame))
                    csv=Path(tmp)/"input.csv";frame.to_csv(csv,index=False)
                    os.environ["CONNECTRA_INPUT_CSV"]=str(csv)
                    run(p)
                    project_runs[p.stem]={"sha256":hashlib.sha256(p.read_bytes()).hexdigest(),
                        "inputRows":len(frame),"suppliedData":"passed","csvReplay":"passed"}
                else:
                    learning_runs[str(p.relative_to(ROOT/"public/notebooks"))]="passed"
            except Exception:
                failed.append((p.name, traceback.format_exc()))
        os.environ.pop("CONNECTRA_INPUT_CSV",None)
    for filename,error in failed:print(filename,error)
    print(f"{len(paths)} project notebooks; {len(standalone)} learning notebooks; {len(failed)} failures")
    if not failed and "--report" in sys.argv:
        (ROOT/"notebook-test-results.json").write_text(json.dumps({"projects":project_runs,"learning":learning_runs},indent=2)+"\n")
    return bool(failed)
if __name__=="__main__":raise SystemExit(verify())
