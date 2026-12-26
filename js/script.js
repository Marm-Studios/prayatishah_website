/* =====================================================================
   ENQUIRY FORM: paste your form service address between the quotes.
   Formspree:  'https://formspree.io/f/your-id'
   Web3Forms:  'https://api.web3forms.com/submit' and fill in the access key
   While this is empty, the form tells visitors the enquiry was not sent
   and offers WhatsApp instead.
   ===================================================================== */
const FORM_ENDPOINT = '';
const WEB3FORMS_ACCESS_KEY = '';

const WHATSAPP_NUMBER = '919638324100'; // used by the form only. The other WhatsApp links are in index.html
const MAP_ADDRESS = 'B/2003, Ascon Plaza, Anand Mahal Road, Adajan, Surat 395009';

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];

/* ---------- Header: solid after scrolling, current section marked ---------- */
const header = $('.site-header');
const navLinks = $$('.nav-link');

function updateHeader() {
  header.classList.toggle('is-solid', window.scrollY > 40 && !header.classList.contains('is-open'));
  let current = 'home';
  for (const link of navLinks) {
    const section = $(link.getAttribute('href'));
    if (section && section.getBoundingClientRect().top <= window.innerHeight * 0.35) current = section.id;
  }
  for (const link of navLinks) {
    if (link.getAttribute('href') === `#${current}`) link.setAttribute('aria-current', 'true');
    else link.removeAttribute('aria-current');
  }
}
window.addEventListener('scroll', updateHeader, { passive: true });
updateHeader();

/* ---------- Mobile menu ---------- */
const toggle = $('.menu-toggle');
const menu = $('#mobile-menu');

function setMenu(open) {
  menu.hidden = !open;
  header.classList.toggle('is-open', open);
  toggle.setAttribute('aria-expanded', String(open));
  toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  document.body.style.overflow = open ? 'hidden' : '';
  updateHeader();
}
toggle.addEventListener('click', () => setMenu(menu.hidden));
menu.addEventListener('click', (event) => event.target.closest('a') && setMenu(false));
$('.site-header a[href="#home"]').addEventListener('click', () => setMenu(false));
window.matchMedia('(min-width: 80rem)').addEventListener('change', () => setMenu(false));
window.addEventListener('keydown', (event) => {
  if (menu.hidden) return;
  if (event.key === 'Escape') {
    setMenu(false);
    toggle.focus();
  }
  if (event.key === 'Tab') {
    const items = [toggle, ...menu.querySelectorAll('a')];
    const last = items[items.length - 1];
    if (document.activeElement === (event.shiftKey ? toggle : last)) {
      event.preventDefault();
      (event.shiftKey ? last : toggle).focus();
    }
  }
});

/* ---------- Portfolio filters ---------- */
const projects = $$('.project');

function showCategory(category) {
  for (const button of $$('.filter')) button.setAttribute('aria-pressed', String(button.dataset.filter === category));
  for (const project of projects) project.hidden = category !== 'All' && project.dataset.category !== category;
  const first = projects.find((project) => !project.hidden);
  for (const project of projects) project.classList.toggle('is-featured', project === first);
}
for (const button of $$('.filter')) button.addEventListener('click', () => showCategory(button.dataset.filter));

/* ---------- Map loads only when asked for ---------- */
$('#show-map').addEventListener('click', () => {
  const frame = document.createElement('iframe');
  frame.src = `https://www.google.com/maps?q=${encodeURIComponent(MAP_ADDRESS)}&output=embed`;
  frame.title = 'Map showing the office of Prayati Shah in Adajan, Surat';
  frame.className = 'size-full border-0';
  $('#map').replaceChildren(frame);
});

/* ---------- Enquiry form ---------- */
const form = $('#enquiry-form');
const statusBox = $('#enquiry-status');
const submitButton = form.querySelector('[type="submit"]');

// Choosing "Enquire" on a service selects the matching property type
for (const link of $$('[data-property-type]')) {
  link.addEventListener('click', () => {
    form.elements.propertyType.value = link.dataset.propertyType;
    showError(form.elements.propertyType, '');
  });
}

const rules = {
  name: (v) => (v.length < 2 ? 'Enter your full name.' : ''),
  mobile: (v) => {
    const digits = v.replace(/\D/g, '').length;
    return digits < 10 || digits > 15 || /[^\d\s()+-]/.test(v) ? 'Enter a mobile number with at least 10 digits.' : '';
  },
  email: (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? '' : 'Enter an email address, such as name@example.com.'),
  propertyType: (v) => (v ? '' : 'Choose a property type.'),
  location: (v) => (v.length < 2 ? 'Enter the area or address of the property.' : ''),
  message: (v) => (v.length < 10 ? 'Describe the requirement in a sentence or two.' : ''),
};

function showError(field, message) {
  const id = `${field.id}-error`;
  document.getElementById(id)?.remove();
  if (!message) {
    field.removeAttribute('aria-invalid');
    field.removeAttribute('aria-describedby');
    return;
  }
  const note = document.createElement('p');
  note.id = id;
  note.className = 'field-error';
  note.textContent = message;
  field.after(note);
  field.setAttribute('aria-invalid', 'true');
  field.setAttribute('aria-describedby', id);
}

function showStatus(message, details) {
  statusBox.replaceChildren();
  if (!message) return;
  const box = document.createElement('div');
  box.className = 'mt-5 border-t border-gold pt-5';
  const text = document.createElement('p');
  text.textContent = message;
  box.append(text);
  if (details) {
    const link = document.createElement('a');
    link.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(details)}`;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.className = 'mt-3 inline-flex min-h-11 items-center font-medium text-navy underline decoration-gold underline-offset-4';
    link.textContent = 'Send these details on WhatsApp';
    box.append(link);
  }
  statusBox.append(box);
}

for (const name of Object.keys(rules)) form.elements[name].addEventListener('input', (event) => showError(event.target, ''));

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (submitButton.disabled) return;
  showStatus('');

  const values = {};
  let firstInvalid = null;
  for (const [name, check] of Object.entries(rules)) {
    const field = form.elements[name];
    values[name] = field.value.trim();
    const message = check(values[name]);
    showError(field, message);
    if (message && !firstInvalid) firstInvalid = field;
  }
  if (firstInvalid) return firstInvalid.focus();
  if (form.elements.website.value) return; // hidden field, filled in only by spam bots

  const details =
    `Property valuation enquiry\n\nName: ${values.name}\nMobile: ${values.mobile}\nEmail: ${values.email}\n` +
    `Property type: ${values.propertyType}\nLocation: ${values.location}\n\n${values.message}`;

  if (!FORM_ENDPOINT) {
    showStatus(
      'Your enquiry was not sent, because this form has not been connected to an email service yet. You can send the same details on WhatsApp.',
      details,
    );
    return;
  }

  submitButton.disabled = true;
  submitButton.textContent = 'Sending';
  try {
    const response = await fetch(FORM_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        ...values,
        subject: `Valuation enquiry: ${values.propertyType}, ${values.location}`,
        ...(WEB3FORMS_ACCESS_KEY && { access_key: WEB3FORMS_ACCESS_KEY }),
      }),
    });
    const reply = await response.json().catch(() => ({}));
    if (!response.ok || reply.success === false) throw new Error('Not accepted');
    form.reset();
    showStatus('Your enquiry has been sent. We will contact you on the details you gave.');
  } catch {
    showStatus('Your enquiry was not sent. Check your connection and try again, or send the same details on WhatsApp.', details);
  } finally {
    submitButton.disabled = false;
    submitButton.textContent = 'Send Enquiry';
  }
});
