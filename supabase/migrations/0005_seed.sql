-- ROHIT TOOLS — Production-Safe Seed Data
-- Contains NO fake user data. Seeds service categories, catalog, 5 Shok Sandesh templates, and default settings.

-- 1. Service Categories
insert into public.service_categories (slug, name, description, icon, sort_order, is_active) values
  ('cards-invitations', 'Cards & Invitations', 'Traditional condolence cards, invitations, and ceremonial prints.', 'ScrollText', 1, true),
  ('identity-business', 'Identity & Business', 'ID cards, visiting cards, and professional business templates.', 'IdCard', 2, true),
  ('documents-career', 'Documents & Career', 'Resumes, certificates, receipts, and formal documents.', 'FileText', 3, true),
  ('photo-pdf-tools', 'Photo & PDF Tools', 'Passport photos, photo editing utilities, and PDF tools.', 'Image', 4, true)
on conflict (slug) do update set
  name = excluded.name,
  description = excluded.description,
  icon = excluded.icon,
  sort_order = excluded.sort_order;

-- 2. Services (Shok Sandesh Maker is LIVE; future services are registered as coming_soon)
with cats as (
  select slug, id from public.service_categories
)
insert into public.services (
  slug, category_id, name, short_description, description, icon,
  status, pricing_model, credit_cost, is_featured, sort_order, config
) values
  (
    'shok-sandesh-maker',
    (select id from cats where slug = 'cards-invitations'),
    'Shok Sandesh Maker',
    'Create traditional Hindi condolence cards with 5 templates, live preview & exact A4 printing.',
    'Design dignified Hindi Shok Sandesh cards in minutes. Includes dynamic ceremony rows, floral & double-line borders, Noto Sans Devanagari / Mangal / Kruti Dev support, custom image uploads, saved drafts, and exact 1-up, 2-up, and 4-up (2x2) A4 portrait PDF export & direct printing.',
    'ScrollText',
    'active',
    'free',
    0,
    true,
    1,
    '{"supports_pdf": true, "supports_a4_layouts": ["1-up", "2-up", "4-up"], "default_font": "noto"}'::jsonb
  ),
  (
    'id-card-maker',
    (select id from cats where slug = 'identity-business'),
    'ID Card Maker',
    'Generate printable employee, student, and event ID cards in CR80 & A4 sheet layouts.',
    'Batch-ready ID card designer with QR codes, custom logos, photo slots, and exact print grids.',
    'IdCard',
    'coming_soon',
    'credit',
    10,
    true,
    2,
    '{"planned_phase": 5}'::jsonb
  ),
  (
    'visiting-card-maker',
    (select id from cats where slug = 'identity-business'),
    'Visiting Card Maker',
    'Modern business cards with double-sided templates and bleed-safe PDF sheets.',
    'Design sharp professional visiting cards ready for instant A4 sheet or press printing.',
    'CreditCard',
    'coming_soon',
    'credit',
    5,
    true,
    3,
    '{"planned_phase": 5}'::jsonb
  ),
  (
    'resume-maker',
    (select id from cats where slug = 'documents-career'),
    'Resume Maker',
    'ATS-friendly professional resumes with instant vector PDF download.',
    'Build clean, structured resumes tailored for Indian and global job applications.',
    'FileUser',
    'coming_soon',
    'credit',
    15,
    true,
    4,
    '{"planned_phase": 5}'::jsonb
  ),
  (
    'invitation-card-maker',
    (select id from cats where slug = 'cards-invitations'),
    'Invitation Card Maker',
    'Create Hindi & English invitation cards for weddings, birthdays, and ceremonies.',
    'Elegant customizable invitation templates with live preview and crisp print export.',
    'MailOpen',
    'coming_soon',
    'credit',
    10,
    false,
    5,
    '{"planned_phase": 5}'::jsonb
  ),
  (
    'photo-editing-tools',
    (select id from cats where slug = 'photo-pdf-tools'),
    'Photo Editing Tools',
    'Quick crop, resize, brightness, and print-ready photo adjustments.',
    'Lightweight browser-based photo tools tuned for print shops and personal use.',
    'SlidersHorizontal',
    'coming_soon',
    'free',
    0,
    false,
    6,
    '{"planned_phase": 5}'::jsonb
  ),
  (
    'passport-photo-maker',
    (select id from cats where slug = 'photo-pdf-tools'),
    'Passport Photo Maker',
    'Auto-arrange passport-size photo sheets on 4x6 and A4 paper with cut lines.',
    'Create crisp multi-copy passport photo sheets in exact millimeter dimensions.',
    'Camera',
    'coming_soon',
    'credit',
    5,
    true,
    7,
    '{"planned_phase": 5}'::jsonb
  ),
  (
    'certificate-maker',
    (select id from cats where slug = 'documents-career'),
    'Certificate Maker',
    'Design award, workshop, and achievement certificates with ornate borders.',
    'Customizable certificate templates with signature slots, seals, and high-res PDF output.',
    'Award',
    'coming_soon',
    'premium',
    20,
    false,
    8,
    '{"planned_phase": 5}'::jsonb
  ),
  (
    'pdf-tools',
    (select id from cats where slug = 'photo-pdf-tools'),
    'PDF Tools',
    'Merge, split, compress, and reorder PDF documents securely.',
    'Everyday PDF utility suite with clean privacy-first processing.',
    'Files',
    'coming_soon',
    'free',
    0,
    false,
    9,
    '{"planned_phase": 5}'::jsonb
  ),
  (
    'document-generator',
    (select id from cats where slug = 'documents-career'),
    'Document Generator',
    'Generate structured letters, affidavits, and official templates effortlessly.',
    'Fill simple forms to export cleanly formatted Hindi and English printable documents.',
    'FilePenLine',
    'coming_soon',
    'credit',
    5,
    false,
    10,
    '{"planned_phase": 5}'::jsonb
  ),
  (
    'school-fee-receipt-maker',
    (select id from cats where slug = 'documents-career'),
    'School Fee Receipt Maker',
    'Printable fee receipts with sequential numbering and dual-copy A4 layouts.',
    'Built for schools, coaching centers, and institutes needing neat fee receipt books.',
    'Receipt',
    'coming_soon',
    'credit',
    5,
    false,
    11,
    '{"planned_phase": 5}'::jsonb
  )
