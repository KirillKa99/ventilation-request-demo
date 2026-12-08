const form = document.querySelector('#request-form');
const request = document.querySelector('#request');
const scopes = [...form.querySelectorAll('input[name="scope"]')];
const contact = form.elements.namedItem('contact');
const phone = form.elements.namedItem('phone');
const address = form.elements.namedItem('address');
const note = form.elements.namedItem('note');
const photo = document.querySelector('#photo');
const photoState = document.querySelector('#photo-state');
const photoPreview = document.querySelector('#photo-preview');
const status = document.querySelector('#form-status');
const engineer = document.querySelector('#engineer');
const engineerValues = [...engineer.querySelectorAll('[data-value]')];
const engineerPhoto = document.querySelector('#engineer-photo');
const engineerPhotoNone = document.querySelector('#engineer-photo-none');
const fillExample = document.querySelector('#fill-example');
const startOver = document.querySelector('#start-over');
const initialPhotoState = photoState.textContent.trim();
const maxPhotoBytes = 10 * 1024 * 1024;

let selectedPhoto = null;
let previewObjectUrl = '';
let engineerObjectUrl = '';

engineer.tabIndex = -1;

function showStatus(message, state) {
  status.textContent = message;
  if (state) status.dataset.state = state;
  else delete status.dataset.state;
}

function showImage(image, source) {
  if (source) image.src = source;
  else image.removeAttribute('src');
  image.hidden = !source;
}

function updatePhotoPreview(image = null, message = initialPhotoState) {
  if (previewObjectUrl) URL.revokeObjectURL(previewObjectUrl);
  previewObjectUrl = image instanceof File ? URL.createObjectURL(image) : '';
  selectedPhoto = image;
  showImage(photoPreview, previewObjectUrl || image);
  photoState.textContent = message;
}

function clearErrors() {
  contact.setCustomValidity('');
  phone.setCustomValidity('');
  showStatus('');
}

photo.addEventListener('change', () => {
  const file = photo.files[0];
  if (!file) {
    updatePhotoPreview();
    return;
  }

  if (!file.type.startsWith('image/') || file.size === 0 || file.size > maxPhotoBytes) {
    photo.value = '';
    updatePhotoPreview(null, 'Выберите изображение размером до 10 МБ.');
    return;
  }

  updatePhotoPreview(file, `Фото добавлено · ${file.name}`);
});

photoPreview.addEventListener('error', () => {
  if (!selectedPhoto) return;
  photo.value = '';
  updatePhotoPreview(null, 'Фото не открылось. Попробуйте JPG, PNG или WebP.');
});

form.addEventListener('input', () => {
  if (status.dataset.state === 'error') clearErrors();
});

fillExample?.addEventListener('click', () => {
  scopes.forEach((scope, index) => {
    scope.checked = index < 2;
    scope.dispatchEvent(new Event('change', { bubbles: true }));
  });
  contact.value = 'Алексей, управляющий кафе';
  phone.value = '+7 000 000-00-00';
  if (address) address.value = 'Санкт-Петербург, кафе «Пример»';
  if (note) note.value = 'Кухня закрывается в 22:00. Осмотр удобнее после закрытия.';
  photo.value = '';
  const samplePhoto = fillExample.dataset.photo;
  if (samplePhoto) updatePhotoPreview(samplePhoto, 'Пример фото вытяжки');
  else updatePhotoPreview();
  clearErrors();
});

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const selectedScopes = scopes.filter(({ checked }) => checked);
  const phoneValue = phone.value.trim();
  const digitCount = phoneValue.replace(/\D/g, '').length;

  clearErrors();
  if (!selectedScopes.length) {
    showStatus('Выберите хотя бы один участок для чистки.', 'error');
    scopes[0]?.focus();
    return;
  }

  if (!contact.value.trim()) contact.setCustomValidity('Укажите, к кому обращаться.');
  if (!/^[+\d\s().-]+$/.test(phoneValue) || digitCount < 10 || digitCount > 15) {
    phone.setCustomValidity('Укажите телефон с кодом.');
  }
  if (!form.reportValidity()) {
    showStatus('Проверьте имя и телефон для связи.', 'error');
    return;
  }

  const values = {
    scope: selectedScopes.map(({ value }) => value).join(', '),
    contact: contact.value.trim(),
    phone: phoneValue,
    address: address?.value.trim(),
    note: note?.value.trim(),
  };

  engineerValues.forEach((field) => {
    field.textContent = values[field.dataset.value] || 'Не указано';
  });

  if (engineerObjectUrl) URL.revokeObjectURL(engineerObjectUrl);
  engineerObjectUrl = selectedPhoto instanceof File ? URL.createObjectURL(selectedPhoto) : '';
  const engineerImageSource = engineerObjectUrl || selectedPhoto;
  showImage(engineerPhoto, engineerImageSource);
  engineerPhotoNone.hidden = Boolean(engineerImageSource);
  engineer.hidden = false;
  request.hidden = true;
  showStatus('Карточка заявки готова.', 'success');
  engineer.focus();
});

startOver?.addEventListener('click', () => {
  form.reset();
  scopes.forEach((scope) => scope.dispatchEvent(new Event('change', { bubbles: true })));
  clearErrors();
  updatePhotoPreview();
  if (engineerObjectUrl) URL.revokeObjectURL(engineerObjectUrl);
  engineerObjectUrl = '';
  showImage(engineerPhoto, null);
  engineerPhotoNone.hidden = false;
  engineerValues.forEach((field) => {
    field.textContent = '';
  });
  engineer.hidden = true;
  request.hidden = false;
  scopes[0]?.focus();
});
