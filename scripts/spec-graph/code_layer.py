"""Capa de código del grafo (Fase 1+): archivos, importaciones, pruebas, pantallas y requisitos.

Se analiza el código fuente con expresiones deterministas (todas las importaciones del proyecto
son relativas y con extensión explícita). Devuelve un resumen para el informe.
"""
import collections
import os
import re

IMPORT_RE = re.compile(r"""(?:import|export)\s+(?:type\s+)?(?:[^'";]*?\sfrom\s+)?['"](\.[^'"]+)['"]|import\(\s*['"](\.[^'"]+)['"]\s*\)""")
EXPORT_RE = re.compile(r"^export\s+(?:default\s+)?(?:async\s+)?(?:function|const|class|interface|type|enum)\s+([A-Za-z0-9_]+)", re.M)
CODE_DIRS = ["src", "scripts/content-validation", "e2e"]
CODE_EXT = (".ts", ".tsx", ".json", ".css", ".mjs")

# Carpeta o archivo → módulo de la arquitectura (curated.MODULES). El primero que coincide gana.
MODULE_MAP = [
    ("src/engines/speech/align", "alignment"), ("src/engines/speech/", "speech"),
    ("src/engines/learning/vocabulary", "vocabulary"), ("src/services/vocabulary", "vocabulary"),
    ("src/services/voice", "speech"), ("src/adapters/speech/", "voice-providers"),
    ("src/features/voice/", "speech"), ("src/features/practice/", "vocabulary"),
    ("src/engines/gamification/levels", "levels"), ("src/engines/gamification/quests", "quests"),
    ("src/engines/gamification/achievements", "achievements"), ("src/engines/gamification/chests", "chests"),
    ("src/engines/gamification/energy", "energy"), ("src/engines/gamification/", "xp"),
    ("src/services/gamification", "xp"), ("src/services/wallet", "coins"), ("src/services/feedback", "audio"),
    ("src/config/gamification", "xp"), ("src/features/rewards/RewardsPanel", "xp"), ("src/features/rewards/", "quests"),
    ("src/app/gamification", "quests"),
    ("src/engines/assessment/", "assessment"), ("src/engines/learning/exercises", "exercises"),
    ("src/engines/learning/", "learning"), ("src/engines/progress/", "streaks"), ("src/engines/", "architecture"),
    ("src/services/lessonSession", "progress"), ("src/services/questions", "assessment"),
    ("src/services/backup", "persistence"), ("src/services/profile", "profile"), ("src/services/", "architecture"),
    ("src/database/", "persistence"), ("src/content/government", "government"), ("src/content/", "content"),
    ("src/i18n/", "i18n"), ("src/config/", "config"), ("src/features/onboarding/", "onboarding"),
    ("src/features/path/", "learning"), ("src/features/lesson/", "exercises"), ("src/features/results/", "progress"),
    ("src/features/profile/MyState", "my-state"), ("src/features/profile/Settings", "profile"),
    ("src/features/profile/ProfileScreen", "profile"), ("src/features/", "navigation"),
    ("src/components/Avatar", "avatars"), ("src/components/Eagle", "characters"), ("src/components/AppShell", "navigation"),
    ("src/components/", "design-system"), ("src/styles/", "design-system"), ("src/app/pwa", "pwa"), ("src/sw.ts", "pwa"),
    ("src/app/", "navigation"), ("src/main.tsx", "architecture"), ("src/tests/", "qa"),
    ("scripts/content-validation/i18n", "i18n"), ("scripts/content-validation/", "content"), ("e2e/", "qa"),
]

# Archivo → pantallas de S49 que implementa (SCnn).
SCREENS = {
    "index.html": ["SC01"],
    "src/features/onboarding/Onboarding.tsx": ["SC02", "SC03", "SC04", "SC05", "SC06", "SC07", "SC08", "SC10"],
    "src/features/path/PathScreen.tsx": ["SC11", "SC13"],
    "src/features/path/SectionsScreen.tsx": ["SC12"],
    "src/features/lesson/LessonScreen.tsx": ["SC14"],
    "src/features/results/ResultsScreen.tsx": ["SC19"],
    "src/features/profile/MyStateScreen.tsx": ["SC09"],
    "src/features/profile/ProfileScreen.tsx": ["SC31"],
    "src/features/profile/SettingsScreen.tsx": ["SC37", "SC38", "SC41"],
    "src/features/profile/InfoScreens.tsx": ["SC46", "SC48"],
    "src/features/rewards/RewardScreens.tsx": ["SC20", "SC21", "SC26", "SC27", "SC33", "SC34"],
    "src/features/rewards/RewardsPanel.tsx": ["SC19", "SC20"],
    "src/features/practice/PracticeScreens.tsx": ["SC15", "SC16", "SC17", "SC22", "SC23", "SC39", "SC40"],
    "src/components/Notices.tsx": ["SC49"],
    "src/app/App.tsx": ["SC50"],
}
# Pruebas E2E → recorridos de aceptación.
E2E_PATHS = {
    "e2e/v01.spec.ts": ["V01", "V09"],
    "e2e/offline.spec.ts": ["V01"],
    "e2e/gamification.spec.ts": ["V02", "V03", "V04", "V05", "V09"],
    "e2e/voice.spec.ts": ["V08", "V09"],
}


