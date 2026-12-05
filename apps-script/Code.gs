const SPREADSHEET_ID = '1REVPrY2c9AWC272JHNv_NScWiwaOeqCU1YuETRQB580';
const TABLES = {
  Murid: { id: 'MuridID' },
  Kelas: { id: 'KelasID' },
  Guru: { id: 'GuruID' },
  Dokumen: { id: 'DokumenID' }
};

function doGet() {
  return HtmlService.createHtmlOutputFromFile('Index')
    .setTitle('Pusat Data PPKI')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1, viewport-fit=cover');
}

/** Every data operation checks the signed-in Google account against Guru.EmailGuru. */
function getAppData() {
  const email = requireTeacher_();
  const data = {};
  Object.keys(TABLES).forEach(function (name) {
    const sheet = getSheet_(name);
    const values = sheet.getDataRange().getDisplayValues();
    if (!values.length) throw new Error('Tab ' + name + ' tiada baris tajuk.');
    const headers = values[0].map(function (h) { return h.trim(); });
    data[name] = values.slice(1).filter(function (row) {
      return row.some(function (cell) { return cell !== ''; });
    }).map(function (row) {
      const item = {};
      headers.forEach(function (header, i) { item[header] = row[i] || ''; });
      return item;
    });
  });
  return { email: email, tables: data };
}

function saveRecord(tableName, record, originalId) {
  requireTeacher_();
  const config = TABLES[tableName];
  if (!config || !record || typeof record !== 'object') throw new Error('Permintaan tidak sah.');
  const sheet = getSheet_(tableName);
  const values = sheet.getDataRange().getDisplayValues();
  const headers = values[0].map(function (h) { return h.trim(); });
  const idColumn = headers.indexOf(config.id);
  if (idColumn < 0) throw new Error('Lajur ID ' + config.id + ' tidak ditemui dalam tab ' + tableName + '.');
  const id = String(record[config.id] || '').trim();
  if (!id) throw new Error(config.id + ' mesti diisi.');
  if (originalId && id !== String(originalId)) throw new Error('ID rekod tidak boleh ditukar.');

  const existingRow = originalId ? findRow_(values, idColumn, String(originalId)) : 0;
  if (originalId && !existingRow) throw new Error('Rekod tidak ditemui. Muat semula dan cuba lagi.');
  const duplicate = values.slice(1).some(function (row, index) {
    return row[idColumn] === id && index + 2 !== existingRow;
  });
  if (duplicate) throw new Error('ID tersebut sudah digunakan.');

  const row = headers.map(function (header, i) {
    const value = Object.prototype.hasOwnProperty.call(record, header) ? String(record[header] == null ? '' : record[header]) : '';
    return safeCell_(value);
  });
  if (existingRow) sheet.getRange(existingRow, 1, 1, headers.length).setValues([row]);
  else sheet.appendRow(row);
  return { ok: true };
}

function requireTeacher_() {
  const email = String(Session.getActiveUser().getEmail() || '').trim().toLowerCase();
  if (!email) throw new Error('Identiti Google tidak dapat dikenal pasti. Minta pentadbir semak tetapan deployment Apps Script.');
  const sheet = getSheet_('Guru');
  const values = sheet.getDataRange().getDisplayValues();
  if (!values.length) throw new Error('Tab Guru tiada data.');
  const headers = values[0].map(function (h) { return h.trim(); });
  const emailIndex = headers.indexOf('EmailGuru');
  if (emailIndex < 0) throw new Error('Lajur EmailGuru tidak ditemui dalam tab Guru.');
  const allowed = values.slice(1).some(function (row) {
    return String(row[emailIndex] || '').trim().toLowerCase() === email;
  });
  if (!allowed) throw new Error('Akaun ' + email + ' belum dibenarkan. Pentadbir perlu masukkan e-mel ini dalam tab Guru.');
  return email;
}

function getSheet_(name) {
  const sheet = SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName(name);
  if (!sheet) throw new Error('Tab Google Sheets tidak ditemui: ' + name);
  return sheet;
}

function findRow_(values, idColumn, id) {
  for (let i = 1; i < values.length; i++) if (values[i][idColumn] === id) return i + 1;
  return 0;
}

// Avoid interpreting teacher-entered text beginning with formula characters as a sheet formula.
function safeCell_(value) {
  return /^[=+\-@]/.test(value) ? "'" + value : value;
}
