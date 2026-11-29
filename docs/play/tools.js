import {entries} from './demo.js';
import {compareJSON,readCSV,redactCSV,serializeCSV} from './data-tools.js?v=preview-1';

const tools = {
  'go-list-reconcile': ['Сверка списков','Сравните две выгрузки ID, артикулов или других значений. Одна запись на строку.','../go-list-reconcile/'],
  'go-link-cleaner': ['Очистка ссылок','Удалите из ссылок UTM и известные рекламные метки перед отправкой. Ссылки обрабатываются локально и не открываются.','../go-link-cleaner/'],
  'go-json-diff': ['Сравнение JSON','Вставьте два JSON-документа, чтобы увидеть добавленные, удалённые и изменённые значения. Ввод обрабатывается на устройстве.','../go-json-diff/'],
  'go-csv-redact': ['Удаление колонок CSV','Уберите лишние колонки перед передачей таблицы. Данные обрабатываются на устройстве.','../go-csv-redact/'],
  'go-delivery-quote': ['Калькулятор доставки','Сравните учебные тарифы по городу, в регион и в удалённую зону. Стоимость зависит от веса посылки.','../go-delivery-quote/'],
  'go-retry-schedule': ['Расписание повторов','Посмотрите, как растёт пауза между повторными попытками и когда срабатывает ограничение.','../go-retry-schedule/'],
  'go-room-booking': ['Бронирование комнат','Забронируйте переговорную и проверьте, свободна ли она в нужное время.','../go-room-booking/'],
  'go-choice-poll': ['Голосование за язык','Выберите Go, Python или Rust. Результаты обновляются сразу после голосования.','../go-choice-poll/'],
  'go-event-inbox': ['Go Event Inbox','Отправьте событие, затем попробуйте повторить его или использовать тот же ID для другого типа.','../go-event-inbox/'],
  'go-job-queue': ['Go Job Queue','Отправьте текст и проследите, как задача из очереди получает результат SHA-256.','../go-job-queue/'],
  'go-stock-counter': ['Складской учёт','Пополните остаток товара или попробуйте списать больше, чем есть на складе.','../go-stock-counter/'],
  taskflow: ['Taskflow','Добавляйте задачи, отмечайте выполненные и следите за прогрессом прямо в браузере.','https://mainstarkov.github.io/taskflow/'],
  'rs-palette-contrast': ['Контраст цветов','Подберите цвет текста и фона и сразу посмотрите, как они выглядят вместе.','../rs-palette-contrast/'],
  'node-query-card': ['Параметры URL','Разберите строку запроса на отдельные параметры. Повторяющиеся значения покажутся вместе.','../node-query-card/']
};
const id = new URLSearchParams(location.search).get('project');
const status = document.querySelector('#status');
const panel = document.querySelector('#panel');
let state = {};

function element(tag, text) {
  const node = document.createElement(tag);
  node.textContent = text;
  return node;
}

function stock(form, run) {
  const list = panel.querySelector('#stock');
  function render() {
    const items = Object.entries(run('GET'));
    list.replaceChildren(...items.map(([sku, quantity]) => {
      const item = document.createElement('li');
      item.append(element('span',sku),element('strong',quantity+' шт.'));
      return item;
    }));
    if (!items.length) list.append(element('li','Склад пока пуст.'));
  }
  form.onsubmit = event => {
    event.preventDefault();
    const sku = form.elements.sku.value.trim();
    const delta = Number(form.elements.quantity.value) * Number(event.submitter?.value ?? 1);
    try {
      const result = run(JSON.stringify({sku,delta}));
      status.textContent = typeof result === 'string' ? 'Недостаточно товара для списания.' : 'Остаток обновлён.';
      render();
    } catch (error) {
      status.textContent = error.message;
    }
  };
  panel.querySelector('[data-reset]').onclick = () => {
    state = {};
    form.reset();
    render();
    status.textContent = 'Остатки сброшены.';
  };
  render();
}

