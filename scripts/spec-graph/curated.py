"""Relaciones curadas del análisis (todas con origen 'inferido' salvo que se indique).

Cada dato remite a un apartado S01-S57. Edítalo cuando cambie el análisis y vuelve
a ejecutar build_graph.py; el grafo, el informe y la matriz se regeneran.
"""

# Pantallas de S49 -> apartados que las definen o alimentan, y módulo principal.
SCREEN_MAP = {
    1: (["S06", "S51"], "pwa"), 2: (["S09", "S07"], "onboarding"), 3: (["S09"], "onboarding"),
    4: (["S09", "S10"], "i18n"), 5: (["S09"], "onboarding"), 6: (["S09", "S31"], "onboarding"),
    7: (["S09", "S11"], "onboarding"), 8: (["S09", "S13"], "my-state"), 9: (["S13", "S14"], "my-state"),
    10: (["S09", "S37"], "avatars"), 11: (["S18"], "learning"), 12: (["S16", "S18"], "learning"),
    13: (["S16", "S15"], "learning"), 14: (["S19", "S20", "S49"], "exercises"),
    15: (["S21", "S22"], "speech"), 16: (["S17", "S23"], "tts"), 17: (["S22"], "alignment"),
    18: (["S39"], "conversations"), 19: (["S49", "S29", "S43"], "exercises"), 20: (["S30", "S08"], "levels"),
    21: (["S34"], "chests"), 22: (["S42"], "practice"), 23: (["S25"], "vocabulary"),
    24: (["S43", "S42"], "practice"), 25: (["S43"], "practice"), 26: (["S35"], "quests"),
    27: (["S36"], "achievements"), 28: (["S38"], "store"), 29: (["S38", "S37"], "inventory"),
    30: (["S37"], "avatars"), 31: (["S48"], "profile"), 32: (["S44", "S28"], "stats"),
    33: (["S31"], "streaks"), 34: (["S31"], "streaks"), 35: (["S40", "S41"], "interviews"),
    36: (["S40"], "interviews"), 37: (["S54"], "config"), 38: (["S50"], "a11y"),
    39: (["S50", "S23"], "audio"), 40: (["S21", "S24"], "voice-providers"), 41: (["S51", "S53"], "persistence"),
    42: (["S45"], "reports"), 43: (["S45", "S20"], "reports"), 44: (["S45"], "reports"),
    45: (["S45"], "reports"), 46: (["S11", "S14", "S53"], "content"), 47: (["S11", "S14"], "government"),
    48: (["S51"], "pwa"), 49: (["S51"], "pwa"), 50: (["S49", "S04"], "design-system"),
}

# Destinos de navegación (S48 + refuerzo 02-DESIGN#visibilidad) -> pantallas.
NAV = {
    "Aprender": [11, 12, 13, 14],
    "Practicar": [22, 23, 24, 25, 35],
    "Misiones": [26, 27],
    "Tienda": [28, 29],
    "Perfil": [31, 30, 32, 33, 27, 37],
    "Indicador de racha": [33],
    "Indicador de monedas": [28],
}

# Dependencias inferidas entre apartados (A depende de B para poder construirse o verificarse).
DEPENDS = {
    "S07": ["S06"], "S08": ["S07"], "S09": ["S10", "S13", "S37"], "S10": ["S54"],
    "S11": ["S52", "S02"], "S12": ["S11"], "S13": ["S14"], "S14": ["S52"], "S15": ["S11"],
    "S16": ["S52"], "S17": ["S16"], "S18": ["S16", "S17", "S28"], "S19": ["S11", "S12", "S15"],
    "S20": ["S12"], "S21": ["S24"], "S22": ["S21", "S24"], "S23": ["S24"], "S25": ["S22"],
    "S26": ["S20", "S25", "S28"], "S27": ["S26"], "S28": ["S20", "S27"], "S29": ["S52", "S54"],
    "S30": ["S29"], "S31": ["S51", "S54"], "S32": ["S54"], "S33": ["S52"], "S34": ["S33"],
    "S35": ["S29", "S31"], "S36": ["S35"], "S37": ["S38"], "S38": ["S33"],
    "S39": ["S20", "S21", "S23"], "S40": ["S11", "S20", "S41"], "S41": ["S27"],
    "S42": ["S26", "S27"], "S43": ["S20", "S32"], "S44": ["S52", "S28"], "S45": ["S51", "S53"],
    "S46": ["S10"], "S47": ["S53"], "S48": ["S06"], "S49": ["S48"], "S51": ["S52"], "S53": ["S21"],
}

