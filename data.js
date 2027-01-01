// ===== QUẢN LÝ DỮ LIỆU CHUNG QUA FIREBASE (data.js) =====
const FIREBASE_CONFIG = {
  apiKey: 'AIzaSyACK383pbLnLA1refbDu6XQ4Dp_SqdHGW8',
  authDomain: 'traicababan.firebaseapp.com',
  databaseURL: 'https://traicababan-default-rtdb.firebaseio.com',
  projectId: 'traicababan',
  storageBucket: 'traicababan.appspot.com',
  messagingSenderId: '168039844429',
  appId: '1:168039844429:web:9f709934c6e6ad25d22a04',
  measurementId: 'G-WE9MJJBPJW'
};

const CLOUDINARY_CONFIG = {
  cloudName: 'YOUR_CLOUD_NAME',
  uploadPreset: 'YOUR_UNSIGNED_PRESET',
  folder: 'traicababan/fish'
};

const ADMIN_EMAIL = 'admin@baban.vn';
const LEGACY_ADMIN_EMAIL = 'truongquockhanh8526@gmail.com';
const DEFAULT_STAFF_ROLE = 'nhân viên chưa phân quyền';

const DEFAULT_FISH = [
  { id: 'ca-chep', name: 'Cá Chép', image: 'images/ca-chep.jpg', hot: true, hidden: false, env: '', desc: 'Cá chép là loại cá nước ngọt phổ biến, dễ nuôi, sức đề kháng tốt và thường được chọn để thả phóng sanh.', gallery: [] },
  { id: 'ca-tam', name: 'Cá Tầm', image: 'images/ca-tam.jpg', hot: true, hidden: false, env: '', desc: 'Cá tầm có giá trị kinh tế cao, thịt thơm ngon.', gallery: [] },
  { id: 'ca-ro-phi', name: 'Cá Rô Phi', image: 'images/ca-ro-phi.jpg', hot: true, hidden: false, env: '', desc: 'Cá rô phi lớn nhanh, dễ thích nghi với nhiều nguồn nước.', gallery: [] },
  { id: 'ca-tra', name: 'Cá Tra', image: 'images/ca-tra.jpg', hot: true, hidden: false, env: '', desc: 'Giống cá tra khỏe mạnh, tỷ lệ sống cao, thích hợp nuôi công nghiệp và hộ gia đình.', gallery: [] },
  { id: 'ca-basa', name: 'Cá Basa', image: 'images/ca-basa.jpg', hot: true, hidden: false, env: '', desc: 'Thịt trắng, thơm, được ưa chuộng tại khu vực miền Tây.', gallery: [] },
  { id: 'ca-loc', name: 'Cá Lóc', image: 'images/ca-loc.jpg', hot: true, hidden: false, env: '', desc: 'Cá lóc giống đồng đều, ăn mạnh, mau thu hoạch.', gallery: [] },
  { id: 'ca-dieu-hong', name: 'Cá Diêu Hồng', image: 'images/ca-dieu-hong.jpg', hot: true, hidden: false, env: '', desc: 'Màu sắc đẹp, thịt chắc ngọt, dễ tiêu thụ.', gallery: [] },
  { id: 'ca-tre', name: 'Cá Trê', image: 'images/ca-tre.jpg', hot: true, hidden: false, env: '', desc: 'Dễ nuôi, chịu phèn tốt, ít bệnh.', gallery: [] },
  { id: 'ca-tai-tuong', name: 'Cá Tai Tượng', image: 'images/ca-tai-tuong.jpg', hot: true, hidden: false, env: '', desc: 'Thường nuôi kết hợp làm kinh tế hoặc cá cảnh.', gallery: [] },
  { id: 'ca-me', name: 'Cá Mè', image: 'images/ca-me.jpg', hot: true, hidden: false, env: '', desc: 'Giúp lọc nước tự nhiên, nuôi ghép rất hiệu quả.', gallery: [] },
  { id: 'ca-tram-co', name: 'Cá Trắm Cỏ', image: 'images/ca-tram-co.jpg', hot: false, hidden: false, env: '', desc: 'Ăn thức ăn thực vật, chi phí nuôi thấp.', gallery: [] },
  { id: 'ca-ro-dong', name: 'Cá Rô Đồng', image: 'images/ca-ro-dong.jpg', hot: false, hidden: false, env: '', desc: 'Thịt dai ngon, kháng bệnh tốt.', gallery: [] }
];

const DEFAULT_ENVIRONMENTS = [''];

if (typeof firebase !== 'undefined' && !firebase.apps.length) {
  firebase.initializeApp(FIREBASE_CONFIG);
}

