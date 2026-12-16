#!/usr/bin/env python3 -I
"""Convierte las listas oficiales de USCIS (content-sources/uscis/*.md) en bancos JSON.

Solo extrae lo que dice el documento: texto, respuestas, marca 65/20, notas. No inventa respuestas.
Las traducciones, explicaciones y distractores NO se generan aquí (ver src/content/official.ts).
Uso: python3 -I scripts/content/build-uscis-banks.py
"""
import json, re, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
SRC = ROOT / 'content-sources' / 'uscis'
OUT = ROOT / 'src' / 'content' / 'banks'
VERIFIED_AT = '2026-12-16'

VERSIONS = {
    '2008': dict(file='2008-civics-100-questions-rev-08-21.md', count=100, id='civics-2008',
                 doc='Civics Questions and Answers (2008 version), rev. 08/21', passAt=6, asked=10,
                 bullet='▪', ask6520=10),
    '2025': dict(file='2025-civics-128-questions-M-1778-09-25.md', count=128, id='civics-2025',
                 doc='128 Civics Questions and Answers (2025 version), M-1778 (09/25)', passAt=12, asked=20,
                 bullet='•', ask6520=10),
}
STUDY_URL = 'https://www.uscis.gov/citizenship/find-study-materials-and-resources/study-for-the-test'
UPDATES_URL = 'https://www.uscis.gov/citizenship/find-study-materials-and-resources/check-for-test-updates'

# Preguntas que piden varias respuestas DISTINTAS (el resto: una respuesta de la lista, o un conjunto fijo).
REQUIRED = {
    '2008': {9: 2, 36: 2, 51: 2, 55: 2, 64: 3, 100: 2},
    '2025': {10: 2, 48: 2, 81: 5, 126: 3},
}
# Respuestas que dependen de la persona o de la fecha: nunca se califican con una lista fija.
DYNAMIC = [
    (r'state.s U\.S\. senators?', 'senator'), (r'Name your U\.S\. representative', 'representative'),
    (r'governor of your state', 'governor'), (r'capital of your state', 'state_capital'),
]
FOOT = re.compile(r'^(-\d+-|\d+ of \d+|\*\s+If you are 65.*|\(rev\. 08/21\)|M-1778 \(09/25\))$')

def clean(raw: str, bullet: str):
    out = []
    for line in raw.replace('\r', '').replace('\f', '\n').split('\n'):
        line = line.replace('\t', ' ').replace(' ', ' ')
        line = re.sub(r'^uscis\.gov/citizenship(?=\S)', '', line)       # pie de página pegado al texto siguiente
        line = re.sub(r'www\.uscis\.gov$', '', line)
        s = line.strip()
        if not s or s == 'uscis.gov/citizenship' or FOOT.match(s):
            continue
        out.append(s)
    return out

def unbalanced(s: str) -> bool:
    return s.count('[') > s.count(']') or s.count('“') > s.count('”') or s.count('(') > s.count(')')

HEAD_SEC = re.compile(r'^[A-Z][A-Z ,&]{5,}$')
HEAD_SUB = re.compile(r'^[A-D]: \S')

def variants(text: str):
    """Variantes con y sin el texto entre paréntesis (los paréntesis oficiales marcan palabras opcionales)."""
    t = re.sub(r'\s+', ' ', text).strip()
    outs = []
    def add(v):
        v = re.sub(r'\s+', ' ', v).strip(' .')
        if v and v not in outs: outs.append(v)
    add(t)
    add(re.sub(r'\([^)]*\)', ' ', t))                       # sin lo opcional
    add(re.sub(r'\(([^)]*)\)', r'\1', t))                   # con lo opcional
    for d in re.findall(r'\((\d+)\)', t): add(d)            # «Twenty-seven (27)» → 27
    return outs

def parse(key: str):
    cfg = VERSIONS[key]
    lines = clean((SRC / cfg['file']).read_text(encoding='utf-8'), cfg['bullet'])
    b = cfg['bullet']
    qs, section, sub = [], '', ''
    pending, cur, in_bullets, started = [], None, False, False
    def flush():
        nonlocal cur
        if cur: qs.append(cur); cur = None
    for s in lines:
        if not started:
            if HEAD_SEC.match(s):
                started = True      # lo anterior es el preámbulo del documento
            else:
                continue
        if s.startswith(b):
            if pending:
                flush()
                txt = ' '.join(pending); pending = []
                m = re.match(r'^(\d+)\.\s*(.*)$', txt)
                num = int(m.group(1)) if m else None
                txt = m.group(2) if m else txt
                star = txt.rstrip().endswith('*')
                txt = txt.rstrip('* ').strip()
                cur = dict(num=num, text=re.sub(r'\s+', ' ', txt), star=star, section=section, sub=sub, answers=[], notes=[])
            body = s[1:].strip()
            cur['answers'].append(body)
            in_bullets = True
            continue
        if re.fullmatch(r'\d+\.', s): pending.append(s) if False else None; continue   # número suelto (2008, 1-17)
        if cur and in_bullets and (unbalanced(cur['answers'][-1]) if cur['answers'] else False):
            cur['answers'][-1] += ' ' + s; continue
        if cur and in_bullets and s.startswith('['):
            cur['notes'].append(s); continue
        if cur and in_bullets and cur['notes'] and unbalanced(cur['notes'][-1]):
            cur['notes'][-1] += ' ' + s; continue
        if HEAD_SEC.match(s) and not re.match(r'^\d', s):
            section, sub = s.title().replace(' Of ', ' of ').replace(' And ', ' and '), ''; in_bullets = False; continue
        if HEAD_SUB.match(s):
            sub = s; in_bullets = False; continue
        in_bullets = False
        if s.startswith('[') and not pending and cur is None: continue
        if s.startswith('[') and pending == []:
            # Nota entre la pregunta y sus respuestas (2008 P87): pertenece a la pregunta siguiente
            pass
        pending.append(s)
    flush()
    # La nota «[USCIS Officers…]» de la P87 (2008) quedó dentro del texto de la pregunta: sepárala.
    for q in qs:
        m = re.search(r'\s*(\[[^\]]*\])\s*$', q['text'])
        if m: q['notes'].append(m.group(1)); q['text'] = q['text'][:m.start()].strip()
    return qs

