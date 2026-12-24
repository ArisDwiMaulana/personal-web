/**
 * Adrian | SecLog - Home Page Controller (home.js)
 * Standalone JavaScript for Halaman Utama (index.html)
 * Tailwind CSS + DaisyUI Standalone Implementation
 */

// Immediate Theme Initialization (prevents FOUC on page load)
(function initThemeEarly() {
  const savedTheme = localStorage.getItem("theme") || "dark";
  document.documentElement.setAttribute("data-theme", savedTheme);
  if (savedTheme === "dark") {
    document.documentElement.classList.add("dark");
  } else {
    document.documentElement.classList.remove("dark");
  }
})();

document.addEventListener("DOMContentLoaded", () => {
  initThemeController();
  initContactForm();
  initSmoothScroll();
});

/**
 * DaisyUI Theme Controller & Storage Sync
 */
function initThemeController() {
  const savedTheme = localStorage.getItem("theme") || "dark";
  const controllers = document.querySelectorAll(".theme-controller");

  // Sync initial state of checkbox toggles
  controllers.forEach((toggle) => {
    if (toggle.value === "light") {
      toggle.checked = savedTheme === "light";
    } else if (toggle.value === "dark") {
      toggle.checked = savedTheme === "dark";
    }
  });

  // Global change listener for theme-controller checkbox
  document.addEventListener("change", (e) => {
    if (e.target && e.target.matches(".theme-controller")) {
      let newTheme = "dark";
      if (e.target.value === "light") {
        newTheme = e.target.checked ? "light" : "dark";
      } else {
        newTheme = e.target.checked ? e.target.value : "dark";
      }

      applyTheme(newTheme);
      showToast(
        newTheme === "light"
          ? "Mode terang diaktifkan"
          : "Mode gelap diaktifkan",
        "info",
      );
    }
  });
}

function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  if (theme === "dark") {
    document.documentElement.classList.add("dark");
  } else {
    document.documentElement.classList.remove("dark");
  }
  localStorage.setItem("theme", theme);

  // Sync all theme-controller toggles on page
  document.querySelectorAll(".theme-controller").forEach((toggle) => {
    if (toggle.value === "light") {
      toggle.checked = theme === "light";
    } else if (toggle.value === "dark") {
      toggle.checked = theme === "dark";
    }
  });
}

/**
 * Toast Notification Helper (DaisyUI compatible)
 */
function showToast(message, type = "success") {
  let toastContainer = document.getElementById("seclog-toast-container");
  if (!toastContainer) {
    toastContainer = document.createElement("div");
    toastContainer.id = "seclog-toast-container";
    toastContainer.className =
      "toast toast-top toast-end z-50 fixed top-4 right-4 flex flex-col gap-2 pointer-events-none";
    document.body.appendChild(toastContainer);
  }

  const alert = document.createElement("div");
  const alertColor =
    type === "success"
      ? "bg-primary text-on-primary border-primary"
      : type === "error"
        ? "bg-error text-on-error border-error"
        : "bg-surface-container-high text-on-surface border-outline-variant";

  alert.className = `alert ${alertColor} shadow-xl py-2.5 px-4 rounded-lg text-xs font-mono flex items-center gap-2.5 border transition-all duration-300 transform translate-y-[-10px] opacity-0 pointer-events-auto`;
  const icon = document.createElement("span");
  icon.className = "material-symbols-outlined text-sm shrink-0";
  icon.textContent =
    type === "success" ? "check_circle" : type === "error" ? "error" : "info";
  const text = document.createElement("span");
  text.className = "font-medium";
  text.textContent = message;
  alert.append(icon, text);

  toastContainer.appendChild(alert);

  // Animate in
  requestAnimationFrame(() => {
    alert.classList.remove("translate-y-[-10px]", "opacity-0");
  });

  // Remove after 2.5s
  setTimeout(() => {
    alert.classList.add("opacity-0", "translate-y-[-10px]");
    setTimeout(() => alert.remove(), 300);
  }, 2500);
}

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

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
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
