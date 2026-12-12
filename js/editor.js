export function updateWordCount(editor) {
  const text = editor.innerText.trim();
  const words = text.match(/[A-Za-z0-9]+|[^\s\x00-\x7F]/g) || [];
  document.getElementById("wordCount").textContent = words.length + " 文字・単語";
}

export function initializeEditing(editor, save) {
  let savedRange = null;
  const rememberSelection = () => {
    const selection = window.getSelection();
    if (selection && selection.rangeCount && editor.contains(selection.anchorNode)) {
      savedRange = selection.getRangeAt(0).cloneRange();
    }
  };
  const restoreSelection = () => {
    editor.focus();
    if (savedRange) {
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(savedRange);
    }
  };
  document.querySelectorAll(".tools button, .tools select").forEach(control => {
    control.addEventListener("mousedown", rememberSelection);
  });
  editor.addEventListener("mouseup", rememberSelection);
  editor.addEventListener("keyup", rememberSelection);
  editor.addEventListener("input", () => {
    save();
    updateWordCount(editor);
  });

  document.querySelectorAll("[data-cmd]").forEach(button => {
    button.addEventListener("click", () => {
      restoreSelection();
      document.execCommand(button.dataset.cmd, false, null);
      rememberSelection();
      save();
    });
  });

  document.getElementById("blockFormat").addEventListener("change", event => {
    restoreSelection();
    document.execCommand("formatBlock", false, event.target.value);
    rememberSelection();
    save();
  });

  document.getElementById("fontSize").addEventListener("change", event => {
    restoreSelection();
    document.execCommand("fontSize", false, event.target.value);
    rememberSelection();
    save();
  });

  document.getElementById("clearFormat").addEventListener("click", () => {
    restoreSelection();
    document.execCommand("removeFormat");
    rememberSelection();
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
  let savedRange = null;
  const rememberSelection = () => {
    const selection = window.getSelection();
    if (selection && selection.rangeCount && editor.contains(selection.anchorNode)) {
      savedRange = selection.getRangeAt(0).cloneRange();
    }
  };
  const restoreSelection = () => {
    editor.focus();
    if (savedRange) {
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(savedRange);
    }
  };

  document.querySelectorAll("#insertTools button").forEach(button => {
    button.addEventListener("mousedown", rememberSelection);
  });
  editor.addEventListener("mouseup", rememberSelection);
  editor.addEventListener("keyup", rememberSelection);
  editor.addEventListener("input", rememberSelection);

  document.getElementById("linkBtn").addEventListener("click", () => {
    const url = prompt("リンク先URL");
    if (url) {
      restoreSelection();
      document.execCommand("createLink", false, url);
      rememberSelection();
      save();
    }
  });

  document.getElementById("dateBtn").addEventListener("click", () => {
    restoreSelection();
    document.execCommand("insertText", false, new Intl.DateTimeFormat("ja-JP").format(new Date()));
    rememberSelection();
    save();
  });

  document.getElementById("ruleBtn").addEventListener("click", () => {
    restoreSelection();
    document.execCommand("insertHorizontalRule");
    rememberSelection();
    save();
  });
}
