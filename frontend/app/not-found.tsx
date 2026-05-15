import Link from "next/link";

export default function NotFound() {
  return (
    <div className="container-page flex min-h-[60vh] flex-col items-center justify-center text-center">
      <div className="font-display text-6xl text-brand-700">404</div>
      <h1 className="mt-2 font-display text-2xl">Page not found</h1>
      <p className="mt-2 text-ink-500">The page you’re looking for doesn’t exist.</p>
      <Link href="/" className="btn-primary mt-6">Go home</Link>
    </div>
  );
}
