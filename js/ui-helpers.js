/**
 * ui-helpers.js
 * ยูทิลิตี้สำหรับ UI Component: Toast Notifications, Modals, Status Badges, และข้อความเตือนจำลอง
 * ออกแบบตามข้อกำหนด Design.md §8.1, §8.3, §8.4 และข้อกำหนดห้ามแสดงว่าบันทึกลง DB จริง
 */

const UIHelpers = {
  /**
   * แสดง Toast Notification ที่ระบุชัดเจนเสมอว่าเป็นการจำลอง (Simulation)
   * ตามข้อกำหนด "ห้ามสร้างฟังก์ชันที่แสดงว่าบันทึกข้อมูลสำเร็จจริงหากยังไม่มี Backend"
   */
  showToast(title, message, type = 'info', duration = 4000) {
    const toastContainer = document.getElementById('toast-container');
    if (!toastContainer) return;

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.setAttribute('role', 'alert');

    // ไอคอนตามประเภท
    let iconSvg = '';
    if (type === 'success') {
      iconSvg = `<svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd"/></svg>`;
    } else if (type === 'warning') {
      iconSvg = `<svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clip-rule="evenodd"/></svg>`;
    } else if (type === 'danger') {
      iconSvg = `<svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clip-rule="evenodd"/></svg>`;
    } else {
      iconSvg = `<svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clip-rule="evenodd"/></svg>`;
    }

    toast.innerHTML = `
      <div class="toast-icon">${iconSvg}</div>
      <div class="toast-body">
        <div class="toast-title">${title}</div>
        <div class="toast-message">${message}</div>
        <div class="toast-badge-sim">โหมดจำลอง Frontend (ยังไม่มี Backend/DB)</div>
      </div>
      <button class="toast-close" aria-label="ปิดการแจ้งเตือน">&times;</button>
    `;

    toast.querySelector('.toast-close').addEventListener('click', () => {
      toast.classList.add('fade-out');
      setTimeout(() => toast.remove(), 250);
    });

    toastContainer.appendChild(toast);

    setTimeout(() => {
      if (toast.parentElement) {
        toast.classList.add('fade-out');
        setTimeout(() => toast.remove(), 250);
      }
    }, duration);
  },

  /**
   * สร้างป้ายแสดงสถานะ (Status Badge) พร้อมข้อความและสัญลักษณ์ (ไม่พึ่งสีเพียงอย่างเดียว)
   */
  getStatusBadgeHtml(status) {
    switch (status) {
      case 'pending':
        return `<span class="badge badge-pending"><span class="pulse-indicator pulse-indicator-pending" aria-hidden="true"></span><span class="badge-icon" aria-hidden="true">⏳</span> รอครูยืนยัน</span>`;
      case 'confirmed':
        return `<span class="badge badge-confirmed"><span class="pulse-indicator pulse-indicator-success" aria-hidden="true"></span><span class="badge-icon" aria-hidden="true">✓</span> ยืนยันแล้ว</span>`;
      case 'rejected':
        return `<span class="badge badge-rejected"><span class="badge-icon" aria-hidden="true">✕</span> ปฏิเสธ</span>`;
      case 'rescheduled':
        return `<span class="badge badge-rescheduled"><span class="badge-icon" aria-hidden="true">↗</span> เสนอเลื่อนนัด</span>`;
      case 'completed':
        return `<span class="badge badge-completed"><span class="badge-icon" aria-hidden="true">✔</span> เสร็จสิ้น</span>`;
      default:
        return `<span class="badge badge-default">${status}</span>`;
    }
  },

  /**
   * เปิด Modal Dialog / Bottom Sheet
   */
  openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (!modal) return;
    modal.classList.add('active');
    document.body.classList.add('modal-open');
    const firstFocusable = modal.querySelector('button, [href], input, select, textarea');
    if (firstFocusable) {
      setTimeout(() => firstFocusable.focus(), 100);
    }
  },

  /**
   * ปิด Modal Dialog
   */
  closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (!modal) return;
    modal.classList.remove('active');
    document.body.classList.remove('modal-open');
  },

  /**
   * แปลงวันที่ภาษาไทยแบบย่อ
   */
  formatThaiDate(dateStr) {
    if (!dateStr) return '';
    const parts = dateStr.split('-');
    if (parts.length !== 3) return dateStr;
    const year = parseInt(parts[0], 10);
    const month = parseInt(parts[1], 10);
    const day = parseInt(parts[2], 10);

    const monthNames = [
      '', 'ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.',
      'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'
    ];

    return `${day} ${monthNames[month]} ${year}`;
  }
};
