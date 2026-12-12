export function initializeToolbar(editor, name, save) {
  const tabButtons = Array.from(document.querySelectorAll(".tabs .tab"));
  const panels = {
    home: document.getElementById("homeTools"),
    insert: document.getElementById("insertTools"),
    view: document.getElementById("viewTools")
  };
  const tabKeys = ["home", "insert", "view"];

  function activateTab(key) {
    Object.entries(panels).forEach(([panelKey, panel]) => {
      panel.hidden = panelKey !== key;
    });
    tabButtons.forEach((button, index) => {
      const selected = tabKeys[index] === key;
      button.classList.toggle("selected", selected);
      button.setAttribute("aria-selected", String(selected));
      button.setAttribute("tabindex", selected ? "0" : "-1");
    });
  }

  tabButtons.forEach((button, index) => {
    button.type = "button";
    button.addEventListener("click", () => activateTab(tabKeys[index]));
  });
  activateTab("home");

  let zoom = 100;
  document.getElementById("zoomIn").addEventListener("click", () => {
    zoom = Math.min(150, zoom + 10);
    editor.style.zoom = zoom + "%";
  });
  document.getElementById("zoomOut").addEventListener("click", () => {
    zoom = Math.max(60, zoom - 10);
    editor.style.zoom = zoom + "%";
  });

  let focusMode = false;
  document.getElementById("focusBtn").addEventListener("click", () => {
    focusMode = !focusMode;
    document.querySelector(".topbar").hidden = focusMode;
    document.querySelector(".ribbon").hidden = focusMode;
    document.querySelectorAll(".side").forEach(side => side.hidden = focusMode);
  });

  document.getElementById("printBtn").addEventListener("click", () => window.print());
  document.getElementById("downloadBtn").addEventListener("click", () => {
    const safeTitle = name.value.replace(/[&<>"]/g, "");
    const html = '<!doctype html><meta charset="utf-8"><title>' + safeTitle +
      '</title><style>body{max-width:800px;margin:60px auto;font:16px/1.8 Calibri,Meiryo,sans-serif}</style>' +
      editor.innerHTML;
    const blob = new Blob([html], { type: "text/html;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = (name.value || "document") + ".html";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });

  document.getElementById("newBtn").addEventListener("click", () => {
    if (!confirm("現在の文書を空にして新規作成しますか？")) return;
    name.value = "ドキュメント";
    editor.innerHTML = "<p><br></p>";
    save();
  });
}
