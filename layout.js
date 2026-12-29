// 0. Tự nhớ nền đã chọn ngay khi mở/chuyển trang
try {
    if (localStorage.getItem("poontagi_bg") === "alt") {
        document.documentElement.dataset.bg = "alt";
    }
} catch (e) {}

// Tự gắn / cập nhật favicon cho mọi trang có gọi layout.js
const FAVICON_SRC = "poontagi_logo.png?v=2";
let favicon = document.querySelector('link[rel~="icon"]');
if (!favicon) {
    favicon = document.createElement("link");
    favicon.rel = "icon";
    document.head.appendChild(favicon);
}
favicon.href = FAVICON_SRC;

document.addEventListener("DOMContentLoaded", () => {
    // 1. Tự thêm Font Awesome nếu trang chưa có (để hiện icon)
    if (!document.querySelector('link[href*="font-awesome"]')) {
        const fa = document.createElement("link");
        fa.rel = "stylesheet";
        fa.href = "https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0/css/all.min.css";
        document.head.appendChild(fa);
    }

    // 2. Xác định trang hiện tại để highlight trên menu
    const currentPath = window.location.pathname.split("/").pop() || "index.html";
    const isCurrent = (file) =>
        currentPath === file || currentPath === file.replace(".html", "");

    const navItems = [
        { href: "index.html", label: "Trang chủ" },
        { href: "bio.html", label: "Tiểu sử" },
        { href: "diary.html", label: "Nhật ký" },
        { href: "crush.html", label: "Hành trình Crush" },
        { href: "raw.html", label: "Raw Source" },
        { href: "forum.html", label: "Forum" },
        { href: "services.html", label: "Dịch vụ" },
        { href: "gopy.html", label: "Góp ý" }
    ];

    const linksHTML = navItems
        .map(
            (item) =>
                `<li><a href="${item.href}" class="${isCurrent(item.href) ? "active-nav" : ""}">${item.label}</a></li>`
        )
        .join("");

    // 3. Chèn Banner / Navbar ở đầu trang (chỉ có chữ POONTAGI, không ảnh logo)
    if (!document.getElementById("navbar")) {
        const navbarHTML = `
            <nav id="navbar">
                <a href="index.html" class="logo">POONTAGI</a>
                <button class="menu-toggle" id="menuToggle" aria-label="Mở menu">
                    <i class="fas fa-bars"></i>
                </button>
                <ul class="nav-links" id="navLinks">
                    ${linksHTML}
                </ul>
                <div class="user-action">
                    <a href="login.html" class="login-btn">Log In</a>
                    <a href="profile.html">
                        <img src="https://via.placeholder.com/40" alt="Avatar" class="avatar-icon">
                    </a>
                </div>
            </nav>
        `;
        document.body.insertAdjacentHTML("afterbegin", navbarHTML);
    }

    // 3.5. Thanh thông báo toàn web (đọc khóa "announcement" từ site_content)
    (() => {
        const isSafeAnnUrl = (url) => {
            const s = String(url || "").trim();
            if (!s) return false;
            if (s.startsWith("#") || /^[a-zA-Z0-9_./-]+\.html([?#].*)?$/.test(s)) return true;
            try {
                const parsed = new URL(s, window.location.origin);
                return parsed.protocol === "http:" || parsed.protocol === "https:";
            } catch {
                return false;
            }
        };

        const simpleHash = (str) => {
            let h = 0;
            for (let i = 0; i < str.length; i += 1) {
                h = ((h << 5) - h + str.charCodeAt(i)) | 0;
            }
            return String(h);
        };

        const renderAnnouncement = (data) => {
            if (!data || !data.enabled || !String(data.text || "").trim()) return;
            if (document.getElementById("ptg-announce-bar")) return;

            const text = String(data.text).trim();
            const link = String(data.link || "").trim();
            const type = ["info", "success", "warning"].includes(String(data.type || "").toLowerCase())
                ? String(data.type).toLowerCase()
                : "info";

            const dismissKey = `ptg_ann_dismiss_${simpleHash(`${type}|${text}|${link}`)}`;
            try {
                if (sessionStorage.getItem(dismissKey) === "1") return;
            } catch (e) {}

            if (!document.getElementById("ptg-announce-style")) {
                const annStyle = document.createElement("style");
                annStyle.id = "ptg-announce-style";
                annStyle.textContent = `
                    #ptg-announce-bar {
                        position: fixed;
                        top: 74px;
                        left: 50%;
                        transform: translateX(-50%);
                        z-index: 998;
                        max-width: min(760px, calc(100vw - 24px));
                        padding: 8px 12px 8px 14px;
                        border-radius: 999px;
                        display: flex;
                        align-items: center;
                        gap: 10px;
                        font-size: 0.86rem;
                        line-height: 1.35;
                        color: #f8fafc;
                        backdrop-filter: blur(12px);
                        -webkit-backdrop-filter: blur(12px);
                        box-shadow: 0 10px 28px rgba(4, 2, 12, 0.45);
                        border: 1px solid rgba(129, 140, 248, 0.55);
                        background: rgba(30, 41, 82, 0.88);
                        transition: top 0.25s ease, opacity 0.2s ease;
                    }
                    #ptg-announce-bar.nav-hidden { top: 14px; }
                    #ptg-announce-bar.type-success {
                        border-color: rgba(74, 222, 128, 0.55);
                        background: rgba(20, 83, 45, 0.88);
                    }
                    #ptg-announce-bar.type-warning {
                        border-color: rgba(251, 191, 36, 0.65);
                        background: rgba(120, 53, 15, 0.9);
                    }
                    #ptg-announce-bar .ptg-ann-text {
                        overflow: hidden;
                        text-overflow: ellipsis;
                        white-space: nowrap;
                    }
                    #ptg-announce-bar a.ptg-ann-link {
                        color: #e0e7ff;
                        font-weight: 700;
                        text-decoration: underline;
                        white-space: nowrap;
                        flex-shrink: 0;
                    }
                    #ptg-announce-bar button.ptg-ann-close {
                        border: none;
                        background: rgba(255, 255, 255, 0.14);
                        color: #fff;
                        width: 22px;
                        height: 22px;
                        border-radius: 50%;
                        cursor: pointer;
                        font-size: 14px;
                        line-height: 1;
                        flex-shrink: 0;
                        display: inline-flex;
                        align-items: center;
                        justify-content: center;
                    }
                    @media (max-width: 640px) {
                        #ptg-announce-bar {
                            border-radius: 14px;
                            padding: 8px 10px;
                        }
                        #ptg-announce-bar .ptg-ann-text { white-space: normal; }
                    }
                `;
                document.head.appendChild(annStyle);
            }

            const bar = document.createElement("div");
            bar.id = "ptg-announce-bar";
            bar.className = `type-${type}`;
            bar.setAttribute("role", "status");

            const navEl = document.getElementById("navbar");
            if (navEl && navEl.classList.contains("hidden")) {
                bar.classList.add("nav-hidden");
            }

            const icon = document.createElement("i");
            icon.className = type === "warning"
                ? "fas fa-triangle-exclamation"
                : (type === "success" ? "fas fa-circle-check" : "fas fa-bullhorn");

            const span = document.createElement("span");
            span.className = "ptg-ann-text";
            span.textContent = text;
            bar.append(icon, span);

            if (link && isSafeAnnUrl(link)) {
                const a = document.createElement("a");
                a.className = "ptg-ann-link";
                a.href = link;
                if (/^https?:/i.test(link)) {
                    a.target = "_blank";
                    a.rel = "noopener noreferrer";
                }
                a.textContent = "Xem →";
                bar.appendChild(a);
            }

            const closeBtn = document.createElement("button");
            closeBtn.type = "button";
            closeBtn.className = "ptg-ann-close";
            closeBtn.setAttribute("aria-label", "Đóng thông báo");
            closeBtn.textContent = "×";
            closeBtn.addEventListener("click", () => {
                bar.remove();
                try {
                    sessionStorage.setItem(dismissKey, "1");
                } catch (e) {}
            });
            bar.appendChild(closeBtn);
            document.body.appendChild(bar);
        };

        const loadAnnouncement = (attempts = 0) => {
            const sb = window.db || window.sb;
            if (!sb) {
                if (attempts < 8) {
                    setTimeout(() => loadAnnouncement(attempts + 1), 250);
                }
                return;
            }
            sb.from("site_content")
                .select("value")
                .eq("key", "announcement")
                .maybeSingle()
                .then(({ data, error }) => {
                    if (!error && data?.value) renderAnnouncement(data.value);
                })
                .catch(() => {});
        };

        loadAnnouncement();
    })();

    // 4. Chèn Chat Bubble bên phải (nếu chưa có)
    if (!window.__poontagiChatBubbleInit && !document.querySelector('script[src*="chat-bubble.js"]')) {
        const chatScript = document.createElement("script");
        chatScript.src = "chat-bubble.js";
        document.body.appendChild(chatScript);
    }

    // 5. Chèn Footer ở cuối trang (nếu chưa có)
    if (!document.querySelector("footer")) {
        const footerHTML = `
            <footer>
                <p>Go to <a href="gopy.html">Góp ý</a> for further contact.</p>
                <p class="credit">Made by <strong>Kurathing and his team</strong>.</p>
            </footer>
        `;
        document.body.insertAdjacentHTML("beforeend", footerHTML);
    }

    // 6. Toggle menu trên điện thoại
    const menuToggle = document.getElementById("menuToggle");
    const navLinks = document.getElementById("navLinks");
    if (menuToggle && navLinks) {
        menuToggle.addEventListener("click", () => {
            navLinks.classList.toggle("open");
        });
    }

    // 7. Hiệu ứng ẩn Navbar khi cuộn xuống, hiện khi cuộn lên (đồng bộ luôn thanh thông báo)
    let lastScrollTop = 0;
    const navbar = document.getElementById("navbar");
    window.addEventListener("scroll", () => {
        if (!navbar) return;
        const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
        if (scrollTop <= 70) {
            navbar.classList.remove("hidden");
        } else if (scrollTop > lastScrollTop) {
            navbar.classList.add("hidden");
            if (navLinks) navLinks.classList.remove("open");
        } else {
            navbar.classList.remove("hidden");
        }
        const annBar = document.getElementById("ptg-announce-bar");
        if (annBar) {
            annBar.classList.toggle("nav-hidden", navbar.classList.contains("hidden"));
        }
        lastScrollTop = scrollTop <= 0 ? 0 : scrollTop;
    });

    // 8. Easter Egg mở trang Admin (gõ: navasamigod)
    const secretCode = "navasamigod";
    let inputBuffer = "";
    window.addEventListener("keydown", (e) => {
        if (["INPUT", "TEXTAREA"].includes(e.target.tagName)) return;
        inputBuffer += e.key.toLowerCase();
        if (inputBuffer.length > secretCode.length) {
            inputBuffer = inputBuffer.substring(inputBuffer.length - secretCode.length);
        }
        if (inputBuffer === secretCode) {
            window.location.href = "admin.html";
        }
    });

    // 9. Màn hình chờ poontagi_visit (mọi trang đều có nút bấm; tự trượt sau 8 phút trừ trang crush)
    (() => {
        const IDLE_DELAY = 8 * 60 * 1000;
        const IDLE_IMAGE = "poontagi_visit.png";

        const currentPage = (window.location.pathname.replace(/\/+$/, "").split("/").pop() || "index.html").toLowerCase();
        const isCrushPage = currentPage === "crush.html" || currentPage === "crush";

        const style = document.createElement("style");
        style.textContent = `
            #idle-curtain {
                position: fixed;
                inset: 0;
                z-index: 99999;
                background: #080610;
                transform: translateY(-100%);
                transition: transform 0.75s cubic-bezier(0.22, 1, 0.36, 1);
                pointer-events: none;
                overflow: hidden;
            }
            #idle-curtain.show {
                transform: translateY(0);
                pointer-events: auto;
            }
            #idle-curtain img {
                width: 100%;
                height: 100%;
                object-fit: cover;
                display: block;
                user-select: none;
                -webkit-user-drag: none;
            }
            #visit-trigger-btn {
                position: fixed;
                bottom: 32px;
                right: 94px;
                width: 40px;
                height: 40px;
                border-radius: 50%;
                border: 1px solid rgba(205, 194, 242, 0.28);
                background: rgba(18, 14, 31, 0.85);
                backdrop-filter: blur(10px);
                -webkit-backdrop-filter: blur(10px);
                color: #e6e1f2;
                font-size: 15px;
                display: flex;
                align-items: center;
                justify-content: center;
                cursor: pointer;
                z-index: 1001;
                box-shadow: 0 8px 20px -6px rgba(4, 2, 10, 0.68);
                transition: transform 0.2s ease, background 0.2s ease, border-color 0.2s ease;
            }
            #visit-trigger-btn:hover {
                transform: translateY(-2px) scale(1.06);
                background: rgba(109, 85, 184, 0.90);
                border-color: rgba(205, 194, 242, 0.55);
            }
            @media (max-width: 768px) {
                #visit-trigger-btn {
                    bottom: 26px;
                    right: 80px;
                    width: 36px;
                    height: 36px;
                    font-size: 14px;
                }
            }
        `;
        document.head.appendChild(style);

        const curtain = document.createElement("div");
        curtain.id = "idle-curtain";
        curtain.setAttribute("aria-hidden", "true");
        const img = document.createElement("img");
        img.src = IDLE_IMAGE;
        img.alt = "";
        curtain.appendChild(img);
        document.body.appendChild(curtain);

        let idleTimer = null;
        let isShown = false;
        let ignoreMoveUntil = 0;
        let lastX = null;
        let lastY = null;

        const showCurtain = (fromButton = false) => {
            isShown = true;
            curtain.classList.add("show");
            curtain.setAttribute("aria-hidden", "false");
            if (fromButton) {
                ignoreMoveUntil = Date.now() + 700;
            }
        };

        const hideCurtain = () => {
            isShown = false;
            curtain.classList.remove("show");
            curtain.setAttribute("aria-hidden", "true");
        };

        const resetIdleTimer = (e) => {
            if (e && e.target && e.target.closest && e.target.closest("#visit-trigger-btn")) {
                return;
            }
            if (isShown && e && e.type === "touchstart") {
                return;
            }
            if (e && e.type === "mousemove") {
                if (e.clientX === lastX && e.clientY === lastY) return;
                lastX = e.clientX;
                lastY = e.clientY;
                if (Date.now() < ignoreMoveUntil) return;
            }

            if (isShown) hideCurtain();

            if (!isCrushPage) {
                clearTimeout(idleTimer);
                idleTimer = setTimeout(() => showCurtain(false), IDLE_DELAY);
            }
        };

        ["mousemove", "mousedown", "click", "keydown", "scroll", "touchstart"].forEach((evt) => {
            window.addEventListener(evt, resetIdleTimer, { passive: true });
        });

        curtain.addEventListener("click", (e) => {
            e.stopPropagation();
            if (isShown) hideCurtain();
            if (!isCrushPage) {
                clearTimeout(idleTimer);
                idleTimer = setTimeout(() => showCurtain(false), IDLE_DELAY);
            }
        });

        // Tạo nút che màn hình trên mọi trang có dùng layout.js
        const triggerBtn = document.createElement("button");
        triggerBtn.type = "button";
        triggerBtn.id = "visit-trigger-btn";
        triggerBtn.title = "Mở màn hình che";
        triggerBtn.setAttribute("aria-label", "Mở màn hình chờ poontagi_visit");
        triggerBtn.innerHTML = '<i class="fas fa-eye-slash"></i>';
        triggerBtn.addEventListener("click", (e) => {
            e.stopPropagation();
            clearTimeout(idleTimer);
            showCurtain(true);
        });
        document.body.appendChild(triggerBtn);

        if (!isCrushPage) {
            resetIdleTimer();
        }
    })();
});
