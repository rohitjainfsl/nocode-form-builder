// --- State ---
let state = {
  elements: [],
  selectedElementId: null,
  forms: JSON.parse(localStorage.getItem("saved_forms")) || [],
  currentFormName: "Untitled Form",
};

// --- DOM References ---
const dom = {
  previewContainer: null,
  propertiesContainer: null,
  noSelectionMsg: null,
  formTitle: null,
};

// --- Core Functions ---

const getDefaultLabel = (type) => {
  const labels = {
    text: "Text Input",
    textarea: "Text Area",
    select: "Select Menu",
    radio: "Radio Group",
    checkbox: "Checkboxes",
    datalist: "Datalist",
    date: "Date Picker",
    email: "Email Address",
    number: "Number Input",
    submit: "Submit Form",
  };
  return labels[type] || "New Element";
};

const addElement = (type) => {
  const id = "el-" + Date.now();
  const newElement = {
    id,
    type,
    label: getDefaultLabel(type),
    placeholder: type === "submit" ? "" : "Enter " + type + "...",
    required: false,
    autofocus: false,
    autocomplete: "on",
    options: ["select", "radio", "checkbox", "datalist"].includes(type)
      ? ["Option 1", "Option 2"]
      : [],
  };

  state.elements.push(newElement);
  selectElement(id);
};

const selectElement = (id) => {
  state.selectedElementId = id;
  render();
};

const updateElement = (id, props) => {
  const el = state.elements.find((e) => e.id === id);
  if (el) {
    Object.assign(el, props);
    renderPreview();
  }
};

const removeElement = (id) => {
  state.elements = state.elements.filter((e) => e.id !== id);
  if (state.selectedElementId === id) state.selectedElementId = null;
  render();
};

const saveForm = () => {
  const name = prompt("Enter form name:", state.currentFormName);
  if (!name) return;

  state.currentFormName = name;
  dom.formTitle.textContent = name;

  const formData = {
    id: Date.now(),
    name: name,
    elements: state.elements,
  };

  state.forms.push(formData);
  localStorage.setItem("saved_forms", JSON.stringify(state.forms));
  alert("Form saved successfully!");
};

const newForm = () => {
  if (confirm("Create a new form? Unsaved changes will be lost.")) {
    state.elements = [];
    state.selectedElementId = null;
    state.currentFormName = "Untitled Form";
    dom.formTitle.textContent = state.currentFormName;
    render();
  }
};

const loadForm = (id) => {
  const form = state.forms.find((f) => f.id === id);
  if (form) {
    state.elements = JSON.parse(JSON.stringify(form.elements));
    state.currentFormName = form.name;
    dom.formTitle.textContent = form.name;
    state.selectedElementId = null;
    closeModal();
    render();
  }
};

const showSavedForms = () => {
  const modal = document.getElementById("forms-modal");
  const list = document.getElementById("saved-forms-list");
  modal.classList.remove("hidden");

  list.innerHTML = state.forms.length ? "" : "<p>No saved forms found.</p>";
  state.forms.forEach((form) => {
    const item = document.createElement("div");
    item.className = "saved-form-item";
    item.innerHTML = `
      <span>${form.name} (${form.elements.length} elements)</span>
      <button class="btn secondary" onclick="loadForm(${form.id})">Load</button>
    `;
    list.appendChild(item);
  });
};

const closeModal = () => {
  document.getElementById("forms-modal").classList.add("hidden");
};

// --- Rendering Logic ---

const render = () => {
  renderPreview();
  renderProperties();
};

