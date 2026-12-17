"""Textos de recordatorios y notificaciones (Fase 6, parte 3) en `<idioma>.more.json`. zh, tl y vi sin revisar (S10).
Uso: python3 -I scripts/i18n/add-f6c.py   (idempotente)."""
import json, pathlib
L = ["en", "es", "zh", "tl", "vi"]
root = pathlib.Path(__file__).resolve().parents[2] / "src/i18n/locales"
R = {}
def add(key, *v): R[key] = v
add("screens.notifications","Reminders","Recordatorios","提醒","Mga paalala","Nhắc nhở")
add("reminders.label","Reminder","Recordatorio","提醒","Paalala","Nhắc nhở")
add("reminders.open","Open","Abrir","打开","Buksan","Mở")
add("reminders.dismiss","Dismiss","Descartar","忽略","Alisin","Bỏ qua")
add("reminders.intro","Choose which reminders you want, when, and how often. They are off until you turn them on.","Elige qué recordatorios quieres, a qué hora y con qué frecuencia. Están apagados hasta que los actives.","选择您想要的提醒、时间和频率。在您开启之前，它们都是关闭的。","Piliin kung anong mga paalala ang gusto mo, kailan at gaano kadalas. Naka-off ang mga ito hanggang i-on mo.","Chọn nhắc nhở nào bạn muốn, vào giờ nào và bao lâu một lần. Chúng tắt cho đến khi bạn bật.")
add("reminders.enable","Turn on reminders","Activar los recordatorios","开启提醒","I-on ang mga paalala","Bật nhắc nhở")
add("reminders.honest","Reminders appear when the app is open or when you come back to it. Your browser may not deliver them while the app is closed, so do not rely on them as an alarm.","Los recordatorios aparecen cuando la app está abierta o cuando vuelves a ella. Tu navegador puede no entregarlos con la app cerrada, así que no los uses como alarma.","提醒会在应用打开或您返回应用时出现。应用关闭时，浏览器可能无法送达，因此请不要把它当作闹钟。","Lumalabas ang mga paalala kapag bukas ang app o kapag bumalik ka rito. Maaaring hindi ito maihatid ng browser kapag sarado ang app, kaya huwag umasa rito bilang alarm.","Nhắc nhở hiện khi ứng dụng đang mở hoặc khi bạn quay lại. Trình duyệt có thể không gửi chúng khi ứng dụng đóng, nên đừng dùng như báo thức.")
add("reminders.time","Show reminders from","Mostrar los recordatorios desde las","从以下时间开始显示提醒","Ipakita ang mga paalala mula","Hiển thị nhắc nhở từ")
add("reminders.frequency","How often","Con qué frecuencia","频率","Gaano kadalas","Tần suất")
add("reminders.freq.daily","Every day","Todos los días","每天","Araw-araw","Mỗi ngày")
add("reminders.freq.weekdays","Monday to Friday","De lunes a viernes","周一至周五","Lunes hanggang Biyernes","Thứ Hai đến thứ Sáu")
add("reminders.freq.weekly","Once a week (Monday)","Una vez por semana (lunes)","每周一次（周一）","Isang beses sa isang linggo (Lunes)","Mỗi tuần một lần (thứ Hai)")
add("reminders.categories","Which reminders","Qué recordatorios","提醒类型","Aling mga paalala","Loại nhắc nhở")
add("reminders.interviewDate","Interview date (optional)","Fecha de la entrevista (opcional)","面谈日期（可选）","Petsa ng panayam (opsyonal)","Ngày phỏng vấn (không bắt buộc)")
add("reminders.interviewHelp","You will be reminded 7, 3 and 1 days before and on the day. It stays on this device.","Te avisaremos 7, 3 y 1 día antes y el mismo día. Se queda en este dispositivo.","将在前 7 天、3 天、1 天和当天提醒您。仅保存在此设备上。","Aabisuhan ka 7, 3 at 1 araw bago at sa mismong araw. Nananatili ito sa device na ito.","Bạn sẽ được nhắc trước 7, 3 và 1 ngày và vào đúng ngày. Dữ liệu chỉ nằm trên thiết bị này.")
add("reminders.sound","Allow a sound with system notifications","Permitir sonido en las notificaciones del sistema","系统通知允许发出声音","Payagan ang tunog sa mga notification ng system","Cho phép âm thanh với thông báo hệ thống")
add("reminders.pauseTitle","Pause","Pausa temporal","暂时停用","Pansamantalang paghinto","Tạm dừng")
add("reminders.pause1","Pause for today","Pausar por hoy","今天暂停","I-pause ngayong araw","Tạm dừng hôm nay")
add("reminders.pause7","Pause for 7 days","Pausar 7 días","暂停 7 天","I-pause nang 7 araw","Tạm dừng 7 ngày")
add("reminders.pausedUntil","Paused until {{date}}.","En pausa hasta el {{date}}.","已暂停至 {{date}}。","Naka-pause hanggang {{date}}.","Đã tạm dừng đến {{date}}.")
add("reminders.resume","Resume now","Reanudar ahora","立即恢复","Ipagpatuloy ngayon","Tiếp tục ngay")
add("reminders.systemTitle","System notifications","Notificaciones del sistema","系统通知","Mga notification ng system","Thông báo hệ thống")
add("reminders.systemBody","Optional. If you allow them, a reminder can also appear as a notification of your device while the app is still running in the background.","Opcional. Si las permites, un recordatorio también puede salir como notificación de tu dispositivo mientras la app siga activa en segundo plano.","可选。允许后，当应用仍在后台运行时，提醒也可作为设备通知出现。","Opsyonal. Kung papayagan mo, maaari ring lumabas ang paalala bilang notification ng device habang tumatakbo pa ang app sa background.","Tùy chọn. Nếu bạn cho phép, nhắc nhở cũng có thể hiện thành thông báo của thiết bị khi ứng dụng vẫn chạy nền.")
add("reminders.unsupported","This browser does not support notifications. In-app reminders still work.","Este navegador no admite notificaciones. Los avisos dentro de la app siguen funcionando.","此浏览器不支持通知。应用内提醒仍然有效。","Hindi sinusuportahan ng browser na ito ang mga notification. Gumagana pa rin ang mga paalala sa loob ng app.","Trình duyệt này không hỗ trợ thông báo. Nhắc nhở trong ứng dụng vẫn hoạt động.")
add("reminders.denied","Notifications are blocked in your browser. You can allow them in the site settings; in-app reminders still work.","Las notificaciones están bloqueadas en tu navegador. Puedes permitirlas en los ajustes del sitio; los avisos dentro de la app siguen funcionando.","浏览器已阻止通知。您可以在网站设置中允许；应用内提醒仍然有效。","Naka-block ang mga notification sa browser mo. Maaari mo itong payagan sa mga setting ng site; gumagana pa rin ang mga paalala sa loob ng app.","Thông báo đang bị chặn trong trình duyệt. Bạn có thể cho phép trong cài đặt trang; nhắc nhở trong ứng dụng vẫn hoạt động.")
add("reminders.systemUse","Also use system notifications","Usar también las notificaciones del sistema","同时使用系统通知","Gamitin din ang mga notification ng system","Dùng cả thông báo hệ thống")
add("reminders.systemAsk","Set up system notifications","Configurar las notificaciones del sistema","设置系统通知","I-set up ang mga notification ng system","Thiết lập thông báo hệ thống")
add("reminders.explain","We will ask your browser for permission to show notifications. They are only study reminders, never ads, and you can turn them off at any time.","Vamos a pedir permiso a tu navegador para mostrar notificaciones. Son solo recordatorios de estudio, nunca anuncios, y puedes apagarlas cuando quieras.","我们将请求浏览器允许显示通知。它们只是学习提醒，绝不是广告，您可以随时关闭。","Hihingi kami ng pahintulot sa browser mo para magpakita ng mga notification. Mga paalala lang ito sa pag-aaral, hindi kailanman ad, at maaari mo itong i-off anumang oras.","Chúng tôi sẽ xin trình duyệt quyền hiển thị thông báo. Đó chỉ là nhắc học, không bao giờ là quảng cáo, và bạn có thể tắt bất cứ lúc nào.")
add("reminders.allow","Continue and ask permission","Continuar y pedir permiso","继续并请求权限","Magpatuloy at humingi ng pahintulot","Tiếp tục và xin quyền")
add("reminders.notNow","Not now","Ahora no","暂不","Hindi muna","Để sau")
add("reminders.separate","Study reminders are separate from problem reports: reports never send you notifications.","Los recordatorios de estudio son independientes de los reportes de problemas: los reportes nunca te envían notificaciones.","学习提醒与问题报告相互独立：报告不会给您发送通知。","Hiwalay ang mga paalala sa pag-aaral sa mga ulat ng problema: hindi ka kailanman pinapadalhan ng notification ng mga ulat.","Nhắc nhở học tập tách biệt với báo cáo sự cố: báo cáo không bao giờ gửi thông báo cho bạn.")
T = {
 "daily_study":(("Study today","Time to study"),("Estudia hoy","Es hora de estudiar"),("今天学习","该学习了"),("Mag-aral ngayon","Oras na para mag-aral"),("Học hôm nay","Đến giờ học")),
}
types = {
 "daily_study":[("Study today","You have not studied yet today.") ,("Estudia hoy","Todavía no has estudiado hoy."),("今天学习","今天还没有学习。"),("Mag-aral ngayon","Hindi ka pa nag-aaral ngayon."),("Học hôm nay","Hôm nay bạn chưa học.")],
 "streak":[("Streak at risk","Your streak of {{days}} days is waiting. A short lesson keeps it."),("Racha pendiente","Tu racha de {{days}} días te espera. Una lección corta la mantiene."),("连续学习待保持","您 {{days}} 天的连续记录在等您。一节短课即可保持。"),("Nakabinbing streak","Naghihintay ang {{days}} araw mong streak. Ang maikling aralin ay magpapanatili rito."),("Chuỗi ngày đang chờ","Chuỗi {{days}} ngày của bạn đang chờ. Một bài ngắn sẽ giữ nó.")],
 "reviews":[("Reviews due","You have {{count}} questions ready to review."),("Repasos pendientes","Tienes {{count}} preguntas listas para repasar."),("待复习","您有 {{count}} 道题可以复习。"),("Mga repasong dapat gawin","May {{count}} tanong na handa nang i-review."),("Ôn tập đến hạn","Bạn có {{count}} câu hỏi sẵn sàng để ôn.")],
 "missions":[("Missions available","You have not completed any mission today."),("Misiones disponibles","Hoy no has completado ninguna misión."),("可做的任务","今天还没有完成任何任务。"),("May mga misyon","Wala ka pang nakukumpletong misyon ngayon."),("Có nhiệm vụ","Hôm nay bạn chưa hoàn thành nhiệm vụ nào.")],
 "new_units":[("New unit","A new unit is available."),("Unidad nueva","Hay una unidad nueva disponible."),("新单元","有新的单元可学。"),("Bagong yunit","May bagong yunit na magagamit."),("Bài mới","Có một bài mới.")],
 "weekly_goal":[("Weekly goal","You have studied {{done}} of {{goal}} days this week."),("Objetivo semanal","Esta semana llevas {{done}} de {{goal}} días de estudio."),("每周目标","本周已学习 {{done}}/{{goal}} 天。"),("Lingguhang layunin","Nakapag-aral ka ng {{done}} sa {{goal}} araw ngayong linggo."),("Mục tiêu tuần","Tuần này bạn đã học {{done}}/{{goal}} ngày.")],
 "interview":[("Interview coming up","Your interview is in {{days}} days. A practice interview can help."),("Entrevista próxima","Tu entrevista es en {{days}} días. Una entrevista de práctica puede ayudarte."),("面谈临近","您的面谈还有 {{days}} 天。练习一次模拟面谈会有帮助。"),("Malapit na ang panayam","{{days}} araw na lang ang panayam mo. Makakatulong ang practice interview."),("Sắp phỏng vấn","Còn {{days}} ngày nữa là phỏng vấn. Một buổi phỏng vấn thử sẽ giúp ích.")],
 "recommendation":[("Practice suggestion","You have {{count}} questions to reinforce. Review your mistakes."),("Recomendación","Tienes {{count}} preguntas por reforzar. Repasa tus errores."),("练习建议","有 {{count}} 道题需要巩固。复习一下错题吧。"),("Mungkahi","May {{count}} tanong na dapat pang palakasin. I-review ang mga pagkakamali mo."),("Gợi ý luyện tập","Có {{count}} câu cần củng cố. Hãy ôn lại các câu sai.")],
 "achievements":[("New medal","You earned a new medal."),("Medalla nueva","Has ganado una medalla nueva."),("新勋章","您获得了新勋章。"),("Bagong medalya","Nakakuha ka ng bagong medalya."),("Huy chương mới","Bạn vừa nhận huy chương mới.")],
 "rewards":[("Rewards waiting","You have {{count}} chests to open."),("Recompensas pendientes","Tienes {{count}} cofres por abrir."),("待领取奖励","您有 {{count}} 个宝箱可以打开。"),("May naghihintay na gantimpala","May {{count}} kaban kang bubuksan."),("Phần thưởng đang chờ","Bạn có {{count}} rương chưa mở.")],
}
for k,v in types.items():
    add(f"reminders.type.{k}.title",*[x[0] for x in v])
    add(f"reminders.type.{k}.body",*[x[1] for x in v])
for i,l in enumerate(L):
    f=root/f"{l}.more.json"; d=json.loads(f.read_text(encoding="utf-8"))
    for key,v in R.items():
        cur=d
        parts=key.split(".")
        for p in parts[:-1]: cur=cur.setdefault(p,{})
        cur[parts[-1]]=v[i]
    f.write_text(json.dumps(d,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
print("ok", len(R))
