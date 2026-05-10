/* =========================================================
   Quotes of Life — Monochrome Edition
   Data stored in localStorage. Edit mode is password-gated.
   ========================================================= */

const STORAGE_KEY = "quotes_personal_site_v1";
const AUTH_KEY = "quotes_site_auth_v1";
const SESSION_KEY = "quotes_site_session_v1";

const DEFAULT_DATA = {
  profile: {
    name: "Nama Kamu",
    role: "Quote Collector",
    tagline: "Koleksi quotes pilihan yang menemani hari-harimu. Bersih, tenang, dan menyentuh.",
    bio: "Halo! Saya percaya kata-kata punya kekuatan untuk mengubah hari. Di sini saya mengumpulkan quotes yang bermakna — dari buku, film, percakapan, atau yang terlintas sendiri.",
    location: "Indonesia",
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
  settings: {
    blurStrong: false,
  },
};

// ============ Helpers ============
function deepClone(obj) { return JSON.parse(JSON.stringify(obj)); }
function setText(id, val) { const el = document.getElementById(id); if (el) el.textContent = val != null ? val : ""; }
function escapeHtml(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])); }
function escapeAttr(s) { return escapeHtml(s).replace(/'/g, "&#39;"); }

// Simple hash (not cryptographic strength, but enough for casual page protection)
async function hashPassword(pw) {
  if (window.crypto && crypto.subtle) {
    const enc = new TextEncoder().encode(pw);
    const buf = await crypto.subtle.digest("SHA-256", enc);
    return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, "0")).join("");
  }
  // fallback
  let h = 0; for (let i = 0; i < pw.length; i++) { h = ((h << 5) - h) + pw.charCodeAt(i); h |= 0; }
  return "fallback-" + h;
}

// ============ Data ============
let data = loadData();
let currentFeatured = 0;
let isAdmin = sessionStorage.getItem(SESSION_KEY) === "1";

function loadData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return deepClone(DEFAULT_DATA);
    const parsed = JSON.parse(raw);
    return {
      profile: Object.assign({}, DEFAULT_DATA.profile, parsed.profile || {}),
      quotes: (parsed.quotes && parsed.quotes.length) ? parsed.quotes : DEFAULT_DATA.quotes,
      images: (parsed.images && parsed.images.length) ? parsed.images : DEFAULT_DATA.images,
      settings: Object.assign({}, DEFAULT_DATA.settings, parsed.settings || {}),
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
  renderSettings();
  renderStats();
  updateEditButtonVisibility();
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
  if (!data.quotes.length) {
    setText("featuredText", "Belum ada quote.");
    setText("featuredAuthor", "");
  } else {
    currentFeatured = Math.min(currentFeatured, data.quotes.length - 1);
    const q = data.quotes[currentFeatured];
    const ft = document.getElementById("featuredText");
    const fa = document.getElementById("featuredAuthor");
    ft.style.opacity = 0;
    fa.style.opacity = 0;
    setTimeout(() => {
      ft.textContent = '"' + q.text + '"';
      fa.textContent = q.author ? "— " + q.author : "— Unknown";
      ft.style.transition = "opacity .5s ease";
      fa.style.transition = "opacity .5s ease";
      ft.style.opacity = 1;
      fa.style.opacity = 1;
    }, 120);
  }

  const grid = document.getElementById("quotesGrid");
  grid.innerHTML = "";
  data.quotes.forEach((q, idx) => {
    const card = document.createElement("div");
    card.className = "quote-card reveal";
    card.innerHTML =
      '<span class="q-accent"></span>' +
      '<p>"' + escapeHtml(q.text) + '"</p>' +
      '<span class="author">— ' + escapeHtml(q.author || "Unknown") + '</span>';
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
    item.innerHTML = '<img src="' + escapeAttr(src) + '" alt="Gallery image" loading="lazy" />';
    g.appendChild(item);
  });
  observeReveal();
}

function renderStats() {
  setText("statQuotes", data.quotes.length);
  setText("statImages", data.images.length);
}

function renderSettings() {
  document.body.classList.toggle("blur-strong", !!data.settings.blurStrong);
  const blurBox = document.getElementById("inpBlurStrong");
  if (blurBox) blurBox.checked = !!data.settings.blurStrong;
}

function updateEditButtonVisibility() {
  const btn = document.getElementById("editBtn");
  if (isAdmin) btn.classList.add("visible");
  else btn.classList.remove("visible");
}

function toast(msg) {
  let t = document.querySelector(".toast");
  if (!t) { t = document.createElement("div"); t.className = "toast"; document.body.appendChild(t); }
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(t._tid);
  t._tid = setTimeout(() => t.classList.remove("show"), 2200);
}

// ============ Password / Admin Gate ============
const pwOverlay = document.getElementById("pwOverlay");
const pwInput = document.getElementById("pwInput");
const pwConfirm = document.getElementById("pwConfirm");
const pwConfirmWrap = document.getElementById("pwConfirmWrap");
const pwError = document.getElementById("pwError");
const pwTitle = document.getElementById("pwTitle");
const pwHint = document.getElementById("pwHint");

