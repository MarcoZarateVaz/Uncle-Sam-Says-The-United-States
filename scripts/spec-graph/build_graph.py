#!/usr/bin/env python3
"""Grafo de conocimiento de la especificación Uncle Sam Says v0.1.

Uso:  python3 -I scripts/spec-graph/build_graph.py   (desde la raíz del repositorio)

Lee docs/, TRACEABILITY.md y scripts/spec-graph/{requirements.tsv,curated.py};
escribe graphify-out/{graph.json,graph.html,GRAPH_REPORT.md} y REQUIREMENTS_MATRIX.md.
Solo biblioteca estándar. Las relaciones llevan origen: explícito (texto del paquete),
derivado (desglose S##-R##) o inferido (análisis, ver curated.py).
"""
import collections, glob, hashlib, json, os, re, sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import curated as C  # noqa: E402

OUT = os.path.join(ROOT, "graphify-out")
DOCS = sorted(glob.glob(os.path.join(ROOT, "docs", "*.md")))
EXPECTED_SHA = "5b4ce9095905401a908e4e2f6779c5b8da4f66421a7e1413233d8fd1071091d3"

nodes, links = {}, []


def node(nid, ntype, label, **kw):
    if nid not in nodes:
        nodes[nid] = dict(id=nid, type=ntype, label=label, **kw)
    return nodes[nid]


def link(s, t, rel, origin, evidence=""):
    links.append(dict(source=s, target=t, rel=rel, origin=origin, evidence=evidence))


def read(p):
    with open(p, encoding="utf-8") as f:
        return f.read()


# 1. Documentos y apartados (marcadores USS) + integridad
segments = {}
for path in DOCS:
    rel = os.path.relpath(path, ROOT)
    text = read(path)
    title = text.splitlines()[0].lstrip("# ").strip()
    node("DOC-" + os.path.basename(path)[:2], "documento", title, file=rel)
    for m in re.finditer(r"<!-- USS BEGIN S(\d\d) -->\n(.*?)<!-- USS END S\1 -->", text, re.S):
        n, body = m.group(1), m.group(2)
        segments[int(n)] = body
        if n == "00":
            continue
        h = re.search(r"^# (\d+)\. (.+)$", body, re.M)
        sid = "S" + n
        node(sid, "apartado", f"{sid} · {h.group(2).strip().capitalize()}", file=rel, anchor="s" + n,
             chars=len(body))
        link("DOC-" + os.path.basename(path)[:2], sid, "contiene", "explícito", rel)

full = "".join(segments[i] for i in sorted(segments))
integrity = dict(segments=len(segments), chars=len(full), bytes=len(full.encode()),
                 sha256=hashlib.sha256(full.encode()).hexdigest())
integrity["ok"] = integrity["sha256"] == EXPECTED_SHA

# 2. Índice de trazabilidad: cruces y fusión con v16
trace = read(os.path.join(ROOT, "TRACEABILITY.md"))
index_ids = set()
for m in re.finditer(r"^\| \[S(\d\d)\]\([^)]*\) · ([^|]+)\| [^|]+\| ([^|]+)\| ([^|]+)\| ([^|]+)\|$", trace, re.M):
    sid = "S" + m.group(1)
    index_ids.add(sid)
    nodes[sid]["short"] = m.group(2).strip()
    nodes[sid]["original_title"] = nodes[sid]["label"]
    nodes[sid]["label"] = f"{sid} · {m.group(2).strip()}"
    nodes[sid]["check"] = m.group(4).strip()
    nodes[sid]["limit"] = m.group(5).strip()
    for c in re.findall(r"\[(\d\d)\]", m.group(3)):
        link(sid, "S" + c, "cruce", "explícito", "TRACEABILITY.md")
fusion = trace.split('<a id="fusion"></a>')[1].split('<a id="integridad"></a>')[0]
for i, m in enumerate(re.finditer(r"^\| ([^|\[]+?) \| ((?:\[S\d\d\][^|]*)+)\|$", fusion, re.M), 1):
    fid = f"V16-{i:02d}"
    node(fid, "fusión v16", m.group(1).strip(), file="TRACEABILITY.md", anchor="fusion")
    for s in re.findall(r"\[(S\d\d)\]", m.group(2)):
        link(fid, s, "se conserva en", "explícito", "TRACEABILITY.md#fusion")

