import { loadDocument, saveDocument } from "./storage.js";
import { initializeEditing, initializeInsertTools } from "./editor.js";
import { initializeToolbar } from "./toolbar.js";
import { initializeFileMenu } from "./file-menu.js";

const editor = document.getElementById("editor");
const name = document.getElementById("docname");
const status = document.getElementById("saveStatus");

const save = () => saveDocument(editor, name, status);

loadDocument(editor, name);
initializeEditing(editor, save);
initializeInsertTools(editor, save);
initializeToolbar(editor, name, save);
initializeFileMenu(editor, name, save);
name.addEventListener("input", save);
