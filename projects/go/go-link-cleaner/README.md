# Очистка ссылок

Удаляет UTM и известные рекламные метки из списка HTTP(S)-ссылок. Один адрес на строку. Параметры, которые инструмент не распознаёт как рекламные, и фрагменты после # сохраняются. Адреса с распознанными токенами или подписями остаются целиком. Инструмент не открывает ссылки.

[Демо в браузере](https://mainstarkov.github.io/portfolio/play/?project=go-link-cleaner) · [Команды одним блоком](https://mainstarkov.github.io/portfolio/start.html?project=go-link-cleaner)

## macOS и Linux

Нужны Git и Go 1.22+. В терминале:

```sh
git clone https://github.com/mainstarkov/portfolio.git
cd portfolio/projects/go/go-link-cleaner
go run .
```

В другом окне:

```sh
curl -fsS -H 'Content-Type: application/json' -d '{"links":"https://example.org/docs?id=41&utm_source=mail#intro"}' 'http://127.0.0.1:8096/clean'
```

## Windows

В PowerShell:

```powershell
git clone https://github.com/mainstarkov/portfolio.git
Set-Location .\portfolio\projects\go\go-link-cleaner
go run .
```

В другом окне:

```powershell
Invoke-RestMethod -Method Post -ContentType 'application/json' -Body '{"links":"https://example.org/docs?id=41&utm_source=mail#intro"}' -Uri 'http://127.0.0.1:8096/clean'
```

Сервер работает на `http://127.0.0.1:8096`. Маршрут `GET /healthz` возвращает `ok`. Вернётся https://example.org/docs?id=41#intro и число удалённых меток 1. При неверном JSON API возвращает HTTP 400. Для остановки нажмите Ctrl+C.
