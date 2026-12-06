"use client";

import { Icon } from "@/components/icons";

export function CvPrintButton() {
  return (
    <button type="button" className="btn btn-secondary no-print" onClick={() => window.print()}>
      <Icon name="print" size={15} />
      Print / save as PDF
    </button>
  );
}
