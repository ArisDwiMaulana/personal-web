/**
 * Adrian | SecLog - Reading Article Page Controller (reading.js)
 * Standalone JavaScript for Halaman Reading (reading_article_clean_editorial_layout/index.html)
 * Tailwind CSS + DaisyUI Standalone Implementation
 */

document.addEventListener("DOMContentLoaded", () => {
  initThemeController();
  initShareButton();
  initTableOfContentsScrollSpy();
  addMarginScroll();
});

// add margin scroll for h2
function addMarginScroll() {
  const header = document.querySelector("header");

  if (header) {
    // Ambil tinggi asli header saat ini di layar browser
    const headerHeight = header.offsetHeight;

    // Tambahkan bonus jarak aman 20px agar judul tidak menempel ketat di bawah header
    const totalMargin = headerHeight + 20;

    // Cari semua tag h2 di halaman, lalu pasang style scroll-margin-top secara dinamis
    const allH2 = document.querySelectorAll("h2");
    allH2.forEach((h2) => {
      h2.style.scrollMarginTop = `${totalMargin}px`;
    });
  }
}

/**
 * Share Button Handler
 */
function initShareButton() {
  const shareBtn = document.querySelector('button[title*="Bagikan"]');
  if (!shareBtn) return;

  shareBtn.addEventListener("click", () => {
    if (navigator.share) {
      navigator
        .share({
          title: document.title,
          url: window.location.href,
        })
        .catch(() => {});
    } else {
      copyText(
        window.location.href,
        "Link artikel disalin ke clipboard",
        "Gagal menyalin link artikel",
      );
    }
  });
}

/**
 * Table of Contents ScrollSpy & Smooth Scroll
 */
function initTableOfContentsScrollSpy() {
  const tocLinks = document.querySelectorAll('aside nav a[href^="#"]');
  if (!tocLinks.length) return;

  const NORMAL_CLASS =
    "block py-1 text-on-surface-variant hover:text-primary transition-colors";
  const ACTIVE_CLASS =
    "block py-1 text-primary font-medium transition-colors font-bold";

  const setActive = (activeLink) => {
    tocLinks.forEach((l) => {
      l.className = l === activeLink ? ACTIVE_CLASS : NORMAL_CLASS;
    });
  };

  const linkById = new Map();
  const observedSections = [];

  tocLinks.forEach((link) => {
    const id = link.getAttribute("href").replace("#", "");
    const targetSection = document.getElementById(id);
    if (!targetSection) return;

    linkById.set(id, link);
    observedSections.push(targetSection);

    // Smooth scroll on click
    link.addEventListener("click", (e) => {
      e.preventDefault();
      setActive(link);

      const header = document.querySelector("header");
      const headerHeight = header ? header.offsetHeight : 0;
      const topOffset =
        targetSection.getBoundingClientRect().top + window.scrollY;

      window.scrollTo({
        top: topOffset - headerHeight - 20,
        behavior: "smooth",
      });

      history.pushState(null, null, `#${id}`);
    });
  });

  if ("IntersectionObserver" in window && observedSections.length > 0) {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.find((entry) => entry.isIntersecting);
        if (!visible) return;
        const link = linkById.get(visible.target.id);
        if (link) setActive(link);
      },
      { rootMargin: "-20% 0px -70% 0px", threshold: 0 },
    );

    observedSections.forEach((section) => observer.observe(section));
  }
}
