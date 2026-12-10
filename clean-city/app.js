const form = document.querySelector('#request-form');
const requestPanel = document.querySelector('#request');
const card = document.querySelector('#engineer');
const status = document.querySelector('#form-status');
const workList = card.querySelector('#selected-works');
const workTemplate = document.querySelector('#selected-work-template');
const contact = form.elements.namedItem('contact');
const phone = form.elements.namedItem('phone');
const address = form.elements.namedItem('address');
const fileHint = 'JPG, PNG или WebP до 2 МБ';
const allowedTypes = new Set(['image/jpeg', 'image/png', 'image/webp']);
const workLabels = { hood: 'Вытяжной зонт', duct: 'Воздуховод' };
const exampleWorks = {
  hood: { caption: 'Зонт над грилем. На фото видно подход со стороны кухни.', photo: './assets/ventilation.webp' },
  duct: { caption: 'Горизонтальный участок до поворота. Люк над мойкой.', photo: '' },
};

const works = [...form.querySelectorAll('input[name="work"]')].map((choice) => {
  const id = choice.value;
  return {
    id,
    choice,
    fieldset: document.querySelector(`#${id}-fields`),
    photo: document.querySelector(`#${id}-photo`),
    hint: document.querySelector(`#${id}-status`),
    preview: document.querySelector(`#${id}-preview`),
    caption: form.elements.namedItem(`${id}-caption`),
    source: '',
  };
});

function updateChoice(work) {
  work.fieldset.hidden = !work.choice.checked;
  work.fieldset.disabled = !work.choice.checked;
}

function setPhoto(work, source, message = fileHint) {
  if (work.source.startsWith('blob:')) URL.revokeObjectURL(work.source);
  work.source = source;
  if (source) work.preview.src = source;
  else work.preview.removeAttribute('src');
  work.preview.hidden = !source;
  work.hint.textContent = message;
}

works.forEach((work) => {
  work.choice.addEventListener('change', () => updateChoice(work));
  work.photo.addEventListener('change', () => {
    const file = work.photo.files[0];
    if (!file) return;
    if (!allowedTypes.has(file.type) || file.size === 0 || file.size > 2 * 1024 * 1024) {
      work.photo.value = '';
      setPhoto(work, '', 'Выберите JPG, PNG или WebP до 2 МБ.');
      return;
    }
    setPhoto(work, URL.createObjectURL(file), file.name);
  });
  work.preview.addEventListener('error', () => {
    if (!work.source) return;
    work.photo.value = '';
    setPhoto(work, '', 'Фото не открылось. Попробуйте другой файл.');
  });
});

function clearErrors() {
  address.setCustomValidity('');
  contact.setCustomValidity('');
  phone.setCustomValidity('');
  status.textContent = '';
  delete status.dataset.state;
}

function showError(message) {
  status.textContent = message;
  status.dataset.state = 'error';
}

function renderWork(work) {
  const node = workTemplate.content.cloneNode(true);
  const title = workLabels[work.id];
  const caption = work.caption.value.trim();
  node.querySelector('h3').textContent = title;
  if (work.source) {
    const figure = node.querySelector('figure');
    const image = figure.querySelector('img');
    image.src = work.source;
    image.alt = `Приложенное фото. ${title}`;
    figure.querySelector('figcaption').textContent = caption;
    figure.querySelector('figcaption').hidden = !caption;
    figure.hidden = false;
  } else {
    const note = node.querySelector('.work-note');
    note.textContent = caption ? `${caption} Фото не приложено.` : 'Фото не приложено.';
  }
  return node;
}

form.addEventListener('input', clearErrors);
document.querySelector('#fill-example').addEventListener('click', () => {
  works.forEach((work) => {
    work.choice.checked = true;
    updateChoice(work);
    work.photo.value = '';
    const example = exampleWorks[work.id];
    work.caption.value = example.caption;
    setPhoto(work, example.photo, example.photo ? 'Иллюстрация для примера' : fileHint);
  });
  address.value = 'Братск, ресторан «Пример»';
  form.elements.namedItem('access').value = 'После закрытия в 22:30. Со двора через служебный вход.';
  contact.value = 'Анна, управляющая рестораном';
  phone.value = '+7 000 000-00-00';
  clearErrors();
});

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const selected = works.filter(({ choice }) => choice.checked);
  const phoneValue = phone.value.trim();
  const digits = phoneValue.replace(/\D/g, '').length;

  clearErrors();
  if (!selected.length) {
    showError('Отметьте хотя бы один участок.');
    works[0].choice.focus();
    return;
  }
  if (!address.value.trim()) address.setCustomValidity('Укажите название ресторана или адрес.');
  if (!contact.value.trim()) contact.setCustomValidity('Укажите имя для связи.');
  if (!/^[+\d\s().-]+$/.test(phoneValue) || digits < 10 || digits > 15) {
    phone.setCustomValidity('Укажите телефон с кодом города или мобильного оператора.');
  }
  if (!form.reportValidity()) {
    showError('Проверьте объект и контакт для связи.');
    return;
  }

  for (const output of card.querySelectorAll('[data-value]')) {
    output.textContent = form.elements.namedItem(output.dataset.value).value.trim() || 'Не указано';
  }
  workList.replaceChildren(...selected.map(renderWork));
  requestPanel.hidden = true;
  card.hidden = false;
  card.focus();
  card.scrollIntoView({ block: 'start' });
});

function returnToForm() {
  card.hidden = true;
  workList.replaceChildren();
  requestPanel.hidden = false;
  works[0].choice.focus();
}

document.querySelector('#edit-request').addEventListener('click', returnToForm);
document.querySelector('#reset-request').addEventListener('click', () => {
  form.reset();
  works.forEach((work) => {
    updateChoice(work);
    setPhoto(work, '');
  });
  clearErrors();
  returnToForm();
});
