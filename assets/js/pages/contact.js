/* ==========================================================================
   MONSOON — contact.js
   Contact form validation + cart-to-enquiry prefill.
   Sends a POST request to the FastAPI backend.
   ========================================================================== */

export function initContact() {
  const form = document.getElementById('contact-form');
  if (!form) return;
  
  const submitBtn = form.querySelector('button[type="submit"]');
  const toast = document.getElementById('toast');

  /* Prefill from cart: if the user clicked "Send as enquiry" in the
     drawer, ui.js stashed a draft in sessionStorage. Read it, prefill
     the message, then clear it so it doesn't persist on refresh. */
  const draft = sessionStorage.getItem('monsoon:enquiry:v1');
  if (draft) {
    form.message.value = draft;
    sessionStorage.removeItem('monsoon:enquiry:v1');
  }

  const err = (id, msg) => {
    const p = document.getElementById(id);
    if (!p) return;
    p.textContent = msg || '';
    p.hidden = !msg;
  };

  // Notice the 'async' keyword added here
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    let ok = true;

    const name = form.name.value.trim();
    const email = form.email.value.trim();
    const message = form.message.value.trim();

    err('contact-name-error');
    err('contact-email-error');
    err('contact-message-error');

    if (!name) { err('contact-name-error', 'Please add your name.'); ok = false; }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      err('contact-email-error', 'Enter a valid email.'); ok = false;
    }
    if (message.length < 10) {
      err('contact-message-error', 'Tell us a little more (10+ characters).'); ok = false;
    }

    if (!ok) {
      const firstErr = form.querySelector('.field__error:not([hidden])');
      firstErr?.previousElementSibling?.focus?.();
      return;
    }

    /* Send to FastAPI backend */
    try {
      // Update UI to show it's working
      submitBtn.disabled = true;
      const originalText = submitBtn.textContent;
      submitBtn.textContent = 'Sending...';

      const response = await fetch('https://monsoon-store-7b6f5.containers.snapdeploy.app/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, message })
      });

      if (!response.ok) throw new Error('Server rejected the request');

      // Success!
      toast.textContent = "Enquiry sent successfully!";
      toast.classList.add('is-visible');
      setTimeout(() => toast.classList.remove('is-visible'), 3000);
      
      form.reset();
      submitBtn.textContent = originalText;
      
    } catch (error) {
      console.error(error);
      // Show error under the message field
      err('contact-message-error', 'Failed to send. Please check your connection and try again.');
      submitBtn.textContent = 'Send enquiry';
    } finally {
      submitBtn.disabled = false;
    }
  });
}