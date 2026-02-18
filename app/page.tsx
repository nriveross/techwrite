export default function Page() {
  return (
    <section className="space-y-4">
      <h1 className="text-2xl font-semibold">HACCP Copilot Workbench</h1>
      <p>MVP P0 para expediente audit-ready, detección de brechas y CAPA multi-sede.</p>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <article className="card"><h2 className="font-medium">Expediente</h2><p>Evidencias con metadatos.</p></article>
        <article className="card"><h2 className="font-medium">Brechas</h2><p>Reglas de faltantes, vencidos y out-of-range.</p></article>
        <article className="card"><h2 className="font-medium">Audit Mode</h2><p>Resumen + export PDF/ZIP.</p></article>
      </div>
    </section>
  );
}
