// ===== Tiện ích =====
const $ = (s, g = document) => g.querySelector(s), $$ = (s, g = document) => [...g.querySelectorAll(s)];
const e = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const n = v => (+v || 0).toLocaleString('vi-VN', { maximumFractionDigits: 3 }), d = v => n(Math.round(v)) + 'đ';
const gon = v => v >= 1e9 ? n(+(v / 1e9).toFixed(2)) + ' tỷ' : v >= 1e6 ? n(+(v / 1e6).toFixed(1)) + ' tr' : v >= 1e3 ? n(Math.round(v / 1e3)) + 'k' : n(v);
const tien = s => { s = String(s ?? '').trim().toLowerCase(); const x = +(s.replace(/\D/g, '') || 0); return /k$/.test(s) ? x * 1000 : x; };
const tienAm = s => /^\s*[-−]/.test(String(s ?? '')) ? -tien(s) : tien(s);
const luong = s => { const x = parseFloat(String(s ?? '').trim().replace(',', '.')); return Number.isFinite(x) && x > 0 ? +x.toFixed(3) : 0; };
const hai = x => String(x).padStart(2, '0');
const gio = t => { t = new Date(t); return hai(t.getHours()) + ':' + hai(t.getMinutes()); };
const ngay = t => { t = new Date(t); return hai(t.getDate()) + '/' + hai(t.getMonth() + 1) + (t.getFullYear() === new Date().getFullYear() ? '' : '/' + String(t.getFullYear()).slice(2)); };
const ngayISO = t => { t = new Date(t); return t.getFullYear() + '-' + hai(t.getMonth() + 1) + '-' + hai(t.getDate()); };
const ngayVN = s => s ? s.split('-').reverse().join('/') : '';
const lucNgay = s => !s || s === ngayISO(Date.now()) ? Date.now() : new Date(s + 'T12:00').getTime();
const lau = t => { const p = Math.max(0, Math.round((Date.now() - t) / 6e4)); return p < 60 ? p + ' phút' : p < 1440 ? Math.floor(p / 60) + 'g' + hai(p % 60) : Math.floor(p / 1440) + ' ngày'; };
const maMoi = p => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const soPhieu = p => { const t = new Date(); return p + String(t.getFullYear()).slice(2) + hai(t.getMonth() + 1) + hai(t.getDate()) + '-' + hai(t.getHours()) + hai(t.getMinutes()) + hai(t.getSeconds()); };
const tim = s => khongDau(s).toLowerCase();
const cong = (a, f) => a.reduce((t, x) => t + (f(x) || 0), 0);
const HINH = {
  ban: '<path d="M4 9h16M6 9v10M18 9v10M3 6h18v3H3z"/>', bep: '<path d="M4 11h16v5a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4zM2 11h20M9 3v4M15 3v4"/>',
  kho: '<path d="M3 8l9-5 9 5v11H3zM8 19v-7h8v7"/>', no: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-4 3-6 6.500-6s6.500 2 6.500 6M17 8h5M19.500 5.500v5"/>',
  hd: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6"/>', tc: '<path d="M3 6h18v12H3zM3 10h18M7 15h3"/>', bc: '<path d="M4 20V11M10 20V4M16 20v-7M21 20H2"/>',
  tl: '<circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.600 5.600l2.100 2.100M16.300 16.300l2.100 2.100M18.400 5.600l-2.100 2.100M7.700 16.300l-2.100 2.100"/>',
  them: '<path d="M4 7h16M4 12h16M4 17h16"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>'
};
const hinh = k => `<svg viewBox="0 0 24 24" aria-hidden="true">${HINH[k]}</svg>`;

const RIENG = cheDo === 'rieng', laChu = () => !RIENG || TOI?.vai === 'chu';   // trang chính thức có đăng nhập, phục vụ không thấy tiền nong

// ===== Dữ liệu =====
const GOC = new Map(THUC_DON.map(([nhom, sub, ten, gia, ggc], i) => ['m' + (i + 1), { ten, nhom, sub, gia, ggc }]));
const CFG0 = { ten: 'Nhà hàng Phú Cường', phu: 'Ẩm thực đồng quê', dc: 'Đường 68 Ái Sơn, Hạc Thành, cầu Nguyệt Viên, Thanh Hóa', sdt: '096.103.5678 · 0947.204.542', loi: 'Cảm ơn anh chị, hẹn gặp lại!', nh: '', stk: '', chu: '', quyDau: 0, mau: 0, khu: [{ id: 'a', ten: 'Khu A', ky: 'A', so: 6 }, { id: 'b', ten: 'Khu B', ky: 'B', so: 6 }] };
let GOI = null, gocMau = 0, nho = {}, tinhNho = null;
const cfg = () => ({ ...CFG0, ...(KHO.cfg.get('quan') || {}) });
function bang(c) {
  if (nho[c]) return nho[c];
  const r = new Map(), nen = !cfg().mau && c !== 'cfg' && c !== 'goc' ? Object.entries(KHO.goc.get(c)?.ds || {}) : [];
  if (c === 'mon') {
    for (const [i, m] of GOC) r.set(i, { ...m });
    for (const g of [nen, GOI?.mon, KHO.mon]) if (g) for (const [i, m] of g) r.set(i, { ...(r.get(i) || {}), ...m });
  } else {
    for (const [i, o] of nen) r.set(i, o);
    if (GOI) for (const [i, o] of GOI[c]) r.set(i, o);
    for (const [i, o] of KHO[c]) if (o.xoa) r.delete(i); else r.set(i, o);
  }
  return nho[c] = r;
}
const lay = (c, id) => bang(c).get(id), ds = c => [...bang(c)].map(([id, o]) => ({ ...o, id }));
async function thu(p) { try { await p; return true; } catch (x) { baoTin(x?.code === 'quota_exceeded' ? 'Chỗ lưu đã đầy, chưa ghi được' : 'Chưa lưu được, kiểm tra mạng rồi bấm lại', 1); return false; } }
const luu = (c, id, o) => { o = { ...o }; delete o.id; if (cfg().mau && c !== 'cfg' && c !== 'mon') o.mau = true; if (RIENG && TOI && c !== 'cfg' && c !== 'mon') o.ai = TOI.ten; return thu(ghiTho(c, id, o)); };
const va = (c, id, p) => KHO[c].has(id) && !KHO[c].get(id).xoa ? thu(suaTho(c, id, p)) : c === 'mon' || c === 'cfg' ? luu(c, id, p) : luu(c, id, tron(lay(c, id) || {}, p));
const bo = (c, id) => GOI?.[c].has(id) || KHO.goc.get(c)?.ds?.[id] ? luu(c, id, { xoa: true }) : thu(xoaTho(c, id));

// Công nợ, tồn kho luôn cộng lại từ các phiếu, không sửa tay con số cuối.
function tinh() {
  if (tinhNho) return tinhNho;
  const kh = new Map(), ncc = new Map(), ton = new Map(), mua = new Map(), con = (m, k, v) => m.set(k, (m.get(k) || 0) + v);
  ds('kh').forEach(k => con(kh, k.id, k.noDau || 0)); ds('ncc').forEach(k => con(ncc, k.id, k.noDau || 0)); ds('hh').forEach(h => { con(ton, h.id, h.tonDau || 0); if (h.gv && h.tonDau > 0) mua.set(h.id, [h.tonDau, h.tonDau * h.gv]); });
  ds('hd').forEach(h => { if (h.huy) return; if (h.kh) con(kh, h.kh, h.no || 0); (h.tru || []).forEach(t => con(ton, t.hh, -t.sl)); });
  ds('pn').forEach(p => { if (p.huy) return; if (p.ncc) con(ncc, p.ncc, p.no || 0); p.items.forEach(t => { con(ton, t.hh, t.sl); const m = mua.get(t.hh) || [0, 0]; mua.set(t.hh, [m[0] + t.sl, m[1] + ttDong(t)]); }); });
  ds('tc').forEach(t => { if (t.huy) return; const v = (t.loai === 'thu') === !!t.kh ? -t.tien : t.tien; if (t.kh) con(kh, t.kh, v); if (t.ncc) con(ncc, t.ncc, v); });
  ds('kk').forEach(k => con(ton, k.hh, k.lech));
  const von = new Map([...mua].map(([k, [s, t]]) => [k, s ? t / s : 0]));
  ds('hh').forEach(h => { if (!von.has(h.id) && h.gv) von.set(h.id, h.gv); });
  return tinhNho = { kh, ncc, ton, von };
}
function lanCuoi(c) {   // lần phát sinh gần nhất của từng khách, từng nhà cung cấp
  const G = new Map(), ghi = (k, t) => k && t && G.set(k, Math.max(G.get(k) || 0, t));
  ds(c).forEach(k => (k.cu || []).forEach(x => x.n && ghi(k.id, new Date(x.n + 'T12:00').getTime())));
  ds(c === 'kh' ? 'hd' : 'pn').forEach(h => h.huy || ghi(h[c], h.ts)); ds('tc').forEach(t => t.huy || ghi(t[c], t.ts)); return G;
}
// Tiền mặt phải có trong két: lần chốt gần nhất cộng thu, trừ chi từ lúc đó.
function quy() {
  const c = ds('cq').sort((a, b) => b.ts - a.ts)[0], tu = c ? c.ts : 0; let t = c ? c.dem : cfg().quyDau || 0, thu = 0, chi = 0;
  const sau = x => !x.huy && x.ts > tu;
  ds('hd').forEach(h => { if (sau(h)) thu += h.tm || 0; }); ds('pn').forEach(p => { if (sau(p) && p.cach === 'tm') chi += p.tra || 0; });
  ds('tc').forEach(x => { if (sau(x) && x.cach === 'tm') x.loai === 'thu' ? thu += x.tien : chi += x.tien; });
  return { chot: c, dau: t, thu, chi, so: t + thu - chi };
}
const dsBan = () => cfg().khu.flatMap(k => Array.from({ length: k.so }, (_, i) => ({ id: k.id + '-' + (i + 1), ten: 'Bàn ' + k.ky + (i + 1), khu: k.ten })));
const tenBan = id => lay('don', id)?.tenLe || dsBan().find(b => b.id === id)?.ten || (String(id).startsWith('le-') ? 'Đơn lẻ' : 'Bàn ' + String(id).replace('-', '').toUpperCase());
const doiDV = (h, t) => {   // 340 chai, két 24 -> "14 két 4 chai"
  t = +(t || 0).toFixed(3); const q = h?.qd || 0, a = Math.abs(t); if (!(q > 1) || a < q) return n(t) + ' ' + e(h?.dvt);
  const l = Math.floor(a / q), du = +(a - l * q).toFixed(3); return (t < 0 ? '−' : '') + n(l) + ' ' + e(h.lon) + (du ? ' ' + n(du) + ' ' + e(h.dvt) : '');
};
const ttDong = t => t.tt ?? Math.round(t.sl * t.gia);
const dem = h => !h.kd;   // có đếm tồn hay chỉ ghi giá nhập
const NHOM_QUAY = ['Đồ uống', 'Thuốc lá'], oQuay = x => NHOM_QUAY.includes(lay('mon', x.mon)?.nhom);
const TEN_CACH = { tm: 'Tiền mặt', ck: 'Chuyển khoản', chu: 'Chủ tự trả' };
const mon = o => Object.entries(o?.items || {}).filter(([, x]) => x.sl > 0).map(([k, x]) => ({ ...x, k })).sort((a, b) => a.t - b.t);
const tong = o => cong(mon(o), x => Math.round(x.gia * x.sl));
const dvt = m => (m?.tp || []).filter(t => lay('hh', t.hh));

// ===== Giao diện chung =====
const UI = { man: 'ban', khung: 'ban', ban: '', khu: '', nhom: '', tab: { bep: 'tat', kho: 'ton', no: 'kh', tl: 'quan' }, demKho: 'co', ky: '7', tu: '', den: '', tim: {} };
const MUC = [['ban', 'Bán hàng'], ['bep', 'Bếp'], ['kho', 'Kho'], ['no', 'Công nợ'], ['hd', 'Hóa đơn'], ['tc', 'Thu chi'], ['bc', 'Báo cáo'], ['tl', 'Thiết lập']];
let tinHen;
function baoTin(t, loi) { const o = $('#tin'); o.textContent = t; o.className = 'hien' + (loi ? ' loi' : ''); clearTimeout(tinHen); tinHen = setTimeout(() => o.className = '', loi ? 5000 : 2200); }
const nut = (a, chu, x = '', lop = '', them = '') => `<button type="button" class="${lop}" data-a="${a}" data-x="${e(x)}" ${them}>${chu}</button>`;
const trong = (t, p = '') => `<div class="trong"><b>${t}</b>${p ? `<p>${p}</p>` : ''}</div>`;
const dong = (a, x, t, p, so, sp = '', lop = '') => `<button type="button" class="dong ${lop}" data-a="${a}" data-x="${e(x)}"><span><b>${t}</b><small>${p}</small></span><span class="so"><b>${so}</b><small>${sp}</small></span></button>`;
const the = (nhan, so, phu = '', lop = '') => `<div class="the ${lop}"><span>${nhan}</span><b>${so}</b><small>${phu}</small></div>`;
const tabs = (nhom, dsTab) => `<div class="tabs" role="tablist">${dsTab.map(([k, t]) => nut('tab', t, nhom + '|' + k, UI.tab[nhom] === k ? 'chon' : '', `role="tab" aria-selected="${UI.tab[nhom] === k}"`)).join('')}</div>`;
const oTim = (k, goi, ph) => `<input class="tim" type="search" id="tim-${k}" data-tim="${goi}" data-k="${k}" placeholder="${ph}" aria-label="${ph}" value="${e(UI.tim[k] || '')}" autocomplete="off">`;
const vung = (k, lop = '') => `<div data-ds="${k}" class="${lop}">${DS[k]()}</div>`;

