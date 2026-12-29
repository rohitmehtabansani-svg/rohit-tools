-- Add 6 new high-demand print shop & utility services (total 17 LIVE free tools!)
with cats as (select slug, id from public.service_categories)
insert into public.services (
  slug, category_id, name, short_description, description, icon,
  status, pricing_model, credit_cost, is_featured, sort_order, config
) values
  ('qr-code-generator', (select id from cats where slug = 'identity-business'), 'QR Code & UPI Standee', 'Generate UPI payment, WhatsApp, Wi-Fi, URL & phone QR codes with printable A4 standee.', 'Create high-res custom-colored QR codes and print A4 Scan & Pay standees instantly.', 'QrCode', 'active', 'free', 0, true, 12, '{}'::jsonb),
  ('invoice-bill-maker', (select id from cats where slug = 'identity-business'), 'Invoice & GST Bill Maker', 'Create Tax Invoices & Cash Memos with auto CGST/SGST, discounts & A4 PDF print.', 'Built for shops, freelancers, and printing centers needing crisp professional bills.', 'FileSpreadsheet', 'active', 'free', 0, true, 13, '{}'::jsonb),
  ('biodata-maker', (select id from cats where slug = 'cards-invitations'), 'Marriage Bio-Data Maker', 'Traditional Hindi & English Shadi Bio-Data with photo and ornate royal borders.', 'Ready-to-edit marriage biodata layouts in 4 traditional color themes.', 'Heart', 'active', 'free', 0, true, 14, '{}'::jsonb),
  ('poster-banner-maker', (select id from cats where slug = 'cards-invitations'), 'Poster & Notice Maker', 'Print bold A4 Notices, To-Let boards, Admission flyers & Sale posters in 1 click.', 'Choose from ready presets and print crisp Portrait or Landscape A4 notices.', 'Megaphone', 'active', 'free', 0, false, 15, '{}'::jsonb),
  ('text-typing-tools', (select id from cats where slug = 'documents-career'), 'Hindi & Typing Utilities', 'English→Hindi typing, Kruti Dev→Unicode, Word Counter, Case Converter & INR Words.', 'Essential everyday typing & text tools for Indian cyber cafes and offices.', 'Languages', 'active', 'free', 0, false, 16, '{}'::jsonb),
  ('signature-maker', (select id from cats where slug = 'photo-pdf-tools'), 'Digital Signature Maker', 'Draw or type signature → download Transparent PNG or Govt 140×60 px JPG.', 'Perfect for online government forms, certificates, ID cards, and documents.', 'PenTool', 'active', 'free', 0, false, 17, '{}'::jsonb)
on conflict (slug) do update set
  name = excluded.name,
  short_description = excluded.short_description,
  description = excluded.description,
  icon = excluded.icon,
  status = 'active',
  sort_order = excluded.sort_order;
