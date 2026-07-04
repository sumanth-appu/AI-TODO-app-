import { useRouteError, isRouteErrorResponse, Link } from 'react-router-dom';

export function ErrorPage() {
  const error = useRouteError();
  const is404 = isRouteErrorResponse(error) && error.status === 404;

  return (
    <div style={{
      height: '100vh', display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center', gap: 16,
      background: 'var(--bg)',
    }}>
      <p style={{ fontSize: 64, fontWeight: 700, color: 'var(--t1)', margin: 0 }}>
        {is404 ? '404' : 'Oops'}
      </p>
      <p style={{ fontSize: 16, color: 'var(--t2)', margin: 0 }}>
        {is404 ? 'Page not found.' : 'Something went wrong.'}
      </p>
      <Link
        to="/inbox"
        style={{
          marginTop: 8, fontSize: 14, color: 'var(--accent)',
          textDecoration: 'none', padding: '8px 20px',
          border: '1px solid var(--accent)', borderRadius: 8,
        }}
      >
        Go to Inbox
      </Link>
    </div>
  );
}
