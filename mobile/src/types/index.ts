export type UserRole = 'TEACHER' | 'GUARDIAN' | 'ADMIN';
export type AccountStatus = 'UNCLAIMED' | 'PENDING_VERIFICATION' | 'ACTIVE' | 'SUSPENDED';

export type TuitionStatus = 'ACTIVE' | 'PAUSED' | 'ARCHIVED';
export type PaymentStatus = 'PENDING' | 'PARTIAL' | 'PAID' | 'OVERDUE';
export type SessionType = 'REGULAR' | 'EXTRA_CLASS' | 'MAKEUP_CLASS' | 'CANCELLED';
export type AttendanceStatus = 'PRESENT' | 'ABSENT' | 'LATE';
export type HomeworkStatus = 'DONE' | 'PARTIAL' | 'NOT_DONE' | 'NONE';

export interface ITeacherProfile {
  isPublic: boolean;
  verificationStatus?: string;
  institution?: string;
  department?: string;
  batchOrYear?: string;
  experienceYears?: number;
  bio?: string;
  subjectsOffered: string[];
  preferredAreas: string[];
  expectedRateRange?: string;
  isVerifiedTutor?: boolean;
  slug?: string;
}

export interface IUser {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  roles: UserRole[];
  accountStatus: AccountStatus;
  isEmailVerified: boolean;
  avatarUrl?: string;
  teacherProfile?: ITeacherProfile;
  guardianProfile?: {
    area?: string;
    city?: string;
  };
  createdAt: string;
}

export interface Student {
  _id: string;
  name: string;
  classGrade: string;
  curriculum?: string;
  subjects: string[];
  isActive?: boolean;
}

export interface CurrentCycle {
  cycleNumber: number;
  completedDays: number;
  extraClassesCount: number;
  cycleStartDate: string;
  readyToClose: boolean;
  monthlyFee: number;
  paymentStatus: PaymentStatus;
  amountPaid: number;
}

export interface Tuition {
  _id: string;
  tuitionCode?: string;
  title: string;
  status: TuitionStatus;
  students: Student[];
  scheduleConfig: {
    billingModel: string;
    targetDaysPerCycle: number;
    weeklyDays: string[];
    preferredTime?: string;
    durationMinutes: number;
  };
  currentCycle: CurrentCycle;
  guardianAccess?: {
    guardianLabel?: string;
    linkStatus: string;
  };
  teacherNotes?: string;
  updatedAt?: string;
}

export interface MemoryPrefillEntry {
  studentId: string;
  studentName: string;
  subject: string;
  unfinishedTopics?: string;
  homeworkAssigned?: string;
  nextClassPlan?: string;
}

export interface MemoryPrefill {
  lastSessionDate?: string;
  lastSessionNumber?: number;
  entries: MemoryPrefillEntry[];
}

export interface SessionEntry {
  studentId: string;
  attendance: AttendanceStatus;
  subject: string;
  topicsTaught?: string;
  unfinishedTopics?: string;
  homeworkAssigned?: string;
  previousHomeworkStatus?: HomeworkStatus;
  nextClassPlan?: string;
}

export interface SessionLog {
  _id: string;
  tuitionId: string;
  sessionNumberInCycle?: number;
  sessionDate: string;
  sessionLocalDate: string;
  startTime?: string;
  durationMinutes?: number;
  sessionType: SessionType;
  entries: SessionEntry[];
  guardianVisibleRemarks?: string;
  teacherPrivateNotes?: string;
  studentPerformanceRating?: number;
  createdAt: string;
}

export interface Pagination {
  total: number;
  page: number;
  totalPages: number;
}

export interface PublicTeacher {
  id: string;
  name: string;
  avatarUrl?: string;
  institution?: string;
  department?: string;
  batchOrYear?: string;
  experienceYears?: number;
  bio?: string;
  subjectsOffered: string[];
  preferredAreas: string[];
  expectedRateRange?: string;
  isVerifiedTutor: boolean;
  slug?: string;
}

export interface AnonymizedTuition {
  id: string;
  status: TuitionStatus;
  classGrades: string[];
  curriculums: string[];
  subjects: string[];
  billingModel?: string;
  cycleNumber: number;
  completedDays: number;
  targetDaysPerCycle: number;
  startedAt: string;
}

export interface PublicTeacherDetail extends PublicTeacher {
  trackRecord: {
    activeTuitionsCount: number;
    pausedTuitionsCount: number;
    completedTuitionsCount: number;
    totalSessionsLogged: number;
    totalCyclesCompleted: number;
  };
  anonymizedTuitions: AnonymizedTuition[];
}

export type TeachingMode = 'IN_PERSON' | 'ONLINE' | 'HYBRID';
export type TrustRiskLevel = 'HIGH' | 'MODERATE' | 'LOW' | 'NEW';

export interface GuardianTrustSummary {
  riskLevel: TrustRiskLevel;
  label: string;
  activeTutorsCount: number;
  endedTutorsCount: number;
}

export type BillingModel = 'MONTHLY_CYCLE' | 'FIXED_WEEKLY' | 'HOURLY';
export type WeekDay = 'SAT' | 'SUN' | 'MON' | 'TUE' | 'WED' | 'THU' | 'FRI';
export type PaymentMethod = 'CASH' | 'BKASH' | 'NAGAD' | 'BANK' | 'OTHER';

export interface CalendarEventItem {
  _id?: string;
  id?: string;
  tuitionId?: string | null;
  type: string;
  title: string;
  localDate: string;
  startTime: string;
  endTime: string;
  status?: string;
  isFlexibleTime?: boolean;
  teacherNotes?: string;
  guardianNote?: string;
}

export interface TeacherReminder {
  _id: string;
  title: string;
  message: string;
  readAt?: string | null;
  createdAt: string;
}

export interface MarketplacePost {
  _id: string;
  id?: string;
  title: string;
  description: string;
  studentsInfo: {
    classGrade: string;
    curriculum?: string;
    subjects: string[];
  }[];
  location: {
    area: string;
    city: string;
    mode: TeachingMode;
  };
  daysPerWeek?: number;
  targetDaysPerMonth?: number;
  budgetAmount: number;
  genderPreference: 'MALE' | 'FEMALE' | 'ANY';
  status: 'OPEN' | 'HIRED' | 'CLOSED' | 'EXPIRED';
  guardianTrust?: GuardianTrustSummary;
  createdAt: string;
}

