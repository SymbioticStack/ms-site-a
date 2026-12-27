;(() => {
  'use strict';
  // Draft in this tab only. No submission endpoint.
  const draft = { phone: '', normalizedPhone: '', name: '', message: '' };
  const saveKey='ms-site-a/03/form';
  try {
    const saved=JSON.parse(sessionStorage.getItem(saveKey));
    if(saved) for(const key in draft) if(typeof saved[key]==='string') draft[key]=saved[key].slice(0,key==='message'?1800:100);
  } catch {}
  const mounts = new WeakMap(), fields = new WeakMap();
  let phase = 'ready', simulate = false, timer, render, errorId = 0;

  function parse(raw) {
    const number = raw.trim().replace(/^tel:\s*/i, '').replace(/[()\s.\u2010-\u2015\u2212-]/g, '');
    const invalid = error => ({ error, normalized: '' });
    if (!number) return invalid('Введите номер телефона.');
    if (!/^\+?\d+$/.test(number)) return invalid('Проверьте номер. Оставьте цифры и один «+» в начале, если он нужен.');
    const digits = number.replace(/^\+/, '');
    if ((number.startsWith('+') && !number.startsWith('+7')) ||
        (digits.length === 11 && !/^[78]/.test(digits))) {
      return invalid('Начните с +7, 7 или 8 либо введите десять цифр без кода страны.');
    }
    // With no explicit country code, ten digits are a national number, even with a leading 7 or 8.
    const trunk = /^(?:tel:\s*)?[78]\s*\(\d{3}\)/i.test(raw.trim());
    const expected = number.startsWith('+') || trunk || (digits.length !== 10 && /^[78]/.test(digits)) ? 11 : 10;
    const missing = expected - digits.length;
    if (missing > 0) {
      const words = ['', 'одной цифры', 'двух цифр', 'трёх цифр', 'четырёх цифр', 'пяти цифр',
        'шести цифр', 'семи цифр', 'восьми цифр', 'девяти цифр', 'десяти цифр'];
      return invalid('В номере не хватает ' + words[missing] + '.');
    }
    if (missing < 0) return invalid('В номере лишние цифры. Оставьте десять цифр после +7.');
    const national = digits.slice(-10);
    return {
      normalized: '+7' + national,
      mask: '+7 (' + national.slice(0, 3) + ') ' + national.slice(3, 6) + '-' +
        national.slice(6, 8) + '-' + national.slice(8),
      error: ''
    };
  }

  function associate(input, error) {
    if (!error) return;
    if (!error.id) error.id = 'ss-field-error-' + (++errorId);
    error.setAttribute('role', 'alert');
    const ids = new Set((input.getAttribute('aria-describedby') || '').split(/\s+/).filter(Boolean));
    ids.add(error.id);
    input.setAttribute('aria-describedby', [...ids].join(' '));
  }

  // Never rewrite the editable string during input. Native arrows, selections, undo,
  // backspace, paste and autofill retain their exact offsets. Apply the mask on commit.
  function phone(input, error, onChange = () => {}) {
    if (fields.has(input)) return fields.get(input);
    input.inputMode = 'tel';
    input.autocomplete = 'tel';
    associate(input, error);
    function update(commit = false) {
      const parsed = parse(input.value);
      if (commit && parsed.mask) input.value = parsed.mask;
      const problem = commit && (input.required || input.value.trim()) ? parsed.error : '';
      input.setAttribute('aria-invalid', String(Boolean(problem)));
      if (error) error.textContent = problem;
      onChange(parsed.normalized);
      return !problem;
    }
    input.addEventListener('input', () => update());
    input.addEventListener('change', () => update());
    input.addEventListener('blur', () => update(true));
    fields.set(input, update);
    return update;
  }

  function mount(form) {
    if (mounts.has(form)) return mounts.get(form)();
    const { phone: tel, name, message } = form.elements;
    const select = selector => form.querySelector(selector);
    const submit = select('[type=submit]'), check = select('#simulate');
    const error = select('[data-error]'), status = select('[data-status]');
    const result = select('[data-result]'), copy = select('[data-copy]');
    const copyStatus = select('[data-copy-status]'), clear = select('[data-clear]');
    const submitText = submit.textContent.trim() || 'Подготовить заявку';
    form.noValidate = true;
    tel.required = true;
    status.setAttribute('role', 'status');
    copyStatus.setAttribute('role', 'status');
    associate(message, error);

    function paint() {
      const busy = phase === 'busy', done = phase === 'done', failed = phase === 'failed';
      submit.disabled = busy || done;
      submit.textContent = busy ? 'Проверяю…' : failed ? 'Повторить' : done ? 'Заявка подготовлена' : submitText;
      submit.setAttribute('aria-busy', String(busy));
      check.disabled = busy || done;
      check.checked = simulate;
      status.textContent = busy ? 'Проверяю…' : failed ? 'Не удалось проверить. Повторить' :
        done ? 'Заявка подготовлена. Отправки не было.' : '';
      copy.hidden = result.hidden = !done;
      result.textContent = done ? [draft.name.trim(), draft.normalizedPhone, draft.message.trim()]
        .filter(Boolean).join('\n') : '';
      copyStatus.textContent = '';
    }

    function sync(normalized = draft.normalizedPhone) {
      if (draft.phone === tel.value && draft.name === name.value && draft.message === message.value &&
          draft.normalizedPhone === normalized) return;
      clearTimeout(timer);
      Object.assign(draft, { phone: tel.value, normalizedPhone: normalized, name: name.value, message: message.value });
      try {
        if(draft.phone||draft.name||draft.message)sessionStorage.setItem(saveKey,JSON.stringify(draft));
        else sessionStorage.removeItem(saveKey);
      } catch {}
      phase = 'ready';
      paint();
    }
    const validate = phone(tel, error, sync);
    function edit() {
      if (message.getAttribute('aria-invalid') === 'true') error.textContent = '';
      message.removeAttribute('aria-invalid');
      sync();
    }
    for (const field of [name, message]) {
      field.addEventListener('input', edit);
      field.addEventListener('change', edit);
    }
    check.addEventListener('change', () => { simulate = check.checked; });

    form.addEventListener('submit', event => {
      event.preventDefault();
      if (phase === 'busy' || phase === 'done') return;
      simulate = check.checked;
      message.removeAttribute('aria-invalid');
      if (!validate(true)) { tel.focus(); return; }
      if (message.required && !message.value.trim()) {
        message.setAttribute('aria-invalid', 'true');
        error.textContent = 'Коротко опишите задачу.';
        message.focus();
        return;
      }
      phase = 'busy';
      paint();
      timer = setTimeout(() => {
        phase = simulate ? 'failed' : 'done';
        simulate = false;
        render();
      }, 480);
    });

    clear.addEventListener('click', () => {
      clearTimeout(timer);
      phase = 'ready';
      simulate = false;
      tel.value = name.value = message.value = '';
      message.removeAttribute('aria-invalid');
      validate();
      paint();
      tel.focus();
    });
    copy.addEventListener('click', async () => {
      if (phase !== 'done') return;
      const text = result.textContent;
      try {
        await navigator.clipboard.writeText(text);
        if (result.textContent === text) copyStatus.textContent = 'Текст скопирован.';
      } catch {
        if (result.textContent !== text) return;
        copyStatus.textContent = 'Выделите текст заявки и скопируйте вручную.';
        const selection = window.getSelection?.();
        if (selection) selection.selectAllChildren(result);
      }
    });
    function restore() {
      render = paint;
      for (const field of ['phone', 'name', 'message']) {
        if (draft[field] || phase !== 'ready') form.elements[field].value = draft[field];
      }
      paint();
    }
    mounts.set(form, restore);
    restore();
  }
  window.SSForm = { mount, phone, draft };
})();
