/* =========================================================
   Quotes of Life — App Logic
   Data stored in localStorage so everything persists.
   ========================================================= */

const STORAGE_KEY = "quotes_personal_site_v1";

const DEFAULT_DATA = {
  profile: {
    name: "Aditya Putra",
    role: "Quote Collector · Dreamer",
    tagline: "Koleksi quotes pilihan yang menemani hari-harimu. Bersih, tenang, dan menyentuh.",
    bio: "Halo! Saya seorang yang percaya bahwa kata-kata punya kekuatan untuk mengubah hari. Di sini saya mengumpulkan quotes yang bermakna — dari buku, film, percakapan, atau yang terlintas sendiri.",
    location: "Jakarta, Indonesia",
    hobby: "Membaca, Menulis, Fotografi",
    motto: "Tetap bertumbuh, perlahan tapi pasti.",
    avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=400&h=400&fit=crop",
  },
  quotes: [
    { text: "Hidup bukan tentang menunggu badai berlalu, tapi belajar menari di tengah hujan.", author: "Vivian Greene" },
    { text: "Apa yang kamu cari sedang mencarimu juga.", author: "Rumi" },
    { text: "Jangan biarkan hari kemarin memakan terlalu banyak hari ini.", author: "Will Rogers" },
    { text: "Kesederhanaan adalah kecanggihan tertinggi.", author: "Leonardo da Vinci" },
    { text: "Bintang tidak bisa bersinar tanpa kegelapan.", author: "Anonim" },
    { text: "Bahagia itu bukan tujuan, tapi cara menjalani hidup.", author: "Roy M. Goodman" },
  ],
  images: [
    "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=800",
    "https://images.unsplash.com/photo-1501785888041-af3ef285b470?w=800",
    "https://images.unsplash.com/photo-1470813740244-df37b8c1edcb?w=800",
    "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=800",
    "https://images.unsplash.com/photo-1519681393784-d120267933ba?w=800",
    "https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?w=800",
  ],
  theme: {
    palette: "violet",
    blurStrong: false,
  },
};

const THEMES = {
  violet: { name: "Violet Dream", blobs: ["#7c3aed", "#3b82f6", "#ec4899", "#22d3ee"], accent: "#a78bfa", accent2: "#60a5fa", accent3: "#f472b6" },
  sunset: { name: "Sunset", blobs: ["#f97316", "#ef4444", "#db2777", "#8b5cf6"], accent: "#fb923c", accent2: "#f472b6", accent3: "#a78bfa" },
  ocean: { name: "Ocean", blobs: ["#0ea5e9", "#06b6d4", "#3b82f6", "#6366f1"], accent: "#38bdf8", accent2: "#818cf8", accent3: "#2dd4bf" },
  forest: { name: "Forest", blobs: ["#10b981", "#22c55e", "#14b8a6", "#84cc16"], accent: "#34d399", accent2: "#a3e635", accent3: "#2dd4bf" },
  mono: { name: "Mono", blobs: ["#64748b", "#334155", "#94a3b8", "#475569"], accent: "#cbd5e1", accent2: "#94a3b8", accent3: "#e2e8f0" },
  rose: { name: "Rose Gold", blobs: ["#f43f5e", "#e11d48", "#f59e0b", "#ec4899"], accent: "#fb7185", accent2: "#f59e0b", accent3: "#f472b6" },
};

// ============ Data ============
let data = loadData();
let currentFeatured = 0;

function deepClone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

function loadData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return deepClone(DEFAULT_DATA);
    const parsed = JSON.parse(raw);
    // merge with defaults to prevent missing keys
    return {
      profile: { ...DEFAULT_DATA.profile, ...(parsed.profile || {}) },
      quotes: parsed.quotes?.length ? parsed.quotes : DEFAULT_DATA.quotes,
      images: parsed.images?.length ? parsed.images : DEFAULT_DATA.images,
      theme: { ...DEFAULT_DATA.theme, ...(parsed.theme || {}) },
    };
  } catch (e) {
    return deepClone(DEFAULT_DATA);
  }
}
function saveData() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

