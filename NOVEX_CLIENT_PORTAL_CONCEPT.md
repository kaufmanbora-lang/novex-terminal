# Novex Data Hub — база данных и компьютерный кабинет

Статус: реализован компьютерный демонстрационный контур. В проекте созданы 14 таблиц `portal_*` для D1, идемпотентное демонстрационное API `/api/portal-demo` и отдельный интерфейс `/portal`. Реальные клиентские аккаунты и промышленная авторизация пока не включены; открытый контур использует только обезличенные демонстрационные данные.

Компьютерный интерфейс показывает две роли одной базы: операционную систему Novex Terminal и отфильтрованный кабинет отдельного клиента. Главный рабочий экран построен как CRM/база данных с таблицей партий, поиском, фильтрами, карточкой записи, этапами, сроками, финансами, документами, журналом событий и наглядной схемой связей D1/R2.

## 1. Идея продукта

`Novex Client Portal` — защищённая часть сайта, в которой каждая компания видит только собственные:

- заявки на перевалку, хранение и логистику;
- партии зерна и фактический объём;
- этапы выполнения, плановые сроки, прогноз и задержки;
- коммерческие предложения, тарифы и окончательные начисления;
- договоры, счета, оплаты и задолженность;
- сертификаты, накладные, акты и другие документы;
- уведомления и полную хронологию событий.

В первой версии сотрудники Novex Terminal вносят данные через административную панель, а клиент просматривает их в своём кабинете. Позже клиент сможет создавать заявки, согласовывать предложения, загружать документы и бронировать временные окна.

## 2. Совместимость с действующим сайтом

У проекта уже подключены:

- **D1** — для структурированных данных;
- **R2** — для файлов и документов.

Новые таблицы следует создавать с префиксом `portal_`, чтобы они не конфликтовали с существующими `site_content` и `site_pages`.

```text
Действующий публичный сайт
        │
        ├── site_content / site_pages
        │
        └── Novex Client Portal
              ├── D1: клиенты, партии, сроки, цены и события
              └── R2: договоры, счета, сертификаты и акты
```

## 3. Главная схема связей

```mermaid
erDiagram
    PORTAL_CLIENTS ||--o{ PORTAL_MEMBERSHIPS : has
    PORTAL_USERS ||--o{ PORTAL_MEMBERSHIPS : belongs_to
    PORTAL_CLIENTS ||--o{ PORTAL_CONTRACTS : signs
    PORTAL_CONTRACTS ||--o{ PORTAL_CONTRACT_RATES : contains
    PORTAL_CLIENTS ||--o{ PORTAL_SERVICE_REQUESTS : creates
    PORTAL_SERVICE_REQUESTS ||--o{ PORTAL_CARGO_LOTS : contains
    PORTAL_SERVICE_REQUESTS ||--o{ PORTAL_PRICE_QUOTES : receives
    PORTAL_PRICE_QUOTES ||--o{ PORTAL_QUOTE_LINES : contains
    PORTAL_CARGO_LOTS ||--o{ PORTAL_LOT_STAGES : progresses_through
    PORTAL_CARGO_LOTS ||--o{ PORTAL_QUALITY_TESTS : measured_by
    PORTAL_CARGO_LOTS ||--o{ PORTAL_ACTIVITY_EVENTS : produces
    PORTAL_CLIENTS ||--o{ PORTAL_INVOICES : billed
    PORTAL_INVOICES ||--o{ PORTAL_INVOICE_LINES : contains
    PORTAL_PAYMENTS ||--o{ PORTAL_PAYMENT_ALLOCATIONS : allocates
    PORTAL_INVOICES ||--o{ PORTAL_PAYMENT_ALLOCATIONS : receives
    PORTAL_CLIENTS ||--o{ PORTAL_DOCUMENTS : owns
    PORTAL_DOCUMENTS ||--o{ PORTAL_DOCUMENT_VERSIONS : versions
    PORTAL_USERS ||--o{ PORTAL_NOTIFICATIONS : receives
    PORTAL_NOTIFICATIONS ||--o{ PORTAL_NOTIFICATION_DELIVERIES : sends
```

## 4. Общие правила хранения

