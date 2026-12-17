"""Textos de circunstancias especiales de la entrevista (Fase 5, cierre) en `<idioma>.more.json`. zh, tl y vi sin revisar (S10).
Uso: python3 -I scripts/i18n/add-f5g.py   (idempotente)."""
import json, pathlib
L = ["en", "es", "zh", "tl", "vi"]
root = pathlib.Path(__file__).resolve().parents[2] / "src/i18n/locales"
T = lambda *a: tuple(a)
EXTRA = {
 ("interview.exemption","label"): T("Special age and residence circumstances","Circunstancias especiales de edad y residencia","年龄和居住年限的特殊情形","Mga espesyal na kalagayan sa edad at paninirahan","Trường hợp đặc biệt về tuổi và thời gian cư trú"),
 ("interview.exemption","none"): T("None","Ninguna","无","Wala","Không có"),
 ("interview.exemption","age5020"): T("50 or older with 20+ years as a permanent resident (50/20)","50 años o más y 20 o más como residente permanente (50/20)","50岁及以上且永久居民满20年（50/20）","50 taong gulang pataas at 20+ taon bilang permanenteng residente (50/20)","Từ 50 tuổi trở lên và có thường trú từ 20 năm (50/20)"),
 ("interview.exemption","age5515"): T("55 or older with 15+ years as a permanent resident (55/15)","55 años o más y 15 o más como residente permanente (55/15)","55岁及以上且永久居民满15年（55/15）","55 taong gulang pataas at 15+ taon bilang permanenteng residente (55/15)","Từ 55 tuổi trở lên và có thường trú từ 15 năm (55/15)"),
 ("interview.exemption","note"): T("With 50/20 or 55/15 the English test is waived, so this practice leaves out reading and writing. In the real interview the civics test is taken in your language with an interpreter, which this app cannot replace. Confirm your case with USCIS.","Con 50/20 o 55/15 se omite el examen de inglés, así que esta práctica no incluye lectura ni escritura. En la entrevista real el civismo se hace en tu idioma con intérprete, algo que la app no puede sustituir. Confirma tu caso con USCIS.","50/20 或 55/15 可免英语考试，因此本练习不含阅读和书写。真实面谈时公民常识用您的语言并由口译员协助，本应用无法替代。请向 USCIS 确认您的情况。","Sa 50/20 o 55/15, hindi kailangan ang pagsusulit sa Ingles, kaya walang pagbasa at pagsulat sa pagsasanay na ito. Sa totoong panayam, ang civics ay sa iyong wika na may interpreter, na hindi mapapalitan ng app. Kumpirmahin ang iyong kaso sa USCIS.","Với 50/20 hoặc 55/15 được miễn thi tiếng Anh nên bài luyện này bỏ phần đọc và viết. Trong buổi phỏng vấn thật, phần công dân được thi bằng ngôn ngữ của bạn với thông dịch viên, ứng dụng không thay thế được. Hãy xác nhận trường hợp của bạn với USCIS."),
 ("interview.disability","title"): T("Medical disability exception (N-648)","Excepción médica por discapacidad (N-648)","医疗残疾豁免（N-648）","Medikal na eksepsyon dahil sa kapansanan (N-648)","Miễn trừ do khuyết tật y tế (N-648)"),
 ("interview.disability","body"): T("Some people with a physical or developmental disability or mental impairment can ask USCIS to waive the English and/or civics requirement with Form N-648, completed by a licensed medical professional. USCIS decides each case; this app cannot say whether you qualify and does not change the practice. Check the official USCIS instructions.","Algunas personas con una discapacidad física o del desarrollo o un impedimento mental pueden pedir a USCIS que se les exima del inglés y/o del civismo con el formulario N-648, completado por un profesional médico con licencia. USCIS decide cada caso; esta app no puede decir si cumples los requisitos y no cambia la práctica. Consulta las instrucciones oficiales de USCIS.","患有身体或发育障碍、精神损伤的人，可通过由持牌医疗专业人员填写的 N-648 表格，向 USCIS 申请豁免英语和/或公民常识要求。USCIS 逐案决定；本应用无法判断您是否符合条件，也不会改变练习。请查看 USCIS 官方说明。","Ang ilang taong may pisikal o developmental na kapansanan o kapansanan sa pag-iisip ay maaaring humiling sa USCIS ng waiver sa Ingles at/o civics gamit ang Form N-648, na pupunan ng lisensyadong medikal na propesyonal. Ang USCIS ang nagpapasya sa bawat kaso; hindi masasabi ng app kung kwalipikado ka at hindi nito binabago ang pagsasanay. Basahin ang opisyal na tagubilin ng USCIS.","Một số người khuyết tật thể chất, phát triển hoặc suy giảm tâm thần có thể xin USCIS miễn yêu cầu tiếng Anh và/hoặc công dân bằng Mẫu N-648 do chuyên gia y tế có giấy phép điền. USCIS quyết định từng trường hợp; ứng dụng không thể cho biết bạn có đủ điều kiện hay không và không thay đổi bài luyện. Hãy xem hướng dẫn chính thức của USCIS."),
}
for i,l in enumerate(L):
    f=root/f"{l}.more.json"; d=json.loads(f.read_text(encoding="utf-8"))
    for (path,key),v in EXTRA.items():
        cur=d
        for part in path.split("."): cur=cur.setdefault(part,{})
        cur[key]=v[i]
    f.write_text(json.dumps(d,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
print("ok")
