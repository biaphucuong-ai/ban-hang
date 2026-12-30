// Chỗ lưu cho trang chính thức: Google Firestore, có đăng nhập.
// Cùng tên hàm với luu.js nên app.js không cần biết dữ liệu nằm ở đâu.
const COT = ['cfg','mon','don','hd','kh','ncc','hh','pn','tc','kk','cq','goc'];
const COT_NV = ['cfg','mon','don'];            // phục vụ chỉ mở được mấy mục này (và goc/mon)
const SO_DAI = ['hd','pn','tc','kk','cq'];     // sổ dài dần theo năm: chỉ tải phần mới
const KHO = Object.fromEntries(COT.map(c => [c, new Map()]));
const cho = new Map();
let cheDo = 'rieng', baoDoi = () => {}, baoLuu = () => {}, TOI = null, FB = null, dangGui = 0, chuaCoMang = false;

const laNhom = v => v && typeof v === 'object' && !Array.isArray(v);
const chep = v => v === undefined ? undefined : JSON.parse(JSON.stringify(v));
function tron(a, b) {
  const r = { ...a };
  for (const k in b) r[k] = laNhom(b[k]) && laNhom(r[k]) ? tron(r[k], b[k]) : b[k];
  return r;
}
const emailTu = t => { t = t.trim().toLowerCase(); return t.includes('@') ? t : t + '@phucuong.example.com'; };
const loiVN = x => ({ 'auth/invalid-credential': 'Sai tên đăng nhập hoặc mật khẩu.', 'auth/wrong-password': 'Sai tên đăng nhập hoặc mật khẩu.', 'auth/user-not-found': 'Sai tên đăng nhập hoặc mật khẩu.', 'auth/invalid-email': 'Tên đăng nhập viết liền, không dấu. Chủ quán gõ đủ địa chỉ Gmail.', 'auth/too-many-requests': 'Nhập sai nhiều lần, đợi vài phút rồi thử lại.', 'auth/network-request-failed': 'Không có mạng.', 'auth/email-already-in-use': 'Tên đăng nhập này đã có.', 'auth/weak-password': 'Mật khẩu cần ít nhất 6 ký tự.' })[x?.code] || 'Chưa làm được, thử lại giúp.' + (x?.code ? ' (' + x.code + ')' : '');

