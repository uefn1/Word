export function initializeToolbar(editor, name, save) {
  const tabButtons = Array.from(document.querySelectorAll(".tabs .tab"));
  const panels = Array.from(document.querySelectorAll(".tools[role='tabpanel']"));
  function activateTab(panelId) {
    panels.forEach(panel => { panel.hidden = panel.id !== panelId; });
    tabButtons.forEach(button => {
      const selected = button.dataset.panel === panelId;
      button.classList.toggle("selected", selected);
      button.setAttribute("aria-selected", String(selected));
      button.tabIndex = selected ? 0 : -1;
    });
  }
  tabButtons.forEach(button => button.addEventListener("click", () => activateTab(button.dataset.panel)));
  activateTab("homeTools");
  document.getElementById("saveNow").addEventListener("click", save);
  document.getElementById("fileSave").addEventListener("click", save);
  document.getElementById("fileNew").addEventListener("click", () => document.getElementById("newBtn").click());
  document.getElementById("fileDownload").addEventListener("click", () => document.getElementById("downloadBtn").click());
  document.getElementById("filePrint").addEventListener("click", () => window.print());
  document.getElementById("themeDefault").addEventListener("click", () => { editor.style.fontFamily = '"Calibri", "Yu Gothic", Meiryo, sans-serif'; });
  document.getElementById("themeSerif").addEventListener("click", () => { editor.style.fontFamily = '"Yu Mincho", "MS PMincho", serif'; });
  document.getElementById("insertToc").addEventListener("click", () => { editor.focus(); document.execCommand("insertHTML", false, '<h2>目次</h2><p>見出しを設定すると、ここに目次を作成できます。</p>'); save(); });
  document.getElementById("insertFootnote").addEventListener("click", () => { editor.focus(); document.execCommand("insertHTML", false, '<sup>[1]</sup>'); save(); });
  document.getElementById("mailMergeInfo").addEventListener("click", () => alert("差し込み印刷の編集機能は今後追加予定です。"));
  document.getElementById("helpShortcuts").addEventListener("click", () => alert("Ctrl+B: 太字\nCtrl+I: 斜体\nCtrl+U: 下線\nCtrl+S: 保存\nCtrl+F: 検索"));
  document.getElementById("aboutEditor").addEventListener("click", () => alert("Wordのデスクトップ版UIを参考にしたブラウザー文書エディターです。"));
  let zoom = 100;
  const updateZoom = () => {
    editor.style.zoom = zoom + "%";
    document.getElementById("zoomLevel").textContent = zoom + "%";
    document.getElementById("footerZoom").textContent = zoom + "%";
  };
  document.getElementById("zoomIn").addEventListener("click", () => { zoom = Math.min(160, zoom + 10); updateZoom(); });
  document.getElementById("zoomOut").addEventListener("click", () => { zoom = Math.max(60, zoom - 10); updateZoom(); });
  document.getElementById("focusBtn").addEventListener("click", () => document.body.classList.toggle("focus-mode"));
  document.getElementById("pageOrientation").addEventListener("change", e => editor.classList.toggle("landscape", e.target.value === "landscape"));
  document.getElementById("pageMargins").addEventListener("change", e => {
    editor.style.padding = ({normal:"85px 88px",narrow:"48px 52px",wide:"105px 120px"})[e.target.value];
  });
  document.getElementById("wordCountBtn").addEventListener("click", () => {
    const count = (editor.innerText.trim().match(/[A-Za-z0-9]+|[^\s\x00-\x7F]/g) || []).length;
    alert("文字数・単語数: " + count);
  });
  document.getElementById("spellcheckBtn").addEventListener("click", () => {
    editor.spellcheck = !editor.spellcheck;
    document.getElementById("spellcheckBtn").classList.toggle("active", editor.spellcheck);
  });
  const find = () => {
    const q = document.getElementById("quickFind").value.trim();
    if (!q) return;
    editor.focus();
    if (!window.find(q, false, false, true, false, false, false)) alert("「" + q + "」は見つかりませんでした。");
  };
  document.getElementById("findBtn").addEventListener("click", find);
  document.getElementById("quickFind").addEventListener("keydown", e => { if (e.key === "Enter") find(); });
  document.getElementById("insertPageBreak").addEventListener("click", () => {
    editor.focus();
    document.execCommand("insertHTML", false, '<div style="break-before:page"></div><p><br></p>');
    save();
  });
  document.getElementById("printBtn").addEventListener("click", () => window.print());
  document.getElementById("downloadBtn").addEventListener("click", () => {
    const title = name.value.replace(/[&<>"]/g, "");
    const html = '<!doctype html><meta charset="utf-8"><title>' + title + '</title><style>body{max-width:800px;margin:60px auto;font:16px/1.8 Calibri,Meiryo,sans-serif}</style>' + editor.innerHTML;
    const url = URL.createObjectURL(new Blob([html], {type:"text/html;charset=utf-8"}));
    const a = document.createElement("a"); a.href = url; a.download = (name.value || "document") + ".html"; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
  document.getElementById("newBtn").addEventListener("click", () => {
    if (!confirm("現在の文書を空にして新規作成しますか？")) return;
    name.value = "ドキュメント"; editor.innerHTML = "<p><br></p>"; save();
  });
}