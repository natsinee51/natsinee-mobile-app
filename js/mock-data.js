/**
 * mock-data.js
 * ข้อมูลจำลอง (Mock Data) สำหรับระบบนัดหมายครูที่ปรึกษา
 * ใช้จำลองฐานข้อมูลในหน่วยความจำ (Client-side In-Memory Storage / LocalStorage)
 * *ข้อกำหนดสำคัญ:* ข้อมูลนี้ใช้เพื่อการจำลองระบบ Frontend เท่านั้น ไม่มีการบันทึกลงฐานข้อมูลจริง
 */

const STORAGE_KEY = 'advisor_appointment_mock_state_v1';

const defaultMockData = {
  // บัญชีผู้ใช้งานระบบจำลอง 3 บทบาท
  users: {
    student: {
      id: "std_01",
      studentId: "65010042",
      name: "นายสมชาย ใจดี",
      role: "student",
      roleName: "นักเรียน / นักศึกษา",
      grade: "ชั้นมัธยมศึกษาปีที่ 6/1",
      email: "somchai.j@school.ac.th",
      phone: "081-234-5678",
      advisorId: "adv_01",
      advisorName: "ครูวิภาดา รักเรียน"
    },
    advisor: {
      id: "adv_01",
      teacherId: "T-1089",
      name: "ครูวิภาดา รักเรียน",
      role: "advisor",
      roleName: "ครูที่ปรึกษา",
      department: "กลุ่มสาระการเรียนรู้คณิตศาสตร์",
      advisoryClass: "ครูที่ปรึกษาประจำชั้น ม.6/1",
      email: "viphada.r@school.ac.th",
      phone: "089-876-5432",
      officeLocation: "ห้องพักครูวิชาการ อาคาร 2 ชั้น 3",
      workDays: ["จันทร์", "อังคาร", "พฤหัสบดี", "ศุกร์"],
      workHours: "09:00 - 16:00",
      slotDuration: 30,
      breakTime: "12:00 - 13:00"
    },
    admin: {
      id: "adm_01",
      name: "อาจารย์กานดา ธนากร",
      role: "admin",
      roleName: "ผู้ดูแลระบบ",
      department: "ฝ่ายวิชาการและกิจการนักเรียน",
      email: "admin.kanda@school.ac.th"
    }
  },

  // รายชื่อครูที่ปรึกษาทั้งหมดสำหรับค้นหา (WF-S02)
  teachers: [
    {
      id: "adv_01",
      name: "ครูวิภาดา รักเรียน",
      title: "ครูชำนาญการพิเศษ",
      department: "กลุ่มสาระการเรียนรู้คณิตศาสตร์",
      advisoryClass: "ที่ปรึกษาประจำชั้น ม.6/1 (ครูของฉัน)",
      isMyAdvisor: true,
      officeLocation: "ห้องพักครูวิชาการ อาคาร 2 ชั้น 3",
      avatarBg: "#1D4ED8",
      avatarText: "วิ",
      availableDays: ["พุธ 18 พ.ย.", "พฤหัสบดี 19 พ.ย.", "ศุกร์ 20 พ.ย."],
      availableSlotsToday: 3,
      tags: ["วางแผนการเรียน", "คณิตศาสตร์", "สอบเข้ามหาวิทยาลัย"]
    },
    {
      id: "adv_02",
      name: "ครูกมล วิทยากร",
      title: "ครูชำนาญการ",
      department: "กลุ่มสาระการเรียนรู้วิทยาศาสตร์และเทคโนโลยี",
      advisoryClass: "ที่ปรึกษาประจำชั้น ม.5/2",
      isMyAdvisor: false,
      officeLocation: "ห้องปฏิบัติการคอมพิวเตอร์ อาคาร 3 ชั้น 1",
      avatarBg: "#0D9488",
      avatarText: "กม",
      availableDays: ["พฤหัสบดี 19 พ.ย.", "ศุกร์ 20 พ.ย."],
      availableSlotsToday: 2,
      tags: ["โครงงานคอมพิวเตอร์", "วิทยาศาสตร์", "AI / Coding"]
    },
    {
      id: "adv_03",
      name: "ครูอารีญา เมตตาจิต",
      title: "ครูแนะแนวและจิตวิทยา",
      department: "กลุ่มงานแนะแนวการศึกษา",
      advisoryClass: "หัวหน้างานแนะแนว",
      isMyAdvisor: false,
      officeLocation: "ศูนย์แนะแนวเพื่อการศึกษา อาคาร 1 ชั้น 2",
      avatarBg: "#7C3AED",
      avatarText: "อา",
      availableDays: ["พุธ 18 พ.ย.", "ศุกร์ 20 พ.ย."],
      availableSlotsToday: 4,
      tags: ["ทุนการศึกษา", "สุขภาพจิตและการปรับตัว", "ยื่นพอร์ต"]
    },
    {
      id: "adv_04",
      name: "ครูประดิษฐ์ ช่างคิด",
      title: "ครูชำนาญการ",
      department: "กลุ่มสาระการเรียนรู้ศิลปะและการออกแบบ",
      advisoryClass: "ที่ปรึกษาประจำชั้น ม.4/3",
      officeLocation: "สตูดิโอศิลปกรรม อาคาร 4",
      avatarBg: "#EA580C",
      avatarText: "ปด",
      availableDays: ["ศุกร์ 20 พ.ย."],
      availableSlotsToday: 1,
      tags: ["Portfolio สถาปัตย์/ศิลปกรรม", "กิจกรรมสร้างสรรค์"]
    }
  ],

  // ตัวอย่างตารางวันและรอบเวลาว่างจำลอง
  dateSlotsMap: {
    "adv_01": {
      "2026-11-18": [
        { time: "09:00", available: true },
        { time: "09:30", available: true },
        { time: "10:00", available: false, bookedReason: "มีนัดแล้ว" },
        { time: "10:30", available: true },
        { time: "13:00", available: true },
        { time: "13:30", available: false, bookedReason: "มีนัดแล้ว" },
        { time: "14:00", available: true },
        { time: "14:30", available: true }
      ],
      "2026-11-19": [
        { time: "09:00", available: true },
        { time: "09:30", available: true },
        { time: "10:00", available: true },
        { time: "10:30", available: true },
        { time: "13:00", available: false, bookedReason: "ช่วงเวลาพัก/ติดสอน" },
        { time: "13:30", available: true },
        { time: "14:00", available: true }
      ],
      "2026-11-20": [
        { time: "10:00", available: true },
        { time: "10:30", available: true },
        { time: "13:30", available: true },
        { time: "14:00", available: true }
      ]
    },
    "adv_02": {
      "2026-11-19": [
        { time: "13:30", available: true },
        { time: "14:00", available: true },
        { time: "14:30", available: false, bookedReason: "มีนัดแล้ว" }
      ],
      "2026-11-20": [
        { time: "09:30", available: true },
        { time: "10:00", available: true }
      ]
    },
    "adv_03": {
      "2026-11-18": [
        { time: "09:00", available: true },
        { time: "10:30", available: true },
        { time: "13:00", available: true },
        { time: "14:00", available: true }
      ],
      "2026-11-20": [
        { time: "10:00", available: true },
        { time: "11:00", available: true }
      ]
    }
  },

  // รายการนัดหมายจำลอง (รองรับทุกสถานะตาม Design.md §3.3)
  appointments: [
    {
      id: "APT-2026-001",
      studentId: "std_01",
      studentName: "นายสมชาย ใจดี",
      studentClass: "ม.6/1",
      teacherId: "adv_01",
      teacherName: "ครูวิภาดา รักเรียน",
      department: "คณิตศาสตร์ / ครูที่ปรึกษา ม.6/1",
      date: "2026-11-18",
      dateLabel: "พุธที่ 18 พ.ย. 2026",
      time: "10:00 - 10:30",
      slot: "10:00",
      meetingType: "online", // 'online' หรือ 'onsite'
      status: "confirmed", // 'pending', 'confirmed', 'rejected', 'rescheduled', 'completed'
      topic: "ปรึกษาเรื่องแผนการเรียนต่อคณะวิศวกรรมศาสตร์ และการยื่นแฟ้มสะสมผลงานรอบ Portfolio",
      location: "Google Meet",
      meetUrl: "https://meet.google.com/xyz-qwer-abc",
      createdAt: "15 พ.ย. 2026 09:30",
      isOnlineLinkGenerated: true,
      studentNotes: "",
      teacherNotes: ""
    },
    {
      id: "APT-2026-002",
      studentId: "std_01",
      studentName: "นายสมชาย ใจดี",
      studentClass: "ม.6/1",
      teacherId: "adv_02",
      teacherName: "ครูกมล วิทยากร",
      department: "วิทยาศาสตร์และเทคโนโลยี",
      date: "2026-11-19",
      dateLabel: "พฤหัสบดีที่ 19 พ.ย. 2026",
      time: "13:30 - 14:00",
      slot: "13:30",
      meetingType: "onsite",
      status: "pending",
      topic: "ขอคำแนะนำการออกแบบโครงงานคอมพิวเตอร์และเชื่อมต่อระบบ IoT ในโรงเรียน",
      location: "ห้องปฏิบัติการคอมพิวเตอร์ อาคาร 3 ชั้น 1",
      meetUrl: "",
      createdAt: "16 พ.ย. 2026 11:15",
      isOnlineLinkGenerated: false,
      studentNotes: "",
      teacherNotes: ""
    },
    {
      id: "APT-2026-003",
      studentId: "std_01",
      studentName: "นายสมชาย ใจดี",
      studentClass: "ม.6/1",
      teacherId: "adv_03",
      teacherName: "ครูอารีญา เมตตาจิต",
      department: "ศูนย์แนะแนวเพื่อการศึกษา",
      date: "2026-11-20",
      dateLabel: "ศุกร์ที่ 20 พ.ย. 2026",
      time: "14:00 - 14:30",
      slot: "14:00",
      meetingType: "onsite",
      status: "rescheduled",
      topic: "ขอรับคำแนะนำการสมัครทุนการศึกษาเรียนดีแต่ขาดแคลนทุนทรัพย์",
      location: "ศูนย์แนะแนวเพื่อการศึกษา อาคาร 1 ชั้น 2",
      rescheduleReason: "ครูติดประชุมเร่งด่วนกับฝ่ายวิชาการ ขอขยับเวลาเป็น 15:00 น. ในวันเดียวกัน",
      proposedNewTime: "15:00 - 15:30",
      createdAt: "14 พ.ย. 2026 14:20",
      isOnlineLinkGenerated: false,
      studentNotes: "",
      teacherNotes: ""
    },
    {
      id: "APT-2026-000",
      studentId: "std_01",
      studentName: "นายสมชาย ใจดี",
      studentClass: "ม.6/1",
      teacherId: "adv_01",
      teacherName: "ครูวิภาดา รักเรียน",
      department: "คณิตศาสตร์ / ครูที่ปรึกษา ม.6/1",
      date: "2026-11-08",
      dateLabel: "เสาร์ที่ 8 พ.ย. 2026",
      time: "10:30 - 11:00",
      slot: "10:30",
      meetingType: "onsite",
      status: "completed",
      topic: "ทบทวนผลคะแนนสอบกลางภาคและวางแผนการติววิชาคณิตศาสตร์ประยุกต์",
      location: "ห้องพักครูวิชาการ อาคาร 2 ชั้น 3",
      meetUrl: "",
      createdAt: "5 พ.ย. 2026 08:45",
      isOnlineLinkGenerated: false,
      studentNotes: "สรุปเป้าหมาย: ตั้งใจทำแบบฝึกหัดข้อสอบเก่าย้อนหลัง 5 ปี สัปดาห์ละ 2 ชุด และทบทวนบทแคลคูลัสเพิ่มเติม",
      teacherNotes: "นักเรียนมีความตั้งใจดี มีความวิตกกังวลเรื่องโจทย์ประยุกต์ ได้แนะนำเทคนิคการตัดช้อยส์และนัดติดตามผลปลายเดือน"
    }
  ],

  // รายการแจ้งเตือนจำลอง (WF-S08, FR-04)
  notifications: [
    {
      id: "notif_01",
      userId: "std_01",
      type: "confirmed",
      title: "ครูยืนยันนัดหมายแล้ว",
      message: "ครูวิภาดา ได้ยืนยันนัดหมายวันที่ 18 พ.ย. เวลา 10:00 น. (Online Meeting พร้อมลิงก์)",
      timeAgo: "2 ชั่วโมงที่แล้ว",
      isRead: false,
      appointmentId: "APT-2026-001"
    },
    {
      id: "notif_02",
      userId: "std_01",
      type: "reminder_day",
      title: "แจ้งเตือนล่วงหน้า 1 วัน",
      message: "พรุ่งนี้คุณมีนัดหมายเข้าพบครูที่ปรึกษาเวลา 10:00 น.",
      timeAgo: "1 วันที่แล้ว",
      isRead: false,
      appointmentId: "APT-2026-001"
    },
    {
      id: "notif_03",
      userId: "std_01",
      type: "rescheduled",
      title: "ครูเสนอขอเลื่อนเวลานัดหมาย",
      message: "ครูอารีญา ได้เสนอเปลี่ยนเวลานัดหมายเป็น 15:00 น. กรุณาตรวจสอบรายละเอียด",
      timeAgo: "2 วันที่แล้ว",
      isRead: true,
      appointmentId: "APT-2026-003"
    },
    {
      id: "notif_04",
      userId: "std_01",
      type: "request_sent",
      title: "ส่งคำขอนัดหมายเรียบร้อย",
      message: "ส่งคำขอพบครูกมล วิทยากร แล้ว สถานะ: รอครูพิจารณาอนุมัติ",
      timeAgo: "3 วันที่แล้ว",
      isRead: true,
      appointmentId: "APT-2026-002"
    }
  ],

  // สถิติภาพรวมสำหรับผู้ดูแลระบบ (WF-A01/A04)
  adminStats: {
    totalAppointments: 120,
    confirmedCount: 85,
    pendingCount: 20,
    completedCount: 15,
    byType: {
      online: 48,
      onsite: 72
    },
    byDepartment: [
      { name: "กลุ่มสาระฯ คณิตศาสตร์", count: 42 },
      { name: "กลุ่มงานแนะแนวการศึกษา", count: 35 },
      { name: "กลุ่มสาระฯ วิทยาศาสตร์และเทคโนโลยี", count: 28 },
      { name: "กลุ่มสาระฯ ภาษาต่างประเทศ", count: 15 }
    ]
  }
};

/**
 * ฟังก์ชันจัดการ Mock Data Store
 */
const MockDataStore = {
  get() {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        return JSON.parse(stored);
      }
    } catch (e) {
      console.warn("LocalStorage access failed, using in-memory mock data:", e);
    }
    return JSON.parse(JSON.stringify(defaultMockData));
  },

  save(data) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (e) {
      console.warn("Unable to save to localStorage:", e);
    }
  },

  reset() {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (e) {
      console.warn("Unable to reset localStorage:", e);
    }
    return JSON.parse(JSON.stringify(defaultMockData));
  }
};
