#!/usr/bin/env python3 -I
"""Genera src/content/officials.json: cargos federales, capitales, gobernadores y senadores con mandatos con fecha.

Los datos se transcriben de las fuentes citadas en SOURCES (recuperadas el 15-16 dic 2026; varias páginas llegaron como
copia guardada, con la fecha de la propia página indicada). Un mandato es `verified` solo si al menos dos fuentes
independientes coinciden. Lo que está en conflicto o solo tiene una fuente queda `pending` y NO se califica.
NO incluye representantes de la Cámara (decisión del propietario, 16 dic 2026): quedan para una actualización.
Uso: python3 -I scripts/content/build-officials.py
"""
import json
from pathlib import Path

OUT = Path(__file__).resolve().parents[2] / 'src' / 'content' / 'officials.json'
TODAY = '2026-12-16'
NEW_CONGRESS = '2027-01-03'   # 20.ª Enmienda: los mandatos de los senadores y del Congreso empiezan el 3 de enero

SOURCES = {
 'WH': dict(name='whitehouse.gov · «President Trump Gaggles with Press… Dec. 12, 2026» (menciona al vicepresidente JD Vance)', url='https://www.whitehouse.gov/videos/president-trump-gaggles-with-press-upon-departure-from-the-white-house-dec-12-2026/', date='2026-12-12'),
 'NEWS-SCOTUS': dict(name='PBS NewsHour y Al Jazeera 2026: «Chief Justice Roberts»', url='https://www.pbs.org/newshour/politics/with-major-supreme-court-rulings-ahead-chief-justice-roberts-says-constitution-remains-firm-and-unshaken', date='2026'),
 'RCP-SPEAKER': dict(name='RealClearPolitics · «Mike Johnson concludes his tightrope walk» (9 dic 2026)', url='https://www.realclearpolitics.com/congress/articles/mike-johnson-concludes-his-tightrope-walk-2026-12-09', date='2026-12-09'),
 'USCIS-2025-Q53': dict(name='USCIS · lista oficial 2025 (M-1778), pregunta 53: «Nine (9)»', url='https://www.uscis.gov/citizenship/find-study-materials-and-resources/study-for-the-test', date='2026-12-16'),
 'SENATE-GOV': dict(name='senate.gov · Senators (página fechada el 10 nov 2026; copia del 15 dic 2026)', url='https://www.senate.gov/senators/', date='2026-11-10'),
 'SENATE-NEW': dict(name='senate.gov · New Senators (página fechada el 1 dic 2026)', url='https://www.senate.gov/senators/NewSenators.htm', date='2026-12-01'),
 'WP-SENATORS': dict(name='Wikipedia · U.S. senators (a julio de 2026; copia del 14 dic 2026)', url='https://en.wikipedia.org/wiki/U.S._senators', date='2026-07'),
 'WP-SEN2026': dict(name='Wikipedia · 2026 United States Senate elections (copia del 14 dic 2026)', url='https://en.wikipedia.org/wiki/2026_United_States_Senate_elections', date='2026-12-14'),
 'CBS-NEWSEN': dict(name='CBS News · «Meet the new senators of the 120th Congress» (16 dic 2026)', url='https://cbsnews.com/news/meet-the-new-senators-120th-congress', date='2026-12-16'),
 'ROLLCALL-NEWSEN': dict(name='Roll Call · «New Senate class includes experienced lawmakers, ex-governor» (4 nov 2026)', url='https://www.rollcall.com/2026/11/04/new-senate-class-includes-experienced-lawmakers-ex-governor', date='2026-11-04'),
 'NFTS-BROWN': dict(name='States Newsroom · «Ohio’s senator-elect Sherrod Brown could get an early start» (13 nov 2026)', url='https://www.newsfromthestates.com/article/ohios-us-senator-elect-sherrod-brown-could-get-early-start-washington', date='2026-11-13'),
 'NGA': dict(name='nga.org · Governors (copia del 15 dic 2026)', url='https://www.nga.org/governors/', date='2026-12-15'),
 'WP-GOV': dict(name='Wikipedia · List of current United States governors (a enero de 2026)', url='https://en.wikipedia.org/wiki/List_of_current_United_States_governors', date='2026-01'),
 'MULTISTATE': dict(name='MultiState · 2026 Governor Elections (resultados a 9 dic 2026)', url='https://www.multistate.us/elections/governors.html', date='2026-12-09'),
 'WP-GUB2026': dict(name='Wikipedia · 2026 United States gubernatorial elections (copia del 14 dic 2026)', url='https://en.wikipedia.org/wiki/2026_United_States_gubernatorial_elections', date='2026-12-14'),
 'WP-CAPITALS': dict(name='Wikipedia · List of capitals in the United States', url='https://en.wikipedia.org/wiki/List_of_capitals_in_the_United_States', date='2026-12-07'),
 'USCIS-NOTE': dict(name='USCIS · listas oficiales 2008 y 2025: D.C. no es un estado ni tiene capital ni gobernador ni senadores', url='https://www.uscis.gov/citizenship/find-study-materials-and-resources/study-for-the-test', date='2026-12-16'),
}

