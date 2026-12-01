"use client";

import Link from "next/link";
import Image from "next/image";
import { DevRoleSelector } from "@/components/dev-role-selector";

/** App-wide navigation bar. Displays the Budgie logo linking to the home page. */
export function Navbar() {
  return (
    <nav className="sticky top-0 z-50 border-b border-border bg-background">
      <div className="relative mx-auto flex max-w-6xl items-center justify-center px-4 py-4 sm:px-8">
        <Link href="/">
          <Image src="/budgie-logo.svg" alt="Budgie" width={32} height={32} />
        </Link>
        <DevRoleSelector className="absolute right-4 sm:right-8" />
      </div>
    </nav>
  );
}
