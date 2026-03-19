# 🎓 Teacher Tribute — Complete Setup Guide

A personalized web experience for your favourite teachers.  
One QR code → one heartfelt landing page. Simple, emotional, premium.

---

## 📁 Project Structure

```
teacher-tribute/
├── index.html       ← The entire frontend (single file)
├── _redirects       ← Netlify routing (clean URLs)
├── vercel.json      ← Vercel routing (clean URLs)
└── SETUP.md         ← This file
```

---

## Step 1 — Create Your Supabase Project

1. Go to **https://supabase.com** and sign up / log in.
2. Click **New Project**, name it (e.g. `teacher-tribute`).
3. Choose a region close to India (e.g. `ap-south-1 Mumbai`).
4. Save the database password somewhere safe.
5. Wait ~2 minutes for the project to be ready.

---

## Step 2 — Create the Database Tables

Go to your Supabase project → **SQL Editor** → paste and run:

```sql
-- ─── TEACHERS TABLE ───────────────────────────────────────
CREATE TABLE teachers (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name        TEXT NOT NULL,
  slug        TEXT NOT NULL UNIQUE,
  message     TEXT NOT NULL,
  created_at  TIMESTAMPTZ DEFAULT now()
);

-- ─── PHOTOS TABLE ─────────────────────────────────────────
CREATE TABLE photos (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  teacher_id  UUID REFERENCES teachers(id) ON DELETE CASCADE,
  image_url   TEXT NOT NULL,
  uploaded_at TIMESTAMPTZ DEFAULT now()
);

-- ─── Enable Row Level Security (read-only for public) ─────
ALTER TABLE teachers ENABLE ROW LEVEL SECURITY;
ALTER TABLE photos   ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read teachers" ON teachers FOR SELECT USING (true);
CREATE POLICY "Public read photos"   ON photos   FOR SELECT USING (true);
```

---

## Step 3 — Add Your 4 Teachers

Still in **SQL Editor**, run (customise the names, slugs, and messages):

```sql
INSERT INTO teachers (name, slug, message) VALUES
(
  'Upreti',
  'upreti_teacher',
  "Dear Upreti Teacher,\n Your Sanskrit classes were never just about learning a language — they were about experiencing its beauty, depth, and wisdom. The joy, discipline, and values you instilled in us still stay with us today.\nWe often find ourselves smiling at the memories of those classrooms, where learning felt effortless because of you. Having a teacher like you has been a true blessing in our lives.\n With heartfelt gratitude and respect, Vraj | Priyanshu | Kunj"
);
(
  'Ramesh Sharma',
  'sharma',
  'You taught us that discipline and warmth are not opposites. In every lesson, we saw how much you cared—not just about the subject, but about us. You believed in us before we believed in ourselves. That gift will stay forever.'
),
(
  'Anita Joshi',
  'joshi',
  'Every morning you walked in with a smile that made the day better instantly. Your creativity turned ordinary lessons into adventures. We will carry your energy and your kindness into everything we do next.'
),
(
  'Vikram Mehta',
  'mehta',
  'You challenged us, pushed us, and never let us settle for less than our best. We did not always understand why at the time—but we do now. Thank you for seeing our potential even when we could not. You changed us.'
);
```

> **Tip:** The `slug` becomes the URL path.  
> `upreti` → `https://yourdomain.com/t/upreti`

---

## Step 4 — Create the Photo Storage Bucket

1. In Supabase sidebar → **Storage** → **New bucket**
2. Name it exactly: `teacher-photos`
3. Check **Public bucket** ✅ (so images are publicly accessible)
4. Click **Create bucket**

### Upload Photos

1. Open the `teacher-photos` bucket.
2. Create a folder for each teacher (e.g. `upreti/`, `sharma/`).
3. Upload `.jpg` or `.webp` images into each folder.
4. Right-click any image → **Copy URL** — it looks like:
   ```
   https://YOUR_PROJECT_ID.supabase.co/storage/v1/object/public/teacher-photos/upreti/photo1.jpg
   ```

### Link Photos to Teachers

