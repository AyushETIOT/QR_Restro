/**
 * Creates a Google Sheet for each new customer and adds it to the master sheet.
 * Paste this into your master sheet: Extensions → Apps Script. Run "setup" once, then deploy
 * as a web app (Execute as: Me, Who has access: Anyone). Full steps are in README.md.
 */

var MASTER_COLUMNS = ['id', 'restaurant_name', 'slug', 'menu_sheet_url', 'settings_sheet_url', 'active'];

var MENU_COLUMNS = [
  ['id', 'A different number for every dish'],
  ['category', 'For example Starters. Use the same spelling for every dish in the group'],
  ['item_name', 'Required. Rows without a name are not shown'],
  ['description', 'One short sentence'],
  ['price', 'Number only, for example 249'],
  ['original_price', 'Optional old, higher price. Shown crossed out'],
  ['image_url', 'Public https image link. Share Drive photos with "Anyone with the link"'],
  ['food_type', 'VEG, NON_VEG or EGG'],
  ['available', 'FALSE shows "Sold out". Blank means available'],
  ['offer', 'Short badge text, for example 15% OFF'],
  ['is_bestseller', 'TRUE adds the dish to Bestsellers'],
  ['sort_order', 'Lower numbers come first'],
];

var SETTINGS_ROWS = [
  ['restaurant_name', '', 'Name shown at the top of the menu'],
  ['tagline', '', 'One short line under the name'],
  ['logo_url', '', 'Public https image link, square'],
  ['banner_url', '', 'Public https image link, wide'],
  ['primary_color', '', 'Main brand colour as a hex code, such as #B45309. Blank = green'],
  ['secondary_color', '', 'Light background colour, such as #FEF3C7. Near-black gives a dark menu'],
  ['currency_symbol', '₹', 'Shown before every price'],
  ['offer_banner', '', 'Offer text at the top of the menu. Blank = hidden'],
  ['address', '', 'Full address'],
  ['phone', '', 'With country code, starting with +'],
  ['whatsapp', '', 'Country code and number, digits only'],
  ['opening_time', '', 'For example 11:00 AM'],
  ['closing_time', '', 'For example 11:00 PM'],
  ['instagram_url', '', 'Full Instagram link'],
  ['show_unavailable_items', 'TRUE', 'TRUE shows sold-out dishes, FALSE hides them'],
  ['show_bestsellers', 'TRUE', 'TRUE shows the Bestsellers section'],
  ['show_search', 'TRUE', 'TRUE shows the search box'],
  ['footer_text', '', 'Closing message at the bottom'],
];

/** Run this once from the editor. Running it again is safe and shows the same values. */
function setup() {
  var props = PropertiesService.getScriptProperties();
  if (!props.getProperty('PASSCODE')) {
    props.setProperty('PASSCODE', Utilities.getUuid().replace(/-/g, '').slice(0, 16));
  }
  if (!props.getProperty('MASTER_ID')) {
    var book = SpreadsheetApp.getActiveSpreadsheet() || SpreadsheetApp.create('Digital_Menu_Master');
    props.setProperty('MASTER_ID', book.getId());
  }
  var sheet = getMasterSheet_();
  shareForReading_(props.getProperty('MASTER_ID'));
  Logger.log(
    'Setup is complete.\n\nPut this in .env:\nVITE_MASTER_SHEET_URL=' + csvUrl_(props.getProperty('MASTER_ID'), sheet) +
    '\n\nYour passcode for the Add customer page (keep it private):\n' + props.getProperty('PASSCODE')
  );
}

function doGet() {
  return reply_({ ok: true, message: 'The menu script is running.' });
}

function doPost(event) {
  try {
    var input = JSON.parse(event.postData.contents);
    var passcode = PropertiesService.getScriptProperties().getProperty('PASSCODE');
    if (!passcode) return fail_('SETUP', 'Run the setup function in Apps Script first.');
    if (String(input.passcode) !== passcode) return fail_('PASSCODE', 'The passcode is wrong.');
    return reply_(createCustomer_(input));
  } catch (error) {
    return fail_('SCRIPT', String((error && error.message) || error));
  }
}

