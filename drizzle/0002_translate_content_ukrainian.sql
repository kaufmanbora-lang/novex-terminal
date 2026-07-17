-- Custom SQL migration file, put your code below! --
UPDATE `site_content`
SET `value` = 'Перевалка зерна через порт Чорноморськ',
    `updated_at` = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
WHERE `key` = 'text:hero-title-v2';
--> statement-breakpoint
UPDATE `site_content`
SET `value` = 'Збільшення швидкості завантаження суден',
    `updated_at` = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
WHERE `key` = 'text:news-v2-5';
--> statement-breakpoint
UPDATE `site_pages`
SET `category` = CASE `category`
  WHEN 'Материалы' THEN 'Матеріали'
  WHEN 'Новости терминала' THEN 'Новини термінала'
  WHEN 'Услуги' THEN 'Послуги'
  WHEN 'О компании' THEN 'Про компанію'
  ELSE `category`
END,
`updated_at` = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
WHERE `category` IN ('Материалы', 'Новости терминала', 'Услуги', 'О компании');
