/* ═══════════════════════════════════════════════
       SUPABASE CONFIGURATION
       Replace these with your actual project values.
       Find them in: Supabase Dashboard → Settings → API
    ═══════════════════════════════════════════════ */
const SUPABASE_URL = "https://iuhkkljlvyrdvpeutkhh.supabase.co";
const SUPABASE_ANON_KEY =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Iml1aGtrbGpsdnlyZHZwZXV0a2hoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzM4OTM1MzMsImV4cCI6MjA4OTQ2OTUzM30.a_2pCFHbrQV-pEOpAwJGXxbi2djF-6JWvqjj074M4X4";

// Initialise Supabase client (using CDN global)
const { createClient } = supabase;
const db = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

/* ═══════════════════════════════════════════════
       SLUG EXTRACTION
       Supports both:
         /t/upreti          (clean URL via Netlify/Vercel redirect)
         /index.html?t=upreti  (fallback)
    ═══════════════════════════════════════════════ */
function getSlug() {
  // Try path-based routing first: /t/{slug}
  const pathMatch = window.location.pathname.match(/\/t\/([^/?#]+)/);
  if (pathMatch) return pathMatch[1].toLowerCase().trim();

  // Fallback: query param ?t=slug
  const params = new URLSearchParams(window.location.search);
  const q = params.get("t");
  if (q) return q.toLowerCase().trim();

  return null;
}

/* ═══════════════════════════════════════════════
       UI HELPERS
    ═══════════════════════════════════════════════ */
const $ = (id) => document.getElementById(id);

function showError() {
  $("loading").style.display = "none";
  $("error-state").style.display = "flex";
}

function showContent(teacher, photos) {
  // Populate teacher name
  $("teacher-name").textContent = teacher.name;
  document.title = `For ${teacher.name} 💛`;

  // Populate message (preserves line breaks)
  $("teacher-message").textContent = teacher.message;

  // Render photo gallery
  renderGallery(photos);

  // Hide loader, reveal content with animation
  $("loading").style.display = "none";
  const content = $("main-content");
  content.style.display = "block";
  // Small delay so the CSS transition actually runs
  requestAnimationFrame(() => {
    requestAnimationFrame(() => content.classList.add("visible"));
  });
}

/* ═══════════════════════════════════════════════
       PHOTO GALLERY RENDERER
    ═══════════════════════════════════════════════ */
function renderGallery(photos) {
  const grid = $("photo-grid");

  if (!photos || photos.length === 0) {
    grid.innerHTML = `
          <div class="empty-gallery">
            <p>📸</p>
            <p>Photos will be added soon</p>
          </div>`;
    return;
  }

  grid.innerHTML = photos
    .map(
      (photo, i) => `
        <div class="photo-item" data-src="${photo.image_url}" tabindex="0" role="button" aria-label="View photo ${i + 1}">
          <img
            src="${photo.image_url}"
            alt="Memory ${i + 1}"
            loading="lazy"
            decoding="async"
          />
        </div>
      `,
    )
    .join("");

  // Attach lightbox listeners
  grid.querySelectorAll(".photo-item").forEach((item) => {
    item.addEventListener("click", () => openLightbox(item.dataset.src));
    item.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") openLightbox(item.dataset.src);
    });
  });
}

/* ═══════════════════════════════════════════════
       LIGHTBOX
    ═══════════════════════════════════════════════ */
function openLightbox(src) {
  $("lightbox-img").src = src;
  $("lightbox").classList.add("open");
  document.body.style.overflow = "hidden";
}

function closeLightbox() {
  $("lightbox").classList.remove("open");
  document.body.style.overflow = "";
}

$("lightbox-close").addEventListener("click", closeLightbox);
$("lightbox").addEventListener("click", (e) => {
  if (e.target === $("lightbox")) closeLightbox();
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeLightbox();
});

/* ═══════════════════════════════════════════════
       MAIN — FETCH DATA & RENDER
    ═══════════════════════════════════════════════ */
async function init() {
  const slug = getSlug();

  if (!slug) {
    showError();
    return;
  }

  try {
    // 1️⃣  Fetch teacher record by slug
    const { data: teacher, error: teacherErr } = await db
      .from("teachers")
      .select("*")
      .eq("slug", slug)
      .single();

    if (teacherErr || !teacher) {
      showError();
      return;
    }

    // 2️⃣  Fetch photos for this teacher
    const { data: photos } = await db
      .from("photos")
      .select("*")
      .eq("teacher_id", teacher.id)
      .order("uploaded_at", { ascending: true });

    // 3️⃣  Render
    showContent(teacher, photos || []);
  } catch (err) {
    console.error("Unexpected error:", err);
    showError();
  }
}

// Kick off
init();
