"""Reporte al agitar el móvil (S45-R03) en `<idioma>.more.json`. zh, tl y vi sin revisar (S10). Idempotente.
Uso: python3 -I scripts/i18n/add-f7b.py"""
import json, pathlib
L = ["en", "es", "zh", "tl", "vi"]
root = pathlib.Path(__file__).resolve().parents[2] / "src/i18n/locales"
R = {}
def add(key, *v): R[key] = v
add("shakeSetting","Shake my phone to report a problem","Agitar el móvil para reportar un problema","摇动手机以报告问题","Iuga ang telepono para mag-ulat ng problema","Lắc điện thoại để báo cáo sự cố")
add("shakeNote","Off by default. Shaking only asks if you want to report; nothing is sent without your confirmation.","Desactivado por defecto. Agitar solo pregunta si quieres reportar; no se envía nada sin tu confirmación.","默认关闭。摇动手机只会询问是否要报告；未经您确认不会发送任何内容。","Naka-off bilang default. Tinatanong lang ng pag-iuga kung gusto mong mag-ulat; walang ipapadala nang walang kumpirmasyon mo.","Mặc định tắt. Lắc chỉ hỏi bạn có muốn báo cáo không; không gửi gì nếu bạn chưa xác nhận.")
add("shakeUnavailable","This device has no motion sensor or the browser does not allow it. You can still report from the lesson or from Settings.","Este dispositivo no tiene sensor de movimiento o el navegador no lo permite. Puedes reportar desde la lección o desde Ajustes.","此设备没有运动传感器，或浏览器不允许使用。您仍可在课程或设置中报告。","Walang motion sensor ang device na ito o hindi ito pinapayagan ng browser. Maaari ka pa ring mag-ulat mula sa aralin o sa Mga Setting.","Thiết bị này không có cảm biến chuyển động hoặc trình duyệt không cho phép. Bạn vẫn có thể báo cáo từ bài học hoặc Cài đặt.")
add("shakeDenied","Motion access was not allowed, so shake-to-report stays off. You can allow it in your browser settings.","No se permitió el acceso al movimiento, así que sigue desactivado. Puedes permitirlo en los ajustes del navegador.","未允许访问运动传感器，因此摇动报告保持关闭。您可以在浏览器设置中允许。","Hindi pinayagan ang access sa galaw, kaya nananatiling naka-off. Maaari mo itong payagan sa mga setting ng browser.","Chưa được phép truy cập chuyển động nên tính năng vẫn tắt. Bạn có thể cho phép trong cài đặt trình duyệt.")
add("shakeTitle","Report a problem?","¿Reportar un problema?","要报告问题吗？","Mag-uulat ng problema?","Báo cáo sự cố?")
add("shakeBody","We noticed you shook your phone. Nothing is sent until you confirm the report.","Notamos que agitaste el móvil. No se envía nada hasta que confirmes el reporte.","我们注意到您摇动了手机。在您确认报告之前不会发送任何内容。","Napansin naming inuga mo ang telepono. Walang ipapadala hangga't hindi mo kinukumpirma ang ulat.","Chúng tôi thấy bạn lắc điện thoại. Không có gì được gửi cho đến khi bạn xác nhận báo cáo.")
for i,l in enumerate(L):
    f=root/f"{l}.more.json"; d=json.loads(f.read_text(encoding="utf-8"))
    for key,v in R.items(): d.setdefault("reports",{})[key]=v[i]
    f.write_text(json.dumps(d,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
print("ok",len(R))
