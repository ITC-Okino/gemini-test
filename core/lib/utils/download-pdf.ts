import html2canvas from "html2canvas";
import jsPDF from "jspdf";

interface PdfOptions {
  fileName: string;
  margin?: number; // mm単位
  maxWidth?: number; // mmとPDFページ幅
  maxHeight?: number; // mmとPDFページ高さ
}

async function downloadPdf(element: HTMLElement, options: PdfOptions) {
  const {
    fileName,
    margin = 10, // デフォルトマージン10mm
    maxWidth = 210 - margin * 2, // A4幅からマージンを引いた値
    maxHeight = 297 - margin * 2, // A4高さからマージンを引いた値
  } = options;

  // html2canvasでキャプチャ
  const canvas = await html2canvas(element, {
    scale: 2, // 高品質化のため解像度を2倍に
  });

  // キャンバスの元のアスペクト比を計算
  const aspectRatio = canvas.width / canvas.height;

  // PDFに配置するサイズを計算
  let width = maxWidth;
  let height = width / aspectRatio;

  // 高さが最大値を超える場合は、高さを基準に調整
  if (height > maxHeight) {
    height = maxHeight;
    width = height * aspectRatio;
  }

  // センタリングのためのX, Y座標を計算
  const x = margin + (maxWidth - width) / 2;
  const y = margin + (maxHeight - height) / 2;

  // PDFを生成
  const pdf = new jsPDF({
    orientation: width > height ? "landscape" : "portrait",
    unit: "mm",
  });

  // キャンバスをPDFに追加
  const imgData = canvas.toDataURL("image/png", 1.0);
  pdf.addImage(imgData, "PNG", x, y, width, height);

  // PDFを保存
  pdf.save(fileName);
}

export { downloadPdf };
