(() => {
  'use strict';
  const menu = document.querySelector('.menu-toggle');
  const nav = document.querySelector('#site-nav');
  const mobile = matchMedia('(max-width:800px)');
  function closeMenu() {
    nav?.classList.toggle('is-collapsed', mobile.matches);
    menu?.setAttribute('aria-expanded', 'false');
  }
  closeMenu();
  mobile.addEventListener('change', closeMenu);
  menu?.addEventListener('click', () => {
    const open = menu.getAttribute('aria-expanded') !== 'true';
    menu.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('is-collapsed', !open);
  });
  nav?.addEventListener('click', event => {
    if (event.target.closest('a') && mobile.matches) closeMenu();
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu?.getAttribute('aria-expanded') === 'true') {
      closeMenu();
      menu.focus();
    }
  });
  const form = document.querySelector('#law-contact');
  if (form) {
    form.addEventListener('submit', async event => {
      event.preventDefault();
      if (!form.reportValidity()) return;
      const button = form.querySelector('[type="submit"]');
      const status = document.querySelector('#law-form-status');
      button.disabled = true;
      button.textContent = 'Sending…';
      status.textContent = '';
      try {
        const response = await fetch('/law/', {
          method: 'POST',
          headers: {'Content-Type': 'application/x-www-form-urlencoded'},
          body: new URLSearchParams(new FormData(form)).toString(),
          signal: AbortSignal.timeout(20000)
        });
        if (!response.ok) throw new Error('Message not confirmed');
        try { sessionStorage.setItem('gt-law-message-sent', '1'); } catch {}
        try { window.gtag?.('event', 'generate_lead', {form: 'law-contact'}); } catch {}
        location.assign(form.getAttribute('action'));
      } catch {
        status.replaceChildren(document.createTextNode('We couldn’t confirm your message was sent. Please try again, or email Alex at '));
        const email = document.createElement('a');
        email.href = 'mailto:alex@goodtroubleglobal.com';
        email.textContent = 'alex@goodtroubleglobal.com';
        status.append(email, document.createTextNode('.'));
        button.disabled = false;
        button.textContent = 'Send message';
      }
    });
  }
  const receipt = document.querySelector('#law-receipt-title');
  if (receipt) {
    try {
      if (sessionStorage.getItem('gt-law-message-sent') === '1') {
        receipt.textContent = 'Got it. We’ll write you back.';
        document.querySelector('#law-receipt-copy').textContent = 'Alex or Augie will reply to the email address you gave us. While you wait, you can try the software on the sample case.';
        sessionStorage.removeItem('gt-law-message-sent');
      }
    } catch {}
  }
})();
