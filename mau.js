// Dữ liệu MẪU để xem thử. Tên món và giá món ăn lấy từ thực đơn thật; khách, nhà cung cấp,
// hàng kho, giá nhập, đồ uống và số lượng bán đều là số bịa, luôn ghi chữ "mẫu".
function taoMau(moc, monGoc) {
  let s = 20261230;
  const rd = () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const so = (a, b) => a + Math.floor(rd() * (b - a + 1)), mot = a => a[Math.floor(rd() * a.length)];
  const R = Object.fromEntries(COT.map(c => [c, new Map()]));
  const them = (c, id, o) => R[c].set(id, { ...o, mau: true });
  const id = ten => [...monGoc].find(([, m]) => m.ten === ten)?.[0];

  const HH = [['h1','Bia lon (mẫu)','lon',11000,48],['h2','Nước ngọt lon (mẫu)','lon',8000,24],['h3','Ếch làm sạch (mẫu)','kg',120000,3],['h4','Gà ta (mẫu)','kg',110000,5],['h5','Cá lăng (mẫu)','kg',95000,4]];
  HH.forEach(([i, ten, dvt, , min]) => them('hh', i, { ten, dvt, tonDau: 0, min, nhom: dvt === 'lon' ? 'Đồ uống' : 'Thực phẩm chính', ...(dvt === 'lon' ? { lon: 'thùng', qd: 24 } : {}) }));
  them('mon', 'u1', { ten: 'Bia lon (mẫu)', nhom: 'Đồ uống', sub: '', gia: 18000, tp: [{ hh: 'h1', sl: 1 }] });
  them('mon', 'u2', { ten: 'Nước ngọt lon (mẫu)', nhom: 'Đồ uống', sub: '', gia: 15000, tp: [{ hh: 'h2', sl: 1 }] });
  for (const [ten, h, sl] of [['Ếch rang muối','h3',.5],['Ếch chiên mắm','h3',.5],['Gà rang muối','h4',.7],['Gà chiên mắm','h4',.7],['Cá lăng rang muối','h5',.6]])
    if (id(ten)) them('mon', id(ten), { tp: [{ hh: h, sl }] });

  them('kh', 'k1', { ten: 'Khách mẫu 1', sdt: '', gc: 'Khách quen', noDau: 0 });
  them('kh', 'k2', { ten: 'Khách mẫu 2', sdt: '', gc: 'Công ty, hay đặt tiệc', noDau: 500000 });
  them('kh', 'k3', { ten: 'Khách mẫu 3', sdt: '', gc: '', noDau: 0 });
  them('ncc', 'n1', { ten: 'Đại lý bia mẫu', sdt: '', gc: '', noDau: 0 });
  them('ncc', 'n2', { ten: 'Hàng cá, gà mẫu', sdt: '', gc: '', noDau: 0 });

  const ngay = (lui, g, p) => { const d = new Date(moc); d.setDate(d.getDate() - lui); d.setHours(g, p, so(0, 59), 0); return d.getTime(); };
  const nhap = (i, lui, ncc, ds, tra) => {
    const items = ds.map(([hh, sl]) => ({ hh, sl, gia: HH.find(h => h[0] === hh)[3] }));
    const tong = items.reduce((t, x) => t + x.sl * x.gia, 0), t = Math.round(tong * tra / 1000) * 1000;
    them('pn', i, { so: 'PN-MAU-' + i.slice(1), ts: ngay(lui, 8, 15), ncc, items, tong, tra: t, no: tong - t, cach: 'tm', gc: '' });
  };
  nhap('p1', 13, 'n1', [['h1', 480], ['h2', 120]], 1);
  nhap('p2', 13, 'n2', [['h3', 12], ['h4', 15], ['h5', 12]], 1);
  nhap('p3', 6, 'n1', [['h1', 360], ['h2', 72]], .5);
  nhap('p4', 5, 'n2', [['h3', 10], ['h4', 14], ['h5', 9]], .6);

  const coGia = [...monGoc].filter(([, m]) => m.gia);
  const hayBan = ['Ếch rang muối','Gà rang muối','Cá lăng rang muối','Lẩu cá ngạnh sông Mã','Nộm bò hoa chuối','Khoai tây chiên','Rau muống luộc / xào','Dạ dày hầm tiêu','Lươn xào sả ớt','Gà chiên mắm'].map(t => coGia.find(([, m]) => m.ten === t)).filter(Boolean);
  const tp = mid => (R.mon.get(mid) || {}).tp || [];
  const dong = khach => {
    const ds = new Map();
    for (let i = 0, n = so(2, 4); i < n; i++) { const [mid, m] = rd() < .65 ? mot(hayBan) : mot(coGia); ds.set(mid, { mon: mid, ten: m.ten, gia: m.gia, sl: 1, gc: '' }); }
    ds.set('u1', { mon: 'u1', ten: 'Bia lon (mẫu)', gia: 18000, sl: so(2, 5) * khach, gc: '' });
    if (rd() < .4) ds.set('u2', { mon: 'u2', ten: 'Nước ngọt lon (mẫu)', gia: 15000, sl: so(1, 3), gc: '' });
    return [...ds.values()];
  };
  let stt = 0;
  for (let lui = 13; lui >= 0; lui--) {
    const thu = new Date(ngay(lui, 12, 0)).getDay();
    for (let i = 0, n = so(3, 5) + (thu === 0 || thu === 6 ? 2 : 0); i < n; i++) {
      const ts = ngay(lui, rd() < .3 ? so(11, 13) : so(17, 21), so(0, 59));
      if (ts > moc - 36e5) continue;
      stt++;
      const items = dong(so(1, 2)), tam = items.reduce((t, x) => t + x.gia * x.sl, 0);
      const kh = rd() < .3 ? mot(['k1', 'k2', 'k3']) : '', no = kh && rd() < .45 ? Math.round(tam * .5 / 1000) * 1000 : 0;
      const ck = rd() < .45 ? tam - no : 0, tru = {};
      items.forEach(x => { x.dl = tp(x.mon).length > 0; tp(x.mon).forEach(y => tru[y.hh] = +((tru[y.hh] || 0) + y.sl * x.sl).toFixed(3)); });
      them('hd', 'b' + stt, { so: 'MAU-' + String(stt).padStart(3, '0'), ts, mo: ts - so(50, 130) * 6e4, ban: 'Bàn ' + mot(['A', 'B']) + so(1, 6), items, tam, giam: 0, phaiTra: tam, tm: tam - no - ck, ck, no, kh, tru: Object.entries(tru).map(([hh, sl]) => ({ hh, sl })) });
    }
  }
  them('tc', 't1', { ts: ngay(4, 10, 0), loai: 'chi', muc: 'Tiền điện, nước', tien: 1200000, cach: 'ck', gc: 'Số mẫu' });
  them('tc', 't2', { ts: ngay(2, 9, 30), loai: 'thu', muc: 'Thu nợ khách', tien: 300000, cach: 'tm', kh: 'k2', gc: '' });
  them('tc', 't3', { ts: ngay(1, 9, 0), loai: 'chi', muc: 'Trả nợ nhà cung cấp', tien: 1000000, cach: 'tm', ncc: 'n1', gc: '' });

  const mo = (ban, phut, ds, bep) => {
    const items = {};
    ds.forEach(([ten, sl], i) => {
      const mid = ten === 'bia' ? 'u1' : id(ten), m = R.mon.get(mid)?.ten ? R.mon.get(mid) : monGoc.get(mid);
      if (m) items[mid] = { mon: mid, ten: m.ten, gia: m.gia, sl, gc: '', bep: bep ? sl : 0, xong: bep && i === 0 ? sl : 0, t: moc - phut * 6e4 + i, tb: moc - phut * 6e4 };
    });
    them('don', ban, { uid: 'mau-' + ban, ban, mo: moc - phut * 6e4, items, kh: '', gc: '' });
  };
  mo('a-2', 48, [['bia', 12], ['Lẩu cá ngạnh sông Mã', 1], ['Nộm bò hoa chuối', 1], ['Khoai tây chiên', 1]], true);
  mo('a-5', 21, [['bia', 6], ['Ếch rang muối', 1], ['Rau muống luộc / xào', 1]], true);
  mo('b-1', 7, [['bia', 4], ['Gà rang muối', 1]], false);
  return R;
}
