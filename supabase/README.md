# AB Consulting CMS foundation

This folder contains the first database migration for the AB Consulting CMS. It is designed for the current static GitHub Pages site and adds authenticated content management without putting a Supabase service-role key in the browser.

## Content covered

- `cms_pages`: editable page title, summary, Markdown body and metadata.
- `cms_publications`: Clear Signal and Beyond the Model articles, with draft, review, published and archived states.
- `cms_indicators`: the public indicator board and its series data.
- `cms-media`: public image delivery with uploads restricted to CMS administrators.

The current `src/pages`, `content/` Markdown files and `content/indicators.json` remain the production source until the CMS editor and public-site connection are implemented. This migration does not import or overwrite those files.

## Apply the migration

1. Create or select the AB Consulting Supabase project.
2. Open **SQL Editor** in the Supabase dashboard.
3. Run `migrations/202612160001_initial_cms.sql`.
4. Create the first user in **Authentication  Users**.
5. Copy that user's UUID and run the provisioning statement at the end of the migration with the UUID filled in.

The `cms_admins` table has no client-side insert policy. This prevents someone from granting themselves admin access through the public site.

## Security model

- Visitors can read published pages and publications, and all indicator rows.
- Signed-in CMS administrators can manage content and media.
- Drafts and review items are not visible to anonymous visitors.
- Keep the Supabase **service-role key** private. It must never be added to the site, GitHub Pages, or browser JavaScript.
- The browser CMS will use only the project's URL and publishable/anon key; row-level security enforces access.

## Connect the editor

The first editor is in `cms/`. It supports signing in, creating and editing pages and research, managing indicator values, draft/review/published states, and archiving. It checks `cms_admins` after login; the database policies remain the authority for every read and write.

1. Copy `cms/config.example.js` to `cms/config.js` and set the AB Consulting project's URL and publishable/anon key. `cms/config.js` is ignored by Git.
2. Apply the migration and provision the administrator as described above.
3. Build and preview `/cms/` before connecting public-site content.
4. Import the existing research editions and indicator data without changing the current live site.
5. Add preview and publish actions, then switch the public site to read published records.

To generate an idempotent import of the current four research editions and eight indicators, run `python supabase/export_existing_content.py`. It writes `supabase/seed_existing_content.sql`. Review and run that SQL in the Supabase SQL Editor; existing CMS records are left unchanged.

The live-site switch should happen only after the preview shows matching page content, publication pages, indicators and redirects.

