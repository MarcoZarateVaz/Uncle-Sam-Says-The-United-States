"""Textos de vigencia de datos gubernamentales (Fase 6, parte 4) en `<idioma>.more.json`. zh, tl y vi sin revisar (S10).
Uso: python3 -I scripts/i18n/add-f6d.py   (idempotente)."""
import json, pathlib
L = ["en", "es", "zh", "tl", "vi"]
root = pathlib.Path(__file__).resolve().parents[2] / "src/i18n/locales"
R = {
 "myState.verifiedOn": ("Officials data last verified on {{date}}. Offline, the app uses this latest verified set.","Datos de cargos verificados por última vez el {{date}}. Sin conexión, la app usa este último conjunto verificado.","官员数据最近一次核实于 {{date}}。离线时，应用使用这份最近核实的数据。","Huling na-verify ang datos ng mga opisyal noong {{date}}. Kapag offline, ginagamit ng app ang huling na-verify na set na ito.","Dữ liệu về các chức vụ được xác minh lần cuối vào {{date}}. Khi ngoại tuyến, ứng dụng dùng bộ dữ liệu đã xác minh gần nhất này."),
 "myState.reverify": ("Some names may have changed since the last verification. Check an official source before relying on them; questions with unverified answers are not graded.","Algunos nombres pueden haber cambiado desde la última verificación. Comprueba una fuente oficial antes de fiarte; las preguntas con respuesta sin verificar no se califican.","自上次核实以来，部分姓名可能已变更。请先查看官方来源；答案未核实的题目不会评分。","Maaaring nagbago ang ilang pangalan mula sa huling pag-verify. Tingnan ang opisyal na source bago umasa; hindi minamarkahan ang mga tanong na may hindi pa na-verify na sagot.","Một số tên có thể đã thay đổi kể từ lần xác minh cuối. Hãy kiểm tra nguồn chính thức trước khi dựa vào; các câu hỏi có đáp án chưa xác minh sẽ không được chấm."),
}
for i,l in enumerate(L):
    f=root/f"{l}.more.json"; d=json.loads(f.read_text(encoding="utf-8"))
    for key,v in R.items():
        cur=d
        parts=key.split(".")
        for p in parts[:-1]: cur=cur.setdefault(p,{})
        cur[parts[-1]]=v[i]
    f.write_text(json.dumps(d,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
print("ok", len(R))
