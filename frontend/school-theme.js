(() => {
  const menu = document.querySelector('.menu');
  const nav = document.getElementById('nav');
  menu?.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    menu.setAttribute('aria-expanded', String(open));
  });
  nav?.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => {
    nav.classList.remove('open');
    menu?.setAttribute('aria-expanded', 'false');
  }));
  document.getElementById('year').textContent = String(new Date().getFullYear());

  const form = document.getElementById('admissionForm');
  const status = document.getElementById('formStatus');
  form?.addEventListener('submit', async (event) => {
    event.preventDefault();
    const button = form.querySelector('button[type="submit"]');
    const data = new FormData(form);
    const payload = Object.fromEntries(data.entries());
    button.disabled = true;
    button.firstChild.textContent = 'Submitting application ';
    status.classList.remove('error');
    status.textContent = 'Sending your inquiry to the school...';
    try {
      const response = await fetch('/api/online-admissions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok || result.success === false) throw new Error(result.message || 'Application could not be submitted. Please try again.');
      form.reset();
      status.textContent = 'Application submitted. The school office will contact you soon.';
    } catch (error) {
      status.classList.add('error');
      status.textContent = error.message || 'Application could not be submitted. Please try again.';
    } finally {
      button.disabled = false;
      button.firstChild.textContent = 'Submit application ';
    }
  });
})();
