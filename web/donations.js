(() => {
  'use strict';
  let checkoutScript;

  async function api(action, data) {
    const response = await fetch('/api/payments/' + action, data ? {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify(data)
    } : {cache: 'no-store'});
    const body = await response.json();
    if (!response.ok) throw new Error(body.error || 'The payment service is unavailable.');
    return body;
  }

  function loadCheckout() {
    if (window.Razorpay) return Promise.resolve();
    if (!checkoutScript) checkoutScript = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => resolve();
      script.onerror = () => {
        checkoutScript = null;
        script.remove();
        reject(new Error('Razorpay Checkout could not load. Please try again.'));
      };
      document.head.appendChild(script);
    });
    return checkoutScript;
  }

  window.openDonation = async function ({project = '', amount = ''} = {}) {
    const {db, modal, esc} = window.Seva;
    modal('Make a donation', '<p id="donation-status" role="status">Checking online donations…</p>');
    const panel = document.getElementById('donation-status');
    let mode;
    try { ({mode} = await api('status')); } catch { mode = 'unavailable'; }
    if (!panel.isConnected) return;
    if (mode === 'unavailable') {
      panel.textContent = 'Online donations are currently unavailable. Please contact the foundation through the enquiry form.';
      return;
    }

    const projects = db.projects.filter(p => p.status !== 'On hold' && (!p.sample || p.id === project || p.name === project));
    const options = projects.map(p => `<option value="${esc(p.id)}" ${project === p.id || project === p.name ? 'selected' : ''}>${esc(p.name)}</option>`).join('');
    modal('Make a donation', `<form id="online-donation">
      ${mode === 'test' ? '<p class="notice">Test checkout. Use Razorpay test payment details. No money will be collected.</p>' : ''}
      <div class="form-grid">
        <div class="field"><label for="donor-name">Your name</label><input id="donor-name" name="name" autocomplete="name" required maxlength="120"></div>
        <div class="field"><label for="donor-email">Email</label><input id="donor-email" name="email" type="email" autocomplete="email" required maxlength="254"></div>
        <div class="field"><label for="donation-amount">Amount (₹)</label><input id="donation-amount" name="amount" type="number" value="${esc(amount)}" min="1" step="0.01" required inputmode="decimal"></div>
        <div class="field"><label for="donation-project">Give to</label><select id="donation-project" name="projectId"><option value="">General fund</option>${options}</select></div>
      </div><p role="status" aria-live="polite" id="donation-feedback"></p>
      <div class="form-actions"><button type="submit" class="btn primary">Continue to Razorpay</button></div></form>`,
      'Choose where your one-time contribution will go.');
    const form = document.getElementById('online-donation');
    const feedback = document.getElementById('donation-feedback');
    form.onsubmit = async event => {
      event.preventDefault();
      const button = form.querySelector('button[type=submit]');
      if (button.disabled) return;
      button.disabled = true;
      feedback.textContent = 'Opening secure checkout…';
      const donor = Object.fromEntries(new FormData(form));
      try {
        await loadCheckout();
        if (!form.isConnected) return;
        const order = await api('orders', donor);
        if (!form.isConnected) return;
        if (order.mode !== mode) throw new Error('Checkout settings changed. Close the form and reopen it to continue.');
        const checkout = new window.Razorpay({
          key: order.keyId, amount: order.amount, currency: order.currency, order_id: order.orderId,
          name: db.settings.name || 'Seva Setu Foundation',
          description: 'One-time donation', prefill: {name: donor.name, email: donor.email},
          modal: {ondismiss() {
            button.disabled = false;
            feedback.textContent = 'Checkout closed.';
          }},
          handler: async result => {
            modal('Checking your payment', '<p role="status">Waiting for confirmation from Razorpay…</p>');
            let verified;
            try { verified = await api('verify', result); } catch { /* A signed webhook can still confirm the payment. */ }
            const paid = verified?.status === 'captured';
            const message = paid
              ? (verified.mode === 'test' ? 'Your test payment was confirmed. No money was collected.' : 'Thank you. Your donation has been received.')
              : 'Your payment is awaiting confirmation. If you were charged, keep the reference below and contact the foundation before making another payment.';
            modal(paid ? 'Payment confirmed' : 'Payment awaiting confirmation',
              `<p role="status">${message}</p><p>Razorpay reference <strong>${esc(result.razorpay_payment_id)}</strong></p>`);
          }
        });
        checkout.open();
      } catch (error) {
        feedback.textContent = error.message;
        button.disabled = false;
      }
    };
  };
})();
