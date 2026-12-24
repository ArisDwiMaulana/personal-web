// menambahkan id otomatis pada h2
// serta mengambil seluruh value h2 untuk sidebar
function parseH2AndSidebar(rawHtml) {
  let sidebarItems = [];
  let idCounts = {};

  // Cocokkan <h2> dengan atau tanpa atribut serta konten multi-baris
  let cleanHtml = rawHtml.replace(
    /<h2\b([^>]*)>([\s\S]*?)<\/h2>/gi,
    (match, attrs, inner) => {
      const plainText = inner.replace(/<[^>]*>/g, "").trim();

      // Membuat slug ID yang valid untuk anchor link
      let id = plainText
        .toLowerCase()
        .replace(/[^\w\s-]/g, "")
        .replace(/[\s_-]+/g, "-")
        .replace(/^-+|-+$/g, "");

      if (!id) id = "section";

      // Antisipasi jika ada judul H2 yang duplikat
      if (idCounts[id]) {
        idCounts[id]++;
        id = `${id}-${idCounts[id]}`;
      } else {
        idCounts[id] = 1;
      }

      // Catat data untuk dikirim ke komponen sidebar
      sidebarItems.push({
        text: plainText,
        targetId: id,
      });

      const cleanAttrs = attrs.replace(/\s+id\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/i, "");
      return `<h2${cleanAttrs} id="${id}">${inner}</h2>`;
    },
  );

  return { cleanHtml, sidebarItems };
}

module.exports = parseH2AndSidebar;
