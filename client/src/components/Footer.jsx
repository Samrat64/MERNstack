export default function Footer() {
  return (
    <footer className="footer">
      <div
        className="container"
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          gap: '0.75rem',
        }}
      >
        <div>
          <strong style={{ color: 'var(--text)' }}>Aura &amp; Craft</strong> — Built with MongoDB,
          Express, React, and Node.js
        </div>
        <div>Free shipping on orders $100+ · Secure JWT Authentication</div>
      </div>
    </footer>
  );
}