on conflict (slug) do update set
  name = excluded.name,
  short_description = excluded.short_description,
  description = excluded.description,
  icon = excluded.icon,
  sort_order = excluded.sort_order;

-- 3. Five Traditional Shok Sandesh Card Templates
insert into public.card_templates (
  service_id, slug, name, name_hi, description, is_premium, is_active, sort_order, design_config
)
select
  s.id,
  t.slug,
  t.name,
  t.name_hi,
  t.description,
  false,
  true,
  t.sort_order,
  t.design_config
from public.services s
cross join (
  values
    (
      'classic-double',
      'Classic Double Border',
      'पारंपरिक दोहरी बॉर्डर',
      'Timeless white print card with dignified double-line dark border and subtle corner motifs.',
      1,
      '{"borderStyle": "double-line", "accentColor": "#1f2937", "backgroundColor": "#ffffff", "headerVariant": "classic", "showFloralCorners": false}'::jsonb
    ),
    (
      'floral-lotus',
      'Floral Lotus Corner',
      'कमल पुष्प बॉर्डर',
      'Traditional condolence card framed with elegant monochrome floral corner ornaments.',
      2,
      '{"borderStyle": "floral-corners", "accentColor": "#334155", "backgroundColor": "#fffefb", "headerVariant": "lotus", "showFloralCorners": true}'::jsonb
    ),
    (
      'royal-arch',
      'Royal Arch Frame',
      'राजसी मेहराब फ्रेम',
      'Ceremonial inner arch header with classic ornament divider and crisp table styling.',
      3,
      '{"borderStyle": "royal-arch", "accentColor": "#1e293b", "backgroundColor": "#ffffff", "headerVariant": "arch", "showFloralCorners": true}'::jsonb
    ),
    (
      'minimal-solemn',
      'Minimal Solemn White',
      'सरल एवं शालीन',
      'Ultra-clean modern typography with thin double borders optimized for toner-saving printing.',
      4,
      '{"borderStyle": "thin-double", "accentColor": "#0f172a", "backgroundColor": "#ffffff", "headerVariant": "minimal", "showFloralCorners": false}'::jsonb
    ),
    (
      'traditional-kalash',
      'Traditional Garland Frame',
      'पारंपरिक पुष्प माला',
      'Full ornate floral border layout designed for traditional Hindi remembrance cards.',
      5,
      '{"borderStyle": "full-floral", "accentColor": "#3f2e21", "backgroundColor": "#fffdf8", "headerVariant": "garland", "showFloralCorners": true}'::jsonb
    )
) as t(slug, name, name_hi, description, sort_order, design_config)
where s.slug = 'shok-sandesh-maker'
on conflict (service_id, slug) do update set
  name = excluded.name,
  name_hi = excluded.name_hi,
  description = excluded.description,
  design_config = excluded.design_config,
  sort_order = excluded.sort_order;

