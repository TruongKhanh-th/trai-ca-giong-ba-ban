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
  STAFF: 'bb_fb_staff_cache'
};

let quotaWarnedKeys = new Set();

// --- Hàm tiện ích chuẩn dùng chung cho toàn bộ trang ---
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
  // Chặn hoàn toàn data:image/ (base64) và javascript:
  if (/^(data:|javascript:|vbscript:)/i.test(s)) return false;
  // Chỉ cho phép URL http/https hoặc đường dẫn ảnh nội bộ images/...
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
  if (!res.ok) {
    throw new Error(`Upload Cloudinary thất bại (HTTP ${res.status})`);
  }
  const data = await res.json();
  if (!data.secure_url) {
    throw new Error('Cloudinary không trả về secure_url');
  }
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
        console.warn(`Bỏ qua cache localStorage (${key}) do đầy bộ nhớ:`, retryErr);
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

function normalizeUser(fbUser) {
  if (!fbUser) return null;
  const email = (fbUser.email || '').trim().toLowerCase();
  return {
    uid: fbUser.uid,
    name: fbUser.displayName || email.split('@')[0] || 'Khách hàng',
    email,
    role: isAdminEmail(email) ? 'admin' : 'customer'
  };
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
  if (fbAuth) {
    fbAuth.signOut().finally(() => { window.location.href = 'index.html'; });
  } else {
    window.location.href = 'index.html';
  }
}

function removeVietnameseTones(str) {
  return String(str || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase();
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
  try {
    await fbDb.ref('fish').set(mapObj);
  } catch (err) {
    console.error('Lỗi ghi danh sách cá lên Firebase:', err);
  }
}

function subscribeFishList(onChange) {
  if (!fbDb) return onChange(getFishList());
  fbDb.ref('fish').on('value', snap => {
    const val = snap.val();
    if (!val) {
      onChange(getFishList());
      return;
    }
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
    try {
      await fbDb.ref('environments').set(list);
    } catch (err) {
      console.error('Lỗi ghi environments lên Firebase:', err);
    }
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

// --- Lịch sử chỉnh sửa (chỉ lưu URL ảnh hợp lệ, bỏ base64) ---
function getLogs() {
  try {
    return JSON.parse(localStorage.getItem(CACHE_KEYS.LOGS) || '[]');
  } catch {
    return [];
  }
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
    galleryImages: Array.isArray(meta.galleryImages)
      ? meta.galleryImages.filter(isSafeImageUrl).map(u => u.trim()).slice(0, 10)
      : [],
    changes: meta.changes || detail,
    timestamp: now.toISOString(),
    time: now.toLocaleTimeString('vi-VN', { hour12: false }) + ' - ' + now.toLocaleDateString('vi-VN')
  };
  const next = [entry, ...getLogs()].slice(0, 30);
  safeSetCache(CACHE_KEYS.LOGS, toLightweightLogCache(next));
  if (fbDb) {
    try {
      await fbDb.ref(`logs/${logId}`).set(entry);
    } catch (err) {
      console.error('Lỗi ghi log lên Firebase:', err);
    }
  }
  return entry;
}

async function deleteLogEntry(logId) {
  const user = getCurrentUser();
  if (!user || user.role !== 'admin') throw new Error('Chỉ Admin mới có quyền xóa lịch sử.');
  const next = getLogs().filter(item => String(item.id) !== String(logId));
  safeSetCache(CACHE_KEYS.LOGS, toLightweightLogCache(next));
  if (fbDb) {
    try {
      await fbDb.ref(`logs/${logId}`).remove();
    } catch (err) {
      console.error('Lỗi xóa log trên Firebase:', err);
    }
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

// --- Nhân viên & ghi chú nội bộ ---
function getStaffNotes() {
  try {
    return JSON.parse(localStorage.getItem(CACHE_KEYS.STAFF) || '[]');
  } catch {
    return [];
  }
}

async function saveStaffNote(item) {
  const list = getStaffNotes();
  const id = item.id || ('staff-' + Date.now());
  const entry = {
    id,
    name: item.name,
    role: item.role || 'Nhân viên',
    phone: item.phone || '',
    note: item.note || '',
    updatedAt: new Date().toLocaleString('vi-VN')
  };
  const idx = list.findIndex(x => x.id === id);
  if (idx >= 0) list[idx] = entry;
  else list.unshift(entry);
  safeSetCache(CACHE_KEYS.STAFF, list);
  if (fbDb) {
    try {
      await fbDb.ref(`staff_notes/${id}`).set(entry);
    } catch (err) {
      console.error('Lỗi ghi staff_notes lên Firebase:', err);
    }
  }
}

async function deleteStaffNote(id) {
  const next = getStaffNotes().filter(x => x.id !== id);
  safeSetCache(CACHE_KEYS.STAFF, next);
  if (fbDb) {
    try {
      await fbDb.ref(`staff_notes/${id}`).remove();
    } catch (err) {
      console.error('Lỗi xóa staff_notes trên Firebase:', err);
    }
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

// --- Đánh giá ---
function getReviewsCache() {
  try {
    return JSON.parse(localStorage.getItem(CACHE_KEYS.REVIEWS) || '{}');
  } catch {
    return {};
  }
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

// --- Quản lý sửa/xóa môi trường & đổi mật khẩu ---
async function updateEnvironmentOption(oldEnvName, newEnvName) {
  const oldClean = String(oldEnvName || '').trim();
  const newClean = String(newEnvName || '').trim();
  if (!oldClean || !newClean) return getEnvironmentsList();

  const currentList = getEnvironmentsList();
  const updatedList = [...new Set(currentList.map(env => (env === oldClean ? newClean : env)))];
  safeSetCache(CACHE_KEYS.ENVS, updatedList);
  if (fbDb) {
    try {
      await fbDb.ref('environments').set(updatedList);
    } catch (err) {
      console.error('Lỗi cập nhật environments trên Firebase:', err);
    }
  }

  const fishList = getFishList();
  let changed = false;
  const nextFish = fishList.map(f => {
    if (f.env === oldClean) {
      changed = true;
      return { ...f, env: newClean };
    }
    return f;
  });
  if (changed) {
    await saveFishList(nextFish);
  }
  return updatedList;
}

async function deleteEnvironmentOption(envName) {
  const target = String(envName || '').trim();
  if (!target) return getEnvironmentsList();

  const updatedList = getEnvironmentsList().filter(env => env !== target);
  safeSetCache(CACHE_KEYS.ENVS, updatedList);
  if (fbDb) {
    try {
      await fbDb.ref('environments').set(updatedList);
    } catch (err) {
      console.error('Lỗi xóa environments trên Firebase:', err);
    }
  }
  return updatedList;
}

async function changeUserPassword(oldPassword, newPassword) {
  if (!fbAuth || !fbAuth.currentUser) {
    throw new Error('Bạn cần đăng nhập lại trước khi đổi mật khẩu.');
  }
  const user = fbAuth.currentUser;
  if (!user.email) {
    throw new Error('Tài khoản này không dùng email/mật khẩu.');
  }
  const credential = firebase.auth.EmailAuthProvider.credential(user.email, oldPassword);
  await user.reauthenticateWithCredential(credential);
  await user.updatePassword(newPassword);
}