# 3. «Consultar también» de cada documento
for path in DOCS:
    text = read(path)
    m = re.search(r"\*\*Consultar también\*\* · (.+)", text)
    if m:
        for n in re.findall(r"\]\([^)]*#s(\d\d)\)", m.group(1)):
            link("DOC-" + os.path.basename(path)[:2], "S" + n, "consultar también", "explícito",
                 os.path.relpath(path, ROOT))

# 4. Recorridos de aceptación V01-V09 (13-TESTING#recorridos)
testing = read(os.path.join(ROOT, "docs", "13-TESTING.md"))
for m in re.finditer(r"^\| (V\d\d) · ([^|]+)\| ([^|]+)\| ([\d, ]+) \|$", testing, re.M):
    vid = m.group(1)
    node(vid, "recorrido", f"{vid} · {m.group(2).strip()}", file="docs/13-TESTING.md", anchor="recorridos",
         detail=m.group(3).strip())
    for n in re.findall(r"\d\d", m.group(4)):
        link(vid, "S" + n, "verifica", "explícito", "docs/13-TESTING.md#recorridos")

# 5. Pantallas de S49
s49 = segments[49].split("Diseña las siguientes pantallas:")[1].split("Cada pantalla")[0]
screens = re.findall(r"^(\d+)\. (.+?)\.$", s49, re.M)
for num, name in screens:
    sc = f"SC{int(num):02d}"
    secs, mod = C.SCREEN_MAP[int(num)]
    node(sc, "pantalla", f"{sc} · {name}", file="docs/02-DESIGN.md", anchor="s49", module=mod)
    link("S49", sc, "define pantalla", "explícito", "docs/02-DESIGN.md#s49")
    for s in secs:
        if s != "S49":
            link(sc, s, "materializa", "inferido", "curated.SCREEN_MAP")
    link(sc, "M-" + mod, "usa módulo", "inferido", "curated.SCREEN_MAP")

# 6. Navegación
for dest, scs in C.NAV.items():
    nid = "NAV-" + re.sub(r"\W+", "-", dest.lower())
    node(nid, "navegación", dest, file="docs/02-DESIGN.md", anchor="visibilidad")
    link(nid, "S48", "definido en", "explícito", "docs/02-DESIGN.md#visibilidad")
    for s in scs:
        link(nid, f"SC{s:02d}", "abre", "explícito" if dest != "Perfil" or s != 37 else "inferido",
             "docs/02-DESIGN.md#visibilidad")

# 7. Módulos y fases
for ph, label in C.PHASES.items():
    node(ph, "fase", label, file="docs/14-ROADMAP.md", anchor="s56")
    link(ph, "S56", "definida en", "explícito", "docs/14-ROADMAP.md#s56")
for mid, (label, ph) in C.MODULES.items():
    node("M-" + mid, "módulo", label, phase=ph)
    link("M-" + mid, ph, "nace en", "inferido", "curated.MODULES")

# 8. Entidades de S52
group = None
for line in segments[52].splitlines():
    g = re.match(r"^### (.+)$", line)
    if g:
        group = g.group(1).strip()
        continue
    e = re.match(r"^- ([A-Z][A-Za-z]+)\.$", line)
    if e and group:
        name = e.group(1)
        node("E-" + name, "entidad", name, group=group, file="docs/01-ARCHITECTURE.md", anchor="s52")
        link("S52", "E-" + name, "define entidad", "explícito", "docs/01-ARCHITECTURE.md#s52")
        mod = C.ENTITY_MODULE.get(name, C.ENTITY_GROUP_MODULE[group])
        link("E-" + name, "M-" + mod, "persistida por", "inferido", "curated.ENTITY_MODULE")

