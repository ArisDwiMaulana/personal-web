/**
 * Adrian | SecLog - Home Page Controller (home.js)
 * Standalone JavaScript for Halaman Utama (index.html)
 * Tailwind CSS + DaisyUI Standalone Implementation
 */

document.addEventListener("DOMContentLoaded", () => {
  initThemeController();
  initContactForm();
  initSmoothScroll();
});

/**
 * Contact Form Handler
 */
function initContactForm() {
  const form = document.querySelector("form[data-contact-form]");
  if (!form) return;

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const nameInput = form.querySelector("#caller_name");
    const emailInput = form.querySelector("#caller_email");
    const messageInput = form.querySelector("#transmission_body");

    if (
      !nameInput?.value.trim() ||
      !emailInput?.value.trim() ||
      !messageInput?.value.trim()
    ) {
      showToast("Harap lengkapi semua kolom yang tersedia.", "error");
      return;
    }

    const senderName = nameInput.value.trim();
    const senderEmail = emailInput.value.trim();
    const senderMessage = messageInput.value.trim();
    const subject = encodeURIComponent(`Pesan dari ${senderName}`);
    const body = encodeURIComponent(
      `Nama: ${senderName}\nEmail: ${senderEmail}\n\n${senderMessage}`,
    );
    window.location.href = `mailto:aris@seclog.dev?subject=${subject}&body=${body}`;
    showToast("Membuka aplikasi email Anda...", "info");
    form.reset();
  });
}

/**
 * Smooth Anchor Scrolling for Header Navigation
 */
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener("click", function (e) {
      const targetId = this.getAttribute("href");
      if (targetId === "#") return;

      const targetEl = document.querySelector(targetId);
      if (targetEl) {
        e.preventDefault();
        targetEl.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }
    });
  });
}

// card for article
function articleCard(tanggal, judul, deskripsi, slug) {
  const safeSlug = encodeURIComponent(slug);
  return `
          <article
            class="bg-surface-container-low border border-outline-variant hover:border-primary transition-all duration-200 rounded p-5 sm:p-6 flex flex-col justify-between space-y-4 group"
          >
            <div class="space-y-3">
              <span
                class="text-xs sm:text-body-sm text-on-surface-variant font-mono"
                >${escapeHtml(tanggal)}</span
              >
              <h3
                class="text-base sm:text-headline-sm text-on-surface group-hover:text-primary transition-colors font-medium"
              >
                <a href="/articles/${safeSlug}/"
                  >${escapeHtml(judul)}</a
                >
              </h3>
              <p
                class="text-xs sm:text-body-md text-on-surface-variant leading-relaxed"
              >
                ${escapeHtml(deskripsi)}
              </p>
            </div>
            <div
              class="pt-4 border-t border-outline-variant flex items-center justify-between text-xs sm:text-body-sm"
            >
              <a
                class="text-primary font-medium group-hover:underline inline-flex items-center gap-1"
                href="/articles/${safeSlug}/"
              >
                <span>Baca selengkapnya</span>
                <span
                  class="material-symbols-outlined text-primary text-sm group-hover:translate-x-1 transition-transform"
                  >arrow_forward</span
                >
              </a>
            </div>
          </article>

  `;
}

// fetch newest articles
fetch(
  `/api/collections/articles/records?perPage=3&sort=-date&filter=${encodeURIComponent('status = "published"')}`,
)
  .then((response) => response.json())
  .then((data) => {
    const articles = Array.isArray(data.items) ? data.items : [];
    const card_body = document.getElementById("cardBody");
    let articleCards = "";

    for (let i = 0; i < Math.min(3, articles.length); i++) {
      articleCards += articleCard(
        articles[i].date.slice(0, 10),
        articles[i].title,
        articles[i].summary,
        articles[i].slug,
      );
    }
    card_body.innerHTML = articleCards;
  })
  .catch((err) => console.log(err));
