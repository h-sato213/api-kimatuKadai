const AUTH_API_URL = '/sns/auth';
const TIMELINE_API_URL = '/sns';

// 初期表示：認証ボタンの切り替えとタイムライン取得を実行
document.addEventListener('DOMContentLoaded', () => {
    updateAuthUI();
    fetchTimeline();
});

// ログイン状態に応じてヘッダーボタンの表示を更新
function updateAuthUI() {
    const token = localStorage.getItem('jwt_token');
    const btnOpenAuth = document.getElementById('btn-open-auth');
    const btnLogout = document.getElementById('btn-logout');

    if (token) {
        btnOpenAuth.classList.add('hidden');
        btnLogout.classList.remove('hidden');
    } else {
        btnLogout.classList.add('hidden');
        btnOpenAuth.classList.remove('hidden');
    }
}

// モーダルを開く
function openAuthModal(defaultTab = 'login') {
    switchAuthTab(defaultTab);
    document.getElementById('auth-modal').classList.remove('hidden');
}

// モーダルを閉じる
function closeAuthModal() {
    document.getElementById('auth-modal').classList.add('hidden');
    const messageBox = document.getElementById('auth-message');
    messageBox.className = 'message';
    messageBox.textContent = '';
}

// モーダル外側の暗い背景クリックで閉じる
function closeModalOnBackdrop(event) {
    if (event.target.id === 'auth-modal') {
        closeAuthModal();
    }
}

// ログイン・新規登録タブ切り替え
function switchAuthTab(mode) {
    const loginForm = document.getElementById('login-form');
    const registerForm = document.getElementById('register-form');
    const tabLogin = document.getElementById('tab-login');
    const tabRegister = document.getElementById('tab-register');
    const messageBox = document.getElementById('auth-message');

    messageBox.className = 'message';
    messageBox.textContent = '';

    if (mode === 'login') {
        loginForm.classList.remove('hidden');
        registerForm.classList.add('hidden');
        tabLogin.classList.add('active');
        tabRegister.classList.remove('active');
    } else {
        loginForm.classList.add('hidden');
        registerForm.classList.remove('hidden');
        tabLogin.classList.remove('active');
        tabRegister.classList.add('active');
    }
}

// ログイン・新規登録の送信処理
async function handleAuth(event, type) {
    event.preventDefault();
    const messageBox = document.getElementById('auth-message');
    messageBox.className = 'message';

    let endpoint = '';
    let payload = {};

    if (type === 'login') {
        endpoint = `${AUTH_API_URL}/login`;
        payload = {
            username: document.getElementById('login-username').value,
            password: document.getElementById('login-password').value
        };
    } else {
        endpoint = `${AUTH_API_URL}/register`;
        payload = {
            username: document.getElementById('reg-username').value,
            password: document.getElementById('reg-password').value
        };
    }

    try {
        const response = await fetch(endpoint, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(payload)
        });

        if (!response.ok) {
            throw new Error(`URL [${response.url}] への通信でエラーが発生しました (ステータス: ${response.status})`);
        }

        const data = await response.json();

        if (data.token) {
            localStorage.setItem('jwt_token', data.token);
        }

        document.getElementById('login-form').reset();
        document.getElementById('register-form').reset();

        closeAuthModal();
        updateAuthUI();
        fetchTimeline();

    } catch (error) {
        messageBox.className = 'message error';
        messageBox.textContent = error.message;
    }
}

// タイムラインデータ取得（未ログインでも実行可能）
async function fetchTimeline() {
    const statusBox = document.getElementById('status-box');
    const timelineList = document.getElementById('timeline-list');
    const token = localStorage.getItem('jwt_token');

    statusBox.className = 'status-message info';
    statusBox.style.display = 'block';
    statusBox.textContent = '読み込み中...';
    timelineList.innerHTML = '';

    const headers = {
        'Content-Type': 'application/json'
    };
    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }

    try {
        const response = await fetch(TIMELINE_API_URL, {
            method: 'GET',
            headers: headers
        });

        if ((response.status === 401 || response.status === 403) && token) {
            localStorage.removeItem('jwt_token');
            updateAuthUI();
            fetchTimeline();
            return;
        }

        if (!response.ok) {
            throw new Error(`データの取得に失敗しました (ステータス: ${response.status})`);
        }

        const uploads = await response.json();

        if (!uploads || uploads.length === 0) {
            statusBox.className = 'status-message info';
            statusBox.style.display = 'block';
            statusBox.textContent = '投稿がまだありません。';
            return;
        }

        statusBox.style.display = 'none';
        renderUploads(uploads);

    } catch (error) {
        statusBox.className = 'status-message error';
        statusBox.style.display = 'block';
        statusBox.textContent = error.message;
    }
}