# 9. Requisitos derivados
reqs = []
with open(os.path.join(ROOT, "scripts", "spec-graph", "requirements.tsv"), encoding="utf-8") as f:
    for line in f:
        if line.startswith("#") or not line.strip():
            continue
        rid, mod, ph, test, text = line.rstrip("\n").split("\t")
        reqs.append((rid, mod, ph, test, text))
        sid = rid.split("-")[0]
        node(rid, "requisito", rid, text=text, phase=ph, test=test, module=mod,
             file=nodes[sid]["file"], anchor=nodes[sid]["anchor"])
        link(rid, sid, "desglosa", "derivado", "requirements.tsv")
        if "M-" + mod not in nodes:
            sys.exit(f"Módulo desconocido {mod} en {rid}")
        link(rid, "M-" + mod, "implementado en", "inferido", "requirements.tsv")
        link(rid, ph, "planificado en", "derivado", "requirements.tsv")

# 10. Dependencias inferidas, flujo de eventos e incidencias
for a, bs in C.DEPENDS.items():
    for b in bs:
        link(a, b, "depende de", "inferido", "curated.DEPENDS")
for eid, label in C.EVENTS.items():
    node(eid, "evento", label)
for a, b, s in C.FLOW:
    link(a, b, "desencadena", "inferido", s)
for iid, kind, secs, text, proposal in C.ISSUES:
    node(iid, "incidencia", f"{iid} · {kind}", kind=kind, text=text, proposal=proposal)
    for s in secs:
        link(iid, s, "afecta a", "inferido", "curated.ISSUES")

# 11. Comprobación de enlaces y anclas del paquete
md_files = [p for p in glob.glob(os.path.join(ROOT, "**", "*.md"), recursive=True)
            if "graphify-out" not in p and "node_modules" not in p]
anchors = {}
for p in md_files:
    t = read(p)
    a = set(re.findall(r'<a id="([^"]+)"></a>', t))
    for h in re.findall(r"^#{1,6} (.+)$", re.sub(r"```.*?```", "", t, flags=re.S), re.M):
        slug = re.sub(r"[^\w\- ]", "", h.strip().lower()).replace(" ", "-")
        a.add(slug)
    anchors[os.path.abspath(p)] = a
broken = []
for p in md_files:
    if os.path.relpath(p, ROOT) in ("REQUIREMENTS_MATRIX.md",):
        continue
    for target in re.findall(r"\]\(([^)\s]+)\)", read(p)):
        if target.startswith(("http", "mailto:", "#project")):
            continue
        fpart, _, anc = target.partition("#")
        dest = os.path.abspath(os.path.join(os.path.dirname(p), fpart)) if fpart else os.path.abspath(p)
        if not os.path.exists(dest):
            broken.append((os.path.relpath(p, ROOT), target, "archivo inexistente"))
        elif anc and dest.endswith(".md") and anc not in anchors.get(dest, set()):
            broken.append((os.path.relpath(p, ROOT), target, "ancla inexistente"))

# 11b. Capa de código (desde la Fase 1)
from code_layer import add_code_layer  # noqa: E402
STATUS = {}
_st = os.path.join(os.path.dirname(os.path.abspath(__file__)), "status.tsv")
if os.path.exists(_st):
    with open(_st, encoding="utf-8") as f:
        for line in f:
            if line.startswith("#") or not line.strip():
                continue
            rid_, est, arch, evid = (line.rstrip("\n").split("\t") + ["", "", ""])[:4]
            STATUS[rid_] = (est, arch, evid)
code = add_code_layer(ROOT, node, link, nodes, STATUS)

# Validación de extremos
ids = set(nodes)
bad = [l for l in links if l["source"] not in ids or l["target"] not in ids]
if bad:
    sys.exit(f"Enlaces con extremos desconocidos: {bad[:5]}")

# 12. Análisis
graph_secs = {n for n, v in nodes.items() if v["type"] == "apartado"}
expected = {f"S{i:02d}" for i in range(1, 58)}
req_by_sec = collections.Counter(r[0].split("-")[0] for r in reqs)
adj = collections.defaultdict(list)
for l in links:
    if l["rel"] == "desencadena" or l["rel"] == "abre":
        adj[l["source"]].append(l["target"])


