# 08 · Tienda, inventario y avatares

[Uncle Sam Says v0.1](../README.md) · [Índice de trazabilidad](../TRACEABILITY.md) · [Encargo inicial](../START_PROMPT.md#encargo)

La compra empieza en Tienda y se puede comprobar en el saldo, el inventario y el perfil. Incluye también los protectores de racha, potenciadores y objetos recibidos como premios.

**En este documento**

- [37 · Avatar y equipamiento](#s37)
- [38 · Tienda e inventario](#s38)

**Consultar también** · [30 Niveles y ascensos](06-GAMIFICATION.md#s30) · [31 Rachas, calendario y protectores](06-GAMIFICATION.md#s31) · [33 Monedas y movimientos](06-GAMIFICATION.md#s33) · [34 Cofres y recompensas](06-GAMIFICATION.md#s34) · [48 Diseño y navegación](02-DESIGN.md#s48) · [51 Instalación, uso offline y persistencia](10-PWA.md#s51)

<a id="tienda"></a>

## Refuerzo de compra · Tienda

1. **Explorar.** Entra desde la barra principal o el saldo. Conserva a la vista las monedas disponibles y el acceso a Inventario. Distingue disponible, bloqueado, en propiedad y equipado.
2. **Decidir.** Abre la ficha de un objeto. Explica su utilidad, requisitos y precio. Para un accesorio, ofrece una vista previa sobre el avatar. Para un protector, explica en qué circunstancias puede cubrir un día.
3. **Confirmar.** Presenta el saldo antes y después de la compra, con opciones claras para confirmar o cancelar. Si faltan monedas o requisitos, explica qué falta y conserva el saldo.
4. **Comprobar.** Vincula el movimiento al objeto entregado. Una doble pulsación o un reintento tras cerrar la aplicación deben producir una sola compra efectiva. Si la operación se interrumpe, conserva o recupera un estado coherente.

<a id="inventario"></a>

## Refuerzo de uso · Inventario

**Inventario** tiene pantalla propia. Permite filtrar la colección, consultar adquisiciones y ver combinaciones. Equipar o quitar una prenda debe reflejarse en el avatar guardado en Perfil. Un protector se refleja en las existencias del [calendario](06-GAMIFICATION.md#calendario). Los consumibles muestran su disponibilidad y efecto según la configuración. Si el inventario está vacío, indica cómo obtener objetos mediante estudio, premios o compra con moneda virtual.

---

> **Texto maestro original · v0.1**  
> Los apartados conservan su numeración y redacción. La guía anterior pertenece a esta edición documental.

<a id="s37"></a>

<!-- USS BEGIN S37 -->
# 37. AVATARES PERSONALIZABLES

Permite crear un avatar de usuario.

Elementos personalizables:

- Forma de rostro.
- Tono de piel.
- Cabello.
- Color de cabello.
- Ojos.
- Cejas.
- Nariz.
- Boca.
- Barba.
- Lentes.
- Sombreros.
- Ropa.
- Accesorios.
- Fondos.
- Expresiones.

Utiliza preferentemente un sistema de capas SVG o recursos vectoriales.

Evita generar una imagen independiente para cada combinación.

Cada elemento deberá contar con:

- ID.
- Categoría.
- Recurso.
- Compatibilidad.
- Orden de capa.
- Rareza.
- Condición de desbloqueo.
- Precio opcional.

Incluye:

- Vista previa interactiva.
- Rotación de opciones.
- Personalización.
- Guardar.
- Cancelar.
- Restablecer.
- Inventario.
- Equipamiento.
- Persistencia.

Permite obtener accesorios mediante monedas, XP, logros y desafíos.

Los avatares deben ser inclusivos y contar con diferentes posibilidades de representación.

---

<!-- USS END S37 -->

<a id="s38"></a>

<!-- USS BEGIN S38 -->
# 38. TIENDA E INVENTARIO

Diseña una tienda virtual.

Categorías:

- Ropa.
- Accesorios.
- Avatares.
- Fondos.
- Animaciones.
- Protectores de racha.
- Potenciadores.
- Objetos especiales.

Cada producto deberá mostrar:

- Imagen.
- Nombre.
- Descripción.
- Precio.
- Rareza.
- Requisitos.
- Estado de propiedad.
- Vista previa.
- Confirmación.

Implementa un inventario personal.

Permite:

- Consultar objetos.
- Filtrar categorías.
- Equipar objetos.
- Desequipar objetos.
- Consultar objetos bloqueados.
- Consultar adquisiciones.
- Previsualizar combinaciones.

Las compras deberán persistir después de cerrar la aplicación.

Valida saldo, propiedad y requisitos antes de completar una compra.

No dupliques objetos no acumulables.

No implementes pagos reales durante la primera fase.

---

<!-- USS END S38 -->

[Volver al índice de trazabilidad](../TRACEABILITY.md) · [Guía del paquete](../README.md)
