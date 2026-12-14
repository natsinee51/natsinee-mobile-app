/**
 * validation.js
 * จัดการตรวจสอบความถูกต้องของฟอร์ม (Form Validation) แบบ Client-side
 * มีการแสดงผลข้อความแจ้งเตือนความผิดพลาด (Inline Error) ใต้ช่องกรอกทันที
 * ตามมาตรฐาน Design.md §8.3, §8.5 และ NFR-02
 */

const FormValidator = {
  /**
   * แสดงข้อความ Error ใต้ช่องกรอก และไฮไลต์ขอบสีแดง
   */
  showError(inputOrId, message) {
    const el = typeof inputOrId === 'string' ? document.getElementById(inputOrId) : inputOrId;
    if (!el) return;

    el.classList.add('input-error');
    el.setAttribute('aria-invalid', 'true');

    // ค้นหากล่องแสดงข้อความผิดพลาดที่เกี่ยวข้อง
    const errorContainer = el.closest('.form-group')?.querySelector('.error-message') ||
      el.parentElement.querySelector('.error-message');

    if (errorContainer) {
      errorContainer.textContent = message;
      errorContainer.style.display = 'block';
      errorContainer.setAttribute('role', 'alert');
    }
  },

  /**
   * ลบการแจ้งเตือนข้อผิดพลาด
   */
  clearError(inputOrId) {
    const el = typeof inputOrId === 'string' ? document.getElementById(inputOrId) : inputOrId;
    if (!el) return;

    el.classList.remove('input-error');
    el.removeAttribute('aria-invalid');

    const errorContainer = el.closest('.form-group')?.querySelector('.error-message') ||
      el.parentElement.querySelector('.error-message');

    if (errorContainer) {
      errorContainer.textContent = '';
      errorContainer.style.display = 'none';
    }
  },

  /**
   * ลบข้อความผิดพลาดทั้งหมดในฟอร์ม
   */
  clearAllErrors(containerEl) {
    if (!containerEl) return;
    const inputs = containerEl.querySelectorAll('.input-error');
    inputs.forEach(input => {
      input.classList.remove('input-error');
      input.removeAttribute('aria-invalid');
    });

    const errorMessages = containerEl.querySelectorAll('.error-message');
    errorMessages.forEach(msg => {
      msg.textContent = '';
      msg.style.display = 'none';
    });
  },

  /**
   * ตรวจสอบฟอร์มจองคิวพบครูที่ปรึกษา (WF-S03/S04, FR-02)
   */
  validateBookingForm(formData) {
    const errors = {};

    if (!formData.teacherId) {
      errors.teacherId = "กรุณาเลือกครูที่ปรึกษาที่ต้องการเข้าพบ";
    }

    if (!formData.date) {
      errors.date = "กรุณาเลือกวันที่ต้องการนัดหมาย";
    }

    if (!formData.slot) {
      errors.slot = "กรุณาเลือกช่วงเวลาที่ต้องการจอง";
    }

    if (!formData.meetingType) {
      errors.meetingType = "กรุณาเลือกรูปแบบการพบ (Online หรือ On-site)";
    }

    if (!formData.topic || formData.topic.trim().length === 0) {
      errors.topic = "กรุณาระบุหัวข้อที่ต้องการปรึกษา (ห้ามเว้นว่าง)";
    } else if (formData.topic.trim().length < 5) {
      errors.topic = "กรุณาระบุหัวข้ออย่างน้อย 5 ตัวอักษร เพื่อให้ครูเตรียมข้อมูลได้ถูกต้อง";
    }

    return {
      isValid: Object.keys(errors).length === 0,
      errors
    };
  },

  /**
   * ตรวจสอบฟอร์มการตัดสินใจของครู (อนุมัติ, ปฏิเสธ, เลื่อนนัด - WF-T05, FR-03)
   */
  validateTeacherDecision(decision, data) {
    const errors = {};

    if (decision === 'reject') {
      if (!data.reason || data.reason.trim().length === 0) {
        errors.reason = "กรุณาระบุเหตุผลในการปฏิเสธคำขอ เพื่อแจ้งให้นักเรียนทราบ";
      } else if (data.reason.trim().length < 5) {
        errors.reason = "กรุณาระบุเหตุผลอย่างน้อย 5 ตัวอักษร";
      }
    }

    if (decision === 'reschedule') {
      if (!data.newTime || data.newTime.trim().length === 0) {
        errors.newTime = "กรุณาระบุวันเวลาใหม่ที่สะดวกให้คำปรึกษา";
      }
      if (!data.reason || data.reason.trim().length === 0) {
        errors.reason = "กรุณาระบุเหตุผลที่ขอเลื่อนเวลานัดหมาย";
      }
    }

    return {
      isValid: Object.keys(errors).length === 0,
      errors
    };
  },

  /**
   * ตรวจสอบฟอร์มบันทึกสรุปผลการปรึกษา (WF-S09, WF-T08, FR-05)
   */
  validateSummaryNotes(notes) {
    const errors = {};
    if (!notes || notes.trim().length === 0) {
      errors.notes = "กรุณาระบุความคิดเห็นหรือข้อสรุปการปรึกษา";
    } else if (notes.trim().length < 5) {
      errors.notes = "ข้อความสรุปสั้นเกินไป กรุณาระบุรายละเอียดเพิ่มเติม";
    }
    return {
      isValid: Object.keys(errors).length === 0,
      errors
    };
  },

  /**
   * ตรวจสอบฟอร์มตั้งเวลาว่างของครู (WF-T03, FR-01)
   */
  validateScheduleSettings(settings) {
    const errors = {};

    if (!settings.startTime || !settings.endTime) {
      errors.hours = "กรุณาระบุเวลาเริ่มและเวลาสิ้นสุด";
    } else if (settings.startTime >= settings.endTime) {
      errors.hours = "เวลาเริ่มต้นต้องมาก่อนเวลาสิ้นสุดเสมอ";
    }

    if (settings.breakStart && settings.breakEnd) {
      if (settings.breakStart >= settings.breakEnd) {
        errors.breakTime = "เวลาเริ่มพักต้องมาก่อนเวลาสิ้นสุดการพัก";
      }
      if (settings.breakStart < settings.startTime || settings.breakEnd > settings.endTime) {
        errors.breakTime = "ช่วงเวลาพักต้องอยู่ภายในกรอบเวลาทำงาน";
      }
    }

    return {
      isValid: Object.keys(errors).length === 0,
      errors
    };
  }
};
