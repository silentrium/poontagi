// chat-bubble.js
// Điền link Messenger của bạn vào đây (VD: "https://m.me/ten_page_hoac_username").
// Để chuỗi rỗng "" nếu tạm thời chưa muốn hiện nút Messenger.
const MESSENGER_URL = "";

(function initPoontagiChatBubble() {
    if (window.__poontagiChatBubbleInit) return;
    window.__poontagiChatBubbleInit = true;

    const GUEST_NAME_KEY = "ptg_chat_guest_name";
    const COMMUNITY_CHANNEL = "community";
    let pendingOpenDm = null;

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
                width: 360px;
                max-width: calc(100vw - 24px);
                height: 500px;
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
                flex-direction: column;
                gap: 6px;
                align-items: stretch;
            }
            .ptg-chat-dm-search, .ptg-chat-dm-select {
                width: 100%;
                box-sizing: border-box;
                padding: 6px 8px;
                border-radius: 8px;
                border: 1px solid rgba(255, 255, 255, 0.18);
                background: #0f172a;
                color: #f1f5f9;
                font-size: 0.82rem;
            }
            .ptg-chat-dm-search::placeholder { color: #64748b; }
            .ptg-chat-messages {
                flex: 1;
                overflow-y: auto;
                padding: 12px;
                display: flex;
                flex-direction: column;
                gap: 8px;
            }
            .ptg-chat-msg {
                max-width: 88%;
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
                align-items: center;
                gap: 8px;
                font-size: 0.72rem;
                color: #cbd5e1;
                margin-bottom: 3px;
            }
            .ptg-chat-msg-meta strong { color: #e2e8f0; }
            .ptg-chat-msg-meta-right {
                display: inline-flex;
                align-items: center;
                gap: 5px;
                white-space: nowrap;
            }
            .ptg-chat-msg-del {
                background: rgba(239, 68, 68, 0.18);
                border: 1px solid rgba(248, 113, 113, 0.4);
                color: #fecaca;
                border-radius: 5px;
                width: 18px;
                height: 18px;
                padding: 0;
                line-height: 1;
                font-size: 12px;
                cursor: pointer;
                display: inline-flex;
                align-items: center;
                justify-content: center;
            }
            .ptg-chat-msg-del:hover { background: rgba(239, 68, 68, 0.45); }
            .ptg-chat-msg-body { white-space: pre-wrap; }

            /* === Like / Dislike & Upvote / Downvote === */
            .ptg-msg-react-row {
                margin-top: 6px;
                display: inline-flex;
                align-items: center;
                gap: 4px;
                flex-wrap: wrap;
            }
            .ptg-react-btn {
                border: 1px solid rgba(255, 255, 255, 0.14);
                background: rgba(15, 23, 42, 0.45);
                color: #cbd5e1;
                border-radius: 999px;
                padding: 2px 7px;
                font-size: 0.74rem;
                line-height: 1.3;
                cursor: pointer;
                display: inline-flex;
                align-items: center;
                justify-content: center;
                transition: background 0.15s ease, color 0.15s ease, border-color 0.15s ease;
            }
            .ptg-react-btn:hover {
                background: rgba(255, 255, 255, 0.14);
                color: #fff;
            }
            .ptg-react-btn:disabled { opacity: 0.55; cursor: wait; }
            .ptg-react-btn.active-up {
                background: rgba(99, 102, 241, 0.35);
                border-color: rgba(129, 140, 248, 0.85);
                color: #e0e7ff;
            }
            .ptg-react-btn.active-down {
                background: rgba(239, 68, 68, 0.28);
                border-color: rgba(248, 113, 113, 0.8);
                color: #fecaca;
            }
            .ptg-vote-pill {
                display: inline-flex;
                align-items: center;
                gap: 2px;
                padding: 1px 3px;
                border-radius: 999px;
                background: rgba(15, 23, 42, 0.45);
                border: 1px solid rgba(255, 255, 255, 0.12);
            }
            .ptg-vote-pill .ptg-react-btn {
                border: none;
                background: transparent;
                padding: 2px 5px;
                font-size: 0.72rem;
            }
            .ptg-vote-pill .ptg-react-btn.active-up {
                background: rgba(74, 222, 128, 0.22);
                color: #86efac;
            }
            .ptg-vote-pill .ptg-react-btn.active-down {
                background: rgba(248, 113, 113, 0.24);
                color: #fca5a5;
            }
            .ptg-vote-score {
                min-width: 18px;
                text-align: center;
                font-size: 0.75rem;
                font-weight: 700;
                color: #e2e8f0;
                padding: 0 2px;
            }
            .ptg-vote-score.pos { color: #86efac; }
            .ptg-vote-score.neg { color: #fca5a5; }
            .ptg-dm-other-react {
                font-size: 0.72rem;
                padding: 1px 6px;
                border-radius: 999px;
                background: rgba(255, 255, 255, 0.08);
                color: #e2e8f0;
                margin-left: 2px;
            }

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

    window.openPoontagiDM = (userId, displayName = "") => {
        if (!userId) return;
        pendingOpenDm = { userId, displayName };
    };

    async function startChatBubble() {
        injectStyles();

        const sb = window.db || window.sb;
        if (!sb) {
            console.warn("[chat-bubble] Không tìm thấy window.db hoặc window.sb trên trang này.");
            return;
        }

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

        // Thanh tìm & chọn thành viên DM (chỉ hiện cho Admin)
        const dmBar = document.createElement("div");
        dmBar.className = "ptg-chat-dm-bar ptg-chat-hidden";

        const dmSearchInput = document.createElement("input");
        dmSearchInput.type = "search";
        dmSearchInput.className = "ptg-chat-dm-search";
        dmSearchInput.placeholder = "Tìm thành viên để nhắn trước...";

        const dmSelect = document.createElement("select");
        dmSelect.className = "ptg-chat-dm-select";

        dmBar.append(dmSearchInput, dmSelect);

        const msgBox = document.createElement("div");
        msgBox.className = "ptg-chat-messages";

        const errBox = document.createElement("div");
        errBox.className = "ptg-chat-error ptg-chat-hidden";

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

        // Trạng thái reactions cho messages
        const reactionsByMsgId = new Map(); // msgId(str) -> Map<userId, { id, value }>
        const reactionIdIndex = new Map();  // reactionId -> { msgId, userId }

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

        function removeMessageById(id) {
            if (!id || !seenIds.has(id)) return false;
            seenIds.delete(id);
            reactionsByMsgId.delete(String(id));
            let changed = false;
            messagesByChannel.forEach((arr) => {
                const idx = arr.findIndex((m) => m.id === id);
                if (idx !== -1) {
                    arr.splice(idx, 1);
                    changed = true;
                }
            });
            return changed;
        }

        function upsertReactionLocal(row) {
            if (!row || row.target_type !== "message" || !row.target_id || !row.user_id) return "";
            const msgId = String(row.target_id);
            if (!reactionsByMsgId.has(msgId)) reactionsByMsgId.set(msgId, new Map());
            reactionsByMsgId.get(msgId).set(row.user_id, { id: row.id, value: Number(row.value) });
            if (row.id) reactionIdIndex.set(row.id, { msgId, userId: row.user_id });
            return msgId;
        }

        function removeReactionLocal(oldRow) {
            if (!oldRow) return "";
            if (oldRow.id && reactionIdIndex.has(oldRow.id)) {
                const info = reactionIdIndex.get(oldRow.id);
                reactionIdIndex.delete(oldRow.id);
                const m = reactionsByMsgId.get(info.msgId);
                if (m) m.delete(info.userId);
                return info.msgId;
            }
            if (oldRow.target_type === "message" && oldRow.target_id && oldRow.user_id) {
                const msgId = String(oldRow.target_id);
                const m = reactionsByMsgId.get(msgId);
                if (m) m.delete(oldRow.user_id);
                return msgId;
            }
            return "";
        }

        function getMessageReactionStats(msgId) {
            const map = reactionsByMsgId.get(String(msgId));
            let up = 0;
            let down = 0;
            let myVote = 0;
            let otherVote = 0;
            if (map) {
                map.forEach((entry, uid) => {
                    if (entry.value === 1) up += 1;
                    if (entry.value === -1) down += 1;
                    if (currentUser && uid === currentUser.id) {
                        myVote = entry.value;
                    } else {
                        otherVote = entry.value;
                    }
                });
            }
            return { up, down, score: up - down, myVote, otherVote };
        }

        function populateReactionBar(container, msgId, isDm) {
            container.innerHTML = "";
            const stats = getMessageReactionStats(msgId);

            if (isDm) {
                // Tin nhắn trực tiếp (DM): nút Like / Dislike không đếm số
                const likeBtn = document.createElement("button");
                likeBtn.type = "button";
                likeBtn.className = `ptg-react-btn${stats.myVote === 1 ? " active-up" : ""}`;
                likeBtn.title = stats.myVote === 1 ? "Bỏ thích" : "Thích";
                likeBtn.setAttribute("aria-label", "Thích tin nhắn");
                likeBtn.textContent = "👍";

                const dislikeBtn = document.createElement("button");
                dislikeBtn.type = "button";
                dislikeBtn.className = `ptg-react-btn${stats.myVote === -1 ? " active-down" : ""}`;
                dislikeBtn.title = stats.myVote === -1 ? "Bỏ không thích" : "Không thích";
                dislikeBtn.setAttribute("aria-label", "Không thích tin nhắn");
                dislikeBtn.textContent = "👎";

                likeBtn.addEventListener("click", () => handleToggleReaction(msgId, 1, container));
                dislikeBtn.addEventListener("click", () => handleToggleReaction(msgId, -1, container));
                container.append(likeBtn, dislikeBtn);

                if (stats.otherVote === 1 || stats.otherVote === -1) {
                    const otherTag = document.createElement("span");
                    otherTag.className = "ptg-dm-other-react";
                    otherTag.title = stats.otherVote === 1 ? "Đối phương đã thích" : "Đối phương đã không thích";
                    otherTag.textContent = stats.otherVote === 1 ? "Đối phương: 👍" : "Đối phương: 👎";
                    container.appendChild(otherTag);
                }
            } else {
                // Kênh chung: Upvote / Điểm / Downvote kiểu Reddit
                const pill = document.createElement("div");
                pill.className = "ptg-vote-pill";
                pill.title = `${stats.up} upvote · ${stats.down} downvote`;

                const upBtn = document.createElement("button");
                upBtn.type = "button";
                upBtn.className = `ptg-react-btn${stats.myVote === 1 ? " active-up" : ""}`;
                upBtn.setAttribute("aria-label", "Upvote");
                upBtn.textContent = "▲";

                const scoreEl = document.createElement("span");
                scoreEl.className = `ptg-vote-score${stats.score > 0 ? " pos" : (stats.score < 0 ? " neg" : "")}`;
                scoreEl.textContent = String(stats.score);

                const downBtn = document.createElement("button");
                downBtn.type = "button";
                downBtn.className = `ptg-react-btn${stats.myVote === -1 ? " active-down" : ""}`;
                downBtn.setAttribute("aria-label", "Downvote");
                downBtn.textContent = "▼";

                upBtn.addEventListener("click", () => handleToggleReaction(msgId, 1, container));
                downBtn.addEventListener("click", () => handleToggleReaction(msgId, -1, container));
                pill.append(upBtn, scoreEl, downBtn);
                container.appendChild(pill);
            }
        }

        function refreshMessageReactionDOM(msgId) {
            const safeId = String(msgId);
            msgBox.querySelectorAll(".ptg-msg-react-row").forEach((el) => {
                if (el.dataset.msgId === safeId) {
                    populateReactionBar(el, safeId, el.dataset.isDm === "1");
                }
            });
        }

        async function handleToggleReaction(msgId, desiredValue, container) {
            showChatError("");
            if (!currentUser) {
                showChatError("Hãy đăng nhập để Like / Dislike hoặc Vote tin nhắn nhé.");
                return;
            }
            const safeId = String(msgId);
            const { myVote } = getMessageReactionStats(safeId);
            const buttons = container.querySelectorAll("button");
            buttons.forEach((b) => { b.disabled = true; });

            try {
                if (myVote === desiredValue) {
                    const { data: existing } = { data: reactionsByMsgId.get(safeId)?.get(currentUser.id) };
                    const { error } = await sb
                        .from("reactions")
                        .delete()
                        .eq("target_type", "message")
                        .eq("target_id", safeId)
                        .eq("user_id", currentUser.id);
                    if (error) throw error;
                    removeReactionLocal({
                        id: existing?.id,
                        target_type: "message",
                        target_id: safeId,
                        user_id: currentUser.id
                    });
                } else {
                    const { data: saved, error } = await sb
                        .from("reactions")
                        .upsert(
                            {
                                target_type: "message",
                                target_id: safeId,
                                user_id: currentUser.id,
                                value: desiredValue,
                                updated_at: new Date().toISOString()
                            },
                            { onConflict: "target_type,target_id,user_id" }
                        )
                        .select("id, target_type, target_id, user_id, value")
                        .single();
                    if (error) throw error;
                    if (saved) upsertReactionLocal(saved);
                }
                refreshMessageReactionDOM(safeId);
            } catch (err) {
                showChatError("Không lưu được tương tác (kiểm tra đã chạy SQL bảng reactions chưa): " + (err?.message || "Lỗi"));
                buttons.forEach((b) => { b.disabled = false; });
            }
        }

        function getChannelLastTimestamp(ch) {
            const list = messagesByChannel.get(ch) || [];
            if (!list.length) return 0;
            const last = list[list.length - 1];
            return last?.created_at ? new Date(last.created_at).getTime() : 0;
        }

        function rebuildDmSelect(autoPickFirst = false) {
            if (!isAdmin) return;
            const prev = activeDmChannel;
            const keyword = dmSearchInput.value.trim().toLowerCase();

            const allSorted = Array.from(dmChannels).sort((a, b) => {
                const ta = getChannelLastTimestamp(a);
                const tb = getChannelLastTimestamp(b);
                if (ta !== tb) return tb - ta;
                const na = profileNameMap.get(a.slice(3)) || a;
                const nb = profileNameMap.get(b.slice(3)) || b;
                return na.localeCompare(nb, "vi");
            });

            const filtered = allSorted.filter((ch) => {
                if (!keyword) return true;
                const uid = ch.slice(3);
                const name = (profileNameMap.get(uid) || "").toLowerCase();
                return name.includes(keyword) || uid.toLowerCase().includes(keyword);
            });

            dmSelect.innerHTML = "";
            if (!filtered.length) {
                const opt = document.createElement("option");
                opt.value = "";
                opt.textContent = keyword
                    ? "Không tìm thấy thành viên khớp tên"
                    : "Chưa có thành viên nào trong hệ thống";
                dmSelect.appendChild(opt);
                activeDmChannel = "";
                return;
            }

            filtered.forEach((ch) => {
                const uid = ch.slice(3);
                const name = profileNameMap.get(uid) || `Member (${uid.slice(0, 8)})`;
                const count = (messagesByChannel.get(ch) || []).length;
                const opt = document.createElement("option");
                opt.value = ch;
                opt.textContent = count > 0
                    ? `💬 ${name} (${count} tin)`
                    : `${name} (chưa nhắn)`;
                dmSelect.appendChild(opt);
            });

            if (!autoPickFirst && prev && filtered.includes(prev)) {
                activeDmChannel = prev;
            } else {
                activeDmChannel = filtered[0];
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
                empty.textContent = "Hãy chọn một thành viên ở danh sách phía trên để bắt đầu nhắn tin.";
                msgBox.appendChild(empty);
                return;
            }

            sendBtn.disabled = false;
            msgInput.disabled = false;

            const list = messagesByChannel.get(channel) || [];
            if (!list.length) {
                const empty = document.createElement("div");
                empty.className = "ptg-chat-empty";
                if (activeTab === "community") {
                    empty.textContent = "Chưa có tin nhắn nào. Bắt đầu trò chuyện thôi!";
                } else if (isAdmin) {
                    const targetName = profileNameMap.get(channel.slice(3)) || "thành viên này";
                    empty.textContent = `Chưa có tin nhắn với ${targetName}. Nhập lời chào để nhắn trước!`;
                } else {
                    empty.textContent = "Chưa có tin nhắn riêng nào. Hãy gửi lời chào nhé!";
                }
                msgBox.appendChild(empty);
                return;
            }

            const isDm = channel.startsWith("dm:");

            list.forEach((msg) => {
                const isSelf = currentUser && msg.user_id === currentUser.id;
                const item = document.createElement("div");
                item.className = `ptg-chat-msg${isSelf ? " self" : ""}`;

                const meta = document.createElement("div");
                meta.className = "ptg-chat-msg-meta";
                const sender = document.createElement("strong");
                sender.textContent = msg.sender_name || "Ẩn danh";

                const metaRight = document.createElement("span");
                metaRight.className = "ptg-chat-msg-meta-right";
                const time = document.createElement("span");
                time.textContent = formatShortTime(msg.created_at);
                metaRight.appendChild(time);

                if (isAdmin && msg.id) {
                    const delBtn = document.createElement("button");
                    delBtn.type = "button";
                    delBtn.className = "ptg-chat-msg-del";
                    delBtn.title = "Xóa tin nhắn này";
                    delBtn.setAttribute("aria-label", "Xóa tin nhắn");
                    delBtn.textContent = "×";
                    delBtn.addEventListener("click", async () => {
                        if (!confirm("Xóa tin nhắn này?")) return;
                        delBtn.disabled = true;
                        const { error } = await sb.from("messages").delete().eq("id", msg.id);
                        if (error) {
                            delBtn.disabled = false;
                            showChatError("Không xóa được tin nhắn: " + error.message);
                            return;
                        }
                        if (removeMessageById(msg.id)) {
                            if (isAdmin) rebuildDmSelect();
                            renderMessages();
                        }
                    });
                    metaRight.appendChild(delBtn);
                }

                meta.append(sender, metaRight);

                const body = document.createElement("div");
                body.className = "ptg-chat-msg-body";
                body.textContent = msg.content || "";

                item.append(meta, body);

                if (msg.id) {
                    const reactRow = document.createElement("div");
                    reactRow.className = "ptg-msg-react-row";
                    reactRow.dataset.msgId = String(msg.id);
                    reactRow.dataset.isDm = isDm ? "1" : "0";
                    populateReactionBar(reactRow, msg.id, isDm);
                    item.appendChild(reactRow);
                }

                msgBox.appendChild(item);
            });

            msgBox.scrollTop = msgBox.scrollHeight;
        }

        function openDmWithMember(userId, displayName = "") {
            if (!userId || !isAdmin) return;
            const ch = `dm:${userId}`;
            dmChannels.add(ch);
            if (displayName && !profileNameMap.has(userId)) {
                profileNameMap.set(userId, displayName);
            }
            dmSearchInput.value = "";
            activeTab = "dm";
            tabDm.classList.add("active");
            tabCommunity.classList.remove("active");
            activeDmChannel = ch;
            panel.hidden = false;
            setUnread(0);
            rebuildDmSelect();
            renderMessages();
            msgInput.focus();
        }

        window.openPoontagiDM = openDmWithMember;

        async function loadReactionsForMessages(messageIds) {
            if (!messageIds.length) return;
            try {
                const { data, error } = await sb
                    .from("reactions")
                    .select("id, target_type, target_id, user_id, value")
                    .eq("target_type", "message")
                    .in("target_id", messageIds.map(String));
                if (error) {
                    console.warn("[chat-bubble] Chưa tải được reactions:", error.message);
                    return;
                }
                (data || []).forEach(upsertReactionLocal);
            } catch (e) {
                console.warn("[chat-bubble] Lỗi tải reactions:", e);
            }
        }

        async function loadUserAndMessages() {
            messagesByChannel.clear();
            seenIds.clear();
            dmChannels.clear();
            profileNameMap.clear();
            reactionsByMsgId.clear();
            reactionIdIndex.clear();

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

            const { data: rows, error } = await sb
                .from("messages")
                .select("id, channel, user_id, sender_name, content, created_at")
                .order("created_at", { ascending: false })
                .limit(isAdmin ? 500 : 200);

            if (error) {
                showChatError("Không tải được tin nhắn: " + error.message);
            } else {
                const ordered = (rows || []).slice().reverse();
                ordered.forEach(pushMessage);
                await loadReactionsForMessages(ordered.map((r) => r.id).filter(Boolean));
            }

            if (isAdmin) {
                const { data: allProfs } = await sb
                    .from("profiles")
                    .select("id, display_name")
                    .order("display_name", { ascending: true })
                    .limit(500);

                (allProfs || []).forEach((p) => {
                    profileNameMap.set(p.id, p.display_name || "Member");
                    if (p.id !== currentUser?.id) {
                        dmChannels.add(`dm:${p.id}`);
                    }
                });

                const missingIds = Array.from(dmChannels)
                    .map((ch) => ch.slice(3))
                    .filter((uid) => uid && !profileNameMap.has(uid));

                if (missingIds.length) {
                    const { data: extraProfs } = await sb
                        .from("profiles")
                        .select("id, display_name")
                        .in("id", missingIds);
                    (extraProfs || []).forEach((p) => {
                        profileNameMap.set(p.id, p.display_name || "Member");
                    });
                }

                rebuildDmSelect();
            }

            renderMessages();
            subscribeRealtime();

            if (pendingOpenDm && isAdmin) {
                const target = pendingOpenDm;
                pendingOpenDm = null;
                openDmWithMember(target.userId, target.displayName);
            }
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
                .on(
                    "postgres_changes",
                    { event: "DELETE", schema: "public", table: "messages" },
                    (payload) => {
                        const deletedId = payload.old?.id;
                        if (deletedId && removeMessageById(deletedId)) {
                            if (isAdmin) rebuildDmSelect();
                            renderMessages();
                        }
                    }
                )
                .on(
                    "postgres_changes",
                    { event: "*", schema: "public", table: "reactions", filter: "target_type=eq.message" },
                    (payload) => {
                        let affectedId = "";
                        if (payload.eventType === "DELETE") {
                            affectedId = removeReactionLocal(payload.old);
                        } else {
                            affectedId = upsertReactionLocal(payload.new);
                        }
                        if (affectedId) refreshMessageReactionDOM(affectedId);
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

        dmSearchInput.addEventListener("input", () => {
            rebuildDmSelect(true);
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
                if (isAdmin) rebuildDmSelect();
                renderMessages();
            }
        });

        await loadUserAndMessages();

        sb.auth.onAuthStateChange((event) => {
            if (event === "SIGNED_IN" || event === "SIGNED_OUT") {
                setTimeout(() => {
                    loadUserAndMessages();
                }, 0);
            }
        });
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", startChatBubble);
    } else {
        startChatBubble();
    }
})();