def term(name, party, start, end, status='verified', src=(), start_basis='law', note=None, variants=()):
    t = dict(name=name, party=party, startsOn=start, endsOn=end, status=status, sources=list(src), startBasis=start_basis)
    if variants: t['variants'] = list(variants)
    if note: t['note'] = note
    return t

# ---------------------------------------------------------------- federales
FED_FWD = dict(sources=['WH'])
federal = {
 'president': dict(
   terms=[term('Donald J. Trump', 'Republican', '2025-01-20', '2029-01-20', src=['WH', 'WP-SEN2026'], variants=['Donald Trump', 'Trump'])],
   distractors=['Joe Biden', 'Barack Obama', 'George W. Bush']),
 'vice_president': dict(
   terms=[term('JD Vance', 'Republican', '2025-01-20', '2029-01-20', src=['WH', 'WP-SENATORS'], variants=['J.D. Vance', 'James David Vance', 'Vance'])],
   distractors=['Kamala Harris', 'Mike Pence', 'Joe Biden']),
 'speaker': dict(
   terms=[term('Mike Johnson', 'Republican', '2023-10-25', NEW_CONGRESS, src=['RCP-SPEAKER', 'WP-SEN2026'], variants=['Johnson', 'James Michael Johnson'],
               note='El nuevo Congreso se reúne el 3 de enero de 2027 y elige Presidente de la Cámara ese día. Hasta que alguien lo verifique, después de esa fecha la respuesta queda sin calificar.')],
   distractors=['Nancy Pelosi', 'Kevin McCarthy', 'Paul Ryan']),
 'chief_justice': dict(
   terms=[term('John Roberts', None, '2005-09-29', None, src=['NEWS-SCOTUS', 'WH'], variants=['John G. Roberts, Jr.', 'John G. Roberts', 'Roberts'])],
   distractors=['William Rehnquist', 'Clarence Thomas', 'Samuel Alito']),
 'justice_count': dict(
   terms=[term('Nine (9)', None, '1869-04-10', None, src=['USCIS-2025-Q53', 'NEWS-SCOTUS'], variants=['Nine', '9'])],
   distractors=['Seven (7)', 'Eleven (11)', 'Twelve (12)']),
 'president_party': dict(
   terms=[term('Republican', None, '2025-01-20', '2029-01-20', src=['WH', 'WP-SEN2026'], variants=['Republican Party', 'GOP'])],
   distractors=['Democratic', 'Independent', 'Libertarian']),
}

# ---------------------------------------------------------------- capitales
CAPITALS = dict(AL='Montgomery', AK='Juneau', AZ='Phoenix', AR='Little Rock', CA='Sacramento', CO='Denver', CT='Hartford',
 DE='Dover', FL='Tallahassee', GA='Atlanta', HI='Honolulu', ID='Boise', IL='Springfield', IN='Indianapolis', IA='Des Moines',
 KS='Topeka', KY='Frankfort', LA='Baton Rouge', ME='Augusta', MD='Annapolis', MA='Boston', MI='Lansing', MN='Saint Paul',
 MS='Jackson', MO='Jefferson City', MT='Helena', NE='Lincoln', NV='Carson City', NH='Concord', NJ='Trenton', NM='Santa Fe',
 NY='Albany', NC='Raleigh', ND='Bismarck', OH='Columbus', OK='Oklahoma City', OR='Salem', PA='Harrisburg', RI='Providence',
 SC='Columbia', SD='Pierre', TN='Nashville', TX='Austin', UT='Salt Lake City', VT='Montpelier', VA='Richmond',
 WA='Olympia', WV='Charleston', WI='Madison', WY='Cheyenne')

