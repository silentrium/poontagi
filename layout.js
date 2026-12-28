// 0. Tự nhớ nền đã chọn ngay khi mở/chuyển trang
try {
    if (localStorage.getItem("poontagi_bg") === "alt") {
        document.documentElement.dataset.bg = "alt";
    }
} catch (e) {}

// Tự gắn / cập nhật favicon cho mọi trang có gọi layout.js
const FAVICON_SRC = "poontagi_logo.png"; // đổi đúng tên file ảnh của bạn
let favicon = document.querySelector('link[rel~="icon"]');
if (!favicon) {
    favicon = document.createElement("link");
    favicon.rel = "icon";
    document.head.appendChild(favicon);
}
favicon.href = FAVICON_SRC;

document.addEventListener("DOMContentLoaded", () => {
    // (Giữ logo nhỏ trên tab trình duyệt nếu trang chưa tự gắn trong <head>)
    const FAVICON_SRC = "logo.png"; // Đổi đúng tên file logo của bạn nếu cần
    if (!document.querySelector('link[rel~="icon"]')) {
        const icon = document.createElement("link");
        icon.rel = "icon";
        icon.href = FAVICON_SRC;
        document.head.appendChild(icon);
    }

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

    // 4. Chèn Chat Bubble bên phải (nếu chưa có)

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

    // 7. Hiệu ứng ẩn Navbar khi cuộn xuống, hiện khi cuộn lên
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
});

// 9. Chức năng ẩn: Màn hình chờ trượt xuống sau 3 phút không thao tác
    (() => {
        // Bỏ màn hình chờ ở trang crush (muốn bỏ thêm trang nào thì điền thêm vào ngoặc vuông)
        const currentPage = (window.location.pathname.replace(/\/+$/, "").split("/").pop() || "index.html").toLowerCase();
        const SKIP_IDLE_PAGES = ["crush.html", "crush"];
        if (SKIP_IDLE_PAGES.includes(currentPage)) return;
        const IDLE_DELAY = 3*60*1000; // 3 phút (đổi thành 5000 để test nhanh 5 giây)
        const IDLE_IMAGE = "poontagi_visit.png";

        // Tự chèn CSS trượt lên/xuống (khỏi sửa style.css)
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
        `;
        document.head.appendChild(style);

        // Tạo sẵn khung ảnh để trình duyệt tải trước, lúc trượt không bị chớp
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
        let lastX = null;
        let lastY = null;

        const showCurtain = () => {
            isShown = true;
            curtain.classList.add("show");
            curtain.setAttribute("aria-hidden", "false");
        };

        const hideCurtain = () => {
            isShown = false;
            curtain.classList.remove("show");
            curtain.setAttribute("aria-hidden", "true");
        };

        const resetIdleTimer = (e) => {
            // Bỏ qua mousemove ảo nếu chuột không thật sự di chuyển
            if (e && e.type === "mousemove") {
                if (e.clientX === lastX && e.clientY === lastY) return;
                lastX = e.clientX;
                lastY = e.clientY;
            }
            if (isShown) hideCurtain();
            clearTimeout(idleTimer);
            idleTimer = setTimeout(showCurtain, IDLE_DELAY);
        };

        ["mousemove", "mousedown", "click", "keydown", "scroll", "touchstart"].forEach((evt) => {
            window.addEventListener(evt, resetIdleTimer, { passive: true });
        });

        // Click hoặc chạm thẳng vào ảnh cũng kéo lên ngay (không bấm nhầm link phía dưới)
        curtain.addEventListener("click", (e) => {
            e.stopPropagation();
            if (isShown) hideCurtain();
            clearTimeout(idleTimer);
            idleTimer = setTimeout(showCurtain, IDLE_DELAY);
        });

        // Bắt đầu đếm ngược khi vừa mở trang
        resetIdleTimer();
    })();
