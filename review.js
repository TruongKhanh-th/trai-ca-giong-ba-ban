// ========================
// 🔹 Đánh giá & Phản hồi Firebase (dùng chung fbDb/fbAuth từ data.js)
// ========================
const reviewFishId = new URLSearchParams(window.location.search).get('id') || '';

let fbLastReviewsData = null;
let fbReviewRef = null;

function escapeReviewHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatReviewTime(timestamp) {
  const d = timestamp ? new Date(timestamp) : null;
  return d && !Number.isNaN(d.getTime()) ? d.toLocaleString('vi-VN') : '';
}

function replyReview(reviewId) {
  if (!fbDb || !reviewFishId || !reviewId) return;
  const user = getCurrentUser();
  const replyName = (user && user.name) || prompt('Nhập tên của bạn:');
  if (!replyName) return;
  const replyText = prompt('Nhập nội dung trả lời:');
  if (!replyText || !replyText.trim()) return;

  fbDb.ref(`reviews/${reviewFishId}/${reviewId}/replies`).push({
    name: String(replyName).trim(),
    userEmail: (user && user.email) || '',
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
  if (!fbDb || !reviewFishId || !reviewId) return;
  if (confirm('Bạn có chắc muốn xóa đánh giá này?')) {
    fbDb.ref(`reviews/${reviewFishId}/${reviewId}`).remove();
  }
}

function deleteReply(reviewId, replyId) {
  const user = getCurrentUser();
  if (!user || user.role !== 'admin') {
    alert('Chỉ admin mới có thể xóa phản hồi!');
    return;
  }
  if (!fbDb || !reviewFishId || !reviewId || !replyId) return;
  if (confirm('Bạn có chắc muốn xóa phản hồi này?')) {
    fbDb.ref(`reviews/${reviewFishId}/${reviewId}/replies/${replyId}`).remove();
  }
}

function renderFbReviews(data) {
  fbLastReviewsData = data;
  const listContainer = document.getElementById('reviewList');
  const avgRating = document.getElementById('avgRating');
  const totalReviews = document.getElementById('totalReviews');
  if (!listContainer || !avgRating || !totalReviews) return;

  listContainer.innerHTML = '';
  if (!data || typeof data !== 'object') {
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
    if (!r || typeof r !== 'object') return;
    const score = Number(r.score ?? r.rating ?? 0);
    total += score;
    count++;

    const safeId = escapeReviewHtml(id);
    const div = document.createElement('div');
    div.className = 'review-item';
    div.innerHTML = `
      <strong>${escapeReviewHtml(r.userName || r.name || 'Khách hàng')}</strong> - Điểm: <b>${score}/10</b><br>
      ${escapeReviewHtml(r.content || '')}<br>
      <small>${escapeReviewHtml(formatReviewTime(r.timestamp || r.time))}</small><br>
      <button type="button" class="btn" style="background:#666;" onclick="replyReview('${safeId}')">Trả lời</button>
      ${isAdmin ? `<button type="button" class="btn btn-del" onclick="deleteReview('${safeId}')">Xóa</button>` : ''}
    `;

    if (r.replies && typeof r.replies === 'object') {
      Object.entries(r.replies).forEach(([rid, rep]) => {
        if (!rep || typeof rep !== 'object') return;
        const safeRid = escapeReviewHtml(rid);
        const repDiv = document.createElement('div');
        repDiv.className = 'reply';
        repDiv.style.marginLeft = '20px';
        repDiv.style.background = '#eef';
        repDiv.style.padding = '6px';
        repDiv.style.borderRadius = '6px';
        repDiv.innerHTML = `
          <strong>${escapeReviewHtml(rep.name || 'Phản hồi')}:</strong> ${escapeReviewHtml(rep.text || '')}<br>
          <small>${escapeReviewHtml(formatReviewTime(rep.timestamp))}</small><br>
          ${isAdmin ? `<button type="button" class="btn btn-del" style="background:#b32d2e;padding:3px 6px;" onclick="deleteReply('${safeId}','${safeRid}')">Xóa</button>` : ''}
        `;
        div.appendChild(repDiv);
      });
    }

    listContainer.appendChild(div);
  });

  avgRating.textContent = count ? (total / count).toFixed(1) : '0';
  totalReviews.textContent = String(count);
}

if (document.getElementById('reviewList') && fbDb && reviewFishId) {
  if (fbAuth) {
    fbAuth.onAuthStateChanged(user => {
      setSessionCache(normalizeUser(user));
      renderFbReviews(fbLastReviewsData);
    });
  }
  fbReviewRef = fbDb.ref(`reviews/${reviewFishId}`);
  fbReviewRef.on('value', snap => renderFbReviews(snap.val()));
}