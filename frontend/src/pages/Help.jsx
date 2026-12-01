import { Link } from 'react-router-dom';

/* Answers describe what the app does today. Add delivery, return and cancellation
   policies here once they are decided. */
const sections = [
  ['Ordering', [
    ['How do I place an order?', <>Sign in, add products to your cart, then choose Checkout. Enter your delivery address and select Place order.</>],
    ['Do I need an account?', <>You can browse without one. To add products to your cart and order them, <Link to="/register">create an account</Link>.</>],
    ['How do I pay?', <>Pay by Cash on Delivery when your order arrives.</>],
  ]],
  ['Your orders', [
    ['Where can I see my orders?', <>Open <Link to="/orders">My orders</Link> after signing in.</>],
    ['What do the order statuses mean?', <>Each order moves from Order placed to Shipped to Delivered. The tracker on My orders shows where it is.</>],
  ]],
  ['Your account', [
    ['How do I change my password?', <>Sign in, open <Link to="/profile">your profile</Link> and use the Change password form. You will need your current password.</>],
    ['Why is my wishlist missing on another device?', <>The wishlist is saved only in the browser where you added the items. Clearing your browser data also removes it.</>],
  ]],
];

export default function Help() {
  return (
    <div className="prose">
      <h1>Help</h1>
      <p className="lead">Answers to common questions about ordering and your account.</p>
      {sections.map(([title, faqs]) => (
        <section key={title}>
          <h2>{title}</h2>
          {faqs.map(([q, a]) => (
            <details key={q}>
              <summary>{q}</summary>
              <p>{a}</p>
            </details>
          ))}
        </section>
      ))}
      <p className="after">Still stuck? <Link to="/contact">Contact us</Link>.</p>
    </div>
  );
}
