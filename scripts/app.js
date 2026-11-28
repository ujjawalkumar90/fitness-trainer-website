// ===== Data =====
// days: 0 = Sunday ... 6 = Saturday
const trainers = {
  alex:   { name: 'Alex Johnson', specialty: 'Strength Training',       days: [1, 3, 5],       slots: ['9:00 AM', '10:30 AM', '4:00 PM', '6:00 PM'] },
  priya:  { name: 'Priya Sharma', specialty: 'Yoga & Flexibility',      days: [1, 2, 4, 6],    slots: ['7:00 AM', '8:30 AM', '5:00 PM'] },
  marcus: { name: 'Marcus Lee',   specialty: 'HIIT & Cardio',           days: [2, 4, 6],       slots: ['6:30 AM', '12:00 PM', '7:00 PM'] },
  sara:   { name: 'Sara Khan',    specialty: 'Weight Loss & Nutrition', days: [1, 2, 3, 4, 5], slots: ['10:00 AM', '1:00 PM', '3:30 PM'] },
  david:  { name: 'David Miller', specialty: 'CrossFit',                days: [3, 5, 6, 0],    slots: ['8:00 AM', '11:00 AM', '5:30 PM'] },
  neha:   { name: 'Neha Verma',   specialty: 'Pilates & Core',          days: [1, 4, 6, 0],    slots: ['9:30 AM', '11:30 AM', '6:30 PM'] }
};

const workouts = [
  { title: 'Full Body Starter',   level: 'beginner', weeks: 4,  perWeek: 3, img: 'workout1.jpg', desc: 'Learn the basic movements and build a habit.' },
  { title: 'Cardio Kickoff',      level: 'beginner', weeks: 6,  perWeek: 3, img: 'workout2.jpg', desc: 'Walk-run intervals to improve stamina.' },
  { title: 'Yoga Basics',         level: 'beginner', weeks: 4,  perWeek: 2, img: 'workout3.jpg', desc: 'Gentle poses for flexibility and balance.' },
  { title: 'Power Lifting Pro',   level: 'advanced', weeks: 8,  perWeek: 4, img: 'workout4.jpg', desc: 'Progressive squat, bench and deadlift cycle.' },
  { title: 'HIIT Shred',          level: 'advanced', weeks: 6,  perWeek: 5, img: 'workout5.jpg', desc: 'High intensity circuits with short rests.' },
  { title: 'Athlete Conditioning', level: 'advanced', weeks: 10, perWeek: 5, img: 'workout6.jpg', desc: 'Speed, agility and endurance training.' }
];

const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => document.querySelectorAll(selector);

// ===== Dynamic workout cards (loaded from the array above) =====
$('.workout-plans').innerHTML = workouts.map(w => `
  <article class="workout-card ${w.level}">
    <img src="images/${w.img}" alt="${w.title}" loading="lazy">
    <div class="workout-body">
      <span class="level">${w.level}</span>
      <h3>${w.title}</h3>
      <p>${w.desc}</p>
      <p class="workout-meta">${w.weeks} weeks · ${w.perWeek} days/week</p>
    </div>
  </article>`).join('');

// ===== Workout filtering =====
const filterButtons = $$('.filter-btn');
const workoutCards = $$('.workout-card'); // selected after cards are created

filterButtons.forEach(button => {
  button.addEventListener('click', () => {
    const filter = button.dataset.filter;
    filterButtons.forEach(b => b.classList.toggle('active', b === button));
    workoutCards.forEach(card => {
      const show = filter === 'all' || card.classList.contains(filter);
      card.style.display = show ? 'block' : 'none';
    });
  });
});

// ===== Booking form elements =====
const modal = $('#booking-modal');
const bookingForm = $('#booking-form');
const trainerSelect = $('#trainer-select');
const dateInput = $('#session-date');
const timeSlots = $('.time-slots');
let selectedTime = '';
let lastFocused = null;

trainerSelect.innerHTML = Object.entries(trainers)
  .map(([id, t]) => `<option value="${id}">${t.name} - ${t.specialty}</option>`).join('');

// Local date as YYYY-MM-DD (toISOString would give the UTC date)
const toDateString = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

// Bookings are stored in this browser only (no backend)
let memoryBookings = [];
const getBookings = () => {
  try { return JSON.parse(localStorage.getItem('fitconnect-bookings')) || memoryBookings; }
  catch { return memoryBookings; }
};
const saveBooking = (booking) => {
  memoryBookings = [...getBookings(), booking];
  try { localStorage.setItem('fitconnect-bookings', JSON.stringify(memoryBookings)); }
  catch { /* storage blocked: keep in memory */ }
};

const hasPassed = (date, slot) => {
  const [, h, m, period] = slot.match(/(\d+):(\d+) (AM|PM)/);
  const when = new Date(`${date}T00:00:00`);
  when.setHours((Number(h) % 12) + (period === 'PM' ? 12 : 0), Number(m));
  return when <= new Date();
};

const showError = (id, message) => { $(`#${id}`).textContent = message; };
const clearErrors = () => {
  $$('.error').forEach(e => { e.textContent = ''; });
  $$('.invalid').forEach(e => e.classList.remove('invalid'));
};

// ===== Schedule and time slot availability =====
function renderSchedule() {
  const t = trainers[trainerSelect.value];
  $('#trainer-schedule').innerHTML =
    `<strong>Specialty:</strong> ${t.specialty}<br>
     <strong>Days:</strong> ${t.days.map(d => dayNames[d]).join(', ')}<br>
     <strong>Timings:</strong> ${t.slots.join(', ')}`;
}