function openPwPrompt() {
  if (isAdmin) { openModal(); return; }
  const hasPw = !!localStorage.getItem(AUTH_KEY);
  pwInput.value = "";
  pwConfirm.value = "";
  pwError.textContent = "";
  if (hasPw) {
    pwTitle.textContent = "Masuk Admin";
    pwHint.textContent = "Masukkan password untuk membuka mode edit.";
    pwConfirmWrap.style.display = "none";
  } else {
    pwTitle.textContent = "Buat Password";
    pwHint.innerHTML = "Belum ada password. Buat dulu password admin untuk web kamu.<br>Password disimpan hanya di perangkat ini.";
    pwConfirmWrap.style.display = "block";
  }
  pwOverlay.classList.add("open");
  pwOverlay.setAttribute("aria-hidden", "false");
  setTimeout(() => pwInput.focus(), 100);
}
function closePwPrompt() {
  pwOverlay.classList.remove("open");
  pwOverlay.setAttribute("aria-hidden", "true");
}

document.getElementById("closePw").addEventListener("click", closePwPrompt);
pwOverlay.addEventListener("click", (e) => { if (e.target === pwOverlay) closePwPrompt(); });

document.getElementById("pwSubmit").addEventListener("click", submitPassword);
pwInput.addEventListener("keydown", (e) => { if (e.key === "Enter") submitPassword(); });
pwConfirm.addEventListener("keydown", (e) => { if (e.key === "Enter") submitPassword(); });

async function submitPassword() {
  const pw = pwInput.value;
  const stored = localStorage.getItem(AUTH_KEY);

  if (!pw || pw.length < 4) {
    pwError.textContent = "Password minimal 4 karakter.";
    return;
  }

  if (!stored) {
    // Set new password
    if (pw !== pwConfirm.value) {
      pwError.textContent = "Konfirmasi password tidak cocok.";
      return;
    }
    const h = await hashPassword(pw);
    localStorage.setItem(AUTH_KEY, h);
    sessionStorage.setItem(SESSION_KEY, "1");
    isAdmin = true;
    closePwPrompt();
    updateEditButtonVisibility();
    openModal();
    toast("Password berhasil dibuat ✓");
  } else {
    // Login
    const h = await hashPassword(pw);
    if (h === stored) {
      sessionStorage.setItem(SESSION_KEY, "1");
      isAdmin = true;
      closePwPrompt();
      updateEditButtonVisibility();
      openModal();
      toast("Masuk sebagai admin ✓");
    } else {
      pwError.textContent = "Password salah.";
      pwInput.value = "";
      pwInput.focus();
    }
  }
}

// Forgot password — allow only if user confirms (wipes auth + data stays)
document.getElementById("pwResetBtn").addEventListener("click", () => {
  if (!confirm("Reset password? Password lama akan dihapus dan kamu bisa buat password baru. Data konten tetap aman.")) return;
  localStorage.removeItem(AUTH_KEY);
  sessionStorage.removeItem(SESSION_KEY);
  isAdmin = false;
  toast("Password di-reset. Buat password baru.");
  openPwPrompt();
});

// ============ Hidden Trigger for Admin Access ============
// 1) Keyboard shortcut: Ctrl + Shift + E (or Cmd + Shift + E on Mac)
document.addEventListener("keydown", (e) => {
  const isMac = /Mac/.test(navigator.platform);
  const meta = isMac ? e.metaKey : e.ctrlKey;
  if (meta && e.shiftKey && (e.key === "E" || e.key === "e")) {
    e.preventDefault();
    openPwPrompt();
  }
  if (e.key === "Escape") {
    if (pwOverlay.classList.contains("open")) closePwPrompt();
    if (modal.classList.contains("open")) closeModal();
  }
});

// 2) URL hash: #admin
function checkHash() {
  if (location.hash === "#admin") {
    history.replaceState(null, "", location.pathname + location.search);
    openPwPrompt();
  }
}
window.addEventListener("hashchange", checkHash);
checkHash();

// 3) Triple-click brand logo
let brandClicks = 0, brandTimer;
document.getElementById("navBrand").addEventListener("click", () => {
  brandClicks++;
  clearTimeout(brandTimer);
  brandTimer = setTimeout(() => { brandClicks = 0; }, 700);
  if (brandClicks >= 3) {
    brandClicks = 0;
    openPwPrompt();
  }
});

// ============ Edit Modal ============
const modal = document.getElementById("modalOverlay");
document.getElementById("editBtn").addEventListener("click", () => {
  if (isAdmin) openModal();
  else openPwPrompt();
});
document.getElementById("closeModal").addEventListener("click", closeModal);
modal.addEventListener("click", (e) => { if (e.target === modal) closeModal(); });

