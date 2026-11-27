/**
 * ==============================================================================
 * CENTRAL DIRECT LINK & ADS MANAGER (To Fact - tofact.biz.id)
 * ==============================================================================
 * Mengontrol Direct Link iklan untuk Beranda dan SEMUA Halaman Artikel.
 * Cukup edit URL direct link di satu tempat (baris ke-11 di bawah ini).
 * Jika URL dikosongkan (""), maka iklan otomatis NONAKTIF dan artikel bisa dibuka.
 * ==============================================================================
 */

// 1. URL DIRECT LINK IKLAN:
const DIRECT_LINK_URL = "https://tutaniaunfastrothermuck.com/NHrOY4ffacdda7b2c20d6896e4223d8738217c26f943f?q={QUERY}";

// 2. KONFIGURASI PERILAKU:
const CONFIG = {
    // Arahkan ke direct link begitu pengunjung mengklik link/kartu artikel
    redirectOnArticleClick: true,

    // Jika pengunjung langsung membuka halaman artikel (misal dari Google/sosmed),
    // otomatis dialihkan juga ke direct link
    redirectIfInsideArticle: true,
    articleOpenDelayMs: 0, // 0 = instan tanpa jeda

    // Opsi target buka:
    // false = buka di tab yang sama (langsung masuk ke iklan)
    // true = buka di tab baru
    openInNewTab: false
};

// ==============================================================================
// SISTEM ENGINE INTERCEPTOR & DIRECT LINK (KONSEP THEROCK)
// ==============================================================================
(function () {
    // JIKA LINK DIHAPUS / DIKOSONGKAN (""), SISTEM MATI DAN ARTIKEL DIBUKA NORMAL
    if (typeof DIRECT_LINK_URL === "undefined" || !DIRECT_LINK_URL || !DIRECT_LINK_URL.trim()) {
        return;
    }

    // Helper untuk membuat URL final dengan query yang relevan
    function buildAdUrl(keyword) {
        let cleanKeyword = (keyword || "Technology").trim();
        cleanKeyword = cleanKeyword.replace(/[A-Za-z]+\s\d{1,2},\s\d{4}/g, "");
        cleanKeyword = cleanKeyword.replace(/Trending now|John Doe|TOFACT|IT Magazine/gi, "").trim();
        if (!cleanKeyword || cleanKeyword.length < 2) cleanKeyword = "Technology";
        return DIRECT_LINK_URL.replace("{QUERY}", encodeURIComponent(cleanKeyword));
    }

    // Helper untuk mendeteksi keyword dari elemen link/kartu artikel yang diklik
    function getKeywordFromElement(linkElement) {
        // 1. Cari badge kategori di dalam kartu/elemen terdekat
        const container = linkElement.closest(".hero-item, .dont-miss-main, .list-item, .bottom-card, .article-header, article, div");
        if (container) {
            const badge = container.querySelector(".cat, .article-category, .category-badge");
            if (badge && badge.textContent.trim()) {
                return badge.textContent.trim();
            }
        }

        // 2. Cari alt gambar jika link berupa gambar
        const img = linkElement.querySelector("img");
        if (img && img.getAttribute("alt") && !/ad|banner|featured|image/i.test(img.getAttribute("alt"))) {
            return img.getAttribute("alt");
        }

        // 3. Gunakan heading di dalamnya jika ada
        const heading = linkElement.querySelector("h1, h2, h3, h4, h5, .trending-title, .article-title");
        if (heading && heading.textContent.trim()) {
            return heading.textContent.trim();
        }

        // 4. Gunakan teks link
        const text = linkElement.textContent.trim();
        if (text && text.length > 2 && text.length < 120 && !/read more|home|more/i.test(text)) {
            return text;
        }

        return "Technology";
    }

    // Navigasi ke URL iklan
    function navigateToAd(targetUrl) {
        if (CONFIG.openInNewTab) {
            window.open(targetUrl, "_blank");
        } else {
            window.location.href = targetUrl;
        }
    }

    // --------------------------------------------------------------------------
    // A. INTERCEPT KLIK PADA LINK ARTIKEL (Beranda & seluruh halaman)
    // --------------------------------------------------------------------------
    if (CONFIG.redirectOnArticleClick) {
        document.addEventListener("click", function (e) {
            // Cek apakah elemen yang diklik adalah link <a> atau berada di dalam <a>
            const link = e.target.closest("a");
            if (!link) return;

            const href = link.getAttribute("href") || "";

            // Deteksi apakah link tersebut mengarah ke artikel (articles/article*.html atau mengandung article)
            const isArticleLink = href.includes("articles/") || 
                                  href.includes("article") || 
                                  (href.endsWith(".html") && !href.includes("index.html"));

            if (isArticleLink) {
                // Cegah pembukaan artikel biasa
                e.preventDefault();
                e.stopPropagation();

                // Ambil keyword dari artikel yang diklik
                const keyword = getKeywordFromElement(link);
                const adUrl = buildAdUrl(keyword);

                // Langsung masuk ke direct link iklan!
                navigateToAd(adUrl);
            }
        }, true);
    }

    // --------------------------------------------------------------------------
    // B. AUTO REDIRECT JIKA PENGUNJUNG MEMBUKA HALAMAN ARTIKEL SECARA LANGSUNG
    // --------------------------------------------------------------------------
    const isInsideArticlePage = window.location.pathname.includes("articles/") || 
                                window.location.pathname.includes("article");

    if (CONFIG.redirectIfInsideArticle && isInsideArticlePage) {
        let articleKeyword = "Technology";
        const badge = document.querySelector(".article-category, .cat, .category-badge");
        const h1 = document.querySelector("h1.article-title, h1");

        if (badge && badge.textContent.trim()) {
            articleKeyword = badge.textContent.trim();
        } else if (h1 && h1.textContent.trim()) {
            articleKeyword = h1.textContent.trim();
        } else if (document.title) {
            articleKeyword = document.title.split("|")[0].trim();
        }

        const adUrl = buildAdUrl(articleKeyword);

        if (CONFIG.articleOpenDelayMs > 0) {
            setTimeout(function () {
                window.location.replace(adUrl);
            }, CONFIG.articleOpenDelayMs);
        } else {
            window.location.replace(adUrl);
        }
    }
})();
