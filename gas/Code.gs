const SHEET_NAME = "quotes";
const SPREADSHEET_ID = "1933IS3DIQPjmEwFd-hDy6rsImfqi8pKmiVV6ckv0j30";

function doGet(event) {
  const payload = {
    updatedAt: new Date().toISOString(),
    quotes: getQuotes_(),
  };
  const json = JSON.stringify(payload);
  const callback = event && event.parameter && event.parameter.callback;

  if (callback) {
    return ContentService
      .createTextOutput(`${callback}(${json});`)
      .setMimeType(ContentService.MimeType.JAVASCRIPT);
  }

  return ContentService
    .createTextOutput(json)
    .setMimeType(ContentService.MimeType.JSON);
}

function getQuotes_() {
  const sheet = getSheet_();
  const values = sheet.getDataRange().getValues();
  const headers = values.shift().map((header) => String(header).trim());

  return values
    .filter((row) => row.some((cell) => cell !== ""))
    .map((row, rowIndex) => {
      const quote = {};
      headers.forEach((header, index) => {
        quote[header] = normalizeCell_(row[index]);
      });
      if (!quote.id) quote.id = String(rowIndex + 1);
      return quote;
    });
}

function getSheet_() {
  const spreadsheet = SpreadsheetApp.openById(SPREADSHEET_ID);
  const sheet = spreadsheet.getSheetByName(SHEET_NAME);

  if (!sheet) {
    throw new Error(`Sheet "${SHEET_NAME}" was not found.`);
  }

  return sheet;
}

function normalizeCell_(value) {
  if (value instanceof Date) {
    return value.toISOString();
  }
  return String(value || "").trim();
}
