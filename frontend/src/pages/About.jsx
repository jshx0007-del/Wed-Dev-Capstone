import { Link } from 'react-router-dom';

/* Replace or extend this copy with your own story: who runs the shop,
   what you sell and where you deliver. */
export default function About() {
  return (
    <>
      <div className="banner">
        <h1>About ShopEasy</h1>
        <p>ShopEasy is an online shop where you can find products, order them with Cash on Delivery.</p>
      </div>
      <h2 className="mb">How shopping works</h2>
      <ol className="steps">
        <li><h3>Choose</h3><p>Browse by category, search by name or filter by price.</p></li>
        <li><h3>Order</h3><p>Add items to your cart and enter your delivery address at checkout.</p></li>
        <li><h3>Receive</h3><p>Follow your order's status, then pay in cash when it arrives.</p></li>
      </ol>
      <div className="banner-actions">
        <Link to="/" className="btn lg">Browse products</Link>
        <Link to="/help" className="btn lg secondary">Read common questions</Link>
      </div>
    </>
  );
}
