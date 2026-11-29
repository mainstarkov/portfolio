const python = new Map([
  ['jsonbridge','jsonbridge.py example.json result.csv'],
  ['netscout','netscout.py --help'],
  ['passforge','passforge.py -l 24'],
  ['py-focus-pick','main.py example.csv --minutes 30'],
  ['py-markdown-index','main.py notes'],
  ['py-rss-digest','main.py example.xml --limit 5'],
  ['py-srt-shift','main.py example.srt 1500'],
  ['py-study-telegram','main.py --demo'],
  ['py-subscription-ledger','main.py example.csv'],
  ['taskflow','taskflow.py list'],
  ['tidybox','tidybox.py .'],
  ['uptime-check','uptime_check.py https://example.com --timeout 5 --json'],
  ['weathernow','weathernow.py Moscow'],
  ['telegram-preview','-m http.server 8000 --bind 127.0.0.1'],
  ['rezyme','-m http.server 8000 --bind 127.0.0.1'],
  ['socksy','-m http.server 8000 --bind 127.0.0.1'],
  ['tripplan','-m http.server 8000 --bind 127.0.0.1'],
  ['wanderlust','-m http.server 8000 --bind 127.0.0.1'],
  ['ridex-local','server.py']
]);
const node = new Map([
  ['node-coffee-ratio','main.mjs'],
  ['node-decision-bot','main.mjs "Чай" "Кофе" "Какао"'],
  ['node-dev-port','main.mjs 3000'],
  ['node-query-card',"main.mjs 'tag=go&tag=rust&q=hello+world'"],
  ['node-reading-pace','main.mjs'],
  ['node-team-split','main.mjs']
]);
const rust = new Map([
  ['rs-line-dedupe','example.txt'],
  ['rs-log-count','example.log'],
  ['rs-palette-contrast',"'#202020' '#ffffff'"],
  ['rs-pomodoro-plan','3 25 5'],
  ['rs-unit-counter','1572864'],
  ['rs-week-grid','Walk "Read a book"']
]);
const go = new Map([
  ['go-csv-columns','example.csv name city'],
  ['go-dir-weight','.'],
  ['go-file-fingerprint','README.md'],
  ['go-text-tally','README.md'],
  ['go-timer-board','3s'],
  ['go-url-batch','example.txt'],
  ['repomap','-out example-map.html .']
]);
const details = {
  'netscout':'Откроется справка по командам.',
  'node-dev-port':'Пример проверяет порт 3000 только на вашем компьютере.',
  'py-study-telegram':'Демо работает без токена Telegram.',
  'tidybox':'Запустится предварительный просмотр файлов в папке проекта.',
  'taskflow':'Покажет текущий список задач.',
  'jsonbridge':'Пример создаст result.csv из небольшой тестовой таблицы.'
};
const endpoints = {
  'telegram-preview':'http://127.0.0.1:8000/',
  rezyme:'http://127.0.0.1:8000/',
  socksy:'http://127.0.0.1:8000/',
  tripplan:'http://127.0.0.1:8000/',
  wanderlust:'http://127.0.0.1:8000/',
  'ridex-local':'http://localhost:8765/',
  'node-coffee-ratio':'http://127.0.0.1:3000/',
  'node-reading-pace':'http://127.0.0.1:3000/',
  'node-team-split':'http://127.0.0.1:3000/',
  'site-mirror-kit':'http://127.0.0.1:4173/',
  'eztext-practice':'http://127.0.0.1:8080/health'
};

export function launchRecipe(project, os, goPort) {
  const name = project.name;
  const windows = os === 'windows';
  const pythonCommand = windows ? 'py -3' : 'python3';
  const npm = windows ? 'npm.cmd' : 'npm';
  const make = (steps,requirement,note=details[name] || '')=>({steps,requirement,note,url:endpoints[name]});
  if (goPort) return {steps:['go run .'],requirement:'Go 1.22+',url:`http://127.0.0.1:${goPort}/healthz`};
  if (go.has(name)) return make(['go run . '+go.get(name)],'Go 1.22+');
  if (name === 'eztext-practice') {
    const interpreter = windows ? '.\\.venv\\Scripts\\python.exe' : '.venv/bin/python';
    return make([`${pythonCommand} -m venv .venv`,`${interpreter} -m pip install -r requirements.txt`,`${interpreter} main.py`],
      'Python 3.10+ и Tesseract с моделями rus и eng',
      'Блок запускает локальный HTTP API. Для Telegram-бота настройте свой токен по полной инструкции.');
  }
  if (name === 'site-mirror-kit') {
    return make([`${npm} ci`,`${npm} run setup`,'node src/cli.js capture https://example.com/ --out captures/example --serve'],
      'Node.js 22+', 'Пример скачает Chromium и откроет локальный просмотр example.com.');
  }
  if (python.has(name)) {
    const steps = [];
    if (name === 'jsonbridge') {
      const fixture = '[{"name":"Ada","city":"London"}]';
      steps.push(windows ? `Set-Content -LiteralPath example.json -Value '${fixture}' -Encoding ascii -ErrorAction Stop`
        : `printf '%s\\n' '${fixture}' > example.json`);
    }
    steps.push(`${pythonCommand} ${python.get(name)}`);
    return make(steps,name === 'ridex-local' ? 'Python 3.13+' : 'Python 3.10+');
  }
  if (node.has(name)) return make(['node '+node.get(name)],'Node.js 20+');
  if (rust.has(name)) {
    const linker = os === 'mac' ? 'Также нужны Xcode Command Line Tools.' :
      windows ? 'Для стандартной сборки MSVC нужны Visual Studio Build Tools.' :
      'Нужен системный компоновщик, входящий в набор инструментов сборки вашего дистрибутива.';
    return make(['cargo run -- '+rust.get(name)],'Rust и Cargo',linker);
  }
  return null;
}