function tasks(form, run) {
  const list = panel.querySelector('#tasks');
  function render() {
    const tasks = state.tasks ?? [];
    panel.querySelector('#progress').textContent = `Готово: ${tasks.filter(task=>task.done).length} из ${tasks.length}`;
    list.replaceChildren(...tasks.map(task => {
      const item = document.createElement('li');
      const title = element('label',task.title);
      title.dataset.done = task.done;
      if (!task.done) {
        const done = document.createElement('input');
        done.type = 'checkbox';
        done.onchange = () => {
          run('done '+task.id);
          render();
          status.textContent = 'Задача выполнена.';
          list.querySelectorAll('button')[tasks.indexOf(task)]?.focus();
        };
        title.prepend(done);
      }
      const remove = element('button','Удалить');
      remove.setAttribute('aria-label','Удалить задачу «'+task.title+'»');
      remove.onclick = () => {
        run('remove '+task.id);
        render();
        form.elements.task.focus();
        status.textContent = 'Задача удалена.';
      };
      item.append(title,remove);
      return item;
    }));
    if (!tasks.length) list.append(element('li','Добавьте первую задачу или загрузите пример.'));
  }
  form.onsubmit = event => {
    event.preventDefault();
    const field = form.elements.task;
    if (!field.value.trim()) {
      status.textContent = 'Введите название задачи.';
      return;
    }
    run('add '+field.value);
    form.reset();
    render();
    field.focus();
    status.textContent = 'Задача добавлена.';
  };
  panel.querySelector('[data-example]').onclick = () => {
    state = {};
    ['Проверить README','Запустить демо','Обновить портфолио'].forEach(title=>run('add '+title));
    run('done 1');
    render();
    status.textContent = 'Пример загружен.';
  };
  panel.querySelector('[data-reset]').onclick = () => {
    state = {};
    render();
    status.textContent = 'Список очищен.';
  };
  render();
}

function contrast(form, run) {
  const swatch = panel.querySelector('#swatch');
  const render = () => {
    const text = form.elements.text.value;
    const background = form.elements.background.value;
    swatch.style.color = text;
    swatch.style.backgroundColor = background;
    panel.querySelector('#ratio').textContent = run(text+' '+background);
  };
  form.oninput = render;
  panel.querySelector('[data-example]').onclick = () => {
    form.elements.text.value = '#85929c';
    form.elements.background.value = '#e8eef2';
    render();
  };
  panel.querySelector('[data-reset]').onclick = () => { form.reset(); render(); };
  render();
}

