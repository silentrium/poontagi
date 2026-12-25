// 1. Hiệu ứng Navbar Ẩn/Hiện khi Scroll
let lastScrollTop = 0;
const navbar = document.getElementById("navbar");

window.addEventListener("scroll", function() {
    let scrollTop = window.pageYOffset || document.documentElement.scrollTop;
    if (scrollTop > lastScrollTop) {
        // Scroll down
        navbar.classList.add("hidden");
    } else {
        // Scroll up
        navbar.classList.remove("hidden");
    }
    lastScrollTop = scrollTop;
});

// 2. Chuyển đổi chữ "fansite" -> "supa fansite"
const fansiteText = document.getElementById("fansite-text");
fansiteText.addEventListener("click", function() {
    if (this.innerText === "fansite") {
        this.innerText = "antifansite";
        this.style.color = "#ff758c"; // Đổi màu xíu cho ngầu
    } else {
        this.innerText = "fansite";
        this.style.color = "var(--accent)";
    }
});

// 3. Ẩn/Hiện số điện thoại
const phoneText = document.querySelector(".hide-number");
phoneText.addEventListener("click", function() {
    this.innerText = "0987.654.321"; // Nhập SĐT thật vào đây
    this.style.cursor = "default";
});

// Code Easter Egg mở trang Admin ẩn
let secretCode = "navasamigod";
let inputBuffer = "";

window.addEventListener("keydown", (e) => {
    inputBuffer += e.key.toLowerCase();
    // Giữ cho chuỗi lưu trữ có độ dài bằng với mật mã
    if (inputBuffer.length > secretCode.length) {
        inputBuffer = inputBuffer.substring(1);
    }
    // So sánh khớp mã
    if (inputBuffer === secretCode) {
        window.location.href = "admin.html"; // Đường dẫn tới file admin
    }
});
