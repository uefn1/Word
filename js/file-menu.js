import { downloadDocx } from "./docx.js";
export function initializeFileMenu(editor, name, save) {
  const screen = document.getElementById("backstage");
  const workspace = document.getElementById("workspace");
  const ribbon = document.querySelector(".ribbon");
  const topbar = document.querySelector(".topbar");
  const heading = document.getElementById("backstageHeading");
  const panel = document.getElementById("backstagePanel");
  const fileTab = document.querySelector('[data-panel="fileTools"]');
  const input = document.getElementById("openDocumentInput");

  const close = () => {
    screen.hidden = true;
    workspace.hidden = false;
    ribbon.hidden = false;
    topbar.hidden = false;
    fileTab.classList.remove("selected");
    fileTab.setAttribute("aria-selected", "false");
    document.querySelector('[data-panel="homeTools"]').classList.add("selected");
    document.querySelector('[data-panel="homeTools"]').setAttribute("aria-selected", "true");
    document.querySelectorAll(".tools[role='tabpanel']").forEach(p => { p.hidden = p.id !== "homeTools"; });
  };
  const show = () => {
    screen.hidden = false;
    workspace.hidden = true;
    heading.textContent = "ホーム";
    render("home");
    document.querySelectorAll(".tabs .tab").forEach(b => {
      const active = b === fileTab;
      b.classList.toggle("selected", active);
      b.setAttribute("aria-selected", String(active));
    });
    document.querySelectorAll(".tools[role='tabpanel']").forEach(p => p.hidden = true);
  };
  const action = (icon, title, detail, callback) => {
    const button = document.createElement("button");
    button.className = "backstage-action";
    button.type = "button";
    const glyph = document.createElement("img");
    glyph.className = "svg-icon backstage-action-icon";
    glyph.src = `assets/svg/${icon}.svg`;
    glyph.alt = "";
    const text = document.createElement("span");
    const strong = document.createElement("strong");
    strong.textContent = title;
    const small = document.createElement("small");
    small.textContent = detail;
    text.append(strong, small);
    button.append(glyph, text);
    button.addEventListener("click", callback);
    return button;
  };
  const render = view => {
    panel.replaceChildren();
    document.querySelectorAll(".backstage-item").forEach(b => b.classList.toggle("active", b.dataset.view === view));
    const titles = {home:"ホーム",new:"新規",open:"開く",info:"情報",save:"保存",saveas:"名前を付けて保存",print:"印刷",share:"共有",export:"エクスポート",account:"アカウント",options:"オプション"};
    heading.textContent = titles[view] || "ファイル";
    const h = document.createElement("h2");
    h.textContent = titles[view] || "ファイル";
    panel.append(h);
    const actions = document.createElement("div");
    actions.className = "backstage-actions";
    if (view === "home") {
      const p = document.createElement("p");
      p.textContent = "最近使ったドキュメント";
      panel.append(p);
      const recent = document.createElement("div");
      recent.className = "recent-document";
      recent.innerHTML = '<span class="recent-icon">W</span><div><strong></strong><small>このブラウザーに保存されています</small></div>';
      recent.querySelector("strong").textContent = name.value || "ドキュメント1";
      const open = document.createElement("button");
      open.textContent = "開く";
      open.addEventListener("click", close);
      recent.append(open);
      panel.append(recent);
      return;
    }
    if (view === "new") {
      actions.append(action("new","空白の文書","新しい文書を作成します",() => { if (confirm("現在の文書を空にして新規作成しますか？")) { name.value = "ドキュメント"; editor.innerHTML = "<p><br></p>"; save(); close(); } }));
    } else if (view === "open") {
      actions.append(action("open","このデバイスから開く","DOCX・HTML・テキストファイルを読み込みます",() => input.click()));
      const note = document.createElement("div"); note.className="backstage-note"; note.textContent="DOCX・HTML・TXT・Markdownファイルを読み込めます。"; panel.append(note);
    } else if (view === "info") {
      const note = document.createElement("div"); note.className="backstage-note"; note.textContent="保存先: このブラウザーのローカルストレージ。文書は現在のブラウザー内に自動保存されます。"; panel.append(note);
      actions.append(action("save","文書を保存","現在の内容を保存します",save));
    } else if (view === "save") {
      actions.append(action("save","保存","このブラウザーに現在の文書を保存します",save));
    } else if (view === "saveas" || view === "export") {
      actions.append(action("document","Word 文書 (.docx) として保存","Microsoft Wordで開ける形式で書き出します",() => downloadDocx(editor, name)));\n      actions.append(action("download","HTMLとしてダウンロード","書式を保持したHTMLファイルを保存します",() => document.getElementById("downloadBtn").click()));
      actions.append(action("document","テキストとしてダウンロード","本文をTXTファイルとして保存します",() => {
        const blob = new Blob([editor.innerText],{type:"text/plain;charset=utf-8"});
        const url = URL.createObjectURL(blob); const a=document.createElement("a"); a.href=url; a.download=(name.value||"document")+".txt"; a.click(); URL.revokeObjectURL(url);
      }));
    } else if (view === "print") {
      actions.append(action("print","印刷","印刷プレビューを開きます",() => window.print()));
    } else if (view === "share") {
      actions.append(action("share","リンクをコピー","このエディターのURLをコピーします",() => navigator.clipboard?.writeText(location.href)));
      const note = document.createElement("div"); note.className="backstage-note"; note.textContent="文書そのものを共有するには、名前を付けて保存からファイルを書き出してください。"; panel.append(note);
    } else if (view === "account") {
      const note = document.createElement("div"); note.className="backstage-note"; note.textContent="このエディターはMicrosoftアカウントには接続していません。"; panel.append(note);
    } else if (view === "options") {
      const note = document.createElement("div"); note.className="backstage-note"; note.textContent="編集内容はブラウザーのローカルストレージに自動保存されます。ブラウザーのデータを消去すると保存内容も削除される場合があります。"; panel.append(note);
    }
    panel.append(actions);
  };
  fileTab.addEventListener("click", show);
  document.getElementById("backToDocument").addEventListener("click", close);
  document.querySelectorAll(".backstage-item").forEach(b => b.addEventListener("click", () => render(b.dataset.view)));
  document.getElementById("recentOpen").addEventListener("click", close);
  input.addEventListener("change", async () => {
    const selectedFile = input.files?.[0];
    if (!selectedFile) return;
    try {
      if (/\.docx$/i.test(selectedFile.name)) {
        if (!window.mammoth?.convertToHtml) throw new Error("DOCX読み込みライブラリを読み込めません。ネットワーク接続を確認してください。");
        const result = await window.mammoth.convertToHtml({ arrayBuffer: await selectedFile.arrayBuffer() });
        const parsed = new DOMParser().parseFromString("<!doctype html><body>" + result.value + "</body>", "text/html");
        const allowed = new Set(["P","DIV","H1","H2","H3","H4","H5","H6","BR","STRONG","B","EM","I","U","S","STRIKE","UL","OL","LI","TABLE","THEAD","TBODY","TR","TD","TH","A","IMG","BLOCKQUOTE","HR","SUP","SUB","SPAN"]);
        parsed.body.querySelectorAll("*").forEach(el => {
          if (!allowed.has(el.tagName)) { el.replaceWith(...el.childNodes); return; }
          [...el.attributes].forEach(attr => {
            const key = attr.name.toLowerCase();
            if (key.startsWith("on") || key === "srcset" || key === "formaction") el.removeAttribute(attr.name);
            else if (key === "href" && !/^(https?:|mailto:|#)/i.test(attr.value)) el.removeAttribute(attr.name);
            else if (key === "src" && !(el.tagName === "IMG" && /^data:image\/(png|jpeg|gif|webp);base64,/i.test(attr.value))) el.removeAttribute(attr.name);
            else if (!["href","src","alt","title","colspan","rowspan","style"].includes(key)) el.removeAttribute(attr.name);
          });
          if (el.hasAttribute("style")) {
            const safe = el.getAttribute("style").split(";").filter(rule => /^(color|background-color|text-align|font-weight|font-style|text-decoration)\s*:/i.test(rule.trim()) && !/url\s*\(/i.test(rule)).join(";");
            if (safe) el.setAttribute("style", safe); else el.removeAttribute("style");
          }
        });
        editor.innerHTML = parsed.body.innerHTML;
        if (result.messages?.length) console.info("DOCX読み込み時の変換メッセージ:", result.messages);
      } else if (/\.html?$/i.test(selectedFile.name) || selectedFile.type === "text/html") {
        const raw = await selectedFile.text();
        const doc = new DOMParser().parseFromString(raw, "text/html");
        doc.querySelectorAll("script,iframe,object,embed,link,meta").forEach(el => el.remove());
        doc.body.querySelectorAll("*").forEach(el => [...el.attributes].forEach(attr => {
          if (attr.name.toLowerCase().startsWith("on") || (["href","src"].includes(attr.name.toLowerCase()) && /^\s*javascript:/i.test(attr.value))) el.removeAttribute(attr.name);
        }));
        editor.innerHTML = doc.body.innerHTML;
      } else {
        const raw = await selectedFile.text();
        editor.replaceChildren(...raw.split(/\r?\n/).map(line => { const p=document.createElement("p"); p.textContent=line || "\u00a0"; return p; }));
      }
      name.value = selectedFile.name.replace(/\.[^.]+$/, "") || "ドキュメント";
      save();
      close();
    } catch (error) {
      alert("ファイルを開けませんでした: " + error.message);
    } finally {
      input.value = "";
    }
  });
  document.addEventListener("keydown", e => { if (e.key === "Escape" && !screen.hidden) close(); });
}
