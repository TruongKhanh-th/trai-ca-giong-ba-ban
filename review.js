// ========================
// 🔹 Đánh giá & Phản hồi Firebase (dùng chung fbDb/fbAuth từ data.js)
// ========================
const reviewFishKey = document.title
  .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  .toLowerCase().replace(/\s+/g, '-');

let fbCurrentUser = null;
let fbLastReviewsData = null;

function initGoogleLoginButton() {
  if (!fbAuth || !googleProvider) return;
  const loginBtn = document.createElement('button');
  loginBtn.type = 'button';
  loginBtn.className = 'btn';
  loginBtn.textContent = '🔑 Đăng nhập Google';
  loginBtn.style.margin = '10px';
  document.body.insertBefore(loginBtn, document.body.firstChild);

  loginBtn.addEventListener('click', () => {
    if (fbCurrentUser) fbAuth.signOut();
    else fbAuth.signInWithPopup(googleProvider);
  });

  fbAuth.onAuthStateChanged(user => {
    fbCurrentUser = user;
    setSessionCache(normalizeUser(user));
    loginBtn.textContent = user ? `👋 ${user.displayName} (Đăng xuất)` : '🔑 Đăng nhập Google';
    renderFbReviews(fbLastReviewsData);
  });
}

function replyReview(reviewId) {
  if (!fbDb) return;
  const replyName = prompt('Nhập tên của bạn:');
  if (!replyName) return;
  const replyText = prompt('Nhập nội dung trả lời:');
  if (!replyText) return;

  fbDb.ref(`reviews/${reviewFishKey}/${reviewId}/replies`).push({
    name: replyName.trim(),
    text: replyText.trim(),
    timestamp: new Date().toISOString()
  });
}

function deleteReview(reviewId) {
  const user = getCurrentUser();
  if (!user || user.role !== 'admin') {
    alert('Chỉ admin mới có thể xóa đánh giá!');
    return;
  }
  if (confirm('Bạn có chắc muốn xóa đánh giá này?')) {
    fbDb.ref(`reviews/${reviewFishKey}/${reviewId}`).remove();
  }
}

function deleteReply(reviewId, replyId) {
  const user = getCurrentUser();
  if (!user || user.role !== 'admin') {
    alert('Chỉ admin mới có thể xóa phản hồi!');
    return;
  }
  if (confirm('Bạn có chắc muốn xóa phản hồi này?')) {
    fbDb.ref(`reviews/${reviewFishKey}/${reviewId}/replies/${replyId}`).remove();
  }
}

function renderFbReviews(data) {
  fbLastReviewsData = data;
  const listContainer = document.getElementById('reviewList');
  const avgRating = document.getElementById('avgRating');
  const totalReviews = document.getElementById('totalReviews');
  if (!listContainer || !avgRating || !totalReviews) return;

  listContainer.innerHTML = '';
  if (!data) {
    listContainer.innerHTML = '<p>Chưa có đánh giá nào.</p>';
    avgRating.textContent = '0';
    totalReviews.textContent = '0';
    return;
  }

  const entries = Object.entries(data).reverse();
  let total = 0;
  let count = 0;
  const sessionUser = getCurrentUser();
  const isAdmin = Boolean(sessionUser && sessionUser.role === 'admin');

  entries.forEach(([id, r]) => {
    total += Number(r.rating || 0);
    count++;

    const div = document.createElement('div');
    div.className = 'review-item';
    div.innerHTML = `
      <strong>${r.userName || r.name || 'Khách hàng'}</strong> - Điểm: <b>${r.rating}/10</b><br>
      ${r.content}<br>
      <small>${new Date(r.timestamp).toLocaleString('vi-VN')}</small><br>
      <button type="button" class="btn" style="background:#666;" onclick="replyReview('${id}')">Trả lời</button>
      ${isAdmin ? `<button type="button" class="btn btn-del" onclick="deleteReview('${id}')">Xóa</button>` : ''}
    `;

    if (r.replies) {
      Object.entries(r.replies).forEach(([rid, rep]) => {
        const repDiv = document.createElement('div');
        repDiv.className = 'reply';
        repDiv.style.marginLeft = '20px';
        repDiv.style.background = '#eef';
        repDiv.style.padding = '6px';
        repDiv.style.borderRadius = '6px';
        repDiv.innerHTML = `
          <strong>${rep.name}:</strong> ${rep.text}<br>
          <small>${new Date(rep.timestamp).toLocaleString('vi-VN')}</small><br>
          ${isAdmin ? `<button type="button" class="btn btn-del" style="background:#b32d2e;padding:3px 6px;" onclick="deleteReply('${id}','${rid}')">Xóa</button>` : ''}
        `;
        div.appendChild(repDiv);
      });
    }

    listContainer.appendChild(div);
  });

  avgRating.textContent = (total / count).toFixed(1);
  totalReviews.textContent = String(count);
}

if (document.getElementById('reviewList') && fbDb) {
  initGoogleLoginButton();
  fbDb.ref(`reviews/${reviewFishKey}`).on('value', snap => renderFbReviews(snap.val()));
}