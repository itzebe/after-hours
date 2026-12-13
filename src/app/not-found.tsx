import Link from "next/link";

export default function NotFound() {
  return (
    <div className="shell not-found">
      <p className="eyebrow">404</p>
      <h1 className="not-found-title">This ticker isn&apos;t on the tape.</h1>
      <p className="not-found-sub">
        The company you asked for is not in the After Hours universe. Try the search, or browse every tokenized stock we
        track.
      </p>
      <Link href="/" className="btn primary">Back to the market</Link>
    </div>
  );
}
