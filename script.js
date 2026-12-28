// 1. Hiệu ứng Navbar Ẩn/Hiện khi Scroll
let lastScrollTop = 0;

window.addEventListener("scroll", function() {
    const navbar = document.getElementById("navbar");
    if (!navbar) return;

    let scrollTop = window.pageYOffset || document.documentElement.scrollTop;
    if (scrollTop > lastScrollTop && scrollTop > 0) {
        // Scroll down
        navbar.classList.add("hidden");
    } else {
        // Scroll up
        navbar.classList.remove("hidden");
    }
    lastScrollTop = scrollTop <= 0 ? 0 : scrollTop;
});

// 2. Chuyển đổi chữ "fansite" -> "antifansite"
const fansiteText = document.getElementById("fansite-text");
if (fansiteText) {
    fansiteText.addEventListener("click", function() {
        if (this.innerText === "fansite") {
            this.innerText = "antifansite";
            this.style.color = "#ff758c"; // Đổi màu xíu cho ngầu
        } else {
            this.innerText = "fansite";
            this.style.color = "var(--accent)";
        }
    });
}

// 3. Ẩn/Hiện số điện thoại
const phoneText = document.querySelector(".hide-number");
if (phoneText) {
    phoneText.addEventListener("click", function() {
        const realPhone = this.dataset.phoneReal || "";
        if (!realPhone) return;
        this.innerText = realPhone;
        this.dataset.revealed = "1";
        this.style.cursor = "default";
    });
}

// Code Easter Egg mở trang Admin ẩn
const secretCode = "navasamigod";
let inputBuffer = "";

window.addEventListener("keydown", (e) => {
    // Bỏ qua khi đang gõ trong ô nhập liệu hoặc nhấn phím chức năng (Shift, Enter, autofill...)
    if (e.target.matches("input, textarea, select") || !e.key || e.key.length !== 1) return;

    inputBuffer += e.key.toLowerCase();
    if (inputBuffer.length > secretCode.length) {
        inputBuffer = inputBuffer.slice(-secretCode.length);
    }
    if (inputBuffer === secretCode) {
        window.location.href = "admin.html"; // Đường dẫn tới file admin
    }
});

// Chức năng chuyển đổi Tab
function openTab(evt, tabName) {
    // Ẩn toàn bộ nội dung tab
    const tabcontent = document.getElementsByClassName("tab-content");
    for (let i = 0; i < tabcontent.length; i++) {
        tabcontent[i].style.display = "none";
        tabcontent[i].classList.remove("active");
    }

    // Xóa class active ở các nút bấm
    const tablinks = document.getElementsByClassName("tab-link");
    for (let i = 0; i < tablinks.length; i++) {
        tablinks[i].classList.remove("active");
    }

    // Hiện tab được chọn
    const targetTab = document.getElementById(tabName);
    if (targetTab) {
        targetTab.style.display = "block";
        targetTab.classList.add("active");
    }
    if (evt && evt.currentTarget) {
        evt.currentTarget.classList.add("active");
    }
}

// Chức năng Phóng to toàn màn hình cho PowerPoint
function openFullscreen(id) {
    const elem = document.getElementById(id);
    if (!elem) return;

    if (elem.requestFullscreen) {
        elem.requestFullscreen();
    } else if (elem.webkitRequestFullscreen) { /* Safari */
        elem.webkitRequestFullscreen();
    } else if (elem.msRequestFullscreen) { /* IE11 */
        elem.msRequestFullscreen();
    }
}
