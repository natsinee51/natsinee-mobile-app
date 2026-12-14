# ระบบนัดหมายครูที่ปรึกษา (Advisor Appointment System)

เว็บแอปพลิเคชันแบบ Mobile-First สำหรับจัดการการนัดหมายระหว่างนักเรียน/นักศึกษา และครูที่ปรึกษา ออกแบบและพัฒนาตามเอกสาร `docs/Natsinee-Requirements.md` และ `docs/Natsinee-Design.md`

> **หมายเหตุสำคัญ:** โปรเจกต์นี้เป็น **ต้นแบบ Frontend + ตัวตรวจสอบฟอร์มฝั่ง Server ด้วย PHP** โดยข้อมูลในโหมดจำลองจะถูกจัดเก็บบนเบราว์เซอร์ (`localStorage`) และไฟล์ `process_form.php` ทำหน้าที่รับและตรวจสอบข้อมูล `POST` เท่านั้น **ยังไม่มีการเชื่อมต่อฐานข้อมูลจริง (MySQL)**

---

## ความสามารถหลักของระบบ (Features)

ระบบรองรับการใช้งาน 3 บทบาทหลัก โดยสามารถสลับบทบาททดสอบได้ทันทีจากแถบควบคุมด้านบน (Demo Control Bar) หรือหน้าเข้าสู่ระบบ:

### 1. นักเรียน / นักศึกษา (Student)
- **หน้าแรก (`view-student-home`)**: แสดงข้อมูลครูที่ปรึกษาประจำตัว นัดหมายถัดไป และเมนูลัด
- **ค้นหาครูที่ปรึกษา (`view-student-search`)**: ค้นหารายชื่อครูที่ปรึกษาและดูวัน-เวลาที่เปิดรับนัด
- **จองคิวเข้าพบครู (`view-student-booking` & `view-student-result`)**: เลือกวันที่ ช่วงเวลา รูปแบบการพบ (`On-site` / `Online`) และระบุหัวข้อการปรึกษา พร้อมตรวจสอบข้อมูลก่อนส่ง
- **ติดตามสถานะนัดหมาย (`view-student-appointments`)**: ดูรายการนัดหมายตามสถานะ (รออนุมัติ, ยืนยันแล้ว, เสนอเลื่อนนัด, ปฏิเสธ, เสร็จสิ้น) รวมถึงรายละเอียดการประชุมออนไลน์
- **ประวัติและสรุปผลการปรึกษา (`view-consultation-history`)**: ดูประวัติการเข้าพบและบันทึกสรุปข้อตกลงหลังการปรึกษา
- **การแจ้งเตือนและโปรไฟล์ (`view-notifications`, `view-student-profile`)**: ตรวจสอบแจ้งเตือนและข้อมูลผู้ใช้งานจำลอง

### 2. ครูที่ปรึกษา (Advisor)
- **แดชบอร์ดครู (`view-teacher-home`)**: ดูรายการคำขอนัดหมายที่รออนุมัติและตารางนัดหมาย
- **พิจารณาคำขอนัดหมาย (`modal-teacher-decision`)**: กดอนุมัติ (สร้างลิงก์ประชุมอัตโนมัติสำหรับนัดแบบ Online ในโหมดจำลอง), ปฏิเสธ หรือเสนอขอเลื่อนนัดพร้อมระบุเหตุผล
- **จัดการตารางเวลาว่าง (`view-teacher-schedule`)**: กำหนดวันประจำสัปดาห์ เวลาเริ่ม-สิ้นสุด ระยะเวลาต่อรอบ (20, 30, 45, 60 นาที) และช่วงเวลาพัก
- **บันทึกสรุปผลการปรึกษา (`modal-summary-note`)**: บันทึกข้อคิดเห็นและแนวทางติดตามผลหลังจบการนัดหมาย

### 3. ผู้ดูแลระบบ (Administrator)
- **ภาพรวมระบบ (`view-admin-dashboard`)**: ดูสถิติภาพรวมจำนวนการนัดหมาย แยกตามสถานะ รูปแบบการพบ (Online/On-site) และกลุ่มสาระฯ/หน่วยงาน

### เครื่องมือช่วยทดสอบ (Demo Controls)
- **สลับบทบาททันที**: นักเรียน / ครูที่ปรึกษา / ผู้ดูแลระบบ
- **สลับมุมมองหน้าจอ**: กรอบจำลองมือถือ (`Mobile Frame`) และแบบเต็มจอ (`Full Screen`)
- **รีเซ็ตข้อมูลจำลอง**: คืนค่า `localStorage` (`advisor_appointment_mock_state_v1`) กลับสู่ค่าเริ่มต้น

---

## โครงสร้างไฟล์ (Project Structure)