function createCustomer_(input) {
  var name = String(input.name || '').replace(/\s+/g, ' ').trim();
  var slug = String(input.slug || '').trim();
  if (!name || name.length > 100) throw new Error('Enter a restaurant name of up to 100 characters.');
  if (slug.length > 80 || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) throw new Error('The menu address is not valid.');

  // One at a time, so two requests can never take the same address.
  var lock = LockService.getScriptLock();
  lock.waitLock(30000);
  var fileId = '';
  try {
    var master = getMasterSheet_();
    var rows = master.getDataRange().getValues().slice(1);
    var taken = rows.some(function (row) {
      return String(row[2]).trim().toLowerCase() === slug;
    });
    if (taken) return { ok: false, code: 'TAKEN', message: 'The address "' + slug + '" is already used.' };
    var id = rows.reduce(function (max, row) {
      return Math.max(max, Number(row[0]) || 0);
    }, 0) + 1;

    var book = SpreadsheetApp.create(name + ' - Digital Menu');
    fileId = book.getId();
    var menu = buildMenuSheet_(book);
    var settings = buildSettingsSheet_(book, name);
    SpreadsheetApp.flush();
    shareForReading_(fileId);

    var menuUrl = csvUrl_(fileId, menu);
    var settingsUrl = csvUrl_(fileId, settings);
    var rowNumber = master.getLastRow() + 1;
    master.getRange(rowNumber, 2, 1, 2).setNumberFormat('@');
    master.getRange(rowNumber, 1, 1, 6).setValues([[id, plainText_(name), slug, menuUrl, settingsUrl, true]]);
    SpreadsheetApp.flush();
    return {
      ok: true,
      name: name,
      slug: slug,
      sheetUrl: book.getUrl(),
      masterUrl: csvUrl_(master.getParent().getId(), master),
    };
  } catch (error) {
    // Leave no half-finished sheet behind.
    if (fileId) DriveApp.getFileById(fileId).setTrashed(true);
    throw error;
  } finally {
    lock.releaseLock();
  }
}

function buildMenuSheet_(book) {
  var sheet = book.getSheets()[0].setName('Menu');
  var names = MENU_COLUMNS.map(function (column) { return column[0]; });
  var notes = MENU_COLUMNS.map(function (column) { return column[1]; });
  styleHeader_(sheet.getRange(1, 1, 1, names.length).setValues([names]).setNotes([notes]));
  sheet.setFrozenRows(1);
  [50, 130, 190, 300, 80, 110, 260, 100, 90, 120, 110, 90].forEach(function (width, i) {
    sheet.setColumnWidth(i + 1, width);
  });
  var rows = sheet.getMaxRows() - 1;
  sheet.getRange(2, 8, rows, 1).setDataValidation(choices_(['VEG', 'NON_VEG', 'EGG']));
  sheet.getRange(2, 9, rows, 1).setDataValidation(choices_(['TRUE', 'FALSE']));
  sheet.getRange(2, 11, rows, 1).setDataValidation(choices_(['TRUE', 'FALSE']));
  return sheet;
}

function buildSettingsSheet_(book, name) {
  var sheet = book.insertSheet('Settings');
  var rows = SETTINGS_ROWS.map(function (row) {
    return [row[0], row[0] === 'restaurant_name' ? plainText_(name) : row[1], row[2]];
  });
  styleHeader_(sheet.getRange(1, 1, 1, 3).setValues([['key', 'value', 'how_to_fill']]));
  // Plain text keeps the + in phone numbers and leaves times as typed.
  sheet.getRange(2, 2, rows.length, 1).setNumberFormat('@').setBackground('#fff9db');
  sheet.getRange(2, 1, rows.length, 3).setValues(rows);
  sheet.getRange(16, 2, 3, 1).setDataValidation(choices_(['TRUE', 'FALSE']));
  sheet.setFrozenRows(1);
  [200, 320, 460].forEach(function (width, i) {
    sheet.setColumnWidth(i + 1, width);
  });
  return sheet;
}

function styleHeader_(range) {
  range.setFontWeight('bold').setFontColor('#ffffff').setBackground('#14342b');
}

function choices_(values) {
  return SpreadsheetApp.newDataValidation().requireValueInList(values, true).setAllowInvalid(false).build();
}

function getMasterSheet_() {
  var id = PropertiesService.getScriptProperties().getProperty('MASTER_ID');
  if (!id) throw new Error('Run the setup function in Apps Script first.');
  var book = SpreadsheetApp.openById(id);
  var sheet = book.getSheetByName('Restaurants') || book.getSheets()[0];
  var header = sheet.getRange(1, 1, 1, MASTER_COLUMNS.length);
  var current = header.getValues()[0].map(function (value) {
    return String(value).trim().toLowerCase();
  });
  if (current.join('') === '') {
    styleHeader_(header.setValues([MASTER_COLUMNS]));
    sheet.setFrozenRows(1);
  } else if (current.join() !== MASTER_COLUMNS.join()) {
    throw new Error('Row 1 of the master sheet must be: ' + MASTER_COLUMNS.join(', '));
  }
  return sheet;
}

/** Anyone with the link can view, which the menu needs. Only people you invite can edit. */
function shareForReading_(fileId) {
  try {
    DriveApp.getFileById(fileId).setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  } catch (error) {
    throw new Error(
      'Google did not allow "Anyone with the link" sharing. A company account may block it: ask your admin, or use a personal Gmail account.'
    );
  }
}

function csvUrl_(fileId, sheet) {
  return 'https://docs.google.com/spreadsheets/d/' + fileId + '/export?format=csv&gid=' + sheet.getSheetId();
}

/** Stops Google Sheets from treating a name such as "=Cafe" as a formula. */
function plainText_(text) {
  return /^[=+\-@']/.test(text) ? "'" + text : text;
}

function fail_(code, message) {
  return reply_({ ok: false, code: code, message: message });
}

function reply_(data) {
  return ContentService.createTextOutput(JSON.stringify(data)).setMimeType(ContentService.MimeType.JSON);
}