- ID: `TEXT`, UUIDv7 или ULID.
- Дата и время: `TEXT`, UTC, ISO 8601.
- Вес: `INTEGER` в килограммах, а не дробное число тонн.
- Деньги: `INTEGER` в минимальных единицах валюты, например в центах.
- Валюта: `UAH`, `USD` или `EUR`.
- Процент НДС: целое число в базисных пунктах, например `2000` = 20%.
- В каждой клиентской бизнес-таблице обязательно хранится `client_id`.
- Важные записи имеют `version`, `created_at`, `updated_at` и при необходимости `archived_at`.
- Публичные комментарии и внутренние заметки хранятся в разных полях.
- Принятые цены и завершённые события не переписываются — создаётся новая версия или отдельная корректировка.
- Файлы находятся в R2; D1 хранит владельца, тип, размер, контрольную сумму и закрытый `r2_key`.

## 5. Пользователи, компании и роли

### `portal_clients`

Компания-клиент.

Ключевые поля:

- `id`;
- `legal_name`, `display_name`;
- `edrpou`, `vat_number`;
- `billing_email`, `phone`, `legal_address`;
- `status`: `lead`, `active`, `suspended`, `archived`;
- `account_manager_user_id`;
- `created_at`, `updated_at`, `archived_at`.

Индексы:

- `UNIQUE(edrpou)`;
- `(status)`;
- `(account_manager_user_id)`.

### `portal_users`

Клиенты и сотрудники Novex Terminal.

Ключевые поля:

- `id`;
- `auth_issuer`, `auth_subject`;
- `full_name`, `email`, `phone`;
- `user_type`: `client` или `staff`;
- `locale`: `uk` или `en`;
- `status`: `invited`, `active`, `suspended`, `blocked`;
- `last_login_at`, `created_at`, `updated_at`.

Пароли в этой таблице не хранятся. Конкретный способ входа внешних клиентов необходимо утвердить перед реализацией.

### `portal_memberships`

Связывает пользователя с компанией.

Поля:

- `client_id`, `user_id`;
- `role`;
- `status`;
- `invited_by_user_id`, `invited_at`, `accepted_at`.

Первичный ключ: `(client_id, user_id)`.

Клиентские роли:

- `client_admin` — пользователи и все данные своей компании;
- `client_operator` — заявки, партии и документы;
- `client_finance` — цены, счета и оплаты;
- `client_viewer` — только просмотр.

Роли Novex Terminal:

- `platform_admin`;
- `operations_manager`;
- `commercial_finance`;
- `document_controller`;
- `account_manager`;
- `auditor`.

## 6. Договоры и тарифы

### `portal_contracts`

- `id`, `client_id`;
- `contract_number`, `title`;
- `currency`, `payment_terms_days`, `credit_limit_minor`;
- `signed_at`, `valid_from`, `valid_to`;
- `status`: `draft`, `pending_signature`, `active`, `suspended`, `expired`, `terminated`.

### `portal_contract_rates`

Тарифы конкретного договора:

- `contract_id`;
- `service_code`, `service_name`;
- `charging_unit`: `ton`, `ton_day`, `truck`, `wagon`, `vessel`, `document`, `fixed`;
- `unit_price_minor`, `currency`, `vat_rate_bps`;
- `minimum_quantity`, `valid_from`, `valid_to`, `is_active`.

Изменение тарифа создаёт новую строку с новым периодом действия, а не переписывает старую цену.

## 7. Заявки и партии зерна

### `portal_service_requests`

Коммерческая заявка клиента.

Ключевые поля:

- `id`, `client_id`, `contract_id`;
- `request_number`, `created_by_user_id`;
- `service_type`: `transshipment`, `storage`, `truck_delivery`, `rail_delivery`, `ship_loading`, `customs`;
- `cargo_type`, `planned_weight_kg`;
- `origin`, `destination`, `transport_type`;
- `desired_start_at`, `desired_finish_at`;
- `client_notes`, `internal_notes`;
- `status`, `submitted_at`, `approved_at`;
- `version`, `created_at`, `updated_at`.

Статусы:

```text
draft → submitted → under_review → quoted → approved → in_progress → completed
                     └──────────── rejected / on_hold / cancelled
```

### `portal_cargo_lots`

Отдельная партия зерна внутри заявки.

