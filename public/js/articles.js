/**
 * Adrian | SecLog - Articles Page Controller (articles.js)
 */

// State terpusat untuk menangani pencarian, filter, dan pagination
const state = {
  page: 1,
  perPage: 12, // Jumlah artikel per halaman
  category: "semua",
  q: "",
};

document.addEventListener("DOMContentLoaded", () => {
  initThemeController();
  renderDropDownItems();
  fetchArticles(); // Memanggil data artikel utama
  initSearch();
  initFilterDropdown();
});

function escapeFilterValue(value) {
  return String(value ?? "")
    .replace(/\\/g, "\\\\")
    .replace(/"/g, '\\"');
}

/**
 * Fetch Data Terpusat dari PocketBase
 */
function fetchArticles() {
  let filters = ['status = "published"'];

  if (state.category && state.category !== "semua") {
    const safeCategory = escapeFilterValue(state.category);
    filters.push(`category = "${safeCategory}"`);
  }

  if (state.q) {
    const safeQuery = escapeFilterValue(state.q);
    filters.push(
      `(title ~ "${safeQuery}" || summary ~ "${safeQuery}" || tags ~ "${safeQuery}")`,
    );
  }

  let queryParams = `page=${state.page}&perPage=${state.perPage}&sort=-date`;
  if (filters.length > 0) {
    queryParams += `&filter=${encodeURIComponent(filters.join(" && "))}`;
  }

  fetch(`/api/collections/articles/records?${queryParams}`)
    .then((response) => {
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      return response.json();
    })
    .then((data) => {
      renderCards(data.items);
      renderPagination(data);
    })
    .catch((err) => {
      console.error("Gagal mengambil data artikel:", err);
      const cardBody = document.getElementById("articles-container");
      if (cardBody) {
        cardBody.innerHTML = `<p class="col-span-full text-center text-error font-mono py-12">Gagal memuat artikel. Silakan coba beberapa saat lagi.</p>`;
      }
    });
}

function articleCard(
  tanggal,
  waktuBaca,
  judul,
  deskripsi,
  slug,
  tag,
  category,
) {
  const safeSlug = encodeURIComponent(slug);
  const safeCategory = (category || "").trim();
  const categoryLabel = safeCategory
    ? safeCategory.charAt(0).toUpperCase() + safeCategory.slice(1)
    : "";
  const categoryBadge = categoryLabel
    ? `<span class="px-2 py-0.5 rounded text-[11px] bg-secondary/10 text-secondary border border-secondary/30 font-mono shrink-0">${escapeHtml(categoryLabel)}</span>`
    : "";

  const tagChips = (tag || "")
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map(
      (t) =>
        `<span class="px-2 py-0.5 rounded bg-surface-container border border-outline-variant text-on-surface-variant text-[11px] font-mono">${escapeHtml(t)}</span>`,
    )
    .join("");

  return `
        <article
          class="group bg-surface-container-low border border-outline-variant hover:border-primary transition-all duration-150 rounded-xl p-5 sm:p-6 flex flex-col justify-between"
        >
          <div class="space-y-3">
            <div
              class="flex flex-wrap items-center justify-between gap-2 text-xs text-on-surface-variant font-mono"
            >
              <div class="flex items-center gap-2">
                <span>${escapeHtml(tanggal)}</span>
                <span>•</span>
                <span>${escapeHtml(waktuBaca)}</span>
              </div>
              ${categoryBadge}
            </div>
            <h2
              class="text-base sm:text-headline-sm font-headline-sm text-on-surface group-hover:text-primary transition-colors leading-snug font-medium"
            >
              <a
                class="focus:outline-none"
                href="/articles/${safeSlug}/"
                >${escapeHtml(judul)}</a
              >
            </h2>
            <p
              class="text-xs sm:text-body-sm font-body-sm text-on-surface-variant leading-relaxed line-clamp-3"
            >
              ${escapeHtml(deskripsi)}
            </p>
          </div>
          <div
            class="mt-6 pt-4 border-t border-outline-variant flex flex-col gap-3 text-xs text-on-surface-variant"
          >
            ${tagChips ? `<div class="flex flex-wrap gap-1.5">${tagChips}</div>` : ""}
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

function renderCards(items) {
  const card_body = document.getElementById("articles-container");
  if (!items || items.length === 0) {
    card_body.innerHTML = `<p class="col-span-full text-center text-on-surface-variant font-mono py-12">Tidak ada artikel yang ditemukan.</p>`;
    return;
  }

  let articleCards = "";
  items.forEach((item) => {
    articleCards += articleCard(
      item.date.slice(0, 10),
      item.reading_time,
      item.title,
      item.summary,
      item.slug,
      item.tags,
      item.category,
    );
  });
  card_body.innerHTML = articleCards;
}

function renderDropDownItems() {
  const selectCategory = document.getElementById("filter-input");
  if (!selectCategory) {
    return;
  }

  fetch(
    `/api/collections/articles/records?fields=category&perPage=500&filter=${encodeURIComponent('status = "published"')}`,
  )
    .then((res) => res.json())
    .then((data) => {
      // Ambil kategori unik dari artikel yang sudah tayang
      const uniqueCategories = [
        ...new Set(
          (Array.isArray(data.items) ? data.items : [])
            .map((item) => (item.category || "").trim())
            .filter((category) => category.length > 0),
        ),
      ].sort();

      let optionsHtml = `<option selected value="semua">Semua Kategori</option>`;
      uniqueCategories.forEach((category) => {
        const safeCategory = escapeHtml(category);
        const label = safeCategory.charAt(0).toUpperCase() + safeCategory.slice(1);
        optionsHtml += `<option value="${safeCategory}">${label}</option>`;
      });

      selectCategory.innerHTML = optionsHtml;
    })
    .catch((err) => console.error("Gagal memuat kategori:", err));
}

/**
 * Logika Render Pagination Dinamis
 */
function renderPagination(data) {
  const paginationContainer = document.getElementById("pagination-container");
  const paginationInfo = document.getElementById("pagination-info");
  if (!paginationContainer) return;

  const { page, totalPages, totalItems, perPage } = data;

  // Update statistik teks "Menampilkan X - Y dari Z artikel"
  if (paginationInfo) {
    const startItem = totalItems > 0 ? (page - 1) * perPage + 1 : 0;
    const endItem = Math.min(page * perPage, totalItems);
    paginationInfo.textContent = `Menampilkan ${startItem} - ${endItem} dari ${totalItems} artikel`;
  }

  if (totalPages <= 1) {
    paginationContainer.innerHTML = "";
    return;
  }

  let buttonsHtml = "";

  // Tombol Sebelumnya
  if (page > 1) {
    buttonsHtml += `
      <button data-page="${page - 1}" class="px-3 h-8 rounded-full bg-surface-container border border-outline-variant text-on-surface-variant hover:text-on-surface hover:border-primary transition-colors flex items-center gap-1 cursor-pointer">
        <span class="material-symbols-outlined text-xs">arrow_back</span>
        <span>Sebelumnya</span>
      </button>
    `;
  }

  // Tombol Angka Halaman
  for (let i = 1; i <= totalPages; i++) {
    const isActive = i === page;
    const activeClass = isActive
      ? "bg-primary text-on-primary font-medium"
      : "bg-surface-container border border-outline-variant text-on-surface-variant hover:text-on-surface hover:border-primary transition-colors";

    buttonsHtml += `
      <button data-page="${i}" class="w-8 h-8 rounded-full ${activeClass} flex items-center justify-center cursor-pointer">
        ${i}
      </button>
    `;
  }

  // Tombol Selanjutnya
  if (page < totalPages) {
    buttonsHtml += `
      <button data-page="${page + 1}" class="px-3 h-8 rounded-full bg-surface-container border border-outline-variant text-on-surface-variant hover:text-on-surface hover:border-primary transition-colors flex items-center gap-1 cursor-pointer">
        <span>Selanjutnya</span>
        <span class="material-symbols-outlined text-xs">arrow_forward</span>
      </button>
    `;
  }

  paginationContainer.innerHTML = buttonsHtml;

  // Listener Klik Tombol Pagination
  paginationContainer.querySelectorAll("button[data-page]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const targetPage = parseInt(btn.getAttribute("data-page"));
      if (targetPage && targetPage !== state.page) {
        state.page = targetPage;
        fetchArticles();
        showToast(`Beralih ke halaman ${targetPage}`, "info");
        document
          .getElementById("articles-container")
          ?.scrollIntoView({ behavior: "smooth" });
      }
    });
  });
}

/**
 * Filter & Event Listeners
 */
function debounce(fn, delay = 300) {
  let timeout;
  return (...args) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => fn(...args), delay);
  };
}

function initSearch() {
  const searchInput = document.getElementById("search-input");
  if (!searchInput) return;

  searchInput.addEventListener(
    "input",
    debounce((e) => {
      state.q = e.target.value.trim();
      state.page = 1; // Reset ke halaman pertama saat melakukan pencarian baru
      fetchArticles();
    }, 300),
  );
}

function initFilterDropdown() {
  const selectTag = document.getElementById("filter-input");
  if (!selectTag) return;

  selectTag.addEventListener("change", (e) => {
    state.category = e.target.value;
    state.page = 1; // Reset ke halaman pertama saat ganti kategori
    fetchArticles();
  });
}
