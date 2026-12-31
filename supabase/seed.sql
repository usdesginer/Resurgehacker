-- ResurgeHacker Baseline Configuration (Categories, Default FAQs, Platform Settings)
-- No mock experts, reviews, or quotes are seeded; register real experts from /admin.

insert into public.categories (name, slug, description, scope_notes, icon_name, sort_order) values
  (
    'Web & Database Security',
    'web-database-security',
    'Comprehensive OWASP penetration testing, API hardening, and application vulnerability assessments.',
    'Covers authorised black-box/grey-box web app testing, SQL injection prevention, auth bypass audits, and remediation guidance.',
    'globe-lock',
    1
  ),
  (
    'Network Security',
    'network-security',
    'External and internal network assessments, firewall audits, and zero-trust architecture reviews.',
    'Includes authorised perimeter scanning, segmentation testing, VPN/SSH hardening, and cloud VPC posture reviews.',
    'network',
    2
  ),
  (
    'Mobile App Security',
    'mobile-app-security',
    'iOS and Android security testing covering binary analysis, API transport, and local storage protection.',
    'Covers MASVS compliance audits, reverse-engineering resilience, certificate pinning, and mobile backend security.',
    'smartphone',
    3
  ),
  (
    'Database Access Assessments',
    'database-access',
    'Authorised privilege audits, encryption reviews, and emergency access-path diagnostics for enterprise databases.',
    'Strictly authorised access reviews, least-privilege IAM audits, backup verification, and breach-containment assessments.',
    'database',
    4
  ),
  (
    'Crypto Recovery',
    'crypto-recovery',
    'Blockchain forensics, transaction tracing, and incident documentation for stolen or misrouted digital assets.',
    'On-chain tracing, exchange attribution reports for law enforcement, and smart-contract exploit post-mortems. Never asks for seed phrases.',
    'coins',
    5
  ),
  (
    'Crypto Wallet Recovery',
    'crypto-wallet-recovery',
    'Technical diagnostics and authorised recovery assistance for corrupted wallet files and hardware access issues.',
    'Hardware/software wallet corruption triage, multisig coordination, and zero-trust advisory without exposing private keys.',
    'wallet',
    6
  )
on conflict (slug) do nothing;

insert into public.faq_items (question, answer, sort_order) values
  (
    'Is hiring a cybersecurity expert legal?',
    'Yes. Every engagement on ResurgeHacker requires explicit written authorisation from the system or asset owner, a clearly defined technical scope, and agreed rules of engagement before any testing begins.',
    1
  ),
  (
    'How are experts verified?',
    'Every expert completes government ID verification, credential and certification checks, technical background screening, and ongoing client review monitoring before receiving the Verified badge.',
    2
  ),
  (
    'Can experts access my account without permission?',
    'Never. ResurgeHacker strictly prohibits unsolicited access. We never ask for passwords, private keys, or seed phrases in quote forms, and authorised testing only covers targets you formally approve.',
    3
  ),
  (
    'How does payment work?',
    'After you submit a quote request, the expert reviews your scope and sends a transparent proposal with fixed milestones and deliverables. Payment terms are agreed upfront before work begins.',
    4
  ),
  (
    'How long does a typical engagement take?',
    'Focused assessments or diagnostics typically take 3 to 7 business days. Comprehensive web, mobile, or network penetration tests usually complete within 1 to 3 weeks depending on scope.',
    5
  ),
  (
    'What do I receive after the work is completed?',
    'You receive an executive summary, technical findings ranked by severity, reproducible evidence, and step-by-step remediation recommendations, plus optional re-testing verification.',
    6
  );

insert into public.platform_settings (
  id, logo_url, hero_image_url, trust_image_url, directory_banner_url
) values (
  'default',
  null,
  '/images/hero-cybersecurity.jpg',
  '/images/trust-server-room.jpg',
  '/images/directory-banner.jpg'
)
on conflict (id) do nothing;
