export function initializeToolbar(editor, name, save) {
  const tabs = [
    [".tab", "homeTools"],
    ["#insertTab", "insertTools"],
    ["#viewTab", "viewTools"]
  ];

  function showTools(activeId) {
    ["homeTools", "insertTools", "viewTools"].forEach(id => {
      document.getElementById(id).hidden = id !== activeId;
    });
    document.querySelectorAll(".tab").forEach(tab => tab.classList.remove("selected"));
    const activeTab = activeId === "homeTools"
      ? document.querySelector(".tab")
      : document.getElementById(activeId === "insertTools" ? "insertTab" : "viewTab");
    activeTab.classList.add("selected");
  }

  tabs.forEach(([selector, panel]) => {
    document.querySelector(selector).addEventListener("click", () => showTools(panel));
  });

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
    URL.revokeObjectURL(url);
  });

  document.getElementById("newBtn").addEventListener("click", () => {
    if (!confirm("現在の文書を空にして新規作成しますか？")) return;
    name.value = "ドキュメント";
    editor.innerHTML = "<p><br></p>";
    save();
  });
}
