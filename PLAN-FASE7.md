# Fase 7 · Parte 1: cuentas opcionales y sincronización (plan para aprobar)

Estado: **construido y apagado** (PR de implementación). Faltan los pasos de Joker en `guides/CUENTAS-SUPABASE.md`.

## Decisiones ya tomadas (Joker, 18 dic 2026)
- Se queda como **PWA**; sin tiendas por ahora.
- Orden: (1) cuentas y sincronización, (2) notificaciones push, (3) pronunciación avanzada, tutor y ligas.
- Acceso con **Google** y con **enlace por correo**. Sin cuenta, la app sigue como hoy (local, sin servidor).
- Proveedor: **Supabase**, plan **gratuito** al inicio.
- Dos dispositivos: **unión automática** (se suman transacciones; no gana el último).
- Correos de acceso: **servidor de correo de Supabase** (válido para pruebas).
- Datos de estudio en servidor, con política de privacidad nueva, **exportar y borrar la cuenta**.

## Qué se sincroniza y qué no
- Sí: transacciones de XP y monedas (con su `idempotencyKey`), progreso de lecciones, planificador de repaso, misiones, medallas, inventario, ajustes de estudio, estado elegido (US state).
- No, nunca: grabaciones de voz, transcripciones, reportes de contenido pendientes, cualquier dato de dispositivo.
- Unión: los registros con clave única se insertan una sola vez (idempotente); los totales se recalculan como proyección (ADR de transacciones). Ajustes: gana el cambio más reciente por campo. Sin conexión, todo se encola y se sube después.

## Piezas técnicas
1. Tablas Supabase con **Row Level Security**: cada fila ligada a `auth.uid()`; nadie lee datos ajenos.
2. Cliente `@supabase/supabase-js` cargado de forma perezosa (solo si hay cuenta) para no romper el presupuesto de tamaño (`npm run budget`).
3. Cola de sincronización en Dexie (esquema v7) con reintentos y estado visible en Ajustes.
4. Pantalla «Cuenta» en Ajustes: entrar, salir, exportar (JSON), borrar cuenta y datos.
5. Política de privacidad y textos en los 5 idiomas (es/zh/tl/vi como borrador).
6. Pruebas: unitarias de la unión, e2e con Supabase simulado, prueba manual con proyecto real.

## Costes
| Concepto | Ahora | Cuando abra al público |
|---|---|---|
| Supabase gratis | 0 USD/mes | Pausa tras 7 días sin actividad; sin copias |
| Supabase Pro | no hace falta | ~25 USD/mes (sin pausas, copias diarias) |
| Google (inicio de sesión) | 0 USD | 0 USD (verificación de la pantalla de consentimiento puede pedirse si hay muchos usuarios) |
| Correos de acceso (Supabase) | 0 USD, pocos por hora | Cambiar a un servicio propio (p. ej. Resend, gratis con dominio ~10 USD/año) |
| Alojamiento PWA (GitHub Pages) | 0 USD | 0 USD |

Los precios son orientativos y deben comprobarse en las páginas oficiales antes de pagar. No se activa nada de pago sin tu orden.

## Pasos que te tocan a ti
**Supabase**
1. Crear cuenta en supabase.com y un proyecto nuevo (nombre: `uncle-sam-says`; región cercana a tus usuarios, p. ej. East US). Guardar la contraseña de la base de datos.
2. En *Project Settings → API* copiar la **Project URL** y la clave **anon/publishable**. (La clave `service_role` NO me la des ni la pegues en ningún chat; no hace falta.)
3. En *Authentication → URL Configuration*: Site URL = `https://marcozaratevaz.github.io/Uncle-Sam-Says-The-United-States/` y añadir esa misma URL (y `http://localhost:5173/`) a Redirect URLs.
4. En *Authentication → Providers*: dejar **Email** activo (enlace mágico) y activar **Google** con los datos del paso siguiente.

**Google Cloud**
1. En console.cloud.google.com crear un proyecto y configurar la *Pantalla de consentimiento OAuth* (tipo Externo, nombre de la app, tu correo).
2. Crear credenciales *ID de cliente OAuth* tipo «Aplicación web». En «URI de redirección autorizados» pegar la que muestra Supabase en el proveedor Google (`https://<tu-proyecto>.supabase.co/auth/v1/callback`).
3. Copiar el **Client ID** y el **Client secret** y pegarlos en Supabase (Providers → Google). El secreto va solo en Supabase, no en el repo ni en el chat.

**Para el código (cuando apruebes)**
- Me pasas únicamente la Project URL y la clave anon/publishable (son públicas por diseño; la seguridad la dan las reglas RLS). Irán como variables de compilación en GitHub Actions.

## Riesgos y límites
- El plan gratuito se pausa por inactividad: la app seguirá funcionando en local y avisará de que no pudo sincronizar.
- El correo de Supabase tiene un límite bajo por hora: sirve para pruebas, no para público.
- Hay que decidir edad mínima y consentimiento en la política de privacidad antes de abrirla al público (pendiente de Joker).
- Esta parte no incluye push, tutor, ligas ni pronunciación avanzada.

## Siguiente paso
Joker aprueba (o ajusta) este plan y hace los pasos de Supabase y Google. Después: rama de implementación, ADR de cuentas, esquema v7 y pruebas.
