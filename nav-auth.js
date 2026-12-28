// nav-auth.js
function getSupabaseClient() {
    return window.db || window.sb || null;
}

async function syncNavbarAuth() {
    const sb = getSupabaseClient();
    if (!sb) return;

    const userAction = document.querySelector('.user-action');
    if (!userAction) return;

    const loginBtn = userAction.querySelector('.login-btn');
    const avatarImg = userAction.querySelector('.avatar-icon');

    if (avatarImg && !avatarImg.dataset.defaultSrc) {
        avatarImg.dataset.defaultSrc = avatarImg.getAttribute('src') || '';
    }

    try {
        const { data: { session } } = await sb.auth.getSession();

        if (session && session.user) {
            const { data: profile } = await sb
                .from('profiles')
                .select('display_name, avatar_url')
                .eq('id', session.user.id)
                .maybeSingle();

            const displayName = profile?.display_name || session.user.user_metadata?.display_name || 'Hồ sơ';
            const avatarUrl = profile?.avatar_url || session.user.user_metadata?.avatar_url || '';

            if (loginBtn) {
                loginBtn.textContent = 'Hồ sơ';
                loginBtn.setAttribute('href', 'profile.html');
                loginBtn.title = displayName;
            }
            if (avatarImg && avatarUrl) {
                avatarImg.onerror = () => {
                    avatarImg.onerror = null;
                    if (avatarImg.dataset.defaultSrc) {
                        avatarImg.src = avatarImg.dataset.defaultSrc;
                    }
                };
                avatarImg.src = avatarUrl;
            }
        } else {
            if (loginBtn) {
                loginBtn.textContent = 'Đăng nhập';
                loginBtn.setAttribute('href', 'login.html');
                loginBtn.removeAttribute('title');
            }
            if (avatarImg && avatarImg.dataset.defaultSrc) {
                avatarImg.src = avatarImg.dataset.defaultSrc;
            }
        }
    } catch (err) {
        console.error('Lỗi đồng bộ thanh điều hướng:', err);
    }
}

window.syncNavbarAuth = syncNavbarAuth;

document.addEventListener('DOMContentLoaded', () => {
    syncNavbarAuth();

    const sb = getSupabaseClient();
    if (sb && !window.__poontagiAuthBound) {
        window.__poontagiAuthBound = true;
        sb.auth.onAuthStateChange(() => {
            setTimeout(() => {
                syncNavbarAuth();
            }, 0);
        });
    }
});