function query(form, run) {
  const field = form.elements.query;
  const list = panel.querySelector('#params');
  function render() {
    const text = field.value.trim();
    let query = text.split('#')[0];
    list.replaceChildren();
    try {
      if (/^https?:\/\//i.test(text)) query = new URL(text).search;
    } catch {
      status.textContent = 'Проверьте адрес.';
      return;
    }
    const values = Object.entries(run(query));
    status.textContent = values.length ? '' : 'В строке нет параметров.';
    list.replaceChildren(...values.map(([name,value]) => {
      const row = document.createElement('div');
      row.append(element('dt',name || '(без имени)'),
        ...(Array.isArray(value) ? value : [value]).map(entry=>element('dd',entry || '(пусто)')));
      return row;
    }));
  }
  form.onsubmit = event => { event.preventDefault(); render(); };
  panel.querySelector('[data-example]').onclick = () => { form.reset(); render(); };
  render();
}

function historyRow(list, title, value) {
  panel.querySelector('[data-empty]').hidden = true;
  const row = document.createElement('li');
  row.append(element('strong',title),element('p',value));
  list.prepend(row);
  return row;
}

function eventInbox(form, run) {
  const list = panel.querySelector('#events');
  const repeat = panel.querySelector('[data-repeat]');
  const conflict = panel.querySelector('[data-conflict]');
  let lastAccepted;
  const encoder = new TextEncoder();

  function send(id, type) {
    if ([id,type].some(value => !value || encoder.encode(value).length > 128)) {
      status.textContent = 'Введите ID и тип события длиной от 1 до 128 байт.';
      return;
    }
    const response = run(JSON.stringify({id,type}));
    const [code] = response.match(/^HTTP [0-9]{3}/);
    const description = {
      'HTTP 201': 'Событие принято',
      'HTTP 200': 'Повтор принят без создания новой записи',
      'HTTP 409': 'Конфликт: этот ID уже связан с другим типом'
    }[code];
    historyRow(list,code+' · '+description,id+' · '+type);
    status.textContent = description+'.';
    if (code === 'HTTP 201') {
      lastAccepted = {id,type};
      repeat.disabled = conflict.disabled = false;
    }
  }
  form.onsubmit = event => {
    event.preventDefault();
    send(form.elements.eventId.value.trim(),form.elements.eventType.value.trim());
  };
  repeat.onclick = () => send(lastAccepted.id,lastAccepted.type);
  conflict.onclick = () => send(lastAccepted.id,
    lastAccepted.type === 'order.cancelled' ? 'order.created' : 'order.cancelled');
}

function jobQueue(form, run) {
  const list = panel.querySelector('#jobs');
  let pending = Promise.resolve();
  form.onsubmit = event => {
    event.preventDefault();
    const field = form.elements.jobText;
    const text = field.value;
    if (!text.trim()) {
      status.textContent = 'Введите текст задачи.';
      return;
    }
    const row = historyRow(list,'Отправка…',text);
    const heading = row.querySelector('strong');
    pending = pending.then(async () => {
      const response = await run(JSON.stringify({text}));
      const {id} = JSON.parse(response.split('\n')[1]);
      heading.textContent = `#${id} · HTTP 202 · В очереди`;
      status.textContent = `Задача #${id} в очереди.`;
      // Keep the accepted state visible before retrieving the result.
      setTimeout(async () => {
        try {
          const {sha256} = await run(String(id));
          if (!sha256) throw new Error('Result unavailable');
          heading.textContent = `#${id} · HTTP 200 · Готово`;
          const output = element('p','SHA-256 ');
          output.append(element('code',sha256));
          row.append(output);
          status.textContent = `Задача #${id} выполнена.`;
        } catch {
          heading.textContent = `#${id} · Результат недоступен`;
          status.textContent = 'Не удалось получить результат задачи.';
        }
      },1000);
    }).catch(() => {
      heading.textContent = 'Не удалось обработать задачу';
      status.textContent = 'Попробуйте отправить задачу ещё раз.';
    });
  };
}

function roomBooking(form, run) {
  const list = panel.querySelector('#bookings');
  const repeat = panel.querySelector('[data-example]');
  const reset = panel.querySelector('[data-reset]');
  const empty = panel.querySelector('#booking-empty');
  const dateFormat = new Intl.DateTimeFormat('ru', {dateStyle:'full'});
  const timeFormat = new Intl.DateTimeFormat('ru', {timeStyle:'short'});
  const fullFormat = new Intl.DateTimeFormat('ru', {dateStyle:'short',timeStyle:'short'});
  document.body.classList.add('booking-page');
  status.classList.add('booking-status');
  form.querySelector('.book-submit').after(status);

  function feedback(message, tone) {
    status.dataset.tone = tone;
    status.textContent = message;
  }
  let latest;

  function defaults() {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate()+1);
    const date = [
      tomorrow.getFullYear(),
      String(tomorrow.getMonth()+1).padStart(2,'0'),
      String(tomorrow.getDate()).padStart(2,'0')
    ].join('-');
    form.elements.start.value = date+'T10:00';
    form.elements.end.value = date+'T11:00';
  }

  function render() {
    const bookings = [...run('GET')].sort((a,b)=>Date.parse(a.start)-Date.parse(b.start));
    const groups = new Map();
    for (const {room,start,end} of bookings) {
      const from = new Date(start);
      const until = new Date(end);
      const day = dateFormat.format(from);
      if (!groups.has(day)) groups.set(day,document.createElement('ul'));
      const item = document.createElement('li');
      item.dataset.room = room;
      const format = day === dateFormat.format(until) ? timeFormat : fullFormat;
      item.append(element('strong',room),element('span',format.formatRange(from,until)));
      groups.get(day).append(item);
    }
    list.replaceChildren(...Array.from(groups,([day,items]) => {
      const group = document.createElement('section');
      group.append(element('h3',day),items);
      return group;
    }));
    empty.hidden = bookings.length > 0;
    reset.disabled = bookings.length === 0;
    panel.querySelector('#booking-total').textContent = 'Всего броней: '+bookings.length;
  }

  function book(values) {
    const response = run(JSON.stringify(values));
    if (response.startsWith('HTTP 409')) {
      feedback('Комната уже занята в это время. Выберите другой интервал.','error');
      return;
    }
    latest = values;
    repeat.disabled = false;
    feedback('Бронь создана. Комната '+values.room+' добавлена в расписание.','success');
    render();
  }

  form.onsubmit = event => {
    event.preventDefault();
    const {room,start,end} = form.elements;
    const from = new Date(start.value);
    const until = new Date(end.value);
    if (!(until > from)) {
      feedback('Укажите время окончания позже начала.','error');
      return;
    }
    book({room:room.value,start:from.toISOString(),end:until.toISOString()});
  };
  repeat.onclick = () => book(latest);
  reset.onclick = () => {
    state = {};
    repeat.disabled = true;
    form.reset();
    defaults();
    render();
    feedback('Расписание очищено.','info');
  };
  defaults();
  render();
}

