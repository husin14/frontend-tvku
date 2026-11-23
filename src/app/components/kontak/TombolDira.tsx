"use client";

import React from "react";
import { bukaDira } from "@/app/utils/dira/bukaDira";

/** Tombol yang membuka jendela Tanya Dira (widget dipasang di layout). */
export const TombolDira: React.FC<{ className?: string; children: React.ReactNode }> = ({ className, children }) => (
  <button type="button" className={className} onClick={bukaDira} aria-haspopup="dialog">
    {children}
  </button>
);