- `id`, `client_id`, `request_id`;
- `lot_number`;
- `crop_type`, `crop_grade`, `harvest_year`, `country_of_origin`;
- `planned_weight_kg`, `received_weight_kg`, `shipped_weight_kg`;
- `warehouse_location`, `vessel_name`;
- `planned_start_at`, `planned_finish_at`, `forecast_finish_at`;
- `status`, `created_at`, `updated_at`.

Статусы партии:

`planned`, `awaiting_arrival`, `receiving`, `quality_check`, `stored`, `ready_for_loading`, `loading`, `shipped`, `completed`, `blocked`, `cancelled`.

## 8. Этапы, сроки и задержки

### `portal_stage_templates`

Настраиваемые шаблоны процессов для автомобильной, железнодорожной и судовой логистики.

- `code`, `name`;
- `service_type`;
- `default_sequence`, `default_sla_hours`;
- `is_active`.

Базовый шаблон:

1. Заявку отримано.
2. Обсяг і тариф погоджено.
3. Вікно термінала заброньовано.
4. Транспорт прибув.
5. Зважування та лабораторія.
6. Зерно прийнято.
7. Зберігання.
8. Підготовка до завантаження.
9. Завантаження на судно.
10. Документи оформлено.
11. Партію завершено.

### `portal_lot_stages`

Фактические этапы конкретной партии.

- `lot_id`, `template_id`, `sequence`, `name`;
- `status`, `progress_percent`;
- `planned_start_at`, `planned_finish_at`;
- `forecast_finish_at`;
- `actual_start_at`, `actual_finish_at`;
- `responsible_user_id`;
- `delay_reason`;
- `client_comment`, `internal_comment`;
- `version`, `updated_at`.

Статусы этапа:

- `not_started`;
- `scheduled`;
- `in_progress`;
- `delayed`;
- `blocked`;
- `completed`;
- `skipped`;
- `cancelled`.

### `portal_deadline_changes`

Неизменяемая история переноса сроков:

- `stage_id`;
- `changed_by_user_id`;
- `old_finish_at`, `new_finish_at`;
- `reason`, `created_at`.

Клиент видит новую дату и публичную причину переноса. Внутренний комментарий остаётся доступным только сотрудникам Novex Terminal.

## 9. Качество и фактические показатели

### `portal_quality_tests`

- `lot_id`;
- `sampled_at`, `tested_at`;
- `moisture_bps`, `impurity_bps`, `protein_bps`;
- `test_result`: `pending`, `passed`, `conditional`, `failed`;
- `laboratory_name`, `certificate_document_id`;
- `client_comment`, `internal_comment`.

Дополнительные показатели можно хранить отдельными строками в `portal_quality_measurements`, а не добавлять новую колонку для каждого возможного теста.

## 10. Цены и коммерческие предложения

### `portal_price_quotes`

- `id`, `client_id`, `request_id`, `contract_id`;
- `quote_number`, `revision`;
- `currency`, `subtotal_minor`, `discount_minor`, `vat_minor`, `total_minor`;
- `valid_until`;
- `status`: `draft`, `issued`, `viewed`, `accepted`, `rejected`, `expired`, `superseded`;
- `issued_at`, `accepted_at`, `accepted_by_user_id`.

### `portal_quote_lines`

- `quote_id`;
- `service_code`, `description`, `charging_unit`;
- `quantity_milliunits`;
- `unit_price_minor`, `discount_minor`, `vat_rate_bps`, `line_total_minor`;
- `sort_order`.

Цены показываются в четырёх чётко разделённых состояниях:

1. **Предварительная оценка** — не является счётом.
2. **Коммерческое предложение** — действует до указанной даты.
3. **Фактические начисления** — рассчитаны по реальному весу и сроку хранения.
4. **Счёт** — окончательный финансовый документ.

Принятое коммерческое предложение блокируется. Любая правка создаёт новую ревизию.

## 11. Счета и платежи

### `portal_invoices` и `portal_invoice_lines`

Счёт хранит клиента, договор, заявку, номер, валюту, итог, дату выставления, срок оплаты и статус.

Статусы:

`draft`, `issued`, `partially_paid`, `paid`, `overdue`, `cancelled`, `refunded`.