function choicePoll(form, run) {
  const list = panel.querySelector('#vote-results');
  const field = form.elements.voter;
  let participant = 1;

  function render() {
    const results = Object.entries(run('GET'));
    const total = results.reduce((sum,[,count])=>sum+count,0);
    panel.querySelector('#vote-total').textContent = 'Всего голосов: '+total;
    list.replaceChildren(...results.map(([option,count]) => {
      const item = document.createElement('li');
      const percent = total ? Math.round(count/total*100) : 0;
      const bar = document.createElement('meter');
      bar.max = total || 1;
      bar.value = count;
      bar.setAttribute('aria-label','Доля голосов за '+option);
      item.append(element('strong',option),element('span',count+' · '+percent+'%'),bar);
      return item;
    }));
  }
  form.onsubmit = event => {
    event.preventDefault();
    const voter = field.value.trim();
    if (!voter) {
      status.textContent = 'Введите ID участника.';
      return;
    }
    const option = event.submitter?.value;
    if (!option) return;
    const response = run(JSON.stringify({voter,option}));
    status.textContent = response.startsWith('HTTP 201') ?
      'HTTP 201 · Голос за '+option+' принят.' :
      'HTTP 409 · Этот участник уже голосовал.';
    render();
  };
  panel.querySelector('[data-example]').onclick = () => {
    do {
      field.value = 'demo-'+ ++participant;
    } while (state.votes?.has(field.value));
    field.focus();
    status.textContent = 'Можно голосовать от нового участника.';
  };
  panel.querySelector('[data-reset]').onclick = () => {
    state = {};
    participant = 1;
    form.reset();
    render();
    status.textContent = 'Голоса сброшены.';
  };
  render();
}

function deliveryQuote(form) {
  const rubles = value => new Intl.NumberFormat('ru',{style:'currency',currency:'RUB',maximumFractionDigits:0}).format(value);
  const tariffs = {city:[250,45,1],region:[420,65,3],remote:[690,95,6]};
  function render() {
    const [base,perHalfKilo,days] = tariffs[form.elements.zone.value];
    const weight = Math.ceil(form.elements.grams.valueAsNumber/500)*perHalfKilo;
    panel.querySelector('#quote-total').textContent = rubles(base+weight);
    panel.querySelector('#quote-breakdown').replaceChildren(...[
      ['Базовый тариф',rubles(base)],['Доплата за вес',rubles(weight)],['Оценка срока',days+' дн.']
    ].map(([label,value]) => {
      const row = document.createElement('div');
      row.append(element('dt',label),element('dd',value));
      return row;
    }));
    status.textContent = 'Стоимость обновлена.';
  }
  form.onsubmit = event => { event.preventDefault(); render(); };
  render();
  status.textContent = '';
}

