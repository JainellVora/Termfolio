import { useEffect, useMemo, useState } from 'react';
import { Plus } from 'lucide-react';
import {
  AppTheme,
  CalendarLayer,
  ConductItem,
  LabMaterialItem,
  LabMaterialScope,
  MainCalendarEvent,
  ProfileId,
  ProfileWorkspaceState,
  QuickAccessLink,
  ResourceLabModule,
  SharedUploadNotification,
  Subject,
  SubjectScheduleEvent,
  TodoItem,
} from './types/academic';
import { createInitialWorkspaces, PROFILES } from './data/initialData';
import { ProfileSelector } from './components/ProfileSelector';
import { ActiveTab, TopBar } from './components/TopBar';
import { QuickAccessSection } from './components/QuickAccessSection';
import { SubjectsSection } from './components/SubjectsSection';
import { SubjectsPage } from './components/SubjectsPage';
import { SubjectDetailPage } from './components/SubjectDetailPage';
import { ResourceLabPage } from './components/ResourceLabPage';
import { ResourceLabDetailPage } from './components/ResourceLabDetailPage';
import { MainCalendarSection } from './components/MainCalendarSection';
import { TasksPage } from './components/TasksPage';
import { AddEntryModal } from './components/AddEntryModal';
import {
  QuickSlotCreateModal,
  SelectedTaskTarget,
  TaskDetailModal,
} from './components/CalendarTaskModals';
import {
  formatShortDate,
  getIndianDateTimeInfo,
  IndianDateTimeInfo,
  PRIORITY_WEIGHT,
} from './utils/calendarUtils';