### `portal_payments`

- `client_id`, `amount_minor`, `currency`;
- `bank_reference`, `payer_name`, `paid_at`;
- `status`: `pending`, `confirmed`, `failed`, `reversed`, `refunded`.

### `portal_payment_allocations`

Связывает один платёж с одним или несколькими счетами и хранит сумму, направленную на каждый счёт.

## 12. Документы

### `portal_documents`

Логический документ:

- `id`, `client_id`;
- `document_type`;
- `title`, `visibility`, `status`;
- `valid_from`, `valid_until`;
- `created_by_user_id`, `created_at`, `updated_at`.

Типы:

`contract`, `invoice`, `certificate`, `quality_report`, `customs_declaration`, `bill_of_lading`, `weight_ticket`, `delivery_note`, `act`, `other`.

### `portal_document_versions`

- `document_id`, `version_number`;
- `file_name`, `mime_type`, `size_bytes`;
- закрытый `r2_key`;
- `checksum_sha256`;
- `scan_status`;
- `uploaded_by_user_id`, `created_at`.

Документы связываются с договорами, заявками, партиями, этапами и счетами через отдельные таблицы связей. Клиентские документы нельзя отдавать через публичный маршрут изображений сайта.

## 13. События и уведомления

### `portal_activity_events`

Неизменяемая хронология:

- `client_id`, `event_type`, `actor_user_id`;
- ссылки на заявку, партию, этап, договор или счёт;
- `message`, `metadata_json`;
- `visible_to_client`;
- `created_at`.

Примеры событий:

- заявка создана;
- предложение отправлено или принято;
- транспорт прибыл;
- лаборатория завершена;
- срок перенесён;
- этап завершён;
- счёт выставлен;
- платёж получен;
- документ загружен.

### `portal_notifications`

Уведомление внутри кабинета:

- `user_id`, `client_id`, `event_id`;
- `title`, `body`, `action_url`;
- `read_at`, `created_at`.

### `portal_notification_deliveries`

Доставка по каналам:

- `channel`: `in_app`, `email`, `telegram`, `sms`, `push`;
- `destination`;
- `status`: `queued`, `sending`, `sent`, `delivered`, `failed`;
- `attempt_count`, `last_error`, `sent_at`, `delivered_at`.

## 14. Аудит и защита

### `portal_audit_events`

Серверный журнал критических действий:

- кто выполнил действие;
- от имени какой компании и роли;
- действие и объект;
- значения до и после изменения;
- IP/request ID;
- дата и время.

Основные правила:

1. Сервер получает `client_id` из подтверждённой сессии и членства, а не из произвольного параметра браузера.
2. Запрос партии выглядит как `WHERE id = ? AND client_id = ?`.
3. Клиент не получает `internal_notes` и скрытые события.
4. Финансовые данные доступны только разрешённым ролям.
5. Расчёты выполняются сервером, а не браузером.
6. Документы выдаются отдельным защищённым маршрутом после проверки компании и роли.
7. Любое изменение цены, срока, статуса или документа записывается в аудит.
8. Критические операции имеют `idempotency_key`, чтобы повторный запрос не создал дубль.
9. Для реальной эксплуатации нужны резервные копии D1, версионирование R2 и проверка восстановления.

Один общий пароль действующей админки нельзя использовать как авторизацию клиентского портала. Перед реализацией необходимо выбрать поддерживаемый способ входа внешних клиентов, подтвердить email, сессии, восстановление доступа и MFA для администраторов.

## 15. Индексы, необходимые для скорости

- `portal_memberships(user_id, status)`;
- `portal_service_requests(client_id, status, created_at)`;
- `portal_cargo_lots(client_id, status, updated_at)`;
- `portal_lot_stages(lot_id, sequence)`;
- `portal_lot_stages(client_id, status, planned_finish_at)`;
- `portal_activity_events(client_id, created_at)`;
- `portal_price_quotes(request_id, revision)`;
- `portal_invoices(client_id, status, due_at)`;
- `portal_notifications(user_id, read_at, created_at)`;
- `portal_document_versions(document_id, version_number)`;
- уникальные номера заявок, партий, предложений, договоров и счетов в пределах клиента.