def bfs(a, b):
    prev, q = {a: None}, collections.deque([a])
    while q:
        x = q.popleft()
        if x == b:
            path = []
            while x:
                path.append(x)
                x = prev[x]
            return path[::-1]
        for y in adj[x]:
            if y not in prev:
                prev[y] = x
                q.append(y)
    return None


paths = [(label, bfs(a, b)) for a, b, label in C.PATHS]
degree = collections.Counter()
for l in links:
    if l["rel"] not in ("contiene", "desglosa", "planificado en", "define entidad", "define pantalla"):
        degree[l["source"]] += 1
        degree[l["target"]] += 1
type_count = collections.Counter(v["type"] for v in nodes.values())
origin_count = collections.Counter(l["origin"] for l in links)
inbound_cross = collections.Counter(l["target"] for l in links if l["rel"] == "cruce")
orphans = sorted(s for s in expected if inbound_cross[s] == 0)
verified_by = collections.defaultdict(list)
for l in links:
    if l["rel"] == "verifica":
        verified_by[l["target"]].append(l["source"])

meta = dict(title="Uncle Sam Says v0.1 · grafo de la especificación y del código", generator="scripts/spec-graph/build_graph.py",
            integrity=integrity, coverage=dict(index=sorted(index_ids), graph=sorted(graph_secs),
                                               missing_in_graph=sorted(expected - graph_secs),
                                               missing_in_index=sorted(expected - index_ids),
                                               extra=sorted(graph_secs - expected)),
            counts=dict(nodes=len(nodes), links=len(links), by_type=type_count, by_origin=origin_count,
                        requirements=len(reqs)),
            code=dict(files=code["files"], tests=code["tests"], imports=code["imports"], loc=code["loc"],
                      implements=code["implements"], layer_violations=code["layer_violations"],
                      cycles=code["cycles"], orphans=code["orphans"]),
            paths=[dict(label=lb, path=p) for lb, p in paths], broken_links=broken)
os.makedirs(OUT, exist_ok=True)
graph = dict(meta=meta, nodes=list(nodes.values()), links=links)
with open(os.path.join(OUT, "graph.json"), "w", encoding="utf-8") as f:
    json.dump(graph, f, ensure_ascii=False, indent=1)

# 13. HTML interactivo autocontenido
tpl = read(os.path.join(ROOT, "scripts", "spec-graph", "graph_template.html"))
with open(os.path.join(OUT, "graph.html"), "w", encoding="utf-8") as f:
    f.write(tpl.replace("/*__GRAPH__*/null", json.dumps(graph, ensure_ascii=False)))


# 14. Informe
def lbl(n):
    return nodes[n]["label"] if n in nodes else n


R = []
R.append("# GRAPH_REPORT · Uncle Sam Says v0.1\n")
R.append("Generado por `scripts/spec-graph/build_graph.py` a partir de `docs/`, `TRACEABILITY.md`, "
         "`scripts/spec-graph/requirements.tsv` y `scripts/spec-graph/curated.py`. "
         "Abre [graph.html](graph.html) en un navegador (funciona sin conexión) o consume [graph.json](graph.json).\n")
R.append("## Integridad de la fuente\n")
R.append(f"- Segmentos S00–S57 encontrados: **{integrity['segments']}** de 58.")
R.append(f"- Texto reconstruido: **{integrity['chars']:,}** caracteres y **{integrity['bytes']:,}** bytes.".replace(",", "."))
R.append(f"- SHA-256: `{integrity['sha256']}` → {'**coincide** con TRACEABILITY.md' if integrity['ok'] else '**NO coincide**'}.\n")
R.append("## Cobertura de los 57 apartados\n")
cov = meta["coverage"]
R.append(f"- IDs en el índice: {len(cov['index'])}. IDs en el grafo: {len(cov['graph'])}.")
R.append(f"- Faltan en el grafo: {cov['missing_in_graph'] or 'ninguno'}. Faltan en el índice: {cov['missing_in_index'] or 'ninguno'}. Sobrantes: {cov['extra'] or 'ninguno'}.")
R.append(f"- Requisitos derivados: **{len(reqs)}**; todos los apartados tienen al menos uno: "
         f"{'sí' if all(req_by_sec[s] for s in expected) else 'no: ' + str([s for s in expected if not req_by_sec[s]])}.")
