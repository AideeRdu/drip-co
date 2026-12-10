import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="container narrow center">
      <h1>404 — Spilled it.</h1>
      <p>That page doesn't exist.</p>
      <Link to="/" className="btn btn-gold">Back home</Link>
    </div>
  );
}