export default function App() {
  // Pure in-memory session state per profile (no online database, no local storage, no Drive connection)
  const [workspaces, setWorkspaces] = useState<Record<ProfileId, ProfileWorkspaceState>>(
    () => createInitialWorkspaces()
  );
  // Pure in-memory Shared Resource Lab materials visible across both CM-2 and CM-3 (keyed by moduleId)
  const [sharedLabMaterials, setSharedLabMaterials] = useState<
    Record<string, LabMaterialItem[]>
  >({});
  const [activeProfileId, setActiveProfileId] = useState<ProfileId | null>(null);
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');

  // Subject detail navigation
  const [openedSubjectId, setOpenedSubjectId] = useState<string | null>(null);
  const [subjectReturnTab, setSubjectReturnTab] = useState<'dashboard' | 'subjects'>('dashboard');

  // Independent Resource Lab navigation (completely unlinked from Subjects)
  const [resourceLabOpen, setResourceLabOpen] = useState(false);
  const [openedLabModuleId, setOpenedLabModuleId] = useState<string | null>(null);
  const [pendingLabMaterialTarget, setPendingLabMaterialTarget] = useState<{
    materialId: string;
    scope: LabMaterialScope;
  } | null>(null);

  // Live Indian Standard Time (Asia/Kolkata) clock for date & morning/afternoon/evening greeting
  const [indianNow, setIndianNow] = useState<IndianDateTimeInfo>(() =>
    getIndianDateTimeInfo()
  );

  // Independent theme state per profile: CM-2 defaults to Dark; CM-3 defaults to Baby Pink
  const [profileThemes, setProfileThemes] = useState<Record<ProfileId, AppTheme>>({
    'cm-2': 'dark',
    'cm-3': 'baby-pink',
  });
  const [selectorTheme, setSelectorTheme] = useState<'light' | 'dark'>('light');
  const [hasPlayedIntro, setHasPlayedIntro] = useState(false);
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState<SelectedTaskTarget | null>(null);
  const [slotCreate, setSlotCreate] = useState<{
    date: string;
    layer: CalendarLayer;
  } | null>(null);

  const activeTheme: AppTheme = activeProfileId
    ? profileThemes[activeProfileId]
    : selectorTheme;

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle(
      'dark',
      activeTheme === 'dark' || activeTheme === 'ultramarine'
    );
    root.classList.toggle('theme-ultramarine', activeTheme === 'ultramarine');
    root.classList.toggle('theme-baby-pink', activeTheme === 'baby-pink');
  }, [activeTheme]);

  useEffect(() => {
    const refreshIst = () => setIndianNow(getIndianDateTimeInfo());
    const timer = window.setInterval(refreshIst, 30_000);
    return () => window.clearInterval(timer);
  }, []);

  const handleToggleSelectorTheme = () => {
    setSelectorTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  const currentProfileId: ProfileId = activeProfileId ?? 'cm-2';
  const availableThemes: AppTheme[] =
    currentProfileId === 'cm-2'
      ? ['dark', 'light', 'ultramarine']
      : ['baby-pink', 'dark', 'light'];

  const handleSelectProfileTheme = (nextTheme: AppTheme) => {
    if (!activeProfileId) return;
    setProfileThemes((prev) => ({
      ...prev,
      [activeProfileId]: nextTheme,
    }));
  };
  const workspace = workspaces[currentProfileId];
  const activeProfileMeta =
    PROFILES.find((p) => p.id === currentProfileId) ?? PROFILES[0];

  const updateCurrentWorkspace = (
    updater: (prev: ProfileWorkspaceState) => ProfileWorkspaceState
  ) => {
    if (!activeProfileId) return;
    const targetProfileId = activeProfileId;
    setWorkspaces((all) => ({
      ...all,
      [targetProfileId]: updater(all[targetProfileId]),
    }));
  };

  // Unified Main Calendar projection: combines all 10 Subject schedules + dynamic To-Do items
  const calendarEvents = useMemo<MainCalendarEvent[]>(() => {
    const subjectMap = new Map(workspace.subjects.map((s) => [s.id, s]));
    const list: MainCalendarEvent[] = [];

    for (const ev of workspace.subjectEvents) {
      const subj = subjectMap.get(ev.subjectId);
      list.push({
        id: `se-${ev.id}`,
        sourceId: ev.id,
        sourceType: 'subject-event',
        layer: ev.subjectId,
        layerLabel: subj?.shortLabel ?? 'Subject',
        layerFullName: subj?.name ?? 'Subject',
        title: ev.title,
        date: ev.date,
        timeOrMeta: `${ev.timeSlot} · ${ev.venue}`,
        details: ev.notes,
        priority: ev.priority ?? 'medium',
        completed: Boolean(ev.completed),
      });
    }

    for (const todo of workspace.todos) {
      const subj = subjectMap.get(todo.layer);
      const layerLabel = subj ? subj.shortLabel : 'Personal';
      const layerFullName = subj ? subj.name : 'Personal Calendar';

      list.push({
        id: `todo-due-${todo.id}`,
        sourceId: todo.id,
        sourceType: 'todo-due',
        layer: todo.layer,
        layerLabel,
        layerFullName,
        title: todo.title,
        date: todo.submissionDate,
        timeOrMeta: `Submission due · Added ${formatShortDate(todo.addedDate)}`,
        details: todo.details,
        priority: todo.priority ?? 'medium',
        completed: todo.completed,
        linkedAddedDate: todo.addedDate,
        linkedSubmissionDate: todo.submissionDate,
      });

      if (todo.addedDate && todo.addedDate !== todo.submissionDate) {
        list.push({
          id: `todo-added-${todo.id}`,
          sourceId: todo.id,
          sourceType: 'todo-added',
          layer: todo.layer,
          layerLabel,
          layerFullName,
          title: todo.title,
          date: todo.addedDate,
          timeOrMeta: `Added to To-Do · Due ${formatShortDate(todo.submissionDate)}`,
          details: todo.details,
          priority: todo.priority ?? 'medium',
          completed: todo.completed,
          linkedAddedDate: todo.addedDate,
          linkedSubmissionDate: todo.submissionDate,
        });
      }
    }

    const order: Record<MainCalendarEvent['sourceType'], number> = {
      'subject-event': 0,
      'todo-due': 1,
      'todo-added': 2,
    };

    return list.sort((a, b) => {
      if (a.date !== b.date) return a.date.localeCompare(b.date);
      const pDiff =
        PRIORITY_WEIGHT[a.priority ?? 'medium'] -
        PRIORITY_WEIGHT[b.priority ?? 'medium'];
      if (pDiff !== 0) return pDiff;
      return order[a.sourceType] - order[b.sourceType];
    });
  }, [workspace.subjectEvents, workspace.todos, workspace.subjects]);

  const upcomingEvents = useMemo(() => {
    return calendarEvents.filter(
      (ev) => ev.date >= indianNow.isoDate && ev.sourceType !== 'todo-added' && !ev.completed
    );
  }, [calendarEvents, indianNow.isoDate]);

  // Notifications for any Notes, Code, or PDF uploaded into the Shared section across all Resource Labs
  const sharedNotifications = useMemo<SharedUploadNotification[]>(() => {
    const moduleMap = new Map(workspace.resourceLabModules.map((m) => [m.id, m]));
    const items: SharedUploadNotification[] = [];
    for (const [moduleId, list] of Object.entries(sharedLabMaterials)) {
      const mod = moduleMap.get(moduleId);
      for (const mat of list) {
        items.push({
          id: `notif-${mat.id}`,
          moduleId,
          moduleShortLabel: mod?.shortLabel ?? 'LAB',
          moduleName: mod?.name ?? 'Resource Lab',
          accentKey: mod?.accentKey ?? 'aoa',
          materialId: mat.id,
          materialType: mat.materialType,
          title: mat.title,
          unitLabel: mat.unitLabel,
          date: mat.date,
          language: mat.language,
          uploadedBy: mat.uploadedBy,
          createdAt: mat.createdAt ?? 0,
        });
      }
    }
    return items.sort((a, b) => b.createdAt - a.createdAt);
  }, [sharedLabMaterials, workspace.resourceLabModules]);

  // Navigation handlers
  const handleSelectProfile = (profileId: ProfileId) => {
    setActiveProfileId(profileId);
    setActiveTab('dashboard');
    setOpenedSubjectId(null);
    setResourceLabOpen(false);
    setOpenedLabModuleId(null);
    setPendingLabMaterialTarget(null);
    setAddModalOpen(false);
    setSelectedTask(null);
    setSlotCreate(null);
    window.scrollTo({ top: 0 });
  };

  const handleSelectTab = (tab: ActiveTab) => {
    setActiveTab(tab);
    setOpenedSubjectId(null);
    setResourceLabOpen(false);
    setOpenedLabModuleId(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenSubject = (subjectId: string, fromTab?: 'dashboard' | 'subjects') => {
    setSubjectReturnTab(fromTab ?? (activeTab === 'subjects' ? 'subjects' : 'dashboard'));
    setOpenedSubjectId(subjectId);
    setResourceLabOpen(false);
    setOpenedLabModuleId(null);
    setActiveTab('subjects');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenResourceLab = () => {
    setOpenedSubjectId(null);
    setOpenedLabModuleId(null);
    setResourceLabOpen(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenLabModule = (moduleId: string) => {
    setResourceLabOpen(true);
    setOpenedLabModuleId(moduleId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectCalendarEvent = (ev: MainCalendarEvent) => {
    if (ev.sourceType === 'subject-event') {
      setSelectedTask({ kind: 'subject-event', id: ev.sourceId });
    } else {
      setSelectedTask({ kind: 'todo', id: ev.sourceId });
    }
  };

  const handleSelectSharedNotification = (notif: SharedUploadNotification) => {
    setOpenedSubjectId(null);
    setResourceLabOpen(true);
    setOpenedLabModuleId(notif.moduleId);
    setPendingLabMaterialTarget({
      materialId: notif.materialId,
      scope: 'shared',
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Quick Access mutations
  const handleUpdateQuickLink = (id: QuickAccessLink['id'], url: string) => {
    updateCurrentWorkspace((prev) => ({
      ...prev,
      quickLinks: prev.quickLinks.map((link) =>
        link.id === id ? { ...link, url } : link
      ),
    }));
  };

  // SUBJECTS mutations (completely separate from Resource Lab)
  const handleToggleTopic = (subjectId: string, unitId: string, topicId: string) => {
    updateCurrentWorkspace((prev) => ({
      ...prev,
      subjects: prev.subjects.map((subj) => {
        if (subj.id !== subjectId) return subj;
        return {
          ...subj,
          syllabus: subj.syllabus.map((unit) => {
            if (unit.id !== unitId) return unit;
            return {
              ...unit,
              topics: unit.topics.map((topic) => {
                if (topic.id !== topicId) return topic;
                const subs = topic.subtopics ?? [];
                if (subs.length > 0) {
                  const allDone = subs.every((s) => s.studied);
                  const nextState = !allDone;
                  return {
                    ...topic,
                    studied: nextState,
                    subtopics: subs.map((s) => ({ ...s, studied: nextState })),
                  };
                }
                return { ...topic, studied: !topic.studied };
              }),
            };
          }),
        };
      }),
    }));
  };

  const handleAddSubTopic = (
    subjectId: string,
    unitId: string,
    topicId: string,
    title: string
  ) => {
    updateCurrentWorkspace((prev) => ({
      ...prev,
      subjects: prev.subjects.map((subj) => {
        if (subj.id !== subjectId) return subj;
        return {
          ...subj,
          syllabus: subj.syllabus.map((unit) => {
            if (unit.id !== unitId) return unit;
            return {
              ...unit,
              topics: unit.topics.map((topic) =>
                topic.id === topicId
                  ? {
                      ...topic,
                      studied: false,
                      subtopics: [
                        ...(topic.subtopics ?? []),
                        {
                          id: `${currentProfileId}-subtopic-${Date.now()}`,
                          title,
                          studied: false,
                          locked: false,
                        },
                      ],
                    }
                  : topic
              ),
            };
          }),
        };
      }),
    }));
  };

  const handleToggleSubTopic = (
    subjectId: string,
    unitId: string,
    topicId: string,
    subTopicId: string
  ) => {
    updateCurrentWorkspace((prev) => ({
      ...prev,
      subjects: prev.subjects.map((subj) => {
        if (subj.id !== subjectId) return subj;
        return {
          ...subj,
          syllabus: subj.syllabus.map((unit) => {
            if (unit.id !== unitId) return unit;
            return {
              ...unit,
              topics: unit.topics.map((topic) => {
                if (topic.id !== topicId) return topic;
                const updatedSubs = (topic.subtopics ?? []).map((sub) =>
                  sub.id === subTopicId ? { ...sub, studied: !sub.studied } : sub
                );
                return {
                  ...topic,
                  studied:
                    updatedSubs.length > 0
                      ? updatedSubs.every((s) => s.studied)
                      : topic.studied,
                  subtopics: updatedSubs,
                };
              }),
            };
          }),
        };
      }),
    }));
  };

  const handleDeleteSubTopic = (
    subjectId: string,
    unitId: string,
    topicId: string,
    subTopicId: string
  ) => {
    updateCurrentWorkspace((prev) => ({
      ...prev,
      subjects: prev.subjects.map((subj) => {
        if (subj.id !== subjectId) return subj;
        return {
          ...subj,
          syllabus: subj.syllabus.map((unit) => {
            if (unit.id !== unitId) return unit;
            return {
              ...unit,
              topics: unit.topics.map((topic) => {
                if (topic.id !== topicId) return topic;
                const remainingSubs = (topic.subtopics ?? []).filter(
                  (sub) => sub.id !== subTopicId || sub.locked
                );
                return {
                  ...topic,
                  studied:
                    remainingSubs.length > 0
                      ? remainingSubs.every((s) => s.studied)
                      : topic.studied,
                  subtopics: remainingSubs,
                };
              }),
            };
          }),
        };
      }),
    }));
  };

  const handleAddSubject = (payload: {
    code: string;
    name: string;
    instructor: string;
    credits: number;
  }) => {
    const stamp = Date.now();
    const newId = `subj-${stamp}`;
    const shortLabel = payload.code.slice(0, 4).toUpperCase();
    const created: Subject = {
      id: newId,
      code: payload.code,
      shortLabel,
      name: payload.name,
      nextTopic: 'Core Foundations',
      classCount: 12,
      iconKey: 'book',
      instructor: payload.instructor,
      credits: payload.credits,
      semester: 'Semester 4 · 2024–25',
      room: 'LH-101',
      notes: [],
      conductMatrix: [
        {
          id: `${newId}-m1`,
          assessment: 'Mid-Term Written Test',
          unitsCovered: 'Units 1 – 2',
          format: 'Written · 90 mins',
          weightage: '30%',
          scheduledDate: indianNow.isoDate,
        },
      ],
      syllabus: [
        {
          id: `${newId}-u1`,
          unitNumber: 1,
          title: 'Core Foundations',
          topics: [
            {
              id: `${newId}-t1`,
              title: 'Introduction & Key Principles',
              hours: 3,
              studied: false,
              subtopics: [],
            },
          ],
        },
      ],
    };

    // Always ensure Resource Lab has a separate, unlinked lab module for every subject
    const independentLab: ResourceLabModule = {
      id: `rl-${stamp}`,
      accentKey: newId,
      code: `RL-${Math.floor(410 + (stamp % 80))}`,
      shortLabel: `${shortLabel} LAB`,
      name: `${payload.name} Resource Lab`,
      nextTopic: 'Starter Lab Materials',
      sessionCount: 8,
      iconKey: 'book',
      coordinator: payload.instructor,
      semester: 'Resource Lab · Independent',
      labRoom: 'Resource Lab',
      materials: [],
      conductMatrix: [
        {
          id: `rl-${stamp}-m1`,
          assessment: 'Practical Resource Checkpoint',
          unitsCovered: 'Lab Kits 1 – 2',
          format: 'Lab review · 60 mins',
          weightage: '50%',
          scheduledDate: indianNow.isoDate,
        },
      ],
      syllabus: [
        {
          id: `rl-${stamp}-u1`,
          unitNumber: 1,
          title: 'Core Lab Resources',
          topics: [
            {
              id: `rl-${stamp}-t1`,
              title: 'Kit 1: Starter Guides & Practice Exercises',
              hours: 2,
              studied: false,
            },
          ],
        },
      ],
    };

    updateCurrentWorkspace((prev) => ({
      ...prev,
      subjects: [...prev.subjects, created],
      resourceLabModules: [...prev.resourceLabModules, independentLab],
    }));
  };

  // RESOURCE LAB mutations (100% independent — never linked to Subjects or Main Calendar)
  const handleToggleLabTopic = (moduleId: string, unitId: string, topicId: string) => {
    updateCurrentWorkspace((prev) => ({
      ...prev,
      resourceLabModules: prev.resourceLabModules.map((mod) => {
        if (mod.id !== moduleId) return mod;
        return {
          ...mod,
          syllabus: mod.syllabus.map((unit) => {
            if (unit.id !== unitId) return unit;
            return {
              ...unit,
              topics: unit.topics.map((topic) =>
                topic.id === topicId ? { ...topic, studied: !topic.studied } : topic
              ),
            };
          }),
        };
      }),
    }));
  };

  const handleAddLabTopic = (
    moduleId: string,
    unitId: string,
    title: string,
    hours: number
  ) => {
    updateCurrentWorkspace((prev) => ({
      ...prev,
      resourceLabModules: prev.resourceLabModules.map((mod) => {
        if (mod.id !== moduleId) return mod;
        return {
          ...mod,
          syllabus: mod.syllabus.map((unit) => {
            if (unit.id !== unitId) return unit;
            return {
              ...unit,
              topics: [
                ...unit.topics,
                {
                  id: `lab-topic-${Date.now()}`,
                  title,
                  hours,
                  studied: false,
                },
              ],
            };
          }),
        };
      }),
    }));
  };

  const handleAddLabMaterial = (
    moduleId: string,
    item: Omit<LabMaterialItem, 'id'>
  ) => {
    const now = Date.now();
    const newItem: LabMaterialItem = {
      ...item,
      id: `${item.scope === 'shared' ? 'shared' : currentProfileId}-lab-mat-${now}`,
      uploadedBy: currentProfileId,
      createdAt: now,
    };
    if (item.scope === 'shared') {
      setSharedLabMaterials((prev) => ({
        ...prev,
        [moduleId]: [newItem, ...(prev[moduleId] ?? [])],
      }));
      return;
    }
    updateCurrentWorkspace((prev) => ({
      ...prev,
      resourceLabModules: prev.resourceLabModules.map((mod) =>
        mod.id === moduleId
          ? {
              ...mod,
              materials: [newItem, ...mod.materials],
            }
          : mod
      ),
    }));
  };

  const handleDeleteLabMaterial = (
    moduleId: string,
    materialId: string,
    scope: LabMaterialScope
  ) => {
    if (scope === 'shared') {
      setSharedLabMaterials((prev) => ({
        ...prev,
        [moduleId]: (prev[moduleId] ?? []).filter((m) => m.id !== materialId),
      }));
      return;
    }
    updateCurrentWorkspace((prev) => ({
      ...prev,
      resourceLabModules: prev.resourceLabModules.map((mod) =>
        mod.id === moduleId
          ? {
              ...mod,
              materials: mod.materials.filter((m) => m.id !== materialId),
            }
          : mod
      ),
    }));
  };

  const handleAddLabConductItem = (moduleId: string, item: Omit<ConductItem, 'id'>) => {
    const id = `lab-conduct-${Date.now()}`;
    updateCurrentWorkspace((prev) => ({
      ...prev,
      resourceLabModules: prev.resourceLabModules.map((mod) =>
        mod.id === moduleId
          ? { ...mod, conductMatrix: [...mod.conductMatrix, { ...item, id }] }
          : mod
      ),
    }));
  };

  const handleAddLabModule = (payload: {
    code: string;
    name: string;
    coordinator: string;
    labRoom: string;
  }) => {
    const newId = `rl-${Date.now()}`;
    const created: ResourceLabModule = {
      id: newId,
      accentKey: 'iot',
      code: `RL-${Math.floor(410 + Math.random() * 80)}`,
      shortLabel: payload.code.slice(0, 10).toUpperCase(),
      name: payload.name,
      nextTopic: 'Starter Lab Setup',
      sessionCount: 8,
      iconKey: 'book',
      coordinator: payload.coordinator,
      semester: 'Resource Lab · Independent',
      labRoom: payload.labRoom,
      materials: [],
      conductMatrix: [
        {
          id: `${newId}-m1`,
          assessment: 'Lab Journal & Practical Check',
          unitsCovered: 'Experiments 1 – 3',
          format: 'Bench demo · 60 mins',
          weightage: '50%',
          scheduledDate: indianNow.isoDate,
        },
      ],
      syllabus: [
        {
          id: `${newId}-u1`,
          unitNumber: 1,
          title: 'Core Practicals',
          topics: [
            {
              id: `${newId}-t1`,
              title: 'Exp 1: Environment Setup & Starter Exercise',
              hours: 2,
              studied: false,
            },
          ],
        },
      ],
    };
    updateCurrentWorkspace((prev) => ({
      ...prev,
      resourceLabModules: [...prev.resourceLabModules, created],
    }));
  };

  // To-Do & Calendar mutations (Adding Date is strictly locked to the current system date)
  const handleAddTodo = (todo: Omit<TodoItem, 'id'>) => {
    const lockedCurrentDate = getIndianDateTimeInfo().isoDate;
    updateCurrentWorkspace((prev) => ({
      ...prev,
      todos: [
        {
          ...todo,
          addedDate: lockedCurrentDate,
          id: `${currentProfileId}-todo-${Date.now()}`,
        },
        ...prev.todos,
      ],
    }));
  };

  const handleUpdateTodo = (
    id: string,
    patch: Partial<Omit<TodoItem, 'id' | 'addedDate'>>
  ) => {
    updateCurrentWorkspace((prev) => ({
      ...prev,
      todos: prev.todos.map((t) =>
        t.id === id ? { ...t, ...patch, addedDate: t.addedDate } : t
      ),
    }));
  };

  const handleToggleTodo = (id: string) => {
    updateCurrentWorkspace((prev) => ({
      ...prev,
      todos: prev.todos.map((t) =>
        t.id === id ? { ...t, completed: !t.completed } : t
      ),
    }));
  };

  const handleDeleteTodo = (id: string) => {
    updateCurrentWorkspace((prev) => ({
      ...prev,
      todos: prev.todos.filter((t) => t.id !== id),
    }));
  };

  const handleAddSubjectEvent = (event: Omit<SubjectScheduleEvent, 'id'>) => {
    updateCurrentWorkspace((prev) => ({
      ...prev,
      subjectEvents: [
        ...prev.subjectEvents,
        { ...event, id: `${currentProfileId}-se-${Date.now()}` },
      ],
    }));
  };

  const handleUpdateSubjectEvent = (
    id: string,
    patch: Partial<Omit<SubjectScheduleEvent, 'id'>>
  ) => {
    updateCurrentWorkspace((prev) => ({
      ...prev,
      subjectEvents: prev.subjectEvents.map((ev) =>
        ev.id === id ? { ...ev, ...patch } : ev
      ),
    }));
  };

  const handleToggleSubjectEvent = (id: string) => {
    updateCurrentWorkspace((prev) => ({
      ...prev,
      subjectEvents: prev.subjectEvents.map((ev) =>
        ev.id === id ? { ...ev, completed: !ev.completed } : ev
      ),
    }));
  };

  const handleDeleteSubjectEvent = (id: string) => {
    updateCurrentWorkspace((prev) => ({
      ...prev,
      subjectEvents: prev.subjectEvents.filter((ev) => ev.id !== id),
    }));
  };

  // Profile Chooser Screen (Initial Entry)
  if (!activeProfileId) {
    return (
      <ProfileSelector
        theme={selectorTheme}
        playIntro={!hasPlayedIntro}
        onIntroComplete={() => setHasPlayedIntro(true)}
        onToggleTheme={handleToggleSelectorTheme}
        onSelectProfile={handleSelectProfile}
      />
    );
  }

  return (
    <div className="min-h-[100dvh] w-full overflow-x-clip workspace-canvas text-[#18181B] dark:text-[#F4F4F5] flex flex-col transition-colors">
      <TopBar
        todayIso={indianNow.isoDate}
        activeTab={activeTab}
        activeProfile={activeProfileMeta}
        theme={profileThemes[currentProfileId]}
        availableThemes={availableThemes}
        subjects={workspace.subjects}
        upcomingEvents={upcomingEvents}
        sharedNotifications={sharedNotifications}
        onSelectTheme={handleSelectProfileTheme}
        onSelectTab={handleSelectTab}
        onOpenSubject={(id) => handleOpenSubject(id)}
        onSelectCalendarEvent={handleSelectCalendarEvent}
        onSelectSharedNotification={handleSelectSharedNotification}
        onSwitchProfile={handleSelectProfile}
        onOpenProfileChooser={() => {
          setActiveProfileId(null);
          setOpenedSubjectId(null);
          setResourceLabOpen(false);
          setOpenedLabModuleId(null);
          setPendingLabMaterialTarget(null);
          setAddModalOpen(false);
          setSelectedTask(null);
          setSlotCreate(null);
        }}
      />

      <main
        key={currentProfileId}
        className="flex-1 w-full max-w-[1320px] mx-auto px-3.5 sm:px-6 lg:px-7 py-5 sm:py-8 lg:py-10 pb-[max(1.5rem,env(safe-area-inset-bottom))]"
      >
        {resourceLabOpen ? (
          openedLabModuleId ? (
            <ResourceLabDetailPage
              todayIso={indianNow.isoDate}
              activeProfileName={activeProfileMeta.name}
              modules={workspace.resourceLabModules}
              sharedMaterialsMap={sharedLabMaterials}
              selectedModuleId={openedLabModuleId}
              initialMaterialTarget={pendingLabMaterialTarget}
              onConsumeMaterialTarget={() => setPendingLabMaterialTarget(null)}
              onSelectModule={setOpenedLabModuleId}
              onBack={() => setOpenedLabModuleId(null)}
              onToggleTopic={handleToggleLabTopic}
              onAddTopic={handleAddLabTopic}
              onAddMaterial={handleAddLabMaterial}
              onDeleteMaterial={handleDeleteLabMaterial}
              onAddConductItem={handleAddLabConductItem}
            />
          ) : (
            <ResourceLabPage
              modules={workspace.resourceLabModules}
              onBack={() => {
                setResourceLabOpen(false);
                setActiveTab('dashboard');
              }}
              onOpenModule={handleOpenLabModule}
              onAddModule={handleAddLabModule}
            />
          )
        ) : openedSubjectId ? (
          <SubjectDetailPage
            todayIso={indianNow.isoDate}
            subjects={workspace.subjects}
            todos={workspace.todos}
            subjectEvents={workspace.subjectEvents}
            selectedSubjectId={openedSubjectId}
            backLabel={
              subjectReturnTab === 'subjects'
                ? 'Back to Subjects'
                : 'Back to Dashboard'
            }
            onSelectSubject={setOpenedSubjectId}
            onBack={() => {
              setOpenedSubjectId(null);
              setActiveTab(subjectReturnTab);
            }}
            onToggleTopic={handleToggleTopic}
            onAddSubTopic={handleAddSubTopic}
            onToggleSubTopic={handleToggleSubTopic}
            onDeleteSubTopic={handleDeleteSubTopic}
            onToggleTodo={handleToggleTodo}
            onToggleSubjectEvent={handleToggleSubjectEvent}
            onSelectTask={setSelectedTask}
            onOpenAddSubmission={(subjectId) =>
              setSlotCreate({ date: indianNow.isoDate, layer: subjectId })
            }
          />
        ) : activeTab === 'dashboard' ? (
          <div className="space-y-8 sm:space-y-11">
            {/* Greeting Header driven by Indian Standard Time (Asia/Kolkata) */}
            <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="min-w-0">
                <p className="text-[12px] sm:text-[12.5px] font-mono tracking-wide text-[#71717A] dark:text-[#A1A1AA] mb-1.5">
                  {indianNow.formattedDate}
                </p>
                <h1 className="font-grotesk text-[28px] sm:text-[34px] md:text-[40px] font-bold tracking-[-0.03em] text-[#18181B] dark:text-[#F4F4F5] leading-[1.1] text-balance">
                  {indianNow.greeting}, {activeProfileMeta.name}.
                </h1>
                <p className="text-[13.5px] sm:text-[14.5px] text-[#71717A] dark:text-[#A1A1AA] mt-2">
                  You have {workspace.subjects.length} subjects and a productive week ahead.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setAddModalOpen(true)}
                className="self-start sm:self-auto inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#18181B] dark:bg-[#F4F4F5] hover:bg-[#27272A] dark:hover:bg-white text-white dark:text-[#18181B] text-[13.5px] font-grotesk font-semibold shadow-[0_6px_20px_rgba(0,0,0,0.14)] hover:-translate-y-0.5 transition-all cursor-pointer whitespace-nowrap shrink-0"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                <span>Add to-do</span>
              </button>
            </header>

            {/* Section 1: Quick Access (Independent Resource Lab & Google Meet) */}
            <QuickAccessSection
              links={workspace.quickLinks}
              onOpenResourceLab={handleOpenResourceLab}
              onUpdateLinkUrl={handleUpdateQuickLink}
            />

            {/* Section 2: My Subjects (responsive multi-column grid) */}
            <SubjectsSection
              subjects={workspace.subjects}
              onOpenSubject={(id) => handleOpenSubject(id, 'dashboard')}
              onViewAllSubjects={() => handleSelectTab('subjects')}
            />

            {/* Section 3: Main Calendar + Coming Up Sidebar */}
            <MainCalendarSection
              todayIso={indianNow.isoDate}
              subjects={workspace.subjects}
              calendarEvents={calendarEvents}
              onSelectTask={setSelectedTask}
              onOpenSlotCreate={(dateIso, layer) =>
                setSlotCreate({ date: dateIso, layer })
              }
            />
          </div>
        ) : activeTab === 'subjects' ? (
          <SubjectsPage
            subjects={workspace.subjects}
            onOpenSubject={(id) => handleOpenSubject(id, 'subjects')}
            onAddSubject={handleAddSubject}
          />
        ) : activeTab === 'calendar' ? (
          <div className="space-y-6 sm:space-y-8">
            <header>
              <h1 className="font-grotesk text-[28px] sm:text-[34px] md:text-[36px] font-bold tracking-[-0.03em] text-[#18181B] dark:text-[#F4F4F5] leading-[1.1]">
                Calendar
              </h1>
              <p className="text-[13.5px] sm:text-[14px] text-[#71717A] dark:text-[#A1A1AA] mt-1">
                Subject sessions and personal deadlines together
              </p>
            </header>

            <MainCalendarSection
              todayIso={indianNow.isoDate}
              subjects={workspace.subjects}
              calendarEvents={calendarEvents}
              onSelectTask={setSelectedTask}
              onOpenSlotCreate={(dateIso, layer) =>
                setSlotCreate({ date: dateIso, layer })
              }
            />
          </div>
        ) : (
          <TasksPage
            todos={workspace.todos}
            subjects={workspace.subjects}
            onOpenAddTask={() => setAddModalOpen(true)}
            onToggleTodo={handleToggleTodo}
            onDeleteTodo={handleDeleteTodo}
            onSelectTodo={(id) => setSelectedTask({ kind: 'todo', id })}
          />
        )}
      </main>

      {/* Shared Modals (keyed per profile so no form state leaks across profiles) */}
      <AddEntryModal
        key={`add-${currentProfileId}`}
        open={addModalOpen}
        todayIso={indianNow.isoDate}
        subjects={workspace.subjects}
        onClose={() => setAddModalOpen(false)}
        onAddTodo={handleAddTodo}
      />

      <TaskDetailModal
        key={`detail-${currentProfileId}`}
        target={selectedTask}
        subjects={workspace.subjects}
        todos={workspace.todos}
        subjectEvents={workspace.subjectEvents}
        onClose={() => setSelectedTask(null)}
        onToggleTodo={handleToggleTodo}
        onUpdateTodo={handleUpdateTodo}
        onDeleteTodo={handleDeleteTodo}
        onUpdateSubjectEvent={handleUpdateSubjectEvent}
        onToggleSubjectEvent={handleToggleSubjectEvent}
        onDeleteSubjectEvent={handleDeleteSubjectEvent}
      />

      <QuickSlotCreateModal
        key={`slot-${currentProfileId}`}
        slotDate={slotCreate?.date ?? null}
        todayIso={indianNow.isoDate}
        defaultLayer={slotCreate?.layer ?? 'personal'}
        subjects={workspace.subjects}
        onClose={() => setSlotCreate(null)}
        onAddTodo={handleAddTodo}
        onAddSubjectEvent={handleAddSubjectEvent}
      />
    </div>
  );
}
