"""Textos de las conversaciones (Fase 5, parte 3) en `<idioma>.more.json`. zh, tl y vi son borradores sin revisar (S10).
Uso: python3 -I scripts/i18n/add-f5c.py   (idempotente)."""
import json, pathlib
L = ["en", "es", "zh", "tl", "vi"]
root = pathlib.Path(__file__).resolve().parents[2] / "src/i18n/locales"
T = lambda *a: tuple(a)
UI = {
 "conversation": {
  "body": T("Short talks with an officer character. Listen, tap an answer or type your own. Nothing here costs lives or progress.","Charlas cortas con un personaje que hace de oficial. Escucha, toca una respuesta o escribe la tuya. Nada de esto cuesta vidas ni progreso.","与“官员”角色进行简短对话。听一听，点选答案或自己输入。这里不会扣生命或进度。","Maiikling usapan sa isang karakter na parang opisyal. Makinig, pumili ng sagot o mag-type ng sarili mo. Walang nababawas na buhay o pag-unlad.","Các cuộc trò chuyện ngắn với nhân vật đóng vai viên chức. Nghe, chọn câu trả lời hoặc tự gõ. Không mất mạng hay tiến độ."),
  "level": T("Level {{level}}","Nivel {{level}}","第 {{level}} 级","Antas {{level}}","Cấp {{level}}"),
  "officer": T("Officer","Oficial","官员","Opisyal","Viên chức"),
  "you": T("You","Tú","你","Ikaw","Bạn"),
  "translate": T("Translate","Traducir","翻译","Isalin","Dịch"),
  "explain": T("Explain","Explicar","解释","Ipaliwanag","Giải thích"),
  "noTranslation": T("There is no translation in your language yet. Use the explanation or listen again slowly.","Aún no hay traducción en tu idioma. Usa la explicación o escucha de nuevo despacio.","你的语言暂无翻译。可以看解释，或放慢速度再听一遍。","Wala pang salin sa iyong wika. Gamitin ang paliwanag o makinig muli nang mabagal.","Chưa có bản dịch cho ngôn ngữ của bạn. Hãy xem phần giải thích hoặc nghe lại chậm."),
  "yourAnswer": T("Your answer (in English)","Tu respuesta (en inglés)","你的回答（英语）","Ang sagot mo (sa Ingles)","Câu trả lời của bạn (tiếng Anh)"),
  "send": T("Send","Enviar","发送","Ipadala","Gửi"),
  "orTap": T("Or tap an answer","O toca una respuesta","或点选一个回答","O pumili ng sagot","Hoặc chọn một câu trả lời"),
  "retry": T("Not quite. Try again ({{count}} left before we show an example).","No del todo. Inténtalo de nuevo (te queda {{count}} antes de mostrarte un ejemplo).","不太对。再试一次（还剩 {{count}} 次，之后会显示示例）。","Hindi pa tama. Subukan muli ({{count}} na lang bago ipakita ang halimbawa).","Chưa đúng. Thử lại ({{count}} lần nữa trước khi hiện ví dụ)."),
  "recovered": T("Here is an example answer:","Un ejemplo de respuesta:","示例回答：","Narito ang halimbawang sagot:","Đây là câu trả lời mẫu:"),
  "good": T("Good answer. Let's continue.","Buena respuesta. Sigamos.","回答得好。继续吧。","Magandang sagot. Magpatuloy tayo.","Trả lời tốt. Tiếp tục nào."),
  "summary": T("{{ok}} of {{total}} answers were right on the first try.","{{ok}} de {{total}} respuestas fueron correctas al primer intento.","{{total}} 个回答中有 {{ok}} 个一次答对。","{{ok}} sa {{total}} na sagot ang tama sa unang subok.","{{ok}}/{{total}} câu trả lời đúng ngay lần đầu."),
  "history": T("History","Historial","记录","Kasaysayan","Lịch sử"),
  "accepted": T("Accepted","Aceptada","已接受","Tinanggap","Được chấp nhận"),
  "recoveredTurn": T("Example shown","Se mostró un ejemplo","已显示示例","Ipinakita ang halimbawa","Đã hiện ví dụ"),
  "again": T("Practice again","Practicar otra vez","再练一次","Magsanay muli","Luyện lại"),
  "others": T("Other conversations","Otras conversaciones","其他对话","Iba pang usapan","Cuộc trò chuyện khác"),
  "skill": {
   "listening": T("Listening","Comprensión auditiva","听力","Pakikinig","Nghe"),
   "speaking": T("Speaking","Expresión oral","口语","Pagsasalita","Nói"),
   "reading": T("Reading","Lectura","阅读","Pagbasa","Đọc"),
   "writing": T("Writing","Escritura","书写","Pagsulat","Viết"),
   "vocabulary": T("Vocabulary","Vocabulario","词汇","Bokabularyo","Từ vựng"),
   "civics": T("Civics","Civismo","公民知识","Sibika","Công dân"),
  },
 },
}
EXTRA = {
 ("practiceCenter.conversation","desc"): T("Short guided talks with an officer character.","Charlas guiadas cortas con un personaje oficial.","与官员角色的简短引导对话。","Maiikling gabay na usapan sa isang karakter na opisyal.","Trò chuyện ngắn có hướng dẫn với nhân vật viên chức."),
}
def pick(n,i):
    return n[i] if isinstance(n,tuple) else {k:pick(v,i) for k,v in n.items()}
for i,l in enumerate(L):
    f=root/f"{l}.more.json"; d=json.loads(f.read_text(encoding="utf-8"))
    for ns,node in UI.items(): d[ns]=pick(node,i)
    for (path,key),v in EXTRA.items():
        cur=d
        for part in path.split("."): cur=cur.setdefault(part,{})
        cur[key]=v[i]
    f.write_text(json.dumps(d,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
print("ok")