function retrySchedule(form) {
  const list = panel.querySelector('#retry-rows');
  function render() {
    const count = form.elements.retries.valueAsNumber;
    const cap = form.elements.cap.valueAsNumber;
    let delay = form.elements.initial.valueAsNumber;
    if (delay > cap) {
      status.textContent = 'Максимальное ожидание должно быть не меньше первого.';
      panel.querySelector('#retry-total').textContent = '';
      list.replaceChildren();
      return;
    }
    let elapsed = 0;
    const rows = Array.from({length:count},(_,index) => {
      elapsed += delay;
      const row = document.createElement('li');
      row.append(element('strong','Повтор '+(index+1)),element('span','Пауза '+delay+' с'),element('span','На '+elapsed+'-й секунде'));
      delay = Math.min(delay*2,cap);
      return row;
    });
    list.replaceChildren(...rows);
    panel.querySelector('#retry-total').textContent = 'Последняя попытка через '+elapsed+' с';
    status.textContent = 'Расписание обновлено.';
  }
  form.onsubmit = event => { event.preventDefault(); render(); };
  render();
  status.textContent = '';
}

function connectFileInput(input, receive) {
  const drop = input.closest('.file-drop');
  const feedback = drop.querySelector('small');
  let revision = 0;
  async function open(files) {
    const current = ++revision;
    feedback.textContent = '';
    try {
      if (files.length !== 1) throw new Error('Выберите один файл для этого поля.');
      const file = files[0];
      if (file.size > 64 * 1024) throw new Error('Размер файла должен быть не больше 64 КиБ.');
      const bytes = await file.arrayBuffer();
      if (current !== revision) return;
      let text;
      try { text = new TextDecoder('utf-8',{fatal:true}).decode(bytes); }
      catch { throw new Error('Сохраните файл в кодировке UTF-8.'); }
      if (!text.trim()) throw new Error('Файл пуст.');
      receive(text);
      feedback.textContent = file.name;
    } catch (error) {
      if (current === revision) feedback.textContent = error.message;
    }
  }
  input.onchange = () => {
    if (input.files.length) void open(input.files);
    input.value = '';
  };
  drop.ondragover = event => {
    if (!event.dataTransfer.types.includes('Files')) return;
    event.preventDefault();
    drop.classList.add('is-over');
  };
  drop.ondragleave = event => {
    if (!drop.contains(event.relatedTarget)) drop.classList.remove('is-over');
  };
  drop.ondrop = event => {
    event.preventDefault();
    drop.classList.remove('is-over');
    if (event.dataTransfer.files.length) void open(event.dataTransfer.files);
  };
}

function jsonDiff(form) {
  const list = panel.querySelector('#diff-rows');
  function render() {
    list.replaceChildren();
    list.parentElement.hidden = true;
    try {
      const changes = compareJSON(form.elements.before.value,form.elements.after.value);
      for (const [path,kind,before,after] of changes.slice(0,250)) {
        const row = document.createElement('tr');
        const key = document.createElement('th');
        key.scope = 'row';
        key.append(element('code',path || 'Корень JSON'),element('span',kind));
        const makeValue = (value, side) => {
          const cell = document.createElement('td');
          const present = value !== undefined;
          cell.dataset.tone = present ? side : 'empty';
          cell.append(element(present ? 'pre' : 'span',present ? JSON.stringify(value,null,2) : 'Нет значения'));
          return cell;
        };
        row.append(key,makeValue(before,'before'),makeValue(after,'after'));
        list.append(row);
      }
      list.parentElement.hidden = !changes.length;
      status.textContent = changes.length ? `Найдено изменений: ${changes.length}.` +
        (changes.length > 250 ? ' Показаны первые 250.' : '') : 'Документы совпадают.';
    } catch (error) {
      status.textContent = error instanceof SyntaxError ? 'Проверьте синтаксис обоих JSON-документов.' : error.message;
    }
  }
  for (const side of ['before','after']) {
    connectFileInput(form.elements[side+'File'],text => {
      form.elements[side].value = text;
      render();
    });
  }
  form.onsubmit = event => { event.preventDefault(); render(); };
  render();
}

