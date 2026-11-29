# Сверка списков

Сравнивает две выгрузки идентификаторов и показывает пропавшие, добавленные и совпавшие записи. Вставьте по одному значению на строку. Пробелы по краям и пустые строки игнорируются. Повторы сводятся к одной записи, регистр учитывается.

[Демо в браузере](https://mainstarkov.github.io/portfolio/play/?project=go-list-reconcile) · [Команды одним блоком](https://mainstarkov.github.io/portfolio/start.html?project=go-list-reconcile)

В браузере можно загрузить два CSV с разделителем-запятой в UTF-8 размером до 64 КиБ каждый, выбрать колонку ID для каждого файла и скачать полные строки пропавших и новых записей. При повторе ID берётся первая строка.

Для совпавших ID демо сравнивает поля с одинаковыми заголовками и показывает значения до и после. В отдельном CSV идут обе версии каждой изменённой строки и список изменившихся полей.

## macOS и Linux

Нужны Git и Go 1.22+. В терминале:

```sh
git clone https://github.com/mainstarkov/portfolio.git
cd portfolio/projects/go/go-list-reconcile
go run .
```

В другом окне:

```sh
curl -fsS -H 'Content-Type: application/json' -d '{"before":"INV-102\nINV-103","after":"INV-103\nINV-105"}' 'http://127.0.0.1:8095/reconcile'
```

## Windows

В PowerShell:

```powershell
git clone https://github.com/mainstarkov/portfolio.git
Set-Location .\portfolio\projects\go\go-list-reconcile
go run .
```

В другом окне:

```powershell
Invoke-RestMethod -Method Post -ContentType 'application/json' -Body '{"before":"INV-102\nINV-103","after":"INV-103\nINV-105"}' -Uri 'http://127.0.0.1:8095/reconcile'
```

Сервер работает на `http://127.0.0.1:8095`. Маршрут `GET /healthz` возвращает `ok`. У INV-102 будет статус missing, у INV-105 — added, у INV-103 — matched. При неверном JSON API возвращает HTTP 400. Для остановки нажмите Ctrl+C.
