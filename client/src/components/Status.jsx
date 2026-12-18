export const Loading = () => <p className="muted">Loading…</p>;
export const ErrorMsg = ({ error }) => error ? (
  <div className="error" role="alert">
    {error.message}
    {error.details?.length > 0 && <ul>{error.details.map((d, i) => <li key={i}>{d.message}</li>)}</ul>}
  </div>
) : null;
