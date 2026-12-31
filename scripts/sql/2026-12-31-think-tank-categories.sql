-- Today Decode: think-tank topics, page wording, and format labels.
-- Run this manually against the production Postgres database.
-- It is safe to run more than once.
--
-- Example:
--   psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f scripts/sql/2026-12-31-think-tank-categories.sql
--
-- This script does not rename article slugs.
-- Article URLs change only because the category slug in the path changes.
-- The application adds permanent redirects from each old category URL.

BEGIN;

-- ---------------------------------------------------------------------------
-- 1. Rename the eight research topics. Match the current slug or the new slug
--    so a second run does not create duplicates.
-- ---------------------------------------------------------------------------

UPDATE "Category"
SET
    name = 'Geopolitics & International Relations',
    slug = '/geopolitics-and-international-relations/',
    description = 'Analysis of diplomacy, alliances, and relations among states and international institutions.',
    "order" = 1,
    "isVisible" = true,
    "leadAnalyst" = COALESCE(NULLIF("leadAnalyst", ''), 'Editorial team')
WHERE slug IN ('/geopolitics/', 'geopolitics', '/geopolitics-and-international-relations/', 'geopolitics-and-international-relations')
   OR name IN ('Geopolitics', 'Geopolitics & International Relations');

UPDATE "Category"
SET
    name = 'Global Economy & Trade',
    slug = '/global-economy-and-trade/',
    description = 'Research on growth, markets, trade policy, and the institutions that shape the world economy.',
    "order" = 2,
    "isVisible" = true,
    "leadAnalyst" = COALESCE(NULLIF("leadAnalyst", ''), 'Editorial team')
WHERE slug IN ('/global-economy/', 'global-economy', '/global-economy-and-trade/', 'global-economy-and-trade')
   OR name IN ('Global Economy', 'Global Economy & Trade');

UPDATE "Category"
SET
    name = 'Conflict, Peace & Security',
    slug = '/conflict-peace-and-security/',
    description = 'Studies of armed conflict, peace processes, and the policies that affect international security.',
    "order" = 3,
    "isVisible" = true,
    "leadAnalyst" = COALESCE(NULLIF("leadAnalyst", ''), 'Editorial team')
WHERE slug IN ('/security-and-defense/', 'security-and-defense', '/conflict-peace-and-security/', 'conflict-peace-and-security')
   OR name IN ('Security & Defense', 'Conflict, Peace & Security');

UPDATE "Category"
SET
    name = 'Governance & Democracy',
    slug = '/governance-and-democracy/',
    description = 'Research on political institutions, elections, the rule of law, and democratic practice.',
    "order" = 4,
    "isVisible" = true,
    "leadAnalyst" = COALESCE(NULLIF("leadAnalyst", ''), 'Editorial team')
WHERE slug IN ('/governance-and-politics/', 'governance-and-politics', '/governance-and-democracy/', 'governance-and-democracy')
   OR name IN ('Governance & Politics', 'Governance & Democracy');

UPDATE "Category"
SET
    name = 'Technology & AI Policy',
    slug = '/technology-and-ai-policy/',
    description = 'Analysis of technology governance, artificial intelligence policy, and digital regulation.',
    "order" = 5,
    "isVisible" = true,
    "leadAnalyst" = COALESCE(NULLIF("leadAnalyst", ''), 'Editorial team')
WHERE slug IN ('/technology-and-strategic-innovation/', 'technology-and-strategic-innovation', '/technology-and-ai-policy/', 'technology-and-ai-policy')
   OR name IN ('Technology & Strategic Innovation', 'Technology & AI Policy');

UPDATE "Category"
SET
    name = 'Energy, Climate & Resources',
    slug = '/energy-climate-and-resources/',
    description = 'Research on energy systems, climate policy, and the politics of natural resources.',
    "order" = 6,
    "isVisible" = true,
    "leadAnalyst" = COALESCE(NULLIF("leadAnalyst", ''), 'Editorial team')
WHERE slug IN ('/energy-and-resources/', 'energy-and-resources', '/energy-climate-and-resources/', 'energy-climate-and-resources')
   OR name IN ('Energy & Resources', 'Energy, Climate & Resources');

UPDATE "Category"
SET
    name = 'Society, Migration & Development',
    slug = '/society-migration-and-development/',
    description = 'Studies of social change, migration, inequality, and development policy.',
    "order" = 7,
    "isVisible" = true,
    "leadAnalyst" = COALESCE(NULLIF("leadAnalyst", ''), 'Editorial team')
WHERE slug IN ('/society-and-demographics/', 'society-and-demographics', '/society-migration-and-development/', 'society-migration-and-development')
   OR name IN ('Society & Demographics', 'Society, Migration & Development');

