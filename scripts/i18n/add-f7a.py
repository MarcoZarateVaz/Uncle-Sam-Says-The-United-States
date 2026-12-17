"""Respuestas aceptadas en la retroalimentación y reporte desde la lección (Fase 7 previa). Idempotente.
zh, tl y vi sin revisar (S10). Uso: python3 -I scripts/i18n/add-f7a.py"""
import json, pathlib
L = ["en", "es", "zh", "tl", "vi"]
root = pathlib.Path(__file__).resolve().parents[2] / "src/i18n/locales"
R = {}
def add(key, *v): R[key] = v
add("acceptedAnswers","Accepted answers ({{count}}):","Respuestas aceptadas ({{count}}):","可接受的答案（{{count}}）：","Mga tinatanggap na sagot ({{count}}):","Các câu trả lời được chấp nhận ({{count}}):")
add("acceptedNeed","You need {{n}} of them.","Debes dar {{n}}.","需要回答其中 {{n}} 个。","Kailangan mo ng {{n}} sa mga ito.","Bạn cần nêu {{n}} câu.")
add("reportShort","Report","Reportar","报告","I-report","Báo cáo")
for i,l in enumerate(L):
    f=root/f"{l}.json"; d=json.loads(f.read_text(encoding="utf-8"))
    for key,v in R.items(): d.setdefault("lesson",{})[key]=v[i]
    f.write_text(json.dumps(d,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
print("ok",len(R))