function moGoogle() {
  const F = window.Fire, app = F.initializeApp(CAU_HINH.firebase), auth = F.getAuth(app);
  const fs = F.initializeFirestore(app, { ignoreUndefinedProperties: true, localCache: F.persistentLocalCache({ tabManager: F.persistentMultipleTabManager(), cacheSizeBytes: F.CACHE_SIZE_UNLIMITED }) });
  if (CAU_HINH.thu) { F.connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true }); F.connectFirestoreEmulator(fs, '127.0.0.1', 8080); }
  FB = { F, app, auth, fs };
}
// Màn đăng nhập. Trả về { uid, ten, vai } khi vào được.
function dangNhap() {
  const { F, auth, fs } = FB, man = document.querySelector('#man');
  return new Promise(xong => {
    let hoi = '';
    const ve = () => {
      document.body.classList.add('chua-vao');
      man.innerHTML = `<form class="vao"><h1>Đăng nhập</h1><p>Chủ quán gõ đủ địa chỉ Gmail. Nhân viên gõ tên được cấp.</p><label>Tên đăng nhập hoặc email<input name="t" autocomplete="username" autocapitalize="none" required></label><label>Mật khẩu<input name="m" type="password" autocomplete="current-password" required></label><p class="bao-loi" role="alert"></p><button class="chinh">Vào</button><button type="button" data-quen>Quên mật khẩu (chủ quán)</button></form>`;
      const f = man.querySelector('form'), bao = t => f.querySelector('.bao-loi').textContent = t; bao(hoi);
      f.onsubmit = async x => { x.preventDefault(); bao(''); const b = f.querySelector('.chinh'); b.disabled = true; try { await F.signInWithEmailAndPassword(auth, emailTu(f.t.value), f.m.value); } catch (e) { bao(loiVN(e)); } b.disabled = false; };
      f.querySelector('[data-quen]').onclick = async () => { if (!f.t.value.includes('@')) return bao('Nhập email của chủ quán ở ô trên. Nhân viên quên mật khẩu thì nhờ chủ quán tạo tên mới.'); try { await F.sendPasswordResetEmail(auth, f.t.value.trim()); bao('Đã gửi thư đặt lại mật khẩu, xem hộp thư.'); } catch (e) { bao(loiVN(e)); } };
    };
    F.onAuthStateChanged(auth, async u => {
      if (TOI && (!u || u.uid !== TOI.uid)) return location.reload();
      if (!u) return ve();
      if (TOI) return;
      try {
        // Thử mở một mục chỉ quản lý mới đọc được, để máy chủ quyết định chứ không phải trang này.
        const q = await F.getDoc(F.doc(fs, 'quyen', u.uid)).catch(() => null), d = q?.exists() ? q.data() : null;
        const chu = await F.getDocFromServer(F.doc(fs, 'cfg', 'chu')).then(() => true, x => { if (x.code === 'permission-denied') return false; return null; });
        const vai = chu ? 'chu' : d && !d.khoa ? d.vai : chu === null ? localStorage.getItem('vai-' + u.uid) : '';
        if (!vai) { hoi = 'Tài khoản này chưa được chủ quán cho phép.'; await F.signOut(auth); return; }
        localStorage.setItem('vai-' + u.uid, vai);
        TOI = { uid: u.uid, ten: d?.ten || u.email.split('@')[0], vai };
        document.body.classList.remove('chua-vao'); document.body.dataset.vai = vai; xong(TOI);
      } catch (e) { hoi = loiVN(e); ve(); }
    });
  });
}
async function dangXuat() {
  const { F, auth, fs } = FB; if (dangGui || chuaCoMang && cho.size) return false;
  TOI = null; await F.terminate(fs); await F.clearIndexedDbPersistence(fs).catch(() => {}); await F.signOut(auth); location.reload(); return true;
}
// Nhân viên: tạo bằng một phiên phụ để chủ quán không bị đăng xuất.
async function themNhanVien(ten, dn, mk, vai) {
  const { F, fs } = FB, phu = F.initializeApp(CAU_HINH.firebase, 'phu' + Date.now()), a = F.initializeAuth(phu, { persistence: F.inMemoryPersistence });
  if (CAU_HINH.thu) F.connectAuthEmulator(a, 'http://127.0.0.1:9099', { disableWarnings: true });
  try { const u = await F.createUserWithEmailAndPassword(a, emailTu(dn), mk); await F.setDoc(F.doc(fs, 'quyen', u.user.uid), { ten, dn, vai, khoa: false }); return ''; }
  catch (e) { return loiVN(e); } finally { F.deleteApp(phu).catch(() => {}); }
}
const dsNhanVien = async () => (await FB.F.getDocs(FB.F.collection(FB.fs, 'quyen'))).docs.map(x => ({ id: x.id, ...x.data() }));
const khoaNhanVien = (id, khoa) => FB.F.updateDoc(FB.F.doc(FB.fs, 'quyen', id), { khoa });

async function moSo(khiDoi, khiLuu) {
  baoDoi = khiDoi; baoLuu = khiLuu;
  if (!window.CAU_HINH?.firebase?.projectId) { document.querySelector('#man').innerHTML = '<div class="trong"><b>Chưa nối nơi lưu dữ liệu</b></div>'; return new Promise(() => {}); }
  moGoogle(); await dangNhap();
  const { F, fs } = FB, cot = TOI.vai === 'chu' ? COT : [...COT_NV, 'goc'], thieu = new Set(cot);
  const mang = () => { chuaCoMang = !navigator.onLine; if (chuaCoMang) baoLuu('mang'); else if (!cho.size && !dangGui) baoLuu('xong'); };
  addEventListener('offline', mang); addEventListener('online', mang);
  return new Promise(xong => {
    const du = () => { clearTimeout(het); mang(); xong(); };
    const het = setTimeout(() => { if (KHO.cfg.size || KHO.goc.size) { chuaCoMang = true; baoLuu('mang'); xong(); } else baoLuu('cham'); }, 10000);
    const sach = d => { const o = d.data(); delete o._t; return o; };
    const nhan = (c, m, cache) => {
      for (const [p, v] of cho) { const [cc, id] = p.split('/'); if (cc === c) { if (v.nay === null) m.delete(id); else m.set(id, v.nay); } }
      KHO[c] = m; if (!cache && thieu.delete(c) && !thieu.size) du(); baoDoi();
    };
    const loi = x => { console.warn(x.code); if (x.code === 'permission-denied') { baoLuu('mat'); FB.F.signOut(FB.auth); } else if (x.code === 'resource-exhausted') baoLuu('het'); else baoLuu('mat'); };
    const nghe = async c => {
      const goc = F.collection(fs, c);
      const mot = TOI.vai !== 'chu' && { goc: 'mon', cfg: 'quan' }[c];   // phục vụ chỉ được mở đúng một tệp trong hai mục này
      if (mot) return F.onSnapshot(F.doc(fs, c, mot), { includeMetadataChanges: true }, d => nhan(c, new Map(d.exists() ? [[mot, sach(d)]] : []), d.metadata.fromCache), loi);
      let nen = null, moc = 0;
      if (SO_DAI.includes(c)) try {   // đủ phần cũ trong máy thì chỉ tải phần mới, đỡ tốn lượt đọc miễn phí
        const cu = await F.getDocsFromCache(goc), so = cu.size && (await F.getCountFromServer(goc)).data().count;
        if (cu.size && so === cu.size && !cu.metadata.hasPendingWrites) { nen = new Map(cu.docs.map(d => [d.id, sach(d)])); moc = Math.max(...cu.docs.map(d => d.data()._t?.toMillis() || 0)); }
      } catch { }
      if (nen && moc) F.onSnapshot(F.query(goc, F.where('_t', '>', F.Timestamp.fromMillis(moc - 6e4))), { includeMetadataChanges: true }, s => { const m = new Map(KHO[c].size ? KHO[c] : nen); s.docChanges().forEach(x => x.type === 'removed' ? m.delete(x.doc.id) : m.set(x.doc.id, sach(x.doc))); nhan(c, m, s.metadata.fromCache); }, loi);
      else F.onSnapshot(goc, { includeMetadataChanges: true }, s => nhan(c, new Map(s.docs.map(d => [d.id, sach(d)])), s.metadata.fromCache), loi);
    };
    cot.forEach(nghe);
  });
}

