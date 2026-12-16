#!/bin/sh
# Stop gate for abould-design. Runs when the assistant tries to end its turn.
# Delegates to stop-gate.js when Node is available; otherwise falls back to Python.
DIR="$(cd "$(dirname "$0")" && pwd)"
if command -v node >/dev/null 2>&1 && [ -f "$DIR/stop-gate.js" ]; then
  exec node "$DIR/stop-gate.js" "$@"
fi
exec python3 - "$@" <<'PY'
import json, os, sys, glob, time
try: hook = json.load(sys.stdin)
except Exception: hook = {}
roots = [hook.get("cwd") or os.getcwd(), os.environ.get("CLAUDE_PROJECT_DIR") or ""]
files = []
for r in roots:
    if not r: continue
    files += glob.glob(os.path.join(r, "plans", "*", "state.json")) + glob.glob(os.path.join(r, "state.json"))
files = [f for f in set(files) if time.time() - os.path.getmtime(f) < 3 * 86400]
if not files: sys.exit(0)                       # skill not running here
path = max(files, key=os.path.getmtime)
try: st = json.load(open(path))
except Exception: sys.exit(0)
if st.get("blocked"): sys.exit(0)                # external block: handoff says NOT FINAL
if st.get("awaiting"): sys.exit(0)               # waiting for the user's intake answer, plan confirmation, or design pick
folder = os.path.dirname(path)
PROFILES = {
    "strict": {"minStreak": 2, "minVisual": 3.7, "requirePrototype": True},
    "fast": {"minStreak": 1, "minVisual": 3.4, "requirePrototype": True},
    "starter": {"minStreak": 1, "minVisual": 3.4, "requirePrototype": False},
    "eco": {"minStreak": 1, "minVisual": 3.3, "requirePrototype": False},
}
profile = st.get("profile") if st.get("profile") in PROFILES else "strict"
cfg = PROFILES[profile]
j = st.get("judges", {})
missing = []
if st.get("step", 0) < 14: missing.append("pipeline is at step %s of 14" % st.get("step", "?"))
if st.get("auditErrors", 1) != 0: missing.append("audit errors are not zero")
for k in ("defect", "visual", "ux"):
    if (j.get(k) or {}).get("passStreak", 0) < cfg["minStreak"]: missing.append("%s judge has not passed %d round(s) in a row" % (k, cfg["minStreak"]))
if float((j.get("visual") or {}).get("average", 0) or 0) < cfg["minVisual"]: missing.append("visual judge DESIGN average is below %s or not recorded in state.json judges.visual.average" % cfg["minVisual"])
if st.get("openFindings"): missing.append("%d open findings: %s" % (len(st["openFindings"]), "; ".join(map(str, st["openFindings"]))[:300]))
if st.get("target") == "canva":
    if not st.get("canvaDesignUrl"): missing.append("no Canva design URL in state.json (record canvaDesignUrl)")
elif st.get("target") == "html":
    if not os.path.exists(os.path.join(folder, "preview.html")): missing.append("preview.html is not generated")
elif cfg["requirePrototype"] and not st.get("prototypeUrl"):
    missing.append("no prototype URL in state.json (wire links, then record prototypeUrl)")
if not os.path.exists(os.path.join(folder, "handoff.md")): missing.append("handoff.md is not written")
if not missing: sys.exit(0)
n = st.get("gateBlocks", 0) + 1
st["gateBlocks"] = n
try: json.dump(st, open(path, "w"), indent=1)
except Exception: pass
if n > 80: sys.exit(0)                           # safety valve: handoff must be headed NOT FINAL
reason = ("abould-design is not finished, so you may not stop or ask the user anything. Missing: " + " | ".join(missing) +
  ". Do the next unfinished step of SKILL.md now: fix every finding at its source, regenerate, re-run the audit, run fresh judges, "
  "record results in state.json (step, auditErrors, judges.<name>.passStreak, openFindings, prototypeUrl), write handoff.md. "
  "Only an external block (permission, usage limit, missing connector) may be recorded as state.json \"blocked\".")
print(json.dumps({"decision": "block", "reason": reason}))
PY
