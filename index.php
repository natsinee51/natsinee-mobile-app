<!DOCTYPE html>
<html lang="th">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
  <title>ระบบนัดหมายครูที่ปรึกษา (Advisor Appointment System)</title>
  <meta name="description" content="ระบบนัดหมายครูที่ปรึกษา Mobile Web Application ออกแบบตามข้อกำหนด Requirements.md และ Design.md">
  
  <!-- Google Fonts: Noto Sans Thai -->
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Noto+Sans+Thai:wght@300;400;500;600;700&display=swap" rel="stylesheet">
  
  <!-- CSS Stylesheets -->
  <link rel="stylesheet" href="css/style.css">
  <link rel="stylesheet" href="css/components.css">
  <link rel="stylesheet" href="css/responsive.css">
</head>
<body>

  <!-- =========================================================================
       Demo Testing & Role Switcher Bar (สำหรับทดสอบทุกบทบาทและมุมมองหน้าจอ)
       ========================================================================= -->
  <aside class="demo-control-bar" aria-label="แถบควบคุมการทดสอบ">
    <div class="demo-brand">
      <span>🎓 ระบบนัดหมายครูที่ปรึกษา</span>
      <span style="font-size: 0.75rem; opacity: 0.8;">| Frontend Prototype</span>
    </div>
    
    <div class="demo-controls-group">
      <!-- Role Switcher -->
      <div class="demo-role-switcher" role="radiogroup" aria-label="สลับบทบาทผู้ใช้งาน">
        <button type="button" class="demo-role-btn active" data-role="student" id="role-btn-student" role="radio" aria-checked="true">
          👨‍🎓 นักเรียน
        </button>
        <button type="button" class="demo-role-btn" data-role="advisor" id="role-btn-advisor" role="radio" aria-checked="false">
          👩‍🏫 ครูที่ปรึกษา
        </button>
        <button type="button" class="demo-role-btn" data-role="admin" id="role-btn-admin" role="radio" aria-checked="false">
          🛡️ ผู้ดูแลระบบ
        </button>
      </div>

      <!-- Device View Toggle -->
      <button type="button" class="demo-btn-sm" id="btn-toggle-frame" title="สลับมุมมองระหว่างกรอบมือถือและเต็มจอ">
        📱 สลับมุมมอง (มือถือ/เต็มจอ)
      </button>

      <!-- Reset Mock Data Button -->
      <button type="button" class="demo-btn-sm" id="btn-reset-data" title="รีเซ็ตข้อมูลจำลองกลับสู่ค่าเริ่มต้น">
        🔄 รีเซ็ตข้อมูลจำลอง
      </button>
    </div>
  </aside>

  <!-- Simulation Disclaimer Banner (ตามข้อกำหนดห้ามแสดงว่าบันทึกลง Database จริง) -->
  <div class="simulation-disclaimer-banner" role="status">
    <span>⚠️ <strong>โหมดจำลอง Frontend (Client-side Simulation):</strong> ระบบนี้ทำงานบนหน่วยความจำเบราว์เซอร์ ยังไม่มีระบบ Backend และ Database จริง</span>
  </div>

  <!-- =========================================================================
       Main Application Shell (Container)
       ========================================================================= -->
  <main class="app-container" id="app-container">

    <!-- Top App Header (WF-00 / WF-S01 / WF-T01) -->
    <header class="app-header" id="app-header">
      <div class="header-left">
        <button type="button" class="back-btn" id="header-back-btn" aria-label="ย้อนกลับ" style="display: none;">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="15 18 9 12 15 6"></polyline>
          </svg>
        </button>
        <h1 class="header-title" id="header-title">นัดหมายครูที่ปรึกษา</h1>
      </div>

      <div class="header-actions">
        <!-- Notification Bell Icon (WF-S01, WF-T01, FR-04) -->
        <button type="button" class="icon-btn" id="btn-header-notif" aria-label="การแจ้งเตือน" title="ดูการแจ้งเตือน">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path>
            <path d="M13.73 21a2 2 0 0 1-3.46 0"></path>
          </svg>
          <span class="badge-counter" id="notif-badge-counter">2</span>
        </button>

        <!-- Current User Avatar Indicator -->
        <button type="button" class="user-avatar-btn" id="btn-header-profile" aria-label="โปรไฟล์ผู้ใช้" title="ดูโปรไฟล์">
          <span id="user-avatar-text">ส</span>
        </button>
      </div>
    </header>

    <!-- Main Content Area: Views will switch dynamically -->
    <div class="app-content" id="app-content">

      <!-- =====================================================================
           VIEW: เข้าสู่ระบบ (WF-00)
           ===================================================================== -->
      <section class="view-screen" id="view-login" aria-labelledby="login-title">
        <div class="text-center mt-md mb-lg">
          <div style="font-size: 3rem; margin-bottom: 8px;">🎓</div>
          <h2 class="section-title" id="login-title">ระบบนัดหมายครูที่ปรึกษา</h2>
          <p class="section-desc">Advisor Appointment System (Mobile Web)</p>
        </div>

        <div class="card">
          <form id="form-login" action="process_form.php" method="POST" novalidate>
            <input type="hidden" name="form_type" value="login">
            <div class="form-group">
              <label class="form-label" for="login-username">รหัสผู้ใช้งาน / อีเมล <span class="required-star">*</span></label>
              <input type="text" id="login-username" name="username" class="form-control" placeholder="เช่น 65010042 หรือ somchai@school.ac.th" value="65010042" required>
              <div class="error-message"></div>
            </div>

            <div class="form-group">
              <label class="form-label" for="login-password">รหัสผ่าน <span class="required-star">*</span></label>
              <div style="position: relative;">
                <input type="password" id="login-password" name="password" class="form-control" placeholder="กรอกรหัสผ่าน" value="password123" required>
                <button type="button" id="btn-toggle-password" style="position: absolute; right: 12px; top: 50%; transform: translateY(-50%); background: none; border: none; cursor: pointer; color: #64748B;" aria-label="แสดง/ซ่อนรหัสผ่าน">
                  👁
                </button>
              </div>
              <div class="error-message"></div>
            </div>

            <div class="form-group">
              <label class="form-label">เข้าสู่ระบบในบทบาท:</label>
              <div class="meeting-mode-grid" style="grid-template-columns: repeat(3, 1fr);">
                <label class="mode-radio-card active" id="login-role-std">
                  <input type="radio" name="loginRole" value="student" checked>
                  <span class="mode-title">นักเรียน</span>
                </label>
                <label class="mode-radio-card" id="login-role-adv">
                  <input type="radio" name="loginRole" value="advisor">
                  <span class="mode-title">ครู</span>
                </label>
                <label class="mode-radio-card" id="login-role-adm">
                  <input type="radio" name="loginRole" value="admin">
                  <span class="mode-title">แอดมิน</span>
                </label>
              </div>
            </div>

            <button type="submit" class="btn btn-primary btn-block mt-md">เข้าสู่ระบบ</button>
            <p class="text-center mt-sm">
              <a href="javascript:void(0)" class="text-muted" style="font-size: 0.8125rem;">มีปัญหาในการเข้าสู่ระบบ?</a>
            </p>
          </form>
        </div>

        <div class="notice-box notice-info mt-md">
          <span>🔒 <strong>ความปลอดภัยและการคุ้มครองข้อมูล:</strong> ระบบปฏิบัติตามมาตรฐาน PDPA เพื่อความปลอดภัยของข้อมูลการให้คำปรึกษา</span>
        </div>
      </section>


      <!-- =====================================================================
           STUDENT VIEW S01: หน้าแรกนักเรียน (WF-S01)
           ===================================================================== -->
      <section class="view-screen" id="view-student-home" aria-labelledby="std-greeting">
        <div class="d-flex justify-between align-center mb-md">
          <div>
            <span class="text-muted" style="font-size: 0.875rem;">ยินดีต้อนรับ</span>
            <h2 class="section-title" id="std-greeting" style="margin-bottom: 0;">สวัสดี สมชาย</h2>
          </div>
          <span class="badge badge-mode">ม.6/1</span>
        </div>

        <!-- Next Appointment Card (นัดหมายถัดไป) -->
        <div class="card card-hero" id="student-next-apt-card">
          <div class="card-header">
            <span style="font-size: 0.8125rem; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px;">📌 นัดหมายถัดไป</span>
            <span class="badge badge-confirmed" id="next-apt-status">✓ ยืนยันแล้ว</span>
          </div>
          <div id="next-apt-body">
            <h3 style="font-size: 1.125rem; font-weight: 700; margin-bottom: 4px;" id="next-apt-teacher">ครูวิภาดา รักเรียน</h3>
            <p style="font-size: 0.875rem; opacity: 0.9;" id="next-apt-datetime">พุธที่ 18 พ.ย. 2026 | 10:00 - 10:30 น.</p>
            <p style="font-size: 0.8125rem; opacity: 0.85; margin-top: 4px;" id="next-apt-mode">💻 รูปแบบ: ประชุมออนไลน์ (Online)</p>
          </div>
          <div class="mt-md d-flex gap-sm">
            <button type="button" class="btn btn-secondary btn-sm" id="btn-view-next-apt" style="color: var(--color-primary); font-weight: 700; background: #FFFFFF; border-color: rgba(255,255,255,0.85); box-shadow: 0 2px 6px rgba(0,0,0,0.15);">ดูรายละเอียด</button>
            <button type="button" class="btn btn-success btn-sm" id="btn-quick-meet" style="display: inline-flex;">เข้าประชุม</button>
          </div>
        </div>

        <!-- Primary CTA: จองนัดหมายใหม่ -->
        <div class="mb-lg">
          <button type="button" class="btn btn-primary btn-block" id="btn-goto-booking" style="padding: 15px; font-size: 1.08rem; letter-spacing: -0.2px;">
            <span style="font-size: 1.35rem; line-height: 1;">+</span> จองนัดหมายครูที่ปรึกษา
          </button>
        </div>

        <!-- Recent Appointments List (นัดหมายล่าสุด) -->
        <div class="card">
          <div class="card-header">
            <h3 class="card-title">นัดหมายล่าสุด</h3>
            <button type="button" class="btn btn-sm btn-outline-primary" id="btn-goto-all-apts">ดูทั้งหมด</button>
          </div>
          <div id="student-recent-list">
            <!-- Dynamically populated by app.js -->
          </div>
        </div>
      </section>


      <!-- =====================================================================
           STUDENT VIEW S02: ค้นหาครูที่ปรึกษา (WF-S02, FR-02)
           ===================================================================== -->
      <section class="view-screen" id="view-student-search" aria-labelledby="search-teacher-title">
        <h2 class="section-title" id="search-teacher-title">ค้นหาครูที่ปรึกษา</h2>
        <p class="section-desc">เลือกครูที่ปรึกษาเพื่อตรวจสอบตารางเวลาว่างและนัดหมาย</p>

        <!-- Search Bar -->
        <div class="form-group">
          <input type="search" id="input-teacher-search" class="form-control" placeholder="🔎 ค้นหาชื่อครู, สาขาวิชา หรือหัวข้อ..." aria-label="ค้นหาครูที่ปรึกษา">
        </div>

        <!-- Filter Chips -->
        <div class="chip-row mb-md" id="teacher-filter-chips">
          <button type="button" class="badge badge-mode active" data-filter="all" style="cursor: pointer; padding: 6px 12px;">ทั้งหมด</button>
          <button type="button" class="badge badge-mode" data-filter="my-advisor" style="cursor: pointer; padding: 6px 12px;">ครูที่ปรึกษาของฉัน ⭐</button>
          <button type="button" class="badge badge-mode" data-filter="คณิตศาสตร์" style="cursor: pointer; padding: 6px 12px;">คณิตศาสตร์</button>
          <button type="button" class="badge badge-mode" data-filter="วิทยาศาสตร์" style="cursor: pointer; padding: 6px 12px;">วิทยาศาสตร์</button>
          <button type="button" class="badge badge-mode" data-filter="แนะแนว" style="cursor: pointer; padding: 6px 12px;">แนะแนว</button>
        </div>

        <!-- Teacher Cards List -->
        <div id="teacher-list-container">
          <!-- Dynamically populated by app.js -->
        </div>
      </section>


      <!-- =====================================================================
           STUDENT VIEW S03/S04: รายละเอียดครู + ฟอร์มจองคิว (WF-S03/S04, FR-02, NFR-02)
           รวมหน้าจอเพื่อลดจำนวนขั้นตอนไม่เกิน 3-4 คลิก
           ===================================================================== -->
      <section class="view-screen" id="view-student-booking" aria-labelledby="booking-form-title">
        <!-- Selected Advisor Header Card -->
        <div class="card" id="booking-advisor-card" style="background-color: var(--color-primary-subtle); border-color: var(--color-primary-light);">
          <div class="teacher-profile-row">
            <div class="teacher-avatar" id="booking-advisor-avatar">วิ</div>
            <div class="teacher-info">
              <h3 class="teacher-name" id="booking-advisor-name">ครูวิภาดา รักเรียน</h3>
              <p class="teacher-meta" id="booking-advisor-dept">กลุ่มสาระการเรียนรู้คณิตศาสตร์</p>
              <p class="teacher-meta" id="booking-advisor-loc" style="font-size: 0.75rem;">📍 ห้องพักครูวิชาการ อาคาร 2 ชั้น 3</p>
            </div>
          </div>
        </div>

        <form id="form-appointment-booking" action="process_form.php" method="POST" novalidate>
          <input type="hidden" name="form_type" value="booking">
          <input type="hidden" id="booking-teacher-id" name="teacher_id" value="">

          <!-- Step 1: เลือกวัน (Date Selection Chips) -->
          <div class="form-group">
            <label class="form-label">1. เลือกวันที่ต้องการนัดหมาย <span class="required-star">*</span></label>
            <div class="chip-row" id="booking-date-chips" role="radiogroup" aria-label="เลือกวันที่">
              <!-- Dynamically populated dates -->
            </div>
            <input type="hidden" id="booking-selected-date" name="selected_date" value="">
            <div class="error-message" id="error-booking-date"></div>
          </div>

          <!-- Step 2: เลือกช่วงเวลาที่ว่าง (Time Slots Grid) -->
          <div class="form-group">
            <label class="form-label">2. ช่วงเวลาที่เปิดรับจอง <span class="required-star">*</span></label>
            <div class="slot-grid" id="booking-slots-grid" role="radiogroup" aria-label="เลือกช่วงเวลา">
              <!-- Dynamically populated time slots -->
            </div>
            <input type="hidden" id="booking-selected-slot" name="selected_slot" value="">
            <div class="error-message" id="error-booking-slot"></div>
          </div>

          <!-- Step 3: รูปแบบการพบ (Meeting Mode) -->
          <div class="form-group">
            <label class="form-label">3. รูปแบบการพบครูที่ปรึกษา <span class="required-star">*</span></label>
            <div class="meeting-mode-grid">
              <label class="mode-radio-card active" id="card-mode-onsite">
                <input type="radio" name="meetingMode" value="onsite" checked>
                <span class="mode-icon">🏛️</span>
                <span class="mode-title">พบที่สถานศึกษา</span>
                <span class="mode-desc">ห้องพักครู / ห้องแนะแนว</span>
              </label>

              <label class="mode-radio-card" id="card-mode-online">
                <input type="radio" name="meetingMode" value="online">
                <span class="mode-icon">💻</span>
                <span class="mode-title">ประชุมออนไลน์</span>
                <span class="mode-desc">ระบบสร้างลิงก์อัตโนมัติ</span>
              </label>
            </div>
            <div class="error-message" id="error-booking-mode"></div>
          </div>

          <!-- Step 4: หัวข้อที่ต้องการปรึกษา (Topic) -->
          <div class="form-group">
            <label class="form-label" for="booking-topic">4. หัวข้อที่ต้องการปรึกษา <span class="required-star">*</span></label>
            <textarea id="booking-topic" name="topic" class="form-control" placeholder="ระบุหัวข้อที่ต้องการขอคำปรึกษา เช่น วางแผนการเรียน, ปัญหาการปรับตัว, ขอคำแนะนำทำโครงงาน..." required minlength="5"></textarea>
            <div class="d-flex justify-between mt-sm">
              <span class="form-helper-text">เพื่อความสะดวกรวดเร็วในการเตรียมข้อมูลของครู</span>
              <span class="form-helper-text" id="topic-char-count">0 / 200</span>
            </div>
            <div class="error-message" id="error-booking-topic"></div>
          </div>

          <!-- Booking Summary Box -->
          <div class="card" style="background-color: var(--color-bg); border-style: dashed; padding: 12px;">
            <div style="font-size: 0.8125rem; color: var(--color-text-muted); margin-bottom: 4px;">สรุปรายการนัดหมาย:</div>
            <div id="booking-summary-text" style="font-weight: 700; font-size: 0.9375rem; color: var(--color-primary-dark);">
              กรุณาเลือกวันและเวลาที่ต้องการ
            </div>
          </div>

          <!-- Submit Request CTA -->
          <div class="mt-md">
            <button type="submit" class="btn btn-primary btn-block" id="btn-submit-booking">
              ส่งคำขอนัดหมาย (ส่งตรวจอนุมัติ)
            </button>
          </div>

          <div class="notice-box notice-warning mt-sm" style="font-size: 0.775rem;">
            <span>ℹ️ <strong>ข้อตกลงจำลอง:</strong> เมื่อส่งคำขอ ระบบจะส่งไปยังครูเพื่อรอการอนุมัติ (Pending) ยังไม่ถือว่าการจองเสร็จสมบูรณ์ และข้อมูลจะถูกจำลองในเบราว์เซอร์เท่านั้น</span>
          </div>
        </form>
      </section>


      <!-- =====================================================================
           STUDENT VIEW S05: ผลการส่งคำขอจอง (WF-S05)
           ===================================================================== -->
      <section class="view-screen text-center" id="view-student-result" aria-labelledby="result-title">
        <div style="padding: 24px 8px;">
          <div style="width: 68px; height: 68px; border-radius: 50%; background: #FEF3C7; color: #92400E; display: inline-flex; align-items: center; justify-content: center; font-size: 2.25rem; margin-bottom: 16px; border: 3px solid #FDE68A;">
            ⏳
          </div>
          <h2 class="section-title" id="result-title" style="color: #92400E;">ส่งคำขอเรียบร้อยแล้ว</h2>
          <p class="section-desc" style="margin-bottom: 8px;">สถานะ: <span class="badge badge-pending">รอครูอนุมัติ</span></p>
          <div style="font-size: 0.8125rem; color: var(--color-text-muted);">เลขอ้างอิงคำขอ: <strong id="result-ref-id">APT-2026-004</strong></div>
        </div>

        <div class="card text-left" id="result-card-details">
          <div class="form-group mb-sm">
            <span class="text-muted" style="font-size: 0.8125rem;">ครูที่ปรึกษา:</span>
            <div style="font-weight: 700;" id="result-teacher-name">ครูวิภาดา รักเรียน</div>
          </div>
          <div class="form-group mb-sm">
            <span class="text-muted" style="font-size: 0.8125rem;">วันและเวลาที่นัดหมาย:</span>
            <div style="font-weight: 700;" id="result-datetime">พฤหัสบดีที่ 19 พ.ย. 2026 | 10:00 - 10:30 น.</div>
          </div>
          <div class="form-group mb-sm">
            <span class="text-muted" style="font-size: 0.8125rem;">รูปแบบการพบ:</span>
            <div style="font-weight: 700;" id="result-mode">พบที่สถานศึกษา (On-site)</div>
          </div>
          <div class="form-group mb-sm">
            <span class="text-muted" style="font-size: 0.8125rem;">หัวข้อที่ส่ง:</span>
            <div style="font-size: 0.875rem;" id="result-topic">-</div>
          </div>
        </div>

        <div class="notice-box notice-info text-left">
          <span>🔔 <strong>ขั้นตอนถัดไป:</strong> ครูที่ปรึกษาจะได้รับแจ้งเตือนเพื่อพิจารณาคำขอ ท่านสามารถตรวจสอบผลการอนุมัติได้ที่แท็บ "นัดของฉัน"</span>
        </div>

        <div class="mt-md d-flex flex-column gap-sm">
          <button type="button" class="btn btn-primary btn-block" id="btn-result-view-apts">ดูนัดหมายของฉัน</button>
          <button type="button" class="btn btn-secondary btn-block" id="btn-result-go-home">กลับสู่หน้าแรก</button>
        </div>
      </section>


      <!-- =====================================================================
           STUDENT VIEW S06: นัดหมายของฉัน (WF-S06)
           ===================================================================== -->
      <section class="view-screen" id="view-student-appointments" aria-labelledby="my-apts-title">
        <h2 class="section-title" id="my-apts-title">นัดหมายของฉัน</h2>
        <p class="section-desc">ติดตามสถานะและตรวจสอบรายละเอียดการนัดหมายทั้งหมด</p>

        <!-- Status Filter Tabs (WF-S06) -->
        <nav class="tabs-nav" aria-label="ตัวกรองสถานะนัดหมาย">
          <button type="button" class="tab-btn active" data-tab="upcoming">กำลังจะมาถึง</button>
          <button type="button" class="tab-btn" data-tab="pending">รออนุมัติ</button>
          <button type="button" class="tab-btn" data-tab="past">ประวัติ / อดีต</button>
        </nav>

        <!-- Appointments List Container -->
        <div id="student-apts-container">
          <!-- Dynamically populated by app.js -->
        </div>
      </section>


      <!-- =====================================================================
           STUDENT VIEW S08: ศูนย์การแจ้งเตือน (WF-S08, FR-04)
           ===================================================================== -->
      <section class="view-screen" id="view-notifications" aria-labelledby="notif-title">
        <div class="d-flex justify-between align-center mb-sm">
          <h2 class="section-title" id="notif-title" style="margin-bottom: 0;">การแจ้งเตือน</h2>
          <button type="button" class="btn btn-sm btn-secondary" id="btn-mark-all-read">ทำเครื่องหมายว่าอ่านแล้ว</button>
        </div>
        <p class="section-desc">อัปเดตสถานะนัดหมายและการแจ้งเตือนล่วงหน้า 1 วัน / 1 ชั่วโมง</p>

        <div id="notifications-list-container">
          <!-- Dynamically populated by app.js -->
        </div>
      </section>


      <!-- =====================================================================
           STUDENT/TEACHER VIEW S09/T08: บันทึกและประวัติการให้คำปรึกษา (WF-S09, WF-T08, FR-05)
           ===================================================================== -->
      <section class="view-screen" id="view-consultation-history" aria-labelledby="history-title">
        <h2 class="section-title" id="history-title">บันทึกและประวัติการให้คำปรึกษา</h2>
        <p class="section-desc">สรุปข้อตกลงและแนวทางการติดตามผลหลังการเข้าพบครูที่ปรึกษา</p>

        <div class="notice-box notice-info mb-md">
          <span>🔒 <strong>การจำกัดสิทธิ์ (PDPA):</strong> หน้านี้แสดงเฉพาะข้อมูลระหว่างนักเรียนและครูที่ปรึกษาที่เป็นคู่กรณีเท่านั้น บุคคลภายนอกไม่สามารถเข้าถึงได้</span>
        </div>

        <div id="consultation-records-container">
          <!-- Dynamically populated by app.js -->
        </div>
      </section>


      <!-- =====================================================================
           STUDENT VIEW S10: โปรไฟล์และการตั้งค่า (WF-S10)
           ===================================================================== -->
      <section class="view-screen" id="view-student-profile" aria-labelledby="profile-title">
        <h2 class="section-title" id="profile-title">ข้อมูลผู้ใช้งาน</h2>

        <div class="card text-center">
          <div class="teacher-avatar" style="margin: 0 auto 12px auto; width: 64px; height: 64px; font-size: 1.5rem;" id="profile-avatar">ส</div>
          <h3 class="card-title" id="profile-name">นายสมชาย ใจดี</h3>
          <p class="text-muted" style="font-size: 0.875rem;" id="profile-role-grade">นักเรียน • ม.6/1</p>
          <div class="mt-sm">
            <span class="badge badge-mode">รหัส: 65010042</span>
          </div>
        </div>

        <div class="card">
          <h3 class="card-title mb-sm">ข้อมูลการติดต่อ</h3>
          <div class="form-group mb-sm">
            <span class="text-muted" style="font-size: 0.8125rem;">อีเมลสถานศึกษา:</span>
            <div style="font-weight: 600;" id="profile-email">somchai.j@school.ac.th</div>
          </div>
          <div class="form-group mb-sm">
            <span class="text-muted" style="font-size: 0.8125rem;">เบอร์โทรศัพท์:</span>
            <div style="font-weight: 600;" id="profile-phone">081-234-5678</div>
          </div>
          <div class="form-group mb-0">
            <span class="text-muted" style="font-size: 0.8125rem;">ครูที่ปรึกษาประจำตัว:</span>
            <div style="font-weight: 600; color: var(--color-primary);" id="profile-advisor">ครูวิภาดา รักเรียน</div>
          </div>
        </div>

        <div class="card">
          <h3 class="card-title mb-sm">การตั้งค่าช่องทางแจ้งเตือน (FR-04)</h3>
          <label style="display: flex; align-items: center; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid var(--color-border-light); cursor: pointer;">
            <span>📧 แจ้งเตือนผ่านอีเมล (Email)</span>
            <input type="checkbox" checked style="width: 18px; height: 18px;">
          </label>
          <label style="display: flex; align-items: center; justify-content: space-between; padding: 8px 0; cursor: pointer;">
            <span>💬 แจ้งเตือนผ่าน LINE Official Account</span>
            <input type="checkbox" checked style="width: 18px; height: 18px;">
          </label>
        </div>

        <button type="button" class="btn btn-secondary btn-block mt-md" id="btn-logout-std" style="color: var(--color-danger);">
          🚪 ออกจากระบบ
        </button>
      </section>


      <!-- =====================================================================
           TEACHER VIEW T01: หน้าแรกครูที่ปรึกษา (WF-T01, FR-01, FR-03)
           ===================================================================== -->
      <section class="view-screen" id="view-teacher-home" aria-labelledby="teacher-home-title">
        <div class="d-flex justify-between align-center mb-md">
          <div>
            <span class="text-muted" style="font-size: 0.875rem;">พื้นที่ครูที่ปรึกษา</span>
            <h2 class="section-title" id="teacher-home-title" style="margin-bottom: 0;">สวัสดี ครูวิภาดา</h2>
          </div>
          <span class="badge badge-mode">คณิตศาสตร์</span>
        </div>

        <!-- Metric Badges Counter (WF-T01) with Modern Blue Accents -->
        <div class="grid-2-col mb-md" style="display: grid; grid-template-columns: 1fr 1fr; gap: 14px;">
          <div class="card text-center" style="margin-bottom: 0; background: linear-gradient(135deg, #FFFBEB 0%, #FEF3C7 100%); border: 1.5px solid #FDE68A; box-shadow: 0 4px 14px rgba(217, 119, 6, 0.12);">
            <div style="font-size: 1.9rem; font-weight: 700; color: #B45309;" id="t-count-pending">1</div>
            <div style="font-size: 0.8125rem; font-weight: 700; color: #92400E;">รอครูอนุมัติ</div>
          </div>
          <div class="card text-center" style="margin-bottom: 0; background: linear-gradient(135deg, #ECFDF5 0%, #D1FAE5 100%); border: 1.5px solid #A7F3D0; box-shadow: 0 4px 14px rgba(5, 150, 105, 0.12);">
            <div style="font-size: 1.9rem; font-weight: 700; color: #047857;" id="t-count-today">1</div>
            <div style="font-size: 0.8125rem; font-weight: 700; color: #065F46;">นัดหมายยืนยันแล้ว</div>
          </div>
        </div>

        <!-- Quick Action: จัดการเวลาว่าง -->
        <div class="mb-md">
          <button type="button" class="btn btn-outline-primary btn-block" id="btn-teacher-manage-slots">
            📅 ตั้งค่าช่วงเวลาว่างและเวลาพัก (FR-01)
          </button>
        </div>

        <!-- Pending Requests Section (คำขอรออนุมัติ) -->
        <div class="card">
          <div class="card-header">
            <h3 class="card-title">คำขอนัดหมายใหม่ที่รออนุมัติ</h3>
            <span class="badge badge-pending">ด่วน</span>
          </div>
          <div id="teacher-pending-list">
            <!-- Dynamically populated by app.js -->
          </div>
        </div>

        <!-- Upcoming Consultations for Teacher -->
        <div class="card">
          <div class="card-header">
            <h3 class="card-title">นัดหมายที่ยืนยันแล้ว</h3>
          </div>
          <div id="teacher-confirmed-list">
            <!-- Dynamically populated by app.js -->
          </div>
        </div>
      </section>


      <!-- =====================================================================
           TEACHER VIEW T02/T03: กำหนดช่วงเวลาว่างและเวลาพัก (WF-T03, FR-01)
           ===================================================================== -->
      <section class="view-screen" id="view-teacher-schedule" aria-labelledby="schedule-title">
        <h2 class="section-title" id="schedule-title">จัดการตารางเวลาว่าง (FR-01)</h2>
        <p class="section-desc">กำหนดวัน เวลาเปิดรับนัดหมาย ระยะเวลาต่อรอบ และช่วงเวลาพักของครู</p>

        <div class="card">
          <form id="form-teacher-schedule" action="process_form.php" method="POST" novalidate>
            <input type="hidden" name="form_type" value="schedule">
            <div class="form-group">
              <label class="form-label" for="schedule-day">เลือกวันประจำสัปดาห์ <span class="required-star">*</span></label>
              <select id="schedule-day" name="schedule_day" class="form-control">
                <option value="จันทร์">วันจันทร์</option>
                <option value="อังคาร">วันอังคาร</option>
                <option value="พุธ" selected>วันพุธ</option>
                <option value="พฤหัสบดี">วันพฤหัสบดี</option>
                <option value="ศุกร์">วันศุกร์</option>
              </select>
            </div>

            <div class="grid-2-col" style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px;">
              <div class="form-group">
                <label class="form-label" for="schedule-start-time">เวลาเริ่มงาน <span class="required-star">*</span></label>
                <input type="time" id="schedule-start-time" name="start_time" class="form-control" value="09:00" required>
              </div>
              <div class="form-group">
                <label class="form-label" for="schedule-end-time">เวลาสิ้นสุด <span class="required-star">*</span></label>
                <input type="time" id="schedule-end-time" name="end_time" class="form-control" value="16:00" required>
              </div>
            </div>
            <div class="error-message" id="error-schedule-hours"></div>

            <div class="form-group">
              <label class="form-label" for="schedule-slot-duration">ระยะเวลาต่อรอบ (นาที) <span class="required-star">*</span></label>
              <select id="schedule-slot-duration" name="slot_duration" class="form-control">
                <option value="20">20 นาที</option>
                <option value="30" selected>30 นาที (มาตรฐาน)</option>
                <option value="45">45 นาที</option>
                <option value="60">60 นาที (1 ชั่วโมง)</option>
              </select>
            </div>

            <div class="form-group">
              <label class="form-label">ช่วงเวลาพัก (ไม่เปิดรับนัด)</label>
              <div class="grid-2-col" style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px;">
                <input type="time" id="schedule-break-start" name="break_start" class="form-control" value="12:00">
                <input type="time" id="schedule-break-end" name="break_end" class="form-control" value="13:00">
              </div>
              <div class="error-message" id="error-schedule-break"></div>
            </div>

            <div class="form-group">
              <label class="form-label">ตัวอย่างคิวเวลาที่จะถูกสร้าง:</label>
              <div class="slot-grid" id="schedule-slots-preview">
                <!-- Preview slots -->
                <span class="slot-chip">09:00</span>
                <span class="slot-chip">09:30</span>
                <span class="slot-chip">10:00</span>
                <span class="slot-chip">10:30</span>
                <span class="slot-chip">11:00</span>
                <span class="slot-chip disabled">12:00 (พัก)</span>
                <span class="slot-chip">13:00</span>
                <span class="slot-chip">13:30</span>
                <span class="slot-chip">14:00</span>
                <span class="slot-chip">14:30</span>
                <span class="slot-chip">15:00</span>
                <span class="slot-chip">15:30</span>
              </div>
            </div>

            <button type="submit" class="btn btn-primary btn-block mt-md" id="btn-save-schedule">
              บันทึกตารางเวลาว่าง (จำลอง)
            </button>
          </form>
        </div>
      </section>


      <!-- =====================================================================
           ADMIN VIEW A01/A04: รายงานภาพรวมระบบ (WF-A01/A04, US-04, NFR-03)
           ===================================================================== -->
      <section class="view-screen" id="view-admin-dashboard" aria-labelledby="admin-title">
        <div class="d-flex justify-between align-center mb-md">
          <div>
            <span class="text-muted" style="font-size: 0.875rem;">ผู้ดูแลระบบ (Administrator)</span>
            <h2 class="section-title" id="admin-title" style="margin-bottom: 0;">ภาพรวมสถิตินัดหมาย</h2>
          </div>
          <span class="badge badge-mode">ปีการศึกษา 2026</span>
        </div>

        <div class="notice-box notice-warning mb-md">
          <span>⚠️ <strong>หลักการคุ้มครองข้อมูล (PDPA):</strong> หน้ารายงานนี้แสดงเฉพาะสถิติเชิงตัวเลขในภาพรวม <u>ห้ามและไม่เปิดเผย</u> เนื้อหาหรือประวัติการปรึกษารายบุคคล</span>
        </div>

        <!-- 4 Key Metric Cards (WF-A01) with Modern Blue Gradient Accents -->
        <div class="grid-2-col mb-md" style="display: grid; grid-template-columns: 1fr 1fr; gap: 14px;">
          <div class="card text-center" style="margin-bottom: 0; background: linear-gradient(135deg, #EFF6FF 0%, #DBEAFE 100%); border: 1.5px solid #BFDBFE;">
            <div style="font-size: 2.1rem; font-weight: 700; color: #1E40AF;" id="admin-stat-total">120</div>
            <div style="font-size: 0.8125rem; font-weight: 600; color: #1E3A8A;">นัดหมายทั้งหมด</div>
          </div>
          <div class="card text-center" style="margin-bottom: 0; background: linear-gradient(135deg, #ECFDF5 0%, #D1FAE5 100%); border: 1.5px solid #A7F3D0;">
            <div style="font-size: 2.1rem; font-weight: 700; color: #059669;" id="admin-stat-confirmed">85</div>
            <div style="font-size: 0.8125rem; font-weight: 600; color: #065F46;">ยืนยันแล้ว</div>
          </div>
          <div class="card text-center" style="margin-bottom: 0; background: linear-gradient(135deg, #FFFBEB 0%, #FEF3C7 100%); border: 1.5px solid #FDE68A;">
            <div style="font-size: 2.1rem; font-weight: 700; color: #D97706;" id="admin-stat-pending">20</div>
            <div style="font-size: 0.8125rem; font-weight: 600; color: #92400E;">รออนุมัติ</div>
          </div>
          <div class="card text-center" style="margin-bottom: 0; background: linear-gradient(135deg, #F0F9FF 0%, #E0F2FE 100%); border: 1.5px solid #BAE6FD;">
            <div style="font-size: 2.1rem; font-weight: 700; color: #0284C7;" id="admin-stat-completed">15</div>
            <div style="font-size: 0.8125rem; font-weight: 600; color: #075985;">เสร็จสิ้น</div>
          </div>
        </div>

        <!-- Visual Bar Chart Representation of Meeting Types -->
        <div class="card">
          <h3 class="card-title mb-sm">สัดส่วนรูปแบบการนัดหมาย (Online vs On-site)</h3>
          <div style="display: flex; height: 24px; border-radius: var(--radius-sm); overflow: hidden; margin-bottom: 8px;">
            <div style="width: 60%; background-color: var(--color-primary); display: flex; align-items: center; justify-content: center; color: white; font-size: 0.75rem; font-weight: 700;" title="On-site: 60%">On-site (72)</div>
            <div style="width: 40%; background-color: #0D9488; display: flex; align-items: center; justify-content: center; color: white; font-size: 0.75rem; font-weight: 700;" title="Online: 40%">Online (48)</div>
          </div>
          <div class="d-flex justify-between" style="font-size: 0.8125rem; color: var(--color-text-muted);">
            <span>🏛️ พบที่สถานศึกษา: 60%</span>
            <span>💻 ประชุมออนไลน์: 40%</span>
          </div>
        </div>

        <!-- Department Usage Breakdown -->
        <div class="card">
          <h3 class="card-title mb-sm">สถิติการเข้าพบแยกตามกลุ่มสาระการเรียนรู้</h3>
          <ul style="list-style: none; padding: 0;" id="admin-dept-list">
            <li class="d-flex justify-between align-center" style="padding: 8px 0; border-bottom: 1px solid var(--color-border-light);">
              <span>กลุ่มสาระการเรียนรู้คณิตศาสตร์</span>
              <span class="badge badge-mode">42 ครั้ง</span>
            </li>
            <li class="d-flex justify-between align-center" style="padding: 8px 0; border-bottom: 1px solid var(--color-border-light);">
              <span>กลุ่มงานแนะแนวการศึกษา</span>
              <span class="badge badge-mode">35 ครั้ง</span>
            </li>
            <li class="d-flex justify-between align-center" style="padding: 8px 0; border-bottom: 1px solid var(--color-border-light);">
              <span>กลุ่มสาระฯ วิทยาศาสตร์และเทคโนโลยี</span>
              <span class="badge badge-mode">28 ครั้ง</span>
            </li>
            <li class="d-flex justify-between align-center" style="padding: 8px 0;">
              <span>กลุ่มสาระฯ ภาษาต่างประเทศ</span>
              <span class="badge badge-mode">15 ครั้ง</span>
            </li>
          </ul>
        </div>
      </section>

    </div><!-- End app-content -->


    <!-- =========================================================================
         Bottom Navigation Bar (Design.md §4.2, §8.3)
         เปลี่ยนเมนูอัตโนมัติตามบทบาท (Student vs Teacher vs Admin)
         ========================================================================= -->
    <nav class="bottom-nav" id="bottom-nav" aria-label="เมนูหลัก">
      <!-- Injected dynamically by app.js based on active role -->
    </nav>

  </main><!-- End app-container -->


  <!-- =========================================================================
       MODAL 1: รายละเอียดนัดหมาย (Appointment Details Modal - WF-S07 / WF-T07)
       ========================================================================= -->
  <div class="modal-overlay" id="modal-apt-details" role="dialog" aria-modal="true" aria-labelledby="modal-apt-title">
    <div class="modal-sheet">
      <div class="modal-sheet-handle"></div>
      <div class="modal-sheet-header">
        <h3 class="modal-sheet-title" id="modal-apt-title">รายละเอียดการนัดหมาย</h3>
        <button type="button" class="modal-close-btn" data-close-modal="modal-apt-details" aria-label="ปิดหน้าต่าง">&times;</button>
      </div>

      <div class="modal-sheet-content" id="modal-apt-content">
        <!-- Content injected by app.js -->
      </div>
    </div>
  </div>


  <!-- =========================================================================
       MODAL 2: ครูพิจารณาคำขอ (Teacher Review Decision Modal - WF-T05, FR-03)
       ========================================================================= -->
  <div class="modal-overlay" id="modal-teacher-decision" role="dialog" aria-modal="true" aria-labelledby="decision-title">
    <div class="modal-sheet">
      <div class="modal-sheet-handle"></div>
      <div class="modal-sheet-header">
        <h3 class="modal-sheet-title" id="decision-title">พิจารณาคำขอนัดหมาย</h3>
        <button type="button" class="modal-close-btn" data-close-modal="modal-teacher-decision" aria-label="ปิด">&times;</button>
      </div>

      <div class="modal-sheet-content">
        <div id="decision-apt-summary" class="card" style="background-color: var(--color-bg); margin-bottom: 16px;">
          <!-- Summary injected by app.js -->
        </div>

        <!-- 3 Primary Action Buttons (FR-03) -->
        <div class="d-flex flex-column gap-sm mb-md" id="decision-action-buttons">
          <button type="button" class="btn btn-success btn-block" id="btn-decision-approve">
            ✓ ยืนยัน / อนุมัตินัดหมาย
          </button>
          <button type="button" class="btn btn-warning btn-block" id="btn-decision-reschedule-toggle">
            ↗ เสนอขอเลื่อนเวลานัด
          </button>
          <button type="button" class="btn btn-danger btn-block" id="btn-decision-reject-toggle">
            ✕ ปฏิเสธคำขอ
          </button>
        </div>

        <!-- Sub-form: สำหรับกรณีขอเลื่อนนัด -->
        <div id="subform-reschedule" style="display: none;" class="card">
          <h4 style="font-size: 0.9375rem; margin-bottom: 8px;">ระบุเวลาใหม่และเหตุผลที่ขอเลื่อน</h4>
          <div class="form-group">
            <label class="form-label" for="reschedule-new-time">วันเวลาใหม่ที่สะดวก <span class="required-star">*</span></label>
            <input type="text" id="reschedule-new-time" class="form-control" placeholder="เช่น วันศุกร์ที่ 20 พ.ย. เวลา 15:00 น.">
            <div class="error-message" id="error-reschedule-time"></div>
          </div>
          <div class="form-group">
            <label class="form-label" for="reschedule-reason">เหตุผลที่ขอเลื่อนนัด <span class="required-star">*</span></label>
            <textarea id="reschedule-reason" class="form-control" placeholder="ระบุเหตุผล เช่น ติดประชุมฝ่ายวิชาการ..."></textarea>
            <div class="error-message" id="error-reschedule-reason"></div>
          </div>
          <div class="d-flex gap-sm">
            <button type="button" class="btn btn-secondary btn-sm" id="btn-cancel-reschedule">ยกเลิก</button>
            <button type="button" class="btn btn-warning btn-sm" id="btn-submit-reschedule">ยืนยันส่งข้อเสนอเลื่อนนัด</button>
          </div>
        </div>

        <!-- Sub-form: สำหรับกรณีปฏิเสธ -->
        <div id="subform-reject" style="display: none;" class="card">
          <h4 style="font-size: 0.9375rem; margin-bottom: 8px; color: var(--color-danger);">ระบุเหตุผลในการปฏิเสธ</h4>
          <div class="form-group">
            <label class="form-label" for="reject-reason">เหตุผลในการปฏิเสธ <span class="required-star">*</span></label>
            <textarea id="reject-reason" class="form-control" placeholder="ระบุเหตุผล เช่น ครูติดภารกิจราชการนอกสถานที่ หรือแนะนำให้ปรึกษาครูแนะแนวโดยตรง..."></textarea>
            <div class="error-message" id="error-reject-reason"></div>
          </div>
          <div class="d-flex gap-sm">
            <button type="button" class="btn btn-secondary btn-sm" id="btn-cancel-reject">ยกเลิก</button>
            <button type="button" class="btn btn-danger btn-sm" id="btn-submit-reject">ยืนยันปฏิเสธคำขอ</button>
          </div>
        </div>
      </div>
    </div>
  </div>


  <!-- =========================================================================
       MODAL 3: จำลองหน้าต่างวิดีโอคอลออนไลน์ (Online Video Meeting Simulator - FR-06)
       ========================================================================= -->
  <div class="modal-overlay" id="modal-video-meeting" role="dialog" aria-modal="true" aria-labelledby="video-modal-title">
    <div class="modal-sheet" style="max-width: 600px;">
      <div class="modal-sheet-handle"></div>
      <div class="modal-sheet-header">
        <h3 class="modal-sheet-title" id="video-modal-title">ห้องประชุมออนไลน์ (จำลอง)</h3>
        <button type="button" class="modal-close-btn" data-close-modal="modal-video-meeting" aria-label="ปิด">&times;</button>
      </div>

      <div class="modal-sheet-content text-center">
        <!-- Video screen preview box -->
        <div style="background-color: #0F172A; color: #FFFFFF; border-radius: var(--radius-md); padding: 40px 16px; margin-bottom: 16px; position: relative;">
          <div style="font-size: 3.5rem; margin-bottom: 8px;">📹</div>
          <div style="font-weight: 700; font-size: 1.125rem;" id="video-meeting-subject">การปรึกษาครูที่ปรึกษาออนไลน์</div>
          <div style="font-size: 0.8125rem; opacity: 0.8; margin-top: 4px;" id="video-meeting-participants">ผู้เข้าร่วม: นายสมชาย ใจดี และ ครูวิภาดา รักเรียน</div>
          
          <div style="margin-top: 24px; display: inline-flex; gap: 12px;">
            <button type="button" class="icon-btn" style="background: rgba(255,255,255,0.2); color: white;" title="เปิด/ปิดไมค์">🎙️</button>
            <button type="button" class="icon-btn" style="background: rgba(255,255,255,0.2); color: white;" title="เปิด/ปิดกล้อง">📷</button>
            <button type="button" class="icon-btn" style="background: rgba(255,255,255,0.2); color: white;" title="แชร์หน้าจอ">🖥️</button>
          </div>
        </div>

        <div class="notice-box notice-info text-left">
          <span>ℹ️ <strong>FR-06 Integration:</strong> เมื่อครูอนุมัตินัดหมายแบบ Online ระบบจะสร้าง Meeting Link อัตโนมัติและแสดงปุ่มเข้าประชุมสำหรับคู่กรณีเท่านั้น</span>
        </div>

        <button type="button" class="btn btn-danger btn-block mt-md" data-close-modal="modal-video-meeting">
          ออกจากห้องประชุม
        </button>
      </div>
    </div>
  </div>


  <!-- =========================================================================
       MODAL 4: บันทึกสรุปผลการให้คำปรึกษา (Consultation Summary Modal - FR-05)
       ========================================================================= -->
  <div class="modal-overlay" id="modal-summary-note" role="dialog" aria-modal="true" aria-labelledby="note-modal-title">
    <div class="modal-sheet">
      <div class="modal-sheet-handle"></div>
      <div class="modal-sheet-header">
        <h3 class="modal-sheet-title" id="note-modal-title">บันทึกสรุปผลการปรึกษา (FR-05)</h3>
        <button type="button" class="modal-close-btn" data-close-modal="modal-summary-note" aria-label="ปิด">&times;</button>
      </div>

      <div class="modal-sheet-content">
        <form id="form-summary-notes" action="process_form.php" method="POST" novalidate>
          <input type="hidden" name="form_type" value="summary">
          <input type="hidden" id="summary-apt-id" name="appointment_id" value="">
          
          <div class="form-group">
            <label class="form-label" for="input-summary-content">
              ข้อคิดเห็น / แนวทางติดตามผล <span class="required-star">*</span>
            </label>
            <textarea id="input-summary-content" name="summary_notes" class="form-control" placeholder="บันทึกข้อตกลงร่วมกัน หรือแนวทางการช่วยเหลือเพื่อใช้ติดตามผลในการพบครั้งถัดไป..." required minlength="5"></textarea>
            <div class="error-message" id="error-summary-notes"></div>
          </div>

          <div class="notice-box notice-warning">
            <span>⚠️ <strong>ข้อกำหนดจำลอง:</strong> ข้อมูลนี้จะถูกบันทึกในหน่วยความจำชั่วคราวของเบราว์เซอร์ และยังไม่มีการบันทึกลงฐานข้อมูลจริง</span>
          </div>

          <div class="d-flex gap-sm mt-md">
            <button type="button" class="btn btn-secondary btn-block" data-close-modal="modal-summary-note">ยกเลิก</button>
            <button type="submit" class="btn btn-primary btn-block">บันทึกสรุปผล (จำลอง)</button>
          </div>
        </form>
      </div>
    </div>
  </div>


  <!-- Floating Toast Notification Container (ui-helpers.js) -->
  <div id="toast-container" aria-live="polite"></div>

  <!-- JavaScript Files -->
  <script src="js/mock-data.js"></script>
  <script src="js/validation.js"></script>
  <script src="js/ui-helpers.js"></script>
  <script src="js/app.js"></script>
</body>
</html>
