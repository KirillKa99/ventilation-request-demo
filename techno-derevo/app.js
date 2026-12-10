(() => {
  const cases = window.DEMO_CASES;
  const caseId = new URLSearchParams(location.search).get("case") || Object.keys(cases || {})[0];
  const selectedCase = cases && Object.hasOwn(cases, caseId) ? cases[caseId] : null;
  const byId = (id) => document.getElementById(id);

  if (!selectedCase) {
    byId("unavailable").hidden = false;
    return;
  }

  const storageKey = "laser-order-demos:v1:" + caseId;
  const testContact = "Тестовый клиент";
  const form = byId("order-form");
  const fileSpecs = selectedCase.files || [];
  const demoAssets = new Set([
    "korobka-180x110.dxf",
  ]);
  const fields = new Map();
  const files = new Map();
  let savedOrder = restoreOrder();

  function make(tag, attributes = {}, value = "") {
    const node = document.createElement(tag);
    for (const [name, content] of Object.entries(attributes)) node.setAttribute(name, content);
    node.textContent = value;
    return node;
  }

  function restoreOrder() {
    try {
      const data = JSON.parse(localStorage.getItem(storageKey));
      if (data && typeof data.number === "string" && Array.isArray(data.fields) && Array.isArray(data.files)) {
        return data;
      }
    } catch {
      return null;
    }
    return null;
  }

  function storeOrder(order) {
    try {
      localStorage.setItem(storageKey, JSON.stringify(order));
      return true;
    } catch {
      return false;
    }
  }

  function buildField(spec) {
    const id = "field-" + spec.id;
    const row = make("div", { class: "field" });
    const label = make("label", { for: id }, spec.label);
    const input = spec.options?.length
      ? make("select", { id, name: spec.id })
      : make("input", { id, name: spec.id, type: spec.type || "text" });

    for (const option of spec.options || []) {
      const label = typeof option === "string" ? option : option.label;
      const value = typeof option === "string" ? option : option.value;
      input.append(make("option", { value }, label));
    }

    input.required = spec.required !== false;
    if (input.type === "number") {
      input.min = spec.min ?? 1;
      input.step = spec.step ?? 1;
      if (spec.max !== undefined) input.max = spec.max;
    } else if (input.tagName === "INPUT") {
      input.maxLength = 100;
      input.autocomplete = "off";
    }

    input.value = spec.value ?? "";
    fields.set(spec.id, { spec, input });
    row.append(label, input);
    return row;
  }

  function buildFile(spec) {
    const id = "file-" + spec.id;
    const row = make("div", { class: "file-row" });
    const label = make("label", { for: id, class: "file-drop" });
    const icon = make("span", { class: "file-icon", "aria-hidden": "true" });
    const text = make("span", { class: "file-copy" });
    const name = make("span", { class: "file-name", id: id + "-name", "aria-live": "polite" }, "Файл не выбран");
    const input = make("input", {
      id,
      class: "file-input",
      type: "file",
      "aria-describedby": id + "-name",
    });

    if (spec.accept) input.accept = spec.accept;
    text.append(make("strong", {}, spec.label), name);
    label.append(icon, text, make("span", { class: "file-action", "aria-hidden": "true" }, "Выбрать"));
    row.append(input, label);
    files.set(spec.id, { spec, input, name, selected: "", sample: false });

    input.addEventListener("change", () => {
      if (input.files.length) setAttachment(files.get(spec.id), input.files[0].name);
    });
    return row;
  }

  function setAttachment(file, name, sample = false) {
    file.selected = name;
    file.sample = sample;
    file.name.textContent = name || "Файл не выбран";
    file.name.closest(".file-row").classList.toggle("is-attached", Boolean(name));
    updateSummary();
  }

  function getValues() {
    return Array.from(fields.values(), ({ spec, input }) => {
      const value = input.tagName === "SELECT" ? input.selectedOptions[0]?.textContent : input.value;
      return { label: spec.label, value: (value || "").trim() };
    });
  }

  function getAttachments() {
    return Array.from(files.values(), ({ spec, selected, sample }) => ({
      label: spec.label,
      value: selected,
      sample,
    }));
  }

  function populateDetails(target, values, attachments, openSamples = false) {
    target.replaceChildren();
    const entries = [
      ...values,
      ...attachments,
      { label: "Контакт", value: testContact },
    ];
    for (const { label, value, sample } of entries) {
      const row = make("div", { class: "details-row" });
      const needsLink = openSamples && sample && demoAssets.has(value);
      const description = make("dd", {}, needsLink ? "" : value || "—");

      if (needsLink) {
        description.append(make("a", {
          href: "samples/" + encodeURIComponent(value),
          target: "_blank",
          rel: "noopener",
          "aria-label": "Открыть тестовый файл " + value,
        }, value));
      }

      row.append(make("dt", {}, label), description);
      target.append(row);
    }
  }

  function updateSummary() {
    populateDetails(byId("live-details"), getValues(), getAttachments());
    byId("form-error").hidden = true;
  }

  function renderManager() {
    byId("manager-empty").hidden = Boolean(savedOrder);
    byId("manager-card").hidden = !savedOrder;
    if (!savedOrder) return;

    populateDetails(byId("manager-details"), savedOrder.fields, savedOrder.files, true);
    byId("order-number").textContent = "Пробная заявка № " + savedOrder.number;
  }

  function showView(focusHeading = false) {
    const manager = location.hash === "#manager";
    byId("order-view").hidden = manager;
    byId("manager-view").hidden = !manager;
    byId("open-order").removeAttribute("aria-current");
    byId("open-manager").removeAttribute("aria-current");
    byId(manager ? "open-manager" : "open-order").setAttribute("aria-current", "page");

    if (manager) renderManager();
    if (focusHeading) {
      byId(manager ? "manager-title" : "order-title").focus({ preventScroll: true });
      window.scrollTo(0, 0);
    }
  }

  function showFormError(text, input) {
    const message = byId("form-error");
    message.textContent = text;
    message.hidden = false;
    input.focus();
  }

  function submitOrder(event) {
    event.preventDefault();
    const missingField = Array.from(fields.values()).find(
      ({ spec, input }) => spec.required !== false && !input.value.trim()
    );
    if (missingField) {
      showFormError("Заполните поле «" + missingField.spec.label + "».", missingField.input);
      return;
    }

    const missingFile = Array.from(files.values()).find(
      ({ spec, selected }) => spec.required !== false && !selected
    );
    if (missingFile) {
      showFormError("Добавьте вложение «" + missingFile.spec.label + "».", missingFile.input);
      return;
    }

    savedOrder = {
      number: Date.now().toString(36).slice(-5).toUpperCase(),
      fields: getValues(),
      files: getAttachments(),
    };
    const persisted = storeOrder(savedOrder);
    const status = byId("demo-status");
    status.textContent = persisted
      ? "Пробная заявка собрана."
      : "Пробная заявка собрана до закрытия страницы.";
    status.hidden = false;
    location.hash = "manager";
    showView(true);
  }

  const { brand, title, subtitle, managerHint, primaryLabel } = selectedCase;
  document.title = title + " · " + brand;
  byId("brand-name").textContent = brand;
  byId("order-title").textContent = title;
  byId("order-subtitle").textContent = subtitle || "";
  byId("order-subtitle").hidden = !subtitle;
  byId("saved-title").textContent = title;

  for (const id of ["live-hint", "manager-hint"]) {
    byId(id).textContent = managerHint || "";
    byId(id).hidden = !managerHint;
  }
  if (primaryLabel) byId("submit-demo").textContent = primaryLabel;
  form.querySelector(".note").textContent =
    "Пробная заявка сохраняется в этом браузере. Для своих файлов сохраняются только названия.";

  byId("case-fields").append(...selectedCase.fields.map(buildField));
  byId("case-files").append(...fileSpecs.map(buildFile));
  byId("attachments").hidden = !fileSpecs.length;
  byId("use-sample-files").hidden = !fileSpecs.some((spec) => spec.sample);

  byId("use-sample-files").addEventListener("click", () => {
    for (const file of files.values()) {
      if (file.spec.sample && !file.selected) setAttachment(file, file.spec.sample, true);
    }
  });
  window.addEventListener("hashchange", () => showView(true));
  byId("brand").addEventListener("click", () => showView());
  form.addEventListener("input", updateSummary);
  form.addEventListener("submit", submitOrder);
  updateSummary();
  showView();
})();