function phang(o, dau, r) {   // {a:{b:1}} -> [a.b, 1], để sửa đúng chỗ, không đè phần máy khác vừa ghi
  for (const k in o) if (laNhom(o[k]) && Object.keys(o[k]).length) phang(o[k], [...dau, k], r); else r.push(new FB.F.FieldPath(...dau, k), o[k]);
  return r;
}
function xep(c, id, loai, dl) {
  const p = c + '/' + id, cu = KHO[c].get(id);
  const nay = loai === 'xoa' ? null : loai === 'sua' ? tron(cu || {}, dl) : dl;
  if (nay === null) KHO[c].delete(id); else KHO[c].set(id, nay);
  let v = cho.get(p);
  if (!v) cho.set(p, v = { nay, viec: null, chay: null, goc: cu });
  v.nay = nay;
  const t = v.viec;
  v.viec = !t || loai !== 'sua' ? { loai, dl: chep(dl) }
    : t.loai === 'xoa' ? { loai: 'ghi', dl: chep(dl) } : { loai: t.loai, dl: tron(t.dl, chep(dl)) };
  if (!v.chay) v.chay = chayGhi(p, v);
  baoDoi();
  return v.chay;
}
async function chayGhi(p, v) {
  const { F, fs } = FB, ref = F.doc(fs, p); if (!chuaCoMang) baoLuu('dang');
  const lam = t => { const _t = F.serverTimestamp(); return t.loai === 'xoa' ? F.deleteDoc(ref) : t.loai === 'sua' ? F.updateDoc(ref, ...phang(t.dl, [], []), '_t', _t) : F.setDoc(ref, { ...t.dl, _t }); };
  try {
    while (v.viec) {
      const t = v.viec; v.viec = null; dangGui++;
      const w = lam(t).finally(() => { dangGui--; if (!dangGui && !cho.size) baoLuu('xong'); });
      // Rớt mạng: phiếu đã nằm trong máy, có mạng lại tự gửi, nên không bắt thu ngân đứng chờ.
      const cham = await Promise.race([w.then(() => 0), new Promise(r => setTimeout(() => r(1), chuaCoMang ? 50 : 4000))]);
      if (cham) { baoLuu('mang'); w.catch(() => baoLuu('loi')); }
    }
    cho.delete(p); if (!cho.size && !dangGui) baoLuu('xong');
  } catch (e) {
    cho.delete(p);
    const [c, id] = p.split('/');
    try { const s = await F.getDoc(ref); if (s.exists()) { const o = s.data(); delete o._t; KHO[c].set(id, o); } else KHO[c].delete(id); }
    catch { if (v.goc) KHO[c].set(id, v.goc); else KHO[c].delete(id); }
    baoLuu('loi'); baoDoi();
    if (e?.code === 'resource-exhausted') e = { code: 'quota_exceeded' };
    throw e;
  }
}
const ghiTho = (c, id, dl) => xep(c, id, 'ghi', dl);
const suaTho = (c, id, dl) => xep(c, id, 'sua', dl);
const xoaTho = (c, id) => xep(c, id, 'xoa');
