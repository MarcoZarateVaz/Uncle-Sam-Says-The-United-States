"""Textos de escritura, repetir con voz y pistas (Fase 5, parte 6) en `<idioma>.more.json`. zh, tl y vi sin revisar (S10).
Uso: python3 -I scripts/i18n/add-f5f.py   (idempotente)."""
import json, pathlib
L = ["en", "es", "zh", "tl", "vi"]
root = pathlib.Path(__file__).resolve().parents[2] / "src/i18n/locales"
T = lambda *a: tuple(a)
EXTRA = {
 ("writingPractice","title"): T("Writing practice","Práctica de escritura","书写练习","Pagsasanay sa pagsulat","Luyện viết"),
 ("writingPractice","body"): T("Listen to a simple sentence and write it exactly. A mistake shows the correct sentence and never costs lives or progress.","Escucha una frase sencilla y escríbela tal cual. Un error muestra la frase correcta y nunca cuesta vidas ni progreso.","听一句简单的话并原样写出。错误会显示正确的句子，不会扣生命或进度。","Makinig sa simpleng pangungusap at isulat ito nang eksakto. Ipapakita ng pagkakamali ang tamang pangungusap at hindi ito magbabawas ng buhay o pag-unlad.","Nghe một câu đơn giản và viết đúng như vậy. Nếu sai sẽ hiện câu đúng và không mất mạng hay tiến độ."),
 ("practiceCenter.writing","title"): T("Writing","Escritura","书写","Pagsulat","Viết"),
 ("practiceCenter.writing","desc"): T("Listen and write simple sentences.","Escucha y escribe frases sencillas.","听并写简单的句子。","Makinig at magsulat ng simpleng pangungusap.","Nghe và viết các câu đơn giản."),
 ("conversation","repeat"): T("Repeat it out loud","Repetirlo en voz alta","大声重复","Ulitin nang malakas","Nhắc lại thành tiếng"),
}
for i,l in enumerate(L):
    f=root/f"{l}.more.json"; d=json.loads(f.read_text(encoding="utf-8"))
    for (path,key),v in EXTRA.items():
        cur=d
        for part in path.split("."): cur=cur.setdefault(part,{})
        cur[key]=v[i]
    f.write_text(json.dumps(d,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
print("ok")
