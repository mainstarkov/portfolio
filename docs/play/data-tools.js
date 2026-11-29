const own = Object.hasOwn;

export function compareJSON(before, after) {
  const results = [];
  const parse = text => JSON.parse(text, (_,value) => {
    if (typeof value === 'number' && (!Number.isFinite(value) ||
        (Number.isInteger(value) && !Number.isSafeInteger(value)))) {
      throw new Error('Целые числа должны помещаться в безопасный диапазон ±(2⁵³−1).');
    }
    return value;
  });
  const escape = key => key.replaceAll('~','~0').replaceAll('/','~1');
  const object = value => value !== null && typeof value === 'object' && !Array.isArray(value);
  function walk(path,a,b) {
    if (a === b) return;
    if ((object(a) && object(b)) || (Array.isArray(a) && Array.isArray(b))) {
      const keys = Array.isArray(a) ? Array.from({length:Math.max(a.length,b.length)},(_,i)=>String(i))
        : [...new Set([...Object.keys(a),...Object.keys(b)])].sort();
      for (const key of keys) {
        const next = path+'/'+escape(key);
        if (!own(a,key)) results.push([next,'Добавлено',undefined,b[key]]);
        else if (!own(b,key)) results.push([next,'Удалено',a[key],undefined]);
        else walk(next,a[key],b[key]);
      }
    } else {
      results.push([path,'Изменено',a,b]);
    }
  }
  walk('',parse(before),parse(after));
  return results;
}

function parseCSV(csv) {
  const input = csv.replace(/^\uFEFF/,'').replaceAll('\r\n','\n');
  const rows = [];
  let row = [], value = '', state = 'start';
  for (let i=0;i<input.length;i++) {
    const char = input[i];
    if (state === 'quoted') {
      if (char !== '"') value += char;
      else if (input[i+1] === '"') { value += '"'; i++; }
      else state = 'closed';
      continue;
    }
    if (char === '\n' || char === ',') {
      if (char === ',' || state !== 'start' || row.length) row.push(value);
      if (char === '\n' && row.length) { rows.push(row); row = []; }
      value = '';
      state = 'start';
    } else if (char === '"' && state === 'start') {
      state = 'quoted';
    } else if (char === '"' || state === 'closed') {
      throw new Error('Проверьте кавычки внутри CSV.');
    } else {
      value += char;
      state = 'plain';
    }
  }
  if (state === 'quoted') throw new Error('Закройте кавычки в последней записи.');
  if (row.length || state !== 'start') rows.push([...row,value]);
  return rows;
}

export function readCSV(csv) {
  const [header,...rows] = parseCSV(csv);
  if (!header || header.includes('') || new Set(header).size !== header.length) {
    throw new Error('У каждой колонки должен быть уникальный непустой заголовок.');
  }
  if (rows.some(row=>row.length !== header.length)) throw new Error('Число полей в строках должно совпадать с заголовком.');
  return {header,rows};
}

export function redactCSV({header,rows}, columns) {
  if (!columns.length) throw new Error('Отметьте хотя бы одну колонку.');
  const unknown = columns.find(name=>!header.includes(name));
  if (unknown !== undefined) throw new Error('Колонка не найдена: '+unknown);
  const keep = header.map((name,index)=>columns.includes(name) ? -1 : index).filter(i=>i>=0);
  if (!keep.length) throw new Error('Оставьте хотя бы одну колонку.');
  return {
    header:keep.map(index=>header[index]),
    rows:rows.map(row=>keep.map(index=>row[index]))
  };
}

export function serializeCSV({header,rows}) {
  const serialize = value => /[",\r\n]|^\s/.test(value) || value === '\\.' ? '"'+value.replaceAll('"','""')+'"' : value;
  return [header,...rows].map(row => {
    if (row.length === 1 && row[0] === '') return '""';
    return row.map(serialize).join(',');
  }).join('\n')+'\n';
}
