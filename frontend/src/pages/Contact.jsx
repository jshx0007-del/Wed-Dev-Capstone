import { useState } from 'react';
import { Link } from 'react-router-dom';

/* Set VITE_SUPPORT_EMAIL in .env (and in your hosting settings) to turn on the form.
   It opens the visitor's email app; no backend is needed. */
const SUPPORT_EMAIL = import.meta.env.VITE_SUPPORT_EMAIL || '';

export default function Contact() {
  const [form, setForm] = useState({ subject: '', message: '' });
  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = (e) => {
    e.preventDefault();
    window.location.href =
      `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(form.subject)}&body=${encodeURIComponent(form.message)}`;
  };

  return (
    <div className="prose">
      <h1>Contact us</h1>
      {SUPPORT_EMAIL ? (
        <>
          <p className="lead">Email us at <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>, or write your message here.</p>
          <form onSubmit={onSubmit} className="panel stack">
            <label>
              Subject
              <input name="subject" required value={form.subject} onChange={onChange} />
            </label>
            <label>
              Message
              <textarea name="message" required rows={6} value={form.message} onChange={onChange} />
              <span className="hint">Include your order number if your question is about an order.</span>
            </label>
            <button type="submit" className="lg">Open in email app</button>
          </form>
        </>
      ) : (
        <p className="lead">Contact details are not available yet. You may find your answer on the <Link to="/help">Help page</Link>.</p>
      )}
    </div>
  );
}
