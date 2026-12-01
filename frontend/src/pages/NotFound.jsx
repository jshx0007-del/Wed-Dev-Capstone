import { Link } from 'react-router-dom';
import { EmptyState } from '../components/ui.jsx';

export default function NotFound() {
  return (
    <EmptyState title="Page not found" text="The address may be wrong, or the page may have moved.">
      <Link to="/" className="btn">Back to shop</Link>
    </EmptyState>
  );
}
