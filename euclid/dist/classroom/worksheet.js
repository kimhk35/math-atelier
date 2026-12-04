"use strict";

/* Use one set of print rules in the interactive site and its portable worksheet. */
globalThis.EuclidWorksheet = (() => {
  const layout = `
@page {
    size: A4;
    margin: 16mm;
  }
  body.has-class-sheet {
    background: white !important;
    color: black;
    font-size: 10pt;
  }
  body.has-class-sheet > .topbar,
  body.has-class-sheet > footer,
  body.has-class-sheet > .skip,
  body.has-class-sheet dialog,
  .has-class-sheet .practice-screen {
    display: none !important;
  }
  .has-class-sheet #main,
  .has-class-sheet .practice-room {
    margin: 0 !important;
    padding: 0 !important;
    width: 100% !important;
    max-width: 100% !important;
    min-height: 0;
  }
  .has-class-sheet .class-print-sheet {
    display: block;
    color: #202e24;
    line-height: 1.55;
    overflow: visible;
  }
  .sheet-title {
    border-bottom: 1.4pt solid #45614f;
    padding-bottom: 3mm;
  }
  .sheet-title small {
    font-size: 10pt;
  }
  .sheet-title h1 {
    font: 700 21pt/1.4 var(--serif);
    margin: 1mm 0;
  }
  .sheet-title p {
    font-size: 10pt;
  }
  .sheet-intro {
    display: grid;
    grid-template-columns: 1.4fr 1fr;
    gap: 5mm;
    align-items: center;
    break-inside: avoid;
    margin: 4mm 0;
  }
  .sheet-intro h2,
  .paper-key h2 {
    font: 700 14pt/1.4 var(--serif);
    margin-bottom: 2mm;
  }
  .sheet-intro figure {
    margin: 0;
  }
  .sheet-intro svg {
    width: 100%;
    height: 35mm;
  }
  .paper-question {
    margin: 4mm 0 6mm;
  }
  .paper-question h3,
  .paper-key h3 {
    font: 700 11pt/1.5 var(--sans);
    break-after: avoid;
    margin: 2mm 0;
  }
  .paper-question blockquote {
    margin: 2mm 0;
    border-left: 1.5pt solid #869a85;
    padding: 1mm 3mm;
  }
  .paper-question ol {
    padding-left: 7mm;
    margin: 2mm 0;
  }
  .paper-question li {
    padding: 1mm 0;
    break-inside: avoid;
  }
  .paper-question p,
  .paper-key p,
  .sheet-intro p {
    orphans: 2;
    widows: 2;
  }
  .writing-line {
    border-bottom: 0.6pt solid #899387;
    color: #5a615a;
    margin: 3mm 0 0;
    padding-bottom: 4mm;
    font-size: 9pt;
    break-inside: avoid;
  }
  .paper-key {
    break-before: page;
  }
  .paper-key section {
    margin: 4mm 0;
    break-inside: avoid;
  }
  .paper-key p {
    margin: 1mm 0;
  }
  .sheet-credits {
    display: block !important;
    break-inside: avoid;
    margin: 5mm 0 0;
    padding: 3mm 0 0;
    border-top: 0.75pt solid #a4ada1;
    background: none;
    color: #3d4d40;
    font-size: 8pt;
  }
  .sheet-credits a {
    color: #2a4834;
    text-decoration: underline;
  }
  `;
  const style = document.createElement("style");
  style.media = "print";
  style.textContent = layout;
  document.head.appendChild(style);
  function html(title, content, escape) {
    const base = `:root{--serif:'Nanum Myeongjo',Batang,Georgia,serif;--sans:'Noto Sans KR','Apple SD Gothic Neo','Malgun Gothic',sans-serif}*{box-sizing:border-box}body{margin:0;font:10pt/1.55 var(--sans);word-break:keep-all;overflow-wrap:anywhere}h1,h2,h3,p{margin:0}a{color:#254a3b;text-underline-offset:2px} .sheet-credits b{display:block} @media screen{html{background:#e8ece4}body.has-class-sheet{max-width:210mm;margin:18px auto;padding:12mm;border:1px solid #ccd6c7;box-shadow:0 4px 20px #223a2812}.paper-key{border-top:1px solid #a4ada1;margin-top:8mm;padding-top:4mm}} @media screen and (max-width:650px){body.has-class-sheet{margin:0;padding:14px;border:0}.sheet-intro{grid-template-columns:1fr!important}.sheet-intro figure{max-width:300px}.sheet-title h1{font-size:18pt}} @media print{body.has-class-sheet{margin:0;padding:0}}`;
    return (
      '<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>' +
      escape(title) +
      "</title><style>" +
      base +
      layout +
      '</style></head><body class="has-class-sheet"><main id="main"><article class="class-print-sheet">' +
      content +
      "</article></main></body></html>"
    );
  }
  function download(source, name) {
    const blob = new Blob([source], { type: "text/html;charset=utf-8" });
    const address =
      typeof URL.createObjectURL === "function"
        ? URL.createObjectURL(blob)
        : null;
    const link = document.createElement("a");
    link.href =
      address || "data:text/html;charset=utf-8," + encodeURIComponent(source);
    link.download = name;
    document.body.appendChild(link);
    link.click();
    link.remove();
    if (address) setTimeout(() => URL.revokeObjectURL(address), 1000);
  }
  return { html, download };
})();
