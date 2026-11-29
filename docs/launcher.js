import {launchRecipe} from "./launcher-recipes.js?v=checks-1";
import {projectCheck} from "./launcher-checks.js?v=probe-1";

const finder = document.querySelector('#launch-search');
const picker = document.querySelector('#launch-project');
const detail = document.querySelector('#launch-detail');
const status = document.querySelector('#launch-status');
const copyStatus = document.querySelector('#launch-copy-status');
const command = document.querySelector('#launch-command');
const probe = document.querySelector('#launch-probe');
const probeButton = document.querySelector('#probe-launch');
const probeStop = document.querySelector('#probe-stop');
const probeTimer = document.querySelector('#probe-timer');
const probeDuration = 60_000;
const probeStatus = document.querySelector('#probe-status');
let activeCheck, probeRequest, probeInterval;
const osButtons = [...document.querySelectorAll('[data-os]')];
const goPorts = new Map([
  ['go-expiring-links',8081],['go-job-queue',8083],['go-event-inbox',8084],
  ['go-room-booking',8085],['go-stock-counter',8086],['go-choice-poll',8087],
  ['go-slot-merge',8088],['go-csv-audit',8089],['go-delivery-quote',8091],
  ['go-retry-schedule',8092],['go-json-diff',8093],['go-csv-redact',8094],
  ['go-list-reconcile',8095],['go-link-cleaner',8096]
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

function cloneCommand(repo, windows, launchSteps) {
  const folder = repo.path ? repo.path.split('/').at(-1)+'-source' : repo.repo;
  const flags = repo.path ? ` --filter=blob:none --sparse --branch ${repo.branch}` : '';
  const download = [`git clone --depth 1${flags} ${repo.clone} ${folder}`];
  if (repo.path) download.push(`git -C ${folder} sparse-checkout set ${repo.path}`);
  const directory = [folder,repo.path].filter(Boolean).join('/');
  if (!windows) return [...download,`cd ${directory}`,...launchSteps].join(' &&\n');
  const enter = `Set-Location -LiteralPath .\\${directory.replaceAll('/','\\')} -ErrorAction Stop`;
  const steps = [...download,enter,...launchSteps];
  return '& {\n'+steps.flatMap((step,index) => {
    const verify = !step.startsWith('Set-') && index < steps.length-1;
    return verify ? ['  '+step,'  if ($LASTEXITCODE -ne 0) { return }'] : ['  '+step];
  }).join('\n')+'\n}';
}

function selectedProject() {
  return projects.find(project=>project.name === picker.value);
}

function renderProject() {
  const project = selectedProject();
  detail.hidden = !project;
  if (!project) { renderVerification(null); return; }
  const repo = project.repository;
  const windows = os === 'windows';
  const port = goPorts.get(project.name);
  const recipe = launchRecipe(project,os,port);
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
  document.querySelector('#launch-note').textContent = recipe ?
    `Нужны Git и ${recipe.requirement}. Вставьте весь блок в терминал.` +
      (recipe.note ? ' '+recipe.note : '') :
    'Нужен Git. Этот блок скачает исходники и откроет папку проекта. Команды запуска смотрите в инструкции.';
  renderVerification(projectCheck(project.name,os,recipe,port));
  command.textContent = cloneCommand(repo,windows,recipe?.steps ?? []);
  copyStatus.textContent = '';
}

function renderVerification(check) {
  cancelProbe();
  activeCheck = check?.url ? check : null;
  probe.hidden = !activeCheck;
  probeStatus.textContent = '';
  document.querySelector('#launch-verification').hidden = !check;
  if (!check) return;
  document.querySelector('#verification-expected').textContent = check.expected;
  document.querySelector('#verification-shell').textContent = check.label;
  document.querySelector('#verification-command').textContent = check.text;
  document.querySelector('#verification-copy-status').textContent = '';
  const address = document.querySelector('#launch-health');
  if (check.url) address.href = check.url;
  else address.removeAttribute('href');
}

function reportProbe(text,tone) {
  probeStatus.textContent = text;
  probeStatus.dataset.tone = tone;
}

async function readProbe(check, signal) {
  const address = new URL(check.url);
  if (address.protocol !== 'http:' || !['127.0.0.1','localhost'].includes(address.hostname) ||
      address.username || address.password) throw new Error('Unsupported address');
  const options = {
    signal,cache:'no-store',credentials:'omit',
    referrerPolicy:'no-referrer',targetAddressSpace:'loopback'
  };
  let response;
  try {
    response = await fetch(address,{...options,mode:'cors',redirect:'error'});
  } catch (error) {
    if (signal.aborted || !(error instanceof TypeError)) throw error;
    response = await fetch(address,{...options,mode:'no-cors'});
  }
  if (response.type === 'opaque') {
    return ['Локальный сервер ответил. Чтобы убедиться, что это нужный проект, откройте адрес.','partial'];
  }
  if (!response.ok) return [`Сервер ответил с ошибкой HTTP ${response.status}.`,'error'];
  const healthy = check.health === 'text' ? (await response.text()).trim() === 'ok'
    : check.health === 'json' ? (await response.json().catch(()=>null))?.status === 'ok' : true;
  return healthy ? ['Сервер запущен и отвечает.','success']
    : ['Сервер ответил, но результат проверки отличается от ожидаемого.','error'];
}

function finishProbe() {
  clearInterval(probeInterval);
  probeRequest = undefined;
  probeTimer.hidden = probeStop.hidden = true;
  probeButton.disabled = false;
}

function cancelProbe() {
  probeRequest?.abort();
  finishProbe();
}

probeStop.onclick = () => {
  if (!probeRequest) return;
  cancelProbe();
  reportProbe('Проверка остановлена.','partial');
  probeButton.focus({preventScroll:true});
};

probeButton.onclick = async () => {
  if (!activeCheck || probeRequest) return;
  const request = new AbortController();
  probeRequest = request;
  probeButton.disabled = true;
  const check = activeCheck;
  const deadline = performance.now()+probeDuration;
  function updateTimer() {
    probeTimer.textContent = `Осталось: ${Math.max(0,Math.ceil((deadline-performance.now())/1000))} с`;
  }
  updateTimer();
  probeTimer.hidden = probeStop.hidden = false;
  probeInterval = setInterval(updateTimer,250);
  const waiting = AbortSignal.any([request.signal,AbortSignal.timeout(probeDuration)]);
  let lastError;
  let attempts = 0;
  try {
    while (!waiting.aborted) {
      attempts++;
      reportProbe(`Жду локальный сервер · попытка ${attempts}.`,'pending');
      const attempt = AbortSignal.any([waiting,AbortSignal.timeout(attempts === 1 ? 15000 : 4000)]);
      try {
        const result = await readProbe(check,attempt);
        if (probeRequest !== request) return;
        if (result[1] !== 'error') {
          reportProbe(...result);
          return;
        }
        lastError = result[0];
      } catch {
        if (probeRequest !== request) return;
      }
      if (!waiting.aborted) await new Promise(resolve=>setTimeout(resolve,1000));
    }
    if (probeRequest === request) {
      const message = lastError || 'Ответ не получен. Убедитесь, что сервер запущен, и проверьте разрешение браузера на доступ к localhost.';
      reportProbe('За 60 секунд проверка не прошла. '+message,'error');
    }
  } finally {
    if (probeRequest === request) finishProbe();
  }
};
window.addEventListener('pagehide',cancelProbe);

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
function connectCopy(button, source, outcome, message) {
  button.onclick = async () => {
    try {
      await navigator.clipboard.writeText(source.textContent);
      outcome.textContent = message;
    } catch {
      const selection = getSelection();
      const range = document.createRange();
      range.selectNodeContents(source);
      selection.removeAllRanges();
      selection.addRange(range);
      outcome.textContent = 'Текст выделен. Скопируйте его вручную.';
    }
  };
}
connectCopy(document.querySelector('#copy-launch'),command,copyStatus,'Команды скопированы.');
connectCopy(document.querySelector('#copy-check'),document.querySelector('#verification-command'),
  document.querySelector('#verification-copy-status'),'Проверка скопирована.');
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
