export default function StaticPageLayout({ title, subtitle, children, draftNotice }) {
  return (
    <main className="static-page">
      <div className="page-content">
        <div className="static-page-inner">
          <div className="static-page-header">
            <h1>{title}</h1>
            {subtitle && <p className="section-sub">{subtitle}</p>}
          </div>

          {draftNotice && (
            <div className="static-page-draft-notice">
              This page is a working draft for development purposes and does not
              constitute a final, legally binding document. It will be reviewed and
              finalized by legal counsel before wagerly.gg launches.
            </div>
          )}

          <div className="static-page-body">{children}</div>
        </div>
      </div>
    </main>
  );
}