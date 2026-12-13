const initialTasks = [
  "Сделать проектную работу",
  "Полить цветы",
  "Пройти туториал по Реакту",
  "Сделать фронт для своего проекта",
  "Прогуляться по улице в солнечный день",
  "Помыть посуду",
];
const storageKey = "tasks";
const listElement = document.querySelector(".to-do__list");
const formElement = document.querySelector(".to-do__form");
const inputElement = document.querySelector(".to-do__input");
const itemTemplate = document.querySelector("#to-do__item-template");

function loadTasks() {
  try {
    const tasks = JSON.parse(localStorage.getItem(storageKey));
    if (
      Array.isArray(tasks) &&
      tasks.every((task) => typeof task === "string")
    ) {
      return tasks;
    }
  } catch {}
  return initialTasks;
}

function getTasksFromDOM() {
  const taskNames = listElement.querySelectorAll(".to-do__item-text");
  return Array.from(taskNames, (element) => element.textContent);
}

function saveTasks(tasks) {
  localStorage.setItem(storageKey, JSON.stringify(tasks));
}

function persistList() {
  saveTasks(getTasksFromDOM());
}

function createItem(item) {
  const clone = itemTemplate.content
    .querySelector(".to-do__item")
    .cloneNode(true);
  const textElement = clone.querySelector(".to-do__item-text");
  const deleteButton = clone.querySelector(".to-do__item-button_type_delete");
  const duplicateButton = clone.querySelector(
    ".to-do__item-button_type_duplicate",
  );
  const editButton = clone.querySelector(".to-do__item-button_type_edit");
  let previousText = item;
  textElement.textContent = item;

  deleteButton.addEventListener("click", () => {
    clone.remove();
    persistList();
  });
  duplicateButton.addEventListener("click", () => {
    listElement.prepend(createItem(textElement.textContent));
    persistList();
  });
  editButton.addEventListener("click", () => {
    previousText = textElement.textContent;
    textElement.contentEditable = "true";
    textElement.focus();
  });
  textElement.addEventListener("paste", (event) => {
    event.preventDefault();
    const selection = window.getSelection();
    if (!selection.rangeCount) return;
    const range = selection.getRangeAt(0);
    const pastedText = document.createTextNode(
      event.clipboardData.getData("text/plain"),
    );
    range.deleteContents();
    range.insertNode(pastedText);
    selection.collapse(pastedText, pastedText.length);
  });
  textElement.addEventListener("keydown", (event) => {
    if (event.key === "Escape" || event.key === "Enter") {
      event.preventDefault();
      if (event.key === "Escape") textElement.textContent = previousText;
      editButton.focus();
    }
  });
  textElement.addEventListener("blur", () => {
    textElement.contentEditable = "false";
    textElement.textContent = textElement.textContent.trim() || previousText;
    persistList();
  });
  return clone;
}

loadTasks().forEach((task) => listElement.append(createItem(task)));
formElement.addEventListener("submit", (event) => {
  event.preventDefault();
  const task = inputElement.value.trim();
  if (!task) return;
  listElement.prepend(createItem(task));
  persistList();
  formElement.reset();
  inputElement.focus();
});