# Flujo de eventos (para recorridos lección->inventario y día de estudio->calendario).
EVENTS = {
    "EV-lesson-done": "Lección completada",
    "EV-xp": "XP acreditado (ExperienceTransaction)",
    "EV-coins": "Monedas acreditadas (CurrencyTransaction)",
    "EV-quest": "Misión avanza o se completa",
    "EV-medal": "Condición de medalla verificada",
    "EV-chest": "Cofre ganado en la ruta",
    "EV-item": "Objeto entregado al inventario",
    "EV-purchase": "Compra confirmada",
    "EV-study": "Actividad de estudio registrada",
    "EV-day-valid": "Día local válido (actividad mínima)",
    "EV-streak": "Racha y récord recalculados",
    "EV-protector": "Protector aplicado a un día sin actividad",
}
# (origen, destino, apartado que lo justifica)
FLOW = [
    ("SC14", "EV-lesson-done", "S49"), ("EV-lesson-done", "EV-xp", "S29"),
    ("EV-lesson-done", "EV-coins", "S33"), ("EV-lesson-done", "EV-quest", "S35"),
    ("EV-lesson-done", "EV-study", "S31"), ("EV-lesson-done", "SC19", "S49"),
    ("SC19", "SC11", "S18"), ("EV-lesson-done", "EV-chest", "S34"), ("EV-chest", "SC21", "S34"),
    ("SC21", "EV-item", "S34"), ("EV-item", "SC29", "S38"), ("EV-quest", "EV-medal", "S36"),
    ("EV-medal", "SC27", "S36"), ("EV-quest", "SC26", "S35"), ("EV-coins", "SC28", "S33"),
    ("SC28", "EV-purchase", "S38"), ("EV-purchase", "EV-item", "S38"),
    ("EV-study", "EV-day-valid", "S31"), ("EV-day-valid", "EV-streak", "S31"),
    ("EV-protector", "EV-streak", "S31"), ("EV-streak", "SC33", "S31"), ("EV-streak", "SC34", "S31"),
    ("SC29", "EV-protector", "S38"), ("EV-xp", "SC20", "S30"), ("SC30", "SC31", "S37"),
]
PATHS = [("SC14", "SC29", "Lección → Inventario"), ("EV-study", "SC33", "Día de estudio → Calendario")]