const renderPreview = () => {
  if (state.elements.length === 0) {
    dom.previewContainer.innerHTML =
      '<div class="empty-state"><p>Click a component to add it to your form</p></div>';
    return;
  }

  dom.previewContainer.innerHTML = "";
  state.elements.forEach((el, index) => {
    const wrapper = document.createElement("div");
    wrapper.className = `form-element ${state.selectedElementId === el.id ? "selected" : ""}`;
    wrapper.draggable = true;

    // Drag events
    wrapper.ondragstart = (e) => {
      e.dataTransfer.setData("text/plain", index);
      wrapper.classList.add("dragging");
    };
    wrapper.ondragend = () => wrapper.classList.remove("dragging");
    wrapper.ondragover = (e) => e.preventDefault();
    wrapper.ondrop = (e) => {
      e.preventDefault();
      const fromIndex = parseInt(e.dataTransfer.getData("text/plain"));
      const toIndex = index;
      if (fromIndex !== toIndex) {
        const movedItem = state.elements.splice(fromIndex, 1)[0];
        state.elements.splice(toIndex, 0, movedItem);
        render();
      }
    };

    wrapper.onclick = (e) => {
      e.stopPropagation();
      selectElement(el.id);
    };

    if (el.type !== "submit") {
      const label = document.createElement("label");
      label.textContent = el.label;
      wrapper.appendChild(label);
    }

    let input;
    if (el.type === "textarea") {
      input = document.createElement("textarea");
      input.placeholder = el.placeholder;
    } else if (el.type === "select") {
      input = document.createElement("select");
      el.options.forEach((opt) => {
        const o = document.createElement("option");
        o.textContent = opt;
        input.appendChild(o);
      });
    } else if (el.type === "radio" || el.type === "checkbox") {
      input = document.createElement("div");
      input.className = "options-group";
      el.options.forEach((opt) => {
        const labelItem = document.createElement("label");
        labelItem.className = "option-item";
        const r = document.createElement("input");
        r.type = el.type;
        r.name = el.type === "radio" ? el.id : el.id + "-" + opt;
        labelItem.appendChild(r);
        labelItem.append(opt);
        input.appendChild(labelItem);
      });
    } else if (el.type === "datalist") {
      input = document.createElement("input");
      input.setAttribute("list", el.id + "-list");
      input.placeholder = el.placeholder;
      const dl = document.createElement("datalist");
      dl.id = el.id + "-list";
      el.options.forEach((opt) => {
        const o = document.createElement("option");
        o.value = opt;
        dl.appendChild(o);
      });
      wrapper.appendChild(dl);
    } else if (el.type === "submit") {
      input = document.createElement("button");
      input.className = "preview-submit-btn";
      input.textContent = el.label;
      input.type = "button";
    } else {
      input = document.createElement("input");
      input.type = el.type;
      input.placeholder = el.placeholder;
    }

    if (el.autofocus && input.tagName !== "BUTTON") input.autofocus = true;
    if (el.autocomplete && input.tagName !== "BUTTON")
      input.autocomplete = el.autocomplete;

    wrapper.appendChild(input);

    const actions = document.createElement("div");
    actions.className = "element-actions";
    const delBtn = document.createElement("button");
    delBtn.className = "delete-btn";
    delBtn.innerHTML = "Delete";
    delBtn.onclick = (e) => {
      e.stopPropagation();
      removeElement(el.id);
    };
    actions.appendChild(delBtn);
    wrapper.appendChild(actions);

    dom.previewContainer.appendChild(wrapper);
  });
};

const renderProperties = () => {
  const el = state.elements.find((e) => e.id === state.selectedElementId);
  if (!el) {
    dom.noSelectionMsg.classList.remove("hidden");
    dom.propertiesContainer.classList.add("hidden");
    return;
  }

  dom.noSelectionMsg.classList.add("hidden");
  dom.propertiesContainer.classList.remove("hidden");

  const showPlaceholder = !["radio", "checkbox", "submit"].includes(el.type);

  let html = `
    <div class="prop-group">
      <label>${el.type === "submit" ? "Button Text" : "Label"}</label>
      <input type="text" value="${el.label}" oninput="updateElement('${el.id}', {label: this.value})">
    </div>
    ${
      showPlaceholder
        ? `
    <div class="prop-group">
      <label>Placeholder</label>
      <input type="text" value="${el.placeholder || ""}" oninput="updateElement('${el.id}', {placeholder: this.value})">
    </div>
    `
        : ""
    }
  `;

  if (el.type !== "submit") {
    html += `
      <div class="prop-group">
        <label>Autofocus</label>
        <select onchange="updateElement('${el.id}', {autofocus: this.value === 'true'})">
          <option value="false" ${!el.autofocus ? "selected" : ""}>No</option>
          <option value="true" ${el.autofocus ? "selected" : ""}>Yes</option>
        </select>
      </div>
      <div class="prop-group">
        <label>Autocomplete</label>
        <select onchange="updateElement('${el.id}', {autocomplete: this.value})">
          <option value="on" ${el.autocomplete === "on" ? "selected" : ""}>On</option>
          <option value="off" ${el.autocomplete === "off" ? "selected" : ""}>Off</option>
        </select>
      </div>
    `;
  }

  if (["select", "radio", "checkbox", "datalist"].includes(el.type)) {
    html += `
      <div class="prop-group">
        <label>Options (comma separated)</label>
        <textarea oninput="updateElement('${el.id}', {options: this.value.split(',').map(s => s.trim())})">${el.options.join(", ")}</textarea>
      </div>
    `;
  }

  dom.propertiesContainer.innerHTML = html;
};

// --- Initialization ---

const init = () => {
  // Setup DOM References
  dom.previewContainer = document.getElementById("form-preview");
  dom.propertiesContainer = document.getElementById(
    "properties-form-container",
  );
  dom.noSelectionMsg = document.getElementById("no-selection-msg");
  dom.formTitle = document.getElementById("form-title");

  // Event Listeners
  document.querySelectorAll(".component-item").forEach((item) => {
    item.addEventListener("click", () => addElement(item.dataset.type));
  });

  document.getElementById("save-form-btn").addEventListener("click", saveForm);
  document.getElementById("new-form-btn").addEventListener("click", newForm);
  document
    .getElementById("saved-forms-btn")
    .addEventListener("click", showSavedForms);
  document.getElementById("close-modal").addEventListener("click", closeModal);

  // Initial Render
  render();
};

// Expose functions to window for attribute-based event handlers (oninput, onclick, etc.)
window.updateElement = updateElement;
window.loadForm = loadForm;

// Run Init
document.addEventListener("DOMContentLoaded", init);
