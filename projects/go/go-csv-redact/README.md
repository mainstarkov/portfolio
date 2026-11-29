# Удаление колонок CSV

Удаляет выбранные столбцы перед передачей или публикацией CSV. Первая строка CSV содержит уникальные заголовки, разделитель — запятая. Можно удалить несколько колонок. Остальные остаются в прежнем порядке. Проверьте остальные поля перед передачей файла: в них всё ещё могут быть личные данные.

[Демо в браузере](https://mainstarkov.github.io/portfolio/play/?project=go-csv-redact) · [Инструкция на GitHub Pages](https://mainstarkov.github.io/portfolio/go-csv-redact/)

## Установка и запуск

Нужны Git и [Go 1.22 или новее](https://go.dev/doc/install). При желании скачайте [ZIP](https://github.com/mainstarkov/portfolio/archive/refs/heads/main.zip), распакуйте и запустите `go run .` из папки `portfolio-main/projects/go/go-csv-redact`.

### macOS и Linux

```sh
git clone https://github.com/mainstarkov/portfolio.git
cd portfolio/projects/go/go-csv-redact
go version
go run .
```

### Windows PowerShell

```powershell
git clone https://github.com/mainstarkov/portfolio.git
Set-Location .\portfolio\projects\go\go-csv-redact
go version
go run .
```

Сервис слушает `http://127.0.0.1:8094`. Запросы ниже выполняются во втором окне.

macOS и Linux:

```sh
curl -fsS 'http://127.0.0.1:8094/healthz'
curl -fsS -H 'Content-Type: application/json' -d '{"csv":"name,email,city\nAda,ada@example.org,London","columns":["email"]}' 'http://127.0.0.1:8094/redact'
```

Windows:

```powershell
Invoke-RestMethod 'http://127.0.0.1:8094/healthz'
Invoke-RestMethod -Method Post -ContentType 'application/json' -Body '{"csv":"name,email,city\nAda,ada@example.org,London","columns":["email"]}' -Uri 'http://127.0.0.1:8094/redact'
```

## Ответ API

- `GET /healthz` возвращает `ok`.
- `POST /redact` обрабатывает JSON из примера выше. В заголовке и строках результата останутся только name и city.
- Неверные данные возвращают HTTP 400. Максимальный размер тела запроса — 128 КиБ.

Для остановки нажмите Ctrl+C. Демо обрабатывает введённые данные в браузере.
