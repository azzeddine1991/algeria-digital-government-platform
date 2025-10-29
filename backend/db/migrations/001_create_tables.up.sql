CREATE TABLE institutions (
  id BIGSERIAL PRIMARY KEY,
  name_ar TEXT NOT NULL,
  name_fr TEXT NOT NULL,
  description_ar TEXT NOT NULL,
  description_fr TEXT NOT NULL,
  category TEXT NOT NULL,
  logo_url TEXT,
  address TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT NOT NULL,
  website TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE services (
  id BIGSERIAL PRIMARY KEY,
  institution_id BIGINT NOT NULL REFERENCES institutions(id) ON DELETE CASCADE,
  name_ar TEXT NOT NULL,
  name_fr TEXT NOT NULL,
  description_ar TEXT NOT NULL,
  description_fr TEXT NOT NULL,
  required_documents TEXT[] NOT NULL,
  processing_time TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE requests (
  id BIGSERIAL PRIMARY KEY,
  institution_id BIGINT NOT NULL REFERENCES institutions(id) ON DELETE CASCADE,
  service_id BIGINT NOT NULL REFERENCES services(id) ON DELETE CASCADE,
  citizen_name TEXT NOT NULL,
  citizen_email TEXT NOT NULL,
  citizen_phone TEXT NOT NULL,
  national_id TEXT NOT NULL,
  description TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  tracking_number TEXT NOT NULL UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE request_updates (
  id BIGSERIAL PRIMARY KEY,
  request_id BIGINT NOT NULL REFERENCES requests(id) ON DELETE CASCADE,
  status TEXT NOT NULL,
  comment TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO institutions (name_ar, name_fr, description_ar, description_fr, category, address, phone, email, website) VALUES
('وزارة الداخلية والجماعات المحلية', 'Ministère de l''Intérieur', 'إدارة الشؤون الداخلية والأمنية والجماعات المحلية', 'Gestion des affaires intérieures et sécuritaires', 'حكومة', 'الجزائر العاصمة', '+213 21 73 23 40', 'contact@interieur.gov.dz', 'https://www.interieur.gov.dz'),
('وزارة العدل', 'Ministère de la Justice', 'الإشراف على المحاكم والنيابات العامة', 'Supervision des tribunaux et parquets', 'حكومة', 'الجزائر العاصمة', '+213 21 73 25 20', 'contact@mjustice.dz', 'https://www.mjustice.dz'),
('وزارة الصحة', 'Ministère de la Santé', 'إدارة القطاع الصحي العام', 'Gestion du secteur de la santé publique', 'حكومة', 'الجزائر العاصمة', '+213 21 65 50 50', 'contact@sante.gov.dz', 'https://www.sante.gov.dz'),
('وزارة التربية الوطنية', 'Ministère de l''Éducation Nationale', 'الإشراف على التعليم الابتدائي والمتوسط والثانوي', 'Supervision de l''enseignement primaire, moyen et secondaire', 'تعليم', 'الجزائر العاصمة', '+213 21 60 67 71', 'contact@education.gov.dz', 'https://www.education.gov.dz'),
('وزارة التعليم العالي', 'Ministère de l''Enseignement Supérieur', 'الإشراف على الجامعات والبحث العلمي', 'Supervision des universités et de la recherche scientifique', 'تعليم', 'الجزائر العاصمة', '+213 21 23 00 00', 'contact@mesrs.dz', 'https://www.mesrs.dz'),
('بريد الجزائر', 'Algérie Poste', 'خدمات البريد والخدمات المالية', 'Services postaux et financiers', 'خدمات', 'الجزائر العاصمة', '+213 21 73 72 00', 'contact@poste.dz', 'https://www.poste.dz'),
('الصندوق الوطني للضمان الاجتماعي', 'CNAS', 'التأمين الاجتماعي للعمال الأجراء', 'Assurance sociale des travailleurs salariés', 'ضمان اجتماعي', 'الجزائر العاصمة', '+213 21 23 93 93', 'contact@cnas.dz', 'https://www.cnas.dz'),
('الوكالة الوطنية للتشغيل', 'ANEM', 'دعم التشغيل والبحث عن عمل', 'Soutien à l''emploi et recherche d''emploi', 'توظيف', 'الجزائر العاصمة', '+213 21 23 10 10', 'contact@anem.dz', 'https://www.anem.dz');

INSERT INTO services (institution_id, name_ar, name_fr, description_ar, description_fr, required_documents, processing_time) VALUES
(1, 'استخراج بطاقة التعريف الوطنية', 'Carte d''identité nationale', 'طلب أو تجديد بطاقة التعريف الوطنية الإلكترونية', 'Demande ou renouvellement de la carte d''identité nationale', ARRAY['شهادة ميلاد', 'صورتان شمسيتان', 'إثبات الإقامة'], '15 يوم عمل'),
(1, 'استخراج جواز السفر', 'Passeport biométrique', 'طلب جواز السفر البيومتري', 'Demande de passeport biométrique', ARRAY['بطاقة تعريف وطنية', '4 صور شمسية', 'إثبات دفع الرسوم'], '30 يوم عمل'),
(2, 'استخراج صحيفة السوابق العدلية', 'Casier judiciaire', 'طلب مستخرج صحيفة السوابق العدلية', 'Demande d''extrait de casier judiciaire', ARRAY['بطاقة تعريف وطنية', 'صورة شمسية'], '3 أيام عمل'),
(3, 'الحصول على بطاقة شفاء', 'Carte Chifa', 'طلب بطاقة الضمان الاجتماعي', 'Demande de carte d''assurance sociale', ARRAY['بطاقة تعريف', 'شهادة عمل'], '7 أيام عمل'),
(6, 'فتح حساب بريدي', 'Compte postal', 'فتح حساب بريدي جديد', 'Ouverture d''un compte postal', ARRAY['بطاقة تعريف', 'صورة شمسية', 'إثبات إقامة'], 'فوري'),
(7, 'طلب التعويض الصحي', 'Remboursement médical', 'طلب التعويض عن المصاريف الطبية', 'Demande de remboursement de frais médicaux', ARRAY['فواتير طبية', 'وصفة طبية', 'بطاقة شفاء'], '15 يوم عمل'),
(8, 'التسجيل كطالب عمل', 'Inscription demandeur d''emploi', 'التسجيل في الوكالة الوطنية للتشغيل', 'Inscription à l''ANEM', ARRAY['بطاقة تعريف', 'الشهادات الدراسية', 'سيرة ذاتية'], 'فوري');
