"use client";

import { useEffect, useState } from "react";
import SiteNav from "./site-nav";

export default function ClientOnlyNav() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return null;
  }

  return <SiteNav />;
}
