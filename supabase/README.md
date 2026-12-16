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

## Next implementation steps

1. Connect the admin interface to Supabase Auth and these tables.
2. Import the existing research editions and indicator data without changing the current live site.
3. Add preview and publish actions, then switch the public site to read published records.
4. Configure the project's URL and publishable key as public-site build settings.

The live-site switch should happen only after the preview shows matching page content, publication pages, indicators and redirects.