// 投稿カードの描画
// 投稿カードの描画（いいねボタン付き）
// 投稿カードの描画（初期表示時のいいね状態チェック付き）
function renderUploads(uploads) {
    const timelineList = document.getElementById('timeline-list');
    const token = localStorage.getItem('jwt_token');

    uploads.forEach(item => {
        const postId = item.uid ?? item.uId ?? '-';
        const parentId = item.parentId;
        const formattedDate = formatDateTime(item.createdAt);

        const card = document.createElement('div');
        card.className = 'post-card';

        const replyHtml = (parentId && parentId > 0)
            ? `<div class="reply-badge">返信先投稿 ID: #${escapeHtml(String(parentId))}</div>`
            : '';

        card.innerHTML = `
      <div class="post-header">
        <span class="user-badge">ユーザーID: ${escapeHtml(String(item.userId))}</span>
        <span>${escapeHtml(formattedDate)}</span>
      </div>
      ${replyHtml}
      <div class="post-title">${escapeHtml(item.title || '')}</div>
      <div class="post-footer">
        <span>投稿ID: #${escapeHtml(String(postId))}</span>
        <button class="btn-favorite" onclick="toggleFavorite(this, ${postId})">♡ いいね</button>
      </div>
    `;

        timelineList.appendChild(card);

        // ログイン中の場合、その投稿をすでにいいね済みか確認してボタンを更新
        if (token && postId !== '-') {
            const favButton = card.querySelector('.btn-favorite');
            checkFavoriteStatus(favButton, postId, token);
        }
    });
}

// 各投稿のいいね状態を取得してボタン表示を切り替える (GET /sns/favoriteExists/{uId})
async function checkFavoriteStatus(buttonElement, uId, token) {
    try {
        const response = await fetch(`${TIMELINE_API_URL}/favoriteExists/${uId}`, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            }
        });

        if (!response.ok) {
            return;
        }

        // ResponseEntity<Boolean> の true / false を取得
        const exists = await response.json();

        if (exists === true) {
            buttonElement.classList.add('liked');
            buttonElement.textContent = '♥ いいね済み';
        }
    } catch (error) {
        console.error(`投稿 #${uId} のいいね状態取得に失敗しました:`, error);
    }
}

// いいね登録・解除の切り替え処理
async function toggleFavorite(buttonElement, uId) {
    const token = localStorage.getItem('jwt_token');

    // 未ログインの場合はログインモーダルを開く
    if (!token) {
        openAuthModal('login');
        return;
    }

    // ボタンに 'liked' クラスが付いているかどうかで登録・解除を判定
    const isLiked = buttonElement.classList.contains('liked');
    const endpoint = isLiked
        ? `${TIMELINE_API_URL}/favorite/${uId}/delete`
        : `${TIMELINE_API_URL}/favorite/${uId}`;
    const method = isLiked ? 'DELETE' : 'POST';

    try {
        const response = await fetch(endpoint, {
            method: method,
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            }
        });

        if (response.status === 401 || response.status === 403) {
            logout('セッションが切れました。再度ログインしてください。');
            return;
        }

        if (!response.ok) {
            throw new Error(`通信に失敗しました (ステータス: ${response.status})`);
        }

        // 204 No Content（解除成功）と 200 OK（登録成功）の両方に対応
        if (isLiked) {
            buttonElement.classList.remove('liked');
            buttonElement.textContent = '♡ いいね';
        } else {
            buttonElement.classList.add('liked');
            buttonElement.textContent = '♥ いいね済み';
        }

    } catch (error) {
        alert(error.message);
    }
}

// 日時フォーマット変換
function formatDateTime(createdAt) {
    if (!createdAt) return '';
    if (Array.isArray(createdAt)) {
        const [y, m, d, h = 0, min = 0] = createdAt;
        return `${y}/${String(m).padStart(2, '0')}/${String(d).padStart(2, '0')} ${String(h).padStart(2, '0')}:${String(min).padStart(2, '0')}`;
    }
    const date = new Date(createdAt);
    if (isNaN(date.getTime())) return String(createdAt);
    return date.toLocaleString('ja-JP', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
    });
}

// HTMLエスケープ
function escapeHtml(str) {
    return str
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}

// ログアウト処理
function logout() {
    localStorage.removeItem('jwt_token');
    updateAuthUI();
    fetchTimeline();
}