# Contradicciones (C), vacíos (G) y ambigüedades (A) detectados en el análisis.
ISSUES = [
    ("C01", "contradicción", ["S57"], "S57 ordena empezar a programar tras documentar; START_PROMPT y CLAUDE.md limitan la primera sesión a documentación.", "Prevalece la instrucción del propietario: programar solo con autorización expresa (ADR-001)."),
    ("C02", "contradicción", ["S22", "S06"], "S22 sugiere rojo = diferencia y azul = palabra adicional; S06 usa rojo #B31942 y azul #0A3161 como colores de marca.", "Colores semánticos separados de los de marca y siempre con símbolo y texto (ADR-008)."),
    ("C03", "contradicción", ["S48", "S32"], "S48 exige un indicador de vidas en la barra superior; S32 hace las vidas opcionales y desactivables.", "Indicador condicionado al feature flag; el hueco lo ocupa el nivel."),
    ("C04", "contradicción", ["S29", "S35"], "S29 premia la misión diaria con XP y S35 propone la misión «Obtener 50 XP»: bucle de retroalimentación.", "El XP de misiones no cuenta para misiones de XP (ADR-010)."),
    ("C05", "contradicción", ["S08", "S41", "S55"], "S08 pide reacciones aleatorias; S41/S55 exigen resultados reproducibles en pruebas.", "Un único RNG con semilla inyectable para animación, selección y cofres."),
    ("C06", "tensión", ["S31", "S33", "S04"], "Vender protectores de racha (S33) roza el principio 19 de S04 (sin mecanismos manipuladores).", "Protectores con tope, también ganables estudiando, sin mensajes de urgencia ni culpa."),
    ("C07", "tensión", ["S34", "S33", "S04"], "Cofres aleatorios frente a la prohibición de apuestas y manipulación.", "Cofres nunca comprables, probabilidades visibles, contenido cosmético o útil no indispensable."),
    ("C08", "incoherencia editorial", ["S49"], "El refuerzo de 02-DESIGN cita «vistas de detalle de racha, logro y avatar que exige el apartado 49», pero S49 no enumera vistas de detalle.", "Tratar los detalles como estados de las pantallas 27, 30 y 34; no se añaden pantallas."),
    ("C09", "ambigüedad", ["S49", "S31"], "S49 separa Calendario (33) y Rachas (34); los refuerzos hablan de un único «Calendario de rachas».", "33 = calendario mensual; 34 = detalle de racha con hitos y protectores; misma ruta /streak."),
    ("C10", "ambigüedad", ["S36", "S49"], "S49 dice «Logros» (27); los refuerzos dicen «Medallas».", "Una colección: nombre visible «Medallas», entidad Achievement."),
    ("C11", "ambigüedad", ["S19", "S40", "S50"], "Formato 20 con tiempo y entrevista con tiempo configurable frente a «sin temporizadores obligatorios».", "Temporizador apagado por defecto y siempre opcional fuera del modo realista verificado."),
    ("C12", "riesgo técnico", ["S45"], "Apps Script y CORS: el frontend puede no leer la respuesta y S45 prohíbe usar respuestas opacas como confirmación.", "POST text/plain con acuse JSON que repite el id; si no se puede leer, queda pendiente (ADR-011)."),
    ("C13", "tensión", ["S05", "S50"], "Rive y Lottie a la vez, más Motion, frente al rendimiento en gama baja.", "Un único runtime de personajes (Rive) cargado bajo demanda, con SVG estático de respaldo (ADR-006)."),
    ("C14", "ambigüedad", ["S16", "S30", "S17"], "«Nivel» designa a la vez un escalón de contenido (S16) y el nivel de XP del usuario (S30).", "Glosario: «tramo» para contenido en la interfaz, «nivel» solo para XP; entidades Level y UserLevel."),
    ("G01", "vacío", ["S02", "S11", "S12", "S15"], "Los ocho archivos de v16 no están en el paquete (legacy-reference/LEEME.md). Graphify muestra un repositorio MarcoZarateVaz/Uncle-Sam-Says con apps-script.gs, sw.js y standalone.html.", "Autorizar su incorporación como copia de consulta antes de importar contenido."),
    ("G02", "vacío", ["S11", "S13", "S14", "S40"], "No hay aún fuentes oficiales capturadas: lista de 128 preguntas, reglas 2025 y funcionarios por estado.", "CONTENT_SOURCES.md lista cada fuente y su estado de verificación."),
    ("G03", "vacío", ["S07", "S33", "S30", "S28"], "Sin nombres definitivos para el águila, la moneda, los rangos y el Readiness Score.", "Nombres provisionales en configuración; decisión del propietario."),
    ("G04", "vacío", ["S50"], "S50 pide objetivos de rendimiento medibles sin fijarlos.", "Presupuesto propuesto en PLAN.md."),
    ("G05", "vacío", ["S31"], "No se define la actividad mínima de un día válido.", "Propuesta: una lección o repaso completado, o 5 minutos efectivos; configurable."),
    ("G06", "vacío", ["S11", "S40"], "Reglas especiales por edad y residencia y modalidades del test 2025 sin verificar.", "Verificar en uscis.gov antes de la fase 1."),
    ("G07", "riesgo", ["S10", "S23", "S24"], "Disponibilidad de voces y reconocimiento en tagalo y vietnamita no garantizada por Web Speech.", "Detección por capacidades y alternativa textual por idioma."),
    ("G08", "vacío", ["S32"], "«Modos determinados» de consumo de vidas sin especificar.", "Propuesta: solo evaluaciones de unidad y desafíos; nunca práctica, repaso ni voz."),
    ("G09", "ambigüedad", ["S29"], "«Lección perfecta 15 XP»: no se indica si sustituye o suma a los 10 de la lección normal.", "Sustituye (15 en total); configurable."),
    ("G10", "vacío", ["S13"], "Jurisdicciones adicionales (DC, territorios) sin reglas de senadores y representantes.", "Modelar respuestas especiales por jurisdicción tras verificación oficial."),
]

