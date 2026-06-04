"use client";

export function ExportPdfButton({ filename }: { filename: string }) {
  return (
    <button
      type="button"
      onClick={() => {
        const previousTitle = document.title;
        document.title = filename;
        window.print();
        window.setTimeout(() => {
          document.title = previousTitle;
        }, 500);
      }}
      className="inline-flex min-h-11 items-center justify-center rounded-md bg-action px-5 py-3 text-sm font-semibold text-white hover:bg-[#B96305]"
    >
      导出 PDF
    </button>
  );
}
