/**
 * app.js
 * Main Application Controller for Advisor Appointment System
 * Implements Vanilla JS SPA Router, Screen Handlers, User Flow & State Management
 * Strictly adheres to Natsinee-Requirements.md & Natsinee-Design.md
 */

document.addEventListener('DOMContentLoaded', () => {
  // =========================================================================
  // 1. State Management
  // =========================================================================
  const State = {
    currentRole: 'student', // 'student' | 'advisor' | 'admin'
    currentView: 'view-student-home',
    viewHistory: [],
    mockData: MockDataStore.get(),
    selectedAdvisor: null,
    selectedDate: null,
    selectedSlot: null,
    selectedMode: 'onsite',
    activeAppointmentId: null,
    activeTabAppointments: 'upcoming',
    isFullScreen: false
  };

  // Cache Core DOM Elements
  const DOM = {
    appContainer: document.getElementById('app-container'),
    appHeader: document.getElementById('app-header'),
    headerTitle: document.getElementById('header-title'),
    headerBackBtn: document.getElementById('header-back-btn'),
    btnHeaderNotif: document.getElementById('btn-header-notif'),
    btnHeaderProfile: document.getElementById('btn-header-profile'),
    notifBadgeCounter: document.getElementById('notif-badge-counter'),
    userAvatarText: document.getElementById('user-avatar-text'),
    bottomNav: document.getElementById('bottom-nav'),
    btnToggleFrame: document.getElementById('btn-toggle-frame'),
    btnResetData: document.getElementById('btn-reset-data'),
    roleBtns: document.querySelectorAll('.demo-role-btn')
  };

  // =========================================================================
  // 2. Navigation & View Routing
  // =========================================================================
  const ViewTitles = {
    'view-login': 'เข้าสู่ระบบ',
    'view-student-home': 'นัดหมายครูที่ปรึกษา',
    'view-student-search': 'ค้นหาครูที่ปรึกษา',
    'view-student-booking': 'จองคิวเข้าพบครู',
    'view-student-result': 'ผลการส่งคำขอ',
    'view-student-appointments': 'นัดหมายของฉัน',
    'view-notifications': 'การแจ้งเตือน',
    'view-consultation-history': 'ประวัติการให้คำปรึกษา',
    'view-student-profile': 'โปรไฟล์ผู้ใช้งาน',
    'view-teacher-home': 'แดชบอร์ดครูที่ปรึกษา',
    'view-teacher-schedule': 'จัดการตารางเวลาว่าง',
    'view-admin-dashboard': 'ภาพรวมระบบ (Admin)'
  };

  /**
   * สลับหน้าจอ (View Router)
   */
  function navigateTo(viewId, pushHistory = true) {
    const targetView = document.getElementById(viewId);
    if (!targetView) {
      console.warn("View not found:", viewId);
      return;
    }

    if (pushHistory && State.currentView && State.currentView !== viewId) {
      State.viewHistory.push(State.currentView);
    }

    // ซ่อนทุกหน้าจอ
    document.querySelectorAll('.view-screen').forEach(screen => {
      screen.classList.remove('active');
    });

    // แสดงหน้าจอเป้าหมาย
    targetView.classList.add('active');
    State.currentView = viewId;

    // อัปเดต Title
    if (DOM.headerTitle) {
      DOM.headerTitle.textContent = ViewTitles[viewId] || 'นัดหมายครูที่ปรึกษา';
    }

    // จัดการปุ่มย้อนกลับ (Header Back Button)
    const isRootView = ['view-login', 'view-student-home', 'view-teacher-home', 'view-admin-dashboard'].includes(viewId);
    if (DOM.headerBackBtn) {
      DOM.headerBackBtn.style.display = isRootView ? 'none' : 'flex';
    }

    // อัปเดตสถานะ Active บน Bottom Nav
    updateBottomNavActive(viewId);

    // เลื่อนหน้าจอขึ้นบนสุด
    const appContent = document.getElementById('app-content');
    if (appContent) appContent.scrollTop = 0;

    // Trigger Screen Specific Renderers
    renderViewData(viewId);
  }

  /**
   * ถอยกลับหน้าจอก่อนหน้า
   */
  function handleBackNavigation() {
    if (State.viewHistory.length > 0) {
      const prevView = State.viewHistory.pop();
      navigateTo(prevView, false);
    } else {
      // Default fallback ตามบทบาท
      if (State.currentRole === 'student') navigateTo('view-student-home', false);
      else if (State.currentRole === 'advisor') navigateTo('view-teacher-home', false);
      else navigateTo('view-admin-dashboard', false);
    }
  }

  /**
   * อัปเดตเมนูหลัก Bottom Navigation ตามบทบาทที่เลือก
   */
  function renderBottomNavigation() {
    if (!DOM.bottomNav) return;

    if (State.currentView === 'view-login') {
      DOM.bottomNav.style.display = 'none';
      return;
    }
    DOM.bottomNav.style.display = 'flex';

    if (State.currentRole === 'student') {
      DOM.bottomNav.innerHTML = `
        <button type="button" class="nav-item active" data-nav="view-student-home" aria-label="หน้าแรก">
          <svg viewBox="0 0 24 24"><path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z"/></svg>
          <span>หน้าแรก</span>
        </button>
        <button type="button" class="nav-item" data-nav="view-student-search" aria-label="จองคิว">
          <svg viewBox="0 0 24 24"><path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z"/></svg>
          <span>จองคิว</span>
        </button>
        <button type="button" class="nav-item" data-nav="view-student-appointments" aria-label="นัดของฉัน">
          <svg viewBox="0 0 24 24"><path d="M19 3h-1V1h-2v2H8V1H6v2H5c-1.11 0-1.99.9-1.99 2L3 19c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V8h14v11zM7 10h5v5H7z"/></svg>
          <span>นัดของฉัน</span>
        </button>
        <button type="button" class="nav-item" data-nav="view-student-profile" aria-label="โปรไฟล์">
          <svg viewBox="0 0 24 24"><path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/></svg>
          <span>โปรไฟล์</span>
        </button>
      `;
    } else if (State.currentRole === 'advisor') {
      DOM.bottomNav.innerHTML = `
        <button type="button" class="nav-item active" data-nav="view-teacher-home" aria-label="หน้าแรก">
          <svg viewBox="0 0 24 24"><path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z"/></svg>
          <span>หน้าแรก</span>
        </button>
        <button type="button" class="nav-item" data-nav="view-teacher-schedule" aria-label="ตารางเวลา">
          <svg viewBox="0 0 24 24"><path d="M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67z"/></svg>
          <span>ตารางเวลา</span>
        </button>
        <button type="button" class="nav-item" data-nav="view-consultation-history" aria-label="ประวัติ">
          <svg viewBox="0 0 24 24"><path d="M14 2H6c-1.1 0-1.99.9-1.99 2L4 20c0 1.1.89 2 1.99 2H18c1.1 0 2-.9 2-2V8l-6-6zm2 16H8v-2h8v2zm0-4H8v-2h8v2zm-3-5V3.5L18.5 9H13z"/></svg>
          <span>ประวัติ</span>
        </button>
        <button type="button" class="nav-item" data-nav="view-notifications" aria-label="แจ้งเตือน">
          <svg viewBox="0 0 24 24"><path d="M12 22c1.1 0 2-.9 2-2h-4c0 1.1.9 2 2 2zm6-6v-5c0-3.07-1.63-5.64-4.5-6.32V4c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v.68C7.64 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2zm-2 1H8v-6c0-2.48 1.51-4.5 4-4.5s4 2.02 4 4.5v6z"/></svg>
          <span>แจ้งเตือน</span>
        </button>
      `;
    } else {
      DOM.bottomNav.innerHTML = `
        <button type="button" class="nav-item active" data-nav="view-admin-dashboard" aria-label="ภาพรวม">
          <svg viewBox="0 0 24 24"><path d="M3 13h8V3H3v10zm0 8h8v-6H3v6zm10 0h8V11h-8v10zm0-18v6h8V3h-8z"/></svg>
          <span>ภาพรวม</span>
        </button>
        <button type="button" class="nav-item" data-nav="view-notifications" aria-label="แจ้งเตือน">
          <svg viewBox="0 0 24 24"><path d="M12 22c1.1 0 2-.9 2-2h-4c0 1.1.9 2 2 2zm6-6v-5c0-3.07-1.63-5.64-4.5-6.32V4c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v.68C7.64 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2z"/></svg>
          <span>แจ้งเตือน</span>
        </button>
      `;
    }

    // Attach click listeners to new bottom nav items
    DOM.bottomNav.querySelectorAll('.nav-item').forEach(item => {
      item.addEventListener('click', (e) => {
        const targetNav = e.currentTarget.getAttribute('data-nav');
        if (targetNav) navigateTo(targetNav);
      });
    });
  }

  function updateBottomNavActive(viewId) {
    if (!DOM.bottomNav) return;
    DOM.bottomNav.querySelectorAll('.nav-item').forEach(btn => {
      const navTarget = btn.getAttribute('data-nav');
      if (navTarget === viewId) {
        btn.classList.add('active');
      } else {
        btn.classList.remove('active');
      }
    });
  }

  /**
   * สลับบทบาท (Role Switcher)
   */
  function switchRole(newRole) {
    State.currentRole = newRole;
    State.viewHistory = [];

    // อัปเดตปุ่มใน Demo Header Bar
    DOM.roleBtns.forEach(btn => {
      const role = btn.getAttribute('data-role');
      if (role === newRole) {
        btn.classList.add('active');
        btn.setAttribute('aria-checked', 'true');
      } else {
        btn.classList.remove('active');
        btn.setAttribute('aria-checked', 'false');
      }
    });

    // อัปเดต Avatar Indicator
    if (DOM.userAvatarText) {
      if (newRole === 'student') DOM.userAvatarText.textContent = 'ส';
      else if (newRole === 'advisor') DOM.userAvatarText.textContent = 'วิ';
      else DOM.userAvatarText.textContent = 'ก';
    }

    // เรนเดอร์ Bottom Navigation ใหม่
    renderBottomNavigation();

    // นำทางไปยังหน้าแรกของบทบาทนั้น
    if (newRole === 'student') {
      navigateTo('view-student-home');
      UIHelpers.showToast('สลับบทบาท', 'เข้าสู่มุมมองของ นายสมชาย ใจดี (นักเรียน ม.6/1)', 'info', 2500);
    } else if (newRole === 'advisor') {
      navigateTo('view-teacher-home');
      UIHelpers.showToast('สลับบทบาท', 'เข้าสู่มุมมองของ ครูวิภาดา รักเรียน (ครูที่ปรึกษา)', 'info', 2500);
    } else {
      navigateTo('view-admin-dashboard');
      UIHelpers.showToast('สลับบทบาท', 'เข้าสู่มุมมองของ ผู้ดูแลระบบ (Administrator)', 'info', 2500);
    }

    updateNotificationBadge();
  }


  // =========================================================================
  // 3. View Renderers
  // =========================================================================
  function renderViewData(viewId) {
    switch (viewId) {
      case 'view-student-home':
        renderStudentHome();
        break;
      case 'view-student-search':
        renderTeacherSearch();
        break;
      case 'view-student-booking':
        renderBookingForm();
        break;
      case 'view-student-appointments':
        renderStudentAppointments(State.activeTabAppointments);
        break;
      case 'view-notifications':
        renderNotificationsList();
        break;
      case 'view-consultation-history':
        renderConsultationHistory();
        break;
      case 'view-teacher-home':
        renderTeacherHome();
        break;
      case 'view-admin-dashboard':
        renderAdminDashboard();
        break;
      default:
        break;
    }
    updateNotificationBadge();
  }

  /**
   * เรนเดอร์หน้าแรกนักเรียน (WF-S01)
   */
  function renderStudentHome() {
    const studentUser = State.mockData.users.student;
    const stdGreeting = document.getElementById('std-greeting');
    if (stdGreeting) stdGreeting.textContent = `สวัสดี ${studentUser.name.split(' ')[0]}`;

    // ค้นหานัดหมายถัดไป (Upcoming Appointment)
    const upcomingApts = State.mockData.appointments.filter(a =>
      a.studentId === studentUser.id && (a.status === 'confirmed' || a.status === 'pending')
    );

    const nextAptCard = document.getElementById('student-next-apt-card');
    const nextAptTeacher = document.getElementById('next-apt-teacher');
    const nextAptDatetime = document.getElementById('next-apt-datetime');
    const nextAptMode = document.getElementById('next-apt-mode');
    const nextAptStatus = document.getElementById('next-apt-status');
    const btnQuickMeet = document.getElementById('btn-quick-meet');
    const btnViewNextApt = document.getElementById('btn-view-next-apt');

    if (upcomingApts.length > 0) {
      const next = upcomingApts[0];
      nextAptCard.style.display = 'block';
      if (nextAptTeacher) nextAptTeacher.textContent = next.teacherName;
      if (nextAptDatetime) nextAptDatetime.textContent = `${next.dateLabel} | เวลา ${next.time} น.`;
      if (nextAptMode) {
        nextAptMode.textContent = next.meetingType === 'online' ? '💻 รูปแบบ: ประชุมออนไลน์ (Online)' : '🏛️ รูปแบบ: พบที่สถานศึกษา (On-site)';
      }
      if (nextAptStatus) {
        nextAptStatus.className = `badge badge-${next.status}`;
        nextAptStatus.textContent = next.status === 'confirmed' ? '✓ ยืนยันแล้ว' : '⏳ รอครูยืนยัน';
      }

      if (btnQuickMeet) {
        if (next.status === 'confirmed' && next.meetingType === 'online') {
          btnQuickMeet.style.display = 'inline-flex';
          btnQuickMeet.onclick = () => openVideoMeetingModal(next);
        } else {
          btnQuickMeet.style.display = 'none';
        }
      }

      if (btnViewNextApt) {
        btnViewNextApt.onclick = () => openAppointmentDetailsModal(next.id);
      }
    } else {
      if (nextAptCard) {
        nextAptCard.style.display = 'none';
      }
    }

    // รายการนัดหมายล่าสุด
    const recentContainer = document.getElementById('student-recent-list');
    if (recentContainer) {
      const recentApts = State.mockData.appointments
        .filter(a => a.studentId === studentUser.id)
        .slice(0, 3);

      if (recentApts.length === 0) {
        recentContainer.innerHTML = `
          <div class="empty-state" style="padding: 16px;">
            <p class="empty-state-desc">ยังไม่มีประวัตินัดหมาย กด "จองนัดหมาย" เพื่อเริ่มนัดครู</p>
          </div>
        `;
      } else {
        recentContainer.innerHTML = recentApts.map((apt, index) => `
          <div class="appointment-card status-${apt.status} card-animate" style="animation-delay: ${index * 0.05}s; margin-bottom: 8px; padding: 10px 12px; cursor: pointer;" onclick="window.AppOpenApt('${apt.id}')">
            <div class="d-flex justify-between align-center">
              <strong style="font-size: 0.9375rem;">${apt.teacherName}</strong>
              ${UIHelpers.getStatusBadgeHtml(apt.status)}
            </div>
            <div class="appointment-meta-row" style="margin-bottom: 2px;">
              <span>📅 ${apt.dateLabel}</span>
              <span>⏰ ${apt.time}</span>
            </div>
          </div>
        `).join('');
      }
    }
  }

  /**
   * เรนเดอร์หน้าค้นหาครูที่ปรึกษา (WF-S02)
   */
  function renderTeacherSearch() {
    const container = document.getElementById('teacher-list-container');
    const searchInput = document.getElementById('input-teacher-search');
    const query = (searchInput?.value || '').trim().toLowerCase();
    const activeFilterBtn = document.querySelector('#teacher-filter-chips .active');
    const filter = activeFilterBtn?.getAttribute('data-filter') || 'all';

    let filtered = State.mockData.teachers.filter(t => {
      const matchQuery = !query ||
        t.name.toLowerCase().includes(query) ||
        t.department.toLowerCase().includes(query) ||
        t.tags.some(tag => tag.toLowerCase().includes(query));

      let matchFilter = true;
      if (filter === 'my-advisor') matchFilter = t.isMyAdvisor;
      else if (filter !== 'all') matchFilter = t.department.includes(filter) || t.tags.some(tag => tag.includes(filter));

      return matchQuery && matchFilter;
    });

    if (filtered.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <div class="empty-state-icon">🔍</div>
          <h3 class="empty-state-title">ไม่พบรายชื่อครูที่ตรงกับเงื่อนไข</h3>
          <p class="empty-state-desc">ลองค้นหาด้วยคำอื่น หรือเลือกตัวกรอง "ทั้งหมด"</p>
        </div>
      `;
      return;
    }

    container.innerHTML = filtered.map((teacher, index) => `
      <div class="card teacher-card card-animate" style="animation-delay: ${index * 0.06}s;">
        <div class="teacher-profile-row">
          <div class="teacher-avatar" style="background-color: ${teacher.avatarBg};">${teacher.avatarText}</div>
          <div class="teacher-info">
            <h3 class="teacher-name">${teacher.name}</h3>
            <p class="teacher-meta">${teacher.title} • ${teacher.department}</p>
            ${teacher.isMyAdvisor ? `<span class="teacher-advisory-badge">⭐ ${teacher.advisoryClass}</span>` : ''}
          </div>
        </div>

        <div class="d-flex gap-sm" style="flex-wrap: wrap;">
          ${teacher.tags.map(tag => `<span class="badge badge-mode" style="font-size: 0.6875rem;">#${tag}</span>`).join('')}
        </div>

        <div class="teacher-footer">
          <span class="slots-available-text">
            <span>●</span> ว่าง ${teacher.availableSlotsToday} ช่วงเวลา
          </span>
          <button type="button" class="btn btn-primary btn-sm" onclick="window.AppStartBooking('${teacher.id}')">
            ดูเวลาว่าง / จองคิว
          </button>
        </div>
      </div>
    `).join('');
  }

  /**
   * เริ่มต้นขั้นตอนจองคิวกับครูที่เลือก (WF-S03/S04, FR-02)
   */
  window.AppStartBooking = function(teacherId) {
    const teacher = State.mockData.teachers.find(t => t.id === teacherId);
    if (!teacher) return;
    State.selectedAdvisor = teacher;
    State.selectedDate = null;
    State.selectedSlot = null;
    State.selectedMode = 'onsite';

    navigateTo('view-student-booking');
  };

  /**
   * เรนเดอร์ฟอร์มจองคิว (WF-S03/S04, FR-02, NFR-02)
   */
  function renderBookingForm() {
    const teacher = State.selectedAdvisor || State.mockData.teachers[0];
    State.selectedAdvisor = teacher;

    document.getElementById('booking-teacher-id').value = teacher.id;
    document.getElementById('booking-advisor-name').textContent = teacher.name;
    document.getElementById('booking-advisor-dept').textContent = `${teacher.title} • ${teacher.department}`;
    document.getElementById('booking-advisor-loc').textContent = `📍 ${teacher.officeLocation}`;
    const avatarEl = document.getElementById('booking-advisor-avatar');
    if (avatarEl) {
      avatarEl.textContent = teacher.avatarText;
      avatarEl.style.backgroundColor = teacher.avatarBg;
    }

    // วันที่จำลองให้เลือก (Available Dates)
    const dates = [
      { id: '2026-11-18', day: 'พุธ', num: '18 พ.ย.' },
      { id: '2026-11-19', day: 'พฤหัสบดี', num: '19 พ.ย.' },
      { id: '2026-11-20', day: 'ศุกร์', num: '20 พ.ย.' }
    ];

    if (!State.selectedDate) {
      State.selectedDate = dates[0].id;
    }
    const hiddenDateInput = document.getElementById('booking-selected-date');
    if (hiddenDateInput) {
      hiddenDateInput.value = State.selectedDate;
    }

    const dateChipsContainer = document.getElementById('booking-date-chips');
    dateChipsContainer.innerHTML = dates.map(d => `
      <div class="chip-date ${d.id === State.selectedDate ? 'active' : ''}" data-date="${d.id}" role="radio" aria-checked="${d.id === State.selectedDate}" tabindex="0">
        <div class="date-day">${d.day}</div>
        <div class="date-num">${d.num}</div>
      </div>
    `).join('');

    // Attach click to date chips
    dateChipsContainer.querySelectorAll('.chip-date').forEach(chip => {
      chip.addEventListener('click', () => {
        State.selectedDate = chip.getAttribute('data-date');
        State.selectedSlot = null; // รีเซ็ต slot เมื่อเปลี่ยนวัน
        if (hiddenDateInput) hiddenDateInput.value = State.selectedDate;
        const hiddenSlotInput = document.getElementById('booking-selected-slot');
        if (hiddenSlotInput) hiddenSlotInput.value = '';
        renderBookingSlots();
        renderBookingSummary();
        FormValidator.clearError('booking-selected-date');
        // Update active class
        dateChipsContainer.querySelectorAll('.chip-date').forEach(c => c.classList.remove('active'));
        chip.classList.add('active');
      });
    });

    renderBookingSlots();
    renderBookingSummary();
    FormValidator.clearAllErrors(document.getElementById('form-appointment-booking'));
  }

  /**
   * เรนเดอร์ช่วงเวลาว่างตามวันและครูที่เลือก (Time Slot Chips)
   */
  function renderBookingSlots() {
    const slotsGrid = document.getElementById('booking-slots-grid');
    const teacherId = State.selectedAdvisor.id;
    const date = State.selectedDate;

    // ดึง slots จาก dateSlotsMap หรือสร้าง default
    const teacherSlotsMap = State.mockData.dateSlotsMap[teacherId] || {};
    const slots = teacherSlotsMap[date] || [
      { time: "09:00", available: true },
      { time: "09:30", available: true },
      { time: "10:00", available: true },
      { time: "10:30", available: false, bookedReason: "มีนัดแล้ว" },
      { time: "13:00", available: true },
      { time: "13:30", available: true },
      { time: "14:00", available: true }
    ];

    slotsGrid.innerHTML = slots.map(slot => `
      <div class="slot-chip ${!slot.available ? 'disabled' : ''} ${State.selectedSlot === slot.time ? 'active' : ''}"
           data-time="${slot.time}"
           data-available="${slot.available}"
           role="radio"
           aria-checked="${State.selectedSlot === slot.time}"
           aria-disabled="${!slot.available}"
           title="${!slot.available ? (slot.bookedReason || 'ไม่ว่าง') : 'คลิกเพื่อเลือกเวลานี้'}">
        ${slot.time} น.
      </div>
    `).join('');

    // Attach click listener to available slots
    slotsGrid.querySelectorAll('.slot-chip[data-available="true"]').forEach(chip => {
      chip.addEventListener('click', () => {
        State.selectedSlot = chip.getAttribute('data-time');
        document.getElementById('booking-selected-slot').value = State.selectedSlot;
        slotsGrid.querySelectorAll('.slot-chip').forEach(c => c.classList.remove('active'));
        chip.classList.add('active');
        FormValidator.clearError('booking-selected-slot');
        renderBookingSummary();
      });
    });
  }

  /**
   * อัปเดตกล่องสรุปรายการจองแบบ Real-time
   */
  function renderBookingSummary() {
    const summaryEl = document.getElementById('booking-summary-text');
    if (!summaryEl) return;

    if (!State.selectedDate || !State.selectedSlot) {
      summaryEl.textContent = 'กรุณาเลือกวันและช่วงเวลาที่เปิดรับจอง';
      return;
    }

    const modeText = State.selectedMode === 'online' ? 'ประชุมออนไลน์ (Online)' : 'พบที่สถานศึกษา (On-site)';
    const dateFormatted = UIHelpers.formatThaiDate(State.selectedDate);
    summaryEl.innerHTML = `
      <span>${State.selectedAdvisor.name}</span><br>
      <span>📅 วันที่ ${dateFormatted} เวลา ${State.selectedSlot} น.</span><br>
      <span>📍 รูปแบบ: <strong>${modeText}</strong></span>
    `;
  }

  /**
   * เรนเดอร์หน้านัดหมายของฉัน (WF-S06)
   */
  function renderStudentAppointments(tab = 'upcoming') {
    State.activeTabAppointments = tab;
    const container = document.getElementById('student-apts-container');
    const tabsNav = document.querySelectorAll('.tabs-nav .tab-btn');

    tabsNav.forEach(t => {
      if (t.getAttribute('data-tab') === tab) t.classList.add('active');
      else t.classList.remove('active');
    });

    const studentId = State.mockData.users.student.id;
    let list = State.mockData.appointments.filter(a => a.studentId === studentId);

    if (tab === 'upcoming') {
      list = list.filter(a => a.status === 'confirmed');
    } else if (tab === 'pending') {
      list = list.filter(a => a.status === 'pending' || a.status === 'rescheduled');
    } else {
      list = list.filter(a => a.status === 'completed' || a.status === 'rejected');
    }

    if (list.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <div class="empty-state-icon">📋</div>
          <h3 class="empty-state-title">ไม่มีรายการนัดหมายในหมวดนี้</h3>
          <p class="empty-state-desc">กดปุ่มด้านล่างเพื่อเริ่มค้นหาและจองคิวครูที่ปรึกษา</p>
          <button type="button" class="btn btn-outline-primary btn-sm" onclick="window.AppGoTo('view-student-search')">
            + จองคิวนัดหมายใหม่
          </button>
        </div>
      `;
      return;
    }

    container.innerHTML = list.map((apt, index) => `
      <div class="card appointment-card status-${apt.status} card-animate" style="animation-delay: ${index * 0.05}s;">
        <div class="card-header">
          <strong style="font-size: 1rem;">${apt.teacherName}</strong>
          ${UIHelpers.getStatusBadgeHtml(apt.status)}
        </div>

        <div class="appointment-meta-row">
          <span>📅 ${apt.dateLabel}</span>
          <span>⏰ ${apt.time} น.</span>
          <span class="badge badge-mode">${apt.meetingType === 'online' ? '💻 Online' : '🏛️ On-site'}</span>
        </div>

        <div class="appointment-topic">
          <strong>หัวข้อ:</strong> ${apt.topic}
        </div>

        ${apt.status === 'rescheduled' ? `
          <div class="notice-box notice-warning" style="margin: 8px 0; padding: 8px 10px;">
            <div>
              <strong>ครูเสนอเวลาใหม่:</strong> ${apt.proposedNewTime}<br>
              <span style="font-size: 0.8125rem;">เหตุผล: ${apt.rescheduleReason || 'ติดภารกิจเร่งด่วน'}</span>
            </div>
          </div>
        ` : ''}

        <div class="d-flex justify-between align-center mt-sm">
          <span style="font-size: 0.75rem; color: var(--color-text-muted);">รหัส: ${apt.id}</span>
          <div class="d-flex gap-sm">
            ${apt.status === 'confirmed' && apt.meetingType === 'online' ? `
              <button type="button" class="btn btn-success btn-sm" onclick="window.AppOpenVideoMeet('${apt.id}')">
                เข้าประชุม Online
              </button>
            ` : ''}
            <button type="button" class="btn btn-secondary btn-sm" onclick="window.AppOpenApt('${apt.id}')">
              ดูรายละเอียด
            </button>
          </div>
        </div>
      </div>
    `).join('');
  }

  /**
   * เรนเดอร์ศูนย์การแจ้งเตือน (WF-S08, FR-04)
   */
  function renderNotificationsList() {
    const container = document.getElementById('notifications-list-container');
    const notifs = State.mockData.notifications;

    if (notifs.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <div class="empty-state-icon">🔔</div>
          <h3 class="empty-state-title">ไม่มีการแจ้งเตือน</h3>
          <p class="empty-state-desc">เมื่อครูยืนยันนัดหมายหรือถึงกำหนด 1 วัน / 1 ชั่วโมง จะแจ้งเตือนที่นี่</p>
        </div>
      `;
      return;
    }

    container.innerHTML = notifs.map((n, index) => `
      <div class="card card-animate ${!n.isRead ? 'notice-info' : ''}" style="animation-delay: ${index * 0.05}s; margin-bottom: 8px; padding: 12px; cursor: pointer;" onclick="window.AppReadNotif('${n.id}', '${n.appointmentId}')">
        <div class="d-flex justify-between align-center mb-xs">
          <strong style="font-size: 0.9375rem; display: flex; align-items: center; gap: 6px;">
            ${!n.isRead ? '<span style="color: var(--color-primary); font-size: 1.25rem;">●</span>' : ''}
            ${n.title}
          </strong>
          <span style="font-size: 0.75rem; color: var(--color-text-muted);">${n.timeAgo}</span>
        </div>
        <p style="font-size: 0.84rem; margin: 4px 0;">${n.message}</p>
        <span style="font-size: 0.75rem; color: var(--color-primary); font-weight: 600;">แตะเพื่อดูรายละเอียดนัดหมาย &rarr;</span>
      </div>
    `).join('');
  }

  /**
   * เรนเดอร์บันทึกและประวัติการให้คำปรึกษา (WF-S09, WF-T08, FR-05)
   */
  function renderConsultationHistory() {
    const container = document.getElementById('consultation-records-container');
    // ดึงนัดหมายที่เสร็จสิ้น (completed) หรือทั้งหมดที่มีบันทึก
    const completedApts = State.mockData.appointments.filter(a => a.status === 'completed');

    if (completedApts.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <div class="empty-state-icon">📝</div>
          <h3 class="empty-state-title">ยังไม่มีประวัติการปรึกษาที่เสร็จสิ้น</h3>
          <p class="empty-state-desc">หลังจากเข้าพบนัดหมายเรียบร้อยแล้ว ครูและนักเรียนสามารถบันทึกข้อสรุปและแนวทางติดตามผลร่วมกันได้</p>
        </div>
      `;
      return;
    }

    container.innerHTML = completedApts.map((apt, index) => `
      <div class="card card-animate" style="animation-delay: ${index * 0.06}s;">
        <div class="card-header">
          <div>
            <strong style="font-size: 1rem;">${apt.teacherName} & ${apt.studentName}</strong>
            <div style="font-size: 0.8125rem; color: var(--color-text-muted);">${apt.dateLabel} | ${apt.time} น.</div>
          </div>
          ${UIHelpers.getStatusBadgeHtml(apt.status)}
        </div>

        <div style="background: var(--color-bg); padding: 10px; border-radius: var(--radius-sm); margin: 8px 0; font-size: 0.875rem;">
          <strong>หัวข้อการเข้าพบ:</strong> ${apt.topic}
        </div>

        <!-- Student Takeaway -->
        <div class="mb-sm">
          <span style="font-size: 0.8125rem; font-weight: 700; color: var(--color-primary);">📌 สรุปเป้าหมายของนักเรียน:</span>
          <p style="font-size: 0.875rem; margin-top: 2px;">${apt.studentNotes || '<em class="text-muted">(ยังไม่ได้กรอก)</em>'}</p>
        </div>

        <!-- Teacher Guidance -->
        <div class="mb-sm">
          <span style="font-size: 0.8125rem; font-weight: 700; color: var(--color-success);">💡 คำแนะนำและแนวทางช่วยเหลือของครู:</span>
          <p style="font-size: 0.875rem; margin-top: 2px;">${apt.teacherNotes || '<em class="text-muted">(ยังไม่ได้กรอก)</em>'}</p>
        </div>

        <button type="button" class="btn btn-outline-primary btn-sm btn-block mt-sm" onclick="window.AppOpenSummaryModal('${apt.id}')">
          ✏️ เพิ่มเติม / แก้ไขบันทึกสรุปผล (จำลอง)
        </button>
      </div>
    `).join('');
  }

  /**
   * เรนเดอร์หน้าแรกครูที่ปรึกษา (WF-T01, FR-01, FR-03)
   */
  function renderTeacherHome() {
    const advisor = State.mockData.users.advisor;
    const pendingList = State.mockData.appointments.filter(a => a.status === 'pending');
    const confirmedList = State.mockData.appointments.filter(a => a.status === 'confirmed');

    const tCountPending = document.getElementById('t-count-pending');
    const tCountToday = document.getElementById('t-count-today');
    if (tCountPending) tCountPending.textContent = pendingList.length;
    if (tCountToday) tCountToday.textContent = confirmedList.length;

    // คำขอรออนุมัติ (WF-T04)
    const pendingContainer = document.getElementById('teacher-pending-list');
    if (pendingContainer) {
      if (pendingList.length === 0) {
        pendingContainer.innerHTML = `
          <div class="empty-state" style="padding: 16px;">
            <p class="empty-state-desc">ไม่มีคำขอนัดหมายค้างรออนุมัติ</p>
          </div>
        `;
      } else {
        pendingContainer.innerHTML = pendingList.map((apt, index) => `
          <div class="appointment-card status-pending card-animate" style="animation-delay: ${index * 0.05}s; margin-bottom: 10px; padding: 12px;">
            <div class="d-flex justify-between align-center">
              <strong style="font-size: 1rem;">${apt.studentName} (${apt.studentClass})</strong>
              ${UIHelpers.getStatusBadgeHtml(apt.status)}
            </div>
            <div class="appointment-meta-row">
              <span>📅 ${apt.dateLabel}</span>
              <span>⏰ ${apt.time} น.</span>
              <span class="badge badge-mode">${apt.meetingType === 'online' ? '💻 Online' : '🏛️ On-site'}</span>
            </div>
            <div class="appointment-topic">
              <strong>หัวข้อ:</strong> ${apt.topic}
            </div>
            <button type="button" class="btn btn-primary btn-block btn-sm mt-sm" onclick="window.AppTeacherReview('${apt.id}')">
              พิจารณาคำขอนี้ (อนุมัติ / เลื่อน / ปฏิเสธ)
            </button>
          </div>
        `).join('');
      }
    }

    // นัดหมายที่ยืนยันแล้วของครู
    const confirmedContainer = document.getElementById('teacher-confirmed-list');
    if (confirmedContainer) {
      if (confirmedList.length === 0) {
        confirmedContainer.innerHTML = `
          <div class="empty-state" style="padding: 16px;">
            <p class="empty-state-desc">ยังไม่มีนัดหมายที่ยืนยันแล้ว</p>
          </div>
        `;
      } else {
        confirmedContainer.innerHTML = confirmedList.map((apt, index) => `
          <div class="appointment-card status-confirmed card-animate" style="animation-delay: ${index * 0.05}s; margin-bottom: 10px; padding: 12px;">
            <div class="d-flex justify-between align-center">
              <strong>${apt.studentName}</strong>
              <span class="badge badge-confirmed">✓ ยืนยันแล้ว</span>
            </div>
            <div class="appointment-meta-row">
              <span>📅 ${apt.dateLabel}</span>
              <span>⏰ ${apt.time} น.</span>
            </div>
            ${apt.meetingType === 'online' ? `
              <div class="mt-xs">
                <button type="button" class="btn btn-success btn-sm btn-block" onclick="window.AppOpenVideoMeet('${apt.id}')">
                  🎥 เข้าร่วมการประชุม Online
                </button>
              </div>
            ` : `
              <div style="font-size: 0.8125rem; color: var(--color-text-muted);">สถานที่: ${apt.location || 'ห้องพักครู'}</div>
            `}
          </div>
        `).join('');
      }
    }
  }

  /**
   * เรนเดอร์แดชบอร์ดผู้ดูแลระบบ (WF-A01/A04, US-04, NFR-03)
   */
  function renderAdminDashboard() {
    const stats = State.mockData.adminStats;
    const allApts = State.mockData.appointments;

    // คำนวณยอดจริงจาก Mock Appointments
    const totalCount = allApts.length;
    const confirmedCount = allApts.filter(a => a.status === 'confirmed').length;
    const pendingCount = allApts.filter(a => a.status === 'pending').length;
    const completedCount = allApts.filter(a => a.status === 'completed').length;

    const elTotal = document.getElementById('admin-stat-total');
    const elConfirmed = document.getElementById('admin-stat-confirmed');
    const elPending = document.getElementById('admin-stat-pending');
    const elCompleted = document.getElementById('admin-stat-completed');

    if (elTotal) elTotal.textContent = totalCount;
    if (elConfirmed) elConfirmed.textContent = confirmedCount;
    if (elPending) elPending.textContent = pendingCount;
    if (elCompleted) elCompleted.textContent = completedCount;
  }

  /**
   * อัปเดตตัวเลขแจ้งเตือนที่ยังไม่ได้อ่าน
   */
  function updateNotificationBadge() {
    const unreadCount = State.mockData.notifications.filter(n => !n.isRead).length;
    if (DOM.notifBadgeCounter) {
      if (unreadCount > 0) {
        DOM.notifBadgeCounter.textContent = unreadCount;
        DOM.notifBadgeCounter.style.display = 'flex';
      } else {
        DOM.notifBadgeCounter.style.display = 'none';
      }
    }
  }


  // =========================================================================
  // 4. Modal Handlers & Actions
  // =========================================================================

  /**
   * เปิด Modal รายละเอียดการนัดหมาย (WF-S07 / WF-T07)
   */
  window.AppOpenApt = function(appointmentId) {
    const apt = State.mockData.appointments.find(a => a.id === appointmentId);
    if (!apt) return;

    State.activeAppointmentId = appointmentId;
    const content = document.getElementById('modal-apt-content');
    content.innerHTML = `
      <div class="card mb-sm" style="background: var(--color-bg);">
        <div class="d-flex justify-between align-center mb-xs">
          <span style="font-size: 0.8125rem; color: var(--color-text-muted);">รหัสอ้างอิง: ${apt.id}</span>
          ${UIHelpers.getStatusBadgeHtml(apt.status)}
        </div>
        <h4 style="font-size: 1.125rem; margin-bottom: 2px;">${apt.teacherName}</h4>
        <div style="font-size: 0.8125rem; color: var(--color-text-muted);">${apt.department || 'ครูที่ปรึกษา'}</div>
      </div>

      <div class="form-group mb-sm">
        <span class="text-muted" style="font-size: 0.8125rem;">วันและเวลานัดหมาย:</span>
        <div style="font-weight: 700;">📅 ${apt.dateLabel} | เวลา ${apt.time} น.</div>
      </div>

      <div class="form-group mb-sm">
        <span class="text-muted" style="font-size: 0.8125rem;">รูปแบบการเข้าพบ:</span>
        <div style="font-weight: 600;">
          ${apt.meetingType === 'online' ? '💻 ประชุมออนไลน์ (Online Meeting)' : '🏛️ พบที่สถานศึกษา (On-site)'}
        </div>
        <div style="font-size: 0.8125rem; color: var(--color-text-muted); margin-top: 2px;">
          สถานที่/ช่องทาง: ${apt.location || 'ระบบจะแจ้งให้ทราบ'}
        </div>
      </div>

      <div class="form-group mb-sm">
        <span class="text-muted" style="font-size: 0.8125rem;">หัวข้อที่ปรึกษา:</span>
        <div style="background: #F1F5F9; padding: 10px; border-radius: var(--radius-sm); font-size: 0.875rem;">
          ${apt.topic}
        </div>
      </div>

      ${apt.status === 'confirmed' && apt.meetingType === 'online' ? `
        <div class="card notice-info mt-md">
          <div style="font-weight: 700; margin-bottom: 4px;">ห้องประชุมออนไลน์พร้อมแล้ว (FR-06)</div>
          <div style="font-size: 0.8125rem; margin-bottom: 10px;">ลิงก์: ${apt.meetUrl || 'https://meet.google.com/xyz-qwer-abc'}</div>
          <button type="button" class="btn btn-success btn-block" onclick="window.AppOpenVideoMeet('${apt.id}')">
            🎥 เข้าร่วมการประชุม Google Meet (จำลอง)
          </button>
        </div>
      ` : ''}

      ${apt.status === 'rescheduled' ? `
        <div class="card notice-warning mt-md">
          <div style="font-weight: 700; color: #92400E; margin-bottom: 4px;">ครูขอเสนอเลื่อนเวลาเข้าพบ</div>
          <p style="font-size: 0.875rem;"><strong>เวลาใหม่ที่เสนอ:</strong> ${apt.proposedNewTime}</p>
          <p style="font-size: 0.8125rem; margin-top: 2px;"><strong>เหตุผล:</strong> ${apt.rescheduleReason || '-'}</p>
          <div class="d-flex gap-sm mt-sm">
            <button type="button" class="btn btn-success btn-sm btn-block" onclick="window.AppAcceptReschedule('${apt.id}')">
              ยอมรับเวลาใหม่
            </button>
          </div>
        </div>
      ` : ''}

      ${apt.status === 'completed' ? `
        <div class="mt-md">
          <button type="button" class="btn btn-outline-primary btn-block" onclick="window.AppOpenSummaryModal('${apt.id}')">
            📝 ดูและแก้ไขบันทึกสรุปผลการปรึกษา
          </button>
        </div>
      ` : ''}
    `;

    UIHelpers.openModal('modal-apt-details');
  };

  /**
   * เปิดหน้าต่างจำลองการประชุม Online (FR-06)
   */
  window.AppOpenVideoMeet = function(appointmentId) {
    const apt = State.mockData.appointments.find(a => a.id === appointmentId);
    if (apt) {
      document.getElementById('video-meeting-subject').textContent = `นัดหมาย: ${apt.topic}`;
      document.getElementById('video-meeting-participants').textContent = `ผู้เข้าร่วม: ${apt.studentName} และ ${apt.teacherName}`;
    }
    UIHelpers.closeModal('modal-apt-details');
    UIHelpers.openModal('modal-video-meeting');
  };

  /**
   * เปิด Modal พิจารณาคำขอของครู (WF-T05, FR-03)
   */
  window.AppTeacherReview = function(appointmentId) {
    const apt = State.mockData.appointments.find(a => a.id === appointmentId);
    if (!apt) return;
    State.activeAppointmentId = appointmentId;

    const summaryBox = document.getElementById('decision-apt-summary');
    summaryBox.innerHTML = `
      <div class="d-flex justify-between align-center mb-xs">
        <strong>${apt.studentName} (${apt.studentClass})</strong>
        <span class="badge badge-pending">รอพิจารณา</span>
      </div>
      <div style="font-size: 0.8125rem; color: var(--color-text-muted);">
        📅 ${apt.dateLabel} | เวลา ${apt.time} น. (${apt.meetingType === 'online' ? 'Online' : 'On-site'})
      </div>
      <div style="background: white; padding: 8px; border-radius: 6px; margin-top: 6px; font-size: 0.85rem; border: 1px solid var(--color-border-light);">
        <strong>หัวข้อ:</strong> ${apt.topic}
      </div>
    `;

    // ซ่อน Subform ทั้งหมดเริ่มต้น
    document.getElementById('subform-reschedule').style.display = 'none';
    document.getElementById('subform-reject').style.display = 'none';
    document.getElementById('decision-action-buttons').style.display = 'flex';

    UIHelpers.openModal('modal-teacher-decision');
  };

  /**
   * นักเรียนตอบรับการเสนอเลื่อนนัด
   */
  window.AppAcceptReschedule = function(appointmentId) {
    const apt = State.mockData.appointments.find(a => a.id === appointmentId);
    if (!apt) return;

    apt.status = 'confirmed';
    if (apt.proposedNewTime) {
      apt.time = apt.proposedNewTime;
    }
    if (apt.meetingType === 'online' && !apt.meetUrl) {
      apt.meetUrl = 'https://meet.google.com/new-rescheduled-link';
    }

    MockDataStore.save(State.mockData);
    UIHelpers.closeModal('modal-apt-details');
    UIHelpers.showToast('ยอมรับเวลาใหม่แล้ว', 'สถานะเปลี่ยนเป็น "ยืนยันแล้ว" (จำลองในหน่วยความจำ)', 'success');
    renderViewData(State.currentView);
  };

  /**
   * เปิด Modal บันทึกสรุปผล (FR-05)
   */
  window.AppOpenSummaryModal = function(appointmentId) {
    const apt = State.mockData.appointments.find(a => a.id === appointmentId);
    if (!apt) return;

    document.getElementById('summary-apt-id').value = appointmentId;
    const contentInput = document.getElementById('input-summary-content');

    // โหลดข้อความเดิมขึ้นมาแสดง
    if (State.currentRole === 'advisor') {
      contentInput.value = apt.teacherNotes || '';
    } else {
      contentInput.value = apt.studentNotes || '';
    }

    FormValidator.clearError('input-summary-content');
    UIHelpers.closeModal('modal-apt-details');
    UIHelpers.openModal('modal-summary-note');
  };

  /**
   * เปิดและอ่านการแจ้งเตือน
   */
  window.AppReadNotif = function(notifId, appointmentId) {
    const notif = State.mockData.notifications.find(n => n.id === notifId);
    if (notif) notif.isRead = true;
    MockDataStore.save(State.mockData);
    updateNotificationBadge();
    if (appointmentId) {
      window.AppOpenApt(appointmentId);
    }
  };

  window.AppGoTo = function(viewId) {
    navigateTo(viewId);
  };


  // =========================================================================
  // 5. Event Listeners & Form Submissions
  // =========================================================================

  // Header Back Button
  if (DOM.headerBackBtn) {
    DOM.headerBackBtn.addEventListener('click', handleBackNavigation);
  }

  // Header Notifications Bell
  if (DOM.btnHeaderNotif) {
    DOM.btnHeaderNotif.addEventListener('click', () => {
      navigateTo('view-notifications');
    });
  }

  // Header Profile Button
  if (DOM.btnHeaderProfile) {
    DOM.btnHeaderProfile.addEventListener('click', () => {
      if (State.currentRole === 'student') navigateTo('view-student-profile');
      else if (State.currentRole === 'advisor') navigateTo('view-teacher-home');
      else navigateTo('view-admin-dashboard');
    });
  }

  // Demo Role Buttons (Top Bar)
  DOM.roleBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      const targetRole = e.currentTarget.getAttribute('data-role');
      if (targetRole) switchRole(targetRole);
    });
  });

  // Toggle Frame View (Mobile vs Fullscreen)
  if (DOM.btnToggleFrame) {
    DOM.btnToggleFrame.addEventListener('click', () => {
      State.isFullScreen = !State.isFullScreen;
      if (State.isFullScreen) {
        DOM.appContainer.classList.add('full-screen-mode');
        DOM.btnToggleFrame.textContent = '📱 มุมมองกรอบมือถือ';
        UIHelpers.showToast('มุมมองเต็มจอ', 'เปลี่ยนเป็น Responsive แบบกว้าง (Tablet/Desktop)', 'info', 2000);
      } else {
        DOM.appContainer.classList.remove('full-screen-mode');
        DOM.btnToggleFrame.textContent = '💻 สลับมุมมอง (เต็มจอ)';
        UIHelpers.showToast('มุมมองมือถือ', 'เปลี่ยนเป็น Mobile-First Container (360-480px)', 'info', 2000);
      }
    });
  }

  // Reset Mock Data Button
  if (DOM.btnResetData) {
    DOM.btnResetData.addEventListener('click', () => {
      if (confirm('คุณต้องการรีเซ็ตข้อมูลจำลองทั้งหมดกลับสู่ค่าเริ่มต้นใช่หรือไม่?')) {
        State.mockData = MockDataStore.reset();
        UIHelpers.showToast('รีเซ็ตข้อมูลแล้ว', 'ข้อมูลจำลองทั้งหมดกลับสู่สถานะเริ่มต้นเรียบร้อย', 'warning');
        renderViewData(State.currentView);
      }
    });
  }

  // Modal Close Buttons (data-close-modal)
  document.querySelectorAll('[data-close-modal]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const modalId = e.currentTarget.getAttribute('data-close-modal');
      if (modalId) UIHelpers.closeModal(modalId);
    });
  });

  // Close modal when clicking backdrop overlay
  document.querySelectorAll('.modal-overlay').forEach(overlay => {
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) {
        UIHelpers.closeModal(overlay.id);
      }
    });
  });

  // Keyboard accessibility: ESC to close modals
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      document.querySelectorAll('.modal-overlay.active').forEach(modal => {
        UIHelpers.closeModal(modal.id);
      });
    }
  });

  // Student Home: Button "+ จองนัดหมายครูที่ปรึกษา"
  const btnGotoBooking = document.getElementById('btn-goto-booking');
  if (btnGotoBooking) {
    btnGotoBooking.addEventListener('click', () => navigateTo('view-student-search'));
  }

  // Student Home: Button "ดูทั้งหมด" ในนัดหมายล่าสุด
  const btnGotoAllApts = document.getElementById('btn-goto-all-apts');
  if (btnGotoAllApts) {
    btnGotoAllApts.addEventListener('click', () => navigateTo('view-student-appointments'));
  }

  // Teacher Search Bar & Filters (WF-S02)
  const teacherSearchInput = document.getElementById('input-teacher-search');
  if (teacherSearchInput) {
    teacherSearchInput.addEventListener('input', () => renderTeacherSearch());
  }

  const filterChips = document.querySelectorAll('#teacher-filter-chips button');
  filterChips.forEach(chip => {
    chip.addEventListener('click', () => {
      filterChips.forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      renderTeacherSearch();
    });
  });

  // Meeting Mode Radios (On-site vs Online)
  const modeCards = document.querySelectorAll('.mode-radio-card');
  modeCards.forEach(card => {
    card.addEventListener('click', () => {
      const radio = card.querySelector('input[type="radio"]');
      if (radio && radio.name === 'meetingMode') {
        modeCards.forEach(c => {
          if (c.querySelector('input[name="meetingMode"]')) c.classList.remove('active');
        });
        card.classList.add('active');
        State.selectedMode = radio.value;
        renderBookingSummary();
      }
    });
  });

  // Topic Character Counter
  const bookingTopic = document.getElementById('booking-topic');
  const topicCharCount = document.getElementById('topic-char-count');
  if (bookingTopic && topicCharCount) {
    bookingTopic.addEventListener('input', () => {
      const len = bookingTopic.value.length;
      topicCharCount.textContent = `${len} / 200`;
      if (len >= 5) {
        FormValidator.clearError('booking-topic');
      }
    });
  }

  // -------------------------------------------------------------------------
  // FORM: จองคิวนัดหมาย (WF-S03/S04, FR-02)
  // -------------------------------------------------------------------------
  const formBooking = document.getElementById('form-appointment-booking');
  if (formBooking) {
    formBooking.addEventListener('submit', (e) => {
      e.preventDefault();

      const topicVal = document.getElementById('booking-topic').value;
      const formData = {
        teacherId: State.selectedAdvisor?.id,
        date: State.selectedDate,
        slot: State.selectedSlot,
        meetingType: State.selectedMode,
        topic: topicVal
      };

      // Validation
      const validation = FormValidator.validateBookingForm(formData);
      if (!validation.isValid) {
        if (validation.errors.date) FormValidator.showError('booking-selected-date', validation.errors.date);
        if (validation.errors.slot) FormValidator.showError('booking-selected-slot', validation.errors.slot);
        if (validation.errors.topic) FormValidator.showError('booking-topic', validation.errors.topic);
        return;
      }

      // ป้องกันการส่งซ้ำ (NFR-04)
      const submitBtn = document.getElementById('btn-submit-booking');
      submitBtn.disabled = true;
      submitBtn.textContent = 'กำลังส่งคำขอ...';

      // หากฟอร์มกำหนด action ไปยัง PHP ให้ส่งข้อมูลแบบ POST ไปยัง Server
      if (formBooking.getAttribute('action')) {
        formBooking.submit();
        return;
      }

      setTimeout(() => {
        // สร้างรายการนัดหมายใหม่ใน Mock State (สถานะเริ่มต้น: pending ตาม FR-02/Design.md §3.3)
        const newRefId = `APT-2026-${String(State.mockData.appointments.length + 1).padStart(3, '0')}`;
        const newApt = {
          id: newRefId,
          studentId: State.mockData.users.student.id,
          studentName: State.mockData.users.student.name,
          studentClass: State.mockData.users.student.grade,
          teacherId: State.selectedAdvisor.id,
          teacherName: State.selectedAdvisor.name,
          department: State.selectedAdvisor.department,
          date: State.selectedDate,
          dateLabel: UIHelpers.formatThaiDate(State.selectedDate),
          time: `${State.selectedSlot} - ${State.selectedSlot.replace(/:00/, ':30').replace(/:30/, ':00')}`,
          slot: State.selectedSlot,
          meetingType: State.selectedMode,
          status: 'pending', // ส่งคำขอแล้ว อยู่ในสถานะรออนุมัติ
          topic: topicVal.trim(),
          location: State.selectedMode === 'online' ? 'Google Meet (รออนุมัติ)' : State.selectedAdvisor.officeLocation,
          meetUrl: '',
          createdAt: 'เมื่อสักครู่',
          isOnlineLinkGenerated: false,
          studentNotes: '',
          teacherNotes: ''
        };

        // เพิ่มเข้าตารางนัดหมาย
        State.mockData.appointments.unshift(newApt);

        // เพิ่มแจ้งเตือนส่งคำขอสำเร็จ (FR-04)
        State.mockData.notifications.unshift({
          id: `notif_${Date.now()}`,
          userId: State.mockData.users.student.id,
          type: 'request_sent',
          title: 'ส่งคำขอนัดหมายเรียบร้อยแล้ว',
          message: `ส่งคำขอนัดหมายพบ ${State.selectedAdvisor.name} แล้ว สถานะ: รอครูพิจารณาอนุมัติ`,
          timeAgo: 'เมื่อสักครู่',
          isRead: false,
          appointmentId: newRefId
        });

        // บันทึก Mock Data ลง Storage
        MockDataStore.save(State.mockData);

        // Reset Form & Enable button
        submitBtn.disabled = false;
        submitBtn.textContent = 'ส่งคำขอนัดหมาย (ส่งตรวจอนุมัติ)';
        document.getElementById('booking-topic').value = '';

        // อัปเดตข้อมูลบนหน้าจอแสดงผลลัพธ์ S05
        document.getElementById('result-ref-id').textContent = newRefId;
        document.getElementById('result-teacher-name').textContent = newApt.teacherName;
        document.getElementById('result-datetime').textContent = `${newApt.dateLabel} | เวลา ${newApt.time} น.`;
        document.getElementById('result-mode').textContent = newApt.meetingType === 'online' ? 'ประชุมออนไลน์ (Online)' : 'พบที่สถานศึกษา (On-site)';
        document.getElementById('result-topic').textContent = newApt.topic;

        // นำทางไปหน้าผลการส่งคำขอ (WF-S05)
        navigateTo('view-student-result');
        UIHelpers.showToast('ส่งคำขอสำเร็จ (จำลอง)', 'คำขอถูกบันทึกในหน่วยความจำเบราว์เซอร์แล้ว ยังไม่มีการเชื่อมต่อฐานข้อมูลจริง', 'success', 3500);
      }, 400);
    });
  }

  // Result S05 Buttons
  const btnResultViewApts = document.getElementById('btn-result-view-apts');
  if (btnResultViewApts) {
    btnResultViewApts.addEventListener('click', () => navigateTo('view-student-appointments'));
  }
  const btnResultGoHome = document.getElementById('btn-result-go-home');
  if (btnResultGoHome) {
    btnResultGoHome.addEventListener('click', () => navigateTo('view-student-home'));
  }

  // Appointments Tabs (WF-S06)
  document.querySelectorAll('.tabs-nav .tab-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const tab = e.currentTarget.getAttribute('data-tab');
      if (tab) renderStudentAppointments(tab);
    });
  });

  // Mark all notifications read
  const btnMarkAllRead = document.getElementById('btn-mark-all-read');
  if (btnMarkAllRead) {
    btnMarkAllRead.addEventListener('click', () => {
      State.mockData.notifications.forEach(n => n.isRead = true);
      MockDataStore.save(State.mockData);
      renderNotificationsList();
      updateNotificationBadge();
      UIHelpers.showToast('แจ้งเตือน', 'ทำเครื่องหมายว่าอ่านข้อความทั้งหมดแล้ว', 'info', 2000);
    });
  }

  // Teacher Schedule Settings Form (WF-T03, FR-01)
  const formTeacherSchedule = document.getElementById('form-teacher-schedule');
  if (formTeacherSchedule) {
    formTeacherSchedule.addEventListener('submit', (e) => {
      e.preventDefault();
      const startTime = document.getElementById('schedule-start-time').value;
      const endTime = document.getElementById('schedule-end-time').value;
      const breakStart = document.getElementById('schedule-break-start').value;
      const breakEnd = document.getElementById('schedule-break-end').value;

      const validation = FormValidator.validateScheduleSettings({
        startTime, endTime, breakStart, breakEnd
      });

      if (!validation.isValid) {
        if (validation.errors.hours) FormValidator.showError('schedule-end-time', validation.errors.hours);
        if (validation.errors.breakTime) FormValidator.showError('schedule-break-end', validation.errors.breakTime);
        return;
      }

      FormValidator.clearAllErrors(formTeacherSchedule);
      if (formTeacherSchedule.getAttribute('action')) {
        formTeacherSchedule.submit();
        return;
      }
      UIHelpers.showToast('บันทึกเวลาว่างแล้ว (จำลอง)', 'ปรับปรุงตารางเวลาทำงานในหน่วยความจำเรียบร้อย (ยังไม่มี DB จริง)', 'success', 3000);
    });
  }

  // Teacher Decision Actions (WF-T05, FR-03, FR-06)
  const btnDecisionApprove = document.getElementById('btn-decision-approve');
  if (btnDecisionApprove) {
    btnDecisionApprove.addEventListener('click', () => {
      const apt = State.mockData.appointments.find(a => a.id === State.activeAppointmentId);
      if (!apt) return;

      apt.status = 'confirmed';
      // FR-06: หากเป็น Online meeting ให้สร้าง Meeting link อัตโนมัติ
      if (apt.meetingType === 'online') {
        apt.meetUrl = `https://meet.google.com/adv-${Math.random().toString(36).substring(7)}`;
        apt.isOnlineLinkGenerated = true;
      }

      // เพิ่มแจ้งเตือนไปยังนักเรียน (FR-04)
      State.mockData.notifications.unshift({
        id: `notif_${Date.now()}`,
        userId: apt.studentId,
        type: 'confirmed',
        title: 'ครูยืนยันนัดหมายแล้ว',
        message: `${apt.teacherName} ได้ยืนยันนัดหมายวันที่ ${apt.dateLabel} เวลา ${apt.time} น.`,
        timeAgo: 'เมื่อสักครู่',
        isRead: false,
        appointmentId: apt.id
      });

      MockDataStore.save(State.mockData);
      UIHelpers.closeModal('modal-teacher-decision');
      UIHelpers.showToast('อนุมัตินัดหมายแล้ว (จำลอง)', 'ปรับสถานะเป็น "ยืนยันแล้ว" พร้อมสร้างลิงก์ประชุม (บันทึกใน Mock Data)', 'success');
      renderTeacherHome();
    });
  }

  // Teacher Reschedule Toggle & Submit
  const btnDecisionRescheduleToggle = document.getElementById('btn-decision-reschedule-toggle');
  const subformReschedule = document.getElementById('subform-reschedule');
  const btnCancelReschedule = document.getElementById('btn-cancel-reschedule');
  const btnSubmitReschedule = document.getElementById('btn-submit-reschedule');

  if (btnDecisionRescheduleToggle && subformReschedule) {
    btnDecisionRescheduleToggle.addEventListener('click', () => {
      document.getElementById('decision-action-buttons').style.display = 'none';
      subformReschedule.style.display = 'block';
    });
  }

  if (btnCancelReschedule && subformReschedule) {
    btnCancelReschedule.addEventListener('click', () => {
      subformReschedule.style.display = 'none';
      document.getElementById('decision-action-buttons').style.display = 'flex';
      FormValidator.clearAllErrors(subformReschedule);
    });
  }

  if (btnSubmitReschedule) {
    btnSubmitReschedule.addEventListener('click', () => {
      const newTime = document.getElementById('reschedule-new-time').value;
      const reason = document.getElementById('reschedule-reason').value;

      const validation = FormValidator.validateTeacherDecision('reschedule', { newTime, reason });
      if (!validation.isValid) {
        if (validation.errors.newTime) FormValidator.showError('reschedule-new-time', validation.errors.newTime);
        if (validation.errors.reason) FormValidator.showError('reschedule-reason', validation.errors.reason);
        return;
      }

      const apt = State.mockData.appointments.find(a => a.id === State.activeAppointmentId);
      if (apt) {
        apt.status = 'rescheduled';
        apt.proposedNewTime = newTime;
        apt.rescheduleReason = reason;

        // แจ้งเตือนนักเรียน (FR-04)
        State.mockData.notifications.unshift({
          id: `notif_${Date.now()}`,
          userId: apt.studentId,
          type: 'rescheduled',
          title: 'ครูเสนอขอเลื่อนเวลานัดหมาย',
          message: `${apt.teacherName} ได้เสนอขอเปลี่ยนเวลานัดเป็น: ${newTime}`,
          timeAgo: 'เมื่อสักครู่',
          isRead: false,
          appointmentId: apt.id
        });

        MockDataStore.save(State.mockData);
      }

      UIHelpers.closeModal('modal-teacher-decision');
      UIHelpers.showToast('ส่งข้อเสนอเลื่อนนัดแล้ว (จำลอง)', 'ส่งข้อเสนอเวลาใหม่ไปยังนักเรียนเรียบร้อย (Mock Data)', 'warning');
      renderTeacherHome();
    });
  }

  // Teacher Reject Toggle & Submit
  const btnDecisionRejectToggle = document.getElementById('btn-decision-reject-toggle');
  const subformReject = document.getElementById('subform-reject');
  const btnCancelReject = document.getElementById('btn-cancel-reject');
  const btnSubmitReject = document.getElementById('btn-submit-reject');

  if (btnDecisionRejectToggle && subformReject) {
    btnDecisionRejectToggle.addEventListener('click', () => {
      document.getElementById('decision-action-buttons').style.display = 'none';
      subformReject.style.display = 'block';
    });
  }

  if (btnCancelReject && subformReject) {
    btnCancelReject.addEventListener('click', () => {
      subformReject.style.display = 'none';
      document.getElementById('decision-action-buttons').style.display = 'flex';
      FormValidator.clearAllErrors(subformReject);
    });
  }

  if (btnSubmitReject) {
    btnSubmitReject.addEventListener('click', () => {
      const reason = document.getElementById('reject-reason').value;
      const validation = FormValidator.validateTeacherDecision('reject', { reason });
      if (!validation.isValid) {
        if (validation.errors.reason) FormValidator.showError('reject-reason', validation.errors.reason);
        return;
      }

      const apt = State.mockData.appointments.find(a => a.id === State.activeAppointmentId);
      if (apt) {
        apt.status = 'rejected';
        apt.rejectReason = reason;

        State.mockData.notifications.unshift({
          id: `notif_${Date.now()}`,
          userId: apt.studentId,
          type: 'rejected',
          title: 'คำขอนัดหมายถูกปฏิเสธ',
          message: `${apt.teacherName} ไม่สะดวกรับนัดหมายเนื่องจาก: ${reason}`,
          timeAgo: 'เมื่อสักครู่',
          isRead: false,
          appointmentId: apt.id
        });

        MockDataStore.save(State.mockData);
      }

      UIHelpers.closeModal('modal-teacher-decision');
      UIHelpers.showToast('ปฏิเสธคำขอแล้ว (จำลอง)', 'ปรับสถานะเป็น "ปฏิเสธ" พร้อมแจ้งเตือนนักเรียน (Mock Data)', 'danger');
      renderTeacherHome();
    });
  }

  // Consultation Summary Form (FR-05)
  const formSummaryNotes = document.getElementById('form-summary-notes');
  if (formSummaryNotes) {
    formSummaryNotes.addEventListener('submit', (e) => {
      e.preventDefault();
      const aptId = document.getElementById('summary-apt-id').value;
      const notesVal = document.getElementById('input-summary-content').value;

      const validation = FormValidator.validateSummaryNotes(notesVal);
      if (!validation.isValid) {
        FormValidator.showError('input-summary-content', validation.errors.notes);
        return;
      }

      if (formSummaryNotes.getAttribute('action')) {
        formSummaryNotes.submit();
        return;
      }

      const apt = State.mockData.appointments.find(a => a.id === aptId);
      if (apt) {
        if (State.currentRole === 'advisor') {
          apt.teacherNotes = notesVal.trim();
        } else {
          apt.studentNotes = notesVal.trim();
        }
        MockDataStore.save(State.mockData);
      }

      UIHelpers.closeModal('modal-summary-note');
      UIHelpers.showToast('บันทึกสรุปผลแล้ว (จำลอง)', 'ข้อคิดเห็นและแนวทางถูกบันทึกในหน่วยความจำเบราว์เซอร์เรียบร้อย', 'success');
      renderConsultationHistory();
    });
  }

  // Teacher Schedule button on Home
  const btnTeacherManageSlots = document.getElementById('btn-teacher-manage-slots');
  if (btnTeacherManageSlots) {
    btnTeacherManageSlots.addEventListener('click', () => navigateTo('view-teacher-schedule'));
  }

  // Login Form (WF-00)
  const formLogin = document.getElementById('form-login');
  if (formLogin) {
    formLogin.addEventListener('submit', (e) => {
      e.preventDefault();
      if (formLogin.getAttribute('action')) {
        formLogin.submit();
        return;
      }
      const selectedRoleRadio = document.querySelector('input[name="loginRole"]:checked');
      const role = selectedRoleRadio ? selectedRoleRadio.value : 'student';
      switchRole(role);
    });
  }

  // Password visibility toggle
  const btnTogglePassword = document.getElementById('btn-toggle-password');
  const loginPassword = document.getElementById('login-password');
  if (btnTogglePassword && loginPassword) {
    btnTogglePassword.addEventListener('click', () => {
      if (loginPassword.type === 'password') {
        loginPassword.type = 'text';
        btnTogglePassword.textContent = '🙈';
      } else {
        loginPassword.type = 'password';
        btnTogglePassword.textContent = '👁';
      }
    });
  }

  // Student Logout
  const btnLogoutStd = document.getElementById('btn-logout-std');
  if (btnLogoutStd) {
    btnLogoutStd.addEventListener('click', () => {
      navigateTo('view-login');
      UIHelpers.showToast('ออกจากระบบ', 'เข้าสู่หน้าจอลงชื่อเข้าใช้งาน', 'info', 2000);
    });
  }

  // =========================================================================
  // 6. Application Initial Bootstrap
  // =========================================================================
  renderBottomNavigation();
  navigateTo('view-student-home', false);
  updateNotificationBadge();
});
