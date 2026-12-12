const DOCX_CDN_NOTE = "DOCX変換ライブラリを読み込めません。ネットワーク接続を確認してください。";

function inlineRuns(node, inherited = {}) {
  const api = window.docx;
  if (node.nodeType === Node.TEXT_NODE) {
    return node.nodeValue ? [new api.TextRun({ text: node.nodeValue, ...inherited })] : [];
  }
  if (node.nodeType !== Node.ELEMENT_NODE) return [];
  const style = node.getAttribute("style") || "";
  const next = { ...inherited };
  if (["B","STRONG"].includes(node.tagName)) next.bold = true;
  if (["I","EM"].includes(node.tagName)) next.italics = true;
  if (["U"].includes(node.tagName)) next.underline = {};
  if (["S","STRIKE","DEL"].includes(node.tagName)) next.strike = true;
  if (node.tagName === "SUP") next.superScript = true;
  if (node.tagName === "SUB") next.subScript = true;
  const color = style.match(/(?:^|;)\s*color\s*:\s*#?([0-9a-f]{6})/i);
  if (color) next.color = color[1];
  const highlight = style.match(/(?:^|;)\s*background-color\s*:\s*#?([0-9a-f]{6})/i);
  if (highlight) next.shading = { fill: highlight[1] };
  return [...node.childNodes].flatMap(child => inlineRuns(child, next));
}

function paragraphFrom(element, api) {
  const tag = element.tagName.toLowerCase();
  const options = { children: [...element.childNodes].flatMap(child => inlineRuns(child)) };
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
  const rows = [...table.rows].map(row => new api.TableRow({
    children: [...row.cells].map(cell => new api.TableCell({
      children: [...cell.children].map(child => child.matches("p,h1,h2,h3,h4,h5,h6,blockquote") ? paragraphFrom(child, api) : new api.Paragraph({ children: [...child.childNodes].flatMap(node => inlineRuns(node)) })),
      width: { size: Math.max(1, Math.floor(100 / Math.max(1, row.cells.length))), type: api.WidthType.PERCENTAGE }
    }))
  }));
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
        const runs = [...item.childNodes].flatMap(node => inlineRuns(node));
        if (tag === "ul") blocks.push(new api.Paragraph({ children: runs, bullet: { indent: 720 } }));
        else blocks.push(new api.Paragraph({ children: [new api.TextRun({ text: index++ + ". " }), ...runs], indent: { left: 360 } }));
      }
    } else if (tag === "hr") {
      blocks.push(new api.Paragraph({ text: "────────────────────────" }));
    } else if (tag === "img") {
      blocks.push(new api.Paragraph({ text: "[画像]" }));
    } else if (["p","div","h1","h2","h3","h4","h5","h6","blockquote"].includes(tag)) {
      if (element.querySelector(":scope > table,:scope > ul,:scope > ol")) {
        blocks.push(...await convertBlocks(element, api));
      } else {
        blocks.push(paragraphFrom(element, api));
      }
    } else {
      const nested = await convertBlocks(element, api);
      blocks.push(...nested);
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
