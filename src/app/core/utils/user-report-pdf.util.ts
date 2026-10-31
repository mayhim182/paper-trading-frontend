import { jsPDF } from 'jspdf';
import autoTable, { type CellHookData, type HookData } from 'jspdf-autotable';

export interface UserReportPdfMeta {
  title: string;
  username: string;
  userId: number;
  rangeLabel: string;
  scopeLabel: string;
  generatedAt: string;
}

type Rgb = [number, number, number];

/** Brand-aligned palette (matches app CSS tokens). */
const C: Record<
  | 'ink'
  | 'inkSoft'
  | 'muted'
  | 'primary'
  | 'surface'
  | 'surfaceMuted'
  | 'surfaceAlt'
  | 'border'
  | 'headerDeep'
  | 'headerMid'
  | 'accentSoft'
  | 'slateLight'
  | 'slateMid'
  | 'accentText',
  Rgb
> = {
  ink: [15, 23, 42],
  inkSoft: [51, 65, 85],
  muted: [100, 116, 139],
  primary: [37, 99, 235],
  surface: [255, 255, 255],
  surfaceMuted: [248, 250, 252],
  surfaceAlt: [241, 245, 249],
  border: [226, 232, 240],
  headerDeep: [15, 23, 42],
  headerMid: [30, 41, 59],
  accentSoft: [239, 246, 255],
  slateLight: [203, 213, 225],
  slateMid: [148, 163, 184],
  accentText: [56, 189, 248],
};

const BRAND = 'Paper Trading';
const REPORT_FOOTER = 'Confidential · For internal use only';

function setFill(doc: jsPDF, rgb: Rgb): void {
  doc.setFillColor(rgb[0], rgb[1], rgb[2]);
}

function setDraw(doc: jsPDF, rgb: Rgb): void {
  doc.setDrawColor(rgb[0], rgb[1], rgb[2]);
}

function setText(doc: jsPDF, rgb: Rgb): void {
  doc.setTextColor(rgb[0], rgb[1], rgb[2]);
}

function isNumericColumn(header: string): boolean {
  const h = header.toLowerCase();
  return (
    h.includes('inr') ||
    h.includes('amount') ||
    h.includes('total') ||
    h.includes('proceeds') ||
    h.includes('p&l') ||
    h.includes('price') ||
    h.includes('basis') ||
    h.includes('qty') ||
    h.includes('quantity') ||
    h.includes('id')
  );
}

function buildColumnStyles(headers: string[]): Record<number, { halign: 'left' | 'right' | 'center' }> {
  const styles: Record<number, { halign: 'left' | 'right' | 'center' }> = {};
  headers.forEach((header, index) => {
    if (isNumericColumn(header)) {
      styles[index] = { halign: 'right' };
    }
  });
  return styles;
}

function drawHeaderBand(
  doc: jsPDF,
  meta: UserReportPdfMeta,
  margin: number,
  pageWidth: number,
  rowCount: number,
  compact: boolean,
): number {
  const headerH = compact ? 36 : 88;

  setFill(doc, C.headerDeep);
  doc.rect(0, 0, pageWidth, headerH, 'F');

  setFill(doc, C.primary);
  doc.rect(0, headerH - 3, pageWidth, 3, 'F');

  if (!compact) {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    setText(doc, C.accentText);
    doc.text(BRAND.toUpperCase(), margin, 22);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    setText(doc, C.slateMid);
    doc.text('User activity report', margin, 34);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(20);
    setText(doc, C.surface);
    doc.text(meta.title, margin, 58);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    setText(doc, C.slateLight);
    const subtitle = `${meta.username} · ID ${meta.userId} · ${rowCount} row${rowCount === 1 ? '' : 's'}`;
    doc.text(subtitle, margin, 74);
  } else {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    setText(doc, C.surface);
    doc.text(meta.title, margin, 18);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    setText(doc, C.slateLight);
    doc.text(`${meta.username} · ${BRAND}`, margin, 28);
  }

  return headerH;
}

function drawPageFooter(
  doc: jsPDF,
  meta: UserReportPdfMeta,
  margin: number,
  pageWidth: number,
  pageHeight: number,
  pageNumber: number,
  totalPages: number,
): void {
  const footerY = pageHeight - 22;

  setDraw(doc, C.border);
  doc.setLineWidth(0.5);
  doc.line(margin, footerY - 8, pageWidth - margin, footerY - 8);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  setText(doc, C.muted);
  doc.text(REPORT_FOOTER, margin, footerY);
  doc.text(`Page ${pageNumber} of ${totalPages}`, pageWidth - margin, footerY, { align: 'right' });
  doc.text(`Generated ${meta.generatedAt}`, pageWidth / 2, footerY, { align: 'center' });
}