function csvRedact(form) {
  const output = panel.querySelector('#redact-output');
  const download = panel.querySelector('#redact-download');
  const columnList = panel.querySelector('#csv-columns');
  const preview = panel.querySelector('#csv-preview');
  const summary = panel.querySelector('#csv-preview-summary');
  const raw = panel.querySelector('#redact-raw');
  let downloadUrl, table;

  function clearOutput() {
    if (downloadUrl) URL.revokeObjectURL(downloadUrl);
    downloadUrl = undefined;
    download.hidden = preview.hidden = raw.hidden = true;
    download.removeAttribute('href');
    output.value = '';
  }

  function showColumns(selected = []) {
    columnList.replaceChildren();
    table = undefined;
    try {
      table = readCSV(form.elements.csv.value);
      for (const name of table.header) {
        const label = document.createElement('label');
        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.name = 'columns';
        checkbox.value = name;
        checkbox.checked = selected.includes(name);
        label.append(checkbox,element('span',name));
        columnList.append(label);
      }
      render();
    } catch (error) {
      clearOutput();
      status.textContent = error.message;
    }
  }

  function showPreview({header,rows}) {
    const columns = header.slice(0,40);
    const visibleRows = rows.slice(0,50);
    const headings = document.createElement('tr');
    headings.append(...columns.map(name => {
      const th = element('th',name);
      th.scope = 'col';
      return th;
    }));
    preview.querySelector('thead').replaceChildren(headings);
    preview.querySelector('tbody').replaceChildren(...visibleRows.map(values => {
      const row = document.createElement('tr');
      row.append(...values.slice(0,columns.length).map(value=>element('td',value)));
      return row;
    }));
    summary.textContent = `${rows.length} строк · ${header.length} колонок` +
      (rows.length > visibleRows.length || header.length > columns.length
        ? ` · показано ${visibleRows.length} строк и ${columns.length} колонок. Скачивается весь результат.` : '');
    preview.hidden = raw.hidden = false;
  }

  function render() {
    clearOutput();
    try {
      const columns = new FormData(form).getAll('columns');
      const result = columns.length ? redactCSV(table,columns) : table;
      const csv = serializeCSV(result);
      showPreview(result);
      output.value = csv;
      downloadUrl = URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));
      download.href = downloadUrl;
      download.hidden = false;
      status.textContent = columns.length ? 'CSV готов к скачиванию.' : 'Отметьте колонки, которые хотите убрать.';
    } catch (error) {
      status.textContent = error.message;
    }
  }

  connectFileInput(form.elements.csvFile,text => {
    form.elements.csv.value = text;
    showColumns();
  });
  form.elements.csv.addEventListener('input',()=>showColumns(new FormData(form).getAll('columns')));
  columnList.addEventListener('change',render);
  showColumns(['email']);
}

function lineValues(text) {
  return text.split(/\r?\n/).map(line=>line.trim()).filter(Boolean);
}