-- 4. Default Admin Settings (payments & gift card redemption OFF at launch)
insert into public.admin_settings (key, value, description, is_public) values
  (
    'site_config',
    '{"brand_name": "ROHIT TOOLS", "tagline": "One Platform, Multiple Digital Services.", "support_email": "support@rohittools.in", "printed_by_default": "PRINTED BY ROHIT"}'::jsonb,
    'Core public branding and support configuration',
    true
  ),
  (
    'payments_enabled',
    '{"enabled": false, "provider": "future_gateway", "mode": "disabled", "message": "Online payments will launch in a future phase. Core launch tools are currently free to use."}'::jsonb,
    'Controls whether live payment checkout is activated',
    true
  ),
  (
    'wallet_redemption_enabled',
    '{"enabled": false, "message": "Gift card redemption is ready in our backend and will be activated soon."}'::jsonb,
    'Controls whether users can redeem gift card codes',
    true
  ),
  (
    'announcement_banner',
    '{"enabled": true, "title": "Now Live", "message": "Shok Sandesh Maker with exact A4 1-up, 2-up, and 4-up vector printing is now live for free!", "link": "/services/shok-sandesh-maker"}'::jsonb,
    'Optional top announcement displayed on public pages and dashboard',
    true
  ),
  (
    'privacy_policy',
    '{"title": "Privacy Policy", "updated_at": "2026-12-28", "sections": [{"heading": "1. Data Isolation & Ownership", "body": "Every account on ROHIT TOOLS has strictly isolated private storage and saved projects protected by PostgreSQL Row Level Security (RLS). Other users cannot view or modify your designs, contact details, or uploaded assets."}, {"heading": "2. Information We Collect", "body": "We collect only the account information needed to authenticate you (email, name, optional phone), project data you explicitly save, and uploaded images used inside your designs."}, {"heading": "3. File Uploads & Exports", "body": "Uploaded images are stored in private user-scoped storage buckets and validated for file type and size. Generated PDFs are created strictly for your download or print session."}, {"heading": "4. Future Payments & Wallet", "body": "No live payment card data is collected on ROHIT TOOLS during the initial launch phase. When wallet and gift card features launch, all transactions will run through secure server-side atomic ledgers."}]}'::jsonb,
    'Editable privacy policy content shown on /privacy',
    true
  ),
  (
    'terms_and_conditions',
    '{"title": "Terms and Conditions", "updated_at": "2026-12-28", "sections": [{"heading": "1. Acceptance of Terms", "body": "By creating an account or using services on ROHIT TOOLS, you agree to use the platform lawfully and respect the intellectual property and dignity of individuals represented in printed documents."}, {"heading": "2. Independent SaaS Platform", "body": "ROHIT TOOLS is an independent multi-service online platform. Services may be offered as free, credit-based, or premium tools as configured by platform administrators."}, {"heading": "3. Account Responsibility", "body": "You are responsible for maintaining the confidentiality of your login credentials and reviewing all spellings, dates, and phone numbers before printing or distributing cards and documents."}, {"heading": "4. Future Credits & Gift Cards", "body": "Credits and gift card codes (once activated) are non-transferable, validated strictly on the server, subject to expiry rules, and recorded in an immutable transaction ledger."}]}'::jsonb,
    'Editable terms and conditions content shown on /terms',
    true
  )
on conflict (key) do nothing;
