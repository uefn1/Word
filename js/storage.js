const STORAGE_KEY = "word-editor-document-v1";

export function loadDocument(editor, name) {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
    if (!saved) return;
    name.value = saved.name || name.value;
    editor.innerHTML = saved.html || editor.innerHTML;
  } catch (error) {
    console.warn("保存データを読み込めませんでした。", error);
  }
}

export function saveDocument(editor, name, status) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      name: name.value,
      html: editor.innerHTML
    }));
    status.textContent = "保存済み";
  } catch (error) {
    status.textContent = "保存できません";
  }
}
