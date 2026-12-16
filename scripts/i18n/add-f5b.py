"""Textos del centro de práctica (Fase 5, parte 2). zh, tl y vi son borradores automáticos sin revisar (S10).
Uso: python3 -I scripts/i18n/add-f5b.py   (idempotente)."""
import json, pathlib
L = ["en", "es", "zh", "tl", "vi"]
root = pathlib.Path(__file__).resolve().parents[2] / "src/i18n/locales"
T = lambda *a: tuple(a)
UI = {
 "practiceCenter": {
  "daily": T("Today's suggestion","Sugerencia de hoy","今日建议","Mungkahi ngayon","Gợi ý hôm nay"),
  "dailyDefault": T("Study a lesson or practice a few questions and a personal suggestion will appear here.","Estudia una lección o practica unas preguntas y aquí aparecerá una sugerencia personal.","学一课或练习几道题，这里就会出现个性化建议。","Mag-aral ng aralin o magsanay ng ilang tanong at lalabas dito ang personal na mungkahi.","Học một bài hoặc luyện vài câu, gợi ý riêng sẽ xuất hiện ở đây."),
  "duration": T("How long do you have?","¿Cuánto tiempo tienes?","你有多少时间？","Gaano katagal ang oras mo?","Bạn có bao nhiêu thời gian?"),
  "minutes": T("{{count}} min","{{count}} min","{{count}} 分钟","{{count}} min","{{count}} phút"),
  "durationNote": T("About {{count}} questions per session.","Unas {{count}} preguntas por sesión.","每次约 {{count}} 道题。","Mga {{count}} tanong bawat sesyon.","Khoảng {{count}} câu mỗi buổi."),
  "soon": T("Coming soon","Próximamente","即将推出","Malapit na","Sắp có"),
  "group": {
   "questions": T("Questions","Preguntas","题目","Mga tanong","Câu hỏi"),
   "skills": T("Skills","Habilidades","技能","Mga kasanayan","Kỹ năng"),
   "progress": T("Progress","Progreso","进度","Pag-unlad","Tiến độ"),
  },
  "due": {"title": T("Pending questions","Preguntas pendientes","待复习题目","Mga nakabinbing tanong","Câu hỏi đến hạn"),
          "desc": T("Only what is due today.","Solo lo que toca hoy.","仅今天到期的内容。","Ang nakatakda lang ngayon.","Chỉ những câu đến hạn hôm nay.")},
  "new": {"title": T("Never practiced","Nunca practicadas","从未练习","Hindi pa nasasanay","Chưa từng luyện"),
          "desc": T("Questions you have not seen yet.","Preguntas que aún no has visto.","你还没见过的题。","Mga tanong na hindi mo pa nakikita.","Các câu bạn chưa gặp.")},
  "quick": {"title": T("Quick practice","Práctica rápida","快速练习","Mabilis na pagsasanay","Luyện nhanh"),
            "desc": T("A balanced mix chosen for you.","Una mezcla equilibrada elegida por ti.","为你挑选的均衡组合。","Balanseng halo na pinili para sa iyo.","Một bộ câu cân bằng được chọn cho bạn.")},
  "random": {"title": T("Random questions","Preguntas aleatorias","随机题目","Mga random na tanong","Câu hỏi ngẫu nhiên"),
             "desc": T("Any question, no priorities.","Cualquier pregunta, sin prioridades.","任意题目，不分优先级。","Anumang tanong, walang prayoridad.","Câu bất kỳ, không ưu tiên.")},
  "topic": {"title": T("Specific topics","Temas específicos","特定主题","Mga partikular na paksa","Chủ đề cụ thể"),
            "desc": T("Practice one category of the test.","Practica una categoría del examen.","练习考试的某一类别。","Magsanay ng isang kategorya ng pagsusulit.","Luyện một mục của bài thi.")},
  "myState": {"desc": T("Your state's answers, verified and up to date.","Las respuestas de tu estado, verificadas y al día.","你所在州的答案，已核实并保持最新。","Ang mga sagot ng iyong estado, beripikado at napapanahon.","Đáp án của tiểu bang bạn, đã xác minh và cập nhật.")},
 },
}
EXTRA = {
 ("practiceMode.due","title"): T("Pending questions","Preguntas pendientes","待复习题目","Mga nakabinbing tanong","Câu hỏi đến hạn"),
 ("practiceMode.due","body"): T("Studied questions that are due today.","Preguntas estudiadas que toca repasar hoy.","今天到期的已学题目。","Mga napag-aralang tanong na dapat balikan ngayon.","Các câu đã học đến hạn ôn hôm nay."),
 ("practiceMode.due","empty"): T("Nothing is due today.","Hoy no hay nada pendiente.","今天没有到期内容。","Walang nakabinbin ngayon.","Hôm nay không có câu nào đến hạn."),
 ("practiceMode.new","title"): T("Never practiced","Nunca practicadas","从未练习","Hindi pa nasasanay","Chưa từng luyện"),
 ("practiceMode.new","body"): T("Questions you have not answered yet.","Preguntas que aún no has respondido.","你还没回答过的题。","Mga tanong na hindi mo pa nasasagot.","Các câu bạn chưa trả lời."),
 ("practiceMode.new","empty"): T("You have seen every question.","Ya has visto todas las preguntas.","你已见过所有题目。","Nakita mo na ang lahat ng tanong.","Bạn đã gặp mọi câu hỏi."),
 ("practiceMode.quick","title"): T("Quick practice","Práctica rápida","快速练习","Mabilis na pagsasanay","Luyện nhanh"),
 ("practiceMode.quick","body"): T("A balanced mix of questions chosen for you.","Una mezcla equilibrada de preguntas elegida por ti.","为你挑选的均衡题目组合。","Balanseng halo ng mga tanong na pinili para sa iyo.","Một bộ câu cân bằng được chọn cho bạn."),
 ("practiceMode.quick","empty"): T("There are no questions available.","No hay preguntas disponibles.","没有可用的题目。","Walang magagamit na tanong.","Không có câu hỏi nào."),
 ("practiceMode.random","title"): T("Random questions","Preguntas aleatorias","随机题目","Mga random na tanong","Câu hỏi ngẫu nhiên"),
 ("practiceMode.random","body"): T("Questions in random order, without repeats in the session.","Preguntas en orden aleatorio, sin repetir en la sesión.","随机顺序的题目，本次不重复。","Mga tanong sa random na ayos, walang ulit sa sesyon.","Câu hỏi thứ tự ngẫu nhiên, không lặp trong buổi."),
 ("practiceMode.random","empty"): T("There are no questions available.","No hay preguntas disponibles.","没有可用的题目。","Walang magagamit na tanong.","Không có câu hỏi nào."),
 ("practiceMode.topic","title"): T("Specific topics","Temas específicos","特定主题","Mga partikular na paksa","Chủ đề cụ thể"),
 ("practiceMode.topic","body"): T("Choose a category and practice only that.","Elige una categoría y practica solo eso.","选择一个类别，只练习它。","Pumili ng kategorya at iyon lang ang sanayin.","Chọn một mục và chỉ luyện mục đó."),
 ("practiceMode.topic","choose"): T("Category","Categoría","类别","Kategorya","Mục"),
 ("practiceMode.topic","placeholder"): T("Choose a category","Elige una categoría","选择类别","Pumili ng kategorya","Chọn một mục"),
 ("practiceMode.topic","empty"): T("Choose a category to begin.","Elige una categoría para empezar.","选择类别以开始。","Pumili ng kategorya para magsimula.","Chọn một mục để bắt đầu."),
 ("practice","more"): T("Conversations and the interview simulator arrive in a later update.","Las conversaciones y el simulador de entrevista llegan en una actualización posterior.","对话和面试模拟将在后续更新中推出。","Darating sa susunod na update ang mga pag-uusap at ang interview simulator.","Hội thoại và mô phỏng phỏng vấn sẽ có trong bản cập nhật sau."),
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
    f.write_text(json.dumps(d,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
print("ok")