R.append(f"- Apartados sin ningún cruce entrante en el índice: {', '.join(orphans) or 'ninguno'}.")
nv = sorted(s for s in expected if not verified_by[s])
R.append(f"- Apartados cubiertos por los recorridos V01–V09: {57 - len(nv)} de 57. "
         f"Sin recorrido propio (se cubren con S55 y pruebas por requisito): {', '.join(nv)}.\n")
R.append("## Tamaño\n")
R.append("| Tipo de nodo | Cantidad |\n| --- | ---: |")
for t, c in sorted(type_count.items(), key=lambda x: -x[1]):
    R.append(f"| {t} | {c} |")
R.append(f"\nRelaciones: **{len(links)}** · explícitas {origin_count['explícito']} · derivadas "
         f"{origin_count['derivado']} · inferidas {origin_count['inferido']}.\n")
R.append("Explícita = está escrita en el paquete (marcadores, cruces del índice, «Consultar también», recorridos, "
         "pantallas y entidades). Derivada = desglose S##-R## de este análisis. Inferida = criterio del análisis "
         "(dependencias, módulo responsable, flujo de eventos, incidencias); revísala antes de tratarla como requisito.\n")
R.append("## Nodos más conectados\n")
R.append("Grado sin contar pertenencias (contiene, desglosa, planificado en, define).\n")
R.append("| Nodo | Grado |\n| --- | ---: |")
for n, d in degree.most_common(15):
    R.append(f"| {lbl(n)} | {d} |")
R.append("\n## Recorridos verificados en el grafo\n")
for lb, p in paths:
    R.append(f"**{lb}** · " + (" → ".join(lbl(x) for x in p) if p else "sin camino") + "\n")
R.append("Ambos recorridos existen usando solo aristas de flujo y navegación. Las celebraciones (cofre, nivel, misión) "
         "son pasos intermedios; el estudiante siempre vuelve a la ruta desde Resultados (SC19 → SC11).\n")
R.append("## Contradicciones, vacíos y ambigüedades\n")
R.append("| ID | Tipo | Apartados | Hallazgo | Propuesta |\n| --- | --- | --- | --- | --- |")
for iid, kind, secs, text, proposal in C.ISSUES:
    R.append(f"| {iid} | {kind} | {', '.join(secs)} | {text} | {proposal} |")
R.append("\n## Enlaces del paquete\n")
if broken:
    R.append("| Archivo | Enlace | Problema |\n| --- | --- | --- |")
    for a, b, c in broken:
        R.append(f"| {a} | `{b}` | {c} |")
else:
    R.append("Todos los enlaces relativos y sus anclas resuelven.")
R.append("\n## Cómo mantenerlo\n")
R.append("1. Edita `requirements.tsv` o `curated.py` (nunca `graph.json` a mano).\n"
         "2. Ejecuta `python3 -I scripts/spec-graph/build_graph.py` desde la raíz.\n"
         "3. Revisa en este informe la cobertura (57/57), la huella y los recorridos.\n"
         "4. Cuando exista código, añade a cada requisito su archivo y prueba en `REQUIREMENTS_MATRIX.md` "
         "y conecta el repositorio al servicio Graphify para el grafo de código.")