function maKiem(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return (h >>> 0).toString(16).padStart(8, '0'); }
function napSaoLuu(chu) {
  let o; try { o = JSON.parse(chu); if (!o || !COT.some(c => o[c])) throw 0; } catch { baoTin('Đây không phải bản sao lưu', 1); return false; }
  xacNhan('Khôi phục dữ liệu?', `Tệp có ${Object.keys(o.hd || {}).length} hóa đơn. Dữ liệu cùng mã đang có sẽ bị ghi đè.`, 'Khôi phục', async () => { for (const c of COT) for (const [k, v] of Object.entries(o[c] || {})) if (!await thu(ghiTho(c, k, v))) return false; baoTin('Đã khôi phục'); }); return true;
}
function hop(ten, than, { nut: cacNut = '', gui, rong, dong: khiDong } = {}) {
  const h = document.createElement('dialog');
  h.className = rong ? 'rong' : '';
  h.innerHTML = `<form novalidate><header><h2>${ten}</h2><button type="button" class="bieu" data-dong aria-label="Đóng">${hinh('x')}</button></header><div class="than">${than}</div><p class="bao-loi" role="alert"></p>${cacNut ? `<footer>${cacNut}</footer>` : ''}</form>`;
  document.body.append(h);
  const f = $('form', h);
  h.addEventListener('close', () => { h.remove(); khiDong?.(); });
  h.addEventListener('click', x => { if (x.target === h || x.target.closest('[data-dong]')) h.close(); });
  for (const v of ['input', 'click']) h.addEventListener(v, x => { if (!x.target.closest('[type=submit]')) $('.bao-loi', h).textContent = ''; });
  let dangGui = false;
  f.addEventListener('submit', async x => {
    x.preventDefault(); if (dangGui || !gui) return; dangGui = true; $('.bao-loi', h).textContent = '';
    try { const r = await gui(Object.fromEntries(new FormData(f)), h, x.submitter?.value); if (typeof r === 'string') $('.bao-loi', h).textContent = r; else if (r !== false) h.close(); }
    finally { dangGui = false; }
  });
  h.showModal(); return h;
}
const chinh = (chu, v = '', lop = 'chinh') => `<button type="submit" class="${lop}" value="${v}">${chu}</button>`;
const o = (nhan, ten, gt = '', them = '') => `<label>${nhan}<input name="${ten}" value="${e(gt)}" autocomplete="off" ${them}></label>`;
const oTien = (nhan, ten, gt, them = '') => o(nhan, ten, gt ? n(gt) : '', `class="tien${ten === 'noDau' ? ' am' : ''}" inputmode="numeric" placeholder="0" ${them}`);
const chon = (nhan, ten, dsO, gt = '') => `<label>${nhan}<select name="${ten}">${dsO.map(([v, t]) => `<option value="${e(v)}" ${v === gt ? 'selected' : ''}>${e(t)}</option>`).join('')}</select></label>`;
const oCach = chi => chon('Hình thức', 'cach', [['tm', 'Tiền mặt'], ['ck', 'Chuyển khoản'], ...(chi ? [['chu', 'Chủ tự trả, không lấy két']] : [])], 'tm');
const oNgay = () => `<label>Ngày<input type="date" name="ngay" value="${ngayISO(Date.now())}" max="${ngayISO(Date.now())}"></label>`;
const xacNhan = (t, p, chu, lam) => hop(t, `<p>${p}</p>`, { nut: `<button type="button" data-dong>Thôi</button>${chinh(chu, '', 'do')}`, gui: lam });

// ===== Bán hàng =====
let NV = null;
const DS = {
  ban() {
    const dons = bang('don'), k = cfg().khu, banDs = dsBan(), co = new Set(banDs.map(b => b.id));
    const oBan = (id, ten) => { const x = dons.get(id), m = mon(x), chua = m.some(y => y.sl > (y.bep || 0)); return `<button type="button" class="o-ban ${m.length ? 'co' : ''} ${UI.ban === id ? 'chon' : ''}" data-a="moBan" data-x="${id}"><small>${m.length ? lau(x.mo) : 'Trống'}</small><b>${e(ten)}</b><span>${m.length ? n(tong(x)) : ''}</span>${chua ? '<i>chưa báo bếp</i>' : ''}</button>`; };
    const le = ds('don').filter(x => !co.has(x.id) && mon(x).length);
    return k.map(g => `<h3>${e(g.ten)}</h3><div class="luoi-ban">${banDs.filter(b => b.khu === g.ten && b.id.startsWith(g.id + '-')).map(b => oBan(b.id, b.ten.replace('Bàn ', ''))).join('')}</div>`).join('')
      + `<h3>Mang về, đơn lẻ</h3><div class="luoi-ban">${le.map(x => oBan(x.id, tenBan(x.id))).join('')}<button type="button" class="o-ban moi" data-a="donLe"><b>+ Đơn mới</b></button></div>`;
  },
  mon() {
    const q = tim(UI.tim.mon || ''), tat = ds('mon').filter(m => !m.an && m.ten), sl = {};
    mon(lay('don', UI.ban)).forEach(x => sl[x.mon] = (sl[x.mon] || 0) + x.sl);
    const nhoms = [...new Set(tat.map(m => m.nhom))]; if (!nhoms.includes(UI.nhom)) UI.nhom = nhoms.includes('Đồ uống') ? 'Đồ uống' : nhoms[0];
    const loc = tat.filter(m => q ? tim(m.ten).includes(q) : m.nhom === UI.nhom);
    return (q ? '' : `<div class="nhom-mon">${['Đồ uống', ...['Thuốc lá'].filter(x => nhoms.includes(x)), ...nhoms.filter(x => !NHOM_QUAY.includes(x))].map(g => nut('nhom', e(g), g, g === UI.nhom ? 'chon' : '')).join('')}</div>`)
      + (loc.length ? `<div class="luoi-mon">${loc.map(m => `<button type="button" class="o-mon" data-a="themMon" data-x="${m.id}"><b>${e(m.ten)}</b><span class="${m.gia ? '' : 'hoi'}">${m.gia ? n(m.gia) : e(m.ggc || 'Nhập giá')}</span>${sl[m.id] ? `<i>${n(sl[m.id])}</i>` : ''}</button>`).join('')}</div>`
        : UI.nhom === 'Đồ uống' && !q ? trong('Chưa có đồ uống', 'Thêm bia, nước ngọt kèm giá bán để gọi món.') + nut('suaMon', '+ Thêm đồ uống', '', 'chinh') : trong('Không thấy món này', 'Thử gõ ngắn hơn, không cần dấu.'));
  },
  gio() {
    if (!UI.ban) return `<div class="gio-trong">${trong('Chưa chọn bàn', 'Bấm một bàn để gọi món hoặc xem đơn.')}</div>`;
    const x = lay('don', UI.ban), m = mon(x), k = x?.kh && lay('kh', x.kh), chua = cong(m, y => Math.max(0, y.sl - (y.bep || 0)));
    return `<div class="gio-dau"><button type="button" class="quay" data-a="khung" data-x="mon">‹ Gọi thêm</button><h2>${e(tenBan(UI.ban))}</h2>${m.length ? `<small>${lau(x.mo)}</small>` : ''}</div>
    <div class="gio-ds">${m.length ? m.map(y => `<div class="mon-dong"><button type="button" class="mon-ten" data-a="suaDong" data-x="${e(y.k)}"><b>${e(y.ten)}</b><small>${y.gia ? n(y.gia) : 'Tặng'}${y.gc ? ' · ' + e(y.gc) : ''}${y.sl > (y.bep || 0) ? ' · <em>chưa báo bếp</em>' : ''}</small></button><div class="tang">${nut('bot', '−', y.k, '', `aria-label="Bớt ${e(y.ten)}"`)}<span>${n(y.sl)}</span>${nut('tang', '+', y.k, '', `aria-label="Thêm ${e(y.ten)}"`)}</div><b class="tt">${n(y.gia * y.sl)}</b></div>`).join('') : trong('Chưa có món', 'Chọn món ở thực đơn để thêm vào bàn này.')}</div>
    <div class="gio-chan"><div class="phu">${!laChu() ? '' : nut('khachDon', k ? 'Khách: ' + e(k.ten) : '+ Khách hàng')}${nut('ghiChu', x?.gc ? e(x.gc) : '+ Ghi chú')}</div>
    <div class="tong"><span>Tổng cộng · ${n(cong(m, y => y.sl))} phần</span><b>${d(tong(x))}</b></div>
    <div class="nut4">${nut('chuyen', 'Chuyển, gộp', '', '', m.length ? '' : 'disabled')}${nut('tach', 'Tách món', '', '', m.length ? '' : 'disabled')}${nut('baoBep', 'Báo bếp' + (chua ? ' (' + n(chua) + ')' : ''), '', 'xanh', chua ? '' : 'disabled')}${nut('tamTinh', 'Tạm tính', '', '', m.length ? '' : 'disabled')}</div>
    <div class="nut2" ${laChu() ? '' : 'hidden'}>${nut('huyDon', 'Hủy đơn', '', 'mo', m.length ? '' : 'disabled')}${nut('thanhToan', 'Thanh toán', '', 'do', m.length ? '' : 'disabled')}</div></div>`;
  },
  thanh() { const x = lay('don', UI.ban), m = mon(x); return UI.ban ? `<button type="button" class="thanh" data-a="khung" data-x="don"><span><b>${e(tenBan(UI.ban))}</b> · ${n(cong(m, y => y.sl))} phần</span><b>${d(tong(x))} ›</b></button>` : ''; },
  tonKho() {
    const q = tim(UI.tim.kho || ''), T = tinh(), l = ds('hh').filter(h => q ? tim(h.ten + ' ' + (h.nhom || '')).includes(q) : dem(h) === (UI.demKho === 'co')).sort((a, b) => (a.nhom || '').localeCompare(b.nhom || '', 'vi') || a.ten.localeCompare(b.ten, 'vi'));
    let nh = null; const dau2 = h => (h.nhom || '') === nh ? '' : (nh = h.nhom || '', nh ? `<h3>${e(nh)}</h3>` : '');
    return l.length ? l.map(h => {
      const t = +(T.ton.get(h.id) || 0).toFixed(3), v = T.von.get(h.id) || 0, it = dem(h) && t <= (h.min || 0), gia = v ? `Giá nhập ${d(v)}/${e(h.dvt)}` : 'Chưa có giá nhập';
      return dau2(h) + (dem(h) ? dong('theKho', h.id, e(h.ten), gia, doiDV(h, t), t < 0 ? 'Âm kho, cần đếm lại' : !t ? 'Hết hàng' : it ? 'Sắp hết' : v ? 'Trị giá ' + gon(t * v) : 'Chưa tính được trị giá', it ? 'canh' : '') : dong('theKho', h.id, e(h.ten), 'Không đếm tồn', v ? d(v) : 'Chưa có giá', v ? 'một ' + e(h.dvt) : ''));
    }).join('') : trong('Chưa có hàng nào', 'Thêm mặt hàng (bia, gà, cá…) rồi lập phiếu nhập.');
  },
  doiTac() {
    const c = UI.tab.no, q = tim(UI.tim.no || ''), T = tinh()[c], l = ds(c).filter(k => tim([k.ten, k.sdt, k.hang].join(' ')).includes(q)).sort((a, b) => T.get(b.id) - T.get(a.id) || a.ten.localeCompare(b.ten, 'vi')), G = lanCuoi(c);
    return l.length ? l.map(k => { const v = T.get(k.id) || 0; return dong('doiTac', c + '|' + k.id, e(k.ten), e([k.hang, k.sdt || 'chưa có số điện thoại', v > 0 && G.get(k.id) ? 'lần cuối ' + ngay(G.get(k.id)) : ''].filter(Boolean).join(' · ')), d(Math.abs(v)), v > 0 ? (c === 'kh' ? 'khách còn nợ' : 'quán còn nợ') : v < 0 ? (c === 'kh' ? 'khách đưa dư' : 'quán trả dư') : 'hết nợ', v > 0 ? 'canh' : ''); }).join('') : trong(c === 'kh' ? 'Chưa có khách hàng' : 'Chưa có nhà cung cấp');
  },
  hoaDon() {
    const [a, b] = ky(), q = tim(UI.tim.hd || ''), l = ds('hd').filter(h => h.ts >= a && h.ts < b && tim(h.so + ' ' + h.ban + ' ' + (lay('kh', h.kh)?.ten || '')).includes(q)).sort((x, y) => y.ts - x.ts);
    return l.length ? l.slice(0, 200).map(h => dong('xemHD', h.id, `${e(h.ban)} · ${e(h.so)}`, `${ngay(h.ts)} ${gio(h.ts)}${h.kh ? ' · ' + e(lay('kh', h.kh)?.ten) : ''}`, d(h.phaiTra), h.huy ? 'Đã hủy' : h.no ? 'Nợ ' + d(h.no) : h.ck && h.tm ? 'Tiền mặt + CK' : h.ck ? 'Chuyển khoản' : 'Tiền mặt', h.huy ? 'huy' : '')).join('') + (l.length > 200 ? `<p class="nho">Đang hiện 200 hóa đơn mới nhất trong ${l.length}. Chọn khoảng ngày ngắn hơn để xem hết.</p>` : '') : trong('Không có hóa đơn trong khoảng này');
  },
  nv() {
    if (!NV) { dsNhanVien().then(l => { NV = l; lamMoi(); }, () => { NV = []; NV.loi = 1; lamMoi(); }); return trong('Đang mở danh sách…'); }
    return NV.loi ? trong('Chỉ chủ quán quản lý được nhân viên') : NV.map(x => dong('khoaNV', x.id, e(x.ten), 'Đăng nhập: ' + e(x.dn), x.vai === 'chu' ? 'Quản lý' : 'Phục vụ', x.khoa ? 'Đã khóa' : 'Đang mở', x.khoa ? 'huy' : '')).join('') || trong('Chưa có nhân viên nào');
  },
  thucDon() {
    const q = tim(UI.tim.td || ''), l = ds('mon').filter(m => m.ten && tim(m.ten + ' ' + m.nhom).includes(q));
    return l.map(m => dong('suaMon', m.id, e(m.ten), e(m.nhom) + (dvt(m).length ? ' · trừ kho ' + dvt(m).map(t => `${n(t.sl)} ${e(lay('hh', t.hh).dvt)} ${e(lay('hh', t.hh).ten)}`).join(', ') : ''), m.gia ? d(m.gia) : e(m.ggc || 'Nhập khi bán'), m.an ? 'Đang ẩn' : '', m.an ? 'huy' : '')).join('') || trong('Không thấy món này');
  }
};
const MAN = {
  ban: () => `<div class="ban-hang" data-khung="${UI.khung}"><section class="gio">${vung('gio', 'gio-trongruot')}</section><section class="phai"><div class="tabs to">${nut('khung', `Phòng bàn (${dsBan().filter(b => mon(lay('don', b.id)).length).length}/${dsBan().length})`, 'ban', UI.khung === 'ban' ? 'chon' : '')}${nut('khung', 'Thực đơn', 'mon', UI.khung !== 'ban' ? 'chon' : '')}</div>${UI.khung === 'ban' ? vung('ban', 'cuon') : `${oTim('mon', 'mon', 'Tìm món, gõ không dấu cũng được')}${vung('mon', 'cuon')}`}</section>${UI.khung === 'mon' ? vung('thanh', 'thanh-duoi') : ''}</div>`,
  bep() {
    const t = UI.tab.bep, loc = y => t === 'tat' || oQuay(y) === (t === 'quay');
    const l = ds('don').map(x => ({ ...x, cho: mon(x).filter(y => (y.bep || 0) > (y.xong || 0) && loc(y)) })).filter(x => x.cho.length).sort((a, b) => Math.min(...a.cho.map(y => y.tb)) - Math.min(...b.cho.map(y => y.tb)));
    return dau('Bếp và quầy bia', 'Món nào báo trước nằm trước. Bấm vào món khi làm xong.') + tabs('bep', [['tat', 'Tất cả'], ['bep', 'Món ăn'], ['quay', 'Đồ uống, thuốc lá']]) + (l.length ? `<div class="luoi-bep">${l.map(x => `<article><header><b>${e(tenBan(x.id))}</b><span>${lau(Math.min(...x.cho.map(y => y.tb)))}</span></header>${x.cho.map(y => `<button type="button" data-a="xongMon" data-x="${e(x.id + '|' + y.k)}"><b>${n(y.bep - (y.xong || 0))}</b><span>${e(y.ten)}${y.gc ? `<small>${e(y.gc)}</small>` : ''}</span><i>Xong</i></button>`).join('')}${x.gc ? `<p>${e(x.gc)}</p>` : ''}${nut('xongBan', t === 'tat' ? 'Xong cả bàn' : 'Xong phần này', x.id, 'xanh')}</article>`).join('')}</div>` : trong('Bếp đang rảnh', 'Món được báo bếp từ màn Bán hàng sẽ hiện ở đây.'));
  },
  kho() {
    const T = tinh(), tatHH = ds('hh'), h = tatHH.filter(dem), chuaGia = h.filter(x => T.ton.get(x.id) > 0 && !T.von.get(x.id)).length, ngayTon = KHO.goc.get('hh')?.ngay, gt = cong(h, x => Math.max(0, T.ton.get(x.id)) * (T.von.get(x.id) || 0)), it = h.filter(x => T.ton.get(x.id) <= (x.min || 0)).length;
    const pn = ds('pn').sort((a, b) => b.ts - a.ts), kk = ds('kk').sort((a, b) => b.ts - a.ts), t = UI.tab.kho;
    return dau('Kho hàng', '', nut('nhapHang', '+ Nhập hàng', '', 'chinh') + nut('suaHang', '+ Mặt hàng mới')) + `<div class="the-luoi">${the('Trị giá tồn', d(gt), chuaGia ? `${chuaGia} mặt hàng chưa có giá nhập` : 'theo giá nhập bình quân')}${the('Đang đếm tồn', h.length + ' mặt hàng', tatHH.length > h.length ? `${tatHH.length - h.length} mặt hàng chỉ ghi giá` : '')}${the('Sắp hết', it, 'chạm mức báo', it ? 'canh' : '')}</div>` + tabs('kho', [['ton', 'Tồn kho'], ['nhap', 'Phiếu nhập'], ['kiem', 'Kiểm kho']])
      + (t === 'ton' ? (ngayTon && !cfg().mau && !bang('kk').size ? `<p class="nhac">Tồn này chép từ sổ, cập nhật cuối ngày ${ngayVN(ngayTon)}. Vào tab Kiểm kho đếm lại một lượt trước khi dùng thật.</p>` : '') + oTim('kho', 'tonKho', 'Tìm mặt hàng') + (tatHH.length > h.length ? `<div class="chon-ky">${nut('demKho', 'Có đếm tồn', 'co', UI.demKho === 'co' ? 'chon' : '')}${nut('demKho', 'Chỉ ghi giá nhập', 'ko', UI.demKho === 'ko' ? 'chon' : '')}</div>` : '') + vung('tonKho', 'ds') : t === 'nhap' ? `<div class="ds">${pn.map(p => dong('xemPN', p.id, e(lay('ncc', p.ncc)?.ten || 'Mua lẻ'), `${e(p.so)} · ${ngay(p.ts)} · ${p.items.length} mặt hàng`, d(p.tong), p.huy ? 'Đã hủy' : p.no > 0 ? 'Còn nợ ' + d(p.no) : p.no < 0 ? 'Trả thêm ' + d(-p.no) : 'Đã trả đủ', p.huy ? 'huy' : '')).join('') || trong('Chưa có phiếu nhập')}</div>`
        : `<p class="nho">Đếm thực tế rồi nhập số đếm được, trang tự ghi phần chênh.</p>${nut('kiemKho', 'Bắt đầu kiểm kho', '', 'chinh')}<div class="ds">${kk.map(k => dong('theKho', k.hh, e(lay('hh', k.hh)?.ten), `${ngay(k.ts)} ${gio(k.ts)} · ${e(k.gc || 'Kiểm kho')}`, (k.lech > 0 ? '+' : '') + doiDV(lay('hh', k.hh), k.lech), k.lech > 0 ? 'thừa so với sổ' : 'thiếu so với sổ')).join('') || trong('Chưa kiểm kho lần nào')}</div>`);
  },
  no() {
    const T = tinh(), am = m => -cong([...m.values()], v => Math.min(0, v)), a = cong([...T.kh.values()], v => Math.max(0, v)), b = cong([...T.ncc.values()], v => Math.max(0, v)), c = UI.tab.no, duK = am(T.kh), duN = am(T.ncc), ngayNo = KHO.goc.get(c)?.ngay;
    return dau('Khách hàng và công nợ', '', nut('suaDoiTac', c === 'kh' ? '+ Khách mới' : '+ Nhà cung cấp mới', c + '|', 'chinh')) + `<div class="the-luoi hai">${the('Khách đang nợ quán', d(a), [...T.kh.values()].filter(v => v > 0).length + ' khách' + (duK ? ` · khách đưa dư ${d(duK)}` : ''))}${the('Quán đang nợ nhà cung cấp', d(b), [...T.ncc.values()].filter(v => v > 0).length + ' nơi' + (duN ? ` · quán trả dư ${d(duN)}` : ''))}</div>` + tabs('no', [['kh', `Khách hàng (${T.kh.size})`], ['ncc', `Nhà cung cấp (${T.ncc.size})`]]) + (ngayNo && !cfg().mau ? `<p class="nho">Nợ cũ chép từ sổ Excel của quán, ghi đến ngày ${ngayVN(ngayNo)}. Khoản phát sinh hoặc đã trả sau ngày đó cần ghi thêm.</p>` : '') + oTim('no', 'doiTac', c === 'kh' ? 'Tìm tên hoặc số điện thoại' : 'Tìm tên, mặt hàng, số điện thoại') + vung('doiTac', 'ds');
  },
  hd: () => dau('Hóa đơn bán hàng', '', nut('xuatExcel', 'Tải Excel')) + chonKy() + oTim('hd', 'hoaDon', 'Tìm số phiếu, bàn, khách') + vung('hoaDon', 'ds'),
  tc() {
    const s = so(), l = s.dong.sort((a, b) => b.ts - a.ts);
    return dau('Thu chi', 'Gồm cả tiền bán hàng, nhập hàng, thu và trả nợ.', nut('chotQuy', 'Chốt tiền mặt') + nut('phieu', '+ Phiếu thu', 'thu') + nut('phieu', '+ Phiếu chi', 'chi', 'chinh')) + chonKy() + `<div class="the-luoi">${the('Tổng thu', d(s.thu), `Tiền mặt ${gon(s.thuTM)} · CK ${gon(s.thu - s.thuTM)}`)}${the('Tổng chi', d(s.chi), `Tiền mặt ${gon(s.chiTM)} · CK ${gon(s.chiCK)}${s.chiChu ? ` · chủ trả ${gon(s.chiChu)}` : ''}`)}${the('Thu trừ chi', d(s.thu - s.chi), 'chưa phải lãi', s.thu < s.chi ? 'canh' : '')}</div>${chotGan()}<div class="ds">${l.slice(0, 200).map(x => dong(x.a, x.x, e(x.ten), `${ngay(x.ts)} ${gio(x.ts)} · ${TEN_CACH[x.cach] || 'Tiền mặt'}${x.gc ? ' · ' + e(x.gc) : ''}`, (x.v > 0 ? '+' : '−') + d(Math.abs(x.v)), '', x.v < 0 ? 'chi' : 'thu')).join('') || trong('Chưa có khoản nào trong thời gian này')}</div>`;
  },
  bc: baoCao,
  tl() {
    const c = cfg(), t = UI.tab.tl;
    return dau('Thiết lập') + tabs('tl', [['quan', 'Quán, bàn'], ['mon', 'Thực đơn, giá'], ...(RIENG ? [['nv', 'Nhân viên']] : []), ['dl', 'Dữ liệu']]) + (t === 'quan' ? `<div class="ds">${dong('suaQuan', '', e(c.ten), e(c.dc), 'Sửa')}${dong('suaNH', '', 'Tài khoản nhận tiền', c.stk ? e((NGAN_HANG.find(x => x[0] === c.nh) || [])[1] + ' · ' + c.stk + ' · ' + c.chu) : 'Chưa nhập, chưa hiện được mã chuyển khoản', c.stk ? 'Sửa' : 'Nhập', '', c.stk ? '' : 'canh')}${dong('inThu', '', 'Máy in bill 80mm', 'Xem cách nối máy và in một phiếu thử', 'In thử')}${c.khu.map((k, i) => dong('suaKhu', i, e(k.ten), `Ký hiệu ${e(k.ky)}1 đến ${e(k.ky)}${k.so}`, k.so + ' bàn')).join('')}</div>${nut('suaKhu', '+ Thêm khu vực', '')}`
      : t === 'nv' ? `<p class="nho">Phục vụ chỉ gọi món, chuyển bàn, báo bếp, tạm tính. Quản lý thấy mọi thứ như chủ quán. Người nghỉ việc thì khóa lại.</p>${nut('themNV', '+ Thêm nhân viên', '', 'chinh')}${vung('nv', 'ds')}`
      : t === 'mon' ? `<p class="nho">${GOC.size} món lấy từ thực đơn quét mã. Đổi giá ở đây không đổi giá trên trang khách xem.</p><div class="hang">${oTim('td', 'thucDon', 'Tìm món')}${nut('suaMon', '+ Món mới', '', 'chinh')}</div>${vung('thucDon', 'ds')}`
        : `<div class="ds">${dong('xuatExcel', 'tat', 'Tải tất cả ra Excel', 'Hóa đơn, món đã bán, công nợ, tồn kho, thu chi', 'Tải')}${dong('saoLuu', '', 'Sao lưu', 'Một tệp giữ toàn bộ dữ liệu, cất vào máy hoặc USB', 'Tải')}${dong('khoiPhuc', '', 'Khôi phục từ tệp sao lưu', 'Ghi đè dữ liệu cùng mã đang có', 'Chọn tệp')}${dong('danSaoLuu', '', 'Khôi phục bằng cách dán', 'Dùng khi không chọn được tệp', 'Dán')}${RIENG ? dong('dangXuat', '', 'Đăng xuất', 'Đang vào bằng ' + e(TOI?.ten) + '. Dữ liệu lưu tạm trên máy này cũng được xóa', 'Ra') : c.mau ? dong('xoaMau', '', 'Xóa dữ liệu mẫu, bắt đầu thật', 'Xóa cả những gì bạn đã bấm thử', 'Xóa', '', 'canh') : dong('batMau', '', 'Xem thử với dữ liệu mẫu', 'Chỉ bật được khi sổ chưa có hóa đơn', 'Bật')}</div><p class="nho">${RIENG ? 'Dữ liệu lưu ở Google, trong tài khoản của chủ quán. Mỗi tuần nên tải một bản sao lưu.' : cheDo === 'chung' ? 'Dữ liệu đang lưu riêng tư trong tài khoản Claude của chủ quán, máy nào mở bằng tài khoản đó cũng thấy cùng số liệu.' : 'Dữ liệu đang chỉ nằm trên máy này. Xóa trình duyệt là mất, nhớ sao lưu.'}</p>`);
  }
};
const dau = (t, p = '', nutPhai = '') => `<div class="dau"><div><h1>${t}</h1>${p ? `<p>${p}</p>` : ''}</div>${nutPhai ? `<div class="dau-nut">${nutPhai}</div>` : ''}</div>`;

