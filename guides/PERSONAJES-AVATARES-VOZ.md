# Personajes, avatares y proveedores de voz

## Incorporar un personaje (S07, S08)

El reparto está en `src/engines/characters/characters.data.json` (`cast.ts` lo carga y valida). Cada personaje declara: `id`, `nameKey`, `role`, `personalityKey`, `style` (paleta y accesorio), `expressions`, `appearsIn`, `voice` (ritmo, tono, idioma preferido), `dialogueKeys`, `asset` y `provisional`.

Pasos:

1. Añadir el objeto al JSON con `provisional: true` hasta que el propietario apruebe nombre y diseño (los nombres siguen pendientes, ADR-015).
2. Añadir `characters.<id>.name`, `…personality` y los diálogos en los cinco idiomas (`en/es/zh/tl/vi` `.json` o `.more.json`) y pasar `npm run i18n:check`.
3. El arte hoy es SVG/CSS (`asset.kind: "svg"`, `ref: "character:<id>"`) renderizado por `src/components/Eagle.tsx` y sus expresiones. Rive queda pendiente (ADR-027): si se adopta, el `asset.kind` cambia y se declara su licencia en [ATRIBUCIONES.md](ATRIBUCIONES.md).
4. Las expresiones nuevas deben tener equivalente sin animación (`prefers-reduced-motion`) y texto alternativo.
5. `npm run test` (emociones y reparto) y la prueba axe de e2e.

No se usan elementos de otros productos (p. ej. búhos o ilustraciones de Duolingo) ni sellos oficiales (CONTENT_SOURCES §5).

## Incorporar prendas o avatares (S37, S38)

El catálogo está en `src/engines/store/catalog.data.json`: capas (`layers`, orden de dibujo), categorías y `items`. Un elemento:

```json
{ "id": "face.oval", "category": "avatars", "layer": "face", "value": "oval",
  "order": 21, "rarity": "common", "unlock": { "type": "free" } }
```

- `layer` debe existir en `layers`; `value` identifica la pieza que dibuja `AvatarLayers.tsx` (carga diferida para no superar el presupuesto de JS).
- `unlock`: `free` o la condición/precio configurable (monedas «Estrellas», nombre provisional; ADR-021/022). **No hay pagos reales** en la app.
- Nombres de elementos: claves i18n en los cinco idiomas.
- Un elemento bloqueado nunca se persiste como poseído; las compras escriben en el libro de inventario con clave de idempotencia (`src/services/store.ts`).
- `npm run test` (store.test.ts) valida precios, capas y desbloqueos.

## Integrar un proveedor de voz (S21–S24)

La app solo habla con las interfaces de `src/adapters/speech/types.ts`:

| Interfaz | Hoy |
| --- | --- |
| `SpeechRecognitionProvider` | Web Speech API del navegador (`webSpeech.ts`) |
| `TextToSpeechProvider` | `speechSynthesis` del navegador |
| `PronunciationAssessmentProvider` | Sin proveedor: no se inventan puntuaciones (S22-R06) |
| `AudioRecorderProvider` | Desactivado: no se guarda audio (S53-R03) |

Para añadir un proveedor:

1. Implementar la interfaz en `src/adapters/speech/<nombre>.ts` y declarar sus capacidades en `capabilities.ts`.
2. Registrarlo con `setVoiceProviders({ asr, tts })` (`src/services/voice.ts`); la lógica de la app no cambia.
3. **Servicios de pago o con clave:** requieren autorización expresa del propietario. Las claves **nunca** van en el cliente ni en el repositorio: hace falta un backend propio que firme o intermedie (S24-R05). Hasta entonces, no se añaden.
4. Todo proveedor externo envía audio fuera del dispositivo: debe pedir consentimiento específico y quedar descrito en la documentación de privacidad.
5. Mantener siempre la alternativa sin micrófono (teclado/selección) y la práctica sin penalización.
6. Probar con dobles en `src/services/voice.test.ts` y comprobar en dispositivos reales (matriz S24-R02, pendiente).
