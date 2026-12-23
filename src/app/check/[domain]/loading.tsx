export default function Loading() {
  return (
    <div className="container-dg py-16">
      <div className="card p-8">
        <div className="text-sm muted">Running live DNS, TLS, and blacklist checks…</div>
        <div className="text-2xl font-semibold mt-2">Grading domain</div>
      </div>
    </div>
  );
}