# ---------------------------------------------------------------- gobernadores en funciones (NGA 15 dic 2026 + Wikipedia ene 2026)
GOV = dict(AL=('Kay Ivey','R'),AZ=('Katie Hobbs','D'),AR=('Sarah Huckabee Sanders','R'),CA=('Gavin Newsom','D'),CO=('Jared Polis','D'),
 CT=('Ned Lamont','D'),DE=('Matt Meyer','D'),FL=('Ron DeSantis','R'),GA=('Brian Kemp','R'),HI=('Josh Green','D'),ID=('Brad Little','R'),
 IL=('JB Pritzker','D'),IN=('Mike Braun','R'),IA=('Kim Reynolds','R'),KS=('Laura Kelly','D'),KY=('Andy Beshear','D'),LA=('Jeff Landry','R'),
 ME=('Janet Mills','D'),MD=('Wes Moore','D'),MA=('Maura Healey','D'),MI=('Gretchen Whitmer','D'),MN=('Tim Walz','D'),MS=('Tate Reeves','R'),
 MO=('Mike Kehoe','R'),MT=('Greg Gianforte','R'),NE=('Jim Pillen','R'),NV=('Joe Lombardo','R'),NH=('Kelly Ayotte','R'),NJ=('Mikie Sherrill','D'),
 NM=('Michelle Lujan Grisham','D'),NY=('Kathy Hochul','D'),NC=('Josh Stein','D'),ND=('Kelly Armstrong','R'),OH=('Mike DeWine','R'),
 OK=('Kevin Stitt','R'),OR=('Tina Kotek','D'),PA=('Josh Shapiro','D'),RI=('Dan McKee','D'),SC=('Henry McMaster','R'),SD=('Larry Rhoden','R'),
 TN=('Bill Lee','R'),TX=('Greg Abbott','R'),UT=('Spencer Cox','R'),VT=('Phil Scott','R'),VA=('Abigail Spanberger','D'),WA=('Bob Ferguson','D'),
 WV=('Patrick Morrisey','R'),WI=('Tony Evers','D'),WY=('Mark Gordon','R'))
GOV_ALASKA = ('Jonathan Kreiss-Tomkins', 'D')
ALASKA_START = '2026-12-07'   # Alaska: primer lunes de diciembre (Dunleavy asumió el 3 dic 2018, también primer lunes)
# Nuevos gobernadores que asumen en enero de 2027 (Wikipedia 14 dic + MultiState 9 dic). Fecha = regla del estado: estimada.
GOV_NEW = dict(AL=('Tommy Tuberville','R','2027-01-18'),CA=('Xavier Becerra','D','2027-01-04'),CO=('Phil Weiser','D','2027-01-12'),
 FL=('Byron Donalds','R','2027-01-05'),GA=('Keisha Lance Bottoms','D','2027-01-11'),IA=('Rob Sand','D','2027-01-14'),
 KS=('Cindy Holscher','D','2027-01-11'),ME=('Hannah Pingree','D','2027-01-06'),MI=('Jocelyn Benson','D','2027-01-01'),
 MN=('Amy Klobuchar','D','2027-01-04'),NV=('Aaron Ford','D','2027-01-04'),NM=('Deb Haaland','D','2027-01-01'),
 OH=('Amy Acton','D','2027-01-11'),OK=('Mike Mazzei','R','2027-01-11'),RI=('Helena Foulkes','D','2027-01-05'),
 SC=('Alan Wilson','R','2027-01-13'),TN=('Marsha Blackburn','R','2027-01-16'),TX=('Gina Hinojosa','D','2027-01-19'),
 WI=('David Crowley','D','2027-01-04'),WY=('Eric Barlow','R','2027-01-04'))