```text
mobile-app-natsinee/
├── index.html                  # หน้าหลักโหมด Frontend Prototype (ทำงานด้วย Mock Data + localStorage)
├── index.php                   # หน้าหลักโหมดเชื่อมต่อฟอร์มส่งข้อมูลไปยัง process_form.php
├── process_form.php            # ตัวรับและตรวจสอบข้อมูลฟอร์มฝั่ง Server (Vanilla PHP)
├── css/
│   ├── style.css               # Design tokens, โทนสี, layout หลัก และ typography
│   ├── components.css          # สไตล์ของ cards, buttons, badges, forms, modals และ toast
│   └── responsive.css          # กฎ Responsive (Smartphone < 640px, Tablet >= 640px, Desktop >= 1024px)
├── js/
│   ├── mock-data.js            # ข้อมูลจำลอง (users, teachers, appointments, notifications, adminStats)
│   ├── validation.js           # ตรวจสอบความถูกต้องของฟอร์มฝั่ง Client-side
│   ├── ui-helpers.js           # จัดการ Toast notifications, Modals และ Status badges
│   └── app.js                  # SPA Router, View renderers, State management และ Event handlers
├── docs/
│   ├── Natsinee-Requirements.md # เอกสารข้อกำหนดระบบ (Requirements Document)
│   └── Natsinee-Design.md       # เอกสารวิเคราะห์และออกแบบระบบ (UX/UI, Wireframes, Flows)
└── README.md                   # เอกสารแนะนำโปรเจกต์
```

---

## เทคโนโลยีที่ใช้ (Tech Stack)

- **Frontend:** HTML5, CSS3 (Mobile-First Responsive Design), Vanilla JavaScript (ES6+)
- **Typography:** Google Fonts (`Noto Sans Thai`)
- **Backend Form Validation:** Vanilla PHP (`declare(strict_types=1)`, ใช้ `mb_strlen` และ `htmlspecialchars` สำหรับป้องกัน XSS)
- **Client-side Persistence:** Browser `localStorage` (สำหรับจำลองข้อมูลในฝั่ง Frontend)

---

## วิธีการติดตั้งและใช้งาน (Getting Started)

### วิธีที่ 1: รันผ่าน XAMPP (แนะนำ — รองรับทั้ง `index.php` และ `process_form.php`)
1. วางโฟลเดอร์โปรเจกต์ไว้ที่ `C:\xampp\htdocs\mobile-app-natsinee`
2. เปิด **XAMPP Control Panel** แล้วกด **Start** ที่บริการ **Apache**
3. เปิดเว็บเบราว์เซอร์และเข้าไปที่:
   - โหมด PHP Form Validation: `http://localhost/mobile-app-natsinee/index.php`
   - โหมดจำลอง Frontend ล้วน: `http://localhost/mobile-app-natsinee/index.html`

> **หมายเหตุสำหรับ PHP:** ตรวจสอบให้แน่ใจว่า PHP เปิดใช้งาน extension `mbstring` (เปิดใช้งานเป็นค่าเริ่มต้นใน XAMPP) เนื่องจาก `process_form.php` ใช้ฟังก์ชัน `mb_strlen()` สำหรับนับความยาวข้อความภาษาไทย

### วิธีที่ 2: เปิดใช้งานเฉพาะฝั่ง Frontend (Static HTML)
- สามารถเปิดไฟล์ `index.html` ผ่าน Live Server หรือเบราว์เซอร์ได้โดยตรง โดยการส่งฟอร์มจะทำงานในโหมดจำลองผ่าน `localStorage` แทนการส่งไปที่ `process_form.php`

---

## การตรวจสอบข้อมูลฝั่ง PHP (`process_form.php`)

เมื่อใช้งานผ่าน `index.php` ฟอร์มต่อไปนี้จะส่งข้อมูลแบบ `HTTP POST` ไปยัง `process_form.php` เพื่อตรวจสอบความถูกต้องฝั่ง Server:
- `form_type=login`: ตรวจสอบรหัสผู้ใช้งาน/อีเมล, รหัสผ่าน (ขั้นต่ำ 4 ตัวอักษร) และบทบาท (`student`, `advisor`, `admin`)
- `form_type=booking`: ตรวจสอบรหัสครู, วันที่ (`YYYY-MM-DD`), ช่วงเวลา (`HH:MM`), รูปแบบการพบ (`onsite`, `online`) และหัวข้อปรึกษา (5–200 ตัวอักษร)
- `form_type=schedule`: ตรวจสอบวันประจำสัปดาห์, เวลาเริ่ม-สิ้นสุด, ระยะเวลาต่อรอบ (`20`, `30`, `45`, `60` นาที) และช่วงเวลาพัก
- `form_type=summary`: ตรวจสอบรหัสนัดหมายและข้อความสรุปผล (5–1,000 ตัวอักษร)

---

## เอกสารอ้างอิง

- [ข้อกำหนดระบบ (Natsinee-Requirements.md)](docs/Natsinee-Requirements.md)
- [เอกสารออกแบบระบบ (Natsinee-Design.md)](docs/Natsinee-Design.md)
