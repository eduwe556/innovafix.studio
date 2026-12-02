/* ============================================================
   Innovafix Studio — Interactivity
   ============================================================ */

/* ---------- NAV ---------- */
const navToggle = document.getElementById("nav-toggle");
const navMenu = document.getElementById("nav-menu");
if (navToggle) {
  navToggle.addEventListener("click", () => navMenu.classList.toggle("open"));
  navMenu.querySelectorAll("a").forEach((a) => {
    a.addEventListener("click", () => navMenu.classList.remove("open"));
  });
}

// ===================================
// INNOVAFIX STUDIO THEME SWITCHER
// ===================================

const themeToggle = document.getElementById("theme-toggle");

// Dark mode is the default
let currentTheme = localStorage.getItem("innovafix-theme") || "dark";

function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);

    if (theme === "light") {
        themeToggle.innerHTML = "☾";
        themeToggle.style.color = "#222";
        themeToggle.style.background = "rgba(0,0,0,0.06)";
        themeToggle.style.borderColor = "rgba(0,0,0,0.15)";
        themeToggle.setAttribute("aria-label", "Switch to dark mode");
    } else {
        themeToggle.innerHTML = "☀";
        themeToggle.style.color = "#00ff88";
        themeToggle.style.background = "rgba(0,255,120,0.07)";
        themeToggle.style.borderColor = "rgba(0,255,120,0.25)";
        themeToggle.setAttribute("aria-label", "Switch to light mode");
    }

    localStorage.setItem("innovafix-theme", theme);
}

// Apply saved theme on page load
applyTheme(currentTheme);

// Toggle theme
themeToggle.addEventListener("click", () => {
    currentTheme = currentTheme === "dark" ? "light" : "dark";
    applyTheme(currentTheme);
});
/* ---------- CAROUSEL DOTS ---------- */
(function initCarousel() {
  const carousel = document.getElementById("carousel");
  const dotsWrap = document.getElementById("carousel-dots");
  if (!carousel || !dotsWrap) return;

  const slides = carousel.querySelectorAll(".slide");
  if (!slides.length) return;

  slides.forEach((_, i) => {
    const dot = document.createElement("button");
    dot.className = "dot-ind" + (i === 0 ? " active" : "");
    dot.setAttribute("aria-label", "Go to slide " + (i + 1));
    dot.addEventListener("click", () => {
      slides[i].scrollIntoView({ behavior: "smooth", block: "nearest", inline: "start" });
    });
    dotsWrap.appendChild(dot);
  });

  carousel.addEventListener("scroll", () => {
    const c = carousel.scrollLeft;
    const w = slides[0].offsetWidth + 12;
    const active = Math.round(c / w);
    dotsWrap.querySelectorAll(".dot-ind").forEach((d, i) => {
      d.classList.toggle("active", i === active);
    });
  }, { passive: true });
})();

/* ---------- REVIEWS ---------- */
const REVIEWS_KEY = "innovafix_reviews_v1";

function loadReviews() {
  try { return JSON.parse(localStorage.getItem(REVIEWS_KEY)) || []; }
  catch { return []; }
}
function saveReviews(r) {
  try { localStorage.setItem(REVIEWS_KEY, JSON.stringify(r)); } catch {}
}

const AVATAR_COLORS = ["#22ff88", "#44ccff", "#ffcc44", "#ff6688", "#aa66ff", "#ff9966"];

function avatarFor(name) {
  const n = (name || "?").trim();
  let hash = 0;
  for (let i = 0; i < n.length; i++) {
    hash = n.charCodeAt(i) + ((hash << 5) - hash);
  }
  const color = AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
  const initial = (n[0] || "?").toUpperCase();
  return { color, initial };
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (ch) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[ch]));
}

function starsText(rating) {
  return "★".repeat(rating) + "☆".repeat(5 - rating);
}

function formatDate(iso) {
  const d = new Date(iso);
  return d.toISOString().slice(0, 10).replace(/-/g, ".");
}

function renderReviews() {
  const list = document.getElementById("reviews-list");
  const summary = document.getElementById("rating-summary");
  if (!list || !summary) return;

  const reviews = loadReviews().sort((a, b) => new Date(b.date) - new Date(a.date));

  if (!reviews.length) {
    summary.innerHTML = `
      <div class="avg">—</div>
      <div class="info">
        <div class="stars-row">☆☆☆☆☆</div>
        <div class="count">No reviews yet</div>
      </div>`;
  } else {
    const avg = (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1);
    const rounded = Math.round(parseFloat(avg));
    summary.innerHTML = `
      <div class="avg">${avg}</div>
      <div class="info">
        <div class="stars-row">${starsText(rounded)}</div>
        <div class="count">${reviews.length} review${reviews.length === 1 ? "" : "s"}</div>
      </div>`;
  }

  list.innerHTML = "";
  if (!reviews.length) {
    list.innerHTML = `
      <div class="reviews-empty">
        <strong>Be the first to review</strong>
        No one has left a review yet. Yours will be the first.
      </div>`;
    return;
  }

  reviews.forEach((r) => {
    const { color, initial } = avatarFor(r.name);
    const card = document.createElement("div");
    card.className = "review";
    card.innerHTML = `
      <div class="avatar" style="background:${color}">${escapeHtml(initial)}</div>
      <div class="review-body">
        <div class="review-head">
          <span class="review-name">${escapeHtml(r.name)}</span>
          <span class="review-stars">${starsText(r.rating)}</span>
          <span class="review-date">${formatDate(r.date)}</span>
        </div>
        <div class="review-text">${escapeHtml(r.text)}</div>
      </div>`;
    list.appendChild(card);
  });
}

let selectedRating = 0;
const starsWrap = document.getElementById("stars");
if (starsWrap) {
  const stars = starsWrap.querySelectorAll("span");
  stars.forEach((s) => {
    const val = parseInt(s.dataset.value, 10);
    s.addEventListener("click", () => {
      selectedRating = val;
      stars.forEach((x) => {
        x.classList.toggle("active", parseInt(x.dataset.value, 10) <= val);
      });
    });
    s.addEventListener("mouseenter", () => {
      stars.forEach((x) => {
        x.classList.toggle("active", parseInt(x.dataset.value, 10) <= val);
      });
    });
  });
  starsWrap.addEventListener("mouseleave", () => {
    stars.forEach((x) => {
      x.classList.toggle("active", parseInt(x.dataset.value, 10) <= selectedRating);
    });
  });
}

const reviewForm = document.getElementById("review-form");
if (reviewForm) {
  reviewForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = reviewForm.name.value.trim();
    const text = reviewForm.text.value.trim();
    if (!name || !text) return;
    if (!selectedRating) {
      alert("Please pick a star rating first.");
      return;
    }
    const reviews = loadReviews();
    reviews.push({
      name,
      rating: selectedRating,
      text,
      date: new Date().toISOString(),
    });
    saveReviews(reviews);
    reviewForm.reset();
    selectedRating = 0;
    starsWrap.querySelectorAll("span").forEach((s) => s.classList.remove("active"));
    renderReviews();
    document.getElementById("reviews").scrollIntoView({ behavior: "smooth" });
  });
}

renderReviews();