// ============ Render ============
function renderAll() {
  renderProfile();
  renderQuotes();
  renderGallery();
  renderTheme();
  renderStats();
}

function renderProfile() {
  const p = data.profile;
  setText("heroName", p.name);
  setText("heroRole", p.role);
  setText("heroTagline", p.tagline);
  setText("aboutName", p.name);
  setText("aboutBio", p.bio);
  setText("aboutLocation", p.location);
  setText("aboutHobby", p.hobby);
  setText("aboutMotto", p.motto);
  setText("footerName", p.name);
  const avatar = p.avatar || "https://via.placeholder.com/400";
  document.getElementById("heroAvatar").src = avatar;
  document.getElementById("aboutPhoto").src = avatar;
}

function renderQuotes() {
  // featured
  if (!data.quotes.length) {
    setText("featuredText", "Belum ada quote. Tambahkan lewat Edit.");
    setText("featuredAuthor", "");
  } else {
    currentFeatured = Math.min(currentFeatured, data.quotes.length - 1);
    const q = data.quotes[currentFeatured];
    const ft = document.getElementById("featuredText");
    const fa = document.getElementById("featuredAuthor");
    ft.style.opacity = 0;
    fa.style.opacity = 0;
    setTimeout(() => {
      ft.textContent = `"${q.text}"`;
      fa.textContent = q.author ? `— ${q.author}` : "— Unknown";
      ft.style.transition = "opacity .5s ease";
      fa.style.transition = "opacity .5s ease";
      ft.style.opacity = 1;
      fa.style.opacity = 1;
    }, 120);
  }

  // grid
  const grid = document.getElementById("quotesGrid");
  grid.innerHTML = "";
  data.quotes.forEach((q, idx) => {
    const card = document.createElement("div");
    card.className = "quote-card reveal";
    card.innerHTML = `
      <span class="q-accent"></span>
      <p>"${escapeHtml(q.text)}"</p>
      <span class="author">— ${escapeHtml(q.author || "Unknown")}</span>
    `;
    card.addEventListener("click", () => {
      currentFeatured = idx;
      renderQuotes();
      document.getElementById("featuredQuote").scrollIntoView({ behavior: "smooth", block: "center" });
    });
    grid.appendChild(card);
  });

  observeReveal();
}

function renderGallery() {
  const g = document.getElementById("galleryGrid");
  g.innerHTML = "";
  data.images.forEach((src) => {
    const item = document.createElement("div");
    item.className = "gallery-item reveal";
    item.innerHTML = `<img src="${escapeAttr(src)}" alt="Gallery image" loading="lazy" />`;
    g.appendChild(item);
  });
  observeReveal();
}

function renderStats() {
  setText("statQuotes", data.quotes.length);
  setText("statImages", data.images.length);
}

function renderTheme() {
  const t = THEMES[data.theme.palette] || THEMES.violet;
  const blobs = document.querySelectorAll(".blob");
  blobs.forEach((b, i) => { b.style.background = t.blobs[i % t.blobs.length]; });

  document.documentElement.style.setProperty("--accent", t.accent);
  document.documentElement.style.setProperty("--accent-2", t.accent2);
  document.documentElement.style.setProperty("--accent-3", t.accent3);

  document.body.classList.toggle("blur-strong", !!data.theme.blurStrong);

  // theme grid swatches
  const grid = document.getElementById("themeGrid");
  if (grid) {
    grid.innerHTML = "";
    Object.entries(THEMES).forEach(([key, theme]) => {
      const s = document.createElement("div");
      s.className = "theme-swatch" + (key === data.theme.palette ? " active" : "");
      s.style.background = `linear-gradient(135deg, ${theme.blobs[0]}, ${theme.blobs[1]}, ${theme.blobs[2]})`;
      s.title = theme.name;
      s.addEventListener("click", () => {
        data.theme.palette = key;
        renderTheme();
      });
      grid.appendChild(s);
    });
  }
  const blurBox = document.getElementById("inpBlurStrong");
  if (blurBox) blurBox.checked = !!data.theme.blurStrong;
}

