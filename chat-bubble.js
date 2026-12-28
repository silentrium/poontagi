// chat-bubble.js
// Điền link Messenger của bạn vào đây (VD: "https://m.me/ten_page_hoac_username").
// Để chuỗi rỗng "" nếu tạm thời chưa muốn hiện nút Messenger.
const MESSENGER_URL = "";

(function initPoontagiChatBubble() {
    if (window.__poontagiChatBubbleInit) return;
    window.__poontagiChatBubbleInit = true;

    const GUEST_NAME_KEY = "ptg_chat_guest_name";
    const COMMUNITY_CHANNEL = "community";

    function isSafeHttpUrl(url) {
        try {
            const parsed = new URL(url);
            return parsed.protocol === "http:" || parsed.protocol === "https:";
        } catch {
            return false;
        }
    }

    function injectStyles() {
        if (document.getElementById("ptg-chat-bubble-style")) return;
        const style = document.createElement("style");
        style.id = "ptg-chat-bubble-style";
        style.textContent = `
            .ptg-chat-root {
                position: fixed;
                right: 20px;
                bottom: 20px;
                z-index: 9999;
                font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
            }
            .ptg-chat-fab {
                width: 56px;
                height: 56px;
                border-radius: 50%;
                border: 1px solid rgba(255, 255, 255, 0.25);
                background: linear-gradient(135deg, #6366f1, #ec4899);
                color: #fff;
                font-size: 22px;
                display: flex;
                align-items: center;
                justify-content: center;
                cursor: pointer;
                box-shadow: 0 10px 28px rgba(0, 0, 0, 0.38);
                position: relative;
                transition: transform 0.16s ease;
            }
            .ptg-chat-fab:hover { transform: scale(1.06); }
            .ptg-chat-badge {
                position: absolute;
                top: -3px;
                right: -3px;
                min-width: 20px;
                height: 20px;
                padding: 0 5px;
                border-radius: 999px;
                background: #ef4444;
                color: #fff;
                font-size: 11px;
                font-weight: 700;
                display: inline-flex;
                align-items: center;
                justify-content: center;
                border: 2px solid #0f172a;
            }
            .ptg-chat-panel {
                position: fixed;
                right: 20px;
                bottom: 88px;
                width: 350px;
                max-width: calc(100vw - 24px);
                height: 460px;
                max-height: calc(100vh - 110px);
                background: rgba(15, 23, 42, 0.96);
                border: 1px solid rgba(255, 255, 255, 0.16);
                border-radius: 16px;
                box-shadow: 0 20px 50px rgba(0, 0, 0, 0.5);
                display: flex;
                flex-direction: column;
                overflow: hidden;
                color: #f1f5f9;
                backdrop-filter: blur(12px);
            }
            .ptg-chat-panel[hidden], .ptg-chat-badge[hidden], .ptg-chat-hidden {
                display: none !important;
            }
            .ptg-chat-header {
                padding: 12px 14px;
                background: linear-gradient(135deg, rgba(99, 102, 241, 0.35), rgba(236, 72, 153, 0.25));
                border-bottom: 1px solid rgba(255, 255, 255, 0.12);
                display: flex;
                align-items: center;
                justify-content: space-between;
                gap: 8px;
            }
            .ptg-chat-title-wrap strong { display: block; font-size: 0.96rem; line-height: 1.2; }
            .ptg-chat-title-wrap small { font-size: 0.74rem; color: #cbd5e1; }
            .ptg-chat-header-actions { display: flex; align-items: center; gap: 6px; }
            .ptg-chat-messenger-btn {
                text-decoration: none;
                background: #0084ff;
                color: #fff;
                font-size: 0.75rem;
                font-weight: 600;
                padding: 5px 9px;
                border-radius: 999px;
                white-space: nowrap;
            }
            .ptg-chat-messenger-btn:hover { background: #006edb; }
            .ptg-chat-close {
                background: rgba(255, 255, 255, 0.12);
                border: none;
                color: #fff;
                width: 28px;
                height: 28px;
                border-radius: 8px;
                cursor: pointer;
                font-size: 16px;
                line-height: 1;
            }
            .ptg-chat-tabs {
                display: flex;
                border-bottom: 1px solid rgba(255, 255, 255, 0.1);
                background: rgba(30, 41, 59, 0.65);
            }
            .ptg-chat-tab {
                flex: 1;
                padding: 9px 10px;
                border: none;
                background: transparent;
                color: #94a3b8;
                font-size: 0.84rem;
                font-weight: 600;
                cursor: pointer;
                border-bottom: 2px solid transparent;
            }
            .ptg-chat-tab.active {
                color: #fff;
                border-bottom-color: #818cf8;
                background: rgba(99, 102, 241, 0.12);
            }
            .ptg-chat-dm-bar {
                padding: 8px 10px;
                background: rgba(30, 41, 59, 0.55);
                border-bottom: 1px solid rgba(255, 255, 255, 0.08);
                display: flex;
                gap: 6px;
                align-items: center;
            }
            .ptg-chat-dm-select {
                width: 100%;
                padding: 6px 8px;
                border-radius: 8px;
                border: 1px solid rgba(255, 255, 255, 0.18);
                background: #0f172a;
                color: #f1f5f9;
                font-size: 0.82rem;
            }
            .ptg-chat-messages {
                flex: 1;
                overflow-y: auto;
                padding: 12px;
                display: flex;
                flex-direction: column;
                gap: 8px;
            }
            .ptg-chat-msg {
                max-width: 86%;
                padding: 8px 10px;
                border-radius: 12px;
                background: rgba(255, 255, 255, 0.08);
                align-self: flex-start;
                font-size: 0.86rem;
                line-height: 1.4;
                word-break: break-word;
            }
            .ptg-chat-msg.self {
                align-self: flex-end;
                background: rgba(99, 102, 241, 0.42);
            }
            .ptg-chat-msg-meta {
                display: flex;
                justify-content: space-between;
                gap: 8px;
                font-size: 0.72rem;
                color: #cbd5e1;
                margin-bottom: 3px;
            }
            .ptg-chat-msg-meta strong { color: #e2e8f0; }
            .ptg-chat-msg-body { white-space: pre-wrap; }
            .ptg-chat-empty {
                margin: auto;
                text-align: center;
                font-size: 0.84rem;
                color: #94a3b8;
                padding: 14px;
                line-height: 1.5;
            }
            .ptg-chat-empty a { color: #93c5fd; }
            .ptg-chat-error {
                padding: 6px 10px;
                font-size: 0.78rem;
                color: #fecaca;
                background: rgba(127, 29, 29, 0.65);
                border-top: 1px solid rgba(248, 113, 113, 0.35);
            }
            .ptg-chat-form {
                padding: 10px;
                border-top: 1px solid rgba(255, 255, 255, 0.12);
                background: rgba(15, 23, 42, 0.98);
                display: flex;
                flex-direction: column;
                gap: 6px;
            }
            .ptg-chat-input-row {
                display: flex;
                gap: 6px;
            }
            .ptg-chat-input {
                flex: 1;
                min-width: 0;
                padding: 8px 10px;
                border-radius: 9px;
                border: 1px solid rgba(255, 255, 255, 0.18);
                background: rgba(30, 41, 59, 0.85);
                color: #f8fafc;
                font-size: 0.86rem;
                font-family: inherit;
            }
            .ptg-chat-input::placeholder { color: #94a3b8; }
            .ptg-chat-send {
                padding: 8px 12px;
                border-radius: 9px;
                border: none;
                background: #6366f1;
                color: #fff;
                font-weight: 600;
                font-size: 0.85rem;
                cursor: pointer;
                white-space: nowrap;
            }
            .ptg-chat-send:disabled { opacity: 0.55; cursor: not-allowed; }
        `;
        document.head.appendChild(style);
    }

    function formatShortTime(iso) {
        if (!iso) return "";
        const d = new Date(iso);
        return d.toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" }) +
            " " + d.toLocaleDateString("vi-VN", { day: "2-digit", month: "2-digit" });
    }

    document.addEventListener("DOMContentLoaded", async () => {
        injectStyles();

        const sb = window.db || window.sb;
        if (!sb) return;

        // Dựng UI bong bóng chat
        const root = document.createElement("div");
        root.className = "ptg-chat-root";

        const fab = document.createElement("button");
        fab.type = "button";
        fab.className = "ptg-chat-fab";
        fab.setAttribute("aria-label", "Mở khung chat POONTAGI");
        fab.textContent = "💬";

        const badge = document.createElement("span");
        badge.className = "ptg-chat-badge";
        badge.hidden = true;
        badge.textContent = "0";
        fab.appendChild(badge);

        const panel = document.createElement("section");
        panel.className = "ptg-chat-panel";
        panel.hidden = true;
        panel.setAttribute("aria-label", "POONTAGI Chat");

        // Header
        const header = document.createElement("div");
        header.className = "ptg-chat-header";

        const titleWrap = document.createElement("div");
        titleWrap.className = "ptg-chat-title-wrap";
        const titleEl = document.createElement("strong");
        titleEl.textContent = "POONTAGI Chat";
        const subEl = document.createElement("small");
        subEl.textContent = "Realtime · Lưu 2 tháng";
        titleWrap.append(titleEl, subEl);

        const headerActions = document.createElement("div");
        headerActions.className = "ptg-chat-header-actions";

        if (MESSENGER_URL && isSafeHttpUrl(MESSENGER_URL)) {
            const msgrLink = document.createElement("a");
            msgrLink.href = MESSENGER_URL;
            msgrLink.target = "_blank";
            msgrLink.rel = "noopener noreferrer";
            msgrLink.className = "ptg-chat-messenger-btn";
            msgrLink.textContent = "Messenger";
            headerActions.appendChild(msgrLink);
        }

        const closeBtn = document.createElement("button");
        closeBtn.type = "button";
        closeBtn.className = "ptg-chat-close";
        closeBtn.setAttribute("aria-label", "Đóng khung chat");
        closeBtn.textContent = "×";
        headerActions.appendChild(closeBtn);

        header.append(titleWrap, headerActions);

        // Tabs
        const tabs = document.createElement("div");
        tabs.className = "ptg-chat-tabs";
        const tabCommunity = document.createElement("button");
        tabCommunity.type = "button";
        tabCommunity.className = "ptg-chat-tab active";
        tabCommunity.textContent = "Kênh chung";

        const tabDm = document.createElement("button");
        tabDm.type = "button";
        tabDm.className = "ptg-chat-tab";
        tabDm.textContent = "Nhắn Admin";

        tabs.append(tabCommunity, tabDm);

        // Thanh chọn phòng DM (chỉ hiện cho Admin)
        const dmBar = document.createElement("div");
        dmBar.className = "ptg-chat-dm-bar ptg-chat-hidden";
        const dmSelect = document.createElement("select");
        dmSelect.className = "ptg-chat-dm-select";
        dmBar.appendChild(dmSelect);

        // Danh sách tin nhắn
        const msgBox = document.createElement("div");
        msgBox.className = "ptg-chat-messages";

        // Dòng báo lỗi
        const errBox = document.createElement("div");
        errBox.className = "ptg-chat-error ptg-chat-hidden";

        // Form gửi
        const form = document.createElement("form");
        form.className = "ptg-chat-form";

        const guestNameInput = document.createElement("input");
        guestNameInput.type = "text";
        guestNameInput.className = "ptg-chat-input";
        guestNameInput.maxLength = 40;
        guestNameInput.placeholder = "Nickname của bạn (bắt buộc cho khách)";
        guestNameInput.value = localStorage.getItem(GUEST_NAME_KEY) || "";

        const inputRow = document.createElement("div");
        inputRow.className = "ptg-chat-input-row";

        const msgInput = document.createElement("input");
        msgInput.type = "text";
        msgInput.className = "ptg-chat-input";
        msgInput.maxLength = 500;
        msgInput.placeholder = "Nhập tin nhắn...";

        const sendBtn = document.createElement("button");
        sendBtn.type = "submit";
        sendBtn.className = "ptg-chat-send";
        sendBtn.textContent = "Gửi";

        inputRow.append(msgInput, sendBtn);
        form.append(guestNameInput, inputRow);

        panel.append(header, tabs, dmBar, msgBox, errBox, form);
        root.append(panel, fab);
        document.body.appendChild(root);

        // Trạng thái ứng dụng
        let currentUser = null;
        let currentDisplayName = "";
        let isAdmin = false;
        let activeTab = "community"; // "community" | "dm"
        let activeDmChannel = "";
        let unreadCount = 0;
        let realtimeChannel = null;
        const dmChannels = new Set();
        const profileNameMap = new Map();
        const messagesByChannel = new Map();
        const seenIds = new Set();

        function showChatError(text) {
            if (!text) {
                errBox.textContent = "";
                errBox.classList.add("ptg-chat-hidden");
                return;
            }
            errBox.textContent = text;
            errBox.classList.remove("ptg-chat-hidden");
        }

        function setUnread(count) {
            unreadCount = count;
            if (unreadCount > 0 && panel.hidden) {
                badge.textContent = unreadCount > 99 ? "99+" : String(unreadCount);
                badge.hidden = false;
            } else {
                badge.hidden = true;
            }
        }

        function getActiveChannel() {
            if (activeTab === "community") return COMMUNITY_CHANNEL;
            if (!currentUser) return "";
            if (isAdmin) return activeDmChannel;
            return `dm:${currentUser.id}`;
        }

        function pushMessage(msg) {
            if (!msg || !msg.id || seenIds.has(msg.id)) return false;
            seenIds.add(msg.id);
            const ch = msg.channel || COMMUNITY_CHANNEL;
            if (!messagesByChannel.has(ch)) {
                messagesByChannel.set(ch, []);
            }
            messagesByChannel.get(ch).push(msg);
            if (ch.startsWith("dm:")) {
                dmChannels.add(ch);
            }
            return true;
        }

        function rebuildDmSelect() {
            if (!isAdmin) return;
            const prev = activeDmChannel;
            dmSelect.innerHTML = "";
            const sorted = Array.from(dmChannels).sort();

            if (!sorted.length) {
                const opt = document.createElement("option");
                opt.value = "";
                opt.textContent = "Chưa có thành viên nào nhắn riêng";
                dmSelect.appendChild(opt);
                activeDmChannel = "";
                return;
            }

            sorted.forEach((ch) => {
                const uid = ch.slice(3);
                const opt = document.createElement("option");
                opt.value = ch;
                opt.textContent = profileNameMap.get(uid) || `Member (${uid.slice(0, 8)})`;
                dmSelect.appendChild(opt);
            });

            if (prev && dmChannels.has(prev)) {
                activeDmChannel = prev;
            } else {
                activeDmChannel = sorted[0];
            }
            dmSelect.value = activeDmChannel;
        }

        function renderMessages() {
            msgBox.innerHTML = "";
            showChatError("");

            if (activeTab === "dm" && !currentUser) {
                form.classList.add("ptg-chat-hidden");
                dmBar.classList.add("ptg-chat-hidden");

                const empty = document.createElement("div");
                empty.className = "ptg-chat-empty";
                empty.append("Hãy ");
                const loginLink = document.createElement("a");
                loginLink.href = "login.html";
                loginLink.textContent = "đăng nhập";
                empty.append(loginLink, " để nhắn riêng với Admin.");
                if (MESSENGER_URL && isSafeHttpUrl(MESSENGER_URL)) {
                    empty.append(document.createElement("br"), "Hoặc bấm nút Messenger ở góc trên để chat trực tiếp qua Facebook.");
                }
                msgBox.appendChild(empty);
                return;
            }

            dmBar.classList.toggle("ptg-chat-hidden", !(activeTab === "dm" && isAdmin));
            form.classList.remove("ptg-chat-hidden");
            guestNameInput.classList.toggle("ptg-chat-hidden", Boolean(currentUser));

            const channel = getActiveChannel();
            if (!channel) {
                sendBtn.disabled = true;
                msgInput.disabled = true;
                const empty = document.createElement("div");
                empty.className = "ptg-chat-empty";
                empty.textContent = "Chưa có cuộc trò chuyện riêng nào từ thành viên.";
                msgBox.appendChild(empty);
                return;
            }

            sendBtn.disabled = false;
            msgInput.disabled = false;

            const list = messagesByChannel.get(channel) || [];
            if (!list.length) {
                const empty = document.createElement("div");
                empty.className = "ptg-chat-empty";
                empty.textContent = activeTab === "community"
                    ? "Chưa có tin nhắn nào. Bắt đầu trò chuyện thôi!"
                    : "Chưa có tin nhắn riêng nào. Hãy gửi lời chào nhé!";
                msgBox.appendChild(empty);
                return;
            }

            list.forEach((msg) => {
                const isSelf = currentUser && msg.user_id === currentUser.id;
                const item = document.createElement("div");
                item.className = `ptg-chat-msg${isSelf ? " self" : ""}`;

                const meta = document.createElement("div");
                meta.className = "ptg-chat-msg-meta";
                const sender = document.createElement("strong");
                sender.textContent = msg.sender_name || "Ẩn danh";
                const time = document.createElement("span");
                time.textContent = formatShortTime(msg.created_at);
                meta.append(sender, time);

                const body = document.createElement("div");
                body.className = "ptg-chat-msg-body";
                body.textContent = msg.content || "";

                item.append(meta, body);
                msgBox.appendChild(item);
            });

            msgBox.scrollTop = msgBox.scrollHeight;
        }

        async function loadUserAndMessages() {
            // Reset bộ đệm
            messagesByChannel.clear();
            seenIds.clear();
            dmChannels.clear();
            profileNameMap.clear();

            const { data: { session } } = await sb.auth.getSession();
            currentUser = session?.user || null;
            currentDisplayName = "";
            isAdmin = false;

            if (currentUser) {
                const [profileRes, roleRes] = await Promise.all([
                    sb.from("profiles").select("display_name").eq("id", currentUser.id).maybeSingle(),
                    sb.from("user_roles").select("role").eq("user_id", currentUser.id).maybeSingle()
                ]);
                currentDisplayName =
                    profileRes.data?.display_name ||
                    currentUser.user_metadata?.display_name ||
                    "Member";
                isAdmin = roleRes.data?.role === "admin";
            }

            tabDm.textContent = isAdmin ? "Hộp thư DM" : "Nhắn Admin";

            // Tải tin nhắn 2 tháng gần nhất (RLS tự lọc đúng quyền xem)
            const { data: rows, error } = await sb
                .from("messages")
                .select("id, channel, user_id, sender_name, content, created_at")
                .order("created_at", { ascending: true })
                .limit(200);

            if (error) {
                showChatError("Không tải được tin nhắn: " + error.message);
            } else {
                (rows || []).forEach(pushMessage);
            }

            // Nếu là Admin, lấy thêm tên hiển thị của các user có kênh DM
            if (isAdmin && dmChannels.size > 0) {
                const userIds = Array.from(dmChannels).map((ch) => ch.slice(3)).filter(Boolean);
                const { data: profs } = await sb
                    .from("profiles")
                    .select("id, display_name")
                    .in("id", userIds);
                (profs || []).forEach((p) => {
                    profileNameMap.set(p.id, p.display_name || "Member");
                });
                rebuildDmSelect();
            }

            renderMessages();
            subscribeRealtime();
        }

        function subscribeRealtime() {
            if (realtimeChannel) {
                sb.removeChannel(realtimeChannel);
                realtimeChannel = null;
            }

            realtimeChannel = sb
                .channel("poontagi-chat-bubble-rt")
                .on(
                    "postgres_changes",
                    { event: "INSERT", schema: "public", table: "messages" },
                    async (payload) => {
                        const msg = payload.new;
                        if (!msg) return;
                        const added = pushMessage(msg);
                        if (!added) return;

                        // Admin nhận DM mới từ user chưa có trong danh sách
                        if (isAdmin && msg.channel && msg.channel.startsWith("dm:")) {
                            const uid = msg.channel.slice(3);
                            if (uid && !profileNameMap.has(uid)) {
                                const { data: prof } = await sb
                                    .from("profiles")
                                    .select("display_name")
                                    .eq("id", uid)
                                    .maybeSingle();
                                profileNameMap.set(uid, prof?.display_name || msg.sender_name || "Member");
                            }
                            rebuildDmSelect();
                        }

                        if (msg.channel === getActiveChannel() && !panel.hidden) {
                            renderMessages();
                        } else if (!currentUser || msg.user_id !== currentUser.id) {
                            setUnread(unreadCount + 1);
                        }
                    }
                )
                .subscribe();
        }

        // Sự kiện UI
        fab.addEventListener("click", () => {
            panel.hidden = !panel.hidden;
            if (!panel.hidden) {
                setUnread(0);
                renderMessages();
                msgInput.focus();
            }
        });

        closeBtn.addEventListener("click", () => {
            panel.hidden = true;
        });

        tabCommunity.addEventListener("click", () => {
            activeTab = "community";
            tabCommunity.classList.add("active");
            tabDm.classList.remove("active");
            renderMessages();
        });

        tabDm.addEventListener("click", () => {
            activeTab = "dm";
            tabDm.classList.add("active");
            tabCommunity.classList.remove("active");
            renderMessages();
        });

        dmSelect.addEventListener("change", () => {
            activeDmChannel = dmSelect.value;
            renderMessages();
        });

        form.addEventListener("submit", async (e) => {
            e.preventDefault();
            showChatError("");

            const channel = getActiveChannel();
            if (!channel) return;

            const content = msgInput.value.trim();
            if (!content) return;

            let senderName = currentDisplayName;
            if (!currentUser) {
                senderName = guestNameInput.value.trim();
                if (!senderName) {
                    guestNameInput.focus();
                    showChatError("Vui lòng nhập nickname trước khi nhắn tin.");
                    return;
                }
                localStorage.setItem(GUEST_NAME_KEY, senderName);
            }

            sendBtn.disabled = true;
            const insertPayload = {
                channel,
                user_id: currentUser ? currentUser.id : null,
                sender_name: senderName,
                content
            };

            const { data: inserted, error } = await sb
                .from("messages")
                .insert(insertPayload)
                .select("id, channel, user_id, sender_name, content, created_at")
                .single();

            sendBtn.disabled = false;

            if (error) {
                showChatError("Không gửi được tin nhắn: " + error.message);
                return;
            }

            msgInput.value = "";
            if (inserted && pushMessage(inserted)) {
                renderMessages();
            }
        });

        await loadUserAndMessages();

        // Đồng bộ lại chat bubble nếu người dùng đăng nhập/đăng xuất ở cùng phiên
        sb.auth.onAuthStateChange((event) => {
            if (event === "SIGNED_IN" || event === "SIGNED_OUT") {
                setTimeout(() => {
                    loadUserAndMessages();
                }, 0);
            }
        });
    });
})();