# Portfolio · mainstarkov

API на Go, Telegram-боты и небольшие инструменты на Go, Python, Node.js и Rust.

**[Открыть сайт портфолио](https://mainstarkov.github.io/portfolio/)** · [Попробовать примеры API](https://mainstarkov.github.io/portfolio/#lab) · [Весь каталог](https://mainstarkov.github.io/portfolio/#projects)

<picture>
  <source media="(prefers-reduced-motion: reduce)" srcset="assets/hedgehog-forest-cycle.png">
  <img src="assets/hedgehog-forest-cycle.gif" alt="mainstarkov — рыжий пиксельный ёжик идёт по лесу утром и ночью и собирает грибы в корзинку. Go, Python, Node.js и Rust." width="960">
</picture>

## Telegram Preview

[Открыть браузерный чат](https://mainstarkov.github.io/telegram-preview/) · [Исходники](https://github.com/mainstarkov/telegram-preview).

В карточках каталога кнопка «Попробовать» открывает интерактивный пример. Для Telegram-ботов доступен чат, для утилит и API — браузерное демо на тестовых данных.

## RepoMap

[RepoMap](projects/go/repomap) читает папку Git и рисует переходы сайта, маршруты Go API, команды и кнопки Telegram-бота. Отчёт открывается локально в браузере.

**[Посмотреть интерактивную карту](https://mainstarkov.github.io/portfolio/repomap/)**

## Бэкенд на Go

| Сервис | Что делает | Локальный адрес | Демо |
| :--- | :--- | :--- | :--- |
| [Ссылки с TTL](projects/go/go-expiring-links) | Выдаёт короткую ссылку и перенаправляет до окончания срока | `http://127.0.0.1:8081` | [Запрос и ответ](https://mainstarkov.github.io/portfolio/go-expiring-links/) |
| [Очередь задач](projects/go/go-job-queue) | Выполняет задачи в фоновом воркере и выдаёт результат по ID | `http://127.0.0.1:8083` | [Запрос и ответ](https://mainstarkov.github.io/portfolio/go-job-queue/) |
| [Приём событий](projects/go/go-event-inbox) | Ведёт журнал событий, распознаёт повторы и конфликты | `http://127.0.0.1:8084` | [Запрос и ответ](https://mainstarkov.github.io/portfolio/go-event-inbox/) |
| [Бронирование комнат](projects/go/go-room-booking) | Бронирует комнату на интервал и отклоняет пересекающиеся заявки. | `http://127.0.0.1:8085` | [Инструкция](https://mainstarkov.github.io/portfolio/go-room-booking/) |
| [Складской учёт](projects/go/go-stock-counter) | Принимает поступления и списания товара и защищает остаток от ухода в минус. | `http://127.0.0.1:8086` | [Инструкция](https://mainstarkov.github.io/portfolio/go-stock-counter/) |
| [Голосование](projects/go/go-choice-poll) | Принимает один голос от участника и показывает результаты по вариантам. | `http://127.0.0.1:8087` | [Инструкция](https://mainstarkov.github.io/portfolio/go-choice-poll/) |
| [Объединение интервалов](projects/go/go-slot-merge) | Сортирует интервалы и объединяет пересечения и соседние отрезки. | `http://127.0.0.1:8088` | [Инструкция](https://mainstarkov.github.io/portfolio/go-slot-merge/) |
| [Проверка CSV](projects/go/go-csv-audit) | Проверяет заголовки CSV и показывает номера записей с неверным числом колонок. | `http://127.0.0.1:8089` | [Инструкция](https://mainstarkov.github.io/portfolio/go-csv-audit/) |
| [Калькулятор доставки](projects/go/go-delivery-quote) | Считает стоимость и срок доставки по учебным тарифам с учётом веса. | `http://127.0.0.1:8091` | [Инструкция](https://mainstarkov.github.io/portfolio/go-delivery-quote/) · [Демо](https://mainstarkov.github.io/portfolio/play/?project=go-delivery-quote) |
| [Расписание повторов](projects/go/go-retry-schedule) | Строит расписание повторных попыток с удвоением паузы и заданным пределом. | `http://127.0.0.1:8092` | [Инструкция](https://mainstarkov.github.io/portfolio/go-retry-schedule/) · [Демо](https://mainstarkov.github.io/portfolio/play/?project=go-retry-schedule) |
| [Сравнение JSON](projects/go/go-json-diff) | Сравнивает два JSON-документа и находит добавленные, удалённые и изменённые значения. | `http://127.0.0.1:8093` | [Инструкция](https://mainstarkov.github.io/portfolio/go-json-diff/) · [Демо](https://mainstarkov.github.io/portfolio/play/?project=go-json-diff) |
| [Удаление колонок CSV](projects/go/go-csv-redact) | Удаляет выбранные столбцы перед передачей или публикацией CSV. | `http://127.0.0.1:8094` | [Инструкция](https://mainstarkov.github.io/portfolio/go-csv-redact/) · [Демо](https://mainstarkov.github.io/portfolio/play/?project=go-csv-redact) |
| [Сверка списков](projects/go/go-list-reconcile) | Сравнивает две выгрузки идентификаторов и показывает пропавшие, добавленные и совпавшие записи. | `http://127.0.0.1:8095` | [Инструкция](https://mainstarkov.github.io/portfolio/go-list-reconcile/) · [Демо](https://mainstarkov.github.io/portfolio/play/?project=go-list-reconcile) |
| [Очистка ссылок](projects/go/go-link-cleaner) | Удаляет UTM и известные рекламные метки из списка HTTP(S)-ссылок. | `http://127.0.0.1:8096` | [Инструкция](https://mainstarkov.github.io/portfolio/go-link-cleaner/) · [Демо](https://mainstarkov.github.io/portfolio/play/?project=go-link-cleaner) |

Для запуска сервиса перейдите в его папку и выполните `go run .` (Go 1.22+). Примеры `curl` находятся в README каждого сервиса.

## Скачать и запустить проект

В [разделе запуска](https://mainstarkov.github.io/portfolio/start.html) выберите проект и свою систему. Там есть команды клонирования, ссылка на браузерное демо и полная инструкция по запуску.

## Как устроена коллекция

Витрина в `docs/` публикуется на GitHub Pages. Исходники проектов коллекции лежат в подпапках `projects/go/`, `projects/python/`, `projects/nodejs/` и `projects/rust/`. В каждой папке есть свой README с требованиями, командами запуска и примером результата. Ссылки на отдельные репозитории ведут к их собственным инструкциям.

В браузере можно открыть сайт портфолио и статические примеры API. Go-сервисы запускаются отдельно на локальных адресах, указанных в таблице. Консольные инструменты работают в терминале.

## Мини-проекты

### Go

- [go-dir-weight](https://github.com/mainstarkov/go-dir-weight) — Показывает размер файлов по папкам первого уровня. Символические ссылки пропускаются.
- [go-file-fingerprint](https://github.com/mainstarkov/go-file-fingerprint) — Вычисляет SHA-256 файла и умеет сверять его с ожидаемой контрольной суммой.
- [go-csv-columns](https://github.com/mainstarkov/go-csv-columns) — Извлекает выбранные столбцы CSV в заданном порядке и пишет результат в стандартный вывод.
- [go-text-tally](https://github.com/mainstarkov/go-text-tally) — Считает строки, слова и символы Unicode в UTF-8-файле.
- [go-timer-board](https://github.com/mainstarkov/go-timer-board) — Терминальный таймер обратного отсчёта с поддержкой секунд и минут.
- [go-url-batch](https://github.com/mainstarkov/go-url-batch) — Разбирает список URL из файла и группирует адреса по домену.

### Python

- [py-subscription-ledger](projects/python/py-subscription-ledger) — Сводит месячные и годовые подписки к годовому бюджету. Суммы считаются через Decimal.
- [py-markdown-index](projects/python/py-markdown-index) — Строит Markdown-каталог заметок из заголовков и относительных ссылок.
- [py-focus-pick](projects/python/py-focus-pick) — Выбирает, за какую задачу взяться, с учётом важности и оценки времени.
- [py-srt-shift](projects/python/py-srt-shift) — Сдвигает временные метки субтитров SRT на указанное число миллисекунд. Результат выводится в терминал.
- [py-study-telegram](projects/python/py-study-telegram) — Telegram-бот для повторения карточек. Команда /card выдаёт вопрос, /answer показывает ответ последней карточки в чате.
- [py-rss-digest](projects/python/py-rss-digest) — Собирает заголовки из локального RSS или Atom в компактную текстовую ленту.

### Node.js

- [node-decision-bot](projects/nodejs/node-decision-bot) — Терминальный бот для равновероятного выбора из нескольких вариантов.
- [node-dev-port](projects/nodejs/node-dev-port) — Проверяет, доступна ли локальная TCP-связь с приложением на указанном порту.
- [node-query-card](projects/nodejs/node-query-card) — Преобразует параметры строки запроса в JSON. Повторяющиеся ключи сохраняются как массивы.
- [node-coffee-ratio](https://github.com/mainstarkov/node-coffee-ratio) — Лендинг с калькулятором пропорций для фильтр-кофе. [Открыть демо](https://mainstarkov.github.io/node-coffee-ratio/)
- [node-reading-pace](https://github.com/mainstarkov/node-reading-pace) — Лендинг-планировщик чтения по оставшимся страницам и дням. [Открыть демо](https://mainstarkov.github.io/node-reading-pace/)
- [node-team-split](https://github.com/mainstarkov/node-team-split) — Лендинг для деления общего счёта с распределением остатка по копейкам. [Открыть демо](https://mainstarkov.github.io/node-team-split/)

### Rust

- [rs-pomodoro-plan](projects/rust/rs-pomodoro-plan) — Рассчитывает расписание фокус-сессий и перерывов по минутам от начала.
- [rs-log-count](projects/rust/rs-log-count) — Считает события INFO, WARN, ERROR и прочие уровни по первому полю каждой непустой строки.
- [rs-line-dedupe](projects/rust/rs-line-dedupe) — Удаляет повторяющиеся строки UTF-8, сохраняя порядок первых вхождений.
- [rs-unit-counter](projects/rust/rs-unit-counter) — Переводит размер в байтах в двоичные единицы IEC.
- [rs-palette-contrast](projects/rust/rs-palette-contrast) — Считает коэффициент контраста двух цветов sRGB по формуле относительной яркости.
- [rs-week-grid](projects/rust/rs-week-grid) — Генерирует Markdown-таблицу на семь дней для списка привычек.
