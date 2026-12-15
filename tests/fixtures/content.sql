PRAGMA foreign_keys = ON;

INSERT INTO pages (slug, draft_seo, published_seo)
VALUES (
  'home',
  '{"title":"Test homepage","description":"Test content","indexable":true}',
  '{"title":"Test homepage","description":"Test content","indexable":true}'
);

INSERT INTO page_sections (page_slug, section_key, draft_data, published_data, schema_version)
VALUES (
  'home',
  'hero',
  '{"eyebrow":"TEST","lines":["Draft one.","Draft two.","Draft three."],"description":"Draft description.","primaryCtaLabel":"Discuss your project","secondaryCtaLabel":"Explore our services"}',
  '{"eyebrow":"TEST","lines":["Published one.","Published two.","Published three."],"description":"Published description.","primaryCtaLabel":"Discuss your project","secondaryCtaLabel":"Explore our services"}',
  1
);
