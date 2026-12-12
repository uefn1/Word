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
  document.getElementById("findInRibbon").addEventListener("click", () => { document.getElementById("quickFind").focus(); });
  document.getElementById("fontFamily").addEventListener("change", event => { editor.focus(); document.execCommand("fontName", false, event.target.value); save(); });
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
  const languageSelect = document.getElementById("proofingLanguage");
  const applyProofingLanguage = language => {
    editor.lang = language;
    editor.spellcheck = true;
    languageSelect.value = language;
  };
  languageSelect.addEventListener("change", event => applyProofingLanguage(event.target.value));
  applyProofingLanguage("ja");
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
  let insertRange = null;
  const rememberInsertRange = () => {
    const selection = window.getSelection();
    if (selection && selection.rangeCount && editor.contains(selection.anchorNode)) {
      insertRange = selection.getRangeAt(0).cloneRange();
    }
  };
  const restoreInsertRange = () => {
    editor.focus();
    if (!insertRange) return;
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(insertRange);
  };
  editor.addEventListener("mouseup", rememberInsertRange);
  editor.addEventListener("keyup", rememberInsertRange);
  editor.addEventListener("input", rememberInsertRange);

  document.getElementById("insertTable").addEventListener("click", () => {
    const rows = Number(prompt("行数を入力してください（1〜20）", "3"));
    if (!Number.isInteger(rows) || rows < 1 || rows > 20) return;
    const cols = Number(prompt("列数を入力してください（1〜10）", "3"));
    if (!Number.isInteger(cols) || cols < 1 || cols > 10) return;
    const table = document.createElement("table");
    table.setAttribute("border", "1");
    for (let r = 0; r < rows; r++) {
      const tr = table.insertRow();
      for (let c = 0; c < cols; c++) {
        const cell = tr.insertCell();
        cell.innerHTML = "&nbsp;";
      }
    }
    restoreInsertRange();
    const selection = window.getSelection();
    if (selection && selection.rangeCount) {
      const range = selection.getRangeAt(0);
      range.deleteContents();
      range.insertNode(table);
      range.setStartAfter(table);
      range.collapse(true);
      selection.removeAllRanges();
      selection.addRange(range);
    } else editor.append(table);
    rememberInsertRange();
    save();
  });

  const imageInput = document.getElementById("imageFileInput");
  document.getElementById("insertImage").addEventListener("click", () => imageInput.click());
  imageInput.addEventListener("change", () => {
    const file = imageInput.files && imageInput.files[0];
    if (!file || !file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = () => {
      restoreInsertRange();
      const image = document.createElement("img");
      image.src = reader.result;
      image.alt = file.name;
      image.style.maxWidth = "100%";
      const selection = window.getSelection();
      if (selection && selection.rangeCount) {
        const range = selection.getRangeAt(0);
        range.deleteContents();
        range.insertNode(image);
        range.setStartAfter(image);
        range.collapse(true);
        selection.removeAllRanges();
        selection.addRange(range);
      } else editor.append(image);
      rememberInsertRange();
      save();
      imageInput.value = "";
    };
    reader.readAsDataURL(file);
  });

  document.getElementById("textColor").addEventListener("input", event => {
    restoreInsertRange();
    document.execCommand("foreColor", false, event.target.value);
    rememberInsertRange();
    save();
  });
  document.getElementById("applyHighlight").addEventListener("click", () => {
    restoreInsertRange();
    document.execCommand("hiliteColor", false, document.getElementById("highlightColor").value);
    rememberInsertRange();
    save();
  });
  document.getElementById("drawHighlight").addEventListener("click", () => document.getElementById("applyHighlight").click());
  document.getElementById("drawEraser").addEventListener("click", () => document.getElementById("clearFormat").click());

  document.getElementById("replaceBtn").addEventListener("click", () => {
    const findText = document.getElementById("quickFind").value.trim();
    if (!findText) {
      alert("検索する文字列を入力してください。");
      return;
    }
    const replaceText = prompt("「" + findText + "」を何に置き換えますか？", findText);
    if (replaceText === null) return;
    const walker = document.createTreeWalker(editor, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    let replaced = 0;
    nodes.forEach(node => {
      if (!node.parentElement.closest("script,style")) {
        const source = node.nodeValue;
        const parts = source.split(findText);
        if (parts.length > 1) replaced += parts.length - 1;
        const next = parts.join(replaceText);
        if (next !== source) node.nodeValue = next;
      }
    });
    save();
    alert(replaced + " 箇所を置換しました。");
  });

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