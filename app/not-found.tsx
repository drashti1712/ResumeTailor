import Link from "next/link";
import { Sparkles } from "lucide-react";

export default function NotFound() {
  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="max-w-md text-center">
        <div className="mx-auto mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 via-violet-500 to-fuchsia-500 text-white shadow-md shadow-indigo-500/25">
          <Sparkles className="h-5 w-5" />
        </div>
        <p className="font-mono text-xs font-semibold uppercase tracking-wider text-indigo-500">404</p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
          Page not found
        </h1>
        <p className="mt-2 text-sm leading-6 text-zinc-600 dark:text-zinc-400">
          That route doesn&rsquo;t exist (yet). Head back and start tailoring.
        </p>
        <Link
          href="/"
          className="mt-6 inline-flex items-center gap-1.5 rounded-xl bg-[linear-gradient(120deg,_#6366f1_0%,_#8b5cf6_50%,_#a855f7_100%)] px-4 py-2 text-sm font-medium text-white shadow-md shadow-indigo-500/25 hover:brightness-110"
        >
          Back to home
        </Link>
      </div>
    </div>
  );
}
