<?php
declare(strict_types=1);

/**
 * process_form.php
 * ตัวรับและตรวจสอบข้อมูลฟอร์มฝั่ง Server (Vanilla PHP)
 * หมายเหตุ: ตัวอย่างนี้ยังไม่เชื่อมต่อฐานข้อมูล (MySQL) จึงไม่ได้บันทึกข้อมูลลงระบบจริง
 */

/**
 * แปลงอักขระพิเศษเป็น HTML Entities เพื่อป้องกัน XSS ก่อนแสดงผล
 */
function e(string $value): string
{
    return htmlspecialchars($value, ENT_QUOTES, 'UTF-8');
}

/**
 * อ่านค่าจาก $_POST แบบปลอดภัย พร้อมตัดช่องว่างหัว-ท้าย
 */
function postString(string $key): string
{
    $value = $_POST[$key] ?? '';
    return is_string($value) ? trim($value) : '';
}

/**
 * ตรวจสอบความยาวขั้นต่ำและสูงสุดของข้อความ
 */
function validateTextLength(
    string $value,
    int $minLen,
    int $maxLen,
    string $emptyMsg,
    string $shortMsg,
    string $longMsg,
    array &$errors
): void {
    if ($value === '') {
        $errors[] = $emptyMsg;
        return;
    }
    $len = mb_strlen($value, 'UTF-8');
    if ($len < $minLen) {
        $errors[] = $shortMsg;
    } elseif ($len > $maxLen) {
        $errors[] = $longMsg;
    }
}

/**
 * ตรวจสอบรูปแบบเวลา HH:MM (24 ชั่วโมง)
 */
function isValidTime(string $time): bool
{
    return preg_match('/^(?:[01]\d|2[0-3]):[0-5]\d$/', $time) === 1;
}

/**
 * ตรวจสอบรูปแบบวันที่ YYYY-MM-DD
 */
function isValidDate(string $date): bool
{
    $dt = DateTime::createFromFormat('Y-m-d', $date);
    return $dt !== false && $dt->format('Y-m-d') === $date;
}

/**
 * ประมวลผลและตรวจสอบข้อมูลตามประเภทฟอร์ม
 */