const fbDb = typeof firebase !== 'undefined' ? firebase.database() : null;
const fbAuth = typeof firebase !== 'undefined' ? firebase.auth() : null;
const googleProvider = typeof firebase !== 'undefined' ? new firebase.auth.GoogleAuthProvider() : null;

const CACHE_KEYS = {
  SESSION: 'bb_fb_session',
  FISH: 'bb_fb_fish_cache',
  REVIEWS: 'bb_fb_reviews_cache',
  LOGS: 'bb_fb_logs_cache',
  ENVS: 'bb_fb_envs_cache',
  STAFF: 'bb_fb_staff_cache',
  ROLES: 'bb_fb_roles_cache',
  STAFF_DIR: 'bb_fb_staff_dir_cache',
  STAFF_ACCOUNTS: 'bb_fb_staff_accounts_cache',
  QUOTES: 'bb_fb_quotes_cache'
};

let quotaWarnedKeys = new Set();

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function isSafeImageUrl(url) {
  if (typeof url !== 'string') return false;
  const s = url.trim();
  if (!s) return false;
  if (/^(data:|javascript:|vbscript:)/i.test(s)) return false;
  return /^https?:\/\//i.test(s) || /^images\/[a-z0-9._\-/]+$/i.test(s);
}

function optimizeImageUrl(url, width = 400) {
  if (!url || typeof url !== 'string') return '';
  if (url.includes('res.cloudinary.com') && url.includes('/image/upload/') && !url.includes('/upload/f_auto')) {
    return url.replace('/image/upload/', `/image/upload/f_auto,q_auto,w_${width}/`);
  }
  return url;
}

async function uploadImageToCloudinary(fileOrDataUrl, subFolder = '') {
  if (!fileOrDataUrl) return '';
  if (typeof fileOrDataUrl === 'string' && isSafeImageUrl(fileOrDataUrl)) {
    return fileOrDataUrl.trim();
  }
  if (!CLOUDINARY_CONFIG.cloudName || CLOUDINARY_CONFIG.cloudName === 'YOUR_CLOUD_NAME') {
    throw new Error('Chưa cấu hình CLOUDINARY_CONFIG.cloudName trong data.js');
  }
  if (!CLOUDINARY_CONFIG.uploadPreset || CLOUDINARY_CONFIG.uploadPreset === 'YOUR_UNSIGNED_PRESET') {
    throw new Error('Chưa cấu hình CLOUDINARY_CONFIG.uploadPreset trong data.js');
  }
  const formData = new FormData();
  formData.append('file', fileOrDataUrl);
  formData.append('upload_preset', CLOUDINARY_CONFIG.uploadPreset);
  const folder = subFolder ? `${CLOUDINARY_CONFIG.folder}/${subFolder}` : CLOUDINARY_CONFIG.folder;
  formData.append('folder', folder);

  const endpoint = `https://api.cloudinary.com/v1_1/${encodeURIComponent(CLOUDINARY_CONFIG.cloudName)}/image/upload`;
  const res = await fetch(endpoint, { method: 'POST', body: formData });
  if (!res.ok) throw new Error(`Upload Cloudinary thất bại (HTTP ${res.status})`);
  const data = await res.json();
  if (!data.secure_url) throw new Error('Cloudinary không trả về secure_url');
  return data.secure_url;
}

function toLightweightFishCache(list) {
  return (Array.isArray(list) ? list : []).map(item => ({
    id: item.id,
    name: item.name || '',
    image: isSafeImageUrl(item.image) ? item.image : '',
    env: item.env || '',
    desc: item.desc || '',
    order: item.order ?? 999,
    hidden: Boolean(item.hidden),
    hot: Boolean(item.hot),
    gallery: Array.isArray(item.gallery) ? item.gallery.filter(isSafeImageUrl).slice(0, 12) : []
  }));
}

function safeSetCache(key, value) {
  const payload = key === CACHE_KEYS.FISH ? toLightweightFishCache(value) : value;
  try {
    localStorage.setItem(key, JSON.stringify(payload));
    quotaWarnedKeys.delete(key);
  } catch (err) {
    try {
      localStorage.removeItem(CACHE_KEYS.LOGS);
      localStorage.removeItem(CACHE_KEYS.REVIEWS);
      localStorage.setItem(key, JSON.stringify(payload));
      quotaWarnedKeys.delete(key);
    } catch (retryErr) {
      if (!quotaWarnedKeys.has(key)) {
        quotaWarnedKeys.add(key);
        console.warn(`Bỏ qua cache localStorage (${key}):`, retryErr);
      }
    }
  }
}

