import Image from "next/image";
import Link from "next/link";
import { signOut } from "@/app/admin/actions";
import AdminNav from "@/components/admin/AdminNav";
import { requireAdmin } from "@/lib/session";

export default async function PanelLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const admin = await requireAdmin();
  return (
    <div className="min-h-dvh">
      <header className="border-b border-brand-200">
        <div className="wrap py-3 flex items-center justify-between gap-4">
          <Link href="/admin" prefetch={false} className="shrink-0">
            <Image
              src="/images/logo-mark.png"
              alt="Admin dashboard"
              width={600}
              height={349}
              priority
              unoptimized
              className="h-12 w-auto max-w-none"
            />
          </Link>
          <div className="flex items-center gap-5">
            <span className="text-ink-soft max-sm:hidden">{admin.name}</span>
            <Link href="/" prefetch={false} className="link">
              View shop
            </Link>
            <form action={signOut}>
              <button type="submit" className="link py-2">
                Sign out
              </button>
            </form>
          </div>
        </div>
        <AdminNav />
      </header>
      <main className="wrap py-8 sm:py-10">{children}</main>
    </div>
  );
}
