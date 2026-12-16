"""Textos del simulador de entrevista (Fase 5, parte 4) en `<idioma>.more.json`. zh, tl y vi son borradores sin revisar (S10).
Uso: python3 -I scripts/i18n/add-f5d.py   (idempotente)."""
import json, pathlib
L = ["en", "es", "zh", "tl", "vi"]
root = pathlib.Path(__file__).resolve().parents[2] / "src/i18n/locales"
T = lambda *a: tuple(a)
def M(en, es, zh, tl, vi): return T(en, es, zh, tl, vi)
UI = {
 "interview": {
  "intro": T("Practice a naturalization interview with a virtual officer. Only the realistic mode follows the official format of your test version; the others are training.","Practica una entrevista de naturalización con un oficial virtual. Solo el modo realista sigue el formato oficial de tu versión del examen; los demás son entrenamiento.","与虚拟官员练习入籍面试。只有“真实”模式遵循你所选考试版本的官方格式，其余为训练。","Magsanay ng panayam sa naturalisasyon sa isang virtual na opisyal. Ang realistic mode lang ang sumusunod sa opisyal na format ng bersyon ng iyong pagsusulit; pagsasanay ang iba.","Luyện phỏng vấn nhập tịch với viên chức ảo. Chỉ chế độ thực tế theo đúng định dạng chính thức của phiên bản bài thi; các chế độ khác là luyện tập."),
  "fictional": T("Use made-up details only. This practice never asks for real documents or personal data.","Usa solo datos inventados. Esta práctica nunca pide documentos reales ni datos personales.","只使用虚构信息。本练习绝不会索要真实证件或个人数据。","Mga gawa-gawang detalye lang ang gamitin. Hindi kailanman hihingi ang pagsasanay na ito ng totoong dokumento o personal na datos.","Chỉ dùng thông tin giả định. Bài luyện này không bao giờ hỏi giấy tờ thật hay dữ liệu cá nhân."),
  "chooseMode": T("Choose a mode","Elige un modo","选择模式","Pumili ng mode","Chọn chế độ"),
  "official": T("Official format","Formato oficial","官方格式","Opisyal na format","Định dạng chính thức"),
  "training": T("Training","Entrenamiento","训练","Pagsasanay","Luyện tập"),
  "minutes": T("Time limit (minutes)","Tiempo límite (minutos)","时间限制（分钟）","Limitasyon ng oras (minuto)","Giới hạn thời gian (phút)"),
  "study6520": T("I qualify for the 65/20 exception","Me corresponde la excepción 65/20","我适用 65/20 例外","Kwalipikado ako sa 65/20","Tôi thuộc diện 65/20"),
  "start": T("Start interview","Empezar entrevista","开始面试","Simulan ang panayam","Bắt đầu phỏng vấn"),
  "problem": {
   "version": T("Choose your exam version in your profile first. The rules depend on it.","Primero elige tu versión del examen en el perfil. Las reglas dependen de ella.","请先在个人资料中选择考试版本。规则取决于它。","Piliin muna ang bersyon ng pagsusulit sa profile. Nakadepende rito ang mga patakaran.","Hãy chọn phiên bản bài thi trong hồ sơ trước. Quy tắc phụ thuộc vào đó."),
   "few": T("There are not enough verified questions today to follow the official format. Use a training mode.","Hoy no hay suficientes preguntas verificadas para seguir el formato oficial. Usa un modo de entrenamiento.","今天已核实的题目不足，无法遵循官方格式。请使用训练模式。","Kulang ang mga beripikadong tanong ngayon para sundin ang opisyal na format. Gumamit ng training mode.","Hôm nay không đủ câu hỏi đã xác minh để theo định dạng chính thức. Hãy dùng chế độ luyện tập."),
  },
  "officer": T("Officer","Oficial","官员","Opisyal","Viên chức"),
  "part": {
   "greeting": T("Greeting","Saludo","问候","Pagbati","Chào hỏi"),
   "civics": T("Civics question","Pregunta de civismo","公民知识题","Tanong sa sibika","Câu hỏi công dân"),
   "reading": T("Reading","Lectura","阅读","Pagbasa","Đọc"),
   "writing": T("Writing","Escritura","书写","Pagsulat","Viết"),
  },
  "progress": T("Item {{n}} of {{total}}","Elemento {{n}} de {{total}}","第 {{n}} 项，共 {{total}} 项","Aytem {{n}} sa {{total}}","Mục {{n}}/{{total}}"),
  "left": T("{{count}} s left","quedan {{count}} s","剩余 {{count}} 秒","may {{count}} s pa","còn {{count}} giây"),
  "dictation": T("Listen and write the sentence.","Escucha y escribe la oración.","听并写出这句话。","Makinig at isulat ang pangungusap.","Nghe và viết câu."),
  "showText": T("Show the text","Mostrar el texto","显示文字","Ipakita ang teksto","Hiện văn bản"),
  "hint": T("Hint","Pista","提示","Pahiwatig","Gợi ý"),
  "seconds": T("{{count}} s","{{count}} s","{{count}} 秒","{{count}} s","{{count}} giây"),
  "noData": T("No data","Sin datos","无数据","Walang datos","Không có dữ liệu"),
  "resultsTitle": T("Interview results","Resultados de la entrevista","面试结果","Resulta ng panayam","Kết quả phỏng vấn"),
  "officialLabel": T("Official format · {{name}}","Formato oficial · {{name}}","官方格式 · {{name}}","Opisyal na format · {{name}}","Định dạng chính thức · {{name}}"),
  "trainingLabel": T("Training, not the official format · {{name}}","Entrenamiento, no el formato oficial · {{name}}","训练，非官方格式 · {{name}}","Pagsasanay, hindi opisyal na format · {{name}}","Luyện tập, không phải định dạng chính thức · {{name}}"),
  "practiceResult": {
   "met": T("In this practice you reached the number of correct answers the rules ask for.","En esta práctica llegaste al número de aciertos que piden las reglas.","本次练习中你达到了规则要求的正确题数。","Sa pagsasanay na ito, naabot mo ang bilang ng tamang sagot na hinihingi ng mga patakaran.","Trong buổi luyện này bạn đạt số câu đúng mà quy tắc yêu cầu."),
   "not_met": T("In this practice you did not reach the correct answers the rules ask for. Review and try again.","En esta práctica no llegaste a los aciertos que piden las reglas. Repasa y vuelve a intentarlo.","本次练习中你没有达到规则要求的正确题数。复习后再试。","Sa pagsasanay na ito, hindi mo naabot ang tamang sagot na hinihingi. Balikan at subukan muli.","Trong buổi luyện này bạn chưa đạt số câu đúng yêu cầu. Hãy ôn lại và thử lại."),
   "incomplete": T("The interview did not finish, so there is no result.","La entrevista no terminó, así que no hay resultado.","面试未完成，因此没有结果。","Hindi natapos ang panayam kaya walang resulta.","Buổi phỏng vấn chưa kết thúc nên chưa có kết quả."),
  },
  "notAPrediction": T("This is practice only. It does not predict the result of a real interview.","Es solo práctica. No predice el resultado de una entrevista real.","这只是练习，不能预测真实面试的结果。","Pagsasanay lang ito. Hindi nito hinuhulaan ang resulta ng totoong panayam.","Đây chỉ là luyện tập. Nó không dự đoán kết quả phỏng vấn thật."),
  "dim": {
   "correct": T("Correct","Correctas","正确","Tama","Đúng"),
   "incorrect": T("Incorrect","Incorrectas","错误","Mali","Sai"),
   "incomplete": T("Incomplete","Incompletas","不完整","Hindi kumpleto","Chưa đầy đủ"),
   "omitted": T("Skipped","Omitidas","跳过","Nilaktawan","Bỏ qua"),
   "notEvaluable": T("Not evaluable","No evaluables","无法评估","Hindi masusuri","Không đánh giá được"),
   "listening": T("Listening comprehension","Comprensión auditiva","听力理解","Pag-unawa sa pakikinig","Nghe hiểu"),
   "speech": T("Speech recognition","Reconocimiento de voz","语音识别","Pagkilala ng boses","Nhận dạng giọng nói"),
   "time": T("Time","Tiempo","用时","Oras","Thời gian"),
  },
  "byCategory": T("By category","Por categoría","按类别","Ayon sa kategorya","Theo mục"),
  "cat": {
   "greeting": T("Greeting","Saludo","问候","Pagbati","Chào hỏi"),
   "reading": T("Reading","Lectura","阅读","Pagbasa","Đọc"),
   "writing": T("Writing","Escritura","书写","Pagsulat","Viết"),
  },
  "weak": T("Weak areas","Áreas débiles","薄弱环节","Mahihinang bahagi","Điểm yếu"),
  "noWeak": T("No weak area detected in this practice.","No se detectó ninguna área débil en esta práctica.","本次练习未发现薄弱环节。","Walang natukoy na mahinang bahagi sa pagsasanay na ito.","Không phát hiện điểm yếu trong buổi luyện này."),
  "recommendations": T("What to do next","Qué hacer ahora","接下来做什么","Ano ang susunod","Việc cần làm tiếp"),
  "noRecs": T("Nothing urgent. Keep practicing.","Nada urgente. Sigue practicando.","没有紧急事项。继续练习。","Walang apurahan. Magpatuloy sa pagsasanay.","Không có gì gấp. Cứ tiếp tục luyện tập."),
  "rec": {
   "review": T("Review the weak categories","Repasa las categorías débiles","复习薄弱类别","Balikan ang mahihinang kategorya","Ôn các mục yếu"),
   "errors": T("Practice your mistakes","Practica tus errores","练习你的错题","Sanayin ang iyong mga mali","Luyện các lỗi của bạn"),
   "listening": T("Practice listening","Practica la comprensión auditiva","练习听力","Magsanay sa pakikinig","Luyện nghe"),
   "reading": T("Practice reading","Practica la lectura","练习阅读","Magsanay sa pagbasa","Luyện đọc"),
   "writing": T("Practice writing","Practica la escritura","练习书写","Magsanay sa pagsulat","Luyện viết"),
   "conversation": T("Practice conversations","Practica conversaciones","练习对话","Magsanay ng usapan","Luyện hội thoại"),
  },
  "again": T("Practice another interview","Practicar otra entrevista","再练一次面试","Magsanay ng panibagong panayam","Luyện thêm một buổi phỏng vấn"),
  "mode": {
   "guided": {"title": T("Guided interview","Entrevista guiada","引导式面试","Ginabayang panayam","Phỏng vấn có hướng dẫn"), "desc": T("Five questions with hints and translation.","Cinco preguntas con pistas y traducción.","五道题，带提示和翻译。","Limang tanong na may pahiwatig at salin.","Năm câu có gợi ý và bản dịch.")},
   "beginner": {"title": T("Beginner interview","Entrevista para principiantes","初学者面试","Panayam para sa baguhan","Phỏng vấn cho người mới"), "desc": T("A greeting and three questions with help.","Un saludo y tres preguntas con ayuda.","一次问候和三道题，有帮助。","Isang pagbati at tatlong tanong na may tulong.","Một lời chào và ba câu có trợ giúp.")},
   "hints": {"title": T("Interview with hints","Entrevista con pistas","带提示的面试","Panayam na may pahiwatig","Phỏng vấn có gợi ý"), "desc": T("All parts; ask for a hint when you need one.","Todas las partes; pide una pista cuando la necesites.","所有部分；需要时可请求提示。","Lahat ng bahagi; humingi ng pahiwatig kung kailangan.","Mọi phần; xin gợi ý khi cần.")},
   "written": {"title": T("Written interview","Entrevista escrita","书面面试","Nakasulat na panayam","Phỏng vấn viết"), "desc": T("Civics, reading and writing, answered by typing.","Civismo, lectura y escritura, respondidas escribiendo.","公民知识、阅读和书写，用键盘作答。","Sibika, pagbasa at pagsulat, sinasagot sa pag-type.","Công dân, đọc và viết, trả lời bằng cách gõ.")},
   "verbal": {"title": T("Audio-only interview","Entrevista solo con audio","纯音频面试","Panayam na audio lang","Phỏng vấn chỉ nghe"), "desc": T("You hear the questions without reading them. You still type the answer.","Oyes las preguntas sin leerlas. Sigues escribiendo la respuesta.","你只听问题不看文字，仍需键入答案。","Maririnig mo ang mga tanong nang hindi binabasa. Magta-type ka pa rin ng sagot.","Bạn nghe câu hỏi mà không đọc. Vẫn gõ câu trả lời.")},
   "advanced": {"title": T("Advanced interview","Entrevista avanzada","进阶面试","Advanced na panayam","Phỏng vấn nâng cao"), "desc": T("No hints or answers; feedback at the end.","Sin pistas ni respuestas; resultados al final.","无提示和答案；结束时给出反馈。","Walang pahiwatig o sagot; feedback sa dulo.","Không gợi ý hay đáp án; phản hồi ở cuối.")},
   "random": {"title": T("Random interview","Entrevista aleatoria","随机面试","Random na panayam","Phỏng vấn ngẫu nhiên"), "desc": T("Random questions with the full set of parts.","Preguntas al azar con todas las partes.","随机题目，包含所有部分。","Mga random na tanong na may lahat ng bahagi.","Câu hỏi ngẫu nhiên với đầy đủ các phần.")},
   "adaptive": {"title": T("Adaptive interview","Entrevista adaptativa","自适应面试","Adaptive na panayam","Phỏng vấn thích ứng"), "desc": T("Prioritizes what you have not seen, forgot or miss. Training.","Prioriza lo que no has visto, olvidaste o fallas. Entrenamiento.","优先安排你没见过、忘记或常错的内容。训练模式。","Inuuna ang hindi mo pa nakikita, nakalimutan o nami-miss. Pagsasanay.","Ưu tiên câu chưa gặp, đã quên hoặc hay sai. Luyện tập.")},
   "realistic": {"title": T("Realistic interview","Entrevista realista","真实面试","Makatotohanang panayam","Phỏng vấn thực tế"), "desc": T("Official number of questions and stopping rule. No hints, translation or answers; feedback at the end.","Número de preguntas y regla de parada oficiales. Sin pistas, traducción ni respuestas; resultados al final.","官方题数和停止规则。无提示、翻译或答案；结束时反馈。","Opisyal na bilang ng tanong at tuntunin ng paghinto. Walang pahiwatig, salin o sagot; feedback sa dulo.","Số câu và quy tắc dừng chính thức. Không gợi ý, dịch hay đáp án; phản hồi ở cuối.")},
   "timed": {"title": T("Timed interview","Entrevista con tiempo","限时面试","Panayam na may oras","Phỏng vấn có thời gian"), "desc": T("Set a time limit. What is left unanswered counts as skipped.","Fija un tiempo límite. Lo que quede sin contestar cuenta como omitido.","设定时间限制。未回答的算作跳过。","Magtakda ng limitasyon sa oras. Ang hindi nasagot ay ituturing na nilaktawan.","Đặt giới hạn thời gian. Phần chưa trả lời tính là bỏ qua.")},
  },
 },
}
EXTRA = {
 ("practiceCenter.interview","desc"): T("A virtual officer interview in 10 modes.","Una entrevista con oficial virtual en 10 modos.","与虚拟官员的面试，共 10 种模式。","Panayam sa virtual na opisyal sa 10 mode.","Phỏng vấn với viên chức ảo, 10 chế độ."),
}
def pick(n,i):
    if isinstance(n,tuple): return n[i]
    return {k:pick(v,i) for k,v in n.items()}
for i,l in enumerate(L):
    f=root/f"{l}.more.json"; d=json.loads(f.read_text(encoding="utf-8"))
    for ns,node in UI.items(): d[ns]=pick(node,i)
    for (path,key),v in EXTRA.items():
        cur=d
        for part in path.split("."): cur=cur.setdefault(part,{})
        cur[key]=v[i]
    f.write_text(json.dumps(d,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
print("ok")