function handleFormSubmission(string $formType): array
{
    $errors = [];

    switch ($formType) {
        case 'login':
            $username = postString('username');
            $password = postString('password');
            $role = postString('loginRole');

            $roleLabels = [
                'student' => 'นักเรียน (Student)',
                'advisor' => 'ครูที่ปรึกษา (Advisor)',
                'admin'   => 'ผู้ดูแลระบบ (Admin)',
            ];

            if ($username === '') {
                $errors[] = 'กรุณากรอกรหัสผู้ใช้งานหรืออีเมล';
            }
            if ($password === '') {
                $errors[] = 'กรุณากรอกรหัสผ่าน';
            } elseif (mb_strlen($password, 'UTF-8') < 4) {
                $errors[] = 'รหัสผ่านต้องมีอย่างน้อย 4 ตัวอักษร';
            }
            if (!array_key_exists($role, $roleLabels)) {
                $errors[] = 'บทบาทผู้ใช้งานไม่ถูกต้อง';
            }

            return [
                'title'  => 'ผลการส่งฟอร์มเข้าสู่ระบบ',
                'errors' => $errors,
                'fields' => [
                    'รหัสผู้ใช้งาน / อีเมล' => $username,
                    'รหัสผ่าน'               => str_repeat('*', min(mb_strlen($password, 'UTF-8'), 12)),
                    'บทบาทที่เลือก'          => $roleLabels[$role] ?? $role,
                ],
            ];

        case 'booking':
            $teacherId   = postString('teacher_id');
            $date        = postString('selected_date');
            $slot        = postString('selected_slot');
            $meetingMode = postString('meetingMode');
            $topic       = postString('topic');

            $modeLabels = [
                'onsite' => 'พบที่สถานศึกษา (On-site)',
                'online' => 'ประชุมออนไลน์ (Online)',
            ];

            if ($teacherId === '') {
                $errors[] = 'ไม่พบรหัสครูที่ปรึกษา กรุณาเลือกครูใหม่อีกครั้ง';
            }
            if (!isValidDate($date)) {
                $errors[] = 'กรุณาเลือกวันที่นัดหมายให้ถูกต้อง';
            }
            if (!isValidTime($slot)) {
                $errors[] = 'กรุณาเลือกช่วงเวลาที่ต้องการนัดหมาย';
            }
            if (!array_key_exists($meetingMode, $modeLabels)) {
                $errors[] = 'กรุณาเลือกรูปแบบการพบครูที่ปรึกษาให้ถูกต้อง';
            }
            validateTextLength(
                $topic,
                5,
                200,
                'กรุณาระบุหัวข้อที่ต้องการปรึกษา',
                'หัวข้อที่ปรึกษาต้องมีอย่างน้อย 5 ตัวอักษร',
                'หัวข้อที่ปรึกษาต้องไม่เกิน 200 ตัวอักษร',
                $errors
            );

            return [
                'title'  => 'ผลการส่งคำขอนัดหมายครูที่ปรึกษา',
                'errors' => $errors,
                'fields' => [
                    'รหัสครูที่ปรึกษา' => $teacherId,
                    'วันที่นัดหมาย'    => $date,
                    'ช่วงเวลา'         => $slot . ' น.',
                    'รูปแบบการพบ'      => $modeLabels[$meetingMode] ?? $meetingMode,
                    'หัวข้อที่ปรึกษา'  => $topic,
                ],
            ];

        case 'schedule':
            $day          = postString('schedule_day');
            $startTime    = postString('start_time');
            $endTime      = postString('end_time');
            $slotDuration = postString('slot_duration');
            $breakStart   = postString('break_start');
            $breakEnd     = postString('break_end');

            $allowedDays      = ['จันทร์', 'อังคาร', 'พุธ', 'พฤหัสบดี', 'ศุกร์'];
            $allowedDurations = ['20', '30', '45', '60'];

            if (!in_array($day, $allowedDays, true)) {
                $errors[] = 'วันประจำสัปดาห์ไม่ถูกต้อง';
            }
            if (!isValidTime($startTime) || !isValidTime($endTime)) {
                $errors[] = 'กรุณาระบุเวลาเริ่มงานและเวลาสิ้นสุดให้ถูกต้อง';
            } elseif ($startTime >= $endTime) {
                $errors[] = 'เวลาสิ้นสุดต้องมากกว่าเวลาเริ่มงาน';
            }
            if (!in_array($slotDuration, $allowedDurations, true)) {
                $errors[] = 'ระยะเวลาต่อรอบไม่ถูกต้อง';
            }
            if ($breakStart !== '' || $breakEnd !== '') {
                if (!isValidTime($breakStart) || !isValidTime($breakEnd)) {
                    $errors[] = 'กรุณาระบุช่วงเวลาพักให้ครบถ้วนและถูกต้อง';
                } elseif ($breakStart >= $breakEnd) {
                    $errors[] = 'เวลาสิ้นสุดช่วงพักต้องมากกว่าเวลาเริ่มพัก';
                }
            }

            return [
                'title'  => 'ผลการส่งข้อมูลตารางเวลาว่างของครู',
                'errors' => $errors,
                'fields' => [
                    'วันประจำสัปดาห์'  => 'วัน' . $day,
                    'เวลาเปิดรับนัด'   => $startTime . ' - ' . $endTime . ' น.',
                    'ระยะเวลาต่อรอบ'   => $slotDuration . ' นาที',
                    'ช่วงเวลาพัก'      => ($breakStart !== '' && $breakEnd !== '') ? ($breakStart . ' - ' . $breakEnd . ' น.') : 'ไม่ระบุ',
                ],
            ];

        case 'summary':
            $appointmentId = postString('appointment_id');
            $summaryNotes  = postString('summary_notes');

            if ($appointmentId === '') {
                $errors[] = 'ไม่พบรหัสรายการนัดหมาย';
            }
            validateTextLength(
                $summaryNotes,
                5,
                1000,
                'กรุณากรอกข้อคิดเห็นหรือแนวทางติดตามผล',
                'ข้อความสรุปผลต้องมีอย่างน้อย 5 ตัวอักษร',
                'ข้อความสรุปผลต้องไม่เกิน 1,000 ตัวอักษร',
                $errors
            );

            return [
                'title'  => 'ผลการส่งบันทึกสรุปการปรึกษา',
                'errors' => $errors,
                'fields' => [
                    'รหัสนัดหมาย'            => $appointmentId,
                    'ข้อคิดเห็น / แนวทาง'   => $summaryNotes,
                ],
            ];

        default:
            return [
                'title'  => 'ไม่สามารถระบุประเภทฟอร์มได้',
                'errors' => ['ไม่พบประเภทฟอร์มที่รองรับ กรุณาส่งข้อมูลจากหน้าเว็บหลักอีกครั้ง'],
                'fields' => [],
            ];
    }
}

