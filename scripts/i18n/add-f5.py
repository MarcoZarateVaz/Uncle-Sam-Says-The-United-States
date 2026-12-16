"""Añade los textos de la Fase 5 (estadísticas, preparación y práctica adaptativa) a los cinco idiomas.
es y en son revisables; zh, tl y vi son borradores automáticos sin revisar por una persona (S10).
Uso: python3 -I scripts/i18n/add-f5.py   (idempotente)."""
import json, pathlib
L = ["en", "es", "zh", "tl", "vi"]
root = pathlib.Path(__file__).resolve().parents[2] / "src/i18n/locales"
T = lambda *a: tuple(a)
UI = {
 "stats": {
  "readiness": T("Your readiness","Tu preparación","你的准备程度","Ang iyong kahandaan","Mức độ sẵn sàng của bạn"),
  "insufficient": T("There is not enough evidence yet to estimate your readiness.","Todavía no hay evidencia suficiente para estimar tu preparación.","目前证据不足，还无法估计你的准备程度。","Wala pang sapat na ebidensya para tantiyahin ang iyong kahandaan.","Chưa đủ bằng chứng để ước tính mức độ sẵn sàng của bạn."),
  "insufficientHow": T("Answer at least 10 civics questions in lessons or practice and an estimate will appear. Skills you have not practiced stay blank.","Responde al menos 10 preguntas de civismo en lecciones o práctica y aparecerá una estimación. Las habilidades que no has practicado quedan en blanco.","在课程或练习中至少回答 10 道公民知识题，就会出现估计值。没练过的技能会保持空白。","Sumagot ng hindi bababa sa 10 tanong sa sibika sa mga aralin o pagsasanay at lalabas ang pagtataya. Mananatiling blangko ang mga kasanayang hindi mo pa nasasanay.","Hãy trả lời ít nhất 10 câu hỏi công dân trong bài học hoặc luyện tập để có ước tính. Kỹ năng chưa luyện sẽ để trống."),
  "coverage": T("This estimate is backed by {{pct}}% of the evidence it would ideally use.","Esta estimación se apoya en el {{pct}} % de la evidencia que idealmente usaría.","此估计依据了理想证据的 {{pct}}%。","Ang tantiyang ito ay sinusuportahan ng {{pct}}% ng ebidensyang gagamitin sana.","Ước tính này dựa trên {{pct}}% bằng chứng lý tưởng."),
  "notProbability": T("This is a practice estimate, not the probability of passing your interview.","Es una estimación de práctica, no la probabilidad de aprobar tu entrevista.","这只是练习估计，不代表通过面试的概率。","Tantiya ito sa pagsasanay, hindi ang posibilidad na makapasa sa iyong panayam.","Đây chỉ là ước tính khi luyện tập, không phải xác suất đậu phỏng vấn."),
  "breakdown": T("Breakdown","Desglose","明细","Detalye","Chi tiết"),
  "noEvidence": T("No evidence yet","Sin evidencia todavía","暂无证据","Wala pang ebidensya","Chưa có bằng chứng"),
  "needMore": T("{{have}} of {{need}} needed","{{have}} de {{need}} necesarias","需要 {{need}}，已有 {{have}}","{{have}} sa {{need}} na kailangan","{{have}} trên {{need}} cần thiết"),
  "component": {
   "civic": T("Civics knowledge","Conocimiento cívico","公民知识","Kaalaman sa sibika","Kiến thức công dân"),
   "listening": T("Listening","Comprensión auditiva","听力","Pakikinig","Nghe"),
   "reading": T("Reading","Lectura","阅读","Pagbasa","Đọc"),
   "writing": T("Writing","Escritura","书写","Pagsulat","Viết"),
   "speaking": T("Speaking","Expresión oral","口语","Pagsasalita","Nói"),
   "simulations": T("Official-format mock exams","Simulacros con formato oficial","官方格式模拟考试","Mga mock exam na may opisyal na format","Thi thử theo định dạng chính thức"),
   "consistency": T("Consistency","Consistencia","稳定性","Konsistensya","Tính ổn định"),
  },
  "today": T("Today","Hoy","今天","Ngayon","Hôm nay"),
  "studied": T("You have studied {{studied}} of {{total}} questions.","Has estudiado {{studied}} de {{total}} preguntas.","你已学习 {{total}} 道题中的 {{studied}} 道。","Napag-aralan mo na ang {{studied}} sa {{total}} na tanong.","Bạn đã học {{studied}} trên {{total}} câu hỏi."),
  "queue": {
   "due": T("Reviews due","Repasos pendientes","待复习","Mga dapat balikan","Cần ôn lại"),
   "errors": T("Mistakes to reinforce","Errores por reforzar","需要巩固的错误","Mga pagkakamaling dapat palakasin","Lỗi cần củng cố"),
   "new": T("New questions","Preguntas nuevas","新题","Mga bagong tanong","Câu hỏi mới"),
   "upcoming": T("Coming in the next days","Próximos días","未来几天","Sa susunod na mga araw","Những ngày tới"),
  },
  "recommendations": T("Suggestions","Sugerencias","建议","Mga mungkahi","Gợi ý"),
  "noRecommendations": T("No suggestions yet. Keep studying and they will appear here.","Aún no hay sugerencias. Sigue estudiando y aparecerán aquí.","暂无建议。继续学习，建议会出现在这里。","Wala pang mungkahi. Magpatuloy sa pag-aaral at lalabas ang mga ito rito.","Chưa có gợi ý. Cứ học tiếp và gợi ý sẽ xuất hiện ở đây."),
  "byCategory": T("By category","Por categoría","按类别","Ayon sa kategorya","Theo danh mục"),
  "studiedOf": T("{{studied}} of {{total}} studied","{{studied}} de {{total}} estudiadas","已学 {{studied}}/{{total}}","{{studied}} sa {{total}} ang napag-aralan","Đã học {{studied}}/{{total}}"),
  "rule": {
   "weakCategory": T("You miss more questions in {{category}}. A short practice there would help.","Fallas más preguntas de {{category}}. Una práctica corta de ese tema te ayudaría.","你在“{{category}}”中错得较多。针对它做一次简短练习会有帮助。","Mas marami kang mali sa {{category}}. Makakatulong ang maikling pagsasanay doon.","Bạn sai nhiều hơn ở {{category}}. Một buổi luyện ngắn về chủ đề này sẽ giúp ích."),
   "recognitionNotRecall": T("You recognize answers among options but struggle to write them. Try more written answers.","Reconoces las respuestas entre opciones, pero te cuesta escribirlas. Prueba con más respuestas escritas.","你能从选项中认出答案，但写出来有困难。多做书面作答吧。","Nakikilala mo ang sagot sa mga opsyon pero nahihirapan kang isulat. Subukan ang mas maraming nakasulat na sagot.","Bạn nhận ra đáp án trong các lựa chọn nhưng khó viết ra. Hãy thử thêm câu trả lời viết."),
   "listeningBehind": T("You know the content but listening is behind. Try more listening exercises.","Conoces el contenido, pero la comprensión auditiva va por detrás. Prueba más ejercicios de escucha.","你掌握了内容，但听力落后。多做听力练习吧。","Alam mo ang nilalaman pero nahuhuli ang pakikinig. Subukan ang mas maraming pakikinig.","Bạn nắm nội dung nhưng kỹ năng nghe còn chậm. Hãy luyện nghe nhiều hơn."),
   "speakingBehind": T("You know the content but speaking is behind. Try more speaking practice.","Conoces el contenido, pero hablar te cuesta más. Prueba más práctica oral.","你掌握了内容，但口语较弱。多做口语练习吧。","Alam mo ang nilalaman pero mas nahihirapan ka sa pagsasalita. Subukan ang mas maraming pagsasanay sa pagsasalita.","Bạn nắm nội dung nhưng nói còn khó. Hãy luyện nói nhiều hơn."),
   "tooManyHints": T("You use many hints. We will reduce them little by little.","Usas muchas pistas. Las iremos reduciendo poco a poco.","你用了很多提示。我们会逐步减少提示。","Marami kang ginagamit na pahiwatig. Unti-unti natin itong babawasan.","Bạn dùng nhiều gợi ý. Chúng tôi sẽ giảm dần."),
   "forgotten": T("{{count}} questions you knew well need a refresh.","{{count}} preguntas que sabías bien necesitan un repaso.","你曾掌握得很好的 {{count}} 道题需要复习。","{{count}} tanong na mahusay mong alam ang kailangang balikan.","{{count}} câu bạn từng biết rõ cần ôn lại."),
   "masteredTopic": T("You master {{category}}. We will show it less often.","Dominas {{category}}. Lo mostraremos con menos frecuencia.","你已掌握“{{category}}”。我们会减少它出现的频率。","Gamay mo na ang {{category}}. Mas bihira na natin itong ipapakita.","Bạn đã thành thạo {{category}}. Chúng tôi sẽ hiển thị ít hơn."),
   "hardWords": T("You marked {{count}} words as difficult. Practice them in your personal dictionary.","Marcaste {{count}} palabras como difíciles. Practícalas en tu diccionario personal.","你把 {{count}} 个单词标为难词。去个人词典里练习吧。","Minarkahan mo ang {{count}} salita bilang mahirap. Sanayin ang mga ito sa iyong personal na diksyunaryo.","Bạn đã đánh dấu {{count}} từ là khó. Hãy luyện chúng trong từ điển cá nhân."),
  },
 },
 "practiceMode": {
  "review": {
   "title": T("Smart review","Repaso inteligente","智能复习","Matalinong pagbabalik-aral","Ôn tập thông minh"),
   "body": T("Questions you already studied and are due to review, most urgent first. Nothing new appears here.","Preguntas que ya estudiaste y toca repasar, las más urgentes primero. Aquí no aparece nada nuevo.","你学过且该复习的题，最紧急的在前。这里不会出现新内容。","Mga tanong na napag-aralan mo na at dapat balikan, pinakamahalaga muna. Walang bago rito.","Các câu bạn đã học và cần ôn, câu gấp nhất trước. Ở đây không có nội dung mới."),
   "empty": T("Nothing to review right now. Come back after studying a lesson.","No hay nada que repasar ahora. Vuelve después de estudiar una lección.","现在没有需要复习的内容。学完一课后再来。","Walang babalikan ngayon. Bumalik pagkatapos mag-aral ng aralin.","Hiện chưa có gì để ôn. Hãy quay lại sau khi học một bài."),
  },
  "errors": {
   "title": T("My mistakes","Mis errores","我的错误","Mga pagkakamali ko","Lỗi của tôi"),
   "body": T("Questions you recently missed. Getting them right a couple of times clears them.","Preguntas que fallaste hace poco. Acertarlas un par de veces las quita de la lista.","你最近答错的题。答对几次就会从清单中移除。","Mga tanong na kamakailan mong nagkamali. Mawawala sila sa listahan kapag nakuha mo nang ilang beses.","Các câu bạn vừa sai. Trả lời đúng vài lần sẽ xóa chúng khỏi danh sách."),
   "empty": T("You have no mistakes to reinforce. Nice work.","No tienes errores por reforzar. Buen trabajo.","没有需要巩固的错误。做得好。","Wala kang pagkakamaling dapat palakasin. Magaling.","Bạn không có lỗi nào cần củng cố. Làm tốt lắm."),
  },
  "single": {
   "title": T("Practice one question","Practicar una pregunta","练习一道题","Magsanay ng isang tanong","Luyện một câu hỏi"),
   "body": T("Pick any question and practice it as many times as you like.","Elige cualquier pregunta y practícala las veces que quieras.","任选一道题，想练几次就练几次。","Pumili ng anumang tanong at sanayin ito nang ilang beses.","Chọn một câu hỏi bất kỳ và luyện bao nhiêu lần tùy ý."),
   "choose": T("Question","Pregunta","题目","Tanong","Câu hỏi"),
   "placeholder": T("Choose a question","Elige una pregunta","选择题目","Pumili ng tanong","Chọn câu hỏi"),
   "empty": T("There are no questions available.","No hay preguntas disponibles.","没有可用的题目。","Walang magagamit na tanong.","Không có câu hỏi nào."),
  },
  "done": T("Done: {{ok}} correct, {{miss}} to review again.","Terminado: {{ok}} correctas, {{miss}} para volver a repasar.","完成：答对 {{ok}} 道，{{miss}} 道需再复习。","Tapos: {{ok}} ang tama, {{miss}} ang babalikan.","Xong: đúng {{ok}}, cần ôn lại {{miss}}."),
  "noPenalty": T("Practice never costs you lives or progress.","La práctica nunca te quita vidas ni progreso.","练习不会扣除生命或进度。","Hindi ka mawawalan ng buhay o progreso sa pagsasanay.","Luyện tập không bao giờ làm mất mạng hay tiến độ."),
  "available": T("Questions ready: {{count}}","Preguntas listas: {{count}}","可用题目：{{count}}","Mga tanong na handa: {{count}}","Số câu sẵn sàng: {{count}}"),
  "again": T("Practice again","Practicar otra vez","再练一次","Magsanay muli","Luyện lại"),
  "start": T("Start","Empezar","开始","Magsimula","Bắt đầu"),
  "back": T("Back to practice","Volver a Practicar","返回练习","Bumalik sa pagsasanay","Quay lại luyện tập"),
  "progress": T("Question {{n}} of {{total}}","Pregunta {{n}} de {{total}}","第 {{n}} 题，共 {{total}} 题","Tanong {{n}} sa {{total}}","Câu {{n}} trên {{total}}"),
 },
}
EXTRA = {
 ("screens","review"): T("Smart review","Repaso inteligente","智能复习","Matalinong pagbabalik-aral","Ôn tập thông minh"),
 ("practice.desc","review"): T("Questions you studied that are due to review.","Preguntas ya estudiadas que toca repasar.","该复习的已学题目。","Mga napag-aralang tanong na dapat balikan.","Các câu đã học đến hạn ôn lại."),
 ("practice.desc","errors"): T("Reinforce the questions you missed.","Refuerza las preguntas que fallaste.","巩固你答错的题。","Palakasin ang mga tanong na nagkamali ka.","Củng cố các câu bạn đã sai."),
 ("practice.desc","individual"): T("Choose one question and practice it.","Elige una pregunta y practícala.","选一道题来练习。","Pumili ng isang tanong at sanayin ito.","Chọn một câu hỏi để luyện."),
 ("practice.desc","stats"): T("Your readiness, progress and suggestions.","Tu preparación, progreso y sugerencias.","你的准备程度、进度和建议。","Ang iyong kahandaan, progreso at mga mungkahi.","Mức độ sẵn sàng, tiến độ và gợi ý của bạn."),
}
def pick(n,i):
    return n[i] if isinstance(n,tuple) else {k:pick(v,i) for k,v in n.items()}
for i,l in enumerate(L):
    f=root/f"{l}.json"; d=json.loads(f.read_text(encoding="utf-8"))
    for ns,node in UI.items(): d[ns]=pick(node,i)
    for (path,key),v in EXTRA.items():
        cur=d
        for part in path.split("."): cur=cur.setdefault(part,{})
        cur[key]=v[i]
    feats=d.get("coming",{}).get("features",{})
    for k in ("errors","individual","stats"): feats.pop(k,None)
    f.write_text(json.dumps(d,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
print("ok")
