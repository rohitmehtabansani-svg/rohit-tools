-- Update Shok Sandesh templates to match CorelDRAW A4 Landscape (297x210mm) 4-up print layouts
delete from public.card_templates
where service_id = (select id from public.services where slug = 'shok-sandesh-maker');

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
    ('classic-pill', 'Classic Pill Header', 'क्लासिक पिल हेडर', 'फूलदार कोने + पंक्तिवार कार्यक्रम + प्रेषक', 1, '{"layoutKind": "pill-rows", "orientation": "landscape"}'::jsonb),
    ('badge-four-col', 'Border Badge (4 Col)', 'बॉर्डर बैज (4 कॉलम)', 'ऊपर काला बैज + 4 कॉलम + शोकाकुल/भवदीय', 2, '{"layoutKind": "badge-cols", "orientation": "landscape", "cols": 4}'::jsonb),
    ('badge-three-col', 'Border Badge (3 Col)', 'बॉर्डर बैज (3 कॉलम)', 'ऊपर काला बैज + 3 कॉलम + शोकाकुल/भवदीय', 3, '{"layoutKind": "badge-cols", "orientation": "landscape", "cols": 3}'::jsonb),
    ('simple-clean', 'Simple Double Border', 'सरल दोहरी बॉर्डर', 'कम स्याही वाला साफ़ और शालीन डिज़ाइन', 4, '{"layoutKind": "simple-rows", "orientation": "landscape"}'::jsonb),
    ('floral-garland', 'Floral Garland Frame', 'पुष्प माला बॉर्डर', 'सजावटी पुष्प कोने + क्लासिक कार्ड', 5, '{"layoutKind": "floral-rows", "orientation": "landscape"}'::jsonb)
) as t(slug, name, name_hi, description, sort_order, design_config)
where s.slug = 'shok-sandesh-maker';