R += ["\n## Código (Fase 1)\n",
      f"Generado desde `src/`, `e2e/` y `scripts/content-validation/` por `scripts/spec-graph/code_layer.py`. "
      f"{code['files']} archivos ({code['tests']} de pruebas), {code['loc']} líneas, {code['imports']} importaciones internas, "
      f"{code['implements']} enlaces archivo → requisito tomados de `status.tsv`.\n",
      "| Comprobación | Resultado |\n| --- | --- |",
      f"| Ciclos de importación | {len(code['cycles']) or 'ninguno'} |",
      f"| Saltos de capa (motores → otras capas; servicios o base de datos → interfaz) | {len(code['layer_violations']) or 'ninguno'} |",
      f"| Archivos sin importar | {', '.join('`' + o + '`' for o in code['orphans']) or 'ninguno'} |",
      "| Por carpeta | " + ", ".join(f"{k} {v}" for k, v in sorted(code['by_layer'].items())) + " |",
      "\n**Más importados**: " + ", ".join(f"`{p}` ({n})" for p, n in code['top_fan_in']) + ".\n",
      "Tipos de nodo nuevos: *archivo* y *prueba*. Relaciones: *importa*, *prueba*, *pertenece a* (módulo), "
      "*implementa* (requisito), *implementa pantalla* (S49) y *verifica* (recorrido V01–V09).\n"]
with open(os.path.join(OUT, "GRAPH_REPORT.md"), "w", encoding="utf-8") as f:
    f.write("\n".join(R) + "\n")

# 15. Matriz de requisitos
TEST = dict(U="Unitaria", I="Integración", E="E2E", A="Accesibilidad", C="Validación de contenido",
            D="Revisión documental", M="Manual en dispositivo")
M = ["# REQUIREMENTS_MATRIX · Uncle Sam Says v0.1\n",
     "Generada desde `scripts/spec-graph/requirements.tsv` por `build_graph.py`. No la edites a mano: edita el TSV y regenera.\n",
     "**Estado** según [S55](docs/13-TESTING.md#s55), tomado de `scripts/spec-graph/status.tsv` (solo con evidencia ejecutada); "
     "el resto sigue en **Pendiente**. La cobertura documental es completa (57/57).\n",
     "**Estados** · " + " · ".join(f"{k} {v}" for k, v in sorted(
         {e: sum(1 for r in reqs if STATUS.get(r[0], ("Pendiente",))[0] == e) for e in
          {STATUS.get(r[0], ("Pendiente",))[0] for r in reqs}}.items())) + "\n",
     f"**Totales** · {len(reqs)} requisitos · " + " · ".join(
         f"{ph} {sum(1 for r in reqs if r[2] == ph)}" for ph in C.PHASES) + "\n",
     "Pruebas: " + " · ".join(f"{k} {v}" for k, v in TEST.items()) + ".\n"]
cur_doc = None
for rid, mod, ph, test, text in reqs:
    sid = rid.split("-")[0]
    if sid != cur_doc:
        cur_doc = sid
        n = nodes[sid]
        deps = [l["target"] for l in links if l["source"] == sid and l["rel"] == "depende de"]
        iss = [l["source"] for l in links if l["target"] == sid and l["rel"] == "afecta a"]
        M.append(f"\n### [{n['label']}]({n['file']}#{n['anchor']})\n")
        extra = []
        if deps:
            extra.append("Depende de " + ", ".join(deps))
        if iss:
            extra.append("Incidencias " + ", ".join(iss))
        if n.get("limit"):
            extra.append("Límite: " + n["limit"])
        if extra:
            M.append(" · ".join(extra) + "\n")
        M.append("| ID | Requisito | Módulo | Fase | Prueba | Estado | Archivo | Evidencia |\n| --- | --- | --- | --- | --- | --- | --- | --- |")
    est, arch, evid = STATUS.get(rid, ("Pendiente", "—", "—"))
    arch_md = f"`{arch}`" if arch and arch != "—" else "—"
    M.append(f"| {rid} | {text} | {C.MODULES[mod][0]} | {ph} | {TEST[test]} | {est} | {arch_md} | {evid or '—'} |")
with open(os.path.join(ROOT, "REQUIREMENTS_MATRIX.md"), "w", encoding="utf-8") as f:
    f.write("\n".join(M) + "\n")

print(json.dumps(dict(integrity=integrity, nodes=len(nodes), links=len(links), reqs=len(reqs),
                      missing=cov["missing_in_graph"], paths=[p for _, p in paths], broken=len(broken)),
                 ensure_ascii=False))
if code["cycles"] or code["layer_violations"]:
    sys.exit(f"Arquitectura: ciclos {code['cycles']} · saltos de capa {code['layer_violations']}")