$isPost = ($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'POST';
$result = $isPost
    ? handleFormSubmission(postString('form_type'))
    : [
        'title'  => 'ยังไม่มีข้อมูลที่ส่งมา',
        'errors' => ['กรุณาส่งข้อมูลผ่านแบบฟอร์มในหน้าหลัก (ต้องใช้ HTTP POST)'],
        'fields' => [],
    ];

$hasErrors = count($result['errors']) > 0;
?>
<!DOCTYPE html>
<html lang="th">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title><?= e($result['title']) ?> - ระบบนัดหมายครูที่ปรึกษา</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Noto+Sans+Thai:wght@300;400;500;600;700&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="css/style.css">
  <link rel="stylesheet" href="css/components.css">
  <link rel="stylesheet" href="css/responsive.css">
</head>
<body>
  <div class="app-shell" style="max-width: 520px; margin: 24px auto; padding: 16px;">
    <div class="card">
      <div class="text-center mb-md">
        <div style="font-size: 2.5rem; margin-bottom: 8px;"><?= $hasErrors ? '⚠️' : '✅' ?></div>
        <h1 class="section-title" style="margin-bottom: 4px;"><?= e($result['title']) ?></h1>
        <p class="section-desc">
          <?= $hasErrors ? 'พบข้อผิดพลาดในการตรวจสอบข้อมูลฝั่ง Server' : 'ตรวจสอบข้อมูลฝั่ง Server เรียบร้อยแล้ว' ?>
        </p>
      </div>

      <?php if ($hasErrors): ?>
        <div class="notice-box notice-warning mb-md" style="display: block;">
          <strong>กรุณาตรวจสอบข้อมูลต่อไปนี้:</strong>
          <ul style="margin: 8px 0 0 18px; padding: 0;">
            <?php foreach ($result['errors'] as $error): ?>
              <li><?= e($error) ?></li>
            <?php endforeach; ?>
          </ul>
        </div>
      <?php else: ?>
        <div class="card mb-md" style="background-color: var(--color-bg); border-style: dashed;">
          <?php foreach ($result['fields'] as $label => $value): ?>
            <div style="padding: 8px 0; border-bottom: 1px solid rgba(0,0,0,0.06);">
              <div style="font-size: 0.8125rem; color: var(--color-text-muted);"><?= e($label) ?></div>
              <div style="font-weight: 600; word-break: break-word;"><?= nl2br(e($value)) ?></div>
            </div>
          <?php endforeach; ?>
        </div>

        <div class="notice-box notice-info mb-md">
          <span>ℹ️ <strong>หมายเหตุ:</strong> ระบบนี้ประมวลผลและตรวจสอบข้อมูลด้วย PHP ฝั่ง Server เท่านั้น <strong>ยังไม่ได้บันทึกลงฐานข้อมูลจริง</strong></span>
        </div>
      <?php endif; ?>

      <a href="index.php" class="btn btn-primary btn-block" style="text-align: center; text-decoration: none;">
        ← กลับไปหน้าหลัก
      </a>
    </div>
  </div>
</body>
</html>
