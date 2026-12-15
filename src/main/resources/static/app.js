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
        if (!response.ok) {
            // サーバーから返されたエラー詳細（メッセージ）も読み取って表示する
            const errorDetail = await response.text();
            throw new Error(`エラー (${response.status}): ${errorDetail || response.url}`);
        }
    }
}

// タイムラインデータといいね数を一括取得 (GET /sns & GET /sns/favoriteCount)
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
        // タイムライン一覧と、全投稿のいいね数リストを同時に取得
        const [timelineRes, countsRes] = await Promise.all([
            fetch(TIMELINE_API_URL, { method: 'GET', headers: headers }),
            fetch(`${TIMELINE_API_URL}/favoriteCount`, { method: 'GET', headers: headers })
        ]);

        if ((timelineRes.status === 401 || timelineRes.status === 403) && token) {
            localStorage.removeItem('jwt_token');
            updateAuthUI();
            fetchTimeline();
            return;
        }

        if (!timelineRes.ok) {
            throw new Error(`データの取得に失敗しました (ステータス: ${timelineRes.status})`);
        }

        const uploads = await timelineRes.json();
        const rawCounts = countsRes.ok ? await countsRes.json() : [];

        // List<FavoriteCount> の配列を { 投稿ID: いいね数 } の形に変換
        const favoriteCounts = {};
        if (Array.isArray(rawCounts)) {
            rawCounts.forEach(item => {
                const id = item.upId; // ★ item.uid ?? item.uId から変更
                if (id !== undefined) {
                    favoriteCounts[id] = item.favoriteCount ?? 0;
                }
            });
        }

        if (!uploads || uploads.length === 0) {
            statusBox.className = 'status-message info';
            statusBox.style.display = 'block';
            statusBox.textContent = '投稿がまだありません。';
            return;
        }

        statusBox.style.display = 'none';
        renderUploads(uploads, favoriteCounts);

    } catch (error) {
        statusBox.className = 'status-message error';
        statusBox.style.display = 'block';
        statusBox.textContent = error.message;
    }
}

// 投稿カードの描画
// 投稿カードの描画（いいねボタン付き）
// 投稿カードの描画（初期表示時のいいね状態チェック付き）
function renderUploads(uploads, favoriteCounts = {}) {
    const timelineList = document.getElementById('timeline-list');
    const token = localStorage.getItem('jwt_token');

    uploads.forEach(item => {
        const postId = item.upId ?? '-'; // ★ item.uid ?? item.uId から変更
        const parentId = item.parentId;
        const formattedDate = formatDateTime(item.createdAt);
        // 該当投稿のいいね数を取得（存在しない場合は 0）
        const count = favoriteCounts[postId] ?? 0;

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
        <button class="btn-favorite" data-count="${count}" onclick="toggleFavorite(this, ${postId})">
          ♡ いいね <span class="fav-count">${count}</span>
        </button>
      </div>
    `;

        timelineList.appendChild(card);

        // ログイン中の場合、いいね済みか確認してボタンを更新
        if (token && postId !== '-') {
            const favButton = card.querySelector('.btn-favorite');
            checkFavoriteStatus(favButton, postId, token);
        }
    });
}

// 各投稿のいいね状態を取得してボタン表示を切り替える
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

        const exists = await response.json();
        const currentCount = Number(buttonElement.dataset.count || 0);

        if (exists === true) {
            buttonElement.classList.add('liked');
            buttonElement.innerHTML = `♥ いいね済み <span class="fav-count">${currentCount}</span>`;
        }
    } catch (error) {
        console.error(`投稿 #${uId} のいいね状態取得に失敗しました:`, error);
    }
}

// いいね登録・解除の切り替え処理（数値の増減付き）
async function toggleFavorite(buttonElement, uId) {
    const token = localStorage.getItem('jwt_token');

    if (!token) {
        openAuthModal('login');
        return;
    }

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

        // 現在のカウント数を取得して +1 または -1 する
        let currentCount = Number(buttonElement.dataset.count || 0);

        if (isLiked) {
            currentCount = Math.max(0, currentCount - 1);
            buttonElement.dataset.count = currentCount;
            buttonElement.classList.remove('liked');
            buttonElement.innerHTML = `♡ いいね <span class="fav-count">${currentCount}</span>`;
        } else {
            currentCount += 1;
            buttonElement.dataset.count = currentCount;
            buttonElement.classList.add('liked');
            buttonElement.innerHTML = `♥ いいね済み <span class="fav-count">${currentCount}</span>`;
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
// ログアウト処理（画面のリストも完全にクリアする）
function logout(optionalMessage) {
    localStorage.removeItem('jwt_token');
    document.getElementById('timeline-list').innerHTML = ''; // 表示を完全にリセット
    updateAuthUI();
    fetchTimeline();

    if (optionalMessage) {
        openAuthModal('login');
        const messageBox = document.getElementById('auth-message');
        messageBox.className = 'message error';
        messageBox.textContent = optionalMessage;
    }
}