function drawMetaPanel(
  doc: jsPDF,
  meta: UserReportPdfMeta,
  x: number,
  y: number,
  width: number,
): number {
  const panelPad = 14;
  const labelLineH = 9;
  const labelToValue = 12;
  const valueLineH = 12;
  const rowGap = 10;
  const textX = x + panelPad + 6;
  const textWidth = width - panelPad * 2 - 12;

  const rows: { label: string; value: string }[] = [
    { label: 'Trader', value: `${meta.username} (ID ${meta.userId})` },
    { label: 'Period / scope', value: meta.rangeLabel },
    { label: 'Export', value: meta.scopeLabel },
    { label: 'Generated', value: meta.generatedAt },
  ];

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  const rowHeights = rows.map((row) => {
    const valueLines = doc.splitTextToSize(row.value, textWidth);
    return labelLineH + labelToValue + valueLines.length * valueLineH + rowGap;
  });
  const panelH = panelPad * 2 + rowHeights.reduce((sum, h) => sum + h, 0) - rowGap;

  setFill(doc, C.surface);
  setDraw(doc, C.border);
  doc.setLineWidth(0.75);
  doc.roundedRect(x, y, width, panelH, 6, 6, 'FD');

  setFill(doc, C.accentSoft);
  doc.roundedRect(x, y, 4, panelH, 2, 2, 'F');

  let cy = y + panelPad;
  rows.forEach((row, index) => {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.5);
    setText(doc, C.muted);
    doc.text(row.label.toUpperCase(), textX, cy + labelLineH);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    setText(doc, C.ink);
    const valueLines = doc.splitTextToSize(row.value, textWidth);
    doc.text(valueLines, textX, cy + labelLineH + labelToValue);

    cy += rowHeights[index]!;
  });

  return y + panelH;
}

export function downloadUserReportPdf(
  meta: UserReportPdfMeta,
  headers: string[],
  rows: string[][],
): void {
  const landscape = headers.length > 4;
  const doc = new jsPDF({
    orientation: landscape ? 'landscape' : 'portrait',
    unit: 'pt',
    format: 'a4',
  });

  const margin = 44;
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const contentWidth = pageWidth - margin * 2;
  const rowCount = rows.length;

  drawHeaderBand(doc, meta, margin, pageWidth, rowCount, false);

  let startY = 102;
  startY = drawMetaPanel(doc, meta, margin, startY, contentWidth) + 18;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  setText(doc, C.ink);
  doc.text('Report data', margin, startY);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  setText(doc, C.muted);
  doc.text(`${rowCount} record${rowCount === 1 ? '' : 's'} in this export`, margin, startY + 12);
  startY += 22;

  const columnStyles = buildColumnStyles(headers);

  autoTable(doc, {
    startY,
    head: [headers],
    body: rows,
    margin: { left: margin, right: margin, top: 52, bottom: 40 },
    tableWidth: contentWidth,
    showHead: 'everyPage',
    styles: {
      font: 'helvetica',
      fontSize: 9,
      cellPadding: { top: 7, right: 8, bottom: 7, left: 8 },
      textColor: C.ink,
      lineColor: C.border,
      lineWidth: 0.4,
      valign: 'middle',
    },
    headStyles: {
      fillColor: C.headerMid,
      textColor: C.surface,
      fontStyle: 'bold',
      fontSize: 8.5,
      cellPadding: { top: 9, right: 8, bottom: 9, left: 8 },
      lineColor: C.primary,
      lineWidth: 0.6,
    },
    alternateRowStyles: {
      fillColor: C.surfaceMuted,
    },
    bodyStyles: {
      fillColor: C.surface,
    },
    columnStyles,
    didParseCell: (data: CellHookData) => {
      if (data.section === 'body' && columnStyles[data.column.index]?.halign === 'right') {
        data.cell.styles.font = 'helvetica';
      }
    },
    willDrawPage: (data: HookData) => {
      if (data.pageNumber > 1) {
        drawHeaderBand(doc, meta, margin, pageWidth, rowCount, true);
      }
    },
    didDrawPage: (data: HookData) => {
      drawPageFooter(doc, meta, margin, pageWidth, pageHeight, data.pageNumber, doc.getNumberOfPages());
    },
  });

  const finalY = (doc as jsPDF & { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY;
  if (finalY != null && finalY < pageHeight - 48) {
    const summaryY = finalY + 16;
    setFill(doc, C.surfaceAlt);
    setDraw(doc, C.border);
    doc.setLineWidth(0.5);
    doc.roundedRect(margin, summaryY, contentWidth, 28, 4, 4, 'FD');
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    setText(doc, C.inkSoft);
    doc.text(
      `End of report · ${rowCount} row${rowCount === 1 ? '' : 's'} exported · ${meta.scopeLabel}`,
      margin + 12,
      summaryY + 17,
    );
  }

  const slug = meta.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  const scope = meta.scopeLabel.toLowerCase().includes('all') ? 'all-pages' : 'page';
  doc.save(`${slug}-${meta.username}-${scope}.pdf`);
}