// ===== Khoảng thời gian, sổ quỹ, báo cáo =====
const KY = [['nay', 'Hôm nay'], ['qua', 'Hôm qua'], ['7', '7 ngày'], ['thang', 'Tháng này'], ['truoc', 'Tháng trước'], ['tu', 'Chọn ngày']];
function ky() {
  const t = new Date(), y = t.getFullYear(), m = t.getMonth(), g = t.getDate(), D = (a, b, c) => new Date(a, b, c).getTime();
  if (UI.ky === 'nay') return [D(y, m, g), D(y, m, g + 1)];
  if (UI.ky === 'qua') return [D(y, m, g - 1), D(y, m, g)];
  if (UI.ky === 'thang') return [D(y, m, 1), D(y, m + 1, 1)];
  if (UI.ky === 'truoc') return [D(y, m - 1, 1), D(y, m, 1)];
  if (UI.ky === 'tu' && UI.tu && UI.den) { const [a, b, c] = UI.den.split('-').map(Number); return [new Date(UI.tu + 'T00:00').getTime(), D(a, b - 1, c + 1)]; }
  return [D(y, m, g - 6), D(y, m, g + 1)];
}
const chonKy = () => `<div class="chon-ky">${KY.map(([k, t]) => nut('ky', t, k, UI.ky === k ? 'chon' : '')).join('')}</div>${UI.ky === 'tu' ? `<div class="hang">${`<label>Từ ngày<input type="date" id="tu" data-ngay="tu" value="${UI.tu}"></label><label>Đến ngày<input type="date" id="den" data-ngay="den" value="${UI.den}"></label>`}</div>` : ''}`;
function so() {
  const [a, b] = ky(), r = [], trong = x => !x.huy && x.ts >= a && x.ts < b;
  ds('hd').filter(trong).forEach(h => { for (const c of ['tm', 'ck']) if (h[c]) r.push({ ts: h.ts, ten: 'Bán hàng ' + h.ban, cach: c, v: h[c], a: 'xemHD', x: h.id }); });
  ds('pn').filter(trong).forEach(p => { if (p.tra) r.push({ ts: p.ts, ten: 'Nhập hàng ' + (lay('ncc', p.ncc)?.ten || 'mua lẻ'), cach: p.cach, v: -p.tra, a: 'xemPN', x: p.id }); });
  ds('tc').filter(trong).forEach(t => r.push({ ts: t.ts, ten: t.muc + (t.kh ? ': ' + lay('kh', t.kh)?.ten : t.ncc ? ': ' + lay('ncc', t.ncc)?.ten : ''), cach: t.cach, gc: t.gc, v: t.loai === 'thu' ? t.tien : -t.tien, a: 'xemTC', x: t.id }));
  const c = f => cong(r.filter(f), x => Math.abs(x.v));
  return { dong: r, thu: c(x => x.v > 0), chi: c(x => x.v < 0), thuTM: c(x => x.v > 0 && x.cach === 'tm'), chiTM: c(x => x.v < 0 && x.cach === 'tm'), chiCK: c(x => x.v < 0 && x.cach === 'ck'), chiChu: c(x => x.v < 0 && x.cach === 'chu') };
}
function cot(l, moTa) {   // l: [nhãn, số, chú thích]
  const mx = Math.max(...l.map(x => x[1]), 1), buoc = Math.ceil(l.length / 10), dinh = l.findIndex(x => x[1] === mx);
  return `<div class="cot" role="img" aria-label="${e(moTa)}">${l.map(([nh, v, c], i) => `<div class="c" tabindex="0" data-goi="${e(c)}"><div><i style="height:${v / mx * 100}%">${i === dinh ? `<em>${gon(v)}</em>` : ''}</i></div><span>${i % buoc ? '' : nh}</span></div>`).join('')}</div>`;
}
function baoCao() {
  const [a, b] = ky(), tat = ds('hd').filter(h => h.ts >= a && h.ts < b), H = tat.filter(h => !h.huy), T = tinh(), s = so();
  const dt = cong(H, h => h.phaiTra), no = cong(H, h => h.no), M = new Map(), N = new Map(), G = new Map(), K = new Map();
  let coDL = 0;
  H.forEach(h => {
    h.items.forEach(x => { const t = Math.round(x.gia * x.sl), m = M.get(x.ten) || [0, 0]; M.set(x.ten, [m[0] + x.sl, m[1] + t]); const g = lay('mon', x.mon)?.nhom || 'Khác'; G.set(g, (G.get(g) || 0) + t); if (x.dl) coDL += t; });
    const k = ngayISO(h.ts); N.set(k, (N.get(k) || 0) + h.phaiTra); if (h.kh) K.set(h.kh, (K.get(h.kh) || 0) + h.phaiTra);
  });
  const ngays = []; for (let t = new Date(a); t.getTime() < Math.min(b, Date.now()); t.setDate(t.getDate() + 1)) ngays.push([ngay(t), N.get(ngayISO(t)) || 0, `${ngay(t)}: ${d(N.get(ngayISO(t)) || 0)}`]);
  const g = Array.from({ length: 24 }, () => 0); H.forEach(h => g[new Date(h.ts).getHours()] += h.phaiTra);
  const gd = g.findIndex(x => x), gc = 23 - [...g].reverse().findIndex(x => x), gios = g.map((v, i) => [i + 'h', v, `${i}h đến ${i + 1}h: ${d(v)}`]).slice(Math.max(0, Math.min(gd, 9)), Math.max(gc, 21) + 1);
  const tru = cong(H, h => cong(h.tru || [], t => t.sl * (T.von.get(t.hh) || 0))), tamT = cong(H, h => h.tam), phan = tamT ? Math.round(coDL / tamT * 100) : 0;
  const ngang = (l, f) => { const mx = Math.max(...l.map(x => x[1]), 1); return `<div class="ngang">${l.map(([t, v, p]) => `<div><span>${e(t)}</span><b>${f(v)}</b><i><u style="width:${v / mx * 100}%"></u></i>${p ? `<small>${p}</small>` : ''}</div>`).join('')}</div>`; };
  const xep = [...M].sort((x, y) => y[1][1] - x[1][1]).slice(0, 10).map(([t, [q, v]]) => [t, v, n(q) + ' phần']);
  const huyMon = cong(tat, h => (h.huyMon || []).length) + cong(ds('don'), x => Object.values(x.huyMon || {}).filter(y => y.ts >= a && y.ts < b).length);
  const G30 = lanCuoi('kh'), noLau = ds('kh').filter(k => T.kh.get(k.id) > 0 && Date.now() - (G30.get(k.id) || 0) > 30 * 864e5).length, amKho = ds('hh').filter(x => dem(x) && T.ton.get(x.id) < 0).length;
  return dau('Báo cáo', '', nut('xuatExcel', 'Tải Excel')) + chonKy() + (H.length ? `<div class="the-luoi bon">${the('Doanh thu', d(dt), H.length + ' hóa đơn', 'to')}${the('Bình quân một hóa đơn', d(dt / H.length))}${the('Khách nợ thêm', d(no), dt ? Math.round(no / dt * 100) + '% doanh thu' : '')}${the('Thu trừ chi', d(s.thu - s.chi), `Thu ${gon(s.thu)} · chi ${gon(s.chi)}`)}</div>
  <div class="bc-luoi">${ngays.length > 1 ? `<section class="rong2"><h2>Doanh thu từng ngày</h2>${cot(ngays, 'Doanh thu từng ngày')}</section>` : ''}<section><h2>Giờ đông khách</h2>${cot(gios, 'Doanh thu theo giờ thanh toán')}<p class="nho">Tính theo giờ thanh toán.</p></section><section><h2>Nhóm món</h2>${ngang([...G].sort((x, y) => y[1] - x[1]).slice(0, 8).map(([t, v]) => [t, v]), d)}</section><section><h2>Món bán nhiều tiền nhất</h2>${ngang(xep, d)}</section>
  <section><h2>Tiền hàng đã xuất kho</h2><p class="so-to">${d(tru)}</p><p>Chỉ tính món đã khai định lượng, tương ứng <b>${phan}%</b> tiền bán. ${phan < 100 ? 'Khai đủ định lượng cho mọi món thì trang mới tính được lãi gộp.' : `Lãi gộp tạm tính: <b>${d(dt - tru)}</b>.`}</p><h2>Khách mua nhiều</h2>${K.size ? ngang([...K].sort((x, y) => y[1] - x[1]).slice(0, 5).map(([i, v]) => [lay('kh', i)?.ten || 'Khách đã xóa', v]), d) : '<p>Chưa hóa đơn nào gắn tên khách.</p>'}<h2>Cần để ý</h2><p>${tat.length - H.length} hóa đơn hủy, ${huyMon} lần bớt món sau khi đã báo bếp.${amKho ? ` ${amKho} mặt hàng đang âm kho.` : ''}${noLau ? ` ${noLau} khách nợ quá 30 ngày chưa phát sinh gì thêm.` : ''}</p></section></div>` : trong('Chưa bán đơn nào trong khoảng này', 'Chọn khoảng ngày khác ở trên.'));
}

