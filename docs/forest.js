const controls = document.querySelector('.season-controls');
const forestModes = document.querySelector('.forest-modes');
const forestBanner = document.querySelector('.forest-banner');
const forestStill = forestBanner.querySelector('source');
const forestAnimation = forestBanner.querySelector('img');
const snow = document.querySelector('#snowfall');
const snowToggle = document.querySelector('#snow-toggle');
const snowState = document.querySelector('#snow-state');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const seasonButtons = [...controls.querySelectorAll('[data-season]')];

function preference(key) {
  try { return localStorage.getItem(key); } catch { return null; }
}

function remember(key,value) {
  try { localStorage.setItem(key,value); } catch {}
}

const month = Number(new Intl.DateTimeFormat('en',{month:'numeric',timeZone:'Europe/Moscow'}).format());
const savedSeason = preference('portfolio-season');
const defaultSeason = month >= 11 || month <= 2 ? 'winter' : 'forest';
let season = ['winter','forest'].includes(savedSeason) ? savedSeason : defaultSeason;
let snowEnabled = preference('portfolio-snow') !== 'off';
let mode = 'cycle';

function updateSnow() {
  const winter = season === 'winter';
  snowToggle.hidden = !winter;
  snowToggle.disabled = motion.matches;
  const falling = winter && snowEnabled && !motion.matches;
  snowToggle.setAttribute('aria-pressed',String(falling));
  snowState.textContent = falling ? 'Вкл.' : 'Выкл.';
  snowToggle.title = motion.matches ? 'Анимация отключена настройками устройства' : '';
  snow.hidden = !falling;
  if (!snow.hidden && !snow.childElementCount) {
    for (let i=0;i<28;i++) {
      const flake = document.createElement('span');
      flake.style.setProperty('--left',(i*37.77)%100+'%');
      flake.style.setProperty('--size',i%3+2+'px');
      flake.style.setProperty('--fall',11+(i*3)%13+'s');
      flake.style.setProperty('--delay',-(i*7%23)+'s');
      flake.style.setProperty('--drift',i%2 ? '45px' : '-40px');
      snow.append(flake);
    }
  }
}

function updateScene() {
  const winter = season === 'winter';
  document.body.dataset.season = season;
  const asset = winter ? 'hedgehog-winter-walk' : 'hedgehog-forest-'+mode;
  forestStill.srcset = asset+'.png';
  forestAnimation.src = asset+(motion.matches ? '.png' : '.gif');
  forestAnimation.alt = winter ? 'Пиксельный ёжик в красном шарфе среди снежных елей' :
    'Рыжий пиксельный ёжик гуляет по лесу и собирает грибы в корзинку';
  forestModes.hidden = winter;
  seasonButtons.forEach(button => button.setAttribute('aria-pressed',String(button.dataset.season === season)));
  updateSnow();
}

seasonButtons.forEach(button => button.addEventListener('click',() => {
  season = button.dataset.season;
  remember('portfolio-season',season);
  updateScene();
}));
forestModes.addEventListener('click',event => {
  const button = event.target.closest('button[data-forest-mode]');
  if (!button) return;
  mode = button.dataset.forestMode;
  forestModes.querySelector('[aria-pressed="true"]').setAttribute('aria-pressed','false');
  button.setAttribute('aria-pressed','true');
  updateScene();
});
snowToggle.addEventListener('click',() => {
  snowEnabled = !snowEnabled;
  remember('portfolio-snow',snowEnabled ? 'on' : 'off');
  updateSnow();
});
motion.addEventListener('change',updateScene);
controls.hidden = false;
updateScene();