-- Reuse the Intelligence Briefs row for the new humanitarian topic.
UPDATE "Category"
SET
    name = 'Crisis & Humanitarian Affairs',
    slug = '/crisis-and-humanitarian-affairs/',
    description = 'Analysis of humanitarian crises, disaster response, and emergency policy.',
    "order" = 8,
    "isVisible" = true,
    "leadAnalyst" = COALESCE(NULLIF("leadAnalyst", ''), 'Editorial team')
WHERE slug IN ('/intelligence-briefs/', 'intelligence-briefs', '/crisis-and-humanitarian-affairs/', 'crisis-and-humanitarian-affairs')
   OR name IN ('Intelligence Briefs', 'Crisis & Humanitarian Affairs');

-- Insert any topic that is still missing, for a fresh or partial database.
INSERT INTO "Category" (id, name, slug, description, "order", "isVisible", "leadAnalyst")
SELECT 'topic_geopolitics', 'Geopolitics & International Relations', '/geopolitics-and-international-relations/',
       'Analysis of diplomacy, alliances, and relations among states and international institutions.', 1, true, 'Editorial team'
WHERE NOT EXISTS (
    SELECT 1 FROM "Category" WHERE slug = '/geopolitics-and-international-relations/' OR name = 'Geopolitics & International Relations'
);

INSERT INTO "Category" (id, name, slug, description, "order", "isVisible", "leadAnalyst")
SELECT 'topic_economy', 'Global Economy & Trade', '/global-economy-and-trade/',
       'Research on growth, markets, trade policy, and the institutions that shape the world economy.', 2, true, 'Editorial team'
WHERE NOT EXISTS (
    SELECT 1 FROM "Category" WHERE slug = '/global-economy-and-trade/' OR name = 'Global Economy & Trade'
);

INSERT INTO "Category" (id, name, slug, description, "order", "isVisible", "leadAnalyst")
SELECT 'topic_security', 'Conflict, Peace & Security', '/conflict-peace-and-security/',
       'Studies of armed conflict, peace processes, and the policies that affect international security.', 3, true, 'Editorial team'
WHERE NOT EXISTS (
    SELECT 1 FROM "Category" WHERE slug = '/conflict-peace-and-security/' OR name = 'Conflict, Peace & Security'
);

INSERT INTO "Category" (id, name, slug, description, "order", "isVisible", "leadAnalyst")
SELECT 'topic_governance', 'Governance & Democracy', '/governance-and-democracy/',
       'Research on political institutions, elections, the rule of law, and democratic practice.', 4, true, 'Editorial team'
WHERE NOT EXISTS (
    SELECT 1 FROM "Category" WHERE slug = '/governance-and-democracy/' OR name = 'Governance & Democracy'
);

INSERT INTO "Category" (id, name, slug, description, "order", "isVisible", "leadAnalyst")
SELECT 'topic_technology', 'Technology & AI Policy', '/technology-and-ai-policy/',
       'Analysis of technology governance, artificial intelligence policy, and digital regulation.', 5, true, 'Editorial team'
WHERE NOT EXISTS (
    SELECT 1 FROM "Category" WHERE slug = '/technology-and-ai-policy/' OR name = 'Technology & AI Policy'
);

INSERT INTO "Category" (id, name, slug, description, "order", "isVisible", "leadAnalyst")
SELECT 'topic_energy', 'Energy, Climate & Resources', '/energy-climate-and-resources/',
       'Research on energy systems, climate policy, and the politics of natural resources.', 6, true, 'Editorial team'
WHERE NOT EXISTS (
    SELECT 1 FROM "Category" WHERE slug = '/energy-climate-and-resources/' OR name = 'Energy, Climate & Resources'
);

INSERT INTO "Category" (id, name, slug, description, "order", "isVisible", "leadAnalyst")
SELECT 'topic_society', 'Society, Migration & Development', '/society-migration-and-development/',
       'Studies of social change, migration, inequality, and development policy.', 7, true, 'Editorial team'
WHERE NOT EXISTS (
    SELECT 1 FROM "Category" WHERE slug = '/society-migration-and-development/' OR name = 'Society, Migration & Development'
);

INSERT INTO "Category" (id, name, slug, description, "order", "isVisible", "leadAnalyst")
SELECT 'topic_crisis', 'Crisis & Humanitarian Affairs', '/crisis-and-humanitarian-affairs/',
       'Analysis of humanitarian crises, disaster response, and emergency policy.', 8, true, 'Editorial team'
WHERE NOT EXISTS (
    SELECT 1 FROM "Category" WHERE slug = '/crisis-and-humanitarian-affairs/' OR name = 'Crisis & Humanitarian Affairs'
);

