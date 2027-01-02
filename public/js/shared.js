// Shared UI helpers: theme controller, toast notification, HTML escaping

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

function initThemeController() {
  const savedTheme = localStorage.getItem("theme") || "dark";
  const controllers = document.querySelectorAll(".theme-controller");

  controllers.forEach((toggle) => {
    if (toggle.value === "light") {
      toggle.checked = savedTheme === "light";
    } else if (toggle.value === "dark") {
      toggle.checked = savedTheme === "dark";
    }
  });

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

  document.querySelectorAll(".theme-controller").forEach((toggle) => {
    if (toggle.value === "light") {
      toggle.checked = theme === "light";
    } else if (toggle.value === "dark") {
      toggle.checked = theme === "dark";
    }
  });
}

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

  requestAnimationFrame(() => {
    alert.classList.remove("translate-y-[-10px]", "opacity-0");
  });

  setTimeout(() => {
    alert.classList.add("opacity-0", "translate-y-[-10px]");
    setTimeout(() => alert.remove(), 300);
  }, 2500);
}

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function fallbackCopyText(
  text,
  successMsg = "Alamat email disalin ke clipboard.",
  errorMsg = "Gagal menyalin alamat email.",
) {
  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.top = "-9999px";
  document.body.appendChild(textarea);
  textarea.select();
  textarea.setSelectionRange(0, text.length);

  try {
    const ok = document.execCommand("copy");
    if (ok) {
      showToast(successMsg, "success");
    } else {
      showToast(errorMsg, "error");
    }
  } catch {
    showToast(errorMsg, "error");
  } finally {
    document.body.removeChild(textarea);
  }
}

function copyText(
  text,
  successMsg = "Alamat email disalin ke clipboard.",
  errorMsg = "Gagal menyalin alamat email.",
) {
  if (navigator.clipboard && window.isSecureContext) {
    navigator.clipboard
      .writeText(text)
      .then(() => {
        showToast(successMsg, "success");
      })
      .catch(() => {
        fallbackCopyText(text, successMsg, errorMsg);
      });
    return;
  }

  fallbackCopyText(text, successMsg, errorMsg);
}

const CONTACT_EMAIL = "aris@seclog.dev";

function openEmailModal() {
  let modal = document.getElementById("email-contact-modal");
  if (!modal) {
    modal = document.createElement("div");
    modal.id = "email-contact-modal";
    modal.className =
      "fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs";
    modal.setAttribute("role", "dialog");
    modal.setAttribute("aria-modal", "true");
    modal.setAttribute("aria-labelledby", "email-modal-title");
    modal.innerHTML = `
      <div class="w-full max-w-md bg-surface-container-low border border-outline-variant rounded-lg p-5 sm:p-6 space-y-5 shadow-2xl">
        <div class="flex items-start justify-between gap-4">
          <div class="space-y-1">
            <h3 id="email-modal-title" class="text-base sm:text-headline-sm text-on-surface font-headline-sm font-medium">
              Hubungi Langsung
            </h3>
            <p class="text-xs sm:text-body-sm text-on-surface-variant">
              Untuk keperluan formal, kerja sama, atau diskusi pribadi, silakan kirim email langsung.
            </p>
          </div>
          <button
            type="button"
            data-email-modal-close
            class="p-1 rounded text-on-surface-variant hover:text-on-surface hover:bg-surface-container transition-colors cursor-pointer shrink-0"
            aria-label="Tutup"
          >
            <span class="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        <div class="space-y-2.5 pt-3 border-t border-outline-variant">
          <span class="block text-xs text-on-surface-variant font-mono uppercase tracking-wider">Email</span>
          <a
            class="block text-sm text-primary hover:underline font-mono break-all"
            href="mailto:${CONTACT_EMAIL}"
            >${CONTACT_EMAIL}</a
          >
          <button
            type="button"
            data-copy-email
            class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-surface-container border border-outline-variant hover:border-primary hover:text-primary text-xs font-mono transition-colors cursor-pointer"
            title="Salin alamat email"
          >
            <span class="material-symbols-outlined text-[14px]">content_copy</span>
            <span>Salin Email</span>
          </button>
        </div>

        <div class="space-y-2 pt-3 border-t border-outline-variant">
          <span class="block text-xs text-on-surface-variant font-mono uppercase tracking-wider">Links</span>
          <div class="flex flex-wrap items-center gap-3 text-xs sm:text-body-sm font-mono">
            <a class="text-on-surface-variant hover:text-primary transition-colors" href="https://github.com" rel="noreferrer" target="_blank">GitHub</a>
            <span class="text-outline-variant">•</span>
            <a class="text-on-surface-variant hover:text-primary transition-colors" href="https://linkedin.com" rel="noreferrer" target="_blank">LinkedIn</a>
          </div>
        </div>
      </div>
    `;

    modal.addEventListener("click", (e) => {
      if (e.target === modal || e.target.closest("[data-email-modal-close]")) {
        modal.classList.add("hidden");
      } else if (e.target.closest("[data-copy-email]")) {
        copyText(CONTACT_EMAIL);
      }
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !modal.classList.contains("hidden")) {
        modal.classList.add("hidden");
      }
    });

    document.body.appendChild(modal);
  }

  modal.classList.remove("hidden");
}

document.addEventListener("click", (e) => {
  const trigger = e.target.closest("[data-email-modal-trigger]");
  if (!trigger) return;
  e.preventDefault();
  openEmailModal();
});
