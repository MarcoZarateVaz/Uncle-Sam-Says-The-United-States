# Plan de expansión

Basado en la Fase 7 de `ROADMAP.md` (largo plazo conservado de S56). Nada de esto está implementado ni autorizado. **Sin pagos reales ni monetización antes de F7, y suscripciones solo con autorización posterior del propietario.**

## Orden propuesto

| Etapa | Objetivo | Depende de | Decisión del propietario |
| --- | --- | --- | --- |
| 1. Cerrar calidad de la PWA | Matriz de dispositivos reales, auditoría con lector de pantalla, presupuesto de JS en CI, revisión humana de zh/tl/vi, contraste de reglas 50/20, 55/15 y N-648 con USCIS | Dispositivos y revisores de Joker | Fechas y quién revisa |
| 2. Contenido verificado | Sustituir contenido demo, representantes de la Cámara, lecciones completas | Etapa 1 (fuentes) | Alcance de contenido |
| 3. Backend mínimo | Receptor de reportes propio, firma de peticiones, clave de servicios fuera del cliente | Autorización de servicios | Proveedor y coste |
| 4. Voz avanzada | Evaluación de pronunciación y tutor conversacional tras backend seguro | Etapa 3 | Autorizar servicios de pago |
| 5. Web Push y cuentas | Recordatorios con la app cerrada, sincronización multidispositivo, perfiles múltiples | Etapa 3 | Política de privacidad ampliada |
| 6. Comunidad | Clasificaciones, ligas, funciones sociales | Etapa 5 | Moderación y privacidad |
| 7. Escala | CMS y administración remota, nuevos idiomas y cursos | Etapa 3 | Prioridad |
| 8. Nativo | Android (Kotlin/Compose), iOS, híbridas si se justifican | Etapas 3-5 | Presupuesto |
| 9. Modelo comercial | Solo con autorización expresa | Todo lo anterior | Decisión de negocio |

## Principios que se conservan al crecer

- El motor educativo (`src/engines/`) sigue sin depender de UI, base de datos ni servicios; así se reutiliza en nativo.
- Las interfaces de voz (`src/adapters/speech`) permiten cambiar de proveedor sin tocar lecciones.
- Los datos del estudiante siguen siendo exportables y borrables; todo servicio nuevo explica qué sale del dispositivo y pide consentimiento.
- Práctica sin penalización y alternativas sin micrófono o conexión siguen siempre disponibles.
- Cada cambio de esquema añade migración y respaldo compatible hacia atrás.
