const expected = {
  'go-csv-columns':'В выводе будут заголовок name,city и строка Ada,London.',
  'go-dir-weight':'Появятся размеры текущей папки и её непустых подпапок.',
  'go-file-fingerprint':'В выводе будет контрольная сумма SHA‑256 из 64 шестнадцатеричных символов.',
  'go-text-tally':'В выводе будут счётчики lines, words и characters.',
  'go-timer-board':'Пройдёт отсчёт от трёх секунд.',
  'go-url-batch':'example.org встретится дважды, example.net — один раз.',
  jsonbridge:'В result.csv должны быть заголовок name,city и строка Ada,London.',
  netscout:'Появится справка с доступными аргументами.',
  'node-decision-bot':'В терминале появится один из вариантов: Чай, Кофе или Какао.',
  'node-dev-port':'Если локальное приложение слушает 3000, появится is listening. Иначе порт будет отмечен как недоступный.',
  'node-query-card':'В JSON появятся два значения tag (go и rust), а q будет равно hello world.',
  passforge:'В терминале появится сгенерированный пароль длиной 24 символа.',
  'py-focus-pick':'Для тестового списка появится задача Reply to feedback.',
  'py-markdown-index':'В оглавлении появится ссылка на «Первую заметку».',
  'py-rss-digest':'В выводе будут First release и ссылка из тестовой ленты.',
  'py-srt-shift':'Первая метка времени станет 00:00:02,500.',
  'py-study-telegram':'В терминале появится вопрос о столице Японии и ответ.',
  'py-subscription-ledger':'Тестовые подписки дадут 180.00 в год и 15.00 в месяц.',
  'rs-line-dedupe':'В выводе останутся pear и apple, по одному разу.',
  'rs-log-count':'У тестового журнала будет INFO: 2 и WARN: 1.',
  'rs-palette-contrast':'Для тестовой пары цветов получится 16.29:1.',
  'rs-pomodoro-plan':'Появятся три сеанса с двумя перерывами, всего 85 минут.',
  'rs-unit-counter':'Команда вернёт 1.50 MiB.',
  'rs-week-grid':'Появится таблица из двух привычек и семи дней.',
  taskflow:'Появится список задач или сообщение, что он пуст.',
  tidybox:'Появится план раскладки и строка Previewed. Файлы останутся на месте.',
  'uptime-check':'Появится JSON с результатом HTTP-проверки example.com.',
  weathernow:'Появятся текущая погода и прогноз для Москвы.'
};
const browserChecks = {
  'telegram-preview':'В чате «Шпион» нажмите «Открыть набор». Появится «Начать игру».',
  'node-coffee-ratio':'Введите 20 г кофе и пропорцию 1:16. Калькулятор покажет 320 г воды.',
  'node-reading-pace':'Введите число оставшихся страниц и дней. Калькулятор покажет дневной темп.',
  'node-team-split':'Задайте сумму и число участников. Появятся доли с учётом округления.',
  'site-mirror-kit':'После завершения захвата откроется сохранённая страница Example Domain.',
  'ridex-local':'Откроется витрина велосипедов. Зайдите в каталог и откройте карточку товара.',
  'eztext-practice':'В ответе API должно быть status: ok.',
  'veil-browser':'Откроется главная страница Veil Browser. Запустите фронтенд по полной инструкции.',
  rezyme:'Откроется конструктор резюме. Измените поле и проверьте предпросмотр.',
  socksy:'Откроется главная страница проекта и её навигация.',
  tripplan:'Откроется планировщик поездок. Проверьте переход к подбору маршрута.',
  wanderlust:'Откроется главная страница путешествий. Перейдите к списку направлений.'
};

export function projectCheck(name, os, recipe, goPort) {
  const windows = os === 'windows';
  if (goPort || name === 'eztext-practice') {
    const url = recipe.url;
    return {label:windows ? 'PowerShell · второе окно' : 'Терминал · второе окно',
      text:windows ? `Invoke-RestMethod '${url}'` : `curl -fsS '${url}'`,url,
      health:goPort ? 'text' : 'json',
      expected:goPort ? 'Ожидаемый ответ сервера: ok.' : browserChecks[name]};
  }
  const url = recipe?.url || (name === 'veil-browser' ? 'http://localhost:3000/' : null);
  if (url) return {label:'Адрес в браузере',text:url,url,expected:browserChecks[name]};
  const label = windows ? 'PowerShell · папка проекта' : 'Терминал · папка проекта';
  if (name === 'repomap') {
    const open = windows ? 'Start-Process .\\example-map.html' : os === 'mac' ? 'open example-map.html' : 'xdg-open example-map.html';
    return {label,text:open,expected:'После запуска откроется HTML-отчёт с вкладками маршрутов, страниц и ботов.'};
  }
  if (name === 'spy-bot') {
    return {label,text:windows ? '.\\truespy.exe --check' : './truespy --check',
      expected:'После сборки и настройки BOT_TOKEN по полной инструкции появится Telegram API OK и имя бота.'};
  }
  const text = name === 'jsonbridge'
    ? windows ? 'Get-Content -LiteralPath result.csv' : 'cat result.csv'
    : recipe?.steps.at(-1);
  return text ? {label,text,expected:expected[name]} : null;
}
