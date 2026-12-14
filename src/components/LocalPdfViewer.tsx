import React, { useEffect, useRef, useState } from 'react';
import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import { Download, FileText, ZoomIn, ZoomOut } from 'lucide-react';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

export function formatFileSize(bytes?: number): string {
  if (!bytes || bytes <= 0) return 'PDF';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

interface PdfPageCanvasProps {
  pdfDoc: pdfjsLib.PDFDocumentProxy;
  pageNumber: number;
  scale: number;
}

const PdfPageCanvas: React.FC<PdfPageCanvasProps> = ({
  pdfDoc,
  pageNumber,
  scale,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    let cancelled = false;
    let renderTask: pdfjsLib.RenderTask | null = null;

    const renderPage = async () => {
      try {
        const page = await pdfDoc.getPage(pageNumber);
        if (cancelled) return;

        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const viewport = page.getViewport({ scale });
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        canvas.width = Math.floor(viewport.width * dpr);
        canvas.height = Math.floor(viewport.height * dpr);
        canvas.style.width = `${Math.floor(viewport.width)}px`;
        canvas.style.height = 'auto';

        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        renderTask = page.render({
          canvasContext: ctx,
          viewport,
          canvas,
        });
        await renderTask.promise;
      } catch {
        // Ignore cancellation errors when scale changes quickly
      }
    };

    renderPage();

    return () => {
      cancelled = true;
      if (renderTask) {
        try {
          renderTask.cancel();
        } catch {
          // ignore
        }
      }
    };
  }, [pdfDoc, pageNumber, scale]);

  return (
    <div className="flex flex-col items-center gap-1.5 min-w-fit mx-auto">
      <div className="rounded-lg overflow-hidden shadow-[0_6px_24px_rgba(0,0,0,0.18)] bg-white border border-black/[0.08]">
        <canvas ref={canvasRef} className="block" />
      </div>
      <span className="text-[11px] font-mono tabular-nums text-[#71717A] dark:text-[#A1A1AA]">
        {pageNumber} / {pdfDoc.numPages}
      </span>
    </div>
  );
};

interface LocalPdfViewerProps {
  pdfData: Uint8Array;
  fileName: string;
  fileSize?: number;
}

export const LocalPdfViewer: React.FC<LocalPdfViewerProps> = ({
  pdfData,
  fileName,
  fileSize,
}) => {
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const [pdfDoc, setPdfDoc] = useState<pdfjsLib.PDFDocumentProxy | null>(null);
  const [scale, setScale] = useState(1.15);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    let loadedDoc: pdfjsLib.PDFDocumentProxy | null = null;
    setLoading(true);
    setError(null);

    // Clone bytes before handing to pdf.js worker so the stored Uint8Array never detaches
    const task = pdfjsLib.getDocument({ data: pdfData.slice() });
    task.promise
      .then(async (doc) => {
        if (!active) {
          void doc.cleanup();
          return;
        }
        loadedDoc = doc;
        // Auto-fit initial scale on narrow screens so pages open cleanly without horizontal clipping
        try {
          const firstPage = await doc.getPage(1);
          const unscaled = firstPage.getViewport({ scale: 1 });
          const containerWidth = scrollContainerRef.current?.clientWidth ?? window.innerWidth - 48;
          const available = Math.max(240, containerWidth - 28);
          const fitScale = Number(Math.min(1.15, Math.max(0.45, available / unscaled.width)).toFixed(2));
          if (active) setScale(fitScale);
        } catch {
          // Keep default scale if page 1 probe fails
        }
        if (!active) return;
        setPdfDoc(doc);
        setLoading(false);
      })
      .catch(() => {
        if (!active) return;
        setError('Unable to render this PDF file. Please check that it is a valid PDF.');
        setLoading(false);
      });

    return () => {
      active = false;
      void task.destroy();
      if (loadedDoc) {
        void loadedDoc.cleanup();
      }
    };
  }, [pdfData]);

  const handleLocalDownload = () => {
    const blob = new Blob([pdfData.slice()], { type: 'application/pdf' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName || 'document.pdf';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <div className="max-w-full rounded-2xl overflow-hidden border border-black/[0.08] dark:border-white/[0.1] bg-[#EFEFF3] dark:bg-[#101016] flex flex-col">
      {/* Toolbar */}
      <div className="px-3 sm:px-4 py-2.5 bg-white dark:bg-[#1A1A22] border-b border-black/[0.06] dark:border-white/[0.08] flex flex-wrap items-center justify-between gap-2.5 sm:gap-3">
        <div className="flex items-center gap-2 min-w-0 flex-1">
          <FileText className="w-4 h-4 text-[#E11D48] dark:text-rose-400 shrink-0" aria-hidden="true" />
          <span className="text-[12.5px] sm:text-[13px] font-semibold text-[#18181B] dark:text-[#F4F4F5] truncate">
            {fileName}
          </span>
          <span className="text-[11px] sm:text-[11.5px] font-mono tabular-nums text-[#71717A] dark:text-[#A1A1AA] shrink-0">
            · {formatFileSize(fileSize)}
          </span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => setScale((s) => Math.max(0.4, Number((s - 0.15).toFixed(2))))}
            className="w-8 h-8 rounded-lg inline-flex items-center justify-center bg-[#F4F4F6] dark:bg-[#24242F] hover:bg-[#E7E7EC] dark:hover:bg-[#30303E] text-[#18181B] dark:text-[#F4F4F5] cursor-pointer"
            aria-label="Zoom out PDF"
          >
            <ZoomOut className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
          <span className="px-1.5 sm:px-2 text-[11.5px] sm:text-[12px] font-mono tabular-nums text-[#52525B] dark:text-[#D4D4D8] min-w-[44px] sm:min-w-[48px] text-center">
            {Math.round(scale * 100)}%
          </span>
          <button
            type="button"
            onClick={() => setScale((s) => Math.min(2.2, Number((s + 0.15).toFixed(2))))}
            className="w-8 h-8 rounded-lg inline-flex items-center justify-center bg-[#F4F4F6] dark:bg-[#24242F] hover:bg-[#E7E7EC] dark:hover:bg-[#30303E] text-[#18181B] dark:text-[#F4F4F5] cursor-pointer"
            aria-label="Zoom in PDF"
          >
            <ZoomIn className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={handleLocalDownload}
            className="ml-0.5 sm:ml-1 inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg bg-[#18181B] dark:bg-[#F4F4F5] text-white dark:text-[#18181B] text-[11.5px] sm:text-[12px] font-medium cursor-pointer hover:opacity-90 transition-opacity whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Save Copy</span>
          </button>
        </div>
      </div>

      {/* Rendered PDF Pages Canvas Area */}
      <div
        ref={scrollContainerRef}
        className="max-h-[60dvh] sm:max-h-[62dvh] overflow-auto p-3 sm:p-6 space-y-5"
      >
        {loading ? (
          <div className="py-16 text-center text-[13.5px] text-[#71717A] dark:text-[#A1A1AA]">
            Opening PDF locally...
          </div>
        ) : error ? (
          <div className="py-14 text-center space-y-2">
            <p className="text-[13.5px] font-medium text-[#E11D48] dark:text-rose-400">
              {error}
            </p>
          </div>
        ) : pdfDoc ? (
          Array.from({ length: pdfDoc.numPages }, (_, index) => (
            <PdfPageCanvas
              key={`${fileName}-${index + 1}`}
              pdfDoc={pdfDoc}
              pageNumber={index + 1}
              scale={scale}
            />
          ))
        ) : null}
      </div>
    </div>
  );
};
