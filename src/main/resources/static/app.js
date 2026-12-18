const AUTH_API_URL = '/sns/auth';
const TIMELINE_API_URL = '/sns';

// ★この3行がファイルの先頭にあるか確認してください
let allUploads = [];
let allFavoriteCounts = {};
let currentMainTab = 'timeline';
// 初期表示：認証ボタンの切り替えとタイムライン取得を実行
document.addEventListener('DOMContentLoaded', () => {
    updateAuthUI();
    fetchTimeline();
});

// ログイン状態に応じてヘッダーボタンの表示を更新
// ログイン状態に応じてボタンの表示を更新
function updateAuthUI() {
    const token = localStorage.getItem('jwt_token');
    const btnOpenAuth = document.getElementById('btn-open-auth');
    const btnLogout = document.getElementById('btn-logout');
    const fabPostBtn = document.getElementById('fab-post-btn'); // ★ID変更

    if (token) {
        btnOpenAuth.classList.add('hidden');
        btnLogout.classList.remove('hidden');
        fabPostBtn.classList.remove('hidden'); // ★右下ボタンを表示
    } else {
        btnLogout.classList.add('hidden');
        btnOpenAuth.classList.remove('hidden');
        fabPostBtn.classList.add('hidden'); // ★右下ボタンを隠す
    }
}

// 投稿モーダルを開く
function openPostModal() {
    document.getElementById('post-error-msg').textContent = '';
    document.getElementById('post-modal').classList.remove('hidden');
    document.getElementById('post-title-input').focus();
}

// 投稿モーダルを閉じる
function closePostModal() {
    document.getElementById('post-modal').classList.add('hidden');
    document.getElementById('post-error-msg').textContent = '';
}

// 投稿モーダル外側の背景クリックで閉じる
function closePostModalOnBackdrop(event) {
    if (event.target.id === 'post-modal') {
        closePostModal();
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
// タイムラインデータといいね数を一括取得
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

        const favoriteCounts = {};
        if (Array.isArray(rawCounts)) {
            rawCounts.forEach(item => {
                const id = item.upId;
                if (id !== undefined) {
                    favoriteCounts[id] = item.favoriteCount ?? 0;
                }
            });
        }

        // 取得結果をグローバル変数に保存
        allUploads = Array.isArray(uploads) ? uploads : [];
        allFavoriteCounts = favoriteCounts;

        // 現在のタブ状態に合わせて描画
        if (currentMainTab === 'search') {
            handleSearch();
        } else {
            displayUploads(allUploads, '投稿がまだありません。');
        }

    } catch (error) {
        statusBox.className = 'status-message error';
        statusBox.style.display = 'block';
        statusBox.textContent = error.message;
    }
}

// 投稿カードの描画
// 投稿カードの描画（いいねボタン付き）
// 投稿カードの描画（初期表示時のいいね状態チェック付き）
// 投稿カードの描画（ユーザーネーム表示に対応）
function renderUploads(uploads, favoriteCounts = {}) {
    const timelineList = document.getElementById('timeline-list');
    const token = localStorage.getItem('jwt_token');

    uploads.forEach(item => {
        const postId = item.upId ?? '-';
        const parentId = item.parentId;
        const formattedDate = formatDateTime(item.createdAt);
        const count = favoriteCounts[postId] ?? 0;

        // username が含まれていればユーザー名を表示、なければユーザーIDを表示
        const displayName = item.username
            ? escapeHtml(String(item.username))
            : `ユーザーID: ${escapeHtml(String(item.userId))}`;

        const card = document.createElement('div');
        card.className = 'post-card';

        const replyHtml = (parentId && parentId > 0)
            ? `<div class="reply-badge">返信先投稿 ID: #${escapeHtml(String(parentId))}</div>`
            : '';

        card.innerHTML = `
      <div class="post-header">
        <span class="user-badge">@${displayName}</span>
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
async function handleCreatePost(event) {
    event.preventDefault();
    const token = localStorage.getItem('jwt_token');
    const titleInput = document.getElementById('post-title-input');
    const errorMsg = document.getElementById('post-error-msg');
    const submitBtn = event.target.querySelector('button[type="submit"]');

    if (!token) {
        openAuthModal('login');
        return;
    }

    const title = titleInput.value.trim();
    if (!title) {
        errorMsg.textContent = '投稿内容を入力してください。';
        return;
    }

    errorMsg.textContent = '';
    submitBtn.disabled = true;

    try {
        const response = await fetch(TIMELINE_API_URL, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                title: title
            })
        });

        if (response.status === 401 || response.status === 403) {
            logout('セッションが切れました。再度ログインしてください。');
            return;
        }

        if (!response.ok) {
            throw new Error(`投稿に失敗しました (ステータス: ${response.status})`);
        }

        // 201 Created のレスポンスを受け取り、フォームを空にしてタイムラインを再取得
        await response.json();
        titleInput.value = '';
        closePostModal(); // ★投稿成功後にモーダルを閉じる
        fetchTimeline();

    } catch (error) {
        errorMsg.textContent = error.message;
    } finally {
        submitBtn.disabled = false;
    }
}
// タイムラインタブと検索タブの切り替え
function switchMainTab(tab) {
    currentMainTab = tab;
    const tabTimeline = document.getElementById('nav-tab-timeline');
    const tabSearch = document.getElementById('nav-tab-search');
    const searchBox = document.getElementById('search-box');

    if (tab === 'timeline') {
        tabTimeline.classList.add('active');
        tabSearch.classList.remove('active');
        searchBox.classList.add('hidden');
        displayUploads(allUploads, '投稿がまだありません。');
    } else {
        tabTimeline.classList.remove('active');
        tabSearch.classList.add('active');
        searchBox.classList.remove('hidden');
        document.getElementById('search-input').focus();
        handleSearch();
    }
}

// 検索キーワードによる絞り込み処理
function handleSearch() {
    const keyword = document.getElementById('search-input').value.trim().toLowerCase();

    if (!keyword) {
        displayUploads(allUploads, 'キーワードを入力して投稿を検索できます。');
        return;
    }

    // 投稿本文（title）またはユーザー名（username）にキーワードが含まれるものを抽出
    const filtered = allUploads.filter(item => {
        const title = (item.title || '').toLowerCase();
        const username = (item.username || '').toLowerCase();
        return title.includes(keyword) || username.includes(keyword);
    });

    displayUploads(filtered, `「${keyword}」に一致する投稿は見つかりませんでした。`);
}

// 検索入力のクリア
function clearSearch() {
    const input = document.getElementById('search-input');
    input.value = '';
    input.focus();
    handleSearch();
}

// 投稿リストの表示制御（0件時のメッセージ表示を含む）
function displayUploads(targetUploads, emptyMessage) {
    const statusBox = document.getElementById('status-box');
    const timelineList = document.getElementById('timeline-list');
    timelineList.innerHTML = '';

    if (!targetUploads || targetUploads.length === 0) {
        statusBox.className = 'status-message info';
        statusBox.style.display = 'block';
        statusBox.textContent = emptyMessage;
        return;
    }

    statusBox.style.display = 'none';
    renderUploads(targetUploads, allFavoriteCounts);
}