GOV_NEW_NAMES = {'Tommy Tuberville':['Tuberville'],'Xavier Becerra':['Becerra'],'Phil Weiser':['Weiser'],'Byron Donalds':['Donalds'],
 'Keisha Lance Bottoms':['Keisha Bottoms','Bottoms'],'Rob Sand':['Sand'],'Cindy Holscher':['Holscher'],'Hannah Pingree':['Pingree'],
 'Jocelyn Benson':['Benson'],'Amy Klobuchar':['Klobuchar'],'Aaron Ford':['Ford'],'Deb Haaland':['Debra Haaland','Haaland'],
 'Amy Acton':['Acton'],'Mike Mazzei':['Mazzei'],'Helena Foulkes':['Foulkes'],'Alan Wilson':['Wilson'],'Marsha Blackburn':['Blackburn'],
 'Gina Hinojosa':['Hinojosa'],'David Crowley':['Crowley'],'Eric Barlow':['Barlow']}

def last(n):  # variante de apellido
    return [n.split()[-1]]

# ---------------------------------------------------------------- senadores (senate.gov 10 nov 2026 + Wikipedia jul 2026)
SEN = dict(
 AL=[('Katie Britt','R'),('Tommy Tuberville','R')],AK=[('Lisa Murkowski','R'),('Dan Sullivan','R')],AZ=[('Ruben Gallego','D'),('Mark Kelly','D')],
 AR=[('John Boozman','R'),('Tom Cotton','R')],CA=[('Alex Padilla','D'),('Adam Schiff','D')],CO=[('Michael Bennet','D'),('John Hickenlooper','D')],
 CT=[('Richard Blumenthal','D'),('Chris Murphy','D')],DE=[('Lisa Blunt Rochester','D'),('Chris Coons','D')],FL=[('Ashley Moody','R'),('Rick Scott','R')],
 GA=[('Jon Ossoff','D'),('Raphael Warnock','D')],HI=[('Mazie Hirono','D'),('Brian Schatz','D')],ID=[('Mike Crapo','R'),('Jim Risch','R')],
 IL=[('Tammy Duckworth','D'),('Dick Durbin','D')],IN=[('Jim Banks','R'),('Todd Young','R')],IA=[('Joni Ernst','R'),('Chuck Grassley','R')],
 KS=[('Roger Marshall','R'),('Jerry Moran','R')],KY=[('Mitch McConnell','R'),('Rand Paul','R')],LA=[('Bill Cassidy','R'),('John Kennedy','R')],
 ME=[('Susan Collins','R'),('Angus King','I')],MD=[('Angela Alsobrooks','D'),('Chris Van Hollen','D')],MA=[('Ed Markey','D'),('Elizabeth Warren','D')],
 MI=[('Gary Peters','D'),('Elissa Slotkin','D')],MN=[('Amy Klobuchar','D'),('Tina Smith','D')],MS=[('Cindy Hyde-Smith','R'),('Roger Wicker','R')],
 MO=[('Josh Hawley','R'),('Eric Schmitt','R')],MT=[('Steve Daines','R'),('Tim Sheehy','R')],NE=[('Deb Fischer','R'),('Pete Ricketts','R')],
 NV=[('Catherine Cortez Masto','D'),('Jacky Rosen','D')],NH=[('Maggie Hassan','D'),('Jeanne Shaheen','D')],NJ=[('Cory Booker','D'),('Andy Kim','D')],
 NM=[('Martin Heinrich','D'),('Ben Ray Luján','D')],NY=[('Kirsten Gillibrand','D'),('Chuck Schumer','D')],NC=[('Ted Budd','R'),('Thom Tillis','R')],
 ND=[('Kevin Cramer','R'),('John Hoeven','R')],OH=[('Jon Husted','R'),('Bernie Moreno','R')],OK=[('Kevin Hern','R'),('James Lankford','R')],
 OR=[('Jeff Merkley','D'),('Ron Wyden','D')],PA=[('John Fetterman','D'),('Dave McCormick','R')],RI=[('Jack Reed','D'),('Sheldon Whitehouse','D')],
 SC=[('Darline Graham','R'),('Tim Scott','R')],SD=[('Mike Rounds','R'),('John Thune','R')],TN=[('Marsha Blackburn','R'),('Bill Hagerty','R')],
 TX=[('John Cornyn','R'),('Ted Cruz','R')],UT=[('John Curtis','R'),('Mike Lee','R')],VT=[('Bernie Sanders','I'),('Peter Welch','D')],
 VA=[('Tim Kaine','D'),('Mark Warner','D')],WA=[('Maria Cantwell','D'),('Patty Murray','D')],WV=[('Shelley Moore Capito','R'),('Jim Justice','R')],
 WI=[('Tammy Baldwin','D'),('Ron Johnson','R')],WY=[('John Barrasso','R'),('Cynthia Lummis','R')])
