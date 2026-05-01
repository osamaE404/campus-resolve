import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';

// POST /api/seed — Seed database with comprehensive demo data
// Wipes existing data and re-seeds fresh every time for consistency
export async function POST() {
  try {
    // Always get a fresh PrismaClient to avoid stale model issues
    const db = getDb();

    // ─── WIPE EXISTING DATA (in correct order to respect foreign keys) ───
    console.log('[SEED] Wiping existing data...');
    await db.ticketEndorsement.deleteMany();
    await db.slaEscalation.deleteMany();
    await db.notification.deleteMany();
    await db.comment.deleteMany();
    await db.ticket.deleteMany();
    await db.ticketTemplate.deleteMany();
    await db.class.deleteMany();
    await db.user.deleteMany();
    console.log('[SEED] Existing data wiped.');

    // ─── USERS ────────────────────────────────────────────
    console.log('[SEED] Creating users...');
    await db.user.createMany({
      data: [
        { id: 'prof-001', email: 'ahmed@kau.edu.sa', name: 'Dr. Ahmed Al-Rashid', role: 'reporter' },
        { id: 'prof-002', email: 'fatima@kau.edu.sa', name: 'Dr. Fatima Hassan', role: 'reporter' },
        { id: 'prof-003', email: 'omar@kau.edu.sa', name: 'Prof. Omar Al-Farsi', role: 'reporter' },
        { id: 'prof-004', email: 'nora@kau.edu.sa', name: 'Dr. Noura Al-Zahrani', role: 'reporter' },
        { id: 'prof-005', email: 'khalid@kau.edu.sa', name: 'Dr. Khalid Al-Mutairi', role: 'reporter' },
        { id: 'admin-001', email: 'admin@kau.edu.sa', name: 'Mohammed Al-Sayed', role: 'admin' },
        { id: 'admin-002', email: 'sara@kau.edu.sa', name: 'Sara Al-Ghamdi', role: 'admin' },
        { id: 'contractor-001', email: 'hvac@contractor.sa', name: 'CoolAir HVAC Services', role: 'contractor', specialty: 'hvac' },
        { id: 'contractor-002', email: 'electric@contractor.sa', name: 'Jeddah Electric Co.', role: 'contractor', specialty: 'electrical' },
        { id: 'contractor-003', email: 'plumbing@contractor.sa', name: 'Al-Safi Plumbing', role: 'contractor', specialty: 'plumbing' },
        { id: 'contractor-004', email: 'general@contractor.sa', name: 'KAU Maintenance Team', role: 'contractor', specialty: 'general' },
      ]
    });

    // ─── CLASSES ─────────────────────────────────────────
    console.log('[SEED] Creating classes...');
    await db['class'].createMany({
      data: [
        { id: 'class-001', courseCode: 'CPIT-455', courseName: 'Software Engineering II', building: 'Building A', roomId: 'A-101', schedule: 'Sun/Tue 10:00-11:30', semester: 'Fall 2025', studentCount: 35, instructorId: 'prof-001' },
        { id: 'class-002', courseCode: 'CPIT-320', courseName: 'Database Systems', building: 'Building B', roomId: 'B-204', schedule: 'Sun/Tue 13:00-14:30', semester: 'Fall 2025', studentCount: 40, instructorId: 'prof-002' },
        { id: 'class-003', courseCode: 'CPIT-401', courseName: 'Artificial Intelligence', building: 'Building C', roomId: 'C-102', schedule: 'Mon/Wed 10:00-11:30', semester: 'Fall 2025', studentCount: 30, instructorId: 'prof-003' },
        { id: 'class-004', courseCode: 'CPIT-250', courseName: 'Data Structures', building: 'Building D', roomId: 'D-415', schedule: 'Sun/Tue 08:00-09:30', semester: 'Fall 2025', studentCount: 45, instructorId: 'prof-001' },
        { id: 'class-005', courseCode: 'CPIT-470', courseName: 'Computer Networks', building: 'Building A', roomId: 'A-205', schedule: 'Mon/Wed 13:00-14:30', semester: 'Fall 2025', studentCount: 32, instructorId: 'prof-002' },
        { id: 'class-006', courseCode: 'CHEM-101', courseName: 'General Chemistry', building: 'Lab Building', roomId: 'Lab-Chem-01', schedule: 'Mon/Wed 08:00-10:00', semester: 'Fall 2025', studentCount: 25, instructorId: 'prof-003' },
        { id: 'class-007', courseCode: 'PHYS-201', courseName: 'Physics Lab', building: 'Lab Building', roomId: 'Lab-Phys-01', schedule: 'Sun/Tue 14:00-16:00', semester: 'Fall 2025', studentCount: 20, instructorId: 'prof-004' },
        { id: 'class-008', courseCode: 'CS-350', courseName: 'Algorithms', building: 'Building E', roomId: 'E-110', schedule: 'Mon/Wed 10:00-11:30', semester: 'Fall 2025', studentCount: 38, instructorId: 'prof-005' },
        { id: 'class-009', courseCode: 'CPIT-490', courseName: 'Capstone Project', building: 'Building C', roomId: 'C-301', schedule: 'Wed 15:00-17:00', semester: 'Fall 2025', studentCount: 18, instructorId: 'prof-001' },
        { id: 'class-010', courseCode: 'BIO-210', courseName: 'Biology Lab', building: 'Lab Building', roomId: 'Lab-Bio-01', schedule: 'Tue/Thu 10:00-12:00', semester: 'Fall 2025', studentCount: 22, instructorId: 'prof-004' },
      ]
    });

    // ─── TICKET TEMPLATES ────────────────────────────────
    console.log('[SEED] Creating ticket templates...');
    await db.ticketTemplate.createMany({
      data: [
        // Maintenance
        { id: 'tmpl-001', title: 'AC Not Working', description: 'Air conditioning unit is not cooling the room properly. Room temperature is uncomfortably high and affecting the lecture.', category: 'maintenance', defaultPriority: 2, suggestedSpecialty: 'hvac', isSystem: true, usageCount: 0 },
        { id: 'tmpl-002', title: 'Light Fixture Out', description: 'One or more light fixtures in the classroom are not working, making it difficult for students to see the board and follow the lecture.', category: 'maintenance', defaultPriority: 3, suggestedSpecialty: 'electrical', isSystem: true, usageCount: 0 },
        { id: 'tmpl-003', title: 'Door/Window Repair', description: 'Door or window is damaged, stuck, or will not close properly. This is a security and safety concern for the classroom.', category: 'maintenance', defaultPriority: 2, suggestedSpecialty: 'general', isSystem: true, usageCount: 0 },
        { id: 'tmpl-004', title: 'Water Leak', description: 'Water leaking from ceiling, pipe, or air conditioning unit. Floor is getting wet and poses a slip hazard to students.', category: 'maintenance', defaultPriority: 1, suggestedSpecialty: 'plumbing', isSystem: true, usageCount: 0 },
        // IT Support
        { id: 'tmpl-005', title: 'Projector Not Working', description: 'Projector is not displaying or the image is distorted. Cannot present lecture slides effectively to the class.', category: 'it_support', defaultPriority: 2, suggestedSpecialty: 'electrical', isSystem: true, usageCount: 0 },
        { id: 'tmpl-006', title: 'WiFi Connectivity Issue', description: 'WiFi is down or extremely slow in the classroom. Students cannot access online resources or submit assignments.', category: 'it_support', defaultPriority: 2, suggestedSpecialty: 'electrical', isSystem: true, usageCount: 0 },
        { id: 'tmpl-007', title: 'Computer Lab PC Down', description: 'One or more computers in the lab are not booting or are malfunctioning. Students cannot complete lab exercises.', category: 'it_support', defaultPriority: 2, suggestedSpecialty: 'electrical', isSystem: true, usageCount: 0 },
        // Safety
        { id: 'tmpl-008', title: 'Fire/Smoke Detected', description: 'Fire alarm triggered or smoke detected in the classroom. Immediate evacuation may be needed. Do not attempt to fight the fire.', category: 'safety', defaultPriority: 1, suggestedSpecialty: 'general', isSystem: true, usageCount: 0 },
        { id: 'tmpl-009', title: 'Electrical Hazard', description: 'Exposed wiring, sparking outlet, or burning smell from electrical equipment. Potential shock or fire risk. Keep students away from the area.', category: 'safety', defaultPriority: 1, suggestedSpecialty: 'electrical', isSystem: true, usageCount: 0 },
        { id: 'tmpl-010', title: 'Gas Leak Smell', description: 'Gas smell detected in the laboratory area. Possible gas leak from pipe or equipment. Evacuate the lab immediately and do not use open flames.', category: 'safety', defaultPriority: 1, suggestedSpecialty: 'general', isSystem: true, usageCount: 0 },
        // Cleaning
        { id: 'tmpl-011', title: 'Classroom Needs Cleaning', description: 'Classroom is dirty, trash not emptied, or surfaces need sanitization before class can begin. Affects hygiene and learning environment.', category: 'cleaning', defaultPriority: 3, suggestedSpecialty: 'general', isSystem: true, usageCount: 0 },
        { id: 'tmpl-012', title: 'Restroom Issue', description: 'Restroom near classroom is out of order, out of supplies, or needs urgent cleaning. Affecting students during class breaks.', category: 'cleaning', defaultPriority: 3, suggestedSpecialty: 'plumbing', isSystem: true, usageCount: 0 },
      ]
    });

    // ─── TICKETS ─────────────────────────────────────────
    console.log('[SEED] Creating tickets...');
    const now = new Date();
    await db.ticket.createMany({
      data: [
        // P1 - Safety tickets (fire, gas, electrical hazard)
        { id: 'tick-001', reporterId: 'prof-001', roomId: 'A-101', description: 'Fire alarm triggered in the lecture hall, smoke detected near the electrical panel', priority: 1, status: 'open', ticketType: 'safety', classId: 'class-001', isRepeat: false, slaDeadline: new Date(now.getTime() + 15 * 60 * 1000) },
        { id: 'tick-002', reporterId: 'prof-003', roomId: 'D-102', description: 'Gas smell detected in the chemistry lab, possible gas leak from the pipe', priority: 1, status: 'open', ticketType: 'safety', classId: 'class-006', isRepeat: false, slaDeadline: new Date(now.getTime() + 15 * 60 * 1000) },
        { id: 'tick-003', reporterId: 'prof-002', roomId: 'A-101', description: 'Exposed wire near the power outlet, potential electrical hazard', priority: 1, status: 'assigned', ticketType: 'safety', classId: 'class-001', assignedContractorId: 'contractor-002', acknowledgedAt: new Date(), isRepeat: false, slaDeadline: new Date(now.getTime() + 15 * 60 * 1000) },
        { id: 'tick-004', reporterId: 'prof-003', roomId: 'D-415', description: 'Water leak from ceiling near the window, floor is getting wet', priority: 1, status: 'escalated', ticketType: 'maintenance', classId: 'class-004', isRepeat: true, slaDeadline: new Date(now.getTime() - 5 * 60 * 1000) },
        { id: 'tick-005', reporterId: 'prof-002', roomId: 'E-310', description: 'Sewage backup in the restroom adjacent to the lecture hall', priority: 1, status: 'assigned', ticketType: 'maintenance', assignedContractorId: 'contractor-003', acknowledgedAt: new Date(), isRepeat: false, slaDeadline: new Date(now.getTime() + 15 * 60 * 1000) },

        // P2 - Urgent tickets (AC, projector, WiFi, door)
        { id: 'tick-006', reporterId: 'prof-002', roomId: 'B-204', description: 'AC not working properly, room temperature is very high during exam period', priority: 2, status: 'assigned', ticketType: 'maintenance', classId: 'class-002', assignedContractorId: 'contractor-001', isRepeat: true, slaDeadline: new Date(now.getTime() + 4 * 60 * 60 * 1000) },
        { id: 'tick-007', reporterId: 'prof-001', roomId: 'C-102', description: 'Projector broken in the smart classroom, cannot display lecture slides', priority: 2, status: 'open', ticketType: 'it_support', classId: 'class-003', isRepeat: false, slaDeadline: new Date(now.getTime() + 4 * 60 * 60 * 1000) },
        { id: 'tick-008', reporterId: 'prof-001', roomId: 'B-301', description: 'Door stuck, cannot close properly, security concern for the lab', priority: 2, status: 'in_progress', ticketType: 'maintenance', assignedContractorId: 'contractor-004', isRepeat: false, slaDeadline: new Date(now.getTime() + 4 * 60 * 60 * 1000) },
        { id: 'tick-009', reporterId: 'prof-002', roomId: 'C-205', description: 'WiFi down in the entire building, no internet access for online exam', priority: 2, status: 'open', ticketType: 'it_support', isRepeat: false, slaDeadline: new Date(now.getTime() + 4 * 60 * 60 * 1000) },

        // P2 - REPEAT tickets (same room, same issue reported again)
        { id: 'tick-010', reporterId: 'prof-005', roomId: 'B-204', description: 'AC still not working after repair attempt. Room still too hot for afternoon lecture.', priority: 2, status: 'open', ticketType: 'maintenance', classId: 'class-002', isRepeat: true, templateId: 'tmpl-001', slaDeadline: new Date(now.getTime() + 4 * 60 * 60 * 1000) },
        { id: 'tick-011', reporterId: 'prof-004', roomId: 'A-101', description: 'AC unit making loud noise and not cooling properly again. This has been reported before.', priority: 2, status: 'open', ticketType: 'maintenance', classId: 'class-001', isRepeat: true, templateId: 'tmpl-001', slaDeadline: new Date(now.getTime() + 4 * 60 * 60 * 1000) },
        { id: 'tick-012', reporterId: 'prof-003', roomId: 'C-102', description: 'WiFi extremely slow again during AI lecture. Students cannot load online tools.', priority: 2, status: 'open', ticketType: 'it_support', classId: 'class-003', isRepeat: true, templateId: 'tmpl-006', slaDeadline: new Date(now.getTime() + 4 * 60 * 60 * 1000) },

        // P3 - Routine tickets (cleaning, light, whiteboard)
        { id: 'tick-013', reporterId: 'prof-002', roomId: 'A-205', description: 'Light bulb replacement needed in the back row of the classroom', priority: 3, status: 'open', ticketType: 'maintenance', classId: 'class-005', isRepeat: false, slaDeadline: new Date(now.getTime() + 2 * 24 * 60 * 60 * 1000) },
        { id: 'tick-014', reporterId: 'prof-003', roomId: 'E-110', description: 'Whiteboard needs cleaning, markers are dry and need replacement', priority: 3, status: 'open', ticketType: 'maintenance', classId: 'class-008', isRepeat: false, slaDeadline: new Date(now.getTime() + 2 * 24 * 60 * 60 * 1000) },
        { id: 'tick-015', reporterId: 'prof-004', roomId: 'Lab-Phys-01', description: 'Classroom needs cleaning before the afternoon lab session, surfaces dirty', priority: 3, status: 'open', ticketType: 'cleaning', classId: 'class-007', isRepeat: false, templateId: 'tmpl-011', slaDeadline: new Date(now.getTime() + 2 * 24 * 60 * 60 * 1000) },
        { id: 'tick-016', reporterId: 'prof-005', roomId: 'D-202', description: 'Restroom on the second floor is out of soap and paper towels', priority: 3, status: 'open', ticketType: 'cleaning', isRepeat: false, templateId: 'tmpl-012', slaDeadline: new Date(now.getTime() + 2 * 24 * 60 * 60 * 1000) },

        // Resolved tickets
        { id: 'tick-017', reporterId: 'prof-001', roomId: 'B-204', description: 'Broken window in the seminar room, glass on the floor', priority: 1, status: 'resolved', ticketType: 'safety', resolvedAt: new Date(now.getTime() - 2 * 60 * 60 * 1000), assignedContractorId: 'contractor-004', acknowledgedAt: new Date(now.getTime() - 3 * 60 * 60 * 1000), isRepeat: false, slaDeadline: new Date(now.getTime() - 2.75 * 60 * 60 * 1000) },
        { id: 'tick-018', reporterId: 'prof-002', roomId: 'A-101', description: 'AC was not cooling room during morning lecture — resolved by HVAC team', priority: 2, status: 'resolved', ticketType: 'maintenance', resolvedAt: new Date(now.getTime() - 24 * 60 * 60 * 1000), assignedContractorId: 'contractor-001', classId: 'class-001', isRepeat: true, slaDeadline: new Date(now.getTime() - 20 * 60 * 60 * 1000) },

        // Additional endorsed from templates
        { id: 'tick-019', reporterId: 'prof-004', roomId: 'Lab-Chem-01', description: 'Fume hood not extracting properly. Safety concern for chemistry experiments.', priority: 2, status: 'open', ticketType: 'safety', classId: 'class-006', isRepeat: false, templateId: 'tmpl-009', slaDeadline: new Date(now.getTime() + 4 * 60 * 60 * 1000) },
        { id: 'tick-020', reporterId: 'prof-005', roomId: 'E-110', description: 'Computer Lab PC Down — 3 workstations in the back row are not booting', priority: 2, status: 'open', ticketType: 'it_support', classId: 'class-008', isRepeat: false, templateId: 'tmpl-007', slaDeadline: new Date(now.getTime() + 4 * 60 * 60 * 1000) },
      ]
    });

    // Update template usage counts
    console.log('[SEED] Updating template usage counts...');
    await db.ticketTemplate.update({ where: { id: 'tmpl-001' }, data: { usageCount: 3 } });
    await db.ticketTemplate.update({ where: { id: 'tmpl-006' }, data: { usageCount: 1 } });
    await db.ticketTemplate.update({ where: { id: 'tmpl-007' }, data: { usageCount: 1 } });
    await db.ticketTemplate.update({ where: { id: 'tmpl-009' }, data: { usageCount: 1 } });
    await db.ticketTemplate.update({ where: { id: 'tmpl-011' }, data: { usageCount: 1 } });
    await db.ticketTemplate.update({ where: { id: 'tmpl-012' }, data: { usageCount: 1 } });

    // Create endorsement records
    console.log('[SEED] Creating endorsement records...');
    await db.ticketEndorsement.createMany({
      data: [
        { ticketId: 'tick-010', templateId: 'tmpl-001', endorsedById: 'prof-005', classId: 'class-002', customNotes: 'Room 204 AC has been a recurring issue. Please prioritize.' },
        { ticketId: 'tick-011', templateId: 'tmpl-001', endorsedById: 'prof-004', classId: 'class-001', customNotes: 'Same AC problem as last week.' },
        { ticketId: 'tick-015', templateId: 'tmpl-011', endorsedById: 'prof-004', classId: 'class-007', customNotes: 'Need it cleaned before 2pm lab.' },
        { ticketId: 'tick-019', templateId: 'tmpl-009', endorsedById: 'prof-004', classId: 'class-006', customNotes: 'Fume hood making unusual noise as well.' },
        { ticketId: 'tick-020', templateId: 'tmpl-007', endorsedById: 'prof-005', classId: 'class-008', customNotes: 'PCs 15, 16, and 17 are affected.' },
      ]
    });

    console.log('[SEED] ✅ Database seeded successfully!');

    return NextResponse.json({
      success: true,
      message: 'Database seeded with comprehensive demo data including classes, templates, and diverse tickets.',
      stats: {
        users: 11,
        classes: 10,
        templates: 12,
        tickets: 20,
        endorsements: 5
      }
    });
  } catch (error) {
    console.error('[SEED] ❌ Seeding failed:', error);
    return NextResponse.json(
      { error: 'Seeding failed', details: error instanceof Error ? error.message : String(error) },
      { status: 500 }
    );
  }
}
