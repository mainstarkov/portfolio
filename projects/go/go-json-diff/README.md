# Сравнение JSON

Сравнивает два JSON-документа и находит добавленные, удалённые и изменённые значения. Сравнение опирается на структуру: порядок ключей объектов не влияет на результат, элементы массивов сравниваются по индексам. Пути используют JSON Pointer. Целые числа должны быть в диапазоне ±(2⁵³−1).

[Демо в браузере](https://mainstarkov.github.io/portfolio/play/?project=go-json-diff) · [Инструкция на GitHub Pages](https://mainstarkov.github.io/portfolio/go-json-diff/)

## Установка и запуск

Нужны Git и [Go 1.22 или новее](https://go.dev/doc/install). При желании скачайте [ZIP](https://github.com/mainstarkov/portfolio/archive/refs/heads/main.zip), распакуйте и запустите `go run .` из папки `portfolio-main/projects/go/go-json-diff`.

### macOS и Linux

```sh
git clone https://github.com/mainstarkov/portfolio.git
cd portfolio/projects/go/go-json-diff
go version
go run .
```

### Windows PowerShell

```powershell
git clone https://github.com/mainstarkov/portfolio.git
Set-Location .\portfolio\projects\go\go-json-diff
go version
go run .
```

Сервис слушает `http://127.0.0.1:8093`. Запросы ниже выполняются во втором окне.

macOS и Linux:

```sh
curl -fsS 'http://127.0.0.1:8093/healthz'
curl -fsS -H 'Content-Type: application/json' -d '{"before":{"role":"reader"},"after":{"role":"editor","enabled":true}}' 'http://127.0.0.1:8093/diff'
```

Windows:

```powershell
Invoke-RestMethod 'http://127.0.0.1:8093/healthz'
Invoke-RestMethod -Method Post -ContentType 'application/json' -Body '{"before":{"role":"reader"},"after":{"role":"editor","enabled":true}}' -Uri 'http://127.0.0.1:8093/diff'
```

## Ответ API

- `GET /healthz` возвращает `ok`.
- `POST /diff` обрабатывает JSON из примера выше. API вернёт два изменения: добавление /enabled и замену /role.
- Неверные данные возвращают HTTP 400. Максимальный размер тела запроса — 128 КиБ.

Для остановки нажмите Ctrl+C. Демо обрабатывает введённые данные в браузере.
