// Mã chuyển khoản VietQR và tệp Excel (.xlsx), làm ngay trong máy, không gửi đi đâu.
const NGAN_HANG = [['970436','Vietcombank'],['970415','VietinBank'],['970418','BIDV'],['970405','Agribank'],['970422','MB Bank'],['970407','Techcombank'],['970416','ACB'],['970432','VPBank'],['970423','TPBank'],['970403','Sacombank'],['970437','HDBank'],['970441','VIB'],['970443','SHB'],['970426','MSB'],['970448','OCB'],['970440','SeABank'],['970431','Eximbank'],['970449','LPBank']];
const khongDau = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D');
function maVietQR(bin, stk, tien, nd) {
  const o = (i, v) => i + String(v.length).padStart(2, '0') + v;
  const s = o('00', '01') + o('01', '12') + o('38', o('00', 'A000000727') + o('01', o('00', bin) + o('01', stk)) + o('02', 'QRIBFTTA'))
    + o('53', '704') + o('54', String(Math.round(tien))) + o('58', 'VN') + o('62', o('08', khongDau(nd).replace(/[^A-Za-z0-9 ]/g, ' ').slice(0, 25))) + '6304';
  let c = 0xFFFF;
  for (const ch of s) { c ^= ch.charCodeAt(0) << 8; for (let i = 0; i < 8; i++) c = c & 0x8000 ? (c << 1 ^ 0x1021) & 0xFFFF : c << 1 & 0xFFFF; }
  return s + c.toString(16).toUpperCase().padStart(4, '0');
}
function hinhQR(chu) { const q = qrcode(0, 'M'); q.addData(chu); q.make(); return q.createSvgTag({ cellSize: 4, margin: 8, scalable: true }); }

function tepExcel(bang) {   // bang: [{ten, cot:[rộng…], hang:[[ô…]…]}], hàng đầu là tiêu đề
  const x = s => String(s).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').replace(/[<>&"]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' })[c]);
  const cot = i => i > 25 ? String.fromCharCode(64 + Math.floor(i / 26)) + String.fromCharCode(65 + i % 26) : String.fromCharCode(65 + i);
  const D = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>', NS = 'http://schemas.openxmlformats.org/', M = NS + 'spreadsheetml/2006/main', RL = NS + 'officeDocument/2006/relationships';
  const tep = {
    '[Content_Types].xml': `${D}<Types xmlns="${NS}package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>${bang.map((_, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('')}</Types>`,
    '_rels/.rels': `${D}<Relationships xmlns="${NS}package/2006/relationships"><Relationship Id="rId1" Type="${RL}/officeDocument" Target="xl/workbook.xml"/></Relationships>`,
    'xl/workbook.xml': `${D}<workbook xmlns="${M}" xmlns:r="${RL}"><sheets>${bang.map((b, i) => `<sheet name="${x(b.ten)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join('')}</sheets></workbook>`,
    'xl/_rels/workbook.xml.rels': `${D}<Relationships xmlns="${NS}package/2006/relationships">${bang.map((_, i) => `<Relationship Id="rId${i + 1}" Type="${RL}/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join('')}<Relationship Id="rId99" Type="${RL}/styles" Target="styles.xml"/></Relationships>`,
    'xl/styles.xml': `${D}<styleSheet xmlns="${M}"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF0F2B25"/></patternFill></fill></fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf/></cellStyleXfs><cellXfs count="3"><xf xfId="0"/><xf xfId="0" fontId="1" fillId="2" applyFont="1" applyFill="1"/><xf xfId="0" numFmtId="3" applyNumberFormat="1"/></cellXfs></styleSheet>`
  };
  bang.forEach((b, i) => {
    tep[`xl/worksheets/sheet${i + 1}.xml`] = `${D}<worksheet xmlns="${M}"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols>${b.cot.map((w, k) => `<col min="${k + 1}" max="${k + 1}" width="${w}" customWidth="1"/>`).join('')}</cols><sheetData>${b.hang.map((h, r) => `<row r="${r + 1}">${h.map((v, k) => {
      const o = cot(k) + (r + 1);
      if (v === '' || v == null) return '';
      if (v.ct) return `<c r="${o}" s="2"><f>${x(v.ct)}</f><v>${v.so}</v></c>`;
      return typeof v === 'number' ? `<c r="${o}" s="${Number.isInteger(v) ? 2 : 0}"><v>${v}</v></c>` : `<c r="${o}" t="inlineStr"${r ? '' : ' s="1"'}><is><t xml:space="preserve">${x(v)}</t></is></c>`;
    }).join('')}</row>`).join('')}</sheetData></worksheet>`;
  });
  const bg = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xEDB88320 ^ n >>> 1 : n >>> 1; return n >>> 0; });
  const crc = u => { let c = ~0; for (const b of u) c = bg[(c ^ b) & 255] ^ c >>> 8; return ~c >>> 0; };
  const L = (n, b) => Array.from({ length: b }, (_, i) => n / 2 ** (8 * i) & 255), enc = new TextEncoder(), ra = [], muc = [];
  let vt = 0;
  for (const [ten, nd] of Object.entries(tep)) {
    const n = enc.encode(ten), u = enc.encode(nd), chung = [...L(20, 2), ...L(0x800, 2), ...L(0, 2), ...L(0, 2), ...L(0x5C21, 2), ...L(crc(u), 4), ...L(u.length, 4), ...L(u.length, 4), ...L(n.length, 2), ...L(0, 2)];
    muc.push(new Uint8Array([0x50, 0x4B, 1, 2, ...L(20, 2), ...chung, ...L(0, 2), ...L(0, 2), ...L(0, 2), ...L(0, 4), ...L(vt, 4), ...n]));
    const dau = new Uint8Array([0x50, 0x4B, 3, 4, ...chung, ...n]);
    ra.push(dau, u); vt += dau.length + u.length;
  }
  const dai = muc.reduce((t, m) => t + m.length, 0);
  return new Blob([...ra, ...muc, new Uint8Array([0x50, 0x4B, 5, 6, 0, 0, 0, 0, ...L(muc.length, 2), ...L(muc.length, 2), ...L(dai, 4), ...L(vt, 4), 0, 0])], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
}