function listReconcile(form) {
  const output = panel.querySelector('#reconcile-results');
  const downloads = [];
  const changes = panel.querySelector('#reconcile-changes');
  const changesTable = changes.querySelector('table');
  const changesDownload = changes.querySelector('a');

  function downloadCSV(anchor, data) {
    const csv = serializeCSV(data);
    anchor.href = URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));
    downloads.push(anchor.href);
  }
  const sides = ['before','after'].map(side => {
    const section = form.querySelector(`[data-side="${side}"]`);
    const picker = section.querySelector('select');
    const clear = section.querySelector('[data-clear]');
    const column = section.querySelector('[data-column]');
    const list = section.querySelector('[data-list]');
    let table;
    connectFileInput(section.querySelector('input[type=file]'), text => {
      table = readCSV(text);
      picker.replaceChildren(...table.header.map((name,index)=>new Option(name,String(index))));
      const defaultColumn = table.header.findIndex(name=>/^(id|ид)$/i.test(name.trim()));
      picker.selectedIndex = Math.max(0,defaultColumn);
      list.hidden = true;
      column.hidden = clear.hidden = false;
      render();
    });
    picker.onchange = () => render();
    clear.onclick = () => {
      table = undefined;
      section.querySelector('.file-drop small').textContent = '';
      column.hidden = clear.hidden = true;
      list.hidden = false;
      render();
    };
    return () => {
      const header = table?.header ?? ['id'];
      const source = table?.rows ?? lineValues(form.elements[side].value).map(id=>[id]);
      const index = table ? Number(picker.value) : 0;
      const rows = new Map();
      for (const row of source) {
        const id = row[index].trim();
        if (id && !rows.has(id)) rows.set(id,row);
      }
      return {header,rows,index,fromCSV:Boolean(table)};
    };
  });

  function showChanges(before, after, matched) {
    const compared = before.fromCSV && after.fromCSV;
    changes.hidden = !compared;
    changesTable.hidden = changesDownload.hidden = true;
    changesDownload.removeAttribute('href');
    const body = changesTable.tBodies[0];
    body.replaceChildren();
    if (!compared) return new Set();

    const afterColumns = new Map(after.header.map((name,index)=>[name,index]));
    const columns = before.header.flatMap((name,index) => {
      const peer = afterColumns.get(name);
      return index !== before.index && peer !== undefined && peer !== after.index
        ? [{name,index,peer}] : [];
    });
    const changed = new Set();
    const exportRows = [];
    const visible = [];
    let fieldCount = 0;
    for (const id of matched) {
      const oldRow = before.rows.get(id);
      const newRow = after.rows.get(id);
      const fields = columns.filter(({index,peer})=>oldRow[index] !== newRow[peer]);
      if (!fields.length) continue;
      changed.add(id);
      exportRows.push([id,JSON.stringify(fields.map(field=>field.name)),...oldRow,...newRow]);
      fieldCount += fields.length;
      for (const {name,index,peer} of fields) {
        if (visible.length === 250) break;
        const row = document.createElement('tr');
        const key = element('th',id);
        key.scope = 'row';
        key.append(element('span',name));
        const cell = (value, tone) => {
          const td = document.createElement('td');
          td.dataset.tone = tone;
          td.append(element('pre',value === '' ? 'Пустое значение' : value));
          return td;
        };
        row.append(key,cell(oldRow[index],'before'),cell(newRow[peer],'after'));
        visible.push(row);
      }
    }
    changes.querySelector('h3').textContent = 'Изменились · '+changed.size;
    changes.querySelector('p').textContent = !columns.length
      ? 'Нет общих колонок для сравнения полей.'
      : 'Сравниваются колонки с одинаковыми заголовками. Колонки ID пропускаются.' +
        (fieldCount > visible.length ? ' Показаны первые 250 изменений полей. В CSV сохраняются все изменённые строки.' : '');
    if (changed.size) {
      body.replaceChildren(...visible);
      changesTable.hidden = changesDownload.hidden = false;
      downloadCSV(changesDownload,{
        header:['id','changed_fields',...before.header.map(name=>'before:'+name),...after.header.map(name=>'after:'+name)],
        rows:exportRows
      });
    }
    return changed;
  }

  function render() {
    downloads.splice(0).forEach(url=>URL.revokeObjectURL(url));
    const [before,after] = sides.map(read=>read());
    const matched = [...before.rows.keys()].filter(id=>after.rows.has(id));
    const changed = showChanges(before,after,matched);
    const groups = [
      ['Пропали',[...before.rows.keys()].filter(id=>!after.rows.has(id)),before,'missing.csv'],
      ['Добавились',[...after.rows.keys()].filter(id=>!before.rows.has(id)),after,'added.csv'],
      [before.fromCSV && after.fromCSV ? 'Без изменений' : 'Остались',matched.filter(id=>!changed.has(id))]
    ];
    output.replaceChildren(...groups.map(([name,ids,source,filename]) => {
      const section = document.createElement('section');
      const list = document.createElement('ul');
      list.className = 'rows';
      list.append(...ids.slice(0,100).map(value=>element('li',value)));
      section.append(element('h3',name+' · '+ids.length));
      if (source) {
        const download = element('a',filename === 'missing.csv' ? 'Скачать пропавшие ↓' : 'Скачать новые ↓');
        downloadCSV(download,{header:source.header,rows:ids.map(id=>source.rows.get(id))});
        download.download = filename;
        section.append(download);
      }
      section.append(list);
      if (ids.length>100) section.append(element('p','Показаны первые 100 ID. В CSV сохраняется весь результат.'));
      return section;
    }));
  }
  form.onsubmit = event=>{event.preventDefault();render();};
  render();
}

