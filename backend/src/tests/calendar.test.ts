import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import app from '../index.js';
import { User } from '../models/User.js';
import { Tuition } from '../models/Tuition.js';
import { CalendarEvent } from '../models/CalendarEvent.js';
import { Notification } from '../models/Notification.js';
import { EmailOutbox } from '../models/EmailOutbox.js';
import {
  UserRole,
  AccountStatus,
  TuitionStatus,
  WeekDay,
  LinkStatus,
  CalendarEventType,
  CalendarEventStatus,
  NotificationType,
} from '../enums/index.js';
import { signAccessToken } from '../utils/crypto.js';
import {
  CalendarService,
  dhakaDateTimeToUtcMs,
  getDhakaNowParts,
} from '../services/calendar.service.js';

describe('Calendar, Flexible Rescheduling, Reports, Guardian View & Teacher Reminders', () => {
  let mongod: MongoMemoryServer;
  let teacherToken = '';
  let guardianToken = '';
  let teacherId = '';
  let guardianId = '';
  let tuitionId = '';

  beforeAll(async () => {
    mongod = await MongoMemoryServer.create();
    await mongoose.connect(mongod.getUri());

    const teacher = await User.create({
      name: 'Teacher Arif',
      email: 'arif.teacher@test.local',
      phone: '01700000001',
      passwordHash: 'hashed',
      roles: [UserRole.TEACHER],
      accountStatus: AccountStatus.ACTIVE,
      isEmailVerified: true,
    });
    teacherId = teacher._id.toString();
    teacherToken = signAccessToken({
      sub: teacherId,
      roles: [UserRole.TEACHER],
      tokenVersion: teacher.tokenVersion,
    });

    const guardian = await User.create({
      name: 'Guardian Karim',
      email: 'karim.guardian@test.local',
      phone: '01700000002',
      passwordHash: 'hashed',
      roles: [UserRole.GUARDIAN],
      accountStatus: AccountStatus.ACTIVE,
      isEmailVerified: true,
    });
    guardianId = guardian._id.toString();
    guardianToken = signAccessToken({
      sub: guardianId,
      roles: [UserRole.GUARDIAN],
      tokenVersion: guardian.tokenVersion,
    });

    // Create an active tuition with weeklyDays SAT, MON, WED at 16:00
    const tuition = await Tuition.create({
      teacherId: teacher._id,
      title: 'Class 9 Physics - Rashed',
      status: TuitionStatus.ACTIVE,
      students: [
        {
          name: 'Rashed',
          classGrade: 'Class 9',
          subjects: ['Physics'],
          isActive: true,
        },
      ],
      scheduleConfig: {
        weeklyDays: [WeekDay.SAT, WeekDay.MON, WeekDay.WED],
        preferredTime: '16:00',
        durationMinutes: 90,
      },
      currentCycle: {
        monthlyFee: 5000,
      },
      guardianAccess: {
        guardianUserId: guardian._id,
        linkStatus: LinkStatus.LINKED,
        shareEnabled: true,
      },
    });
    tuitionId = tuition._id.toString();
  });

  afterAll(async () => {
    await mongoose.disconnect();
    await mongod.stop();
  });

  it('creates a teacher-only meeting and merges it with virtual recurring tuition slots', async () => {
    // 2026-12-07 is a Monday
    const createRes = await request(app)
      .post('/api/v1/calendar')
      .set('Authorization', `Bearer ${teacherToken}`)
      .set('X-Requested-With', 'tutorhub')
      .send({
        type: CalendarEventType.MEETING,
        title: 'Parent Consultation Call',
        localDate: '2026-12-07',
        startTime: '19:00',
        endTime: '19:45',
        isFlexibleTime: true,
        teacherNotes: 'Private prep notes for meeting',
        reminderMinutesBefore: 10,
      });

    expect(createRes.status).toBe(201);
    expect(createRes.body.data.event.visibleToGuardian).toBe(false);

    // Query Sat Dec 5 to Fri Dec 11 (should include Sat Dec 5, Mon Dec 7, Wed Dec 9 virtual tuitions + Mon Dec 7 meeting)
    const feedRes = await request(app)
      .get('/api/v1/calendar?from=2026-12-05&to=2026-12-11')
      .set('Authorization', `Bearer ${teacherToken}`);

    expect(feedRes.status).toBe(200);
    const events = feedRes.body.data.events;
    expect(events.length).toBe(4);
    expect(events.some((e: any) => e.title === 'Parent Consultation Call' && e.isFlexibleTime)).toBe(true);
    expect(events.filter((e: any) => e.isVirtual && e.tuitionId === tuitionId).length).toBe(3);
  });

  it('overrides a single recurring tuition slot to a new flexible time without breaking other days', async () => {
    // Move Mon 2026-12-07 from 16:00 to 18:30-20:00
    const overrideRes = await request(app)
      .post('/api/v1/calendar/override-tuition')
      .set('Authorization', `Bearer ${teacherToken}`)
      .set('X-Requested-With', 'tutorhub')
      .send({
        tuitionId,
        occurrenceDate: '2026-12-07',
        localDate: '2026-12-07',
        startTime: '18:30',
        endTime: '20:00',
        status: CalendarEventStatus.RESCHEDULED,
        isFlexibleTime: true,
        teacherNotes: 'Secret teacher note',
        guardianNote: 'Shifted to 6:30 PM due to traffic',
      });

    expect(overrideRes.status).toBe(200);
    expect(overrideRes.body.data.event.originalStartTime).toBe('16:00');

    const feedRes = await request(app)
      .get('/api/v1/calendar?from=2026-12-05&to=2026-12-11')
      .set('Authorization', `Bearer ${teacherToken}`);

    const monTuition = feedRes.body.data.events.find(
      (e: any) => e.tuitionId === tuitionId && e.localDate === '2026-12-07'
    );
    expect(monTuition).toBeDefined();
    expect(monTuition.isVirtual).toBe(false);
    expect(monTuition.startTime).toBe('18:30');
    expect(monTuition.status).toBe(CalendarEventStatus.RESCHEDULED);
  });

  it('guardian sees tuition times & guardianNote but NEVER teacherNotes or teacher meetings', async () => {
    const res = await request(app)
      .get('/api/v1/guardian/calendar?from=2026-12-05&to=2026-12-11')
      .set('Authorization', `Bearer ${guardianToken}`);

    expect(res.status).toBe(200);
    const events = res.body.data.events;
    // Only the 3 tuition classes (no meeting!)
    expect(events.length).toBe(3);
    expect(events.some((e: any) => e.title === 'Parent Consultation Call')).toBe(false);

    const monEvent = events.find((e: any) => e.localDate === '2026-12-07');
    expect(monEvent.startTime).toBe('18:30');
    expect(monEvent.originalStartTime).toBe('16:00');
    expect(monEvent.guardianNote).toBe('Shifted to 6:30 PM due to traffic');
    expect(monEvent.teacherNotes).toBeUndefined();
  });

  it('generates weekly & monthly calendar reports accurately', async () => {
    const reportRes = await request(app)
      .get('/api/v1/calendar/report?period=weekly&date=2026-12-07')
      .set('Authorization', `Bearer ${teacherToken}`);

    expect(reportRes.status).toBe(200);
    expect(reportRes.body.data.summary.from).toBe('2026-12-05');
    expect(reportRes.body.data.summary.to).toBe('2026-12-11');
    expect(reportRes.body.data.summary.totalEvents).toBe(4);
    expect(reportRes.body.data.summary.rescheduledCount).toBe(1);
    expect(reportRes.body.data.byTuition.length).toBe(1);
    expect(reportRes.body.data.byTuition[0].totalClasses).toBe(3);
  });

  it('dispatches 10-minute pre-event reminder ONLY to teacher (in-app + email) and does not duplicate', async () => {
    const todayDhaka = getDhakaNowParts(new Date('2026-12-10T10:00:00Z')).localDate;
    await CalendarEvent.create({
      teacherId,
      type: CalendarEventType.TASK,
      title: 'Prepare Chemistry Quiz',
      localDate: todayDhaka,
      startTime: '16:10',
      endTime: '16:40',
      reminderMinutesBefore: 10,
      reminderChannels: { inApp: true, email: true },
    });

    // Simulate current time = 16:01 Dhaka (9 minutes before 16:10)
    const simulatedNow = new Date(dhakaDateTimeToUtcMs(todayDhaka, '16:01'));

    const sent1 = await CalendarService.processUpcomingTeacherReminders(simulatedNow);
    expect(sent1).toBeGreaterThanOrEqual(1);

    const teacherNotifs = await Notification.find({
      userId: teacherId,
      type: NotificationType.EVENT_REMINDER,
    });
    expect(teacherNotifs.some((n) => n.title.includes('Prepare Chemistry Quiz'))).toBe(true);

    const guardianNotifs = await Notification.find({
      userId: guardianId,
      type: NotificationType.EVENT_REMINDER,
    });
    expect(guardianNotifs.length).toBe(0);

    const emailOutbox = await EmailOutbox.find({
      to: 'arif.teacher@test.local',
      subject: /Prepare Chemistry Quiz/,
    });
    expect(emailOutbox.length).toBe(1);

    // Running again at 16:05 should NOT duplicate the notification or email
    const simulatedLater = new Date(dhakaDateTimeToUtcMs(todayDhaka, '16:05'));
    await CalendarService.processUpcomingTeacherReminders(simulatedLater);
    const emailOutboxAfter = await EmailOutbox.find({
      to: 'arif.teacher@test.local',
      subject: /Prepare Chemistry Quiz/,
    });
    expect(emailOutboxAfter.length).toBe(1);
  });
});
