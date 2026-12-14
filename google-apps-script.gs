/**
 * Google Apps Script — Reshad & Tisha Wedding RSVP Receiver
 *
 * Setup:
 * 1. Open Google Sheets and create a new spreadsheet (e.g. "Reshad & Tisha RSVPs").
 * 2. Click Extensions -> Apps Script.
 * 3. Delete any code in Code.gs and paste this entire file. Save (Ctrl+S).
 * 4. Click Deploy -> New deployment -> Select type: Web app.
 * 5. Set "Execute as" = Me, and "Who has access" = Anyone.
 * 6. Click Deploy, authorize permissions, and copy the Web app URL.
 * 7. Paste that URL into `rsvpSheetUrl` inside `script.js`.
 */

const SHEET_HEADERS = ['Submitted At', 'Full Name', 'Phone Number', 'Attendance', 'Guest Count'];

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);

  try {
    const raw = (e && e.postData && e.postData.contents) ? e.postData.contents : '{}';
    const data = JSON.parse(raw);

    const sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();

    // Ensure header row exists on first run
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(SHEET_HEADERS);
      sheet.getRange(1, 1, 1, SHEET_HEADERS.length).setFontWeight('bold');
      sheet.setFrozenRows(1);
    }

    const submittedAt = data.submittedAt || new Date().toISOString();
    const name = String(data.name || '').trim();
    const phone = String(data.phone || data.email || '').trim();
    const attendanceLabel = data.attendance === 'decline' ? 'Regretfully Declines' : 'Joyfully Accepts';
    const guestCount = data.attendance === 'decline' ? 0 : Number(data.guestCount || 1);

    const rowValues = [submittedAt, name, phone, attendanceLabel, guestCount];

    // If the same phone number already exists, update that guest's row instead of duplicating
    const lastRow = sheet.getLastRow();
    let updated = false;
    const normalizedPhone = phone.replace(/\D/g, '');

    if (normalizedPhone && lastRow > 1) {
      const phoneColumn = sheet.getRange(2, 3, lastRow - 1, 1).getValues();

      for (let i = 0; i < phoneColumn.length; i++) {
        const existingDigits = String(phoneColumn[i][0] || '').replace(/\D/g, '');
        if (existingDigits && existingDigits === normalizedPhone) {
          sheet.getRange(i + 2, 1, 1, rowValues.length).setValues([rowValues]);
          updated = true;
          break;
        }
      }
    }

    if (!updated) {
      sheet.appendRow(rowValues);
    }

    return ContentService
      .createTextOutput(JSON.stringify({ status: 'ok', action: updated ? 'updated' : 'inserted' }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ status: 'error', message: String(err) }))
      .setMimeType(ContentService.MimeType.JSON);
  } finally {
    lock.releaseLock();
  }
}