const tracker = /^(?:utm_.*|fbclid|gclid|dclid|msclkid|yclid|gbraid|wbraid|mc_cid|mc_eid|igshid)$/i;
const signature = /^(?:sig|signature|token|x-amz-signature|x-goog-signature)$/i;
function cleanLink(line) {
  let url;
  try { url = new URL(line); } catch { return [null,'Некорректный адрес']; }
  if (!/^https?:\/\//i.test(line) || !url.hostname || url.username || url.password || /[ \t\\]/.test(line)) {
    return [null,'Нужен HTTP(S)-адрес без логина и пароля'];
  }
  const hashAt = line.indexOf('#');
  const base = hashAt<0 ? line : line.slice(0,hashAt);
  const queryAt = base.indexOf('?');
  if (queryAt<0) return [line,'Метки не найдены'];
  const parts = base.slice(queryAt+1).split('&');
  const keys = parts.map(part=>{
    try { return decodeURIComponent(part.split('=',1)[0].replaceAll('+',' ')); } catch { return ''; }
  });
  if (keys.some(key=>signature.test(key))) return [line,'Оставлена без изменений · токен или подпись'];
  const kept = parts.filter((_,index)=>!tracker.test(keys[index]));
  const count = parts.length-kept.length;
  if (!count) return [line,'Метки не найдены'];
  const query = kept.join('&');
  return [base.slice(0,queryAt)+(query?'?'+query:'')+(hashAt<0?'':line.slice(hashAt)),'Удалено меток: '+count];
}

function linkCleaner(form) {
  const output = panel.querySelector('#clean-results');
  const copy = panel.querySelector('#copy-clean');
  let cleaned = [];
  function render() {
    cleaned = [];
    const lines = lineValues(form.elements.links.value);
    const rows = lines.map(line=>{
      const row = document.createElement('li');
      const [value,label] = cleanLink(line);
      if (value) cleaned.push(value);
      row.append(element('strong',label),element('code',value ?? line));
      return row;
    });
    output.replaceChildren(...rows.slice(0,100));
    copy.disabled = !cleaned.length;
    status.textContent = rows.length>100 ? 'Показаны первые 100 ссылок. Копируется весь результат.' : '';
  }
  form.onsubmit = event=>{event.preventDefault();render();};
  copy.onclick = async ()=>{
    try { await navigator.clipboard.writeText(cleaned.join('\n')); status.textContent = 'Ссылки скопированы.'; }
    catch { status.textContent = 'Не удалось скопировать. Выделите нужные ссылки в списке.'; }
  };
  render();
}

const screens = {
  'go-list-reconcile': listReconcile, 'go-link-cleaner': linkCleaner,
  'go-json-diff': jsonDiff, 'go-csv-redact': csvRedact,
  'go-delivery-quote': deliveryQuote, 'go-retry-schedule': retrySchedule,
  'go-room-booking': roomBooking, 'go-choice-poll': choicePoll,
  'go-event-inbox': eventInbox, 'go-job-queue': jobQueue,
  'go-stock-counter': stock, taskflow: tasks, 'rs-palette-contrast': contrast, 'node-query-card': query
};
if (Object.hasOwn(tools,id)) {
  const [title,intro,guide] = tools[id];
  document.title = title+' · Portfolio';
  document.querySelector('#title').textContent = title;
  document.querySelector('#intro').textContent = intro;
  const link = document.querySelector('#guide');
  link.href = guide;
  link.hidden = false;
  panel.append(document.getElementById(id).content.cloneNode(true));
  screens[id](panel.querySelector('form'),value=>entries.get(id).run(value,state));
} else {
  status.textContent = 'Откройте демо из каталога проектов.';
}
