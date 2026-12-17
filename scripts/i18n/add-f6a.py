"""Textos de reportes, historial, CSV y ayuda (Fase 6, parte 1) en `<idioma>.more.json`. zh, tl y vi sin revisar (S10).
Uso: python3 -I scripts/i18n/add-f6a.py   (idempotente)."""
import json, pathlib
L = ["en", "es", "zh", "tl", "vi"]
root = pathlib.Path(__file__).resolve().parents[2] / "src/i18n/locales"
T = lambda *a: tuple(a)
R = {}
def add(key, *v): R[key] = v
add("introGeneral","Tell us what went wrong. You will review everything before it is saved.","Cuéntanos qué falló. Revisarás todo antes de guardarlo.","告诉我们出了什么问题。保存前您可以检查全部内容。","Sabihin sa amin kung ano ang nagkamali. Susuriin mo ang lahat bago ito i-save.","Hãy cho chúng tôi biết điều gì đã sai. Bạn sẽ xem lại mọi thứ trước khi lưu.")
add("introExercise","Tell us what looks wrong in this exercise. You will review everything before it is saved.","Cuéntanos qué te parece mal en este ejercicio. Revisarás todo antes de guardarlo.","告诉我们这道练习哪里不对。保存前您可以检查全部内容。","Sabihin sa amin kung ano ang mali sa pagsasanay na ito. Susuriin mo ang lahat bago ito i-save.","Hãy cho biết bài tập này có gì sai. Bạn sẽ xem lại mọi thứ trước khi lưu.")
add("f.category","Category","Categoría","类别","Kategorya","Loại")
add("f.question","Question","Pregunta","问题","Tanong","Câu hỏi")
add("f.answer","Your answer","Tu respuesta","您的回答","Ang sagot mo","Câu trả lời của bạn")
add("f.accepted","Accepted answer","Respuesta aceptada","可接受的答案","Tinatanggap na sagot","Câu trả lời được chấp nhận")
add("f.outcome","Result","Resultado","结果","Resulta","Kết quả")
add("f.language","App language","Idioma de la app","应用语言","Wika ng app","Ngôn ngữ ứng dụng")
add("f.technical","Technical details","Datos técnicos","技术信息","Teknikal na detalye","Thông tin kỹ thuật")
add("f.comment","Comment (optional)","Comentario (opcional)","备注（可选）","Komento (opsyonal)","Ghi chú (không bắt buộc)")
add("f.kind","Type","Tipo","类型","Uri","Loại báo cáo")
add("f.status","Status","Estado","状态","Katayuan","Trạng thái")
add("f.from","From","Desde","起始日期","Mula","Từ ngày")
add("f.to","To","Hasta","截止日期","Hanggang","Đến ngày")
G = {
 "no_load":("The app does not load","La aplicación no carga","应用无法加载","Hindi nagloload ang app","Ứng dụng không tải được"),
 "no_save":("Progress is not saved","No guarda el progreso","进度没有保存","Hindi nase-save ang progreso","Tiến độ không được lưu"),
 "visual":("Visual error","Error visual","显示错误","Visual na error","Lỗi hiển thị"),
 "install":("Installation problem","Problema de instalación","安装问题","Problema sa pag-install","Sự cố cài đặt"),
 "freeze":("The app freezes","La aplicación se congela","应用卡住","Nagfi-freeze ang app","Ứng dụng bị treo"),
 "audio":("Audio problem","Problema de audio","音频问题","Problema sa audio","Sự cố âm thanh"),
 "mic":("Microphone problem","Problema de micrófono","麦克风问题","Problema sa mikropono","Sự cố micro"),
 "translation":("Translation problem","Problema de traducción","翻译问题","Problema sa pagsasalin","Sự cố bản dịch"),
 "animation":("Animation problem","Problema de animación","动画问题","Problema sa animation","Sự cố hoạt ảnh"),
 "rewards":("Rewards problem","Problema de recompensas","奖励问题","Problema sa mga gantimpala","Sự cố phần thưởng"),
 "other":("Other","Otro","其他","Iba pa","Khác"),
}
for k,v in G.items(): add(f"cat.general.{k}",*v)
X = {
 "my_answer_correct":("My answer was correct","Mi respuesta era correcta","我的回答是正确的","Tama ang sagot ko","Câu trả lời của tôi đúng"),
 "question_wrong":("The question is wrong","La pregunta es incorrecta","问题有误","Mali ang tanong","Câu hỏi sai"),
 "official_wrong":("The official answer is wrong","La respuesta oficial es incorrecta","官方答案有误","Mali ang opisyal na sagot","Đáp án chính thức sai"),
 "translation_wrong":("The translation is wrong","La traducción es incorrecta","翻译有误","Mali ang salin","Bản dịch sai"),
 "explanation_wrong":("The explanation is wrong","La explicación es incorrecta","解释有误","Mali ang paliwanag","Phần giải thích sai"),
 "outdated":("The information is out of date","La información está desactualizada","信息已过时","Luma na ang impormasyon","Thông tin đã lỗi thời"),
 "speech_failed":("Speech recognition failed","El reconocimiento de voz falló","语音识别失败","Pumalya ang speech recognition","Nhận dạng giọng nói thất bại"),
 "pronunciation_wrong":("Pronunciation was scored wrongly","La pronunciación fue evaluada incorrectamente","发音评分有误","Mali ang pagmarka sa bigkas","Chấm phát âm không đúng"),
 "audio_mismatch":("The audio does not match","El audio no corresponde","音频与内容不符","Hindi tugma ang audio","Âm thanh không khớp"),
 "other":("Other","Otro","其他","Iba pa","Khác"),
}
for k,v in X.items(): add(f"cat.exercise.{k}",*v)
add("commentHelp","Do not include personal data such as your name, address or A-number.","No incluyas datos personales como tu nombre, dirección o número A.","请勿填写姓名、地址或 A 号码等个人信息。","Huwag maglagay ng personal na datos tulad ng pangalan, tirahan o A-number.","Đừng ghi dữ liệu cá nhân như tên, địa chỉ hay số A.")
add("review","Review report","Revisar el reporte","检查报告","Suriin ang ulat","Xem lại báo cáo")
add("reviewTitle","Review before saving","Revisa antes de guardar","保存前请检查","Suriin bago i-save","Xem lại trước khi lưu")
add("reviewBody","This is exactly what will be saved on this device.","Esto es exactamente lo que se guardará en este dispositivo.","以下正是将保存在此设备上的内容。","Ito mismo ang ise-save sa device na ito.","Đây chính xác là nội dung sẽ được lưu trên thiết bị này.")
add("noAudio","No audio recordings are ever attached.","Nunca se adjuntan grabaciones de audio.","绝不会附带任何录音。","Hindi kailanman isinasama ang mga audio recording.","Không bao giờ đính kèm bản ghi âm.")
add("confirm","Save report","Guardar el reporte","保存报告","I-save ang ulat","Lưu báo cáo")
add("edit","Back to edit","Volver a editar","返回修改","Bumalik sa pag-edit","Quay lại chỉnh sửa")
add("saveFailed","The report could not be saved. Try again.","No se pudo guardar el reporte. Inténtalo de nuevo.","无法保存报告，请重试。","Hindi ma-save ang ulat. Subukan muli.","Không lưu được báo cáo. Hãy thử lại.")
add("savedTitle","Report saved","Reporte guardado","报告已保存","Na-save ang ulat","Đã lưu báo cáo")
add("savedBody","It is saved on this device as pending. It has not been sent anywhere: this app only marks a report as confirmed with a verified receipt. You can export it as CSV.","Quedó guardado en este dispositivo como pendiente. No se ha enviado a ningún sitio: la app solo marca un reporte como confirmado con un acuse verificable. Puedes exportarlo en CSV.","已作为“待处理”保存在此设备上，尚未发送到任何地方：只有收到可验证的回执，应用才会标记为已确认。您可以导出为 CSV。","Naka-save ito sa device na ito bilang nakabinbin. Wala pa itong napapadalang saan man: minamarkahan lang ng app na kumpirmado ang ulat kapag may na-verify na resibo. Maaari mo itong i-export bilang CSV.","Báo cáo được lưu trên thiết bị này ở trạng thái chờ. Chưa gửi đi đâu: ứng dụng chỉ đánh dấu đã xác nhận khi có biên nhận xác minh được. Bạn có thể xuất ra CSV.")
add("historyBody","Reports saved on this device and their status.","Reportes guardados en este dispositivo y su estado.","保存在此设备上的报告及其状态。","Mga ulat na naka-save sa device na ito at ang katayuan nila.","Các báo cáo lưu trên thiết bị này và trạng thái của chúng.")
add("empty","You have no reports yet.","Aún no tienes reportes.","您还没有报告。","Wala ka pang ulat.","Bạn chưa có báo cáo nào.")
add("all","All","Todos","全部","Lahat","Tất cả")
add("kind.general","Problem","Problema","问题","Problema","Sự cố")
add("kind.exercise","Exercise","Ejercicio","练习","Pagsasanay","Bài tập")
for k,v in {"draft":("Draft","Borrador","草稿","Draft","Bản nháp"),"pending":("Pending","Pendiente","待处理","Nakabinbin","Đang chờ"),"sending":("Sending","Enviando","发送中","Ipinapadala","Đang gửi"),"confirmed":("Confirmed","Confirmado","已确认","Kumpirmado","Đã xác nhận"),"failed":("Failed","Fallido","失败","Nabigo","Thất bại"),"retry_scheduled":("Retry scheduled","Reintento programado","已安排重试","May nakatakdang muling subok","Đã lên lịch thử lại")}.items(): add(f"status.{k}",*v)
add("delete","Delete","Eliminar","删除","Burahin","Xóa")
add("exportCsv","Export CSV","Exportar CSV","导出 CSV","I-export ang CSV","Xuất CSV")
add("csvNote","UTF-8 file for Excel and Google Sheets. Cells that start like a formula are neutralized.","Archivo UTF-8 para Excel y Google Sheets. Las celdas que empiezan como una fórmula se neutralizan.","适用于 Excel 和 Google Sheets 的 UTF-8 文件。以公式开头的单元格会被中和。","UTF-8 na file para sa Excel at Google Sheets. Ang mga cell na nagsisimula na parang formula ay ginagawang ligtas.","Tệp UTF-8 cho Excel và Google Sheets. Ô bắt đầu giống công thức sẽ được vô hiệu hóa.")
add("localOnly","Nothing leaves this device unless you export it.","Nada sale de este dispositivo si no lo exportas.","除非您主动导出，否则不会有任何内容离开此设备。","Walang lalabas sa device na ito maliban kung i-export mo.","Không có gì rời khỏi thiết bị này nếu bạn không xuất ra.")
add("helpBody","Report a problem, see your reports or open the settings related to help.","Reporta un problema, consulta tus reportes o abre los ajustes relacionados con la ayuda.","报告问题、查看您的报告，或打开与帮助相关的设置。","Mag-ulat ng problema, tingnan ang iyong mga ulat o buksan ang mga setting na may kinalaman sa tulong.","Báo cáo sự cố, xem các báo cáo của bạn hoặc mở các cài đặt liên quan đến trợ giúp.")
for i,l in enumerate(L):
    f=root/f"{l}.more.json"; d=json.loads(f.read_text(encoding="utf-8"))
    for key,v in R.items():
        cur=d.setdefault("reports",{})
        parts=key.split(".")
        for p in parts[:-1]: cur=cur.setdefault(p,{})
        cur[parts[-1]]=v[i]
    f.write_text(json.dumps(d,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
print("ok", len(R))
