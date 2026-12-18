# Cuentas y sincronización · pasos del propietario

Las cuentas están **apagadas** hasta que hagas esto. Mientras tanto la app funciona igual que siempre. Contexto: [PLAN-FASE7.md](../PLAN-FASE7.md) y ADR-031.

## 1. Supabase
1. Crea la cuenta en supabase.com y un proyecto nuevo (`uncle-sam-says`, región cercana a tus usuarios, p. ej. East US). Guarda la contraseña de la base de datos.
2. **SQL Editor** → pega todo `supabase/migrations/0001_cuentas_y_sincronizacion.sql` → *Run*. Es idempotente: puedes repetirlo.
3. **Authentication → URL Configuration**: *Site URL* = `https://marcozaratevaz.github.io/Uncle-Sam-Says-The-United-States/`. En *Redirect URLs* añade esa misma URL (y `http://localhost:4173/Uncle-Sam-Says-The-United-States/` si quieres probar en local).
4. **Authentication → Providers**: deja *Email* activo (enlace mágico). Activa *Google* con los datos del paso 2.
5. **Project Settings → API**: copia la *Project URL* (`https://xxxx.supabase.co`) y la clave *anon / publishable*. **No uses `service_role` ni `sb_secret_`**: la app las rechaza y nunca deben salir de Supabase.

## 2. Google Cloud
1. console.cloud.google.com → proyecto nuevo → *APIs y servicios → Pantalla de consentimiento OAuth* (tipo Externo, nombre de la app, tu correo).
2. *Credenciales → Crear → ID de cliente OAuth → Aplicación web*. En *URI de redireccionamiento autorizados* pega la que muestra Supabase en el proveedor Google (`https://<proyecto>.supabase.co/auth/v1/callback`).
3. Copia *Client ID* y *Client secret* y pégalos en Supabase (Providers → Google). El secreto va solo en Supabase.

## 3. GitHub (activar en la app)
En el repositorio: *Settings → Secrets and variables → Actions → Variables → New repository variable*:
- `SUPABASE_URL` = la Project URL.
- `SUPABASE_ANON_KEY` = la clave anon/publishable (es pública por diseño; la seguridad la dan las reglas RLS).

Vuelve a ejecutar el despliegue (*Actions → Run workflow* en `main`). Aparecerá **Perfil → Cuenta**.

## 4. Primera prueba (10 minutos)
1. En el móvil: Perfil → Cuenta → *Continuar con Google* → debe volver a la app con tu correo y «Sincronizar ahora» debe decir que está sincronizado.
2. En otro dispositivo (o el ordenador): entra con la misma cuenta; tus estrellas, medallas y lecciones deben aparecer sin duplicarse.
3. *Descargar mis datos* y *Borrar mis datos del servidor* funcionan; *Borrar mi cuenta* es definitivo.
4. Prueba también el enlace por correo. Con el correo de Supabase hay muy pocos envíos por hora: sirve para probar, no para público.

## Antes de abrirla al público
- Supabase Pro (sin pausas por inactividad, copias diarias) y correo propio (p. ej. Resend, con dominio).
- Decidir edad mínima y consentimiento, y revisar con un profesional el texto de privacidad.
- Revisar las traducciones zh, tl y vi del texto de cuenta.
- Si hay muchos usuarios, Google puede pedir verificar la pantalla de consentimiento.
