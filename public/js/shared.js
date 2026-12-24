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
