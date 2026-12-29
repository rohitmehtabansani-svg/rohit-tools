-- Activate ALL 11 ROHIT TOOLS services as LIVE free launch tools
-- (Admin can change status/pricing_model/credit_cost anytime from /admin)
update public.services
set
  status = 'active',
  pricing_model = 'free',
  credit_cost = 0
where slug in (
  'shok-sandesh-maker',
  'school-fee-receipt-maker',
  'id-card-maker',
  'visiting-card-maker',
  'resume-maker',
  'invitation-card-maker',
  'photo-editing-tools',
  'passport-photo-maker',
  'certificate-maker',
  'pdf-tools',
  'document-generator'
);