def _files(root):
    out = ["index.html"] if os.path.exists(os.path.join(root, "index.html")) else []
    for d in CODE_DIRS:
        for base, _, names in os.walk(os.path.join(root, d)):
            for n in names:
                if n.endswith(CODE_EXT):
                    out.append(os.path.relpath(os.path.join(base, n), root).replace(os.sep, "/"))
    return sorted(out)


def _module(path):
    for prefix, mid in MODULE_MAP:
        if path.startswith(prefix):
            return mid
    return None


def _layer(path):
    if path.startswith("e2e/"):
        return "e2e"
    if path.startswith("scripts/"):
        return "scripts"
    parts = path.split("/")
    return parts[1] if len(parts) > 2 else "raíz"


def add_code_layer(root, node, link, nodes, status):
    files = _files(root)
    fid = lambda p: "F:" + p
    tests = {p for p in files if ".test." in p or p.startswith("e2e/")}
    imports = collections.defaultdict(set)
    for p in files:
        if not p.endswith((".ts", ".tsx", ".mjs")):
            continue
        src = open(os.path.join(root, p), encoding="utf-8").read()
        for m in IMPORT_RE.finditer(src):
            rel = m.group(1) or m.group(2)
            target = os.path.normpath(os.path.join(os.path.dirname(p), rel)).replace(os.sep, "/")
            if target in files:
                imports[p].add(target)
    if "index.html" in files:
        imports["index.html"].add("src/main.tsx")

    for p in files:
        full = os.path.join(root, p)
        text = open(full, encoding="utf-8").read()
        exports = EXPORT_RE.findall(text) if p.endswith((".ts", ".tsx")) else []
        node(fid(p), "prueba" if p in tests else "archivo", os.path.basename(p), file=p, layer=_layer(p),
             loc=text.count("\n") + 1, exports=exports[:20])
        mid = _module(p)
        if mid and "M-" + mid in nodes:
            link(fid(p), "M-" + mid, "pertenece a", "inferido", "code_layer.MODULE_MAP")
    for p, targets in imports.items():
        for t in sorted(targets):
            rel = "prueba" if p in tests and t not in tests else "importa"
            link(fid(p), fid(t), rel, "explícito", p)
    for p, scs in SCREENS.items():
        if p in files:
            for sc in scs:
                if sc in nodes:
                    link(fid(p), sc, "implementa pantalla", "explícito", p)
    for p, vs in E2E_PATHS.items():
        if p in files:
            for v in vs:
                if v in nodes:
                    link(fid(p), v, "verifica", "explícito", p)
    implemented = 0
    for rid, (est, arch, _) in status.items():
        if rid not in nodes:
            continue
        for a in [x.strip() for x in arch.split(",")]:
            a = a.rstrip("/")
            hits = [f for f in files if f == a or f.startswith(a + "/")] or ([f for f in files if f.startswith(a.replace("*.json", ""))] if "*" in a else [])
            for h in hits:
                link(fid(h), rid, "implementa", "explícito", "scripts/spec-graph/status.tsv · " + est)
                implemented += 1

    # Análisis: capas, ciclos y huérfanos
    graph = {p: sorted(imports.get(p, ())) for p in files}
    violations = [(p, t) for p, ts in graph.items() if p.startswith("src/engines/") and ".test." not in p
                  for t in ts if not t.startswith("src/engines/")]
    violations += [(p, t) for p, ts in graph.items() if p.startswith(("src/services/", "src/database/"))
                   and ".test." not in p for t in ts if t.startswith(("src/features/", "src/components/", "src/app/"))]
    index, low, stack, on, sccs, counter = {}, {}, [], set(), [], [0]

    def strong(v):
        index[v] = low[v] = counter[0]
        counter[0] += 1
        stack.append(v)
        on.add(v)
        for w in graph.get(v, []):
            if w not in index:
                strong(w)
                low[v] = min(low[v], low[w])
            elif w in on:
                low[v] = min(low[v], index[w])
        if low[v] == index[v]:
            comp = []
            while True:
                w = stack.pop()
                on.discard(w)
                comp.append(w)
                if w == v:
                    break
            if len(comp) > 1:
                sccs.append(sorted(comp))

    for v in graph:
        if v not in index:
            strong(v)
    imported = {t for ts in graph.values() for t in ts}
    entries = {"index.html", "src/main.tsx", "src/sw.ts"}
    orphans = sorted(p for p in files if p not in imported and p not in entries and p not in tests
                     and not p.startswith("scripts/") and not p.endswith(".css") and p != "src/tests/setup.ts")
    fan_in = collections.Counter(t for ts in graph.values() for t in ts)
    return dict(files=len(files), tests=len(tests), imports=sum(len(v) for v in graph.values()),
                implements=implemented, layer_violations=violations, cycles=sccs, orphans=orphans,
                top_fan_in=fan_in.most_common(10),
                by_layer=collections.Counter(_layer(p) for p in files),
                loc=sum(nodes[fid(p)]["loc"] for p in files))