-- ---------------------------------------------------------------------------
-- 2. Retire Strategic Reports and Data Center. They are publication formats,
--    not topics. Any remaining articles or submissions are moved to
--    Geopolitics & International Relations so no row is left without a category.
-- ---------------------------------------------------------------------------

UPDATE "Article"
SET "categoryId" = (
    SELECT id FROM "Category"
    WHERE slug = '/geopolitics-and-international-relations/'
    LIMIT 1
)
WHERE "categoryId" IN (
    SELECT id FROM "Category"
    WHERE slug IN ('/strategic-reports/', 'strategic-reports', '/data-center/', 'data-center')
       OR name IN ('Strategic Reports', 'Data Center')
);

UPDATE "Submission"
SET "categoryId" = (
    SELECT id FROM "Category"
    WHERE slug = '/geopolitics-and-international-relations/'
    LIMIT 1
)
WHERE "categoryId" IN (
    SELECT id FROM "Category"
    WHERE slug IN ('/strategic-reports/', 'strategic-reports', '/data-center/', 'data-center')
       OR name IN ('Strategic Reports', 'Data Center')
);

-- Drop a retired-topic follow when the reader already follows the destination topic.
DELETE FROM "Watchlist" AS retired
WHERE retired."categoryId" IN (
    SELECT id FROM "Category"
    WHERE slug IN ('/strategic-reports/', 'strategic-reports', '/data-center/', 'data-center')
       OR name IN ('Strategic Reports', 'Data Center')
)
AND EXISTS (
    SELECT 1
    FROM "Watchlist" AS existing
    WHERE existing."userId" = retired."userId"
      AND existing."categoryId" = (
          SELECT id FROM "Category"
          WHERE slug = '/geopolitics-and-international-relations/'
          LIMIT 1
      )
      AND existing.region IS NOT DISTINCT FROM retired.region
      AND existing.id <> retired.id
);

UPDATE "Watchlist"
SET "categoryId" = (
    SELECT id FROM "Category"
    WHERE slug = '/geopolitics-and-international-relations/'
    LIMIT 1
)
WHERE "categoryId" IN (
    SELECT id FROM "Category"
    WHERE slug IN ('/strategic-reports/', 'strategic-reports', '/data-center/', 'data-center')
       OR name IN ('Strategic Reports', 'Data Center')
);

UPDATE "Category"
SET "parentId" = NULL
WHERE "parentId" IN (
    SELECT id FROM "Category"
    WHERE slug IN ('/strategic-reports/', 'strategic-reports', '/data-center/', 'data-center')
       OR name IN ('Strategic Reports', 'Data Center')
);

DELETE FROM "Category"
WHERE slug IN ('/strategic-reports/', 'strategic-reports', '/data-center/', 'data-center')
   OR name IN ('Strategic Reports', 'Data Center');

-- ---------------------------------------------------------------------------
-- 3. Point stored navigation links at the new topic URLs, if any exist.
-- ---------------------------------------------------------------------------

UPDATE "NavigationItem" SET href = '/geopolitics-and-international-relations/' WHERE href IN ('/geopolitics/', '/geopolitics');
UPDATE "NavigationItem" SET href = '/global-economy-and-trade/' WHERE href IN ('/global-economy/', '/global-economy');
UPDATE "NavigationItem" SET href = '/conflict-peace-and-security/' WHERE href IN ('/security-and-defense/', '/security-and-defense');
UPDATE "NavigationItem" SET href = '/governance-and-democracy/' WHERE href IN ('/governance-and-politics/', '/governance-and-politics');
UPDATE "NavigationItem" SET href = '/technology-and-ai-policy/' WHERE href IN ('/technology-and-strategic-innovation/', '/technology-and-strategic-innovation');
UPDATE "NavigationItem" SET href = '/energy-climate-and-resources/' WHERE href IN ('/energy-and-resources/', '/energy-and-resources');
UPDATE "NavigationItem" SET href = '/society-migration-and-development/' WHERE href IN ('/society-and-demographics/', '/society-and-demographics');
UPDATE "NavigationItem" SET href = '/crisis-and-humanitarian-affairs/' WHERE href IN ('/intelligence-briefs/', '/intelligence-briefs');
UPDATE "NavigationItem" SET href = '/' WHERE href IN ('/strategic-reports/', '/strategic-reports', '/data-center/', '/data-center');

