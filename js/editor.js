export function updateWordCount(editor) {
  const text = editor.innerText.trim();
  const words = text.match(/[A-Za-z0-9]+|[^\s\x00-\x7F]/g) || [];
  document.getElementById("wordCount").textContent = words.length + " 文字・単語";
}

export function initializeEditing(editor, save) {
  editor.addEventListener("input", () => {
    save();
    updateWordCount(editor);
  });

  document.querySelectorAll("[data-cmd]").forEach(button => {
    button.addEventListener("click", () => {
      editor.focus();
      document.execCommand(button.dataset.cmd, false, null);
      save();
    });
  });

  document.getElementById("blockFormat").addEventListener("change", event => {
    editor.focus();
    document.execCommand("formatBlock", false, event.target.value);
    save();
  });

  document.getElementById("fontSize").addEventListener("change", event => {
    editor.focus();
    document.execCommand("fontSize", false, event.target.value);
    save();
  });

  document.getElementById("clearFormat").addEventListener("click", () => {
    editor.focus();
    document.execCommand("removeFormat");
    save();
  });

  document.addEventListener("keydown", event => {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "s") {
      event.preventDefault();
      save();
    }
  });

  updateWordCount(editor);
}

export function initializeInsertTools(editor, save) {
  document.getElementById("linkBtn").addEventListener("click", () => {
    const url = prompt("リンク先URL");
    if (url) {
      editor.focus();
      document.execCommand("createLink", false, url);
      save();
    }
  });

  document.getElementById("dateBtn").addEventListener("click", () => {
    editor.focus();
    document.execCommand("insertText", false, new Intl.DateTimeFormat("ja-JP").format(new Date()));
    save();
  });

  document.getElementById("ruleBtn").addEventListener("click", () => {
    editor.focus();
    document.execCommand("insertHorizontalRule");
    save();
  });
}
