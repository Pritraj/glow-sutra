# Connect GlowSutra to your Excel records (one time, about 15 minutes)

1. Create a blank Google Sheet with your clinic's Google account. Open Extensions > Apps Script.
2. Delete what is there, paste the code below, and change PASSWORD.
3. Deploy > New deployment > Web app. Execute as: **Me**. Who has access: **Anyone**. Approve the permissions.
4. Copy the web app URL into `const SHEET_URL=''` in glowsutra.html.
5. Put the page (renamed index.html) and your `images` folder on your web host.

Daily use:
- **Excel:** footer > Admin > password > Download Excel.
- **Photos:** same Admin box. Upload only with the patient's written consent.
- **Comments:** in the Reviews tab, type `yes` under Approved to show one.
- **Cancelled booking:** type `cancelled` under Status to free the slot.

```javascript
const PASSWORD = 'change-this-to-a-long-password';
const HEADS = {
  Bookings: ['Time received','date','time','service','name','phone','Status'],
  Orders: ['Time received','id','items','name','phone','email','address','landmark','city','state','pincode','payment','notes','Status'],
  Reviews: ['Time received','name','city','comment','Approved'],
  Photos: ['Time received','fileId','caption']
};
function tab(n) {
  const ss = SpreadsheetApp.getActive();
  let s = ss.getSheetByName(n);
  if (!s) { s = ss.insertSheet(n); s.appendRow(HEADS[n]); }
  return s;
}
function rows(n) { return tab(n).getDataRange().getDisplayValues(); }
function clean(v) {
  v = String(v || '').slice(0, 1000);
  return "'" + v;   // store as text, so no formulas can run
}
function add(n, d) {
  tab(n).appendRow(HEADS[n].map((h, i) => i === 0 ? new Date() : clean(d[h])));
}
function out(o) {
  return ContentService.createTextOutput(JSON.stringify(o))
    .setMimeType(ContentService.MimeType.JSON);
}
function doGet() {
  return out({
    taken: rows('Bookings').slice(1).filter(r => r[6].toLowerCase() !== 'cancelled').map(r => r[1] + '|' + r[2]),
    reviews: rows('Reviews').slice(1).filter(r => r[4].toLowerCase() === 'yes').map(r => [r[1], r[2], r[3]]),
    photos: rows('Photos').slice(1).map(r => [r[1], r[2]])
  });
}
function doPost(e) {
  const d = JSON.parse(e.postData.contents);
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const kind = {booking: 'Bookings', order: 'Orders', review: 'Reviews'}[d.type];
    if (kind) { delete d.Status; delete d.Approved; add(kind, d); return out({ok: true}); }
    if (d.password !== PASSWORD) return out({ok: false, error: 'Wrong password'});
    if (d.type === 'export') {
      const sheets = {};
      Object.keys(HEADS).forEach(n => sheets[n] = rows(n));
      return out({ok: true, sheets: sheets});
    }
    if (d.type === 'photo') {
      const blob = Utilities.newBlob(Utilities.base64Decode(d.data), 'image/jpeg', 'testimonial.jpg');
      const file = DriveApp.createFile(blob);
      file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
      add('Photos', {fileId: file.getId(), caption: d.caption});
      return out({ok: true});
    }
    return out({ok: false, error: 'Unknown request'});
  } finally { lock.releaseLock(); }
}
```
