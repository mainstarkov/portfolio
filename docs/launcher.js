const finder = document.querySelector('#launch-search');
const picker = document.querySelector('#launch-project');
const detail = document.querySelector('#launch-detail');
const status = document.querySelector('#launch-status');
const copyStatus = document.querySelector('#launch-copy-status');
const command = document.querySelector('#launch-command');
const osButtons = [...document.querySelectorAll('[data-os]')];
const goPorts = new Map([
  ['go-expiring-links',8081],['go-job-queue',8083],['go-event-inbox',8084],
  ['go-room-booking',8085],['go-stock-counter',8086],['go-choice-poll',8087],
  ['go-slot-merge',8088],['go-csv-audit',8089],['go-delivery-quote',8091],
  ['go-retry-schedule',8092],['go-json-diff',8093],['go-csv-redact',8094]
]);
const projectParam = new URLSearchParams(location.search).get('project');
const platform = navigator.userAgentData?.platform || navigator.platform;
let os = /^win/i.test(platform) ? 'windows' : /^linux/i.test(platform) ? 'linux' : 'mac';
let projects = [];

function repoParts(url) {
  const repo = new URL(url);
  if (repo.origin !== 'https://github.com') return null;
  const match = repo.pathname.match(/^\/([\w-]+\/[\w.-]+)(?:\/tree\/([\w.-]+)\/(projects\/[\w.-]+\/[\w.-]+))?\/?$/);
  if (!match || match.slice(1).some(part => part?.split('/').some(segment=>['.','..'].includes(segment)))) return null;
  return {clone:'https://github.com/'+match[1]+'.git', root:'https://github.com/'+match[1], repo:match[1].split('/')[1], branch:match[2], path:match[3]};
}

function cloneCommand(repo, windows, launchGo) {
  const clone = 'git clone --depth 1';
  const folder = repo.path ? repo.path.split('/').at(-1)+'-source' : repo.repo;
  if (windows) {
    const cloneLine = repo.path
      ? `${clone} --filter=blob:none --sparse --branch ${repo.branch} ${repo.clone} ${folder}`
      : `${clone} ${repo.clone} ${folder}`;
    const directory = `.\\${folder}`+(repo.path ? '\\'+repo.path.replaceAll('/','\\') : '');
    const location = `Set-Location -LiteralPath ${directory} -ErrorAction Stop`;
    const enter = launchGo ? location+"\ngo run ." : location;
    const next = repo.path
      ? `  git -C ${folder} sparse-checkout set ${repo.path}\n  if ($LASTEXITCODE -eq 0) {\n    ${enter.replaceAll('\n','\n    ')}\n  }`
      : '  '+enter;
    return `${cloneLine}\nif ($LASTEXITCODE -eq 0) {\n${next}\n}`;
  }
  const steps = repo.path ? [
    `${clone} --filter=blob:none --sparse --branch ${repo.branch} ${repo.clone} ${folder}`,
    `git -C ${folder} sparse-checkout set ${repo.path}`,
    `cd ${folder}/${repo.path}`
  ] : [`${clone} ${repo.clone} ${folder}`,`cd ${folder}`];
  if (launchGo) steps.push('go run .');
  return steps.join(' &&\n');
}

function selectedProject() {
  return projects.find(project=>project.name === picker.value);
}

function renderProject() {
  const project = selectedProject();
  detail.hidden = !project;
  if (!project) return;
  const repo = project.repository;
  const windows = os === 'windows';
  const port = goPorts.get(project.name);
  const launchGo = Boolean(port && repo.path);
  document.querySelector('#project-title').textContent = project.title;
  document.querySelector('#project-about').textContent = project.description;
  document.querySelector('#project-demo').href = project.play || project.demo;
  const guide = document.querySelector('#project-guide');
  guide.href = project.name === 'repomap' ? 'repomap/start.html' :
    project.live ? project.code+'#readme' : project.demo;
  guide.textContent = project.live ? 'README на GitHub ↗' : 'Полная инструкция ↗';
  const zip = document.querySelector('#project-zip');
  zip.hidden = Boolean(repo.path);
  if (!zip.hidden) zip.href = repo.root+'/archive/HEAD.zip';
  osButtons.forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.os === os)));
  document.querySelector('#launch-shell').textContent = windows ? 'PowerShell' : 'Терминал';
  document.querySelector('#launch-note').textContent = launchGo ?
    'Нужны Git и Go 1.22+. Вставьте весь блок в терминал. Сервер запустится после скачивания.' :
    'Нужен Git. Этот блок скачает исходники и откроет папку проекта. Команды запуска смотрите в инструкции.';
  const health = document.querySelector('#launch-health');
  health.hidden = !launchGo;
  if (launchGo) {
    health.href = `http://127.0.0.1:${port}/healthz`;
    health.textContent = `Проверить после запуска · 127.0.0.1:${port} ↗`;
  }
  command.textContent = cloneCommand(repo,windows,launchGo);
  copyStatus.textContent = '';
}

function filterProjects(preferred) {
  const term = finder.value.trim().toLocaleLowerCase('ru');
  const matching = projects.filter(item=>[item.name,item.title,item.stack].join(' ').toLocaleLowerCase('ru').includes(term));
  picker.replaceChildren(...matching.map(item=>new Option(item.title,item.name)));
  picker.disabled = !matching.length;
  if (matching.some(item=>item.name === preferred)) picker.value = preferred;
  status.textContent = matching.length ? `Найдено проектов: ${matching.length}` : 'Нет подходящих проектов.';
  renderProject();
}

finder.addEventListener('input',()=>filterProjects(picker.value));
picker.addEventListener('change',()=>{
  const url = new URL(location.href);
  url.searchParams.set('project',picker.value);
  history.replaceState(null,'',url);
  renderProject();
});
for (const button of osButtons) button.onclick = () => {
  os = button.dataset.os;
  renderProject();
};
document.querySelector('#copy-launch').onclick = async () => {
  try {
    await navigator.clipboard.writeText(command.textContent);
    copyStatus.textContent = 'Команды скопированы.';
  } catch {
    const selection = getSelection();
    const range = document.createRange();
    range.selectNodeContents(command);
    selection.removeAllRanges();
    selection.addRange(range);
    copyStatus.textContent = 'Команды выделены. Скопируйте их вручную.';
  }
};
fetch('projects.json').then(response=>{
  if (!response.ok) throw new Error('Каталог недоступен');
  return response.json();
}).then(items=>{
  projects = items.map(item=>({...item,repository:repoParts(item.code)})).filter(item=>item.repository);
  filterProjects(projectParam || 'go-json-diff');
}).catch(()=>{
  picker.replaceChildren(new Option('Каталог недоступен'));
  status.textContent = 'Каталог не загрузился. Откройте исходники через главное меню портфолио.';
});
