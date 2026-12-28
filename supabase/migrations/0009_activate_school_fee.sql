-- Activate School Fee Card & Fee Receipt Maker as LIVE free service #2
update public.services
set
  name = 'Fee Card & Receipt Maker',
  short_description = 'Printable school Fee Card (April–March with watermark) & Fee Receipt with auto-total in A4 1/2/4-up.',
  description = 'Create crisp school Fee Cards (12 months April–March, logo watermark, notes, motto, signatures) and Fee Receipts (particulars table, auto-total) ready for A4 Portrait 1/2/4-up printing.',
  status = 'active',
  pricing_model = 'free',
  credit_cost = 0,
  is_featured = true,
  sort_order = 2
where slug = 'school-fee-receipt-maker';