def finalize(key: str, raw):
    cfg = VERSIONS[key]
    # Numeración: la de la fuente (2025) o secuencial (2008, cuyos números 1-17 van aparte).
    for i, q in enumerate(raw, 1):
        if q['num'] is not None and q['num'] != i:
            sys.exit(f'{key}: la pregunta {i} aparece numerada {q["num"]}')
        q['num'] = i
    if len(raw) != cfg['count']:
        sys.exit(f'{key}: {len(raw)} preguntas, se esperaban {cfg["count"]}')
    questions = []
    for q in raw:
        n = q['num']
        pid = f"{key}-{n:03d}"
        variable = any('testupdates' in a for a in q['answers'])
        dyn = None
        if any(a.startswith('Answers will vary') for a in q['answers']) or any(re.search(r'Answers will vary', x) for x in q['notes']):
            for pat, kind in DYNAMIC:
                if re.search(pat, q['text'], re.I): dyn = kind
            if not dyn: sys.exit(f'{pid}: respuesta variable sin tipo: {q["text"]}')
        if variable:
            what = re.search(r'for the (?:name|number|political party) of (?:the )?(.*?)\.?$', q['answers'][0])
            answers = []
        elif dyn:
            answers = []
        else:
            answers = []
            for a in q['answers']:
                m = re.search(r'\s*(\[[^\]]*\])\s*$', a)      # nota entre corchetes pegada a la respuesta
                if m: q['notes'].append(m.group(1)); a = a[:m.start()].strip()
                answers.append(dict(text=a, accepted=variants(a)))
            # «[Also acceptable are New Jersey, near New York City, and on the Hudson (River).]» (Estatua de la Libertad)
            for note in q['notes']:
                if note.startswith('[Also acceptable are '):
                    extra = [x.strip() for x in re.sub(r'^\[Also acceptable are |\.\]$', '', note).replace(', and ', ', ').split(',')]
                    answers.append(dict(text=' / '.join(extra), accepted=[v for x in extra for v in variants(re.sub(r'^on the ', '', x))], fromNote=True))
        m = re.search(r'\b(?:Name|What are|Describe)\s+(two|three|four|five)\b(?! of)', q['text'])
        auto = {'two': 2, 'three': 3, 'four': 4, 'five': 5}[m.group(1)] if m else 1
        required = REQUIRED[key].get(n, auto)
        if required != auto and n not in REQUIRED[key]: sys.exit(f'{pid}: recuento ambiguo')
        if len(answers) and required > len(answers): sys.exit(f'{pid}: pide {required} y hay {len(answers)}')
        questions.append(dict(
            id=pid, number=n, examVersionId=cfg['id'], section=q['section'], subsection=q['sub'],
            text=q['text'], answers=answers, requiredAnswerCount=required,
            study6520=q['star'],
            answerSource=('testupdates' if variable else 'profile' if dyn else 'fixed'),
            dynamicAnswer=dyn,
            officialNotes=q['answers'] if (variable or dyn) else [],
            notes=q['notes'],
            validationStatus='pending' if (variable or dyn) else 'verified',
        ))
    star = sum(q['study6520'] for q in questions)
    if star != 20: sys.exit(f'{key}: {star} preguntas 65/20, se esperaban 20')
    return dict(
        examVersionId=cfg['id'], versionKey=key, questionCount=cfg['count'],
        rules=dict(asked=cfg['asked'], passAt=cfg['passAt'], asked6520=cfg['ask6520'], passAt6520=6),
        source=dict(id=f'SRC-USCIS-{key}', document=cfg['doc'], file=f'content-sources/uscis/{cfg["file"]}',
                    studyUrl=STUDY_URL, updatesUrl=UPDATES_URL,
                    provenance='Lista oficial de USCIS aportada por el propietario del proyecto (www.uscis.gov no era accesible desde el entorno de desarrollo).',
                    verifiedAt=VERIFIED_AT,
                    verifiedNote='Texto y respuestas fijas copiados del documento oficial. Respuestas variables y locales: pendientes, no se califican.'),
        questions=questions)

if __name__ == '__main__':
    OUT.mkdir(parents=True, exist_ok=True)
    for key in VERSIONS:
        bank = finalize(key, parse(key))
        (OUT / f'uscis-{key}.json').write_text(json.dumps(bank, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
        qs = bank['questions']
        print(key, len(qs), 'preguntas;', sum(q['study6520'] for q in qs), 'marcadas 65/20;',
              sum(q['answerSource'] != 'fixed' for q in qs), 'variables/locales;',
              sum(q['requiredAnswerCount'] > 1 for q in qs), 'con varias respuestas')
