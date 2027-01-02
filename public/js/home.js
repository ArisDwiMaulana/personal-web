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
 * Contact Form Handler (saves to PocketBase `messages` collection)
 */
function initContactForm() {
  const form = document.querySelector("form[data-contact-form]");
  if (!form) return;

  const formLoadedAt = Date.now();
  const MIN_SUBMIT_DELAY_MS = 3000;

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const nameInput = form.querySelector("#caller_name");
    const messageInput = form.querySelector("#transmission_body");
    const honeypotInput = form.querySelector("#contact_website");
    const submitBtn = form.querySelector('button[type="submit"]');

    // Honeypot terisi => anggap bot spam, diam-diam reset
    if (honeypotInput && honeypotInput.value.trim() !== "") {
      showToast("Komentar Anda telah terkirim.", "success");
      form.reset();
      return;
    }

    // Time-trap: tolak submit yang terlalu cepat (< 3 detik setelah halaman dibuka)
    if (Date.now() - formLoadedAt < MIN_SUBMIT_DELAY_MS) {
      showToast("Tunggu sebentar sebelum mengirim komentar.", "info");
      return;
    }

    const name = nameInput?.value.trim() || "Anonim";
    const message = messageInput?.value.trim() || "";

    if (!message) {
      showToast("Harap tuliskan komentar atau masukan Anda.", "error");
      return;
    }

    if (submitBtn) submitBtn.disabled = true;
    try {
      const response = await fetch("/api/collections/messages/records", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, message }),
      });

      if (response.status === 429) {
        showToast(
          "Terlalu banyak komentar dalam waktu singkat. Coba lagi nanti.",
          "error",
        );
        return;
      }

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      showToast(
        name === "Anonim"
          ? "Terima kasih! Komentar Anda telah terkirim."
          : `Terima kasih, ${name}! Komentar Anda telah terkirim.`,
        "success",
      );
      form.reset();
    } catch (err) {
      console.error("Gagal mengirim komentar:", err);
      showToast("Gagal mengirim komentar. Silakan coba lagi.", "error");
    } finally {
      if (submitBtn) submitBtn.disabled = false;
    }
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

// fetch newest articles & learning progress, then re-align #hash scroll
const articlesReady = fetch(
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

// Learning progress (Aktivitas Belajar)
function renderLearningItem(item, isCompleted) {
  const current = Number(item.progress_current) || 0;
  const total = Number(item.progress_total) || 0;
  const percent =
    total > 0
      ? Math.min(100, Math.max(0, Math.round((current / total) * 100)))
      : isCompleted
        ? 100
        : 0;
  const unit = (item.progress_label || "").trim();
  const label =
    total > 0
      ? unit
        ? `${current}/${total} ${unit}`
        : `${current}/${total}`
      : isCompleted
        ? "Selesai (100%)"
        : `${percent}%`;

  const titleHtml = isCompleted
    ? `<span class="inline-flex items-start gap-2 text-sm sm:text-body-md text-on-surface font-medium min-w-0">
         <span class="material-symbols-outlined text-primary mt-0.5 shrink-0">check_circle</span>
         <span>${escapeHtml(item.title)}</span>
       </span>`
    : `<span class="text-sm sm:text-body-md text-on-surface font-medium min-w-0">${escapeHtml(item.title)}</span>`;

  return `
    <div class="py-4 space-y-2">
      <div class="flex items-start justify-between gap-3">
        ${titleHtml}
        <span class="text-primary/75 text-xs sm:text-body-sm font-mono font-semibold shrink-0">${escapeHtml(label)}</span>
      </div>
      <div class="w-full bg-outline/40 h-2 rounded-full overflow-hidden">
        <div
          class="bg-primary/75 h-full rounded-full transition-all duration-500"
          style="width: ${percent}%"
        ></div>
      </div>
      ${
        item.description
          ? `<p class="text-xs sm:text-body-sm text-on-surface-variant">${escapeHtml(item.description)}</p>`
          : ""
      }
    </div>
  `;
}

function renderLearningColumn(containerId, items, isCompleted) {
  const container = document.getElementById(containerId);
  if (!container) return;

  if (items.length === 0) {
    container.innerHTML = `<p class="text-xs sm:text-body-sm text-on-surface-variant font-mono py-4">Belum ada data aktivitas.</p>`;
    return;
  }

  const grouped = new Map();
  for (const item of items) {
    const key = item.platform || "Lainnya";
    if (!grouped.has(key)) grouped.set(key, []);
    grouped.get(key).push(item);
  }

  let html = "";
  for (const [platform, courses] of grouped.entries()) {
    html += `
      <div class="bg-card border-y border-r border-outline/30 border-l-4 border-l-secondary/60 rounded-lg overflow-hidden">
        <div class="bg-secondary/5 border-b border-outline-variant px-4 sm:px-5 py-2.5">
          <p class="font-label-mono-sm text-label-mono-sm font-semibold uppercase text-secondary">${escapeHtml(platform)}</p>
        </div>
        <div class="px-4 sm:px-5 divide-y divide-outline-variant">
          ${courses.map((c) => renderLearningItem(c, isCompleted)).join("")}
        </div>
      </div>
    `;
  }
  container.innerHTML = html;
}

const learningReady = fetch(
  "/api/collections/learning_progress/records?perPage=200&sort=sort_order",
)
  .then((response) => {
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    return response.json();
  })
  .then((data) => {
    const items = Array.isArray(data.items) ? data.items : [];
    renderLearningColumn(
      "learning-in-progress",
      items.filter((i) => i.status === "in_progress"),
      false,
    );
    renderLearningColumn(
      "learning-completed",
      items.filter((i) => i.status === "completed"),
      true,
    );
  })
  .catch((err) => console.error("Gagal memuat learning_progress:", err));

// Re-scroll to hash (e.g. /#contact) after dynamic sections finish rendering
Promise.allSettled([articlesReady, learningReady]).then(() => {
  if (!window.location.hash) return;
  let id = "";
  try {
    id = decodeURIComponent(window.location.hash.slice(1));
  } catch {
    return;
  }
  const target = id ? document.getElementById(id) : null;
  if (target) {
    target.scrollIntoView({ behavior: "smooth", block: "start" });
  }
});
