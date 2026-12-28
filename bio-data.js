// bio-data.js
// Nguồn dữ liệu Bio dùng chung cho cả bio.html và index.html (#bio).
// 1. Sửa trực tiếp ở DEFAULT_BIO nếu muốn chỉnh trong VS Code.
// 2. Hoặc chỉnh ở admin.html -> Sửa nội dung web -> key "bio" để ghi đè trực tiếp không cần push code.
(function initPoontagiBioData() {
    const DEFAULT_AVATAR_SVG =
        "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 200'%3E%3Crect width='200' height='200' fill='%231e293b'/%3E%3Ccircle cx='100' cy='76' r='34' fill='%23c7d2fe'/%3E%3Cpath d='M36 176c8-36 34-54 64-54s56 18 64 54' fill='%23c7d2fe'/%3E%3C/svg%3E";

    const FALLBACK_PHOTO_1 =
        "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 200'%3E%3Crect width='200' height='200' fill='%231e293b'/%3E%3Ccircle cx='100' cy='76' r='34' fill='%23c7d2fe'/%3E%3Cpath d='M36 176c8-36 34-54 64-54s56 18 64 54' fill='%23c7d2fe'/%3E%3Ctext x='100' y='190' text-anchor='middle' fill='%2394a3b8' font-size='13' font-family='sans-serif'%3EKhoi 1%3C/text%3E%3C/svg%3E";

    const FALLBACK_PHOTO_2 =
        "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 200'%3E%3Crect width='200' height='200' fill='%231e1b4b'/%3E%3Ccircle cx='100' cy='76' r='34' fill='%23fbcfe8'/%3E%3Cpath d='M36 176c8-36 34-54 64-54s56 18 64 54' fill='%23fbcfe8'/%3E%3Ctext x='100' y='190' text-anchor='middle' fill='%23cbd5e1' font-size='13' font-family='sans-serif'%3EKhoi 2%3C/text%3E%3C/svg%3E";

    const DEFAULT_BIO = {
        full_name: "Trần Minh Khôi",
        birthday: "08/11/2009",
        tagline: "TAO KHÔNG TIN ĐÂU",
        avatar_url: "https://cdn.jsdelivr.net/gh/silentrium/silentrium-img@main/tmk-clown.jpg",
        school: "[Placeholder: Tên trường cấp 3 / Đại học / Nơi làm việc]",
        hobbies: "[Placeholder: Sở thích 1, Sở thích 2, Sở thích 3...]",
        phone_display: "09xx.xxx.xxx (Click to view)",
        phone_real: "09xx.xxx.xxx",
        facebook_url: "",
        instagram_url: "",
        photos: [
            { url: "", alt: "Khoi 1" },
            { url: "", alt: "Khoi 2" }
        ],
        timeline: [
            { year: "Năm XXXX", event: "[Sự kiện 1]" },
            { year: "Năm YYYY", event: "[Sự kiện 2]" }
        ]
    };

    function isSafeExternalUrl(raw) {
        const str = String(raw || "").trim();
        if (!str || !/^https?:\/\//i.test(str)) return false;
        try {
            const parsed = new URL(str);
            return parsed.protocol === "http:" || parsed.protocol === "https:";
        } catch {
            return false;
        }
    }

    function isSafeImageUrl(raw) {
        const str = String(raw || "").trim();
        if (!str) return false;
        // Chặn các scheme nguy hiểm (javascript:, data:, vbscript:)
        if (/^(javascript|vbscript|data):/i.test(str)) return false;
        try {
            const parsed = new URL(str, window.location.href);
            return parsed.protocol === "http:" || parsed.protocol === "https:";
        } catch {
            return false;
        }
    }

    function cleanString(value, fallback) {
        return typeof value === "string" && value.trim() ? value.trim() : fallback;
    }

    function mergeBioData(raw) {
        const src = raw && typeof raw === "object" ? raw : {};

        const merged = {
            full_name: cleanString(src.full_name, DEFAULT_BIO.full_name),
            birthday: cleanString(src.birthday, DEFAULT_BIO.birthday),
            tagline: cleanString(src.tagline, DEFAULT_BIO.tagline),
            avatar_url: isSafeImageUrl(src.avatar_url)
                ? String(src.avatar_url).trim()
                : DEFAULT_BIO.avatar_url,
            school: cleanString(src.school, DEFAULT_BIO.school),
            hobbies: cleanString(src.hobbies, DEFAULT_BIO.hobbies),
            phone_display: cleanString(src.phone_display, DEFAULT_BIO.phone_display),
            phone_real: typeof src.phone_real === "string" ? src.phone_real.trim() : DEFAULT_BIO.phone_real,
            facebook_url: isSafeExternalUrl(src.facebook_url)
                ? String(src.facebook_url).trim()
                : (isSafeExternalUrl(DEFAULT_BIO.facebook_url) ? DEFAULT_BIO.facebook_url : ""),
            instagram_url: isSafeExternalUrl(src.instagram_url)
                ? String(src.instagram_url).trim()
                : (isSafeExternalUrl(DEFAULT_BIO.instagram_url) ? DEFAULT_BIO.instagram_url : ""),
            photos: DEFAULT_BIO.photos.map((p) => ({ ...p })),
            timeline: DEFAULT_BIO.timeline.map((t) => ({ ...t }))
        };

        if (Array.isArray(src.photos) && src.photos.length > 0) {
            merged.photos = src.photos.slice(0, 2).map((item, idx) => {
                if (typeof item === "string") {
                    return {
                        url: isSafeImageUrl(item) ? item.trim() : "",
                        alt: `Khoi ${idx + 1}`
                    };
                }
                if (item && typeof item === "object") {
                    return {
                        url: isSafeImageUrl(item.url) ? String(item.url).trim() : "",
                        alt: cleanString(item.alt, `Khoi ${idx + 1}`)
                    };
                }
                return { url: "", alt: `Khoi ${idx + 1}` };
            });
            while (merged.photos.length < 2) {
                merged.photos.push({ url: "", alt: `Khoi ${merged.photos.length + 1}` });
            }
        }

        if (Array.isArray(src.timeline) && src.timeline.length > 0) {
            const validTimeline = src.timeline
                .filter(
                    (item) =>
                        item &&
                        typeof item === "object" &&
                        (String(item.year || "").trim() || String(item.event || "").trim())
                )
                .map((item) => ({
                    year: String(item.year || "").trim(),
                    event: String(item.event || "").trim()
                }));
            if (validTimeline.length > 0) {
                merged.timeline = validTimeline;
            }
        }

        return merged;
    }

    async function loadPoontagiBio(sb) {
        if (!sb) return mergeBioData(null);
        try {
            const { data, error } = await sb
                .from("site_content")
                .select("value")
                .eq("key", "bio")
                .maybeSingle();
            if (error || !data?.value) return mergeBioData(null);
            return mergeBioData(data.value);
        } catch {
            return mergeBioData(null);
        }
    }

    window.POONTAGI_BIO_DEFAULT = mergeBioData(null);
    window.POONTAGI_BIO_AVATAR_FALLBACK = DEFAULT_AVATAR_SVG;
    window.POONTAGI_BIO_PHOTO_FALLBACKS = [FALLBACK_PHOTO_1, FALLBACK_PHOTO_2];
    window.loadPoontagiBio = loadPoontagiBio;
})();
