// js/nav-auth.js
async function syncNavbarAuth() {
    if (!window.sb) return;

    const { data: { session } } = await window.sb.auth.getSession();
    const userAction = document.querySelector('.user-action');
    if (!userAction) return;

    const loginBtn = userAction.querySelector('.login-btn');
    const avatarImg = userAction.querySelector('.avatar-icon');

    if (session && session.user) {
        if (loginBtn) {
            loginBtn.textContent = 'Hồ sơ';
            loginBtn.setAttribute('href', 'profile.html');
        }
        if (avatarImg && session.user.user_metadata?.avatar_url) {
            avatarImg.src = session.user.user_metadata.avatar_url;
        }
    } else {
        if (loginBtn) {
            loginBtn.textContent = 'Đăng nhập';
            loginBtn.setAttribute('href', 'login.html');
        }
    }
}

document.addEventListener('DOMContentLoaded', () => {
    syncNavbarAuth();
    if (window.sb) {
        window.sb.auth.onAuthStateChange(() => {
            syncNavbarAuth();
        });
    }
});