function openModal() {
  if (!isAdmin) { openPwPrompt(); return; }
  const p = data.profile;
  document.getElementById("inpName").value = p.name || "";
  document.getElementById("inpRole").value = p.role || "";
  document.getElementById("inpTagline").value = p.tagline || "";
  document.getElementById("inpBio").value = p.bio || "";
  document.getElementById("inpLocation").value = p.location || "";
  document.getElementById("inpHobby").value = p.hobby || "";
  document.getElementById("inpMotto").value = p.motto || "";
  const av = p.avatar || "";
  document.getElementById("inpAvatar").value = av.indexOf("data:") === 0 ? "" : av;
  document.getElementById("inpNewPassword").value = "";

  renderQuotesList();
  renderImageManage();
  renderSettings();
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
    document.querySelector('.tab-panel[data-panel="' + t.dataset.tab + '"]').classList.add("active");
  });
});

// Quotes list in modal
function renderQuotesList() {
  const list = document.getElementById("quotesList");
  list.innerHTML = "";
  data.quotes.forEach((q, idx) => {
    const li = document.createElement("li");
    li.innerHTML =
      '<div style="flex:1">' +
        '<div class="q-txt">"' + escapeHtml(q.text) + '"</div>' +
        '<span class="q-aut">— ' + escapeHtml(q.author || "Unknown") + '</span>' +
      '</div>' +
      '<button class="del-btn" title="Hapus">&times;</button>';
    li.querySelector(".del-btn").addEventListener("click", () => {
      if (confirm("Hapus quote ini?")) {
        data.quotes.splice(idx, 1);
        renderQuotesList(); renderQuotes(); renderStats(); saveData();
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
  renderQuotesList(); renderQuotes(); renderStats(); saveData();
  toast("Quote ditambahkan");
});

// Images management
function renderImageManage() {
  const box = document.getElementById("imageManage");
  box.innerHTML = "";
  data.images.forEach((src, idx) => {
    const d = document.createElement("div");
    d.className = "thumb";
    d.innerHTML = '<img src="' + escapeAttr(src) + '" alt="" /><button title="Hapus">&times;</button>';
    d.querySelector("button").addEventListener("click", () => {
      data.images.splice(idx, 1);
      renderImageManage(); renderGallery(); renderStats(); saveData();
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
  renderImageManage(); renderGallery(); renderStats(); saveData();
  toast("Gambar ditambahkan");
});

// Avatar file upload
document.getElementById("inpAvatarFile").addEventListener("change", async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  const dataUrl = await fileToDataURL(file);
  data.profile.avatar = dataUrl;
  document.getElementById("inpAvatar").value = "";
  toast("Foto di-upload. Klik Simpan untuk terapkan.");
});

function fileToDataURL(file) {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(r.result);
    r.onerror = reject;
    r.readAsDataURL(file);
  });
}

// Blur toggle
document.getElementById("inpBlurStrong").addEventListener("change", (e) => {
  data.settings.blurStrong = e.target.checked;
  renderSettings();
});

// Logout
document.getElementById("logoutBtn").addEventListener("click", () => {
  sessionStorage.removeItem(SESSION_KEY);
  isAdmin = false;
  closeModal();
  updateEditButtonVisibility();
  toast("Keluar dari mode admin");
});

// Save
document.getElementById("saveBtn").addEventListener("click", async () => {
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

  // Change password if provided
  const newPw = document.getElementById("inpNewPassword").value;
  if (newPw) {
    if (newPw.length < 4) { toast("Password baru minimal 4 karakter"); return; }
    const h = await hashPassword(newPw);
    localStorage.setItem(AUTH_KEY, h);
    toast("Password admin diperbarui");
  }

  saveData();
  renderAll();
  closeModal();
  toast("Perubahan tersimpan ✓");
});

// Reset
document.getElementById("resetBtn").addEventListener("click", () => {
  if (!confirm("Reset semua data konten ke default? Password admin tetap.")) return;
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
  let n;
  do { n = Math.floor(Math.random() * data.quotes.length); } while (n === currentFeatured);
  currentFeatured = n;
  renderQuotes();
});

// Auto-rotate
setInterval(() => {
  if (!data.quotes.length || document.hidden) return;
  currentFeatured = (currentFeatured + 1) % data.quotes.length;
  renderQuotes();
}, 8000);

// ============ Parallax blobs ============
document.addEventListener("mousemove", (e) => {
  const x = (e.clientX / window.innerWidth - 0.5) * 2;
  const y = (e.clientY / window.innerHeight - 0.5) * 2;
  document.querySelectorAll(".blob").forEach((b, i) => {
    const depth = (i + 1) * 8;
    b.style.translate = (x * depth) + "px " + (y * depth) + "px";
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
document.querySelectorAll(".hero-text, .profile-card, .about-photo, .about-text, .featured-quote, .section-head").forEach(el => el.classList.add("reveal"));
observeReveal();
