/**
 * Receptor OPCIONAL de reportes de Uncle Sam Says (S45-R06). Se publica como «aplicación web» de Google Apps Script
 * y guarda cada reporte como una fila de una hoja de cálculo. La app funciona igual sin él.
 *
 * Contrato con la app:
 *  - La app envía POST con `Content-Type: text/plain` (así no hay preflight CORS) y un JSON en el cuerpo.
 *  - Este script responde SIEMPRE un JSON `{ ok, id, hash, duplicate, receivedAt }` o `{ ok:false, error }`.
 *  - `hash` es el SHA-256 (hex) del cuerpo recibido, tal cual. La app lo recalcula y solo marca el reporte como
 *    «confirmado» si coincide con el suyo: una respuesta opaca o distinta nunca cuenta como recepción (S45-R07).
 *
 * Propiedades del script (Configuración del proyecto > Propiedades): ADMIN_EMAIL (opcional), SHEET_ID (opcional).
 * No guardes aquí contraseñas ni claves: no hacen falta.
 */
var SHEET_NAME = 'Reportes';
var MAX_BYTES = 8192;
var MAX_PER_MINUTE = 30;
var COLUMNS = [
  'id',
  'kind',
  'category',
  'exerciseId',
  'questionId',
  'examVersion',
  'contentVersion',
  'appVersion',
  'question',
  'userAnswer',
  'transcript',
  'acceptedAnswers',
  'outcome',
  'language',
  'createdAt',
  'technical',
  'comment',
];
var TEXT_MAX = 1000;

function doGet() {
  return reply_({ ok: true, service: 'uss-reports' });
}

function doPost(e) {
  var body = (e && e.postData && e.postData.contents) || '';
  if (!body) return reply_({ ok: false, error: 'empty' });
  if (Utilities.newBlob(body).getBytes().length > MAX_BYTES) return reply_({ ok: false, error: 'too_large' });
  var data;
  try {
    data = JSON.parse(body);
  } catch (err) {
    return reply_({ ok: false, error: 'invalid_json' });
  }
  var problem = validate_(data);
  if (problem) return reply_({ ok: false, error: problem });
  if (tooMany_()) return reply_({ ok: false, error: 'rate_limited' });

  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var sheet = sheet_();
    var duplicate = exists_(sheet, data.id);
    if (!duplicate) {
      sheet.appendRow(
        COLUMNS.map(function (c) {
          return safeCell_(data[c]);
        }),
      );
      notify_(data);
    }
    return reply_({ ok: true, id: data.id, hash: sha256Hex_(body), duplicate: duplicate, receivedAt: Date.now() });
  } finally {
    lock.releaseLock();
  }
}

function validate_(d) {
  if (!d || typeof d !== 'object' || Array.isArray(d)) return 'invalid_payload';
  if (typeof d.id !== 'string' || !/^[A-Za-z0-9_-]{8,64}$/.test(d.id)) return 'invalid_id';
  if (d.kind !== 'general' && d.kind !== 'exercise') return 'invalid_kind';
  if (typeof d.category !== 'string' || !/^[a-z_]{1,40}$/.test(d.category)) return 'invalid_category';
  for (var i = 0; i < COLUMNS.length; i++) {
    var v = d[COLUMNS[i]];
    if (v === null || v === undefined) continue;
    if (typeof v !== 'string' || v.length > TEXT_MAX) return 'invalid_' + COLUMNS[i];
  }
  return null;
}

function tooMany_() {
  var cache = CacheService.getScriptCache();
  var key = 'rate:' + Math.floor(Date.now() / 60000);
  var n = Number(cache.get(key) || 0) + 1;
  cache.put(key, String(n), 120);
  return n > MAX_PER_MINUTE;
}

function sheet_() {
  var props = PropertiesService.getScriptProperties();
  var id = props.getProperty('SHEET_ID');
  var book = id ? SpreadsheetApp.openById(id) : SpreadsheetApp.getActiveSpreadsheet();
  var sheet = book.getSheetByName(SHEET_NAME) || book.insertSheet(SHEET_NAME);
  if (sheet.getLastRow() === 0) sheet.appendRow(COLUMNS);
  return sheet;
}

function exists_(sheet, id) {
  var last = sheet.getLastRow();
  if (last < 2) return false;
  var ids = sheet.getRange(2, 1, last - 1, 1).getValues();
  for (var i = 0; i < ids.length; i++) if (String(ids[i][0]).replace(/^'/, '') === id) return true;
  return false;
}

/** Protege la hoja contra fórmulas: una celda que empieza por = + - @ se guarda como texto. */
function safeCell_(v) {
  if (v === null || v === undefined) return '';
  var s = String(v);
  return /^[=+\-@\t\r]/.test(s) ? "'" + s : s;
}

function notify_(d) {
  var to = PropertiesService.getScriptProperties().getProperty('ADMIN_EMAIL');
  if (!to) return;
  MailApp.sendEmail(
    to,
    'Nuevo reporte: ' + d.kind + ' / ' + d.category,
    'ID: ' + d.id + '\nComentario: ' + (d.comment || '—'),
  );
}

function sha256Hex_(text) {
  var bytes = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, text, Utilities.Charset.UTF_8);
  return bytes
    .map(function (b) {
      return ('0' + (b & 0xff).toString(16)).slice(-2);
    })
    .join('');
}

function reply_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