## 16. Представления для личного кабинета

- `v_portal_dashboard` — активные партии, ближайшие сроки, задержки и задолженность;
- `v_request_progress` — текущий этап, процент выполнения и прогноз;
- `v_lot_summary` — плановый, принятый и отгруженный вес;
- `v_upcoming_deadlines` — этапы, срок которых скоро наступит;
- `v_client_balance` — выставлено, оплачено, остаток и просроченная сумма.

## 17. Пример карточки партии

**Партія № NT-2026-0048**

| Поле | Значение |
|---|---|
| Клиент | ТОВ «AgroTrade» |
| Договор | NT-248/26 |
| Культура | Пшениця 3 класу |
| Плановый объём | 5 000 т |
| Принято | 4 862 т |
| Текущий этап | Зберігання |
| Прогресс | 62% |
| Состояние | За планом |
| Окно загрузки | 23–24 серпня 2026 року |
| Следующее событие | Підготовка до завантаження, 22 серпня |

Этапы:

| Этап | План | Факт | Статус |
|---|---|---|---|
| Заявка | 1 августа | 1 августа | Выполнено |
| Договор | до 3 августа | 2 августа | Выполнено |
| Приём транспорта | 10–14 августа | 11–13 августа | Выполнено |
| Лаборатория | 13 августа | 13 августа | Выполнено |
| Хранение | 14–22 августа | продолжается | По плану |
| Загрузка | 23–24 августа | — | Запланировано |
| Закрытие документов | до 25 августа | — | Ожидается |

Пример предварительного расчёта без НДС:

- перевалка: 4 862 т × $7,80 = $37 923,60;
- хранение: 4 862 т × 8 дней × $0,12 = $4 667,52;
- лаборатория: $240;
- документы: $350;
- всего: $43 181,12;
- аванс: $20 000;
- остаток: $23 181,12.

## 18. Экраны личного кабинета

1. **Огляд** — активные партии, объём, ближайший срок, сумма к оплате и предупреждения.
2. **Мої заявки** — создание и статусы коммерческих заявок.
3. **Мої партії** — поиск, фильтры и прогресс каждой партии.
4. **Сторінка партії** — этапы, сроки, качество, цена, документы и события.
5. **Фінанси** — предложения, счета, оплаты и остаток.
6. **Документи** — версии, подпись, срок действия и скачивание.
7. **Сповіщення** — события и настройка email/Telegram/SMS.
8. **Компанія та користувачі** — реквизиты, сотрудники и роли.

## 19. Этапы реализации

### MVP

- защищённый вход;
- компании, пользователи и роли;
- список и карточка партии;
- этапы, плановые и фактические сроки;
- предварительная и фактическая стоимость;
- документы для скачивания;
- уведомления внутри кабинета и на email;
- админская панель для ручного обновления;
- журнал изменений;
- мобильная версия.

### Версия 2

- клиент самостоятельно создаёт заявки;
- предложения с версиями и подтверждением;
- счета, платежи и задолженность;
- Telegram/SMS;
- загрузка документов клиентом;
- календарь и бронирование времени.

### Digital Terminal

- интеграция с весовой и лабораторией;
- получение данных из CRM, бухгалтерии и терминальной системы;
- информация о судах и ETA/ETD;
- GPS и цифровые пропуска;
- электронная подпись;
- карта транспорта;
- прогноз задержек и загрузки терминала;
- аналитика оборота, простоев и рентабельности.

## 20. Что нужно согласовать перед разработкой

1. Кто и каким способом входит в кабинет.
2. Список клиентских и внутренних ролей.
3. Точные этапы для каждого типа логистики.
4. Источник данных: ручной ввод, CRM, бухгалтерия, весовая или API.
5. Правила тарифов, валют, НДС, скидок и пересчётов.
6. Типы документов, сроки хранения и необходимость КЭП.
7. Кто может менять сроки и что видит клиент при задержке.
8. Каналы уведомлений и события, которые их запускают.
9. Нужно ли онлайн-бронирование ресурсов терминала.
10. Политика резервных копий и срок хранения журнала аудита.

После согласования этих пунктов концепт можно превратить в Drizzle-схему, D1-миграцию, защищённые API и интерфейс личного кабинета.