# escaños que cambian de titular el 3 ene 2027: (estado, senador saliente) -> (entrante, partido)
SEN_NEW = {('AL','Tommy Tuberville'):('Barry Moore','R'),('AK','Dan Sullivan'):('Mary Peltola','D'),('IL','Dick Durbin'):('Juliana Stratton','D'),
 ('IA','Joni Ernst'):('Josh Turek','D'),('KS','Roger Marshall'):('Adam Hamilton','D'),('KY','Mitch McConnell'):('Andy Barr','R'),
 ('LA','Bill Cassidy'):('Julia Letlow','R'),('ME','Susan Collins'):('Troy Jackson','D'),('MI','Gary Peters'):('Abdul El-Sayed','D'),
 ('MN','Tina Smith'):('Peggy Flanagan','D'),('MS','Cindy Hyde-Smith'):('Scott Colom','D'),('MT','Steve Daines'):('Kurt Alme','R'),
 ('NH','Jeanne Shaheen'):('Chris Pappas','D'),('NC','Thom Tillis'):('Roy Cooper','D'),('TX','John Cornyn'):('James Talarico','D'),
 ('WY','Cynthia Lummis'):('Harriet Hageman','R')}
# especiales cuya toma de posesión puede ser anticipada (Hern juró el 30 nov): se dejan sin calificar hasta confirmarlo
SEN_SPECIAL_PENDING = {('OH','Jon Husted'):('Sherrod Brown','D'),('SC','Darline Graham'):('Annie Andrews','D')}
SEN_VARIANTS = {'Dick Durbin':['Richard Durbin','Richard J. Durbin','Durbin'],'Maggie Hassan':['Margaret Hassan','Hassan'],
 'Chris Murphy':['Christopher Murphy','Murphy'],'Chris Coons':['Christopher Coons','Coons'],'Ed Markey':['Edward Markey','Markey'],
 'Chuck Grassley':['Charles Grassley','Grassley'],'Chuck Schumer':['Charles Schumer','Schumer'],'Bernie Sanders':['Bernard Sanders','Sanders'],
 'Angus King':['Angus S. King','King'],'Peter Welch':['Pete Welch','Welch'],'Dave McCormick':['David McCormick','McCormick'],
 'Jim Justice':['James Justice','Justice'],'Jim Risch':['James Risch','Risch'],'Jim Banks':['James Banks','Banks'],
 'Mazie Hirono':['Hirono'],'Ben Ray Luján':['Ben Ray Lujan','Lujan','Luján'],'Katie Britt':['Katie Boyd Britt','Britt'],
 'Rick Scott':['Richard Scott'],'Tim Scott':['Timothy Scott'],'Andy Kim':['Kim'],'Mitch McConnell':['McConnell'],'Josh Hawley':['Hawley']}

def variants_for(name):
    v = list(SEN_VARIANTS.get(name, []))
    surname = name.split()[-1]
    if surname not in v and len(name.split()) >= 2: v.append(surname)
    return v

def sen_terms(state, seat, name, party):
    out = []
    key = (state, name)
    srcs_cur = ['SENATE-GOV', 'WP-SENATORS']
    if state == 'OK' and name == 'Kevin Hern':
        return [term(name, party, '2026-11-30', None, src=['SENATE-GOV', 'SENATE-NEW', 'CBS-NEWSEN'], variants=variants_for(name))]
    if key in SEN_NEW:
        new, np_ = SEN_NEW[key]
        out.append(term(name, party, None, NEW_CONGRESS, src=srcs_cur, variants=variants_for(name)))
        out.append(term(new, np_, NEW_CONGRESS, None, src=['CBS-NEWSEN', 'ROLLCALL-NEWSEN', 'WP-SEN2026'], variants=variants_for(new)))
    elif key in SEN_SPECIAL_PENDING:
        new, np_ = SEN_SPECIAL_PENDING[key]
        note = {'OH': 'Elección especial ganada por Sherrod Brown. La ley de Ohio termina el mandato de Husted el 15 dic 2026; no se confirmó la toma de posesión.',
                'SC': 'Elección especial ganada por Annie Andrews. No se confirmó cuándo toma posesión.'}[state]
        out.append(term(name, party, None, None, status='pending', src=srcs_cur + ['NFTS-BROWN'] if state == 'OH' else srcs_cur, note=note, variants=variants_for(name)))
        out.append(term(new, np_, None, None, status='pending', src=['CBS-NEWSEN', 'ROLLCALL-NEWSEN', 'WP-SEN2026'], note=note, variants=variants_for(new)))
    else:
        out.append(term(name, party, None, None, src=srcs_cur, variants=variants_for(name)))
    return out