UPDATE "NavigationItem" SET label = 'Geopolitics & International Relations' WHERE label = 'Geopolitics';
UPDATE "NavigationItem" SET label = 'Global Economy & Trade' WHERE label = 'Global Economy';
UPDATE "NavigationItem" SET label = 'Conflict, Peace & Security' WHERE label = 'Security & Defense';
UPDATE "NavigationItem" SET label = 'Governance & Democracy' WHERE label = 'Governance & Politics';
UPDATE "NavigationItem" SET label = 'Technology & AI Policy' WHERE label = 'Technology & Strategic Innovation';
UPDATE "NavigationItem" SET label = 'Energy, Climate & Resources' WHERE label = 'Energy & Resources';
UPDATE "NavigationItem" SET label = 'Society, Migration & Development' WHERE label = 'Society & Demographics';
UPDATE "NavigationItem" SET label = 'Crisis & Humanitarian Affairs' WHERE label = 'Intelligence Briefs';

-- ---------------------------------------------------------------------------
-- 4. Public page wording. Article bodies are left unchanged.
-- ---------------------------------------------------------------------------

UPDATE "Page"
SET content = REPLACE(content, 'open-source intelligence', 'open-source research')
WHERE content LIKE '%open-source intelligence%';

UPDATE "Page"
SET content = REPLACE(content, '<h2>Our Mission</h2>', '<h2>Our purpose</h2>')
WHERE slug = 'about-us' AND content LIKE '%Our Mission%';

UPDATE "Page"
SET content = REPLACE(
    content,
    'We focus on four core research areas: <strong>Economy</strong>, <strong>Energy</strong>, <strong>Security</strong>, and <strong>Technology</strong>. Our research is presented in structured formats designed for decision-makers, emphasizing clarity and actionable insights.',
    'We publish research on geopolitics and international relations, the global economy and trade, conflict and security, governance, technology policy, energy and climate, society and development, and humanitarian affairs.'
)
WHERE slug = 'about-us';

UPDATE "Page"
SET content = REPLACE(content, 'operational response', 'practical implementation')
WHERE content LIKE '%operational response%';

UPDATE "Page"
SET content = REPLACE(content, 'Editorial Desk', 'editorial team')
WHERE content LIKE '%Editorial Desk%';

UPDATE "Page"
SET content = REPLACE(
    content,
    'Our research is organized across a matrix of 4 core themes (Economy, Energy, Security, Technology) and 6 global regions (GLOBAL, MENA, APAC, EUROPE, AMERICAS, AFRICA).',
    'Our research is organised by topic, including geopolitics, the global economy, conflict and security, governance, technology policy, energy and climate, society and development, and humanitarian affairs. Work may also be grouped by region.'
)
WHERE slug = 'methodology';

UPDATE "Page"
SET content = REPLACE(content, '<strong>Strategic Report (3000-12000w):</strong> Deep-dive geopolitical and economic analysis.', '<strong>Research Report (3000-12000w):</strong> Longer research on a major international or policy question.')
WHERE slug = 'submission-guidelines';

UPDATE "Page"
SET content = REPLACE(content, '<strong>Risk Assessment (1200-2000w):</strong> Evaluation of regional and sectoral volatility.', '<strong>Risk Outlook (1200-2000w):</strong> An assessment of risks, exposure, and likely consequences.')
WHERE slug = 'submission-guidelines';

UPDATE "Page"
SET content = regexp_replace(
    content,
    '<li><strong>Policy Toolkit[^<]*</strong>[^<]*</li>\s*',
    '',
    'g'
)
WHERE slug = 'submission-guidelines';

UPDATE "Page"
SET content = regexp_replace(
    content,
    '<li><strong>News Brief[^<]*</strong>[^<]*</li>',
    '<li><strong>In Brief (400-1500w):</strong> A short note on a recent development.</li>',
    'g'
)
WHERE slug = 'submission-guidelines';

UPDATE "Page"
SET content = regexp_replace(
    content,
    '\s*<li><strong>Current Affairs[^<]*</strong>[^<]*</li>',
    '',
    'g'
)
WHERE slug = 'submission-guidelines';

UPDATE "Page"
SET content = content || '<li><strong>In Brief (400-1500w):</strong> A short note on a recent development.</li>'
WHERE slug = 'submission-guidelines'
  AND content NOT LIKE '%In Brief%';

-- ---------------------------------------------------------------------------
-- 5. Publication formats. Enum values stay in place. Current Affairs rows are
--    stored as News Brief and displayed as "In Brief". Policy Toolkit remains
--    a valid stored value for any existing row, but it is no longer offered
--    in the editor.
-- ---------------------------------------------------------------------------

UPDATE "Article"
SET format = 'NEWS_BRIEF'
WHERE format = 'CURRENT_AFFAIRS';

UPDATE "Submission"
SET format = 'NEWS_BRIEF'
WHERE format = 'CURRENT_AFFAIRS';

COMMIT;

-- Check the result:
-- SELECT name, slug, description, "order", "isVisible" FROM "Category" ORDER BY "order", name;
-- SELECT format, COUNT(*) FROM "Article" GROUP BY format;