// ===== Vẽ màn hình =====
function ve() {
  const m = $('#man'), cc = $('.cuon'), y = cc?.scrollTop, khoa = UI.man + UI.khung + UI.nhom;
  m.innerHTML = MAN[UI.man]();
  if (m.dataset.khoa === khoa && y) { const c = $('.cuon'); if (c) c.scrollTop = y; }
  m.dataset.khoa = khoa;
  const cho = cong(ds('don'), x => mon(x).filter(z => (z.bep || 0) > (z.xong || 0)).length);
  $$('nav [data-man]').forEach(b => { const c = b.dataset.man === UI.man; b.classList.toggle('chon', c); c ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'); });
  $$('.cham').forEach(b => b.textContent = cho || '');
  $('#dai-mau').hidden = !cfg().mau;
  document.body.dataset.man = UI.man;
}
function lamMoi() {   // đang gõ tìm kiếm thì chỉ thay danh sách, không đụng ô đang gõ
  if (document.activeElement?.closest?.('#man input')) $$('#man [data-ds]').forEach(x => x.innerHTML = DS[x.dataset.ds]()); else ve();
}
let hen = 0;
function doi() {
  nho = {}; tinhNho = null;
  const m = cfg().mau; if (m !== gocMau) { gocMau = m; GOI = m ? taoMau(m, GOC) : null; }
  if (!hen && sanSang) hen = requestAnimationFrame(() => { hen = 0; lamMoi(); });
}
let sanSang = false;
const TT = { dang: 'Đang lưu…', xong: 'Đã lưu', loi: 'Chưa lưu được', mat: 'Mất kết nối sổ', mang: 'Mất mạng, vẫn ghi trên máy', het: 'Hết lượt miễn phí hôm nay', cham: 'Mạng chậm' };
function trangThai(t) { $$('.tt-luu').forEach(o => { o.textContent = TT[t]; o.dataset.t = t; }); if (!sanSang && t === 'cham') $('#man').innerHTML = trong('Chưa mở được sổ', 'Mạng đang chậm. Trang vẫn đang thử lại, cứ để nguyên màn hình.'); }

// ===== Việc bấm được =====
function doiMon(id, p) { return va('don', id, { items: p }); }
async function themDong(id, k, x) {
  const don = lay('don', id), cu = don?.items?.[k];
  if (!don || !mon(don).length) return luu('don', id, { uid: maMoi('hd'), ban: id, tenLe: don?.tenLe || (id.startsWith('le-') ? 'Đơn lẻ ' + gio(Date.now()) : ''), mo: Date.now(), kh: don?.kh || '', gc: don?.gc || '', items: { [k]: { ...x, bep: 0, xong: 0, t: Date.now() } } });
  return doiMon(id, { [k]: cu && cu.sl > 0 ? { sl: +(cu.sl + x.sl).toFixed(3) } : { ...x, bep: 0, xong: 0, t: Date.now() } });
}
function giamSL(k, moi) {
  const id = UI.ban, x = lay('don', id).items[k], bep = x.bep || 0;
  const lam = () => { const p = { items: { [k]: { sl: moi, bep: Math.min(bep, moi), xong: Math.min(x.xong || 0, moi) } } }; if (bep > moi) p.huyMon = { [maMoi('x')]: { ten: x.ten, sl: +(bep - moi).toFixed(3), ts: Date.now() } }; return va('don', id, p); };
  if (moi >= bep) { lam(); return true; }
  xacNhan('Món này đã báo bếp', `Bớt ${n(bep - moi)} phần <b>${e(x.ten)}</b>? Lần bớt này sẽ được ghi vào báo cáo.`, 'Bớt món', lam); return false;
}
function gop(a, b) { const r = { ...a }; for (const [k, x] of Object.entries(b)) { const c = r[k]; r[k] = c && c.sl > 0 ? { ...c, sl: +(c.sl + x.sl).toFixed(3), bep: (c.bep || 0) + (x.bep || 0), xong: (c.xong || 0) + (x.xong || 0), tb: Math.min(c.tb || Infinity, x.tb || Infinity) === Infinity ? 0 : Math.min(c.tb || Infinity, x.tb || Infinity) } : x; } return r; }
const donMoi = (id, items, o = {}) => ({ uid: maMoi('hd'), ban: id, tenLe: id.startsWith('le-') ? 'Đơn lẻ ' + gio(Date.now()) : '', mo: Date.now(), kh: '', gc: '', items, ...o });
const taiTep = async (ten, dl) => {
  if (window.claude?.use) { const t = await claude.use('downloads'); if (!t) return baoTin('Bản này không cho tải tệp', 1); try { await t.save({ filename: ten, data: dl }); baoTin('Đã tải ' + ten); } catch (x) { if (x?.code !== 'declined') baoTin('Chưa tải được tệp', 1); } return; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(dl instanceof Blob ? dl : new Blob([dl])); a.download = ten; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
};

function phieuHTML(h, kieu) {
  const c = cfg(), k = h.kh && lay('kh', h.kh), items = Array.isArray(h.items) ? h.items : mon(h), tam = cong(items, x => Math.round(x.gia * x.sl)), tra = h.phaiTra ?? tam;
  return `<div class="phieu"><h4>${e(c.ten)}</h4><p>${e(c.dc)}<br>${e(c.sdt)}</p><h5>${kieu === 'tam' ? 'PHIẾU TẠM TÍNH' : 'PHIẾU TÍNH TIỀN'}</h5><p>${e(kieu === 'tam' ? tenBan(h.ban) : h.ban)}${h.so ? ' · ' + e(h.so) : ''}<br>${ngayVN(ngayISO(h.ts || Date.now()))} ${gio(h.ts || Date.now())}${k ? '<br>Khách: ' + e(k.ten) : ''}</p>${h.huy ? '<p><b>ĐÃ HỦY</b></p>' : ''}<table>${items.map(x => `<tr><td>${e(x.ten)}<br>${n(x.sl)} × ${x.gia ? n(x.gia) : 'tặng'}</td><td>${n(x.gia * x.sl)}</td></tr>`).join('')}</table><table class="t">${h.giam ? `<tr><td>Cộng</td><td>${n(tam)}</td></tr><tr><td>Giảm giá</td><td>−${n(h.giam)}</td></tr>` : ''}<tr class="lon"><td>Tổng tiền</td><td>${n(tra)}</td></tr>${kieu === 'tam' ? '' : `${h.tm ? `<tr><td>Tiền mặt</td><td>${n(h.tm)}</td></tr>` : ''}${h.ck ? `<tr><td>Chuyển khoản</td><td>${n(h.ck)}</td></tr>` : ''}${h.no ? `<tr><td>Còn nợ</td><td>${n(h.no)}</td></tr>` : ''}`}</table>${kieu === 'tam' && c.stk ? `<div class="qr">${hinhQR(maVietQR(c.nh, c.stk, tra, tenBan(h.ban)))}</div><p>${e(c.chu)} · ${e(c.stk)}</p>` : ''}<p>${kieu === 'tam' ? 'Chưa thanh toán' : e(c.loi)}</p><small>Phiếu nội bộ, không thay hóa đơn điện tử</small></div>`;
}
const CSS_PHIEU = '.phieu{box-sizing:border-box;width:72mm;padding:3mm 1.5mm 6mm;margin:0 auto;font:bold 14px/1.4 Arial,sans-serif;color:#000;text-align:center;overflow-wrap:anywhere}.phieu h4{font-size:20px;margin:0}.phieu h5{font-size:16px;margin:8px 0 2px}.phieu p{margin:4px 0}.phieu table{width:100%;border-collapse:collapse;border-top:2px dashed #000;margin-top:6px}.phieu td{padding:3px 0;text-align:left;vertical-align:top}.phieu td:last-child{text-align:right;white-space:nowrap;padding-left:6px}.phieu .lon td{font-size:20px;font-weight:bold}.phieu .qr svg{width:44mm;height:44mm}.phieu small{font-size:13px}.phieu .khung{border:2px solid #000;padding:6px;font-weight:bold}';
// Giấy cuộn không có chiều dài cố định: đo phiếu rồi mới đặt khổ giấy, nếu không máy in tự lấy khổ A4.
const DO_GIAY = `const g=document.querySelector('.phieu').getBoundingClientRect().height,k=document.createElement('style');k.textContent='@page{size:80mm '+Math.max(80,Math.ceil(g/96*25.4)+2)+'mm;margin:0}';document.head.append(k)`;
const tepIn = phieu => `<!DOCTYPE html><html lang="vi"><head><meta charset="utf-8"><title>Phiếu</title><style>html,body{margin:0;background:#fff}${CSS_PHIEU}</style></head><body>${phieu}<script>onload=()=>{${DO_GIAY};print()}<\/script></body></html>`;
function inPhieu(phieu, ten) {
  if (window.claude?.use) return taiTep(ten.replace(/[^\p{L}\d]+/gu, '-') + '.html', tepIn(phieu));
  const f = document.createElement('iframe'); f.style.cssText = 'position:fixed;left:-9999px;width:80mm;height:10px;border:0'; f.srcdoc = tepIn(phieu); document.body.append(f); setTimeout(() => f.remove(), 120000);
}
const phieuThu = () => `<div class="phieu"><h4>${e(cfg().ten)}</h4><h5>IN THỬ KHỔ 80mm</h5><p class="khung">Khung này phải đủ 4 cạnh</p><p>Ă Â Đ Ê Ô Ơ Ư ă â đ ê ô ơ ư<br>Ếch rang muối, Nướng riềng mẻ</p><table><tr><td>Chữ bên trái<br>2 × 13.000</td><td>26.000</td></tr></table><table class="t"><tr class="lon"><td>Tổng tiền</td><td>1.250.000</td></tr></table><p>${ngay(Date.now())} ${gio(Date.now())}</p><small>Đọc rõ hết là máy in đã đúng khổ</small></div>`;
function xemPhieu(h, kieu, them = '') {
  hop(kieu === 'tam' ? 'Phiếu tạm tính' : 'Hóa đơn ' + e(h.so), `<div class="giay">${phieuHTML(h, kieu)}</div>`, {
    nut: them + `<button type="button" class="chinh" data-in>${window.claude?.use ? 'Tải phiếu để in' : 'In phiếu'}</button>`
  }).addEventListener('click', x => {
    if (!x.target.closest('[data-in]')) return;
    inPhieu(phieuHTML(h, kieu), 'phieu-' + (h.so || tenBan(h.ban)));
  });
}
function chonKhach(xong) {
  let q = '';
  const l = () => ds('kh').filter(k => tim(k.ten + ' ' + (k.sdt || '')).includes(tim(q))).slice(0, 40).map(k => `<button type="button" class="dong" data-kh="${k.id}"><span><b>${e(k.ten)}</b><small>${e(k.sdt || k.gc || '')}</small></span><span class="so"><small>${tinh().kh.get(k.id) > 0 ? 'nợ ' + d(tinh().kh.get(k.id)) : ''}</small></span></button>`).join('') || trong('Chưa có khách này');
  const h = hop('Chọn khách hàng', `<input class="tim" type="search" placeholder="Tìm tên hoặc số điện thoại" aria-label="Tìm khách"><div class="ds">${l()}</div>`, { nut: '<button type="button" data-kh="">Khách lẻ</button><button type="button" class="chinh" data-moi>+ Khách mới</button>' });
  $('.tim', h).addEventListener('input', x => { q = x.target.value; $('.ds', h).innerHTML = l(); });
  h.addEventListener('click', x => { const b = x.target.closest('[data-kh]'); if (b) { xong(b.dataset.kh); h.close(); } else if (x.target.closest('[data-moi]')) suaDoiTac('kh', '', id => { xong(id); h.close(); }, q); });
}
// Trùng tên thì dễ ghi nợ nhầm người, nên chặn ngay lúc lưu.
const trungTen = (c, id, ten, sdt) => ds(c).find(k => k.id !== id && (tim(k.ten || '').trim() === tim(ten).trim() || sdt && (k.sdt || '').replace(/\D/g, '') === sdt.replace(/\D/g, '')));
function suaDoiTac(c, id, xong, ten = '') {
  const k = id ? lay(c, id) : { ten }, K = c === 'kh';
  hop((id ? 'Sửa ' : 'Thêm ') + (K ? 'khách hàng' : 'nhà cung cấp'), o('Tên', 'ten', k.ten, 'required') + (K ? '' : o('Mặt hàng cung cấp', 'hang', k.hang, 'placeholder="bia, hải sản, rau…"')) + o('Số điện thoại', 'sdt', k.sdt, 'inputmode="tel"') + o('Ghi chú', 'gc', k.gc) + oTien(K ? 'Nợ cũ mang sang' : 'Quán nợ cũ mang sang', 'noDau', k.noDau) + `<p class="nho">Đưa dư tiền thì ghi dấu trừ ở trước, ví dụ -500.000.</p>`, {
    nut: chinh('Lưu'), gui: async f => {
      const t = f.ten.trim(), s = f.sdt.trim(); if (!t) return 'Nhập tên trước đã.'; if (s && !/^\+?[\d.\s-]{9,15}$/.test(s)) return 'Số điện thoại chưa đúng.';
      const tr = trungTen(c, id, t, s); if (tr) return `Đã có "${e(tr.ten)}"${tr.sdt ? ' · ' + e(tr.sdt) : ''}. Đặt tên khác đi một chút để khỏi ghi nợ nhầm.`;
      const m = id || maMoi(c); if (!await va(c, m, { ten: t, sdt: s, gc: f.gc.trim(), noDau: tienAm(f.noDau), ...(K ? {} : { hang: f.hang.trim() }) })) return false; xong?.(m);
    }
  });
}
function thanhToan() {
  const id = UI.ban, don = lay('don', id), m = mon(don), tam = tong(don), c = cfg(); let kh = don.kh, tuSua = false;
  const chua = cong(m, y => Math.max(0, y.sl - (y.bep || 0)));
  const h = hop('Thanh toán ' + e(tenBan(id)), `${chua ? `<p class="nhac">Còn ${n(chua)} phần chưa báo bếp.</p>` : ''}<div class="tong"><span>Tiền món</span><b>${d(tam)}</b></div>
  <div class="hang"><label>Giảm giá<input name="giam" class="tien" inputmode="numeric" placeholder="0" autocomplete="off"></label><label>Tính theo<select name="kieu"><option value="d">đồng</option><option value="p">%</option></select></label></div>
  <div class="tong to"><span>Khách phải trả</span><b data-o="tra"></b></div>
  <div class="chon-ky">${[['tm', 'Đủ tiền mặt'], ['ck', 'Đủ chuyển khoản'], ['no', 'Ghi nợ hết']].map(([k, t]) => `<button type="button" data-nhanh="${k}">${t}</button>`).join('')}</div>
  <div class="hang">${oTien('Tiền mặt khách đưa', 'tm', tam)}${oTien('Chuyển khoản', 'ck', 0)}</div>
  <div class="ket" data-o="ket"></div><button type="button" class="chon-kh" data-o="kh"></button><div class="qr" data-o="qr"></div>`, {
    nut: chinh('Xong, lưu', 'luu', '') + chinh(RIENG ? 'Xong, in phiếu' : 'Xong, xem phiếu', 'in', 'do'),
    async gui(f, _, v) {
      const r = tinhTT(); if (r.no && !kh) return 'Còn thiếu tiền thì phải chọn khách để ghi nợ.';
      if (r.duCK) return 'Tiền chuyển khoản nhiều hơn tiền phải trả, sửa lại giúp.';
      const nay = lay('don', id); if (!nay || nay.uid !== don.uid) return 'Bàn này vừa được thanh toán ở máy khác.';
      if (tong(nay) !== tam) return 'Bàn vừa có thay đổi món. Đóng lại rồi bấm Thanh toán lần nữa.';
      const tru = {}; const items = mon(nay).map(x => { const tp = dvt(lay('mon', x.mon)); tp.forEach(t => tru[t.hh] = +((tru[t.hh] || 0) + t.sl * x.sl).toFixed(3)); return { mon: x.mon, ten: x.ten, gia: x.gia, sl: x.sl, gc: x.gc || '', dl: tp.length > 0 }; });
      const hd = { so: soPhieu('HD'), ts: Date.now(), mo: nay.mo, ban: tenBan(id), items, tam, giam: r.giam, phaiTra: r.tra, tm: r.tm, ck: r.ck, no: r.no, kh: kh || '', gc: nay.gc || '', huyMon: Object.values(nay.huyMon || {}), tru: Object.entries(tru).map(([hh, sl]) => ({ hh, sl })) };
      if (!await luu('hd', nay.uid, hd)) return false;
      await bo('don', id); UI.ban = ''; UI.khung = 'ban'; ve(); baoTin(`Đã thu ${d(r.tm + r.ck)}${r.no ? ', ghi nợ ' + d(r.no) : ''}`);
      if (v === 'in') RIENG ? inPhieu(phieuHTML(hd, 'hd'), '') : xemPhieu(hd, 'hd');
    }
  });
  const f = $('form', h), O = k => $(`[data-o=${k}]`, h);
  function tinhTT() {
    const p = f.kieu.value === 'p', g = p ? Math.round(tam * Math.min(100, tien(f.giam.value)) / 100) : Math.min(tam, tien(f.giam.value)), tra = tam - g;
    const ck = tien(f.ck.value), dua = tien(f.tm.value), can = Math.max(0, tra - ck), tm = Math.min(dua, can);
    return { giam: g, tra, ck, tm, no: Math.max(0, tra - ck - tm), thoi: Math.max(0, dua - can), duCK: ck > tra };
  }
  function veTT() {
    if (!tuSua) f.tm.value = n(tinhTT().tra - tien(f.ck.value) > 0 ? tinhTT().tra - tien(f.ck.value) : 0);
    const r = tinhTT(); O('tra').textContent = d(r.tra);
    O('ket').innerHTML = r.no ? `<span class="canh">Còn thiếu, ghi nợ: <b>${d(r.no)}</b></span>` : r.thoi ? `Trả lại khách: <b>${d(r.thoi)}</b>` : 'Đã đủ tiền';
    O('kh').textContent = kh ? 'Khách: ' + lay('kh', kh)?.ten + (noCu => noCu || r.no ? ` · ${noCu < 0 ? 'đưa dư ' + d(-noCu) : 'nợ cũ ' + d(noCu)}, sau đơn này ${noCu + r.no < 0 ? 'còn dư ' + d(-noCu - r.no) : 'nợ ' + d(noCu + r.no)}` : '')(tinh().kh.get(kh) || 0) : r.no ? 'Chọn khách để ghi nợ' : '+ Khách hàng (không bắt buộc)';
    O('qr').innerHTML = r.ck && !r.duCK ? c.stk ? `${hinhQR(maVietQR(c.nh, c.stk, r.ck, tenBan(id)))}<p>${e(c.chu)} · ${e(c.stk)}</p>` : '<p class="nho">Nhập tài khoản ở Thiết lập để hiện mã chuyển khoản tại đây.</p>' : '';
  }
  f.addEventListener('input', x => { if (x.target.name === 'tm') tuSua = true; if (x.target.name === 'ck') tuSua = false; veTT(); });
  h.addEventListener('click', x => {
    const b = x.target.closest('[data-nhanh]');
    if (b) { const k = b.dataset.nhanh, t = tinhTT().tra; tuSua = true; f.tm.value = k === 'tm' ? n(t) : '0'; f.ck.value = k === 'ck' ? n(t) : '0'; veTT(); }
    if (x.target.closest('[data-o=kh]')) chonKhach(i => { kh = i; veTT(); });
  });
  veTT();
}
const chonHang = (gt, dau2) => { const l = ds('hh').sort((a, b) => a.ten.localeCompare(b.ten, 'vi')), g = [...new Set(l.map(x => x.nhom || ''))].sort((a, b) => a.localeCompare(b, 'vi')); return `<option value="">${dau2}</option>` + g.map(k => { const os = l.filter(x => (x.nhom || '') === k).map(x => `<option value="${x.id}" ${x.id === gt ? 'selected' : ''}>${e(x.ten)} (${e(x.dvt)})</option>`).join(''); return k ? `<optgroup label="${e(k)}">${os}</optgroup>` : os; }).join(''); };
function phieuNhap() {
  if (!ds('hh').length) return suaHang('', phieuNhap);
  const dongN = () => `<div class="dong-nhap"><label>Mặt hàng<select name="hh">${chonHang('', 'Chọn mặt hàng')}</select></label><label>Số lượng<input name="sl" inputmode="decimal" autocomplete="off"></label><label>Tính theo<select name="dv"></select></label><label>Đơn giá<input name="gia" class="tien" inputmode="numeric" autocomplete="off"></label><p class="lech" role="status"></p></div>`;
  const h = hop('Nhập hàng', `<div class="hang">${chon('Nhà cung cấp', 'ncc', [['', 'Mua lẻ, không ghi nợ'], ...ds('ncc').sort((a, b) => a.ten.localeCompare(b.ten, 'vi')).map(k => [k.id, k.ten + (k.hang ? ' (' + k.hang + ')' : '')])])}${oNgay()}</div><div class="nhap">${dongN()}</div><button type="button" data-them>+ Thêm mặt hàng</button><div class="tong to"><span>Tổng tiền hàng</span><b data-o="t">0đ</b></div><div class="hang">${oTien('Trả ngay', 'tra', 0)}${oCach(1)}</div><p class="ket" data-o="n"></p>` + o('Ghi chú', 'gc'), {
    rong: 1, nut: chinh('Lưu phiếu nhập'), async gui(f) {
      const r = doc(); if (r.thieu) return 'Có dòng chưa đủ mặt hàng, số lượng hoặc đơn giá. Hàng tặng thì ghi giá 0.'; if (!r.items.length) return 'Nhập ít nhất một mặt hàng.';
      if (!f.ncc && r.tra !== r.tong) return 'Mua lẻ thì phải trả đủ. Muốn ghi nợ thì chọn nhà cung cấp.';
      if (!await luu('pn', maMoi('pn'), { so: soPhieu('PN'), ts: lucNgay(f.ngay), ncc: f.ncc, items: r.items, tong: r.tong, tra: r.tra, no: r.tong - r.tra, cach: f.cach, gc: f.gc.trim() })) return false; baoTin('Đã nhập kho');
    }
  });
  let tuSua = false; const f = $('form', h), O = (k, x) => $(`[name=${k}]`, x);
  const doc = () => {
    const l = $$('.dong-nhap', h).map(x => { const id = O('hh', x).value, hh = lay('hh', id), slN = luong(O('sl', x).value), g = O('gia', x).value, giaN = tien(g), q = O('dv', x).value === 'l' ? hh?.qd || 1 : 1; return { trong: !hh && !slN && !/\d/.test(g), du: hh && slN && /\d/.test(g), v: hh && { hh: id, sl: +(slN * q).toFixed(3), gia: giaN / q, tt: Math.round(slN * giaN), slN, giaN, dv: q > 1 ? hh.lon : hh.dvt } }; });
    const items = l.filter(x => x.du).map(x => x.v); return { items, thieu: l.some(x => !x.trong && !x.du), tong: cong(items, x => x.tt), tra: tien(f.tra.value) };
  };
  const tinhLai = () => {
    const t = doc().tong; if (!tuSua) f.tra.value = n(t); const r = doc(), no = r.tong - r.tra; $('[data-o=t]', h).textContent = d(r.tong);
    const cu = f.ncc.value ? tinh().ncc.get(f.ncc.value) || 0 : 0; $('[data-o=n]', h).textContent = !f.ncc.value ? '' : `${no > 0 ? 'Phiếu này nợ ' + d(no) + '. ' : no < 0 ? 'Trả thêm ' + d(-no) + ' vào nợ cũ. ' : ''}Tổng ${cu + no < 0 ? 'quán trả dư ' + d(-cu - no) : 'nợ sau phiếu: ' + d(cu + no)}`;
    $$('.dong-nhap', h).forEach(x => { const hh = lay('hh', O('hh', x).value), g = tien(O('gia', x).value), v = hh && tinh().von.get(O('hh', x).value), q = O('dv', x).value === 'l' ? hh?.qd || 1 : 1, p = v && g ? Math.round((g / q / v - 1) * 100) : 0; $('.lech', x).textContent = Math.abs(p) > 15 ? `Giá này ${p > 0 ? 'cao' : 'thấp'} hơn giá đang ghi ${Math.abs(p)}% (${d(v * q)}/${q > 1 ? hh.lon : hh.dvt}). Xem lại giúp.` : ''; });
  };
  h.addEventListener('input', x => { if (x.target.name === 'tra') tuSua = true; if (x.target.name === 'hh') { const hh = lay('hh', x.target.value); O('dv', x.target.closest('.dong-nhap')).innerHTML = hh ? (hh.qd > 1 ? `<option value="l">${e(hh.lon)} ${n(hh.qd)} ${e(hh.dvt)}</option>` : '') + `<option value="n">${e(hh.dvt)}</option>` : ''; } tinhLai(); });
  $('[data-them]', h).onclick = () => $('.nhap', h).insertAdjacentHTML('beforeend', dongN());
}
function suaHang(id, xong) {
  const x = id ? lay('hh', id) : {}, nhoms = [...new Set([...ds('hh').map(y => y.nhom), 'Đồ uống', 'Thuốc lá', 'Thực phẩm chính', 'Rau củ quả', 'Gia vị'])].filter(Boolean), so1 = v => v ? String(v).replace('.', ',') : '';
  hop(id ? 'Sửa mặt hàng' : 'Mặt hàng mới', o('Tên hàng', 'ten', x.ten, 'placeholder="Ví dụ: tên loại bia, gà, cá"') + `<div class="hang">${chon('Nhóm', 'nhom', nhoms.map(y => [y, y]), x.nhom)}${o('Đơn vị bán lẻ', 'dvt', x.dvt, 'placeholder="chai, lon, kg"')}</div><div class="hang">${o('Đơn vị nhập', 'lon', x.lon, 'placeholder="két, thùng, cây"')}${o('Một đơn vị nhập có mấy đơn vị lẻ', 'qd', so1(x.qd), 'inputmode="decimal" placeholder="24"')}</div><div class="hang">${o('Tồn đầu kỳ (đơn vị lẻ)', 'tonDau', so1(x.tonDau), 'inputmode="decimal"')}${o('Giá nhập một đơn vị lẻ', 'gv', x.gv ? n(Math.round(x.gv)) : '', 'class="tien" inputmode="numeric"')}</div>` + o('Báo sắp hết khi còn', 'min', so1(x.min), 'inputmode="decimal"') + `<label class="tich"><input type="checkbox" name="kd" ${x.kd ? 'checked' : ''}> Không đếm tồn, chỉ ghi giá nhập (rau, gia vị)</label>`, {
    nut: chinh('Lưu'), gui: async f => {
      const ten = f.ten.trim(), qd = luong(f.qd); if (!ten || !f.dvt.trim()) return 'Nhập tên hàng và đơn vị bán lẻ.'; if (!!f.lon.trim() !== !!qd) return 'Đơn vị nhập và số quy đổi phải điền cả hai, hoặc để trống cả hai.';
      if (trungTen('hh', id, ten)) return 'Đã có mặt hàng tên này.';
      const gv = tien(f.gv); if (!await va('hh', id || maMoi('hh'), { ten, nhom: f.nhom, dvt: f.dvt.trim(), lon: f.lon.trim(), qd, min: luong(f.min), tonDau: luong(f.tonDau), gv: x.gv && gv === Math.round(x.gv) ? x.gv : gv, kd: !!f.kd })) return false; xong?.();
    }
  });
}
function suaMon(id) {
  const m = id ? lay('mon', id) : { nhom: UI.nhom || 'Đồ uống' }, hh = ds('hh'), nhoms = [...new Set(['Đồ uống', 'Thuốc lá', ...ds('mon').map(x => x.nhom)])].filter(Boolean);
  const dl = (t = {}) => `<div class="hang dl"><label>Trừ kho<select name="hh">${chonHang(t.hh, 'Không trừ')}</select></label><label>Số lượng mỗi phần<input name="sl" inputmode="decimal" value="${t.sl ? String(t.sl).replace('.', ',') : ''}" autocomplete="off"></label></div>`;
  const h = hop(id ? 'Sửa món' : 'Món mới', o('Tên món', 'ten', m.ten) + `<div class="hang">${chon('Nhóm', 'nhom', nhoms.map(x => [x, x]), m.nhom)}${oTien('Giá bán', 'gia', m.gia, 'placeholder="Để trống = nhập khi bán"')}</div><h3>Định lượng</h3>${hh.length ? `<div class="dls">${(dvt(m).length ? dvt(m) : [{}]).map(dl).join('')}</div><button type="button" data-them>+ Thêm nguyên liệu</button>` : '<p class="nho">Thêm mặt hàng ở mục Kho trước, rồi quay lại khai định lượng để tự trừ kho.</p>'}<label class="tich"><input type="checkbox" name="an" ${m.an ? 'checked' : ''}> Tạm ẩn, hết món</label>`, {
    nut: chinh('Lưu'), gui: async (f, h) => {
      if (!f.ten.trim()) return 'Nhập tên món.';
      if (ds('mon').some(x => x.id !== id && tim(x.ten || '') === tim(f.ten).trim())) return 'Đã có món tên này.';
      const tp = $$('.dl', h).map(x => ({ hh: $('[name=hh]', x).value, sl: luong($('[name=sl]', x).value) })); if (tp.some(t => !t.hh !== !t.sl)) return 'Định lượng cần đủ nguyên liệu và số lượng.';
      const moi = { ten: f.ten.trim(), nhom: f.nhom, gia: tien(f.gia) || null, an: !!f.an, tp: tp.filter(t => t.hh) }, p = {};
      for (const k in moi) if (JSON.stringify(moi[k]) !== JSON.stringify(m[k] ?? (k === 'an' ? false : k === 'tp' ? [] : null))) p[k] = moi[k];
      if (Object.keys(p).length && !await va('mon', id || maMoi('mon'), id ? p : moi)) return false; baoTin('Đã lưu món');
    }
  });
  const t = $('[data-them]', h); if (t) t.onclick = () => $('.dls', h).insertAdjacentHTML('beforeend', dl());
}
function hoiGia(m, k, x) {
  hop(e(m.ten), (m.ggc ? `<p class="nho">Thực đơn ghi: ${e(m.ggc)}</p>` : '') + `<div class="hang">${o('Số lượng', 'sl', x ? n(x.sl) : '1', 'inputmode="decimal"')}${o('Đơn giá (món tặng ghi 0)', 'gia', x ? n(x.gia) : m.gia ? n(m.gia) : '', 'class="tien" inputmode="numeric"')}</div>` + o('Ghi chú món', 'gc', x?.gc, 'placeholder="ít cay, không hành…"'), {
    nut: (x ? '<button type="button" class="mo" data-xoa>Bỏ món</button>' : '') + chinh(x ? 'Lưu' : 'Thêm vào đơn'), gui: f => {
      const sl = luong(f.sl), gia = tien(f.gia); if (!sl) return 'Nhập số lượng.'; if (!/\d/.test(f.gia)) return 'Nhập đơn giá. Món tặng thì ghi 0.';
      if (!x) { themDong(UI.ban, maMoi(m.id + '-'), { mon: m.id, ten: m.ten, gia, sl, gc: f.gc.trim() }); return; }
      doiMon(UI.ban, { [k]: { gia, gc: f.gc.trim(), ...(sl >= (x.bep || 0) ? { sl } : {}) } }); if (sl < (x.bep || 0)) giamSL(k, sl);
    }
  }).addEventListener('click', y => { if (y.target.closest('[data-xoa]')) { y.currentTarget.close(); giamSL(k, 0); } });
}
function traNo(c, id) {
  const k = lay(c, id), v = tinh()[c].get(id) || 0, K = c === 'kh'; let nhac = 0;
  hop((K ? 'Thu tiền ' : 'Trả tiền ') + e(k.ten), `<div class="tong"><span>${v < 0 ? 'Đang đưa dư' : 'Đang nợ'}</span><b>${d(Math.abs(v))}</b></div><div class="hang">${oTien('Số tiền', 'tien', Math.max(0, v))}${oCach(!K)}</div>` + oNgay() + o('Ghi chú', 'gc'), { nut: chinh('Lưu'), gui: async f => {
    const t = tien(f.tien); if (!t) return 'Nhập số tiền.';
    if (t > Math.max(0, v) && nhac !== t) { nhac = t; return `Số này nhiều hơn số đang nợ ${d(t - Math.max(0, v))}. Bấm Lưu lần nữa nếu đúng là đưa trước.`; }
    if (!await luu('tc', maMoi('tc'), { ts: lucNgay(f.ngay), loai: K ? 'thu' : 'chi', muc: K ? 'Thu nợ khách' : 'Trả nợ nhà cung cấp', tien: t, cach: f.cach, [c]: id, gc: f.gc })) return false;
    baoTin(v - t >= 0 ? 'Đã ghi, còn nợ ' + d(v - t) : 'Đã ghi, đang đưa dư ' + d(t - v));
  } });
}
const chotGan = () => { const c = ds('cq').sort((a, b) => b.ts - a.ts)[0]; return c ? `<p class="nho">Chốt tiền mặt gần nhất ${ngay(c.ts)} ${gio(c.ts)}: đếm được ${d(c.dem)}, ${c.lech ? (c.lech > 0 ? 'thừa ' : 'thiếu ') + d(Math.abs(c.lech)) : 'khớp sổ'}${c.gc ? ' (' + e(c.gc) + ')' : ''}.</p>` : ''; };
function chotQuy() {
  const q = quy(), h = hop('Chốt tiền mặt', `<div class="tong"><span>${q.chot ? `Lần chốt ${ngay(q.chot.ts)} ${gio(q.chot.ts)}` : 'Tiền đầu kỳ'}</span><b>${d(q.dau)}</b></div><div class="tong"><span>Thu tiền mặt từ đó</span><b>+${d(q.thu)}</b></div><div class="tong"><span>Chi tiền mặt từ đó</span><b>−${d(q.chi)}</b></div><div class="tong to"><span>Theo sổ phải có</span><b>${d(q.so)}</b></div>${o('Đếm thực tế trong két', 'dem', '', 'class="tien" inputmode="numeric"')}<p class="ket" data-o="l"></p>${o('Ghi chú', 'gc', '', 'placeholder="lý do thừa, thiếu"')}${q.chot ? '' : '<p class="nho">Đây là lần chốt đầu, số đếm được sẽ là mốc cho các lần sau.</p>'}`, {
    nut: chinh('Chốt'), gui: async f => { if (!/\d/.test(f.dem)) return 'Nhập số tiền đếm được.'; const v = tien(f.dem), l = v - quy().so; if (!await luu('cq', maMoi('cq'), { ts: Date.now(), so: v - l, dem: v, lech: l, gc: f.gc.trim() })) return false; baoTin('Đã chốt tiền mặt'); ve(); }
  });
  h.addEventListener('input', x => { if (x.target.name !== 'dem') return; const l = tien(x.target.value) - q.so; $('[data-o=l]', h).textContent = !x.target.value ? '' : l ? (l > 0 ? 'Thừa ' : 'Thiếu ') + d(Math.abs(l)) + ' so với sổ' : 'Khớp sổ'; });
}
const huyPhieu = (c, x, ten, canh) => hop('Hủy ' + ten, `<p>${canh}</p>` + o('Lý do', 'ly', '', 'required'), { nut: chinh('Hủy ' + ten, '', 'do'), gui: async f => { if (!f.ly.trim()) return 'Ghi lý do hủy.'; if (!await va(c, x, { huy: true, lyDo: f.ly.trim(), huyTs: Date.now() })) return false; baoTin('Đã hủy'); } });
const mocThe = l => l.length ? `<div class="ds">${l.sort((a, b) => b.ts - a.ts).slice(0, 60).map(x => `<div class="dong"><span><b>${e(x.t)}</b><small>${x.ts ? ngay(x.ts) + ' ' + gio(x.ts) : 'Đầu kỳ'}${x.p ? ' · ' + e(x.p) : ''}</small></span><span class="so"><b>${x.s}</b></span></div>`).join('')}</div>` : trong('Chưa có phát sinh');

const A = {
  man: x => { $('#them')?.close?.(); UI.man = x; ve(); scrollTo(0, 0); },
  menuThem: () => { const h = hop('Mục khác', `<div class="ds">${MUC.slice(4).map(([k, t]) => `<button type="button" class="dong" data-man="${k}" data-a="man" data-x="${k}"><span class="kem">${hinh(k)}<b>${t}</b></span></button>`).join('')}</div>`); h.id = 'them'; },
  khung: x => { UI.khung = x; ve(); }, nhom: x => { UI.nhom = x; ve(); }, tab: x => { const [a, b] = x.split('|'); UI.tab[a] = b; ve(); },
  ky: x => { UI.ky = x; if (x === 'tu' && !UI.tu) { UI.tu = ngayISO(Date.now() - 6 * 864e5); UI.den = ngayISO(Date.now()); } ve(); },
  moBan: x => { UI.ban = x; UI.khung = mon(lay('don', x)).length && innerWidth < 900 ? 'don' : 'mon'; UI.tim.mon = ''; ve(); },
  donLe: () => { const id = maMoi('le-'); UI.ban = id; UI.khung = 'mon'; ve(); },
  themMon: x => { if (!UI.ban) { UI.khung = 'ban'; ve(); return baoTin('Chọn bàn trước đã'); } const m = lay('mon', x); if (!m.gia) return hoiGia(m); themDong(UI.ban, x, { mon: x, ten: m.ten, gia: m.gia, sl: 1, gc: '' }); },
  tang: k => { const x = lay('don', UI.ban).items[k]; doiMon(UI.ban, { [k]: { sl: +(x.sl + 1).toFixed(3) } }); },
  bot: k => { const x = lay('don', UI.ban).items[k]; giamSL(k, Math.max(0, +(x.sl - 1).toFixed(3))); },
  suaDong: k => { const x = lay('don', UI.ban).items[k]; hoiGia({ ...(lay('mon', x.mon) || {}), ten: x.ten }, k, x); },
  khachDon: () => { const id = UI.ban; if (!mon(lay('don', id)).length) return baoTin('Gọi món trước đã'); chonKhach(k => va('don', id, { kh: k })); },
  ghiChu: () => { const id = UI.ban; if (!mon(lay('don', id)).length) return baoTin('Gọi món trước đã'); hop('Ghi chú ' + e(tenBan(id)), o('Ghi chú', 'gc', lay('don', id).gc), { nut: chinh('Lưu'), gui: async f => await va('don', id, { gc: f.gc.trim() }) }); },
  baoBep: () => { const p = {}; mon(lay('don', UI.ban)).forEach(x => { if (x.sl > (x.bep || 0)) p[x.k] = { bep: x.sl, tb: (x.bep || 0) > (x.xong || 0) ? x.tb : Date.now() }; }); if (Object.keys(p).length) { doiMon(UI.ban, p); baoTin('Đã báo bếp'); } },
  xongMon: x => { const [id, k] = x.split('|'); doiMon(id, { [k]: { xong: lay('don', id).items[k].bep } }); },
  xongBan: id => { const p = {}; const t = UI.tab.bep; mon(lay('don', id)).forEach(x => { if (t === 'tat' || oQuay(x) === (t === 'quay')) p[x.k] = { xong: x.bep || 0 }; }); doiMon(id, p); },
  tamTinh: () => xemPhieu({ ...lay('don', UI.ban), ban: UI.ban }, 'tam'), thanhToan,
  huyDon: () => { const id = UI.ban, x = lay('don', id), m = mon(x); hop('Hủy đơn ' + e(tenBan(id)), `<p>Đơn ${d(tong(x))} sẽ không tính vào doanh thu, vẫn lưu lại ở mục Hóa đơn là "Đã hủy".</p>` + o('Lý do', 'ly'), { nut: chinh('Hủy đơn', '', 'do'), gui: async f => { if (!f.ly.trim()) return 'Ghi lý do hủy.'; const t = tong(x); if (!await luu('hd', x.uid, { so: soPhieu('HD'), ts: Date.now(), mo: x.mo, ban: tenBan(id), items: m.map(y => ({ mon: y.mon, ten: y.ten, gia: y.gia, sl: y.sl, gc: y.gc || '' })), tam: t, giam: 0, phaiTra: t, tm: 0, ck: 0, no: 0, kh: x.kh || '', huyMon: Object.values(x.huyMon || {}), tru: [], huy: true, lyDo: f.ly.trim() })) return false; await bo('don', id); UI.ban = ''; UI.khung = 'ban'; ve(); } }); },
  chuyen: () => {
    const tu = UI.ban, h = hop('Chuyển ' + e(tenBan(tu)) + ' sang', `<p class="nho">Chọn bàn trống để chuyển, chọn bàn đang có khách để gộp.</p><div class="luoi-ban">${dsBan().filter(b => b.id !== tu).map(b => { const t = tong(lay('don', b.id)); return `<button type="button" class="o-ban ${t ? 'co' : ''}" data-toi="${b.id}"><small>${t ? 'Gộp vào' : 'Trống'}</small><b>${e(b.ten.replace('Bàn ', ''))}</b><span>${t ? n(t) : ''}</span></button>`; }).join('')}</div>`, { rong: 1 });
    h.addEventListener('click', async x => {
      const b = x.target.closest('[data-toi]'); if (!b) return; h.close();
      const toi = b.dataset.toi, a = lay('don', tu), c = lay('don', toi), sach = { ...a, ban: toi, tenLe: '' };
      if (!await luu('don', toi, mon(c).length ? { ...c, items: gop(c.items, Object.fromEntries(mon(a).map(({ k, ...y }) => [k, y]))), kh: c.kh || a.kh || '', gc: [c.gc, a.gc].filter(Boolean).join('; '), huyMon: { ...(c.huyMon || {}), ...(a.huyMon || {}) } } : sach)) return;
      await bo('don', tu); UI.ban = toi; ve(); baoTin('Đã chuyển sang ' + tenBan(toi));
    });
  },
  tach: () => {
    const tu = UI.ban, m = mon(lay('don', tu)), lay_ = Object.fromEntries(m.map(x => [x.k, 0]));
    const h = hop('Tách món từ ' + e(tenBan(tu)), `<div class="ds">${m.map(x => `<div class="mon-dong"><span class="mon-ten"><b>${e(x.ten)}</b><small>đang có ${n(x.sl)}</small></span><div class="tang"><button type="button" data-t="${e(x.k)}" data-v="-1" aria-label="Bớt">−</button><span>0</span><button type="button" data-t="${e(x.k)}" data-v="1" aria-label="Thêm">+</button></div></div>`).join('')}</div>` + chon('Chuyển phần này sang', 'toi', [['', 'Tính tiền riêng ngay'], ...dsBan().filter(b => b.id !== tu).map(b => [b.id, b.ten + (tong(lay('don', b.id)) ? ' (đang có khách)' : '')])]), {
      nut: chinh('Tách'), async gui(f) {
        const lh = {}, bt = {};
        mon(lay('don', tu)).forEach(({ k, ...x }) => { const s = Math.min(lay_[k] || 0, x.sl); if (!s) return; const b = Math.min(s, x.bep || 0), g = Math.min(b, x.xong || 0); lh[k] = { ...x, sl: s, bep: b, xong: g }; bt[k] = { sl: +(x.sl - s).toFixed(3), bep: (x.bep || 0) - b, xong: (x.xong || 0) - g }; });
        if (!Object.keys(lh).length) return 'Bấm + để chọn món cần tách.';
        const toi = f.toi || maMoi('le-'), c = lay('don', toi);
        if (!await luu('don', toi, mon(c).length ? { ...c, items: gop(c.items, lh) } : donMoi(toi, lh, { tenLe: f.toi ? '' : 'Tách từ ' + tenBan(tu) }))) return false;
        await doiMon(tu, bt); if (!mon(lay('don', tu)).length) await bo('don', tu);
        UI.ban = toi; UI.khung = 'don'; ve(); if (!f.toi) setTimeout(thanhToan);
      }
    });
    h.addEventListener('click', x => { const b = x.target.closest('[data-t]'); if (!b) return; const k = b.dataset.t, mx = m.find(y => y.k === k).sl; lay_[k] = Math.max(0, Math.min(mx, lay_[k] + +b.dataset.v)); b.parentNode.children[1].textContent = n(lay_[k]); });
  },
  inThu: () => hop('Máy in bill 80mm', `<div class="giay">${phieuThu()}</div><p class="nho">Làm trên máy tính Windows đã cài máy in. ${window.claude?.use ? 'Bấm nút dưới, mở tệp vừa tải, cửa sổ in tự hiện.' : 'Bấm nút dưới, cửa sổ in tự hiện.'} Chọn đúng máy in bill, khổ giấy 80mm, lề Không có, tỷ lệ 100, bỏ tích Đầu trang và chân trang.</p>`, { nut: '<button type="button" class="chinh" data-in>In thử</button>' }).addEventListener('click', x => { if (x.target.closest('[data-in]')) inPhieu(phieuThu(), 'in-thu'); }),
  dangXuat: () => xacNhan('Đăng xuất khỏi máy này?', 'Lần sau vào phải nhập lại mật khẩu.', 'Đăng xuất', async () => { if (!await dangXuat()) baoTin('Còn phiếu chưa gửi lên được. Có mạng rồi hãy đăng xuất', 1); }),
  themNV: () => hop('Thêm nhân viên', o('Tên', 'ten') + o('Tên đăng nhập', 'dn', '', 'autocapitalize="none" placeholder="viết liền không dấu, ví dụ hoa"') + o('Mật khẩu, ít nhất 6 ký tự', 'mk', '', 'minlength="6"') + chon('Quyền', 'vai', [['nv', 'Phục vụ: gọi món, báo bếp'], ['chu', 'Quản lý: thấy và làm được mọi thứ']]), { nut: chinh('Thêm'), gui: async f => { if (!f.ten.trim()) return 'Nhập tên.'; if (!/^[a-z0-9.]{2,20}$/.test(f.dn.trim().toLowerCase())) return 'Tên đăng nhập viết liền không dấu, từ 2 đến 20 ký tự.'; const l = await themNhanVien(f.ten.trim(), f.dn.trim().toLowerCase(), f.mk, f.vai); if (l) return l; NV = null; baoTin('Đã thêm ' + f.ten.trim()); ve(); } }),
  khoaNV: id => { const x = NV.find(y => y.id === id); xacNhan((x.khoa ? 'Mở lại ' : 'Khóa ') + e(x.ten) + '?', x.khoa ? 'Người này đăng nhập lại được.' : 'Người này không xem và không ghi được gì nữa, kể cả đang mở máy.', x.khoa ? 'Mở lại' : 'Khóa', async () => { if (!await thu(khoaNhanVien(id, !x.khoa))) return false; NV = null; ve(); }); },
  chotQuy, demKho: x => { UI.demKho = x; ve(); },
  nhapHang: phieuNhap, suaHang: x => suaHang(x), suaMon: x => suaMon(x),
  theKho: id => {
    const h = lay('hh', id); if (!h) return; const l = [];
    ds('pn').forEach(p => !p.huy && p.items.forEach(t => t.hh === id && l.push({ ts: p.ts, t: 'Nhập hàng', p: lay('ncc', p.ncc)?.ten || 'Mua lẻ', s: '+' + doiDV(h, t.sl) })));
    ds('hd').forEach(p => !p.huy && (p.tru || []).forEach(t => t.hh === id && l.push({ ts: p.ts, t: 'Bán ' + p.ban, p: p.so, s: '−' + doiDV(h, t.sl) })));
    ds('kk').forEach(k => k.hh === id && l.push({ ts: k.ts, t: k.gc || 'Kiểm kho', s: (k.lech > 0 ? '+' : '−') + doiDV(h, Math.abs(k.lech)) }));
    if (h.tonDau) l.push({ ts: h.ngayDau ? new Date(h.ngayDau + 'T12:00').getTime() : 0, t: 'Tồn đầu kỳ', p: 'chép từ sổ cũ', s: doiDV(h, h.tonDau) });
    hop(e(h.ten), `<div class="tong to"><span>Đang tồn</span><b>${doiDV(h, tinh().ton.get(id))}</b></div>${h.qd > 1 ? `<p class="nho">1 ${e(h.lon)} = ${n(h.qd)} ${e(h.dvt)}</p>` : ''}${h.gc ? `<p class="nho">${e(h.gc)}</p>` : ''}` + mocThe(l), { nut: `${nut('suaHang', 'Sửa mặt hàng', id)}${nut('haoHut', 'Ghi hao hụt', id)}` });
  },
  haoHut: id => { const h = lay('hh', id); hop('Hao hụt ' + e(h.ten), o(`Số lượng mất, hỏng (${e(h.dvt)})`, 'sl', '', 'inputmode="decimal"') + o('Lý do', 'gc', '', 'placeholder="hỏng, vỡ, rơi…"'), { nut: chinh('Lưu'), gui: async f => { const s = luong(f.sl); if (!s) return 'Nhập số lượng.'; if (!await luu('kk', maMoi('kk'), { ts: Date.now(), hh: id, lech: -s, gc: 'Hao hụt' + (f.gc ? ': ' + f.gc : '') })) return false; baoTin('Đã ghi hao hụt'); } }); },
  kiemKho: () => {
    const l = ds('hh').filter(dem).sort((a, b) => (a.nhom || '').localeCompare(b.nhom || '', 'vi') || a.ten.localeCompare(b.ten, 'vi')); if (!l.length) return baoTin('Chưa có mặt hàng nào');
    const so1 = s => { s = String(s || '').trim(); return !s ? 0 : /^\d+([.,]\d+)?$/.test(s) ? parseFloat(s.replace(',', '.')) : NaN; };
    hop('Kiểm kho', `<p class="nho">Để trống mặt hàng chưa đếm. Hết sạch thì ghi 0.</p>` + l.map(h => `<div class="kiem"><span>${e(h.ten)}<small>Trên sổ: ${doiDV(h, tinh().ton.get(h.id))}</small></span>${h.qd > 1 ? `<input name="${h.id}~l" inputmode="decimal" placeholder="${e(h.lon)}" aria-label="${e(h.ten)}, số ${e(h.lon)}" autocomplete="off">` : ''}<input name="${h.id}" inputmode="decimal" placeholder="${e(h.dvt)}" aria-label="${e(h.ten)}, số ${e(h.dvt)}" autocomplete="off"></div>`).join(''), { nut: chinh('Ghi chênh lệch'), gui: async f => {
      const dm = []; for (const h of l) { const a = f[h.id + '~l'], b = f[h.id]; if (!(a || '').trim() && !(b || '').trim()) continue; const v = so1(a) * (h.qd || 0) + so1(b); if (!(v >= 0)) return `Số đếm ${e(h.ten)} chưa đúng.`; dm.push([h, v]); }
      if (!dm.length) return 'Chưa nhập số đếm nào.'; let c = 0;
      for (const [h, v] of dm) { const lech = +(v - (tinh().ton.get(h.id) || 0)).toFixed(3); if (!lech) continue; if (!await luu('kk', maMoi('kk'), { ts: Date.now(), hh: h.id, lech, gc: 'Kiểm kho' })) return false; c++; }
      baoTin(c ? `Đã chỉnh ${c} mặt hàng` : 'Khớp sổ, không cần chỉnh');
    } });
  },
  xemPN: id => { const p = lay('pn', id); hop('Phiếu nhập ' + e(p.so), `<p>${e(lay('ncc', p.ncc)?.ten || 'Mua lẻ')} · ${ngay(p.ts)} ${gio(p.ts)}${p.huy ? ' · <b>Đã hủy: ' + e(p.lyDo) + '</b>' : ''}</p><div class="ds">${p.items.map(t => `<div class="dong"><span><b>${e(lay('hh', t.hh)?.ten)}</b><small>${t.dv ? `${n(t.slN)} ${e(t.dv)} × ${d(t.giaN)}` : `${n(t.sl)} ${e(lay('hh', t.hh)?.dvt)} × ${d(t.gia)}`}</small></span><span class="so"><b>${d(ttDong(t))}</b></span></div>`).join('')}</div><div class="tong to"><span>Tổng</span><b>${d(p.tong)}</b></div><p>Đã trả ${d(p.tra)}, ${p.no < 0 ? `trong đó ${d(-p.no)} trừ vào nợ cũ` : 'còn nợ ' + d(p.no)}.</p>${p.gc ? `<p class="nho">${e(p.gc)}</p>` : ''}`, { nut: p.huy ? '' : nut('huyPN', 'Hủy phiếu nhập', id, 'mo') }); },
  huyPN: id => { $$('dialog').at(-1).close(); huyPhieu('pn', id, 'phiếu nhập', 'Hàng sẽ được trừ lại khỏi kho, khoản trả và nợ của phiếu này không còn tính.'); },
  xemHD: id => { const h = lay('hd', id); xemPhieu(h, 'hd', h.huy ? `<span class="nho">Lý do hủy: ${e(h.lyDo)}</span>` : nut('huyHD', 'Hủy hóa đơn', id, 'mo')); },
  huyHD: id => { $$('dialog').at(-1).close(); huyPhieu('hd', id, 'hóa đơn', 'Doanh thu, công nợ và hàng đã trừ kho của hóa đơn này sẽ được hoàn lại.'); },
  xemTC: id => { const t = lay('tc', id); hop(t.loai === 'thu' ? 'Phiếu thu' : 'Phiếu chi', `<div class="tong to"><span>${e(t.muc)}</span><b>${d(t.tien)}</b></div><p>${ngay(t.ts)} ${gio(t.ts)} · ${TEN_CACH[t.cach] || 'Tiền mặt'}${t.gc ? ' · ' + e(t.gc) : ''}</p>`, { nut: nut('huyTC', 'Hủy phiếu', id, 'mo') }); },
  huyTC: id => { $$('dialog').at(-1).close(); huyPhieu('tc', id, 'phiếu', 'Khoản này sẽ không còn tính vào thu chi và công nợ.'); },
  phieu: loai => hop(loai === 'thu' ? 'Phiếu thu' : 'Phiếu chi', chon('Khoản', 'muc', (loai === 'thu' ? ['Thu khác', 'Khách đặt cọc', 'Chủ góp tiền'] : ['Lương nhân viên', 'Thưởng, phụ cấp, cơm nhân viên', 'Thuê mặt bằng', 'Điện, nước', 'Internet, điện thoại', 'Gas, than, đá viên', 'Vật dụng tiêu hao', 'Sửa chữa, bảo trì', 'Vệ sinh, phí rác, lệ phí', 'Quảng cáo', 'Mua tài sản cố định', 'Vận chuyển', 'Trả lại tiền cọc', 'Chủ rút tiền', 'Chi khác']).map(x => [x, x])) + `<div class="hang">${oTien('Số tiền', 'tien', 0)}${oCach(loai === 'chi')}</div>` + oNgay() + o('Ghi chú', 'gc') + `<p class="nho">${loai === 'thu' ? 'Thu nợ khách' : 'Trả nợ nhà cung cấp'} thì vào mục Công nợ để trừ đúng người.</p>`, { nut: chinh('Lưu'), gui: async f => { const t = tien(f.tien); if (!t) return 'Nhập số tiền.'; if (!await luu('tc', maMoi('tc'), { ts: lucNgay(f.ngay), loai, muc: f.muc, tien: t, cach: f.cach, gc: f.gc })) return false; baoTin('Đã lưu phiếu'); } }),
  suaDoiTac: x => suaDoiTac(...x.split('|')),
  doiTac: x => {
    const [c, id] = x.split('|'), k = lay(c, id), v = tinh()[c].get(id) || 0, l = [], K = c === 'kh';
    
    ds(K ? 'hd' : 'pn').forEach(h => h[c] === id && !h.huy && l.push({ ts: h.ts, t: (K ? h.ban : 'Nhập hàng') + ' · ' + d(K ? h.phaiTra : h.tong), p: h.so, s: h.no > 0 ? '+' + d(h.no) : h.no < 0 ? '−' + d(-h.no) : 'trả đủ' }));
    ds('tc').forEach(t => t[c] === id && !t.huy && l.push({ ts: t.ts, t: t.muc, p: t.gc, s: '−' + d(t.tien) }));
    const cu = k.cu || [], mua = ds(K ? 'hd' : 'pn').filter(h => h[c] === id && !h.huy).length;
    hop(e(k.ten), `<div class="tong to"><span>${v < 0 ? 'Đang đưa dư' : K ? 'Khách còn nợ' : 'Quán còn nợ'}</span><b>${d(Math.abs(v))}</b></div><p class="nho">${e([k.hang, k.sdt, k.gc].filter(Boolean).join(' · '))}${k.hang || k.sdt || k.gc ? ' · ' : ''}${mua} lần ${K ? 'mua' : 'nhập'} từ khi dùng phần mềm</p>${l.length || !(cu.length || k.noDau) ? mocThe(l) : ''}${cu.length || k.noDau ? `<h3>Sổ cũ mang sang: ${k.noDau < 0 ? 'đưa dư ' : ''}${d(Math.abs(k.noDau || 0))}</h3>` : ''}${cu.length ? `<div class="ds">${cu.map(y => `<div class="dong"><span><b>${y.n ? ngayVN(y.n) : 'Không ghi ngày'}</b><small>${e(y.g || '')}</small></span><span class="so"><b>${y.t ? '+' + d(y.t) : ''}</b><small>${y.r ? 'đã trả ' + d(y.r) : 'chưa trả'}</small></span></div>`).join('')}</div>` : ''}`, { nut: nut('suaDoiTac', 'Sửa', x) + nut('traNo', K ? (v > 0 ? 'Thu nợ' : 'Thu trước') : v > 0 ? 'Trả nợ' : 'Trả trước', x, v > 0 ? 'chinh' : '') });
  },
  traNo: x => { $$('dialog').at(-1).close(); traNo(...x.split('|')); },
  suaQuan: () => { const c = cfg(); hop('Thông tin trên phiếu', o('Tên quán', 'ten', c.ten) + o('Địa chỉ', 'dc', c.dc) + o('Điện thoại', 'sdt', c.sdt) + o('Lời cảm ơn', 'loi', c.loi), { nut: chinh('Lưu'), gui: f => va('cfg', 'quan', f) }); },
  suaNH: () => { const c = cfg(); hop('Tài khoản nhận tiền', chon('Ngân hàng', 'nh', [['', 'Chọn ngân hàng'], ...NGAN_HANG], c.nh) + o('Số tài khoản', 'stk', c.stk, 'inputmode="numeric"') + o('Tên chủ tài khoản', 'chu', c.chu) + '<p class="nho">Lưu xong, quét thử mã bằng điện thoại và kiểm tra đúng tên chủ tài khoản trước khi dùng cho khách.</p>', { nut: chinh('Lưu'), gui: f => { const s = f.stk.replace(/\s/g, ''); if (s && (!f.nh || !/^[A-Za-z0-9]{4,19}$/.test(s))) return 'Chọn ngân hàng và xem lại số tài khoản.'; return va('cfg', 'quan', { nh: f.nh, stk: s, chu: f.chu.trim() }); } }); },
  suaKhu: i => { const c = cfg(), k = i === '' ? { ten: '', ky: '', so: '' } : c.khu[i]; hop(i === '' ? 'Khu vực mới' : 'Sửa khu vực', o('Tên khu', 'ten', k.ten, 'placeholder="Tầng 1, sân vườn, phòng VIP…"') + `<div class="hang">${o('Ký hiệu bàn', 'ky', k.ky, 'maxlength="4" placeholder="A"')}${o('Số bàn', 'so', k.so, 'inputmode="numeric"')}</div>`, { nut: chinh('Lưu'), gui: f => { const s = parseInt(f.so); if (!f.ten.trim() || !(s >= 0 && s <= 100)) return 'Nhập tên khu và số bàn từ 0 đến 100.'; const m = { id: k.id || maMoi('k'), ten: f.ten.trim(), ky: f.ky.trim(), so: s }, l = i === '' ? [...c.khu, m] : c.khu.map((y, j) => j === +i ? m : y); return va('cfg', 'quan', { khu: l.filter(y => y.so) }); } }); },
  batMau: async () => { if (bang('hd').size) return baoTin('Sổ đã có hóa đơn, không bật mẫu được', 1); await va('cfg', 'quan', { mau: Date.now() }); baoTin('Đã bật dữ liệu mẫu'); },
  xoaMau: () => xacNhan('Xóa dữ liệu mẫu?', 'Mọi hóa đơn, khách, kho, thu chi đang thấy đều bị xóa, gồm cả những gì bạn bấm thử. Thông tin quán, số bàn và giá món đã sửa được giữ lại. Không lấy lại được.', 'Xóa mẫu', async () => { for (const c of COT) if (c !== 'cfg' && c !== 'mon') for (const [i, x] of [...KHO[c]]) if (x.mau && !await thu(xoaTho(c, i))) return false; await va('cfg', 'quan', { mau: 0 }); UI.ban = ''; UI.khung = 'ban'; UI.man = 'ban'; ve(); baoTin('Sổ đã trống, sẵn sàng dùng'); }),
  saoLuu: () => taiTep(`sao-luu-phu-cuong-${ngayISO(Date.now())}.json`, JSON.stringify(Object.fromEntries(COT.map(c => [c, Object.fromEntries(KHO[c])])))),
  khoiPhuc: () => { const i = document.createElement('input'); i.type = 'file'; i.accept = '.json'; i.onchange = async () => napSaoLuu(await i.files[0].text()); i.click(); },
  danSaoLuu: () => {
    hop('Dán nội dung sao lưu', `<label>Nội dung<textarea name="nd" rows="8" spellcheck="false" autocomplete="off"></textarea></label><p class="nho" id="ma-dan">0 ký tự</p>`, { nut: chinh('Khôi phục'), gui: f => napSaoLuu(f.nd) });
    const o = $('textarea[name=nd]'); o.oninput = () => { $('#ma-dan').textContent = o.value.length + ' ký tự, mã ' + maKiem(o.value); };
  },
  xuatExcel: x => {
    const [a, b] = x === 'tat' ? [0, Infinity] : ky(), T = tinh(), tr = h => h.ts >= a && h.ts < b, tg = t => ngayISO(t) + ' ' + gio(t);
    const H = ds('hd').filter(tr).sort((p, q) => p.ts - q.ts), cotTong = (hang, c, k) => { const v = cong(hang.slice(1), h => typeof h[c] === 'number' ? h[c] : 0); return { ct: `SUM(${k}2:${k}${Math.max(2, hang.length)})`, so: v }; };
    const hd = [['Số phiếu', 'Thời gian', 'Bàn', 'Khách', 'Tiền món', 'Giảm giá', 'Phải trả', 'Tiền mặt', 'Chuyển khoản', 'Còn nợ', 'Trạng thái'], ...H.filter(h => !h.huy).map(h => [h.so, tg(h.ts), h.ban, lay('kh', h.kh)?.ten || '', h.tam, h.giam, h.phaiTra, h.tm, h.ck, h.no, 'Xong'])];
    hd.push(['Tổng', '', '', '', ...['E', 'F', 'G', 'H', 'I', 'J'].map((k, i) => cotTong(hd, 4 + i, k)), '']);
    const ct = [['Số phiếu', 'Thời gian', 'Món', 'Số lượng', 'Đơn giá', 'Thành tiền']]; H.filter(h => !h.huy).forEach(h => h.items.forEach(m => { const r = ct.length + 1; ct.push([h.so, tg(h.ts), m.ten, m.sl, m.gia, { ct: `D${r}*E${r}`, so: Math.round(m.sl * m.gia) }]); }));
    const huy = [['Số phiếu', 'Thời gian', 'Bàn', 'Giá trị', 'Lý do'], ...H.filter(h => h.huy).map(h => [h.so, tg(h.ts), h.ban, h.phaiTra, h.lyDo || ''])];
    const no = c => { const l = [['Tên', 'Điện thoại', c === 'kh' ? 'Ghi chú' : 'Mặt hàng, ghi chú', 'Còn nợ (âm là đưa dư)'], ...ds(c).map(k => [k.ten, k.sdt || '', [k.hang, k.gc].filter(Boolean).join(' · '), Math.round(T[c].get(k.id) || 0)])]; l.push(['Tổng', '', '', cotTong(l, 3, 'D')]); return l; };
    const kho = [['Mặt hàng', 'Đơn vị', 'Tồn', 'Giá nhập bình quân', 'Trị giá', 'Mức báo hết', 'Quy đổi', 'Nhóm']]; ds('hh').filter(dem).forEach(h => { const r = kho.length + 1, t = +(T.ton.get(h.id) || 0).toFixed(3), v = Math.round(T.von.get(h.id) || 0); kho.push([h.ten, h.dvt, t, v, { ct: `C${r}*D${r}`, so: t * v }, h.min || 0, doiDV(h, t), h.nhom || '']); });
    const cu = [UI.ky, UI.tu, UI.den]; if (x === 'tat') { UI.ky = 'tu'; UI.tu = '2000-01-01'; UI.den = '2100-01-01'; } const s = so(); [UI.ky, UI.tu, UI.den] = cu;
    const tc = [['Thời gian', 'Khoản', 'Hình thức', 'Thu', 'Chi', 'Ghi chú'], ...s.dong.sort((p, q) => p.ts - q.ts).map(y => [tg(y.ts), y.ten, TEN_CACH[y.cach] || 'Tiền mặt', y.v > 0 ? y.v : 0, y.v < 0 ? -y.v : 0, y.gc || ''])];
    tc.push(['Tổng', '', '', cotTong(tc, 3, 'D'), cotTong(tc, 4, 'E'), '']);
    taiTep(`so-ban-hang-${cfg().mau ? 'MAU-' : ''}${ngayISO(Date.now())}.xlsx`, tepExcel([{ ten: 'Hóa đơn', cot: [18, 17, 12, 20, 14, 12, 14, 14, 14, 14, 12], hang: hd }, { ten: 'Món đã bán', cot: [18, 17, 30, 10, 14, 14], hang: ct }, { ten: 'Hóa đơn hủy', cot: [18, 17, 12, 14, 30], hang: huy }, { ten: 'Khách nợ', cot: [26, 16, 28, 16], hang: no('kh') }, { ten: 'Nợ nhà cung cấp', cot: [26, 16, 28, 16], hang: no('ncc') }, { ten: 'Tồn kho', cot: [28, 10, 10, 18, 16, 14, 18, 18], hang: kho }, { ten: 'Thu chi', cot: [17, 34, 15, 14, 14, 28], hang: tc }]));
  }
};
document.addEventListener('click', x => { const b = x.target.closest('[data-a]'); if (b && !b.disabled) A[b.dataset.a]?.(b.dataset.x ?? ''); });
document.addEventListener('input', x => {
  const t = x.target;
  if (t.classList.contains('tien')) { const v = tien(t.value), giuK = /k$/i.test(t.value.trim()); if (giuK || /^[\d.\s]*$/.test(t.value)) t.value = t.value.trim() === '' ? '' : n(v); else if (t.classList.contains('am') && /^\s*[-−][\d.\s]+$/.test(t.value)) t.value = '-' + n(v); }
  if (t.dataset.tim) { UI.tim[t.dataset.k] = t.value; const g = $(`[data-ds="${t.dataset.tim}"]`); if (g) g.innerHTML = DS[t.dataset.tim](); }
}, true);
document.addEventListener('change', x => { const k = x.target.dataset?.ngay; if (k) { UI[k] = x.target.value; if (UI.tu && UI.den) { x.target.blur(); ve(); } } });
document.addEventListener('keydown', x => { if (UI.man !== 'ban' || $('dialog')) return; const v = { F1: () => { UI.khung = 'mon'; ve(); $('#tim-mon')?.focus(); }, F3: () => $('[data-a=tamTinh]:not(:disabled)')?.click(), F4: () => $('[data-a=thanhToan]:not(:disabled)')?.click(), F9: () => $('[data-a=baoBep]:not(:disabled)')?.click() }[x.key]; if (v) { x.preventDefault(); v(); } });
const goi = $('#goi'), hienGoi = x => { const c = x.target.closest?.('[data-goi]'); if (!c) return goi.hidden = true; goi.textContent = c.dataset.goi; goi.hidden = false; const r = c.getBoundingClientRect(); goi.style.left = Math.max(8, Math.min(innerWidth - goi.offsetWidth - 8, r.left + r.width / 2 - goi.offsetWidth / 2)) + 'px'; goi.style.top = r.top - 34 + 'px'; };
for (const s of ['pointerover', 'focusin', 'click']) document.addEventListener(s, hienGoi);

const veMuc = () => { const M = MUC.filter(([k]) => laChu() || k === 'ban' || k === 'bep');
$('#ray').innerHTML = M.map(([k, t]) => `<button type="button" data-man="${k}" data-a="man" data-x="${k}">${hinh(k)}<span>${t}</span>${k === 'bep' ? '<i class="cham"></i>' : ''}</button>`).join('');
$('#day').innerHTML = M.slice(0, 4).map(([k, t]) => `<button type="button" data-man="${k}" data-a="man" data-x="${k}">${hinh(k)}<span>${t}</span>${k === 'bep' ? '<i class="cham"></i>' : ''}</button>`).join('') + (laChu() ? `<button type="button" data-a="menuThem">${hinh('them')}<span>Mục khác</span></button>` : `<button type="button" data-a="dangXuat">${hinh('no')}<span>Đăng xuất</span></button>`); };
if (!RIENG) veMuc();
document.head.insertAdjacentHTML('beforeend', `<style>${CSS_PHIEU}</style>`);
moSo(doi, trangThai).then(() => { if (RIENG) veMuc(); sanSang = true; doi(); ve(); if (cheDo !== 'chung' && !RIENG) $$('.tt-luu').forEach(o => o.textContent = cheDo === 'may' ? 'Lưu trên máy này' : 'Không lưu được trên máy này'); setInterval(() => { if (UI.man === 'ban' && UI.khung === 'ban' || UI.man === 'bep') lamMoi(); }, 30000); });