# Grupo de entidad (S52) -> módulo por defecto, con excepciones por nombre.
ENTITY_GROUP_MODULE = {
    "Usuarios": "profile", "Contenido": "content", "Gobierno": "government", "Aprendizaje": "progress",
    "Gamificación": "xp", "Personajes": "characters", "Conversaciones": "conversations", "Operación": "config",
}
ENTITY_MODULE = {
    "Avatar": "avatars", "AvatarItem": "avatars", "Exercise": "exercises", "AcceptedAnswer": "assessment",
    "AnswerConcept": "assessment", "VocabularyWord": "vocabulary", "Translation": "i18n",
    "ExamVersion": "content", "ExamRules": "interviews", "State": "my-state", "UserLocationProfile": "my-state",
    "SpeechAttempt": "speech", "WordAlignmentResult": "alignment", "WordMastery": "vocabulary",
    "ConceptMastery": "mastery", "SkillMastery": "mastery", "SpacedRepetitionSchedule": "srs",
    "PracticeSession": "practice", "AssessmentResult": "assessment", "CurrencyTransaction": "coins",
    "UserLevel": "levels", "Streak": "streaks", "StreakProtection": "streaks", "EnergyState": "energy",
    "Achievement": "achievements", "UserAchievement": "achievements", "Quest": "quests", "UserQuest": "quests",
    "Reward": "chests", "RewardChest": "chests", "InventoryItem": "inventory", "StoreItem": "store",
    "MockInterview": "interviews", "InterviewResult": "interviews", "Report": "reports",
    "ReportSyncAttempt": "reports", "ReportSettings": "reports", "NotificationPreferences": "notifications",
    "DataMigration": "persistence", "UserPreferences": "profile", "UserProgress": "progress",
}

# Módulos (S05/S54) con nombre legible y fase en la que nacen (S56).
MODULES = {
    "governance": ("Gobierno del proyecto", "F0"), "architecture": ("Arquitectura y estructura", "F0"),
    "design-system": ("Sistema de diseño", "F0"), "navigation": ("Navegación", "F1"),
    "content": ("Gestión de contenido", "F1"), "government": ("Información gubernamental", "F1"),
    "my-state": ("Mi estado", "F1"), "i18n": ("Traducciones e idiomas", "F1"),
    "onboarding": ("Onboarding", "F1"), "profile": ("Perfiles", "F1"), "learning": ("Motor educativo y ruta", "F1"),
    "exercises": ("Motor de ejercicios", "F1"), "assessment": ("Motor de evaluación", "F1"),
    "progress": ("Gestión de progreso", "F1"), "persistence": ("Persistencia local", "F1"), "pwa": ("PWA y offline", "F1"),
    "config": ("Configuración y feature flags", "F1"), "a11y": ("Accesibilidad", "F1"),
    "performance": ("Rendimiento", "F1"), "security": ("Seguridad", "F1"), "privacy": ("Privacidad", "F1"),
    "qa": ("Calidad y pruebas", "F1"), "xp": ("Experiencia (XP)", "F2"), "levels": ("Niveles", "F2"),
    "streaks": ("Rachas y calendario", "F2"), "energy": ("Vidas", "F2"), "coins": ("Monedas", "F2"),
    "chests": ("Cofres y recompensas", "F2"), "quests": ("Misiones", "F2"), "achievements": ("Logros y medallas", "F2"),
    "audio": ("Sonido y háptica", "F2"), "speech": ("Reconocimiento de voz", "F3"), "tts": ("Síntesis de voz", "F3"),
    "alignment": ("Alineación de palabras", "F3"), "voice-providers": ("Proveedores de voz", "F3"),
    "vocabulary": ("Vocabulario personal", "F3"), "characters": ("Personajes y emociones", "F4"),
    "avatars": ("Avatares", "F4"), "store": ("Tienda", "F4"), "inventory": ("Inventario", "F4"),
    "adaptive": ("Aprendizaje adaptativo", "F5"), "srs": ("Repetición espaciada", "F5"), "mastery": ("Dominio y Readiness", "F5"),
    "selection": ("Rotación de preguntas", "F5"), "practice": ("Centro de práctica", "F5"),
    "conversations": ("Conversaciones", "F5"), "interviews": ("Simulador de entrevista", "F5"),
    "stats": ("Estadísticas", "F5"), "reports": ("Reportes", "F6"), "notifications": ("Notificaciones", "F6"),
    "social": ("Ligas y social", "F7"), "ai": ("IA", "F7"), "sync": ("Sincronización", "F7"),
}
PHASES = {
    "F0": "Fase 0 · Análisis y arquitectura", "F1": "Fase 1 · Fundamentos", "F2": "Fase 2 · Gamificación",
    "F3": "Fase 3 · Voz e interacción", "F4": "Fase 4 · Personajes y personalización",
    "F5": "Fase 5 · Aprendizaje avanzado", "F6": "Fase 6 · Operación y publicación", "F7": "Fase 7 · Expansión",
}