// ============ Helpers ============
function setText(id, val) { const el = document.getElementById(id); if (el) el.textContent = val ?? ""; }
function escapeHtml(s) { return String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])); }
function escapeAttr(s) { return escapeHtml(s).replace(/'/g, "&#39;"); }

function toast(msg) {
  let t = document.querySelector(".toast");
  if (!t) { t = document.createElement("div"); t.className = "toast"; document.body.appendChild(t); }
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(t._tid);
  t._tid = setTimeout(() => t.classList.remove("show"), 2200);
}

// ============ Modal ============
const modal = document.getElementById("modalOverlay");
document.getElementById("editBtn").addEventListener("click", openModal);
document.getElementById("closeModal").addEventListener("click", closeModal);
modal.addEventListener("click", (e) => { if (e.target === modal) closeModal(); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape" && modal.classList.contains("open")) closeModal(); });

function openModal() {
  // populate profile inputs
  const p = data.profile;
  document.getElementById("inpName").value = p.name || "";
  document.getElementById("inpRole").value = p.role || "";
  document.getElementById("inpTagline").value = p.tagline || "";
  document.getElementById("inpBio").value = p.bio || "";
  document.getElementById("inpLocation").value = p.location || "";
  document.getElementById("inpHobby").value = p.hobby || "";
  document.getElementById("inpMotto").value = p.motto || "";
  document.getElementById("inpAvatar").value = p.avatar?.startsWith("data:") ? "" : (p.avatar || "");

  renderQuotesList();
  renderImageManage();
  renderTheme();
  modal.classList.add("open");
  modal.setAttribute("aria-hidden", "false");
}
function closeModal() {
  modal.classList.remove("open");
  modal.setAttribute("aria-hidden", "true");
}

// Tab switching
document.querySelectorAll(".tab").forEach(t => {
  t.addEventListener("click", () => {
    document.querySelectorAll(".tab").forEach(x => x.classList.remove("active"));
    document.querySelectorAll(".tab-panel").forEach(x => x.classList.remove("active"));
    t.classList.add("active");
    document.querySelector(`.tab-panel[data-panel="${t.dataset.tab}"]`).classList.add("active");
  });
});

// Quotes list in modal
function renderQuotesList() {
  const list = document.getElementById("quotesList");
  list.innerHTML = "";
  data.quotes.forEach((q, idx) => {
    const li = document.createElement("li");
    li.innerHTML = `
      <div style="flex:1">
        <div class="q-txt">"${escapeHtml(q.text)}"</div>
        <span class="q-aut">— ${escapeHtml(q.author || "Unknown")}</span>
      </div>
      <button class="del-btn" title="Hapus">✕</button>
    `;
    li.querySelector(".del-btn").addEventListener("click", () => {
      if (confirm("Hapus quote ini?")) {
        data.quotes.splice(idx, 1);
        renderQuotesList();
        renderQuotes();
        renderStats();
        saveData();
        toast("Quote dihapus");
      }
    });
    list.appendChild(li);
  });
}

document.getElementById("addQuoteBtn").addEventListener("click", () => {
  const txt = document.getElementById("newQuoteText").value.trim();
  const aut = document.getElementById("newQuoteAuthor").value.trim();
  if (!txt) { toast("Quote tidak boleh kosong"); return; }
  data.quotes.unshift({ text: txt, author: aut || "Unknown" });
  document.getElementById("newQuoteText").value = "";
  document.getElementById("newQuoteAuthor").value = "";
  currentFeatured = 0;
  renderQuotesList();
  renderQuotes();
  renderStats();
  saveData();
  toast("Quote ditambahkan");
});

// Images management
function renderImageManage() {
  const box = document.getElementById("imageManage");
  box.innerHTML = "";
  data.images.forEach((src, idx) => {
    const d = document.createElement("div");
    d.className = "thumb";
    d.innerHTML = `<img src="${escapeAttr(src)}" alt="" /><button title="Hapus">✕</button>`;
    d.querySelector("button").addEventListener("click", () => {
      data.images.splice(idx, 1);
      renderImageManage();
      renderGallery();
      renderStats();
      saveData();
      toast("Gambar dihapus");
    });
    box.appendChild(d);
  });
}

document.getElementById("addImageBtn").addEventListener("click", async () => {
  const url = document.getElementById("newImageUrl").value.trim();
  const file = document.getElementById("newImageFile").files[0];
  if (!url && !file) { toast("Masukkan URL atau upload gambar"); return; }
  if (file) {
    const dataUrl = await fileToDataURL(file);
    data.images.unshift(dataUrl);
  } else {
    data.images.unshift(url);
  }
  document.getElementById("newImageUrl").value = "";
  document.getElementById("newImageFile").value = "";
  renderImageManage();
  renderGallery();
  renderStats();
  saveData();
  toast("Gambar ditambahkan");
});

// Avatar file upload
document.getElementById("inpAvatarFile").addEventListener("change", async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  const dataUrl = await fileToDataURL(file);
  data.profile.avatar = dataUrl;
  document.getElementById("inpAvatar").value = "";
  toast("Foto profile di-upload. Klik Simpan untuk terapkan.");
});

function fileToDataURL(file) {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(r.result);
    r.onerror = reject;
    r.readAsDataURL(file);
  });
}

// Blur strong toggle
document.getElementById("inpBlurStrong").addEventListener("change", (e) => {
  data.theme.blurStrong = e.target.checked;
  renderTheme();
});

// Save button
document.getElementById("saveBtn").addEventListener("click", () => {
  const p = data.profile;
  p.name = document.getElementById("inpName").value.trim() || "Anonim";
  p.role = document.getElementById("inpRole").value.trim();
  p.tagline = document.getElementById("inpTagline").value.trim();
  p.bio = document.getElementById("inpBio").value.trim();
  p.location = document.getElementById("inpLocation").value.trim();
  p.hobby = document.getElementById("inpHobby").value.trim();
  p.motto = document.getElementById("inpMotto").value.trim();
  const urlAvatar = document.getElementById("inpAvatar").value.trim();
  if (urlAvatar) p.avatar = urlAvatar;

  saveData();
  renderAll();
  closeModal();
  toast("Perubahan tersimpan ✓");
});

// Reset default
document.getElementById("resetBtn").addEventListener("click", () => {
  if (!confirm("Reset semua data ke default? Ini akan menghapus semua perubahanmu.")) return;
  data = deepClone(DEFAULT_DATA);
  saveData();
  renderAll();
  closeModal();
  toast("Data dikembalikan ke default");
});

// ============ Featured quote navigation ============
document.getElementById("prevQuote").addEventListener("click", () => {
  if (!data.quotes.length) return;
  currentFeatured = (currentFeatured - 1 + data.quotes.length) % data.quotes.length;
  renderQuotes();
});
document.getElementById("nextQuote").addEventListener("click", () => {
  if (!data.quotes.length) return;
  currentFeatured = (currentFeatured + 1) % data.quotes.length;
  renderQuotes();
});
document.getElementById("shuffleQuote").addEventListener("click", () => {
  if (data.quotes.length < 2) return;
  let n; do { n = Math.floor(Math.random() * data.quotes.length); } while (n === currentFeatured);
  currentFeatured = n;
  renderQuotes();
});

// Auto-rotate featured quote
let autoRotateId = setInterval(() => {
  if (!data.quotes.length || document.hidden) return;
  currentFeatured = (currentFeatured + 1) % data.quotes.length;
  renderQuotes();
}, 8000);

// ============ Parallax blobs on mouse ============
document.addEventListener("mousemove", (e) => {
  const x = (e.clientX / window.innerWidth - 0.5) * 2;
  const y = (e.clientY / window.innerHeight - 0.5) * 2;
  document.querySelectorAll(".blob").forEach((b, i) => {
    const depth = (i + 1) * 8;
    b.style.translate = `${x * depth}px ${y * depth}px`;
  });
});

// ============ Reveal on scroll ============
function observeReveal() {
  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  document.querySelectorAll(".reveal:not(.visible)").forEach(el => io.observe(el));
}

// ============ Init ============
document.getElementById("year").textContent = new Date().getFullYear();
renderAll();

// Reveal initial elements
document.querySelectorAll(".hero-text, .profile-card, .about-photo, .about-text, .featured-quote, .section-head").forEach(el => el.classList.add("reveal"));
observeReveal();