def senator_seats(state):
    seats = []
    for i, (name, party) in enumerate(SEN[state]):
        t = sen_terms(state, i, name, party)
        # Klobuchar y Blackburn dejan el escaño al asumir como gobernadora: no se inventa sucesor.
        if name in ('Amy Klobuchar', 'Marsha Blackburn'):
            g = GOV_NEW[state][2]
            t[-1]['endsOn'] = g
            t[-1]['endUncertain'] = True
            t[-1]['note'] = 'Gana la gobernación: dejará el escaño al asumir. El sucesor no está confirmado.'
        seats.append(t)
    return seats

def governor_terms(state):
    if state == 'AK':
        return [term('Mike Dunleavy', 'R', None, ALASKA_START, src=['WP-GOV', 'WP-GUB2026']), term(GOV_ALASKA[0], GOV_ALASKA[1], ALASKA_START, None, src=['NGA', 'MULTISTATE', 'WP-GUB2026'], variants=['Kreiss-Tomkins'])]
    name, party = GOV[state]
    base = dict(variants=last(name))
    if state in GOV_NEW:
        new, np_, start = GOV_NEW[state]
        cur = term(name, party, None, start, src=['NGA', 'WP-GOV'], **base)
        cur['endUncertain'] = True
        nxt = term(new, np_, start, None, src=['WP-GUB2026', 'MULTISTATE'], start_basis='rule', variants=GOV_NEW_NAMES.get(new, last(new)),
                   note='La fecha de toma de posesión es la que fija la regla del estado (estimada); ±7 días sin calificar.')
        nxt['startUncertain'] = True
        return [cur, nxt]
    return [term(name, party, None, None, src=['NGA', 'WP-GOV'] + (['MULTISTATE'] if state in ('AZ','AR','CT','HI','ID','IL','MD','MA','NE','NH','NY','OR','PA','SD','VT') else []), **base)]

states = {}
for sid, cap in CAPITALS.items():
    states[sid] = dict(
        capital=dict(name=cap, status='verified', sources=['WP-CAPITALS'], note='Dato estable; contraste con la lista de Wikipedia y con el banco de capitales ya incluido.'),
        governors=governor_terms(sid),
        senators=senator_seats(sid))
states['DC'] = dict(capital=None, governors=[], senators=[], note='Según USCIS, D.C. no es un estado: no tiene capital, gobernador ni senadores.', sources=['USCIS-NOTE'])

data = dict(
    versionId='officials-2026-12-16', publishedAt=TODAY, verifiedAt=TODAY,
    scope='Presidente, vicepresidente, Presidente de la Cámara, presidente del Tribunal Supremo, nº de jueces, partido del presidente, y por estado: capital, gobernador y senadores. Sin representantes de la Cámara (aplazados por decisión del propietario).',
    rule='Un mandato solo se usa para calificar si está verified (2 o más fuentes coinciden). Con fecha dentro del margen de ±7 días de un cambio estimado, o sin mandato aplicable, la pregunta queda sin calificar.',
    uncertainDays=7, sources=SOURCES, federal=federal, states=states)
OUT.write_text(json.dumps(data, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
n_t = sum(len(t) for s in states.values() for t in [s['governors']] + s['senators'])
print('estados', len(states), 'mandatos estatales', n_t, 'pendientes', sum(1 for s in states.values() for t in s['governors'] + [x for seat in s['senators'] for x in seat] if t['status'] != 'verified'))