function toLightweightLogCache(list) {
  return (Array.isArray(list) ? list : []).slice(0, 30).map(item => ({
    id: item.id,
    userName: item.userName || 'Không rõ',
    userEmail: item.userEmail || '',
    action: item.action || '',
    detail: item.detail || '',
    fishId: item.fishId || '',
    fishName: item.fishName || '',
    env: item.env || '',
    hot: Boolean(item.hot),
    hidden: Boolean(item.hidden),
    changes: item.changes || item.detail || '',
    timestamp: item.timestamp || '',
    time: item.time || ''
  }));
}

function isAdminEmail(email) {
  const normalized = String(email || '').trim().toLowerCase();
  return normalized === ADMIN_EMAIL || normalized === LEGACY_ADMIN_EMAIL;
}

function emailKey(email) {
  return String(email || '').trim().toLowerCase().replace(/\./g, ',').replace(/[#$\[\]]/g, '_');
}

function normalizeStaffLevel(level) {
  const n = Number(level);
  return n === 1 || n === 2 ? n : 2;
}

function getStaffAccountsCache() {
  try {
    return JSON.parse(localStorage.getItem(CACHE_KEYS.STAFF_ACCOUNTS) || '{}') || {};
  } catch {
    return {};
  }
}

function normalizeUser(fbUser) {
  if (!fbUser) return null;
  const email = (fbUser.email || '').trim().toLowerCase();
  if (isAdminEmail(email)) {
    return { uid: fbUser.uid, name: fbUser.displayName || email.split('@')[0] || 'Admin', email, role: 'admin', staffLevel: 0 };
  }
  const accMap = getStaffAccountsCache();
  const acc = accMap[emailKey(email)];
  if (acc && !acc.disabled) {
    const lvl = normalizeStaffLevel(acc.level);
    return {
      uid: fbUser.uid,
      name: acc.name || fbUser.displayName || email.split('@')[0] || 'Nhân viên',
      email,
      role: lvl === 1 ? 'staff_1' : 'staff_2',
      staffLevel: lvl
    };
  }
  return {
    uid: fbUser.uid,
    name: fbUser.displayName || email.split('@')[0] || 'Khách hàng',
    email,
    role: 'customer',
    staffLevel: null
  };
}

function hasAdminPortalAccess(user) {
  return Boolean(user && (user.role === 'admin' || user.role === 'staff_1' || user.role === 'staff_2'));
}

function canManageStaffAndRoles(user) {
  return Boolean(user && user.role === 'admin');
}

function canManageLogsAndEnv(user) {
  return Boolean(user && (user.role === 'admin' || user.role === 'staff_1'));
}

function getCurrentUser() {
  if (fbAuth && fbAuth.currentUser) {
    const u = normalizeUser(fbAuth.currentUser);
    safeSetCache(CACHE_KEYS.SESSION, u);
    return u;
  }
  try {
    return JSON.parse(localStorage.getItem(CACHE_KEYS.SESSION) || 'null');
  } catch {
    return null;
  }
}

function setSessionCache(user) {
  try {
    if (user) localStorage.setItem(CACHE_KEYS.SESSION, JSON.stringify(user));
    else localStorage.removeItem(CACHE_KEYS.SESSION);
  } catch (err) {
    console.warn('Không thể ghi session cache:', err);
  }
}

function logout() {
  setSessionCache(null);
  if (fbAuth) fbAuth.signOut().finally(() => { window.location.href = 'index.html'; });
  else window.location.href = 'index.html';
}

function removeVietnameseTones(str) {
  return String(str || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase();
}

async function refreshUserAccess(fbUser) {
  if (!fbUser) {
    setSessionCache(null);
    return null;
  }
  const email = (fbUser.email || '').trim().toLowerCase();
  if (fbDb && email && !isAdminEmail(email)) {
    try {
      const snap = await fbDb.ref(`staff_accounts/${emailKey(email)}`).once('value');
      const val = snap.val();
      const map = getStaffAccountsCache();
      if (val) map[emailKey(email)] = val;
      else delete map[emailKey(email)];
      safeSetCache(CACHE_KEYS.STAFF_ACCOUNTS, map);
    } catch (e) {
      console.warn('Không thể đồng bộ staff_accounts:', e);
    }
  }
  const user = normalizeUser(fbUser);
  setSessionCache(user);
  return user;
}

// --- Danh sách cá ---
function getFishList() {
  const raw = localStorage.getItem(CACHE_KEYS.FISH);
  if (!raw) return DEFAULT_FISH;
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length ? parsed : DEFAULT_FISH;
  } catch {
    return DEFAULT_FISH;
  }
}

async function saveFishList(list) {
  const safeList = Array.isArray(list) ? list : [];
  const mapObj = {};
  safeList.forEach((item, index) => {
    if (!item || !item.id) return;
    mapObj[item.id] = {
      id: String(item.id),
      name: String(item.name || ''),
      image: isSafeImageUrl(item.image) ? String(item.image).trim() : '',
      env: String(item.env || ''),
      desc: String(item.desc || ''),
      order: index,
      hidden: Boolean(item.hidden),
      hot: Boolean(item.hot),
      gallery: Array.isArray(item.gallery) ? item.gallery.filter(isSafeImageUrl).map(u => u.trim()) : []
    };
  });
  safeSetCache(CACHE_KEYS.FISH, safeList);
  if (!fbDb) return;
  try { await fbDb.ref('fish').set(mapObj); } catch (err) { console.error('Lỗi ghi danh sách cá:', err); }
}

function subscribeFishList(onChange) {
  if (!fbDb) return onChange(getFishList());
  fbDb.ref('fish').on('value', snap => {
    const val = snap.val();
    if (!val) return onChange(getFishList());
    const list = Object.values(val)
      .filter(Boolean)
      .map(item => ({
        ...item,
        image: isSafeImageUrl(item.image) ? item.image.trim() : '',
        hidden: Boolean(item.hidden),
        hot: Boolean(item.hot),
        gallery: Array.isArray(item.gallery) ? item.gallery.filter(isSafeImageUrl).map(u => u.trim()) : []
      }))
      .sort((a, b) => (a.order ?? 999) - (b.order ?? 999));
    safeSetCache(CACHE_KEYS.FISH, list);
    onChange(list);
  });
}

// --- Môi trường nuôi ---
function getEnvironmentsList() {
  try {
    const parsed = JSON.parse(localStorage.getItem(CACHE_KEYS.ENVS) || '[]');
    return Array.isArray(parsed) && parsed.length ? parsed : DEFAULT_ENVIRONMENTS;
  } catch {
    return DEFAULT_ENVIRONMENTS;
  }
}

async function addEnvironmentOption(envName) {
  const clean = String(envName || '').trim();
  if (!clean) return getEnvironmentsList();
  const list = [...new Set([...getEnvironmentsList(), clean])];
  safeSetCache(CACHE_KEYS.ENVS, list);
  if (fbDb) {
    try { await fbDb.ref('environments').set(list); } catch (err) { console.error('Lỗi ghi environments:', err); }
  }
  return list;
}

function subscribeEnvironments(onChange) {
  if (!fbDb) return onChange(getEnvironmentsList());
  fbDb.ref('environments').on('value', snap => {
    const val = snap.val();
    const list = Array.isArray(val) && val.length ? val : getEnvironmentsList();
    safeSetCache(CACHE_KEYS.ENVS, list);
    onChange(list);
  });
}

async function updateEnvironmentOption(oldEnvName, newEnvName) {
  const oldClean = String(oldEnvName || '').trim();
  const newClean = String(newEnvName || '').trim();
  if (!oldClean || !newClean) return getEnvironmentsList();
  const updatedList = [...new Set(getEnvironmentsList().map(env => (env === oldClean ? newClean : env)))];
  safeSetCache(CACHE_KEYS.ENVS, updatedList);
  if (fbDb) {
    try { await fbDb.ref('environments').set(updatedList); } catch (err) { console.error(err); }
  }
  const fishList = getFishList();
  let changed = false;
  const nextFish = fishList.map(f => (f.env === oldClean ? (changed = true, { ...f, env: newClean }) : f));
  if (changed) await saveFishList(nextFish);
  return updatedList;
}

async function deleteEnvironmentOption(envName) {
  const target = String(envName || '').trim();
  const updatedList = getEnvironmentsList().filter(env => env !== target);
  safeSetCache(CACHE_KEYS.ENVS, updatedList);
  if (fbDb) {
    try { await fbDb.ref('environments').set(updatedList); } catch (err) { console.error(err); }
  }
  return updatedList;
}

// --- Lịch sử chỉnh sửa ---
function getLogs() {
  try { return JSON.parse(localStorage.getItem(CACHE_KEYS.LOGS) || '[]'); } catch { return []; }
}

async function addLog(action, detail, meta = {}) {
  const user = getCurrentUser();
  const now = new Date();
  const logId = 'log-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6);
  const entry = {
    id: logId,
    userName: user ? user.name : 'Không rõ',
    userEmail: user ? user.email : '',
    action,
    detail,
    fishId: meta.fishId || '',
    fishName: meta.fishName || '',
    env: meta.env || '',
    hot: Boolean(meta.hot),
    hidden: Boolean(meta.hidden),
    desc: meta.desc || '',
    mainImage: isSafeImageUrl(meta.mainImage) ? meta.mainImage.trim() : '',
    galleryImages: Array.isArray(meta.galleryImages) ? meta.galleryImages.filter(isSafeImageUrl).slice(0, 10) : [],
    changes: meta.changes || detail,
    timestamp: now.toISOString(),
    time: now.toLocaleTimeString('vi-VN', { hour12: false }) + ' - ' + now.toLocaleDateString('vi-VN')
  };
  const next = [entry, ...getLogs()].slice(0, 30);
  safeSetCache(CACHE_KEYS.LOGS, toLightweightLogCache(next));
  if (fbDb) {
    try { await fbDb.ref(`logs/${logId}`).set(entry); } catch (err) { console.error('Lỗi ghi log:', err); }
  }
  return entry;
}

async function deleteLogEntry(logId) {
  const user = getCurrentUser();
  if (!canManageLogsAndEnv(user)) throw new Error('Bạn không có quyền xóa lịch sử.');
  const next = getLogs().filter(item => String(item.id) !== String(logId));
  safeSetCache(CACHE_KEYS.LOGS, toLightweightLogCache(next));
  if (fbDb) {
    try { await fbDb.ref(`logs/${logId}`).remove(); } catch (err) { console.error('Lỗi xóa log:', err); }
  }
}

function subscribeLogs(onChange) {
  if (!fbDb) return onChange(getLogs());
  fbDb.ref('logs').limitToLast(30).on('value', snap => {
    const val = snap.val() || {};
    const list = Object.entries(val)
      .map(([key, item]) => ({ ...(item || {}), id: key }))
      .sort((a, b) => String(b.timestamp || b.id || '').localeCompare(String(a.timestamp || a.id || '')));
    safeSetCache(CACHE_KEYS.LOGS, toLightweightLogCache(list));
    onChange(list);
  });
}

// --- Chức vụ nhân viên (A.4: ẩn/xóa chuyển nhân viên về "nhân viên chưa phân quyền") ---
function getStaffRoles() {
  try {
    const list = JSON.parse(localStorage.getItem(CACHE_KEYS.ROLES) || '[]');
    const safe = Array.isArray(list) ? list : [];
    if (!safe.some(r => r && r.name === DEFAULT_STAFF_ROLE)) {
      safe.unshift({ id: 'role-unassigned', name: DEFAULT_STAFF_ROLE, hidden: false, locked: true });
    }
    return safe;
  } catch {
    return [{ id: 'role-unassigned', name: DEFAULT_STAFF_ROLE, hidden: false, locked: true }];
  }
}

function subscribeStaffRoles(onChange) {
  const fallback = getStaffRoles();
  if (!fbDb) return onChange(fallback);
  fbDb.ref('staff_roles').on('value', snap => {
    const val = snap.val() || {};
    const list = Object.entries(val).map(([id, r]) => ({ ...(r || {}), id }));
    if (!list.some(r => r.name === DEFAULT_STAFF_ROLE)) {
      list.unshift({ id: 'role-unassigned', name: DEFAULT_STAFF_ROLE, hidden: false, locked: true });
    }
    safeSetCache(CACHE_KEYS.ROLES, list);
    onChange(list);
  });
}

async function saveStaffRole(roleObj) {
  const user = getCurrentUser();
  if (!canManageStaffAndRoles(user)) throw new Error('Chỉ Admin mới có quyền quản lý chức vụ.');
  const name = String(roleObj.name || '').trim();
  if (!name) throw new Error('Tên chức vụ không được trống.');
  const id = roleObj.id || ('role-' + Date.now());
  const payload = { id, name, hidden: Boolean(roleObj.hidden), locked: name === DEFAULT_STAFF_ROLE };
  if (fbDb) await fbDb.ref(`staff_roles/${id}`).set(payload);
}

async function reassignEmployeesRole(oldRoleName, newRoleName = DEFAULT_STAFF_ROLE) {
  if (!fbDb || !oldRoleName || oldRoleName === newRoleName) return;
  const [dirSnap, notesSnap] = await Promise.all([
    fbDb.ref('staff_directory').once('value'),
    fbDb.ref('staff_notes').once('value')
  ]);
  const updates = {};
  const dir = dirSnap.val() || {};
  Object.entries(dir).forEach(([id, emp]) => {
    if (emp && emp.role === oldRoleName) updates[`staff_directory/${id}/role`] = newRoleName;
  });
  const notes = notesSnap.val() || {};
  Object.entries(notes).forEach(([id, n]) => {
    if (n && n.role === oldRoleName) updates[`staff_notes/${id}/role`] = newRoleName;
  });
  if (Object.keys(updates).length) await fbDb.ref().update(updates);
}

async function hideStaffRole(roleId, roleName) {
  const user = getCurrentUser();
  if (!canManageStaffAndRoles(user)) throw new Error('Chỉ Admin mới có quyền ẩn chức vụ.');
  if (roleName === DEFAULT_STAFF_ROLE) throw new Error('Không thể ẩn chức vụ mặc định.');
  if (fbDb) {
    await fbDb.ref(`staff_roles/${roleId}/hidden`).set(true);
    await reassignEmployeesRole(roleName, DEFAULT_STAFF_ROLE);
  }
}

async function deleteStaffRole(roleId, roleName) {
  const user = getCurrentUser();
  if (!canManageStaffAndRoles(user)) throw new Error('Chỉ Admin mới có quyền xóa chức vụ.');
  if (roleName === DEFAULT_STAFF_ROLE) throw new Error('Không thể xóa chức vụ mặc định.');
  if (fbDb) {
    await reassignEmployeesRole(roleName, DEFAULT_STAFF_ROLE);
    await fbDb.ref(`staff_roles/${roleId}`).remove();
  }
}

// --- Danh bạ nhân viên & phân quyền tài khoản (A.1, A.2) ---
function getStaffDirectory() {
  try { return JSON.parse(localStorage.getItem(CACHE_KEYS.STAFF_DIR) || '[]'); } catch { return []; }
}

function subscribeStaffDirectory(onChange) {
  if (!fbDb) return onChange(getStaffDirectory());
  fbDb.ref('staff_directory').on('value', snap => {
    const val = snap.val() || {};
    const list = Object.entries(val).map(([id, item]) => ({ ...(item || {}), id }));
    safeSetCache(CACHE_KEYS.STAFF_DIR, list);
    onChange(list);
  });
}

function subscribeStaffAccounts(onChange) {
  if (!fbDb) return onChange(getStaffAccountsCache());
  fbDb.ref('staff_accounts').on('value', snap => {
    const val = snap.val() || {};
    safeSetCache(CACHE_KEYS.STAFF_ACCOUNTS, val);
    onChange(val);
  });
}

async function saveStaffDirectoryAndPermission(emp) {
  const user = getCurrentUser();
  if (!canManageStaffAndRoles(user)) throw new Error('Chỉ Admin mới có quyền quản lý nhân viên.');
  const id = emp.id || ('emp-' + Date.now());
  const cleanEmail = String(emp.email || '').trim().toLowerCase();
  const level = normalizeStaffLevel(emp.level);
  const role = String(emp.role || DEFAULT_STAFF_ROLE).trim() || DEFAULT_STAFF_ROLE;
  const hidden = Boolean(emp.hidden);
  const payload = {
    id,
    name: String(emp.name || '').trim(),
    role,
    phone: String(emp.phone || '').trim(),
    email: cleanEmail,
    level,
    hidden,
    updatedAt: new Date().toLocaleString('vi-VN')
  };
  if (fbDb) {
    await fbDb.ref(`staff_directory/${id}`).set(payload);
    if (cleanEmail) {
      await fbDb.ref(`staff_accounts/${emailKey(cleanEmail)}`).set({
        email: cleanEmail,
        name: payload.name,
        level,
        disabled: hidden,
        updatedAt: new Date().toISOString()
      });
    }
  }
}

async function deleteStaffDirectoryItem(id, email = '') {
  const user = getCurrentUser();
  if (!canManageStaffAndRoles(user)) throw new Error('Chỉ Admin mới có quyền xóa nhân viên.');
  if (fbDb) {
    await fbDb.ref(`staff_directory/${id}`).remove();
    if (email) await fbDb.ref(`staff_accounts/${emailKey(email)}`).remove();
  }
}

// --- Ghi chú nội bộ ---
function getStaffNotes() {
  try { return JSON.parse(localStorage.getItem(CACHE_KEYS.STAFF) || '[]'); } catch { return []; }
}

async function saveStaffNote(item) {
  const user = getCurrentUser();
  if (!canManageStaffAndRoles(user)) throw new Error('Chỉ Admin mới có quyền quản lý ghi chú nhân viên.');
  const list = getStaffNotes();
  const id = item.id || ('staff-' + Date.now());
  const entry = {
    id,
    employeeId: item.employeeId || '',
    name: item.name,
    role: item.role || DEFAULT_STAFF_ROLE,
    phone: item.phone || '',
    note: item.note || '',
    updatedAt: new Date().toLocaleString('vi-VN')
  };
  const idx = list.findIndex(x => x.id === id);
  if (idx >= 0) list[idx] = entry;
  else list.unshift(entry);
  safeSetCache(CACHE_KEYS.STAFF, list);
  if (fbDb) {
    try { await fbDb.ref(`staff_notes/${id}`).set(entry); } catch (err) { console.error(err); }
  }
}

async function deleteStaffNote(id) {
  const user = getCurrentUser();
  if (!canManageStaffAndRoles(user)) throw new Error('Chỉ Admin mới có quyền xóa ghi chú.');
  const next = getStaffNotes().filter(x => x.id !== id);
  safeSetCache(CACHE_KEYS.STAFF, next);
  if (fbDb) {
    try { await fbDb.ref(`staff_notes/${id}`).remove(); } catch (err) { console.error(err); }
  }
}

function subscribeStaffNotes(onChange) {
  if (!fbDb) return onChange(getStaffNotes());
  fbDb.ref('staff_notes').on('value', snap => {
    const val = snap.val() || {};
    const list = Object.values(val);
    safeSetCache(CACHE_KEYS.STAFF, list);
    onChange(list);
  });
}

// --- Báo giá & Thông báo (A.3, B, C, C.1) ---
async function createQuoteRequest(fish) {
  const user = getCurrentUser();
  if (!user || !user.uid) throw new Error('AUTH_REQUIRED');
  if (!fbDb) throw new Error('Thiếu kết nối Firebase');
  const ref = fbDb.ref('quote_requests').push();
  const now = new Date().toISOString();
  const payload = {
    id: ref.key,
    customerUid: user.uid,
    customerEmail: user.email || '',
    customerName: user.name || 'Khách hàng',
    fishId: fish.id || '',
    fishName: fish.name || '',
    fishImage: isSafeImageUrl(fish.image) ? fish.image.trim() : '',
    fishEnv: fish.env || '',
    status: 'pending',
    priceText: '',
    availableTime: '',
    contactPhone: '0832553785',
    contactNote: 'Zalo/Gọi: 0832553785 (Tuấn) - 0913834953 (Hợp)',
    createdAt: now,
    updatedAt: now,
    dismissedByCustomer: false,
    readByCustomer: false
  };
  await ref.set(payload);
  return payload;
}

async function respondQuoteRequest(reqId, { priceText, availableTime, contactNote, contactPhone }) {
  const user = getCurrentUser();
  if (!hasAdminPortalAccess(user)) throw new Error('Không có quyền trả báo giá.');
  if (!fbDb || !reqId) return;
  await fbDb.ref(`quote_requests/${reqId}`).update({
    status: 'answered',
    priceText: String(priceText || '').trim(),
    availableTime: String(availableTime || '').trim(),
    contactPhone: String(contactPhone || '0832553785').trim(),
    contactNote: String(contactNote || 'Zalo/Gọi: 0832553785 (Tuấn) - 0913834953 (Hợp)').trim(),
    responderName: user.name || user.email || 'Nhân viên',
    updatedAt: new Date().toISOString(),
    dismissedByCustomer: false,
    readByCustomer: false
  });
}

function subscribeAllQuoteRequests(onChange) {
  if (!fbDb) return onChange([]);
  fbDb.ref('quote_requests').on('value', snap => {
    const val = snap.val() || {};
    const list = Object.entries(val)
      .map(([id, item]) => ({ ...(item || {}), id }))
      .sort((a, b) => String(b.updatedAt || b.createdAt || '').localeCompare(String(a.updatedAt || a.createdAt || '')));
    onChange(list);
  });
}

function subscribeCustomerQuotes(uid, onChange) {
  if (!fbDb || !uid) return onChange([]);
  fbDb.ref('quote_requests').orderByChild('customerUid').equalTo(uid).on('value', snap => {
    const val = snap.val() || {};
    const list = Object.entries(val)
      .map(([id, item]) => ({ ...(item || {}), id }))
      .filter(item => !item.dismissedByCustomer)
      .sort((a, b) => String(b.updatedAt || b.createdAt || '').localeCompare(String(a.updatedAt || a.createdAt || '')));
    safeSetCache(CACHE_KEYS.QUOTES, list);
    onChange(list);
  });
}

async function markQuoteReadByCustomer(reqId) {
  if (!fbDb || !reqId) return;
  await fbDb.ref(`quote_requests/${reqId}/readByCustomer`).set(true);
}

async function deleteCustomerQuoteNotification(reqId) {
  if (!fbDb || !reqId) return;
  await fbDb.ref(`quote_requests/${reqId}/dismissedByCustomer`).set(true);
}

async function clearAllCustomerQuoteNotifications(uid) {
  if (!fbDb || !uid) return;
  const snap = await fbDb.ref('quote_requests').orderByChild('customerUid').equalTo(uid).once('value');
  const val = snap.val() || {};
  const updates = {};
  Object.keys(val).forEach(id => { updates[`quote_requests/${id}/dismissedByCustomer`] = true; });
  if (Object.keys(updates).length) await fbDb.ref().update(updates);
}

// --- Đánh giá ---
function getReviewsCache() {
  try { return JSON.parse(localStorage.getItem(CACHE_KEYS.REVIEWS) || '{}'); } catch { return {}; }
}

function subscribeReviews(fishId, onChange) {
  if (!fbDb) return onChange(getReviewsCache()[fishId] || []);
  fbDb.ref(`reviews/${fishId}`).on('value', snap => {
    const val = snap.val() || {};
    const list = Object.entries(val)
      .map(([id, item]) => ({ id, ...item }))
      .sort((a, b) => String(b.timestamp || '').localeCompare(String(a.timestamp || '')));
    const cache = getReviewsCache();
    cache[fishId] = list;
    safeSetCache(CACHE_KEYS.REVIEWS, cache);
    onChange(list);
  });
}

async function addReviewFirebase(fishId, review) {
  if (!fbDb) return;
  await fbDb.ref(`reviews/${fishId}`).push(review);
}

async function deleteReviewFirebase(fishId, reviewId) {
  const user = getCurrentUser();
  if (!user || user.role !== 'admin') throw new Error('Chỉ Admin mới có quyền xóa đánh giá.');
  if (!fbDb) return;
  await fbDb.ref(`reviews/${fishId}/${reviewId}`).remove();
  await addLog('Xóa đánh giá', `Xóa đánh giá (${reviewId}) tại "${fishId}"`, { fishId });
}

async function changeUserPassword(oldPassword, newPassword) {
  if (!fbAuth || !fbAuth.currentUser) throw new Error('Bạn cần đăng nhập lại trước khi đổi mật khẩu.');
  const user = fbAuth.currentUser;
  if (!user.email) throw new Error('Tài khoản này không dùng email/mật khẩu.');
  const credential = firebase.auth.EmailAuthProvider.credential(user.email, oldPassword);
  await user.reauthenticateWithCredential(credential);
  await user.updatePassword(newPassword);
  await refreshUserAccess(user);
}
  /*----------------- dữ liệu khách hàng  ---------------*/
  function getCustomerProfileCache(uid) {
  if (!uid) return null;
  try {
    return JSON.parse(localStorage.getItem(`bb_profile_${uid}`) || 'null');
  } catch {
    return null;
  }
}

function setCustomerProfileCache(uid, profile) {
  if (!uid) return;
  try {
    localStorage.setItem(`bb_profile_${uid}`, JSON.stringify(profile || {}));
  } catch (err) {
    console.warn('Không thể ghi cache hồ sơ khách hàng:', err);
  }
}

function subscribeCustomerProfile(uid, onChange) {
  if (!uid) return onChange(null);
  const cached = getCustomerProfileCache(uid);
  if (cached) onChange(cached);
  if (!fbDb) return;
  fbDb.ref(`customer_profiles/${uid}`).on('value', snap => {
    const val = snap.val();
    if (val) {
      setCustomerProfileCache(uid, val);
      onChange(val);
    }
  });
}

async function saveCustomerProfile(uid, { name, phone, address }) {
  if (!uid) throw new Error('Thiếu thông tin tài khoản.');
  const payload = {
    name: String(name || '').trim(),
    phone: String(phone || '').trim(),
    address: String(address || '').trim(),
    updatedAt: new Date().toISOString()
  };
  setCustomerProfileCache(uid, payload);

  if (fbAuth && fbAuth.currentUser && fbAuth.currentUser.uid === uid && payload.name) {
    try {
      await fbAuth.currentUser.updateProfile({ displayName: payload.name });
      await refreshUserAccess(fbAuth.currentUser);
    } catch (e) {
      console.warn('Không cập nhật được displayName Auth:', e);
    }
  }

  if (fbDb) {
    await fbDb.ref(`customer_profiles/${uid}`).set(payload);
  }
  return payload;
}
