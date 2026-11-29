# Расписание повторов

Строит расписание повторных попыток с удвоением паузы и заданным пределом. Передайте от 1 до 12 повторов и целые интервалы в секундах, где 1 ≤ initial ≤ cap ≤ 86 400. После достижения предела пауза больше не растёт.

[Демо в браузере](https://mainstarkov.github.io/portfolio/play/?project=go-retry-schedule) · [Инструкция на GitHub Pages](https://mainstarkov.github.io/portfolio/go-retry-schedule/)

## Установка и запуск

Понадобятся Git и [Go 1.22 или новее](https://go.dev/doc/install). Можно также [скачать ZIP](https://github.com/mainstarkov/portfolio/archive/refs/heads/main.zip), распаковать и выполнить `go run .` из папки `portfolio-main/projects/go/go-retry-schedule`.

### macOS и Linux

```sh
git clone https://github.com/mainstarkov/portfolio.git
cd portfolio/projects/go/go-retry-schedule
go version
go run .
```

### Windows PowerShell

```powershell
git clone https://github.com/mainstarkov/portfolio.git
Set-Location .\portfolio\projects\go\go-retry-schedule
go version
go run .
```

Сервис слушает `http://127.0.0.1:8092`. Проверочные запросы выполните во втором окне.

macOS и Linux:

```sh
curl -fsS 'http://127.0.0.1:8092/healthz'
curl -fsS 'http://127.0.0.1:8092/schedule?retries=5&initial=2&cap=10'
```

Windows:

```powershell
Invoke-RestMethod 'http://127.0.0.1:8092/healthz'
Invoke-RestMethod 'http://127.0.0.1:8092/schedule?retries=5&initial=2&cap=10'
```

## Что возвращает API

- `GET /healthz` возвращает `ok`.
- `GET /schedule` возвращает JSON. Для пяти повторов с паузами 2, 4, 8, 10 и 10 секунд попытки приходятся на 2-ю, 6-ю, 14-ю, 24-ю и 34-ю секунды.
- Некорректные параметры возвращают HTTP 400.

Для остановки нажмите Ctrl+C. Браузерное демо считает результат локально по тем же правилам.