function renderSlots() {
  selectedTime = '';
  const date = dateInput.value;
  const id = trainerSelect.value;
  const t = trainers[id];
  const note = (text) => { timeSlots.innerHTML = `<p class="slot-note">${text}</p>`; };

  if (!date) return note('Select a date to see available times.');
  if (date < dateInput.min) return note('Past dates cannot be booked.');
  const day = new Date(`${date}T00:00:00`).getDay();
  if (!t.days.includes(day)) return note(`${t.name} is not available on ${dayNames[day]}. Pick another date.`);

  const booked = getBookings().filter(b => b.trainer === id && b.date === date).map(b => b.time);
  timeSlots.innerHTML = t.slots.map(slot => {
    const off = booked.includes(slot) || hasPassed(date, slot);
    return `<button type="button" class="time-btn" aria-pressed="false" ${off ? 'disabled' : ''}>${slot}</button>`;
  }).join('');
}

timeSlots.addEventListener('click', (e) => {
  const btn = e.target.closest('.time-btn');
  if (!btn || btn.disabled) return;
  timeSlots.querySelectorAll('.time-btn').forEach(b => {
    b.classList.toggle('selected', b === btn);
    b.setAttribute('aria-pressed', String(b === btn));
  });
  selectedTime = btn.textContent;
  showError('time-error', '');
});

trainerSelect.addEventListener('change', () => { renderSchedule(); renderSlots(); });
dateInput.addEventListener('change', () => { showError('date-error', ''); renderSlots(); });

// ===== Modal open/close =====
const openModal = (e) => {
  lastFocused = e.currentTarget;
  const card = e.currentTarget.closest('.trainer-card');
  bookingForm.reset();
  clearErrors();
  if (card) trainerSelect.value = card.dataset.trainer;
  dateInput.min = toDateString(new Date());
  const max = new Date();
  max.setDate(max.getDate() + 60);
  dateInput.max = toDateString(max);
  renderSchedule();
  renderSlots();
  closeMenu();
  modal.style.display = 'block';
  modal.scrollTop = 0;
  document.body.style.overflow = 'hidden';
  trainerSelect.focus();
};

const closeModal = () => {
  modal.style.display = 'none';
  document.body.style.overflow = '';
  if (lastFocused) lastFocused.focus({ preventScroll: true });
};

$$('.book-btn').forEach(btn => btn.addEventListener('click', openModal));
$('.close-modal').addEventListener('click', closeModal);
$('.close-modal').addEventListener('keydown', e => { if (e.key === 'Enter') closeModal(); });
modal.addEventListener('click', e => { if (e.target === modal) closeModal(); });
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && modal.style.display === 'block') closeModal();
});

// ===== Form validation and submit =====
function validateForm() {
  clearErrors();
  let valid = true;
  const fail = (input, errorId, message) => {
    if (input) input.classList.add('invalid');
    showError(errorId, message);
    valid = false;
  };
  const name = $('#client-name');
  const email = $('#client-email');
  if (name.value.trim().length < 2) fail(name, 'name-error', 'Please enter your name.');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) fail(email, 'email-error', 'Please enter a valid email.');
  if (!dateInput.value || dateInput.value < dateInput.min || dateInput.value > dateInput.max) {
    fail(dateInput, 'date-error', 'Choose a date within the next 60 days.');
  }
  if (!selectedTime) fail(null, 'time-error', 'Please select an available time.');
  return valid;
}

bookingForm.addEventListener('submit', (e) => {
  e.preventDefault();
  if (!validateForm()) return;
  saveBooking({ trainer: trainerSelect.value, date: dateInput.value, time: selectedTime });
  alert('Booking confirmed! We will contact you shortly.');
  closeModal();
});

// ===== Mobile menu =====
const hamburger = $('.hamburger');
const navLinks = $('.nav-links');
function closeMenu() {
  navLinks.classList.remove('open');
  hamburger.setAttribute('aria-expanded', 'false');
}
const toggleMenu = () => hamburger.setAttribute('aria-expanded', String(navLinks.classList.toggle('open')));
hamburger.addEventListener('click', toggleMenu);
hamburger.addEventListener('keydown', e => {
  if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggleMenu(); }
});
$$('.nav-links a').forEach(a => a.addEventListener('click', closeMenu));

// Hero buttons
$$('[data-scroll]').forEach(btn =>
  btn.addEventListener('click', () => $(btn.dataset.scroll).scrollIntoView()));

// ===== Active link highlighting =====
const sections = $$('main section');
function highlightLink() {
  let current = 'home';
  sections.forEach(s => { if (s.getBoundingClientRect().top <= 150) current = s.id; });
  if (window.innerHeight + window.scrollY >= document.body.scrollHeight - 5) current = 'pricing';
  $$('.nav-links a').forEach(a => a.classList.toggle('active', a.getAttribute('href') === `#${current}`));
}
window.addEventListener('scroll', highlightLink, { passive: true });
highlightLink();

// ===== Reveal cards on scroll =====
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    entry.target.classList.remove('hidden');
    observer.unobserve(entry.target);
  }), { threshold: 0.1 });
  $$('.reveal').forEach(el => { el.classList.add('hidden'); observer.observe(el); });
}

// Clear a field's error as soon as the user edits it
[['client-name', 'name-error'], ['client-email', 'email-error'], ['session-date', 'date-error']]
  .forEach(([inputId, errorId]) => {
    $(`#${inputId}`).addEventListener('input', () => {
      $(`#${inputId}`).classList.remove('invalid');
      showError(errorId, '');
    });
  });
