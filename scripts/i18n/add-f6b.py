"""Textos del envío opcional de reportes (Fase 6, parte 2) en `<idioma>.more.json`. zh, tl y vi sin revisar (S10).
Uso: python3 -I scripts/i18n/add-f6b.py   (idempotente)."""
import json, pathlib
L = ["en", "es", "zh", "tl", "vi"]
root = pathlib.Path(__file__).resolve().parents[2] / "src/i18n/locales"
R = {}
def add(key, *v): R[key] = v
add("savedBodySync","It is saved on this device and will be sent in the background. It only counts as confirmed when the server returns a verified receipt; until then it stays pending and is retried. You can also export it as CSV.","Quedó guardado en este dispositivo y se enviará en segundo plano. Solo cuenta como confirmado cuando el servidor devuelve un acuse verificado; hasta entonces sigue pendiente y se reintenta. También puedes exportarlo en CSV.","已保存在此设备上，将在后台发送。只有服务器返回可验证的回执才算已确认；在此之前保持待处理并会重试。您也可以导出为 CSV。","Naka-save ito sa device na ito at ipapadala sa background. Kumpirmado lang ito kapag nagbalik ang server ng na-verify na resibo; hanggang doon ay nakabinbin ito at susubukan muli. Maaari mo rin itong i-export bilang CSV.","Báo cáo được lưu trên thiết bị này và sẽ gửi ngầm. Chỉ được tính là đã xác nhận khi máy chủ trả về biên nhận xác minh được; trước đó vẫn ở trạng thái chờ và sẽ thử lại. Bạn cũng có thể xuất ra CSV.")
add("syncNow","Send pending reports now","Enviar ahora los reportes pendientes","立即发送待处理的报告","Ipadala na ngayon ang mga nakabinbing ulat","Gửi ngay các báo cáo đang chờ")
add("syncResult","Confirmed: {{ok}}. To retry later: {{retry}}.","Confirmados: {{ok}}. Para reintentar más tarde: {{retry}}.","已确认：{{ok}}。稍后重试：{{retry}}。","Kumpirmado: {{ok}}. Susubukan muli mamaya: {{retry}}.","Đã xác nhận: {{ok}}. Thử lại sau: {{retry}}.")
add("notConfigured","Sending is not set up in this version of the app, so reports stay on this device. You can export them as CSV.","El envío no está configurado en esta versión de la app, así que los reportes se quedan en este dispositivo. Puedes exportarlos en CSV.","此版本的应用未配置发送功能，报告将保留在此设备上。您可以导出为 CSV。","Hindi naka-set up ang pagpapadala sa bersyong ito ng app, kaya mananatili ang mga ulat sa device na ito. Maaari mo silang i-export bilang CSV.","Phiên bản ứng dụng này chưa cấu hình việc gửi, nên báo cáo ở lại trên thiết bị. Bạn có thể xuất ra CSV.")
add("lastError","Last problem: {{error}}","Último problema: {{error}}","最近的问题：{{error}}","Huling problema: {{error}}","Sự cố gần nhất: {{error}}")
for i,l in enumerate(L):
    f=root/f"{l}.more.json"; d=json.loads(f.read_text(encoding="utf-8"))
    for key,v in R.items(): d.setdefault("reports",{})[key]=v[i]
    f.write_text(json.dumps(d,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
print("ok", len(R))