```sql
-- First get teacher IDs
SELECT id, slug FROM teachers;

-- Then insert photo records (replace IDs and URLs)
INSERT INTO photos (teacher_id, image_url) VALUES
('UPRETI_UUID_HERE', 'https://YOUR_PROJECT.supabase.co/storage/v1/object/public/teacher-photos/upreti/photo1.jpg'),
('UPRETI_UUID_HERE', 'https://YOUR_PROJECT.supabase.co/storage/v1/object/public/teacher-photos/upreti/photo2.jpg'),
('SHARMA_UUID_HERE', 'https://YOUR_PROJECT.supabase.co/storage/v1/object/public/teacher-photos/sharma/photo1.jpg');
```

---

## Step 5 — Connect Supabase to Your HTML

Open `index.html` and find these two lines near the bottom (in the `<script>` section):

```js
const SUPABASE_URL = "https://YOUR_PROJECT_ID.supabase.co";
const SUPABASE_ANON_KEY = "YOUR_ANON_PUBLIC_KEY";
```

Replace with your actual values from:  
**Supabase Dashboard → Settings → API**

- `SUPABASE_URL` → "Project URL"
- `SUPABASE_ANON_KEY` → "anon public" key (safe to expose in frontend)

---

## Step 6 — Deploy to Netlify (Recommended)

### Option A: Drag & Drop (Easiest)

1. Go to **https://netlify.com** → Log in → Sites
2. Drag the entire `teacher-tribute/` folder onto the page
3. Netlify deploys instantly and gives you a URL like `quirky-name-123.netlify.app`

### Option B: Git-based Deploy

1. Push this folder to a GitHub repository
2. In Netlify: **Add new site → Import from Git**
3. Select your repo → Deploy

> The `_redirects` file is automatically picked up by Netlify.  
> Your clean URLs (`/t/upreti`) will work immediately.

---

## Step 7 — Deploy to Vercel (Alternative)

1. Go to **https://vercel.com** → Log in
2. Click **Add New Project → Import Git Repository**
3. Select your repo → click **Deploy**
4. The `vercel.json` file handles routing automatically.

---

## Step 8 — Connect a Custom Domain

### On Netlify:

1. Site settings → **Domain management → Add custom domain**
2. Enter your domain (e.g. `tribute.yourschool.com`)
3. Add a CNAME record at your DNS provider pointing to `your-site.netlify.app`

### On Vercel:

1. Project settings → **Domains → Add**
2. Follow the DNS instructions shown

---

## Step 9 — Generate QR Codes

Each teacher gets a QR code pointing to their unique URL.

**URLs to encode:**

```
https://yourdomain.com/t/upreti
https://yourdomain.com/t/sharma
https://yourdomain.com/t/joshi
https://yourdomain.com/t/mehta
```

### Free QR Code Generators:

- **https://qr-code-generator.com** — download as PNG or SVG
- **https://www.qrcode-monkey.com** — customize colors to match your theme
- **https://goqr.me** — simple and fast

### Tips for Physical QR Codes:

- Use a cream/beige background with dark brown QR modules to match the page aesthetic
- Print at minimum **4×4 cm** for reliable scanning
- Test every QR code before printing!
- Add a small label below: _"Scan to read a message from your students 💛"_

---

## Testing Your Setup

Visit these URLs after deploying:

```
https://your-site.netlify.app/t/upreti   → Should show Pratibha Upreti's page
https://your-site.netlify.app/t/sharma   → Should show Ramesh Sharma's page
https://your-site.netlify.app/t/unknown  → Should show "This page is not available"
```

---

## Troubleshooting

| Problem                    | Fix                                                                              |
| -------------------------- | -------------------------------------------------------------------------------- |
| Page shows "not available" | Double-check the slug in the URL matches exactly what's in the `teachers` table  |
| Images don't load          | Make sure the storage bucket is set to **Public**                                |
| Blank white page           | Open browser console (F12) and check for errors — usually a missing Supabase key |
| `/t/upreti` gives 404      | Make sure `_redirects` (Netlify) or `vercel.json` is in the root folder          |

---

## Summary Checklist

- [ ] Supabase project created
- [ ] `teachers` table created with SQL
- [ ] `photos` table created with SQL
- [ ] 4 teachers inserted with name, slug, and message
- [ ] `teacher-photos` storage bucket created (public)
- [ ] Photos uploaded and linked in `photos` table
- [ ] `index.html` updated with Supabase URL + anon key
- [ ] Site deployed to Netlify or Vercel
- [ ] QR codes generated and tested
- [ ] Printed and ready to gift 💛

---

_Made with love, for the teachers who shaped us._
