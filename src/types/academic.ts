export type ProfileId = 'cm-2' | 'cm-3';

export type AppTheme = 'dark' | 'light' | 'ultramarine' | 'baby-pink';

export interface ProfileMeta {
  id: ProfileId;
  badge: string;
  chipBadge: string;
  name: string;
  department: string;
  semester: string;
  accent: 'indigo' | 'emerald';
}

export type NoteKind = 'class' | 'handwritten';

export type QuickAccessId = 'resource-lab' | 'google-meet';

export interface QuickAccessLink {
  id: QuickAccessId;
  label: string;
  subtitle: string;
  url: string;
  actionLabel: string;
}

export interface LabResource {
  id: string;
  title: string;
  subjectCode: string;
  format: string;
  updatedAt: string;
  summary: string;
  url: string;
}

export interface NoteItem {
  id: string;
  kind: NoteKind;
  title: string;
  unitLabel: string;
  date: string;
  pages: number;
  summary: string;
  body: string;
}

export type LabMaterialScope = 'local' | 'shared';
export type LabMaterialType = 'code' | 'note' | 'pdf';

export interface LabMaterialItem {
  id: string;
  scope: LabMaterialScope;
  materialType: LabMaterialType;
  title: string;
  unitLabel: string;
  date: string;
  summary: string;
  body: string;
  language?: string;
  fileName?: string;
  fileSize?: number;
  pdfData?: Uint8Array;
  uploadedBy?: ProfileId;
  createdAt?: number;
}

export interface SharedUploadNotification {
  id: string;
  moduleId: string;
  moduleShortLabel: string;
  moduleName: string;
  accentKey: string;
  materialId: string;
  materialType: LabMaterialType;
  title: string;
  unitLabel: string;
  date: string;
  language?: string;
  uploadedBy?: ProfileId;
  createdAt: number;
}

export interface ConductItem {
  id: string;
  assessment: string;
  unitsCovered: string;
  format: string;
  weightage: string;
  scheduledDate: string; // YYYY-MM-DD
}

export interface AssessmentScheme {
  theory: {
    cia: {
      mse: string;
      cce: string;
    };
    ese: {
      max: string;
    };
    total: {
      max: string;
      min: string;
    };
  };
  tutorial: {
    max: string;
    min: string;
  };
  practical: {
    ciap: {
      max: string;
    };
    esep: {
      max: string;
    };
    total: {
      max: string;
      min: string;
    };
  };
  sla: {
    max: string;
    min: string;
  };
}

export interface SyllabusSubTopic {
  id: string;
  title: string;
  studied: boolean;
  locked?: boolean;
}

export interface SyllabusTopic {
  id: string;
  title: string;
  hours: number;
  studied: boolean;
  subtopics?: SyllabusSubTopic[];
}

export interface SyllabusUnit {
  id: string;
  unitNumber: number;
  title: string;
  topics: SyllabusTopic[];
}

export type SubjectIconKey =
  | 'command'
  | 'disc'
  | 'lambda'
  | 'sigma'
  | 'activity'
  | 'spark'
  | 'letter-r'
  | 'python'
  | 'french'
  | 'letter-e'
  | 'book';

export interface Subject {
  id: string;
  code: string;
  shortLabel: string; // e.g. AOA, DBMS, FLAT, QS, IOT, AHW, RM, SBL, FR, EDL
  name: string;
  nextTopic: string;
  classCount: number;
  iconKey: SubjectIconKey;
  instructor: string;
  credits: number;
  semester: string;
  room: string;
  notes: NoteItem[];
  conductMatrix: ConductItem[];
  assessmentScheme?: AssessmentScheme;
  syllabus: SyllabusUnit[];
}

/**
 * CalendarLayer is either 'personal' (Personal Calendar)
 * or a subject.id (e.g. 'aoa', 'dbms', 'flat', ...).
 */
export type CalendarLayer = 'personal' | string;

export type PriorityLevel = 'high' | 'medium' | 'low';

export interface TodoItem {
  id: string;
  title: string;
  layer: CalendarLayer; // 'personal' or subject.id
  addedDate: string; // YYYY-MM-DD
  submissionDate: string; // YYYY-MM-DD
  priority: PriorityLevel;
  completed: boolean;
  details: string;
}

export interface SubjectScheduleEvent {
  id: string;
  title: string;
  subjectId: string;
  date: string; // YYYY-MM-DD
  timeSlot: string;
  venue: string;
  notes: string;
  priority: PriorityLevel;
  completed?: boolean;
}

export interface MainCalendarEvent {
  id: string;
  sourceId: string;
  sourceType: 'subject-event' | 'todo-added' | 'todo-due';
  layer: CalendarLayer; // 'personal' or subject.id
  layerLabel: string; // 'Personal' or subject.shortLabel
  layerFullName: string; // 'Personal Calendar' or subject.name
  title: string;
  date: string; // YYYY-MM-DD
  timeOrMeta: string;
  details: string;
  priority?: PriorityLevel;
  completed?: boolean;
  linkedAddedDate?: string;
  linkedSubmissionDate?: string;
}

export interface ResourceLabModule {
  id: string;
  accentKey: string;
  code: string;
  shortLabel: string;
  name: string;
  nextTopic: string;
  sessionCount: number;
  iconKey: SubjectIconKey;
  coordinator: string;
  semester: string;
  labRoom: string;
  materials: LabMaterialItem[];
  conductMatrix: ConductItem[];
  assessmentScheme?: AssessmentScheme;
  syllabus: SyllabusUnit[];
}

export interface ProfileWorkspaceState {
  quickLinks: QuickAccessLink[];
  resourceLabModules: ResourceLabModule[];
  subjects: Subject[];
  subjectEvents: SubjectScheduleEvent[];
  todos: TodoItem[];
}
