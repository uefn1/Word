const DOCX_CDN_NOTE = "DOCX変換ライブラリを読み込めません。ネットワーク接続を確認してください。";

async function inlineRuns(node, inherited = {}) {
  const api = window.docx;
  if (node.nodeType === Node.TEXT_NODE) {
    return node.nodeValue ? [new api.TextRun({ text: node.nodeValue, ...inherited })] : [];
  }
  if (node.nodeType !== Node.ELEMENT_NODE) return [];
  if (node.tagName === "IMG") {
    try {
      const response = await fetch(node.src);
      if (!response.ok) throw new Error("画像を読み込めません");
      const blob = await response.blob();
      const bitmap = await createImageBitmap(blob);
      const scale = Math.min(1, 520 / bitmap.width, 680 / bitmap.height);
      return [new api.ImageRun({
        data: new Uint8Array(await blob.arrayBuffer()),
        transformation: { width: Math.max(1, Math.round(bitmap.width * scale)), height: Math.max(1, Math.round(bitmap.height * scale)) }
      })];
    } catch (error) {
      return [new api.TextRun({ text: "[画像を変換できませんでした]" })];
    }
  }
  const style = node.getAttribute("style") || "";
  const next = { ...inherited };
  if (["B","STRONG"].includes(node.tagName)) next.bold = true;
  if (["I","EM"].includes(node.tagName)) next.italics = true;
  if (node.tagName === "U") next.underline = {};
  if (["S","STRIKE","DEL"].includes(node.tagName)) next.strike = true;
  if (node.tagName === "SUP") next.superScript = true;
  if (node.tagName === "SUB") next.subScript = true;
  const color = style.match(/(?:^|;)\s*color\s*:\s*#?([0-9a-f]{6})/i);
  if (color) next.color = color[1];
  const children = await Promise.all([...node.childNodes].map(child => inlineRuns(child, next)));
  return children.flat();
}

async function paragraphFrom(element, api) {
  const tag = element.tagName.toLowerCase();
  const options = { children: (await Promise.all([...element.childNodes].map(child => inlineRuns(child)))).flat() };
  const headingMap = { h1: api.HeadingLevel.HEADING_1, h2: api.HeadingLevel.HEADING_2, h3: api.HeadingLevel.HEADING_3, h4: api.HeadingLevel.HEADING_4, h5: api.HeadingLevel.HEADING_5, h6: api.HeadingLevel.HEADING_6 };
  if (headingMap[tag]) options.heading = headingMap[tag];
  if (tag === "blockquote") options.indent = { left: 720 };
  const align = element.style?.textAlign;
  if (align === "center") options.alignment = api.AlignmentType.CENTER;
  if (align === "right") options.alignment = api.AlignmentType.RIGHT;
  if (align === "justify") options.alignment = api.AlignmentType.JUSTIFIED;
  return new api.Paragraph(options);
}

async function convertTable(table, api) {
  const rows = [];
  for (const row of [...table.rows]) {
    const cells = [];
    for (const cell of [...row.cells]) {
      const blocks = [];
      for (const child of [...cell.children]) {
        if (/^(P|H1|H2|H3|H4|H5|H6|BLOCKQUOTE)$/.test(child.tagName)) blocks.push(await paragraphFrom(child, api));
        else blocks.push(new api.Paragraph({ children: (await Promise.all([...child.childNodes].map(node => inlineRuns(node)))).flat() }));
      }
      if (!blocks.length) blocks.push(new api.Paragraph({ text: "" }));
      cells.push(new api.TableCell({
        children: blocks,
        width: { size: Math.max(1, Math.floor(100 / Math.max(1, row.cells.length))), type: api.WidthType.PERCENTAGE }
      }));
    }
    rows.push(new api.TableRow({ children: cells }));
  }
  return new api.Table({ rows, width: { size: 100, type: api.WidthType.PERCENTAGE } });
}

async function convertBlocks(container, api) {
  const blocks = [];
  for (const element of container.children) {
    const tag = element.tagName.toLowerCase();
    if (tag === "table") {
      blocks.push(await convertTable(element, api));
    } else if (tag === "ul" || tag === "ol") {
      let index = 1;
      for (const item of element.children) {
        const runs = (await Promise.all([...item.childNodes].map(node => inlineRuns(node)))).flat();
        if (tag === "ul") blocks.push(new api.Paragraph({ children: runs, bullet: { indent: 720 } }));
        else blocks.push(new api.Paragraph({ children: [new api.TextRun({ text: index++ + ". " }), ...runs], indent: { left: 360 } }));
      }
    } else if (tag === "hr") {
      blocks.push(new api.Paragraph({ text: "────────────────────────" }));
    } else if (["p","div","h1","h2","h3","h4","h5","h6","blockquote"].includes(tag)) {
      if (element.querySelector(":scope > table,:scope > ul,:scope > ol")) {
        blocks.push(...await convertBlocks(element, api));
      } else {
        blocks.push(await paragraphFrom(element, api));
      }
    } else {
      blocks.push(...await convertBlocks(element, api));
    }
  }
  if (!blocks.length) blocks.push(new api.Paragraph({ text: "" }));
  return blocks;
}

export async function downloadDocx(editor, name) {
  const api = window.docx;
  if (!api?.Document || !api?.Packer) {
    alert(DOCX_CDN_NOTE);
    return;
  }
  try {
    const children = await convertBlocks(editor, api);
    const documentFile = new api.Document({
      creator: "Word Web Editor",
      title: name.value || "ドキュメント",
      sections: [{ children }]
    });
    const blob = await api.Packer.toBlob(documentFile);
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = (name.value || "ドキュメント") + ".docx";
    anchor.click();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  } catch (error) {
    console.error(error);
    alert("DOCXを書き出せませんでした: " + error.message);
  }
}
