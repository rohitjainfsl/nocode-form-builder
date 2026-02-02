class FormBuilder {
  constructor() {
    this.elements = [];
    this.selectedElementId = null;
    this.forms = JSON.parse(localStorage.getItem("saved_forms")) || [];
    this.currentFormName = "Untitled Form";

    this.init();
  }

  init() {
    // DOM Elements
    this.previewContainer = document.getElementById("form-preview");
    this.propertiesContainer = document.getElementById(
      "properties-form-container",
    );
    this.noSelectionMsg = document.getElementById("no-selection-msg");
    this.formTitle = document.getElementById("form-title");

    // Event Listeners
    document.querySelectorAll(".component-item").forEach((item) => {
      item.addEventListener("click", () => this.addElement(item.dataset.type));
    });

    document
      .getElementById("save-form-btn")
      .addEventListener("click", () => this.saveForm());
    document
      .getElementById("new-form-btn")
      .addEventListener("click", () => this.newForm());
    document
      .getElementById("saved-forms-btn")
      .addEventListener("click", () => this.showSavedForms());
    document
      .getElementById("close-modal")
      .addEventListener("click", () => this.closeModal());

    // Initial Render
    this.render();
  }

  addElement(type) {
    const id = "el-" + Date.now();
    const newElement = {
      id,
      type,
      label: this.getDefaultLabel(type),
      placeholder: type === "submit" ? "" : "Enter " + type + "...",
      required: false,
      autofocus: false,
      autocomplete: "on",
      options: ["select", "radio", "checkbox", "datalist"].includes(type)
        ? ["Option 1", "Option 2"]
        : [],
    };

    this.elements.push(newElement);
    this.selectElement(id);
    this.render();
  }

  getDefaultLabel(type) {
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
  }

  selectElement(id) {
    this.selectedElementId = id;
    this.render();
  }

  updateElement(id, props) {
    const el = this.elements.find((e) => e.id === id);
    if (el) {
      Object.assign(el, props);
      this.renderPreview();
    }
  }

  removeElement(id) {
    this.elements = this.elements.filter((e) => e.id !== id);
    if (this.selectedElementId === id) this.selectedElementId = null;
    this.render();
  }

  render() {
    this.renderPreview();
    this.renderProperties();
  }

  renderPreview() {
    if (this.elements.length === 0) {
      this.previewContainer.innerHTML =
        '<div class="empty-state"><p>Click a component to add it to your form</p></div>';
      return;
    }

    this.previewContainer.innerHTML = "";
    this.elements.forEach((el, index) => {
      const wrapper = document.createElement("div");
      wrapper.className = `form-element ${this.selectedElementId === el.id ? "selected" : ""}`;
      wrapper.draggable = true;

      // Drag events
      wrapper.ondragstart = (e) => {
        e.dataTransfer.setData("text/plain", index);
        wrapper.classList.add("dragging");
      };

      wrapper.ondragend = () => {
        wrapper.classList.remove("dragging");
      };

      wrapper.ondragover = (e) => {
        e.preventDefault();
      };

      wrapper.ondrop = (e) => {
        e.preventDefault();
        const fromIndex = parseInt(e.dataTransfer.getData("text/plain"));
        const toIndex = index;
        if (fromIndex !== toIndex) {
          const movedItem = this.elements.splice(fromIndex, 1)[0];
          this.elements.splice(toIndex, 0, movedItem);
          this.render();
        }
      };

      wrapper.onclick = (e) => {
        e.stopPropagation();
        this.selectElement(el.id);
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
          const label = document.createElement("label");
          label.className = "option-item";
          const r = document.createElement("input");
          r.type = el.type;
          r.name = el.type === "radio" ? el.id : el.id + "-" + opt;
          label.appendChild(r);
          label.append(opt);
          input.appendChild(label);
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
        this.removeElement(el.id);
      };
      actions.appendChild(delBtn);
      wrapper.appendChild(actions);

      this.previewContainer.appendChild(wrapper);
    });
  }

  renderProperties() {
    const el = this.elements.find((e) => e.id === this.selectedElementId);
    if (!el) {
      this.noSelectionMsg.classList.remove("hidden");
      this.propertiesContainer.classList.add("hidden");
      return;
    }

    this.noSelectionMsg.classList.add("hidden");
    this.propertiesContainer.classList.remove("hidden");

    const showPlaceholder = !["radio", "checkbox", "submit"].includes(el.type);

    let html = `
      <div class="prop-group">
        <label>${el.type === "submit" ? "Button Text" : "Label"}</label>
        <input type="text" value="${el.label}" oninput="builder.updateElement('${el.id}', {label: this.value})">
      </div>
      ${
        showPlaceholder
          ? `
      <div class="prop-group">
        <label>Placeholder</label>
        <input type="text" value="${el.placeholder || ""}" oninput="builder.updateElement('${el.id}', {placeholder: this.value})">
      </div>
      `
          : ""
      }
    `;

    if (el.type !== "submit") {
      html += `
        <div class="prop-group">
          <label>Autofocus</label>
          <select onchange="builder.updateElement('${el.id}', {autofocus: this.value === 'true'})">
            <option value="false" ${!el.autofocus ? "selected" : ""}>No</option>
            <option value="true" ${el.autofocus ? "selected" : ""}>Yes</option>
          </select>
        </div>
        <div class="prop-group">
          <label>Autocomplete</label>
          <select onchange="builder.updateElement('${el.id}', {autocomplete: this.value})">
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
          <textarea oninput="builder.updateElement('${el.id}', {options: this.value.split(',').map(s => s.trim())})">${el.options.join(", ")}</textarea>
        </div>
      `;
    }

    this.propertiesContainer.innerHTML = html;
  }

  saveForm() {
    const name = prompt("Enter form name:", this.currentFormName);
    if (!name) return;

    this.currentFormName = name;
    this.formTitle.textContent = name;

    const formData = {
      id: Date.now(),
      name: name,
      elements: this.elements,
    };

    this.forms.push(formData);
    localStorage.setItem("saved_forms", JSON.stringify(this.forms));
    alert("Form saved successfully!");
  }

  newForm() {
    if (confirm("Create a new form? Unsaved changes will be lost.")) {
      this.elements = [];
      this.selectedElementId = null;
      this.currentFormName = "Untitled Form";
      this.formTitle.textContent = this.currentFormName;
      this.render();
    }
  }

  showSavedForms() {
    const modal = document.getElementById("forms-modal");
    const list = document.getElementById("saved-forms-list");
    modal.classList.remove("hidden");

    list.innerHTML = this.forms.length ? "" : "<p>No saved forms found.</p>";
    this.forms.forEach((form) => {
      const item = document.createElement("div");
      item.className = "saved-form-item";
      item.innerHTML = `
        <span>${form.name} (${form.elements.length} elements)</span>
        <button class="btn secondary" onclick="builder.loadForm(${form.id})">Load</button>
      `;
      list.appendChild(item);
    });
  }

  loadForm(id) {
    const form = this.forms.find((f) => f.id === id);
    if (form) {
      this.elements = JSON.parse(JSON.stringify(form.elements));
      this.currentFormName = form.name;
      this.formTitle.textContent = form.name;
      this.selectedElementId = null;
      this.closeModal();
      this.render();
    }
  }

  closeModal() {
    document.getElementById("forms-modal").classList.add("hidden");
  }
}

const builder = new FormBuilder();
window.builder = builder;
