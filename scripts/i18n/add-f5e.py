"""Textos de la voz en conversaciones y entrevista y del historial (Fase 5, parte 5). zh, tl y vi sin revisar (S10).
Uso: python3 -I scripts/i18n/add-f5e.py   (idempotente)."""
import json, pathlib
L = ["en", "es", "zh", "tl", "vi"]
root = pathlib.Path(__file__).resolve().parents[2] / "src/i18n/locales"
T = lambda *a: tuple(a)
EXTRA = {
 ("conversation","useVoice"): T("Answer by speaking","Responder hablando","用语音回答","Sumagot sa pagsasalita","Trả lời bằng giọng nói"),
 ("conversation","typeInstead"): T("Type instead","Escribir en su lugar","改为键入","Mag-type na lang","Gõ thay thế"),
 ("conversation","voiceReview"): T("What we hear goes into the answer box. Check it, fix it if needed and send it.","Lo que oímos pasa al cuadro de respuesta. Revísalo, corrígelo si hace falta y envíalo.","听到的内容会进入回答框。请检查，必要时修改后发送。","Ang maririnig namin ay ilalagay sa kahon ng sagot. Suriin, ayusin kung kailangan at ipadala.","Nội dung nghe được sẽ vào ô trả lời. Hãy kiểm tra, sửa nếu cần rồi gửi."),
 ("conversation","spoken"): T("spoken","hablada","口述","binigkas","nói"),
 ("conversation","byVoice"): T("{{count}} by voice","{{count}} por voz","{{count}} 次语音","{{count}} sa boses","{{count}} bằng giọng nói"),
 ("history","recent"): T("Recent practice","Práctica reciente","最近的练习","Kamakailang pagsasanay","Luyện tập gần đây"),
 ("interview","speechSummary"): T("{{count}} spoken answers, {{ok}} correct, average confidence {{conf}}%","{{count}} respuestas habladas, {{ok}} correctas, confianza media {{conf}} %","{{count}} 个口述回答，{{ok}} 个正确，平均置信度 {{conf}}%","{{count}} sagot na binigkas, {{ok}} ang tama, average na kumpiyansa {{conf}}%","{{count}} câu nói, {{ok}} đúng, độ tin cậy trung bình {{conf}}%"),
}
for i,l in enumerate(L):
    f=root/f"{l}.more.json"; d=json.loads(f.read_text(encoding="utf-8"))
    for (ns,key),v in EXTRA.items():
        d.setdefault(ns,{})[key]=v[i]
    f.write_text(json.dumps(d,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
print("ok")
