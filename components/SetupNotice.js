export default function SetupNotice({ error }) {
  return (
    <div className="notice">
      <h2>Falta conectar la base de datos</h2>
      <p>
        En Vercel abre el proyecto → <b>Storage</b> → <b>Neon</b> y conéctalo a este proyecto.
        Eso crea la variable <code>DATABASE_URL</code>. Después vuelve a desplegar.
      </p>
      {error && <p className="muted small">Detalle: {error}</p>}
    </div>
  );
}
