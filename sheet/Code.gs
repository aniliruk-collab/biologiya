// Приёмник результатов кабинета «Биология ЕГЭ».
// Вставить в Google-таблицу: Расширения → Apps Script, развернуть как веб-приложение
// (выполнять от моего имени, доступ: все). Адрес развёртывания вписать в cfg.js.

var HEAD = ['Получено', 'Домашка', 'Тема', 'Попытка', 'Баллы', 'Из', '%', 'Ошибки', 'Ответы', 'Время на устройстве'];

function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var d = JSON.parse(e.postData.contents);
    if (!d || !d.hw) return out('skip');
    var sh = sheet_();
    sh.appendRow([
      new Date(),
      cell_(d.hw), cell_(d.title), cell_(d.attempt),
      num_(d.score), num_(d.max), num_(d.pct),
      cell_(d.wrong), cell_(d.answers), cell_(d.device)
    ]);
    return out('ok');
  } catch (err) {
    return out('error');
  } finally {
    lock.releaseLock();
  }
}

function doGet() {
  return out('Приёмник результатов работает');
}

function sheet_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName('Результаты') || ss.insertSheet('Результаты');
  if (sh.getLastRow() === 0) {
    sh.appendRow(HEAD);
    sh.setFrozenRows(1);
    sh.getRange(1, 1, 1, HEAD.length).setFontWeight('bold');
    sh.getRange('A:A').setNumberFormat('dd.MM.yyyy HH:mm');
  }
  return sh;
}

// Текст: без формул и не длиннее лимита ячейки.
function cell_(v) {
  var s = v == null ? '' : String(v);
  if (/^[=+\-@]/.test(s)) s = "'" + s;
  return s.length > 49000 ? s.slice(0, 49000) + '…' : s;
}

function num_(v) {
  var n = Number(v);
  return isFinite(n) ? n : '';
}

function out(s) {
  return ContentService.createTextOutput(s).setMimeType(ContentService.MimeType.TEXT);
}
