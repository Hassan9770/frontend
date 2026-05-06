/* ═══════════════════════════════════════════════════════════
   EVENTPRO — MAIN JAVASCRIPT
   All interactive features, data management, auth simulation
═══════════════════════════════════════════════════════════ */

'use strict';

/* ── APP STATE ─────────────────────────────────────────── */
const App = {
  currentUser: null,
  bookings: [],
  users: [],

  init() {
    this.loadData();
    this.initNavbar();
    this.initParticles();
    this.initCounters();
    this.initScrollReveal();
    this.initGallery();
    this.initFAQ();
    this.initBookingForm();
    this.initContactForm();
    this.initAuth();
    this.initAdmin();
    this.initBackTop();
    this.checkSession();
  },

  loadData() {
    const stored = localStorage.getItem('ep_bookings');
    this.bookings = stored ? JSON.parse(stored) : [
      { id: 'BK001', name: 'Sarah & James Wilson', email: 'sarah@example.com', phone: '+1 555 0101', type: 'Wedding',     date: '2026-03-15', location: 'Grand Ballroom, NYC',    status: 'confirmed', msg: 'Golden theme wedding for 200 guests', created: '2026-01-10' },
      { id: 'BK002', name: 'TechCorp Inc.',         email: 'hr@techcorp.com',    phone: '+1 555 0202', type: 'Corporate',   date: '2026-04-22', location: 'Hilton Hotel, LA',         status: 'pending',   msg: 'Annual conference for 150 attendees', created: '2026-01-12' },
      { id: 'BK003', name: 'Emma Rodriguez',        email: 'emma@example.com',   phone: '+1 555 0303', type: 'Birthday',    date: '2026-02-28', location: 'Rooftop Venue, Miami',     status: 'confirmed', msg: 'Sweet 16 birthday bash', created: '2026-01-14' },
      { id: 'BK004', name: 'Mike Thunder Band',     email: 'mgmt@thunder.com',   phone: '+1 555 0404', type: 'Concert',     date: '2026-05-10', location: 'Arena Stage, Chicago',     status: 'pending',   msg: 'Live rock concert, 500 capacity', created: '2026-01-16' },
      { id: 'BK005', name: 'Lopez Family',          email: 'lopez@example.com',  phone: '+1 555 0505', type: 'Decoration',  date: '2026-03-08', location: 'Private Residence, Boston',status: 'cancelled', msg: 'Anniversary decoration setup', created: '2026-01-18' },
    ];
    const storedUsers = localStorage.getItem('ep_users');
    this.users = storedUsers ? JSON.parse(storedUsers) : [
      { id: 'U001', name: 'Admin User', email: 'admin@eventpro.com', password: 'admin123', role: 'admin',  joined: '2025-01-01' },
      { id: 'U002', name: 'Jane Doe',   email: 'jane@example.com',   password: 'jane123',  role: 'client', joined: '2026-01-05' },
    ];
    this.saveData();
  },

  saveData() {
    localStorage.setItem('ep_bookings', JSON.stringify(this.bookings));
    localStorage.setItem('ep_users',    JSON.stringify(this.users));
  },

  /* ── NAV ─────────────────────────────────────────────── */
  initNavbar() {
    const nav = document.getElementById('navbar');
    const hamburger = document.getElementById('hamburger');
    const mobileNav = document.getElementById('mobileNav');
    const mobileLinks = mobileNav.querySelectorAll('a, .btn');

    window.addEventListener('scroll', () => {
      nav.classList.toggle('scrolled', window.scrollY > 60);
      // Update active links
      const sections = document.querySelectorAll('section[id], div[id="hero"]');
      let current = '';
      sections.forEach(sec => {
        if (window.scrollY >= sec.offsetTop - 120) current = sec.id;
      });
      document.querySelectorAll('.nav-links a, .mobile-nav a').forEach(a => {
        a.classList.toggle('active', a.getAttribute('href') === `#${current}`);
      });
    });

    hamburger.addEventListener('click', () => {
      hamburger.classList.toggle('open');
      mobileNav.classList.toggle('open');
    });
    mobileLinks.forEach(el => {
      el.addEventListener('click', () => {
        hamburger.classList.remove('open');
        mobileNav.classList.remove('open');
      });
    });
  },

  /* ── PARTICLES ───────────────────────────────────────── */
  initParticles() {
    const container = document.getElementById('heroParticles');
    if (!container) return;
    for (let i = 0; i < 18; i++) {
      const p = document.createElement('div');
      p.className = 'particle';
      const size = Math.random() * 4 + 2;
      p.style.cssText = `
        width:${size}px; height:${size}px;
        left:${Math.random()*100}%;
        animation-duration:${Math.random()*12+8}s;
        animation-delay:${Math.random()*10}s;
        opacity:0;
      `;
      container.appendChild(p);
    }
  },

  /* ── COUNTERS ────────────────────────────────────────── */
  initCounters() {
    const counters = document.querySelectorAll('[data-count]');
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (!e.isIntersecting) return;
        const el = e.target;
        const target = +el.dataset.count;
        let cur = 0; const step = target / 60;
        const tick = () => {
          cur += step;
          if (cur >= target) { el.textContent = target.toLocaleString() + (el.dataset.suffix || ''); }
          else { el.textContent = Math.floor(cur).toLocaleString() + (el.dataset.suffix || ''); requestAnimationFrame(tick); }
        };
        tick();
        io.unobserve(el);
      });
    }, { threshold: 0.5 });
    counters.forEach(c => io.observe(c));
  },

  /* ── SCROLL REVEAL ───────────────────────────────────── */
  initScrollReveal() {
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) { e.target.classList.add('visible'); io.unobserve(e.target); }
      });
    }, { threshold: 0.1 });
    document.querySelectorAll('.reveal').forEach(el => io.observe(el));
  },

  /* ── GALLERY ─────────────────────────────────────────── */
  initGallery() {
    const filterBtns = document.querySelectorAll('.filter-btn');
    const items      = document.querySelectorAll('.gallery-item');

    filterBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const filter = btn.dataset.filter;
        items.forEach(item => {
          const show = filter === 'all' || item.dataset.cat === filter;
          item.style.display = show ? 'flex' : 'none';
          if (show) { item.style.opacity = '0'; item.style.transform = 'scale(0.9)'; setTimeout(() => { item.style.transition = 'all 0.4s'; item.style.opacity = '1'; item.style.transform = ''; }, 50); }
        });
      });
    });

    // Lightbox
    const lightbox = document.getElementById('lightbox');
    items.forEach(item => {
      item.addEventListener('click', () => {
        const label = item.querySelector('.gallery-item-label')?.textContent || '';
        const sub   = item.querySelector('.gallery-item-sub')?.textContent   || '';
        const emoji = item.querySelector('.gallery-emoji')?.textContent       || '🎉';
        document.getElementById('lb-emoji').textContent = emoji;
        document.getElementById('lb-title').textContent = label;
        document.getElementById('lb-desc').textContent  = sub;
        lightbox.classList.add('open');
      });
    });
    document.getElementById('lightboxClose').addEventListener('click', () => lightbox.classList.remove('open'));
    lightbox.addEventListener('click', e => { if (e.target === lightbox) lightbox.classList.remove('open'); });
  },

  /* ── FAQ ─────────────────────────────────────────────── */
  initFAQ() {
    document.querySelectorAll('.faq-question').forEach(q => {
      q.addEventListener('click', () => {
        const item = q.parentElement;
        const isOpen = item.classList.contains('open');
        document.querySelectorAll('.faq-item').forEach(i => i.classList.remove('open'));
        if (!isOpen) item.classList.add('open');
      });
    });
  },

  /* ── BOOKING FORM ────────────────────────────────────── */
  initBookingForm() {
    const form = document.getElementById('bookingForm');
    if (!form) return;
    form.addEventListener('submit', e => {
      e.preventDefault();
      if (!this.validateForm(form)) return;

      const data = Object.fromEntries(new FormData(form));
      const booking = {
        id: 'BK' + String(this.bookings.length + 1).padStart(3,'0'),
        name:     data['b-name'],
        email:    data['b-email'],
        phone:    data['b-phone'],
        type:     data['b-type'],
        date:     data['b-date'],
        location: data['b-location'],
        msg:      data['b-msg'],
        status:   'pending',
        created:  new Date().toISOString().split('T')[0],
      };
      this.bookings.push(booking);
      this.saveData();

      form.style.display = 'none';
      document.getElementById('bookingSuccess').style.display = 'block';
      document.getElementById('successId').textContent = booking.id;

      // WhatsApp message
      const waMsg = encodeURIComponent(
        `Hi EventPro! I just submitted a booking:\n📋 ID: ${booking.id}\n👤 Name: ${booking.name}\n🎉 Event: ${booking.type}\n📅 Date: ${booking.date}\n📍 Location: ${booking.location}`
      );
      document.getElementById('waBookingLink').href = `https://wa.me/1234567890?text=${waMsg}`;
    });
  },

  validateForm(form) {
    let valid = true;
    form.querySelectorAll('[required]').forEach(input => {
      input.style.borderColor = '';
      if (!input.value.trim()) {
        input.style.borderColor = '#ef4444';
        valid = false;
      }
    });
    // Email validation
    const email = form.querySelector('[type=email]');
    if (email && email.value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value)) {
      email.style.borderColor = '#ef4444'; valid = false;
    }
    if (!valid) this.showToast('Please fill in all required fields correctly.', 'error');
    return valid;
  },

  /* ── CONTACT FORM ────────────────────────────────────── */
  initContactForm() {
    const form = document.getElementById('contactForm');
    if (!form) return;
    form.addEventListener('submit', e => {
      e.preventDefault();
      if (!this.validateForm(form)) return;
      this.showToast('Message sent! We\'ll get back to you within 24 hours. 📬', 'success');
      form.reset();
    });
  },

  /* ── AUTH ────────────────────────────────────────────── */
  initAuth() {
    // Modal triggers
    document.getElementById('loginBtn')?.addEventListener('click',    () => this.openModal('login'));
    document.getElementById('loginBtnMobile')?.addEventListener('click',() => this.openModal('login'));
    document.getElementById('modalClose').addEventListener('click',   () => this.closeModal());
    document.getElementById('authOverlay').addEventListener('click',  e => { if (e.target === document.getElementById('authOverlay')) this.closeModal(); });

    // Tabs
    document.querySelectorAll('.modal-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        document.querySelectorAll('.modal-tab').forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        document.getElementById('loginForm').style.display  = tab.dataset.tab === 'login'  ? 'flex' : 'none';
        document.getElementById('signupForm').style.display = tab.dataset.tab === 'signup' ? 'flex' : 'none';
      });
    });

    // Login
    document.getElementById('loginForm').addEventListener('submit', e => {
      e.preventDefault();
      const email = document.getElementById('loginEmail').value.trim();
      const pass  = document.getElementById('loginPass').value;
      const user  = this.users.find(u => u.email === email && u.password === pass);
      if (user) {
        this.currentUser = user;
        sessionStorage.setItem('ep_session', JSON.stringify(user));
        this.closeModal();
        this.updateAuthUI();
        this.showToast(`Welcome back, ${user.name}! 👋`, 'success');
      } else {
        this.showToast('Invalid email or password.', 'error');
      }
    });

    // Signup
    document.getElementById('signupForm').addEventListener('submit', e => {
      e.preventDefault();
      const name  = document.getElementById('signupName').value.trim();
      const email = document.getElementById('signupEmail').value.trim();
      const pass  = document.getElementById('signupPass').value;
      if (this.users.find(u => u.email === email)) {
        this.showToast('Email already registered.', 'error'); return;
      }
      const user = { id:'U'+Date.now(), name, email, password: pass, role:'client', joined: new Date().toISOString().split('T')[0] };
      this.users.push(user);
      this.currentUser = user;
      sessionStorage.setItem('ep_session', JSON.stringify(user));
      this.saveData();
      this.closeModal();
      this.updateAuthUI();
      this.showToast(`Account created! Welcome to EventPro, ${name}! 🎉`, 'success');
    });

    // Logout
    document.getElementById('logoutBtn')?.addEventListener('click', () => {
      this.currentUser = null;
      sessionStorage.removeItem('ep_session');
      this.updateAuthUI();
      this.showToast('Logged out successfully.', 'success');
    });
  },

  checkSession() {
    const sess = sessionStorage.getItem('ep_session');
    if (sess) {
      this.currentUser = JSON.parse(sess);
      this.updateAuthUI();
    }
  },

  updateAuthUI() {
    const loggedOut = document.getElementById('loggedOutActions');
    const loggedIn  = document.getElementById('loggedInActions');
    const userName  = document.getElementById('userName');
    const adminNav  = document.getElementById('adminNavLink');
    const adminSec  = document.getElementById('admin-section');

    if (this.currentUser) {
      loggedOut.style.display = 'none';
      loggedIn.style.display  = 'flex';
      userName.textContent    = this.currentUser.name.split(' ')[0];
      if (this.currentUser.role === 'admin') {
        adminNav.style.display  = 'inline';
        adminSec.style.display  = 'block';
        this.renderAdminTable('bookings');
      } else {
        adminNav.style.display  = 'none';
        adminSec.style.display  = 'none';
      }
    } else {
      loggedOut.style.display = 'flex';
      loggedIn.style.display  = 'none';
      adminNav.style.display  = 'none';
      adminSec.style.display  = 'none';
    }
  },

  openModal(tab = 'login') {
    document.getElementById('authOverlay').classList.add('open');
    document.querySelectorAll('.modal-tab').forEach(t => t.classList.toggle('active', t.dataset.tab === tab));
    document.getElementById('loginForm').style.display  = tab === 'login'  ? 'flex' : 'none';
    document.getElementById('signupForm').style.display = tab === 'signup' ? 'flex' : 'none';
  },

  closeModal() {
    document.getElementById('authOverlay').classList.remove('open');
  },

  /* ── ADMIN ───────────────────────────────────────────── */
  initAdmin() {
    document.querySelectorAll('.admin-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        document.querySelectorAll('.admin-tab').forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        this.renderAdminTable(tab.dataset.view);
      });
    });

    // Admin stats
    document.getElementById('adminTotalBookings').textContent = this.bookings.length;
    document.getElementById('adminPending').textContent       = this.bookings.filter(b => b.status === 'pending').length;
    document.getElementById('adminConfirmed').textContent     = this.bookings.filter(b => b.status === 'confirmed').length;
    document.getElementById('adminUsers').textContent         = this.users.length;
  },

  renderAdminTable(view) {
    const tbody = document.getElementById('adminTbody');
    const thead = document.getElementById('adminThead');
    if (!tbody) return;

    if (view === 'bookings') {
      thead.innerHTML = `<tr><th>Booking ID</th><th>Client</th><th>Event Type</th><th>Date</th><th>Location</th><th>Status</th><th>Actions</th></tr>`;
      tbody.innerHTML = this.bookings.map(b => `
        <tr>
          <td><strong>${b.id}</strong></td>
          <td>${b.name}<br><small style="color:var(--muted)">${b.email}</small></td>
          <td>${b.type}</td>
          <td>${b.date}</td>
          <td>${b.location}</td>
          <td><span class="status-badge status-${b.status}">${b.status}</span></td>
          <td>
            <button onclick="App.updateBookingStatus('${b.id}','confirmed')" style="background:rgba(52,211,153,0.15);color:#34d399;border:none;border-radius:6px;padding:4px 10px;font-size:0.72rem;cursor:pointer;margin-right:4px">✓</button>
            <button onclick="App.updateBookingStatus('${b.id}','cancelled')" style="background:rgba(239,68,68,0.15);color:#ef4444;border:none;border-radius:6px;padding:4px 10px;font-size:0.72rem;cursor:pointer">✕</button>
          </td>
        </tr>`).join('');
    } else {
      thead.innerHTML = `<tr><th>User ID</th><th>Name</th><th>Email</th><th>Role</th><th>Joined</th></tr>`;
      tbody.innerHTML = this.users.map(u => `
        <tr>
          <td>${u.id}</td>
          <td>${u.name}</td>
          <td>${u.email}</td>
          <td><span class="status-badge ${u.role === 'admin' ? 'status-confirmed' : 'status-pending'}">${u.role}</span></td>
          <td>${u.joined}</td>
        </tr>`).join('');
    }
  },

  updateBookingStatus(id, status) {
    const booking = this.bookings.find(b => b.id === id);
    if (booking) {
      booking.status = status;
      this.saveData();
      this.renderAdminTable('bookings');
      document.getElementById('adminPending').textContent   = this.bookings.filter(b => b.status === 'pending').length;
      document.getElementById('adminConfirmed').textContent = this.bookings.filter(b => b.status === 'confirmed').length;
      this.showToast(`Booking ${id} marked as ${status}.`, 'success');
    }
  },

  /* ── BACK TO TOP ─────────────────────────────────────── */
  initBackTop() {
    const btn = document.getElementById('backTop');
    window.addEventListener('scroll', () => btn.classList.toggle('show', window.scrollY > 400));
    btn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  },

  /* ── TOAST ───────────────────────────────────────────── */
  showToast(msg, type = 'success') {
    const existing = document.querySelector('.toast');
    if (existing) existing.remove();
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.style.cssText = `
      position:fixed; bottom:28px; left:50%; transform:translateX(-50%);
      background:${type==='success'?'rgba(52,211,153,0.95)':'rgba(239,68,68,0.95)'};
      color:${type==='success'?'#022c22':'#fff'};
      padding:14px 24px; border-radius:12px; font-size:0.9rem; font-weight:600;
      z-index:9999; box-shadow:0 8px 32px rgba(0,0,0,0.3);
      animation:toastIn 0.4s ease; max-width:90vw; text-align:center;
    `;
    toast.textContent = msg;
    document.head.insertAdjacentHTML('beforeend',`<style>@keyframes toastIn{from{opacity:0;transform:translateX(-50%) translateY(20px)}to{opacity:1;transform:translateX(-50%) translateY(0)}}</style>`);
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 4000);
  },
};

/* ── START ─────────────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => App.init());