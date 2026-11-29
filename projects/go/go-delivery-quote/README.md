# Калькулятор доставки

Считает стоимость и срок доставки по учебным тарифам с учётом веса. Тариф складывается из базовой цены и доплаты за каждые начатые 500 г. Доступные зоны: city, region и remote. Допустимый вес — от 1 до 30 000 г.

[Демо в браузере](https://mainstarkov.github.io/portfolio/play/?project=go-delivery-quote) · [Инструкция на GitHub Pages](https://mainstarkov.github.io/portfolio/go-delivery-quote/)

## Установка и запуск

Понадобятся Git и [Go 1.22 или новее](https://go.dev/doc/install). Можно также [скачать ZIP](https://github.com/mainstarkov/portfolio/archive/refs/heads/main.zip), распаковать и выполнить `go run .` из папки `portfolio-main/projects/go/go-delivery-quote`.

### macOS и Linux

```sh
git clone https://github.com/mainstarkov/portfolio.git
cd portfolio/projects/go/go-delivery-quote
go version
go run .
```

### Windows PowerShell

```powershell
git clone https://github.com/mainstarkov/portfolio.git
Set-Location .\portfolio\projects\go\go-delivery-quote
go version
go run .
```

Сервис слушает `http://127.0.0.1:8091`. Проверочные запросы выполните во втором окне.

macOS и Linux:

```sh
curl -fsS 'http://127.0.0.1:8091/healthz'
curl -fsS 'http://127.0.0.1:8091/quote?zone=city&grams=1200'
```

Windows:

```powershell
Invoke-RestMethod 'http://127.0.0.1:8091/healthz'
Invoke-RestMethod 'http://127.0.0.1:8091/quote?zone=city&grams=1200'
```

## Что возвращает API

- `GET /healthz` возвращает `ok`.
- `GET /quote` возвращает JSON. Ответ для 1200 г по городу: базовый тариф 250 ₽, доплата 135 ₽, итого 385 ₽. Оценка срока — 1 день.
- Некорректные параметры возвращают HTTP 400.

Для остановки нажмите Ctrl+C. Браузерное демо считает результат локально по тем же правилам.
