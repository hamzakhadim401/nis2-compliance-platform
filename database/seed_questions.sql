-- Seed NIS2 Compliance Questions
-- Core questions for supplier assessments

INSERT INTO questions (code, category, question_text, question_type, is_critical, risk_weight, nis2_requirement_reference, display_order) VALUES
('NIS2-001', 'access_control', '{"it": "I dipendenti utilizzano password uniche per accedere ai sistemi?", "en": "Do employees use unique passwords to log into systems?"}', 'yes_no', true, 10, 'NIS2 Art. 21(1)(a)', 1),
('NIS2-002', 'access_control', '{"it": "Avete implementato l\'autenticazione a due fattori (2FA) per account privilegiati?", "en": "Have you implemented two-factor authentication (2FA) for privileged accounts?"}', 'yes_no', true, 10, 'NIS2 Art. 21(1)(a)', 2),
('NIS2-003', 'backup', '{"it": "Eseguite backup regolari dei dati critici?", "en": "Do you perform regular backups of critical data?"}', 'yes_no', true, 10, 'NIS2 Art. 21(1)(b)', 3),
('NIS2-004', 'backup', '{"it": "I backup sono archiviati offline o in un sistema separato?", "en": "Are backups stored offline or in a separate system?"}', 'yes_no', true, 8, 'NIS2 Art. 21(1)(b)', 4),
('NIS2-005', 'incident_response', '{"it": "Avete un piano di risposta agli incidenti documentato?", "en": "Do you have a documented incident response plan?"}', 'yes_no', true, 10, 'NIS2 Art. 23', 5),
('NIS2-006', 'incident_response', '{"it": "Avete un team designato per gestire gli incidenti di sicurezza?", "en": "Do you have a designated team to handle security incidents?"}', 'yes_no', false, 7, 'NIS2 Art. 23', 6),
('NIS2-007', 'data_protection', '{"it": "I dati sensibili sono crittografati quando archiviati?", "en": "Are sensitive data encrypted when stored?"}', 'yes_no', true, 9, 'NIS2 Art. 21(1)(c)', 7),
('NIS2-008', 'data_protection', '{"it": "I dati sensibili sono crittografati durante la trasmissione?", "en": "Are sensitive data encrypted during transmission?"}', 'yes_no', true, 9, 'NIS2 Art. 21(1)(c)', 8),
('NIS2-009', 'network_security', '{"it": "Avete un firewall configurato per proteggere la vostra rete?", "en": "Do you have a firewall configured to protect your network?"}', 'yes_no', false, 6, 'NIS2 Art. 21(1)(d)', 9),
('NIS2-010', 'network_security', '{"it": "Monitorate regolarmente la vostra rete per attività sospette?", "en": "Do you regularly monitor your network for suspicious activity?"}', 'yes_no', false, 7, 'NIS2 Art. 21(1)(d)', 10),
('NIS2-011', 'software_updates', '{"it": "Applicate regolarmente aggiornamenti di sicurezza ai vostri sistemi?", "en": "Do you regularly apply security updates to your systems?"}', 'yes_no', true, 8, 'NIS2 Art. 21(1)(e)', 11),
('NIS2-012', 'software_updates', '{"it": "Avete un processo documentato per la gestione delle patch di sicurezza?", "en": "Do you have a documented process for managing security patches?"}', 'yes_no', false, 6, 'NIS2 Art. 21(1)(e)', 12),
('NIS2-013', 'employee_training', '{"it": "Fornite formazione sulla sicurezza informatica ai dipendenti?", "en": "Do you provide cybersecurity training to employees?"}', 'yes_no', false, 5, 'NIS2 Art. 20', 13),
('NIS2-014', 'employee_training', '{"it": "Quanto spesso viene fornita la formazione? (mensile, trimestrale, annuale)", "en": "How often is training provided? (monthly, quarterly, annually)"}', 'multiple_choice', false, 4, 'NIS2 Art. 20', 14),
('NIS2-015', 'vendor_management', '{"it": "Valutate la sicurezza informatica dei vostri fornitori prima di collaborare?", "en": "Do you assess the cybersecurity of your vendors before working with them?"}', 'yes_no', false, 6, 'NIS2 Art. 21(2)', 15),
('NIS2-016', 'business_continuity', '{"it": "Avete un piano di continuità operativa?", "en": "Do you have a business continuity plan?"}', 'yes_no', false, 7, 'NIS2 Art. 21(1)(f)', 16),
('NIS2-017', 'logging', '{"it": "Mantenete log delle attività di sicurezza?", "en": "Do you maintain logs of security activities?"}', 'yes_no', false, 5, 'NIS2 Art. 21(1)(g)', 17),
('NIS2-018', 'logging', '{"it": "I log sono conservati per almeno 12 mesi?", "en": "Are logs retained for at least 12 months?"}', 'yes_no', false, 4, 'NIS2 Art. 21(1)(g)', 18),
('NIS2-019', 'physical_security', '{"it": "I server e le apparecchiature critiche sono protetti fisicamente?", "en": "Are servers and critical equipment physically secured?"}', 'yes_no', false, 5, 'NIS2 Art. 21(1)(h)', 19),
('NIS2-020', 'compliance', '{"it": "Siete conformi al GDPR per la protezione dei dati?", "en": "Are you GDPR compliant for data protection?"}', 'yes_no', false, 6, 'NIS2 Art. 21(1)(i)', 20);

-- Update display_order to match the order above
UPDATE questions SET display_order = 1 WHERE code = 'NIS2-001';
UPDATE questions SET display_order = 2 WHERE code = 'NIS2-002';
UPDATE questions SET display_order = 3 WHERE code = 'NIS2-003';
UPDATE questions SET display_order = 4 WHERE code = 'NIS2-004';
UPDATE questions SET display_order = 5 WHERE code = 'NIS2-005';
UPDATE questions SET display_order = 6 WHERE code = 'NIS2-006';
UPDATE questions SET display_order = 7 WHERE code = 'NIS2-007';
UPDATE questions SET display_order = 8 WHERE code = 'NIS2-008';
UPDATE questions SET display_order = 9 WHERE code = 'NIS2-009';
UPDATE questions SET display_order = 10 WHERE code = 'NIS2-010';
UPDATE questions SET display_order = 11 WHERE code = 'NIS2-011';
UPDATE questions SET display_order = 12 WHERE code = 'NIS2-012';
UPDATE questions SET display_order = 13 WHERE code = 'NIS2-013';
UPDATE questions SET display_order = 14 WHERE code = 'NIS2-014';
UPDATE questions SET display_order = 15 WHERE code = 'NIS2-015';
UPDATE questions SET display_order = 16 WHERE code = 'NIS2-016';
UPDATE questions SET display_order = 17 WHERE code = 'NIS2-017';
UPDATE questions SET display_order = 18 WHERE code = 'NIS2-018';
UPDATE questions SET display_order = 19 WHERE code = 'NIS2-019';
UPDATE questions SET display_order = 20 WHERE code = 'NIS2-020';

