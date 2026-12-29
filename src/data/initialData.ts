import {
  LabResource,
  ProfileId,
  ProfileMeta,
  ProfileWorkspaceState,
  QuickAccessLink,
  ResourceLabModule,
  Subject,
  SubjectScheduleEvent,
  TodoItem,
} from '../types/academic';
import { INITIAL_RESOURCE_LAB_MODULES } from './resourceLabData';
import { buildTimetableCalendarEvents } from './timetableData';
import { addDaysToIso, getIndianDateTimeInfo, toIsoDate } from '../utils/calendarUtils';

export const TODAY_ISO = getIndianDateTimeInfo().isoDate;

export const ACTIVE_PROFILE: ProfileMeta = {
  id: 'cm-3',
  badge: 'S3',
  chipBadge: '3',
  name: 'SYCM3',
  department: 'Computer Engineering',
  semester: 'Semester 4',
  accent: 'emerald',
};

export const PROFILES: ProfileMeta[] = [ACTIVE_PROFILE];

export const INITIAL_QUICK_ACCESS: QuickAccessLink[] = [
  {
    id: 'resource-lab',
    label: 'Resource Lab',
    subtitle: 'Browse study materials',
    url: '#resource-lab',
    actionLabel: 'Open Lab',
  },
  {
    id: 'google-meet',
    label: 'Google Meet',
    subtitle: 'Join or start a class',
    url: 'https://meet.google.com',
    actionLabel: 'Join Meet',
  },
];

export const INITIAL_LAB_RESOURCES: LabResource[] = [
  {
    id: 'lab-1',
    title: 'AOA Dynamic Programming & Graph Lab Pack',
    subjectCode: 'AOA',
    format: 'Markdown + Test Cases',
    updatedAt: '2026-12-08',
    summary: 'Divide-and-conquer benchmarks, Dijkstra, Knapsack, and backtracking templates.',
    url: 'https://example.org/aoa-lab-pack',
  },
  {
    id: 'lab-2',
    title: 'DBMS Normalization & SQL Query Workbook',
    subjectCode: 'DBMS',
    format: 'SQL Exercises',
    updatedAt: '2026-12-07',
    summary: 'B+ Tree indexing, BCNF decomposition walkthroughs, and transaction isolation demos.',
    url: 'https://example.org/dbms-workbook',
  },
  {
    id: 'lab-3',
    title: 'IoT ESP32 Sensor & MQTT Interfacing Guide',
    subjectCode: 'IOT',
    format: 'Wiring Guide · 16 pages',
    updatedAt: '2026-12-09',
    summary: 'DHT22, ultrasonic sensor schematics, and lightweight MQTT telemetry sketches.',
    url: 'https://example.org/iot-esp32-guide',
  },
  {
    id: 'lab-4',
    title: 'Skill Based Lab — Python Data & Automation Notebooks',
    subjectCode: 'SBL',
    format: 'Jupyter Notebooks',
    updatedAt: '2026-12-10',
    summary: 'NumPy, Pandas, file parsing, and REST API scripting lab exercises.',
    url: 'https://example.org/python-skill-lab',
  },
];

export const INITIAL_SUBJECTS: Subject[] = [
  {
    id: 'aoa',
    code: 'CS401',
    shortLabel: 'AOA',
    name: 'Analysis of Algorithms',
    nextTopic: 'Dynamic Programming',
    classCount: 18,
    iconKey: 'command',
    instructor: 'Dr. Meera Kulkarni',
    credits: 4,
    semester: 'Semester 4 · 2024–25',
    room: 'LH-204',
    notes: [],
    assessmentScheme: {
      theory: {
        cia: { mse: '20', cce: '20' },
        ese: { max: '60' },
        total: { max: '100', min: '40' },
      },
      tutorial: { max: '-', min: '-' },
      practical: {
        ciap: { max: '10' },
        esep: { max: '15' },
        total: { max: '25', min: '10' },
      },
      sla: { max: '25', min: '10' },
    },
    conductMatrix: [
      {
        id: 'aoa-m1',
        assessment: 'Mid-Term Written Test',
        unitsCovered: 'Units 1 – 2',
        format: 'Written closed-book · 90 mins',
        weightage: '25%',
        scheduledDate: '2026-12-08',
      },
      {
        id: 'aoa-m2',
        assessment: 'Algorithm Design Lab Evaluation',
        unitsCovered: 'Greedy, DP & Backtracking',
        format: 'Live coding + complexity viva',
        weightage: '25%',
        scheduledDate: '2026-12-22',
      },
      {
        id: 'aoa-m3',
        assessment: 'End-Term Theory Examination',
        unitsCovered: 'Units 1 – 4 (Full Syllabus)',
        format: 'Written comprehensive · 3 hrs',
        weightage: '50%',
        scheduledDate: '2026-12-28',
      },
    ],
    syllabus: [
      {
        id: 'aoa-u1',
        unitNumber: 1,
        title: 'Iterative and Recursive Algorithms',
        topics: [
          {
            id: 'aoa-1-1',
            title: '1.1 Introduction',
            hours: 0,
            studied: false,
            subtopics: [
              { id: 'aoa-1-1-1', title: 'Importance and applications of algorithm analysis', studied: false, locked: true },
              { id: 'aoa-1-1-2', title: 'Performance analysis', studied: false, locked: true },
              { id: 'aoa-1-1-3', title: 'Space complexity', studied: false, locked: true },
              { id: 'aoa-1-1-4', title: 'Time complexity', studied: false, locked: true },
              { id: 'aoa-1-1-5', title: 'Growth of functions', studied: false, locked: true },
              { id: 'aoa-1-1-6', title: 'Big-Oh notation', studied: false, locked: true },
              { id: 'aoa-1-1-7', title: 'Omega notation', studied: false, locked: true },
              { id: 'aoa-1-1-8', title: 'Theta notation', studied: false, locked: true },
            ],
          },
          {
            id: 'aoa-1-2',
            title: '1.2 Overview of types of Algorithms',
            hours: 0,
            studied: false,
            subtopics: [
              { id: 'aoa-1-2-1', title: 'Iterative algorithms', studied: false, locked: true },
              { id: 'aoa-1-2-2', title: 'Recursive algorithms', studied: false, locked: true },
              { id: 'aoa-1-2-3', title: 'Randomized algorithms', studied: false, locked: true },
              { id: 'aoa-1-2-4', title: 'Divide and conquer algorithms', studied: false, locked: true },
              { id: 'aoa-1-2-5', title: 'Greedy method', studied: false, locked: true },
              { id: 'aoa-1-2-6', title: 'Dynamic programming', studied: false, locked: true },
              { id: 'aoa-1-2-7', title: 'Backtracking', studied: false, locked: true },
              { id: 'aoa-1-2-8', title: 'Branch and bound', studied: false, locked: true },
              { id: 'aoa-1-2-9', title: 'String-matching algorithms', studied: false, locked: true },
              { id: 'aoa-1-2-10', title: 'Amortized algorithms', studied: false, locked: true },
              { id: 'aoa-1-2-11', title: 'P and NP class algorithms', studied: false, locked: true },
            ],
          },
          {
            id: 'aoa-1-3',
            title: '1.3 Iterative Algorithms',
            hours: 0,
            studied: false,
            subtopics: [
              { id: 'aoa-1-3-1', title: 'Analysis of Selection Sort', studied: false, locked: true },
              { id: 'aoa-1-3-2', title: 'Analysis of Insertion Sort', studied: false, locked: true },
            ],
          },
          {
            id: 'aoa-1-4',
            title: '1.4 Recurrence Relations',
            hours: 0,
            studied: false,
            subtopics: [
              { id: 'aoa-1-4-1', title: 'Substitution method', studied: false, locked: true },
              { id: 'aoa-1-4-2', title: 'Recursion tree method', studied: false, locked: true },
              { id: 'aoa-1-4-3', title: 'Master method', studied: false, locked: true },
            ],
          },
          {
            id: 'aoa-1-5',
            title: '1.5 Divide and Conquer Algorithms',
            hours: 0,
            studied: false,
            subtopics: [
              { id: 'aoa-1-5-1', title: 'Analysis of Quick Sort', studied: false, locked: true },
              { id: 'aoa-1-5-2', title: 'Analysis of Merge Sort', studied: false, locked: true },
            ],
          },
        ],
      },
      {
        id: 'aoa-u2',
        unitNumber: 2,
        title: 'Greedy Method Approach',
        topics: [
          {
            id: 'aoa-2-1',
            title: '2.1 General Method',
            hours: 0,
            studied: false,
            subtopics: [
              { id: 'aoa-2-1-1', title: 'Introduction to Greedy Method', studied: false, locked: true },
              { id: 'aoa-2-1-2', title: 'General characteristics', studied: false, locked: true },
              { id: 'aoa-2-1-3', title: 'Greedy choice property', studied: false, locked: true },
              { id: 'aoa-2-1-4', title: 'Optimal substructure', studied: false, locked: true },
            ],
          },
          {
            id: 'aoa-2-2',
            title: '2.2 Fractional Knapsack Problem',
            hours: 0,
            studied: false,
            subtopics: [
              { id: 'aoa-2-2-1', title: 'Problem definition', studied: false, locked: true },
              { id: 'aoa-2-2-2', title: 'Algorithm', studied: false, locked: true },
              { id: 'aoa-2-2-3', title: 'Time complexity analysis', studied: false, locked: true },
            ],
          },
          {
            id: 'aoa-2-3',
            title: '2.3 Job Sequencing with Deadlines',
            hours: 0,
            studied: false,
            subtopics: [
              { id: 'aoa-2-3-1', title: 'Problem formulation', studied: false, locked: true },
              { id: 'aoa-2-3-2', title: 'Algorithm', studied: false, locked: true },
              { id: 'aoa-2-3-3', title: 'Time complexity analysis', studied: false, locked: true },
            ],
          },
          {
            id: 'aoa-2-4',
            title: '2.4 Minimum Cost Spanning Trees',
            hours: 0,
            studied: false,
            subtopics: [
              { id: 'aoa-2-4-1', title: "Kruskal's algorithm", studied: false, locked: true },
              { id: 'aoa-2-4-2', title: "Prim's algorithm", studied: false, locked: true },
              { id: 'aoa-2-4-3', title: 'Comparison', studied: false, locked: true },
              { id: 'aoa-2-4-4', title: 'Applications', studied: false, locked: true },
            ],
          },
          {
            id: 'aoa-2-5',
            title: '2.5 Single Source Shortest Path',
            hours: 0,
            studied: false,
            subtopics: [
              { id: 'aoa-2-5-1', title: "Dijkstra's algorithm", studied: false, locked: true },
              { id: 'aoa-2-5-2', title: 'Implementation', studied: false, locked: true },
              { id: 'aoa-2-5-3', title: 'Time complexity', studied: false, locked: true },
              { id: 'aoa-2-5-4', title: 'Limitations', studied: false, locked: true },
            ],
          },
        ],
      },
      {
        id: 'aoa-u3',
        unitNumber: 3,
        title: 'Dynamic Programming Approach',
        topics: [
          {
            id: 'aoa-3-1',
            title: '3.1 General Method',
            hours: 0,
            studied: false,
            subtopics: [
              { id: 'aoa-3-1-1', title: 'Introduction to Dynamic Programming', studied: false, locked: true },
              { id: 'aoa-3-1-2', title: 'Characteristics of dynamic programming', studied: false, locked: true },
              { id: 'aoa-3-1-3', title: 'Overlapping subproblems', studied: false, locked: true },
              { id: 'aoa-3-1-4', title: 'Optimal substructure', studied: false, locked: true },
              { id: 'aoa-3-1-5', title: 'Comparison with divide and conquer', studied: false, locked: true },
            ],
          },
          {
            id: 'aoa-3-2',
            title: '3.2 0/1 Knapsack Problem',
            hours: 0,
            studied: false,
            subtopics: [
              { id: 'aoa-3-2-1', title: 'Problem definition', studied: false, locked: true },
              { id: 'aoa-3-2-2', title: 'Analysis using recursive and dynamic programming solutions', studied: false, locked: true },
            ],
          },
          {
            id: 'aoa-3-3',
            title: '3.3 Longest Common Subsequence',
            hours: 0,
            studied: false,
            subtopics: [
              { id: 'aoa-3-3-1', title: 'Problem definition', studied: false, locked: true },
              { id: 'aoa-3-3-2', title: 'Dynamic programming approach', studied: false, locked: true },
              { id: 'aoa-3-3-3', title: 'Construction of LCS table', studied: false, locked: true },
              { id: 'aoa-3-3-4', title: 'Time complexity', studied: false, locked: true },
            ],
          },
          {
            id: 'aoa-3-4',
            title: '3.4 Single Source Shortest Path',
            hours: 0,
            studied: false,
            subtopics: [
              { id: 'aoa-3-4-1', title: 'Bellman Ford Algorithm', studied: false, locked: true },
              { id: 'aoa-3-4-2', title: 'Negative weight edge handling', studied: false, locked: true },
              { id: 'aoa-3-4-3', title: 'Algorithm steps', studied: false, locked: true },
              { id: 'aoa-3-4-4', title: 'Time complexity', studied: false, locked: true },
              { id: 'aoa-3-4-5', title: 'Detection of negative cycles', studied: false, locked: true },
            ],
          },
          {
            id: 'aoa-3-5',
            title: '3.5 Travelling Salesperson Problem',
            hours: 0,
            studied: false,
            subtopics: [
              { id: 'aoa-3-5-1', title: 'Problem statement', studied: false, locked: true },
              { id: 'aoa-3-5-2', title: 'Dynamic programming approach', studied: false, locked: true },
              { id: 'aoa-3-5-3', title: 'Time complexity analysis', studied: false, locked: true },
            ],
          },
          {
            id: 'aoa-3-6',
            title: '3.6 Multistage Graphs',
            hours: 0,
            studied: false,
            subtopics: [
              { id: 'aoa-3-6-1', title: 'Problem definition', studied: false, locked: true },
              { id: 'aoa-3-6-2', title: 'Dynamic programming approach', studied: false, locked: true },
              { id: 'aoa-3-6-3', title: 'Shortest path computation', studied: false, locked: true },
            ],
          },
        ],
      },
      {
        id: 'aoa-u4',
        unitNumber: 4,
        title: 'Backtracking and String-Matching Algorithms',
        topics: [
          {
            id: 'aoa-4-1',
            title: '4.1 General Method',
            hours: 0,
            studied: false,
            subtopics: [
              { id: 'aoa-4-1-1', title: 'Introduction to backtracking', studied: false, locked: true },
              { id: 'aoa-4-1-2', title: 'Recursive problem-solving', studied: false, locked: true },
              { id: 'aoa-4-1-3', title: 'Pruning of the solution space', studied: false, locked: true },
              { id: 'aoa-4-1-4', title: 'General structure of backtracking algorithms', studied: false, locked: true },
            ],
          },
          {
            id: 'aoa-4-2',
            title: '4.2 Types of Backtracking',
            hours: 0,
            studied: false,
            subtopics: [
              { id: 'aoa-4-2-1', title: "Constraint Satisfaction Problem - N Queen's Problem", studied: false, locked: true },
              { id: 'aoa-4-2-2', title: 'Puzzle Solving - 15-Puzzle Problem', studied: false, locked: true },
              { id: 'aoa-4-2-3', title: 'Subset and Permutation Generation - Sum of Subsets Problem', studied: false, locked: true },
            ],
          },
          {
            id: 'aoa-4-3',
            title: '4.3 String Matching Algorithms',
            hours: 0,
            studied: false,
            subtopics: [
              { id: 'aoa-4-3-1', title: 'The Naïve String-Matching Algorithm', studied: false, locked: true },
              { id: 'aoa-4-3-2', title: 'The Rabin-Karp Algorithm', studied: false, locked: true },
              { id: 'aoa-4-3-3', title: 'The Knuth-Morris-Pratt (KMP) Algorithm', studied: false, locked: true },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'dbms',
    code: 'CS402',
    shortLabel: 'DBMS',
    name: 'Database Management Systems',
    nextTopic: 'Normalization',
    classCount: 16,
    iconKey: 'disc',
    instructor: 'Prof. Sneha Iyer',
    credits: 4,
    semester: 'Semester 4 · 2024–25',
    room: 'LH-210',
    notes: [],
    assessmentScheme: {
      theory: {
        cia: { mse: '20', cce: '20' },
        ese: { max: '60' },
        total: { max: '100', min: '40' },
      },
      tutorial: { max: '-', min: '-' },
      practical: {
        ciap: { max: '10' },
        esep: { max: '15' },
        total: { max: '25', min: '10' },
      },
      sla: { max: '25', min: '10' },
    },
    conductMatrix: [
      {
        id: 'dbms-m1',
        assessment: 'Mid-Term Written Test',
        unitsCovered: 'Units 1 – 2',
        format: 'Written · 90 mins',
        weightage: '25%',
        scheduledDate: '2026-12-11',
      },
      {
        id: 'dbms-m2',
        assessment: 'SQL & Transaction Lab Practical',
        unitsCovered: 'SQL Joins, Views, Triggers & Indexing',
        format: 'Database lab test · 2 hrs',
        weightage: '25%',
        scheduledDate: '2026-12-23',
      },
      {
        id: 'dbms-m3',
        assessment: 'End-Term Theory Examination',
        unitsCovered: 'Units 1 – 3 (Full Syllabus)',
        format: 'Written · 3 hrs',
        weightage: '50%',
        scheduledDate: '2026-12-29',
      },
    ],
    syllabus: [
      {
        id: 'dbms-u1',
        unitNumber: 1,
        title: 'Introduction to DBMS and ER Modeling',
        topics: [
          {
            id: 'dbms-1-1',
            title: '1.1 Introduction & Characteristics of DBMS',
            hours: 0,
            studied: false,
            subtopics: [
              { id: 'dbms-1-1-1', title: 'Applications of DBMS in various domains', studied: false, locked: true },
              { id: 'dbms-1-1-2', title: 'Introduction', studied: false, locked: true },
              { id: 'dbms-1-1-3', title: 'Characteristics of databases', studied: false, locked: true },
              { id: 'dbms-1-1-4', title: 'File system v/s Database system', studied: false, locked: true },
            ],
          },
          {
            id: 'dbms-1-2',
            title: '1.2 Data Abstraction, Architecture & DBA',
            hours: 0,
            studied: false,
            subtopics: [
              { id: 'dbms-1-2-1', title: 'Levels of Data abstraction', studied: false, locked: true },
              { id: 'dbms-1-2-2', title: 'Data Independence', studied: false, locked: true },
              { id: 'dbms-1-2-3', title: 'DBMS Architecture', studied: false, locked: true },
              { id: 'dbms-1-2-4', title: 'Role of Database Administrator (DBA)', studied: false, locked: true },
            ],
          },
          {
            id: 'dbms-1-3',
            title: '1.3 Entity Types, Attributes, Keys & Relationships',
            hours: 0,
            studied: false,
            subtopics: [
              { id: 'dbms-1-3-1', title: 'Entity types: Strong and weak entities', studied: false, locked: true },
              { id: 'dbms-1-3-2', title: 'Attributes: Types of attributes', studied: false, locked: true },
              { id: 'dbms-1-3-3', title: 'Keys in ER model', studied: false, locked: true },
              { id: 'dbms-1-3-4', title: 'Relationships and relationship sets', studied: false, locked: true },
            ],
          },
          {
            id: 'dbms-1-4',
            title: '1.4 Constraints & Extended ER Concepts',
            hours: 0,
            studied: false,
            subtopics: [
              { id: 'dbms-1-4-1', title: 'Cardinality and participation constraints', studied: false, locked: true },
              { id: 'dbms-1-4-2', title: 'Generalization and specialization', studied: false, locked: true },
              { id: 'dbms-1-4-3', title: 'Aggregation', studied: false, locked: true },
            ],
          },
        ],
      },
      {
        id: 'dbms-u2',
        unitNumber: 2,
        title: 'Relational Model and Database Design',
        topics: [
          {
            id: 'dbms-2-1',
            title: '2.1 Relational Model & Keys',
            hours: 0,
            studied: false,
            subtopics: [
              { id: 'dbms-2-1-1', title: 'Relational model concepts', studied: false, locked: true },
              { id: 'dbms-2-1-2', title: 'Relational schema', studied: false, locked: true },
              { id: 'dbms-2-1-3', title: 'Types of keys', studied: false, locked: true },
            ],
          },
          {
            id: 'dbms-2-2',
            title: '2.2 ER to Relational Mapping',
            hours: 0,
            studied: false,
            subtopics: [
              { id: 'dbms-2-2-1', title: 'Mapping entities and relationships to tables', studied: false, locked: true },
            ],
          },
          {
            id: 'dbms-2-3',
            title: '2.3 Relational Database Design & Functional Dependencies',
            hours: 0,
            studied: false,
            subtopics: [
              { id: 'dbms-2-3-1', title: 'Relational Database Design issues and Pitfalls', studied: false, locked: true },
              { id: 'dbms-2-3-2', title: 'Functional Dependencies', studied: false, locked: true },
            ],
          },
          {
            id: 'dbms-2-4',
            title: '2.4 Normalization',
            hours: 0,
            studied: false,
            subtopics: [
              { id: 'dbms-2-4-1', title: 'First Normal Form (1NF)', studied: false, locked: true },
              { id: 'dbms-2-4-2', title: 'Second Normal Form (2NF)', studied: false, locked: true },
              { id: 'dbms-2-4-3', title: 'Third Normal Form (3NF)', studied: false, locked: true },
              { id: 'dbms-2-4-4', title: 'Boyce-Codd Normal Form (BCNF)', studied: false, locked: true },
            ],
          },
        ],
      },
      {
        id: 'dbms-u3',
        unitNumber: 3,
        title: 'Query Languages',
        topics: [
          {
            id: 'dbms-3-1',
            title: '3.1 Overview of SQL & DDL',
            hours: 0,
            studied: false,
            subtopics: [
              { id: 'dbms-3-1-1', title: 'Overview of SQL', studied: false, locked: true },
              { id: 'dbms-3-1-2', title: 'Data Definition Commands', studied: false, locked: true },
            ],
          },
          {
            id: 'dbms-3-2',
            title: '3.2 Integrity Constraints & DCL',
            hours: 0,
            studied: false,
            subtopics: [
              { id: 'dbms-3-2-1', title: 'Key constraints', studied: false, locked: true },
              { id: 'dbms-3-2-2', title: 'Domain Constraints', studied: false, locked: true },
              { id: 'dbms-3-2-3', title: 'Referential integrity', studied: false, locked: true },
              { id: 'dbms-3-2-4', title: 'Check constraints', studied: false, locked: true },
              { id: 'dbms-3-2-5', title: 'Data Control commands', studied: false, locked: true },
            ],
          },
          {
            id: 'dbms-3-3',
            title: '3.3 DML, Set/String Operations & Aggregates',
            hours: 0,
            studied: false,
            subtopics: [
              { id: 'dbms-3-3-1', title: 'Data Manipulation commands', studied: false, locked: true },
              { id: 'dbms-3-3-2', title: 'Set and string operations', studied: false, locked: true },
              { id: 'dbms-3-3-3', title: 'Aggregate function - group by, having', studied: false, locked: true },
            ],
          },
          {
            id: 'dbms-3-4',
            title: '3.4 Views, Joins, Nested Queries & Triggers',
            hours: 0,
            studied: false,
            subtopics: [
              { id: 'dbms-3-4-1', title: 'Views in SQL joins', studied: false, locked: true },
              { id: 'dbms-3-4-2', title: 'Nested and complex queries', studied: false, locked: true },
              { id: 'dbms-3-4-3', title: 'Triggers', studied: false, locked: true },
            ],
          },
          {
            id: 'dbms-3-5',
            title: '3.5 Relational Algebra',
            hours: 0,
            studied: false,
            subtopics: [
              { id: 'dbms-3-5-1', title: 'Relational Algebra operators', studied: false, locked: true },
              { id: 'dbms-3-5-2', title: 'Relational Algebra Queries', studied: false, locked: true },
            ],
          },
        ],
      },
      {
        id: 'dbms-u4',
        unitNumber: 4,
        title: 'Transactions Management, Concurrency and Recovery',
        topics: [
          {
            id: 'dbms-4-1',
            title: '4.1 Transaction Concepts & ACID Properties',
            hours: 0,
            studied: false,
            subtopics: [
              { id: 'dbms-4-1-1', title: 'Transaction concept', studied: false, locked: true },
              { id: 'dbms-4-1-2', title: 'Transaction states', studied: false, locked: true },
              { id: 'dbms-4-1-3', title: 'ACID properties', studied: false, locked: true },
              { id: 'dbms-4-1-4', title: 'Transaction Control Commands', studied: false, locked: true },
            ],
          },
          {
            id: 'dbms-4-2',
            title: '4.2 Concurrent Executions & Serializability',
            hours: 0,
            studied: false,
            subtopics: [
              { id: 'dbms-4-2-1', title: 'Concurrent Executions', studied: false, locked: true },
              { id: 'dbms-4-2-2', title: 'Serializability - Conflict, View', studied: false, locked: true },
            ],
          },
          {
            id: 'dbms-4-3',
            title: '4.3 Concurrency Control',
            hours: 0,
            studied: false,
            subtopics: [
              { id: 'dbms-4-3-1', title: 'Lock-based protocols', studied: false, locked: true },
              { id: 'dbms-4-3-2', title: 'Timestamp-based protocols', studied: false, locked: true },
            ],
          },
          {
            id: 'dbms-4-4',
            title: '4.4 Recovery System',
            hours: 0,
            studied: false,
            subtopics: [
              { id: 'dbms-4-4-1', title: 'Log based recovery', studied: false, locked: true },
            ],
          },
          {
            id: 'dbms-4-5',
            title: '4.5 Deadlock Handling',
            hours: 0,
            studied: false,
            subtopics: [
              { id: 'dbms-4-5-1', title: 'Deadlock Detection and Prevention', studied: false, locked: true },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'python',
    code: 'SL401',
    shortLabel: 'SBL',
    name: 'Skill Based Lab - Python Programming',
    nextTopic: 'File Handling',
    classCount: 20,
    iconKey: 'python',
    instructor: 'Prof. Siddharth Rao',
    credits: 2,
    semester: 'Semester 4 · 2024–25',
    room: 'CS Lab 4',
    notes: [],
    assessmentScheme: {
      theory: {
        cia: { mse: '-', cce: '-' },
        ese: { max: '-' },
        total: { max: '-', min: '-' },
      },
      tutorial: { max: '-', min: '-' },
      practical: {
        ciap: { max: '20' },
        esep: { max: '30' },
        total: { max: '50', min: '20' },
      },
      sla: { max: '-', min: '-' },
    },
    conductMatrix: [
      {
        id: 'py-m1',
        assessment: 'Continuous Lab Journal & Mini-Script',
        unitsCovered: 'Experiments 1 – 8',
        format: 'Code walkthrough + notebook review',
        weightage: '40%',
        scheduledDate: '2026-12-21',
      },
      {
        id: 'py-m2',
        assessment: 'Practical Coding Examination',
        unitsCovered: 'Full Lab Syllabus',
        format: 'Live Python lab test · 2 hrs',
        weightage: '60%',
        scheduledDate: '2026-12-29',
      },
    ],
    syllabus: [
      {
        id: 'py-u1',
        unitNumber: 1,
        title: 'Python Basics',
        topics: [
          {
            id: 'py-1-1',
            title: '1.1 Introduction & Python Fundamentals',
            hours: 0,
            studied: false,
            subtopics: [
              { id: 'py-1-1-1', title: 'Introduction', studied: false, locked: true },
              { id: 'py-1-1-2', title: 'Features', studied: false, locked: true },
              { id: 'py-1-1-3', title: 'Python identifiers', studied: false, locked: true },
              { id: 'py-1-1-4', title: 'Keywords', studied: false, locked: true },
              { id: 'py-1-1-5', title: 'Variables', studied: false, locked: true },
              { id: 'py-1-1-6', title: 'Comments', studied: false, locked: true },
              { id: 'py-1-1-7', title: 'Indentation', studied: false, locked: true },
              { id: 'py-1-1-8', title: 'Operators in Python', studied: false, locked: true },
              { id: 'py-1-1-9', title: 'Input and print functions', studied: false, locked: true },
            ],
          },
          {
            id: 'py-1-2',
            title: '1.2 Control Flow Statements',
            hours: 0,
            studied: false,
            subtopics: [
              { id: 'py-1-2-1', title: 'Conditional statements (if, if...else, nested if)', studied: false, locked: true },
              { id: 'py-1-2-2', title: 'Looping in Python (while loop, for loop, nested loops)', studied: false, locked: true },
              { id: 'py-1-2-3', title: 'Loop manipulation using continue, pass, break', studied: false, locked: true },
            ],
          },
          {
            id: 'py-1-3',
            title: '1.3 Data Types in Python',
            hours: 0,
            studied: false,
            subtopics: [
              { id: 'py-1-3-1', title: 'Number', studied: false, locked: true },
              { id: 'py-1-3-2', title: 'Strings', studied: false, locked: true },
              { id: 'py-1-3-3', title: 'Lists', studied: false, locked: true },
              { id: 'py-1-3-4', title: 'Tuples', studied: false, locked: true },
              { id: 'py-1-3-5', title: 'Sets', studied: false, locked: true },
              { id: 'py-1-3-6', title: 'Dictionaries', studied: false, locked: true },
            ],
          },
          {
            id: 'py-1-4',
            title: '1.4 Functions & Variable Scope',
            hours: 0,
            studied: false,
            subtopics: [
              { id: 'py-1-4-1', title: 'Types of functions', studied: false, locked: true },
              { id: 'py-1-4-2', title: 'Parameters and arguments: positional arguments', studied: false, locked: true },
              { id: 'py-1-4-3', title: 'Keyword arguments', studied: false, locked: true },
              { id: 'py-1-4-4', title: 'Parameters with default values', studied: false, locked: true },
              { id: 'py-1-4-5', title: 'Functions with arbitrary arguments', studied: false, locked: true },
              { id: 'py-1-4-6', title: 'Recursion', studied: false, locked: true },
              { id: 'py-1-4-7', title: 'Scope of variables - Local and global scope', studied: false, locked: true },
            ],
          },
        ],
      },
      {
        id: 'py-u2',
        unitNumber: 2,
        title: 'Programming, Exception Handling, and File Handling',
        topics: [
          {
            id: 'py-2-1',
            title: '2.1 Object-Oriented Programming Basics',
            hours: 0,
            studied: false,
            subtopics: [
              { id: 'py-2-1-1', title: 'Overview of Object-oriented programming', studied: false, locked: true },
              { id: 'py-2-1-2', title: 'Creating classes and objects', studied: false, locked: true },
              { id: 'py-2-1-3', title: 'self-variable', studied: false, locked: true },
              { id: 'py-2-1-4', title: 'Constructors', studied: false, locked: true },
              { id: 'py-2-1-5', title: 'Instance and class method', studied: false, locked: true },
            ],
          },
          {
            id: 'py-2-2',
            title: '2.2 Inheritance & Abstraction',
            hours: 0,
            studied: false,
            subtopics: [
              { id: 'py-2-2-1', title: 'Types of Inheritance', studied: false, locked: true },
              { id: 'py-2-2-2', title: 'Constructors in inheritance', studied: false, locked: true },
              { id: 'py-2-2-3', title: 'super() method', studied: false, locked: true },
              { id: 'py-2-2-4', title: 'Method overriding', studied: false, locked: true },
              { id: 'py-2-2-5', title: 'Method overloading', studied: false, locked: true },
              { id: 'py-2-2-6', title: 'Abstract class', studied: false, locked: true },
              { id: 'py-2-2-7', title: 'Abstract method', studied: false, locked: true },
              { id: 'py-2-2-8', title: 'Interfaces in Python', studied: false, locked: true },
            ],
          },
          {
            id: 'py-2-3',
            title: '2.3 Exception Handling',
            hours: 0,
            studied: false,
            subtopics: [
              { id: 'py-2-3-1', title: 'Compile time errors', studied: false, locked: true },
              { id: 'py-2-3-2', title: 'Runtime errors', studied: false, locked: true },
              { id: 'py-2-3-3', title: 'Exceptions', studied: false, locked: true },
              { id: 'py-2-3-4', title: 'Types of exception', studied: false, locked: true },
              { id: 'py-2-3-5', title: 'try statement', studied: false, locked: true },
              { id: 'py-2-3-6', title: 'except block', studied: false, locked: true },
              { id: 'py-2-3-7', title: 'raise statement', studied: false, locked: true },
              { id: 'py-2-3-8', title: 'User-Defined Exceptions', studied: false, locked: true },
            ],
          },
          {
            id: 'py-2-4',
            title: '2.4 File Handling',
            hours: 0,
            studied: false,
            subtopics: [
              { id: 'py-2-4-1', title: 'Opening file in different modes', studied: false, locked: true },
              { id: 'py-2-4-2', title: 'Closing a file', studied: false, locked: true },
              { id: 'py-2-4-3', title: 'Writing to a file', studied: false, locked: true },
              { id: 'py-2-4-4', title: 'Reading from a file - read(), readline(), readlines()', studied: false, locked: true },
              { id: 'py-2-4-5', title: 'Renaming and deleting a file', studied: false, locked: true },
              { id: 'py-2-4-6', title: 'tell and seek methods', studied: false, locked: true },
            ],
          },
        ],
      },
      {
        id: 'py-u3',
        unitNumber: 3,
        title: 'Python GUI and Django',
        topics: [
          {
            id: 'py-3-1',
            title: '3.1 Graphical User Interface (GUI) and Database Connectivity in Python',
            hours: 0,
            studied: false,
            subtopics: [
              { id: 'py-3-1-1', title: 'PyQt', studied: false, locked: true },
              { id: 'py-3-1-2', title: 'Working with containers, canvas, frame', studied: false, locked: true },
              { id: 'py-3-1-3', title: 'Widgets (button, label, text, scrollbar, check button, radio button, entry, etc.)', studied: false, locked: true },
              { id: 'py-3-1-4', title: 'Connecting GUI with databases to perform CRUD operations', studied: false, locked: true },
            ],
          },
          {
            id: 'py-3-2',
            title: '3.2 Django web application framework',
            hours: 0,
            studied: false,
            subtopics: [],
          },
        ],
      },
      {
        id: 'py-u4',
        unitNumber: 4,
        title: 'NumPy, Pandas and Visualization Basics',
        topics: [
          {
            id: 'py-4-1',
            title: '4.1 NumPy Arrays & Matrices',
            hours: 0,
            studied: false,
            subtopics: [
              { id: 'py-4-1-1', title: 'Creating numpy arrays', studied: false, locked: true },
              { id: 'py-4-1-2', title: 'Indexing and slicing in numpy', studied: false, locked: true },
              { id: 'py-4-1-3', title: 'Dimensions of arrays', studied: false, locked: true },
              { id: 'py-4-1-4', title: 'Attribute of array', studied: false, locked: true },
              { id: 'py-4-1-5', title: 'Manipulating array shapes', studied: false, locked: true },
              { id: 'py-4-1-6', title: 'Working with multi-dimensional arrays', studied: false, locked: true },
              { id: 'py-4-1-7', title: 'Indexing and slicing the multi-dimensional arrays', studied: false, locked: true },
              { id: 'py-4-1-8', title: 'Matrices in numpy', studied: false, locked: true },
            ],
          },
          {
            id: 'py-4-2',
            title: '4.2 Data Frame',
            hours: 0,
            studied: false,
            subtopics: [
              { id: 'py-4-2-1', title: 'Creating data frame from an Excel spreadsheet', studied: false, locked: true },
              { id: 'py-4-2-2', title: 'Creating data frame from CSV file', studied: false, locked: true },
              { id: 'py-4-2-3', title: 'Creating data frame from dictionary and list of Tuples', studied: false, locked: true },
              { id: 'py-4-2-4', title: 'Operations on Data Frames', studied: false, locked: true },
            ],
          },
          {
            id: 'py-4-3',
            title: '4.3 Data Visualization',
            hours: 0,
            studied: false,
            subtopics: [
              { id: 'py-4-3-1', title: 'Bar Graph', studied: false, locked: true },
              { id: 'py-4-3-2', title: 'Histogram', studied: false, locked: true },
              { id: 'py-4-3-3', title: 'Pie Chart', studied: false, locked: true },
              { id: 'py-4-3-4', title: 'Line Graph', studied: false, locked: true },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'flat',
    code: 'CS403',
    shortLabel: 'FLAT',
    name: 'Formal Languages and Automata Theory',
    nextTopic: 'Pushdown Automata',
    classCount: 17,
    iconKey: 'lambda',
    instructor: 'Dr. Vikram Joshi',
    credits: 3,
    semester: 'Semester 4 · 2024–25',
    room: 'LH-105',
    notes: [],
    assessmentScheme: {
      theory: {
        cia: { mse: '-', cce: '50' },
        ese: { max: '-' },
        total: { max: '50', min: '20' },
      },
      tutorial: { max: '-', min: '-' },
      practical: {
        ciap: { max: '-' },
        esep: { max: '-' },
        total: { max: '-', min: '-' },
      },
      sla: { max: '25', min: '10' },
    },
    conductMatrix: [
      {
        id: 'flat-m1',
        assessment: 'Automata & Grammar Test',
        unitsCovered: 'Units 1 – 2',
        format: 'Written proofs · 90 mins',
        weightage: '30%',
        scheduledDate: '2026-12-14',
      },
      {
        id: 'flat-m2',
        assessment: 'End-Term Theory Examination',
        unitsCovered: 'Regular, CFL, PDA & Turing Machines',
        format: 'Written · 3 hrs',
        weightage: '70%',
        scheduledDate: '2026-12-30',
      },
    ],
    syllabus: [
      {
        id: 'flat-u1',
        unitNumber: 1,
        title: 'Finite Automata, Regular Expressions and Languages',
        topics: [
          {
            id: 'flat-1-1',
            title: '1.1 Importance of the course & Basic Concepts',
            hours: 0,
            studied: false,
            subtopics: [
              { id: 'flat-1-1-1', title: 'Importance of the course', studied: false, locked: true },
              { id: 'flat-1-1-2', title: 'Basic concepts - Alphabets, Strings, Languages', studied: false, locked: true },
            ],
          },
          {
            id: 'flat-1-2',
            title: '1.2 Finite Automata (FA), DFA, NFA & NFA-ε',
            hours: 0,
            studied: false,
            subtopics: [
              { id: 'flat-1-2-1', title: 'Finite Automata (FA)', studied: false, locked: true },
              { id: 'flat-1-2-2', title: 'Deterministic Finite Automata (DFA)', studied: false, locked: true },
              { id: 'flat-1-2-3', title: 'Nondeterministic Finite Automata (NFA)', studied: false, locked: true },
              { id: 'flat-1-2-4', title: 'Nondeterministic Finite Automata With Epsilon-Transitions (NFA-ε)', studied: false, locked: true },
              { id: 'flat-1-2-5', title: 'Definitions, transition diagrams and Language recognizers', studied: false, locked: true },
            ],
          },
          {
            id: 'flat-1-3',
            title: '1.3 Equivalence of Deterministic and Nondeterministic Finite Automata',
            hours: 0,
            studied: false,
            subtopics: [],
          },
          {
            id: 'flat-1-4',
            title: '1.4 Minimization of DFA',
            hours: 0,
            studied: false,
            subtopics: [],
          },
          {
            id: 'flat-1-5',
            title: "1.5 Regular Expression (RE) & Arden's Theorem",
            hours: 0,
            studied: false,
            subtopics: [
              { id: 'flat-1-5-1', title: 'Regular Expression (RE)', studied: false, locked: true },
              { id: 'flat-1-5-2', title: "Equivalence of RE and FA using Arden's Theorem", studied: false, locked: true },
            ],
          },
          {
            id: 'flat-1-6',
            title: '1.6 Regular Language (RL), Closure Properties & Pumping Lemma',
            hours: 0,
            studied: false,
            subtopics: [
              { id: 'flat-1-6-1', title: 'Regular Language (RL)', studied: false, locked: true },
              { id: 'flat-1-6-2', title: 'Closure properties of RLs', studied: false, locked: true },
              { id: 'flat-1-6-3', title: 'Pumping lemma for RLs', studied: false, locked: true },
            ],
          },
          {
            id: 'flat-1-7',
            title: '1.7 Applications and limitations of Finite Automata',
            hours: 0,
            studied: false,
            subtopics: [],
          },
        ],
      },
      {
        id: 'flat-u2',
        unitNumber: 2,
        title: 'Context-Free Grammars and Languages',
        topics: [
          {
            id: 'flat-2-1',
            title: '2.1 Chomsky hierarchy',
            hours: 0,
            studied: false,
            subtopics: [],
          },
          {
            id: 'flat-2-2',
            title: '2.2 Context Free Grammar (CFG)',
            hours: 0,
            studied: false,
            subtopics: [
              { id: 'flat-2-2-1', title: 'Definition', studied: false, locked: true },
              { id: 'flat-2-2-2', title: 'Sentential forms', studied: false, locked: true },
              { id: 'flat-2-2-3', title: 'Leftmost and Rightmost derivations', studied: false, locked: true },
              { id: 'flat-2-2-4', title: 'Parse tree', studied: false, locked: true },
            ],
          },
          {
            id: 'flat-2-3',
            title: '2.3 Parsing and Ambiguity',
            hours: 0,
            studied: false,
            subtopics: [],
          },
          {
            id: 'flat-2-4',
            title: '2.4 Simplification of Context Free Grammars',
            hours: 0,
            studied: false,
            subtopics: [],
          },
          {
            id: 'flat-2-5',
            title: '2.5 Normal Forms',
            hours: 0,
            studied: false,
            subtopics: [
              { id: 'flat-2-5-1', title: 'Chomsky Normal Forms (CNF)', studied: false, locked: true },
              { id: 'flat-2-5-2', title: 'Greibach Normal Forms (GNF)', studied: false, locked: true },
            ],
          },
          {
            id: 'flat-2-6',
            title: '2.6 Context Free Language (CFL), Pumping Lemma & Closure Properties',
            hours: 0,
            studied: false,
            subtopics: [
              { id: 'flat-2-6-1', title: 'Context Free language (CFL)', studied: false, locked: true },
              { id: 'flat-2-6-2', title: 'Pumping lemma for CFL', studied: false, locked: true },
              { id: 'flat-2-6-3', title: 'Closure properties of CFL', studied: false, locked: true },
            ],
          },
          {
            id: 'flat-2-7',
            title: '2.7 Applications of Context-Free Grammars',
            hours: 0,
            studied: false,
            subtopics: [],
          },
        ],
      },
      {
        id: 'flat-u3',
        unitNumber: 3,
        title: 'Pushdown Automata',
        topics: [
          {
            id: 'flat-3-1',
            title: '3.1 Pushdown Automata (PDA) & Context-Free Languages',
            hours: 0,
            studied: false,
            subtopics: [
              { id: 'flat-3-1-1', title: 'Definition', studied: false, locked: true },
              { id: 'flat-3-1-2', title: 'Language of Pushdown Automata (PDA)', studied: false, locked: true },
              { id: 'flat-3-1-3', title: 'Pushdown Automata and Context-Free Languages', studied: false, locked: true },
            ],
          },
          {
            id: 'flat-3-2',
            title: '3.2 Deterministic and Nondeterministic Pushdown Automata',
            hours: 0,
            studied: false,
            subtopics: [
              { id: 'flat-3-2-1', title: 'Deterministic Pushdown Automata (DPDA)', studied: false, locked: true },
              { id: 'flat-3-2-2', title: 'Nondeterministic Pushdown Automata (NPDA)', studied: false, locked: true },
            ],
          },
          {
            id: 'flat-3-3',
            title: '3.3 Applications of PDA',
            hours: 0,
            studied: false,
            subtopics: [],
          },
        ],
      },
      {
        id: 'flat-u4',
        unitNumber: 4,
        title: 'Turing Machine',
        topics: [
          {
            id: 'flat-4-1',
            title: '4.1 Turing Machine (TM) Fundamentals',
            hours: 0,
            studied: false,
            subtopics: [
              { id: 'flat-4-1-1', title: 'Definition', studied: false, locked: true },
              { id: 'flat-4-1-2', title: 'Transition diagram', studied: false, locked: true },
              { id: 'flat-4-1-3', title: 'The language of Turing Machine (TM)', studied: false, locked: true },
            ],
          },
          {
            id: 'flat-4-2',
            title: '4.2 Turing Machines as Language Accepters',
            hours: 0,
            studied: false,
            subtopics: [],
          },
          {
            id: 'flat-4-3',
            title: '4.3 Turing Machines as Transducers',
            hours: 0,
            studied: false,
            subtopics: [],
          },
          {
            id: 'flat-4-4',
            title: '4.4 Applications and Limitations of Turing Machines',
            hours: 0,
            studied: false,
            subtopics: [],
          },
          {
            id: 'flat-4-5',
            title: '4.5 Decidability, Undecidability & Classic Problems',
            hours: 0,
            studied: false,
            subtopics: [
              { id: 'flat-4-5-1', title: 'Decidability and Undecidability', studied: false, locked: true },
              { id: 'flat-4-5-2', title: 'Recursive and Recursively Enumerable Languages', studied: false, locked: true },
              { id: 'flat-4-5-3', title: 'Halting Problem', studied: false, locked: true },
              { id: 'flat-4-5-4', title: 'Post Correspondence Problem', studied: false, locked: true },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'qs',
    code: 'MA401',
    shortLabel: 'QS',
    name: 'Quantitative Statistics',
    nextTopic: 'Probability Distributions',
    classCount: 15,
    iconKey: 'sigma',
    instructor: 'Prof. Nitin Gokhale',
    credits: 3,
    semester: 'Semester 4 · 2024–25',
    room: 'LH-301',
    notes: [],
    assessmentScheme: {
      theory: {
        cia: { mse: '-', cce: '25' },
        ese: { max: '-' },
        total: { max: '25', min: '10' },
      },
      tutorial: { max: '-', min: '-' },
      practical: {
        ciap: { max: '25' },
        esep: { max: '-' },
        total: { max: '25', min: '10' },
      },
      sla: { max: '25', min: '10' },
    },
    conductMatrix: [
      {
        id: 'qs-m1',
        assessment: 'Statistical Inference Quiz',
        unitsCovered: 'Units 1 – 2',
        format: 'Numerical test · 60 mins',
        weightage: '30%',
        scheduledDate: '2026-12-17',
      },
      {
        id: 'qs-m2',
        assessment: 'End-Term Quantitative Exam',
        unitsCovered: 'Full Syllabus',
        format: 'Written + statistical tables · 3 hrs',
        weightage: '70%',
        scheduledDate: '2026-12-31',
      },
    ],
    syllabus: [
      {
        id: 'qs-u1',
        unitNumber: 1,
        title: 'Foundation of Statistics and Descriptive Analysis',
        topics: [
          {
            id: 'qs-1-1',
            title: '1.1 Introduction to Statistics and Applications in Engineering',
            hours: 0,
            studied: false,
            subtopics: [],
          },
          {
            id: 'qs-1-2',
            title: '1.2 Elements, Variables, Types of Data & Scales of Measurement',
            hours: 0,
            studied: false,
            subtopics: [
              { id: 'qs-1-2-1', title: 'Elements, Variables and Observations', studied: false, locked: true },
              { id: 'qs-1-2-2', title: 'Types of Data: Categorical and Quantitative', studied: false, locked: true },
              { id: 'qs-1-2-3', title: 'Scales of Measurement: Nominal, Ordinal, Interval, Ratio', studied: false, locked: true },
            ],
          },
          {
            id: 'qs-1-3',
            title: '1.3 Data Presentation',
            hours: 0,
            studied: false,
            subtopics: [
              { id: 'qs-1-3-1', title: 'Frequency Distribution', studied: false, locked: true },
              { id: 'qs-1-3-2', title: 'Relative Frequency', studied: false, locked: true },
              { id: 'qs-1-3-3', title: 'Graphical Representation: Bar Chart', studied: false, locked: true },
              { id: 'qs-1-3-4', title: 'Pie Chart', studied: false, locked: true },
              { id: 'qs-1-3-5', title: 'Histogram', studied: false, locked: true },
              { id: 'qs-1-3-6', title: 'Dot Plot', studied: false, locked: true },
              { id: 'qs-1-3-7', title: 'Five Number Summary and Box Plot', studied: false, locked: true },
            ],
          },
          {
            id: 'qs-1-4',
            title: '1.4 Measures of Central Tendency & Measures of Dispersion',
            hours: 0,
            studied: false,
            subtopics: [
              { id: 'qs-1-4-1', title: 'Measures of Central Tendency: Mean', studied: false, locked: true },
              { id: 'qs-1-4-2', title: 'Median', studied: false, locked: true },
              { id: 'qs-1-4-3', title: 'Mode', studied: false, locked: true },
              { id: 'qs-1-4-4', title: 'Weighted Mean', studied: false, locked: true },
              { id: 'qs-1-4-5', title: 'Measures of Dispersion: Range', studied: false, locked: true },
              { id: 'qs-1-4-6', title: 'Quartile Deviation', studied: false, locked: true },
              { id: 'qs-1-4-7', title: 'Variance', studied: false, locked: true },
              { id: 'qs-1-4-8', title: 'Standard Deviation', studied: false, locked: true },
              { id: 'qs-1-4-9', title: 'Coefficient of Variation', studied: false, locked: true },
            ],
          },
          {
            id: 'qs-1-5',
            title: '1.5 Measures of Shape',
            hours: 0,
            studied: false,
            subtopics: [
              { id: 'qs-1-5-1', title: 'Skewness', studied: false, locked: true },
              { id: 'qs-1-5-2', title: 'Kurtosis', studied: false, locked: true },
            ],
          },
        ],
      },
      {
        id: 'qs-u2',
        unitNumber: 2,
        title: 'Correlation and Data Relationships',
        topics: [
          {
            id: 'qs-2-1',
            title: '2.1 Scatter Diagram and Covariance',
            hours: 0,
            studied: false,
            subtopics: [
              { id: 'qs-2-1-1', title: 'Scatter Diagram and Interpretation', studied: false, locked: true },
              { id: 'qs-2-1-2', title: 'Concept of Covariance', studied: false, locked: true },
            ],
          },
          {
            id: 'qs-2-2',
            title: '2.2 Correlation Methods',
            hours: 0,
            studied: false,
            subtopics: [
              { id: 'qs-2-2-1', title: "Karl Pearson's Coefficient of Correlation", studied: false, locked: true },
              { id: 'qs-2-2-2', title: 'Spearman Rank Correlation', studied: false, locked: true },
              { id: 'qs-2-2-3', title: "Bowley's Method of Correlation", studied: false, locked: true },
            ],
          },
          {
            id: 'qs-2-3',
            title: '2.3 Interpretation and Limitations of Correlation Coefficient',
            hours: 0,
            studied: false,
            subtopics: [],
          },
          {
            id: 'qs-2-4',
            title: '2.4 Copula and Regression',
            hours: 0,
            studied: false,
            subtopics: [
              { id: 'qs-2-4-1', title: 'Copula', studied: false, locked: true },
              { id: 'qs-2-4-2', title: 'Regression', studied: false, locked: true },
            ],
          },
        ],
      },
      {
        id: 'qs-u3',
        unitNumber: 3,
        title: 'Probability and Probability Distributions',
        topics: [
          {
            id: 'qs-3-1',
            title: "3.1 Conditional Probability and Bayes' Theorem",
            hours: 0,
            studied: false,
            subtopics: [
              { id: 'qs-3-1-1', title: 'Conditional Probability', studied: false, locked: true },
              { id: 'qs-3-1-2', title: "Bayes' Theorem", studied: false, locked: true },
            ],
          },
          {
            id: 'qs-3-2',
            title: '3.2 Random Variables',
            hours: 0,
            studied: false,
            subtopics: [
              { id: 'qs-3-2-1', title: 'Discrete Random Variables', studied: false, locked: true },
              { id: 'qs-3-2-2', title: 'Continuous Random Variables', studied: false, locked: true },
            ],
          },
          {
            id: 'qs-3-3',
            title: '3.3 Expected Value and Variance of Random Variables',
            hours: 0,
            studied: false,
            subtopics: [],
          },
          {
            id: 'qs-3-4',
            title: '3.4 Discrete Distributions',
            hours: 0,
            studied: false,
            subtopics: [
              { id: 'qs-3-4-1', title: 'Binomial Distribution', studied: false, locked: true },
              { id: 'qs-3-4-2', title: 'Poisson Distribution', studied: false, locked: true },
            ],
          },
          {
            id: 'qs-3-5',
            title: '3.5 Continuous Distribution',
            hours: 0,
            studied: false,
            subtopics: [
              { id: 'qs-3-5-1', title: 'Normal Distribution', studied: false, locked: true },
            ],
          },
          {
            id: 'qs-3-6',
            title: '3.6 Standard Normal Distribution and Z-Scores',
            hours: 0,
            studied: false,
            subtopics: [],
          },
        ],
      },
      {
        id: 'qs-u4',
        unitNumber: 4,
        title: 'Sampling and Statistical Inference',
        topics: [
          {
            id: 'qs-4-1',
            title: '4.1 Probability and Non-Probability Sampling Methods',
            hours: 0,
            studied: false,
            subtopics: [],
          },
          {
            id: 'qs-4-2',
            title: '4.2 Sampling Distribution of Mean and Proportion',
            hours: 0,
            studied: false,
            subtopics: [],
          },
          {
            id: 'qs-4-3',
            title: '4.3 Estimation',
            hours: 0,
            studied: false,
            subtopics: [
              { id: 'qs-4-3-1', title: 'Point Estimation', studied: false, locked: true },
              { id: 'qs-4-3-2', title: 'Interval Estimation', studied: false, locked: true },
            ],
          },
          {
            id: 'qs-4-4',
            title: '4.4 Confidence Intervals for Mean and Proportion',
            hours: 0,
            studied: false,
            subtopics: [],
          },
          {
            id: 'qs-4-5',
            title: '4.5 Hypothesis Testing',
            hours: 0,
            studied: false,
            subtopics: [
              { id: 'qs-4-5-1', title: 'Null Hypothesis', studied: false, locked: true },
              { id: 'qs-4-5-2', title: 'Alternate Hypothesis', studied: false, locked: true },
            ],
          },
          {
            id: 'qs-4-6',
            title: '4.6 Type I and Type II Errors',
            hours: 0,
            studied: false,
            subtopics: [],
          },
          {
            id: 'qs-4-7',
            title: '4.7 Hypothesis Tests',
            hours: 0,
            studied: false,
            subtopics: [
              { id: 'qs-4-7-1', title: 'Z-Test', studied: false, locked: true },
              { id: 'qs-4-7-2', title: 't-Test', studied: false, locked: true },
              { id: 'qs-4-7-3', title: 'Chi-square test', studied: false, locked: true },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'iot',
    code: 'EC405',
    shortLabel: 'IOT',
    name: 'IoT Systems and Applications',
    nextTopic: 'Sensor Networks',
    classCount: 14,
    iconKey: 'activity',
    instructor: 'Dr. Rohan Nair',
    credits: 3,
    semester: 'Semester 4 · 2024–25',
    room: 'IoT Lab 2',
    notes: [],
    assessmentScheme: {
      theory: {
        cia: { mse: '-', cce: '50' },
        ese: { max: '-' },
        total: { max: '50', min: '20' },
      },
      tutorial: { max: '-', min: '-' },
      practical: {
        ciap: { max: '25' },
        esep: { max: '-' },
        total: { max: '25', min: '10' },
      },
      sla: { max: '25', min: '10' },
    },
    conductMatrix: [
      {
        id: 'iot-m1',
        assessment: 'Sensor Prototype & MQTT Demo',
        unitsCovered: 'Units 1 – 2',
        format: 'Hardware bench evaluation',
        weightage: '40%',
        scheduledDate: '2026-12-20',
      },
      {
        id: 'iot-m2',
        assessment: 'End-Term Theory Assessment',
        unitsCovered: 'Architecture, Protocols & Edge Security',
        format: 'Written · 2.5 hrs',
        weightage: '60%',
        scheduledDate: '2027-01-02',
      },
    ],
    syllabus: [
      {
        id: 'iot-u1',
        unitNumber: 1,
        title: 'Introduction to Internet of Things (IoT)',
        topics: [
          {
            id: 'iot-1-1',
            title: '1.1 Introduction and definition to IOT',
            hours: 0,
            studied: false,
            subtopics: [],
          },
          {
            id: 'iot-1-2',
            title: '1.2 IoT Introduction, Digitization & IoT Impact',
            hours: 0,
            studied: false,
            subtopics: [
              { id: 'iot-1-2-1', title: 'IoT - Introduction IoT and Digitization', studied: false, locked: true },
              { id: 'iot-1-2-2', title: 'IoT Impact - Connected Roadways', studied: false, locked: true },
              { id: 'iot-1-2-3', title: 'Connected Factory', studied: false, locked: true },
            ],
          },
          {
            id: 'iot-1-3',
            title: '1.3 Smart Connected Applications, IT/OT Convergence, Challenges & oneM2M',
            hours: 0,
            studied: false,
            subtopics: [
              { id: 'iot-1-3-1', title: 'Smart Connected Buildings', studied: false, locked: true },
              { id: 'iot-1-3-2', title: 'Smart Creatures', studied: false, locked: true },
              { id: 'iot-1-3-3', title: 'Convergence of IT and OT', studied: false, locked: true },
              { id: 'iot-1-3-4', title: 'IoT Challenges', studied: false, locked: true },
              { id: 'iot-1-3-5', title: 'The one M2M', studied: false, locked: true },
            ],
          },
          {
            id: 'iot-1-4',
            title: '1.4 IoT Standardized Architecture',
            hours: 0,
            studied: false,
            subtopics: [
              { id: 'iot-1-4-1', title: 'IoT Standardized Architecture', studied: false, locked: true },
              { id: 'iot-1-4-2', title: 'The IoT World Forum (IoTWF) Standardized Architecture', studied: false, locked: true },
            ],
          },
          {
            id: 'iot-1-5',
            title: '1.5 Cloud, Fog & Edge Computing in IoT',
            hours: 0,
            studied: false,
            subtopics: [
              { id: 'iot-1-5-1', title: 'Cloud Computing - Environment Role in IoT', studied: false, locked: true },
              { id: 'iot-1-5-2', title: 'Fog Computing', studied: false, locked: true },
              { id: 'iot-1-5-3', title: 'Edge Computing', studied: false, locked: true },
            ],
          },
          {
            id: 'iot-1-6',
            title: '1.6 The Hierarchy of Edge, Fog and Cloud',
            hours: 0,
            studied: false,
            subtopics: [],
          },
        ],
      },
      {
        id: 'iot-u2',
        unitNumber: 2,
        title: 'Sensors and Enabling Technologies',
        topics: [
          {
            id: 'iot-2-1',
            title: '2.1 Sensors/Transducers',
            hours: 0,
            studied: false,
            subtopics: [
              { id: 'iot-2-1-1', title: 'Definition', studied: false, locked: true },
              { id: 'iot-2-1-2', title: 'Principles', studied: false, locked: true },
              { id: 'iot-2-1-3', title: 'Classifications', studied: false, locked: true },
              { id: 'iot-2-1-4', title: 'Types', studied: false, locked: true },
              { id: 'iot-2-1-5', title: 'Characteristics and Specifications', studied: false, locked: true },
            ],
          },
          {
            id: 'iot-2-2',
            title: '2.2 Actuators',
            hours: 0,
            studied: false,
            subtopics: [
              { id: 'iot-2-2-1', title: 'Definition', studied: false, locked: true },
              { id: 'iot-2-2-2', title: 'Principles', studied: false, locked: true },
              { id: 'iot-2-2-3', title: 'Classifications', studied: false, locked: true },
              { id: 'iot-2-2-4', title: 'Types', studied: false, locked: true },
              { id: 'iot-2-2-5', title: 'Characteristics and Specifications', studied: false, locked: true },
            ],
          },
          {
            id: 'iot-2-3',
            title: '2.3 Smart Object',
            hours: 0,
            studied: false,
            subtopics: [
              { id: 'iot-2-3-1', title: 'Definition', studied: false, locked: true },
              { id: 'iot-2-3-2', title: 'Characteristics and Trends', studied: false, locked: true },
            ],
          },
          {
            id: 'iot-2-4',
            title: '2.4 Sensor Networks',
            hours: 0,
            studied: false,
            subtopics: [
              { id: 'iot-2-4-1', title: 'Architecture of Wireless Sensor Network', studied: false, locked: true },
              { id: 'iot-2-4-2', title: 'Network Topologies', studied: false, locked: true },
            ],
          },
          {
            id: 'iot-2-5',
            title: '2.5 Enabling IoT Technologies - Radio Frequency Identification Technology',
            hours: 0,
            studied: false,
            subtopics: [],
          },
          {
            id: 'iot-2-6',
            title: '2.6 Micro-Electro-Mechanical Systems (MEMS)',
            hours: 0,
            studied: false,
            subtopics: [],
          },
          {
            id: 'iot-2-7',
            title: '2.7 NFC (Near Field Communication)',
            hours: 0,
            studied: false,
            subtopics: [],
          },
          {
            id: 'iot-2-8',
            title: '2.8 Bluetooth Low Energy (BLE) & ZigBee',
            hours: 0,
            studied: false,
            subtopics: [
              { id: 'iot-2-8-1', title: 'Bluetooth Low Energy (BLE)', studied: false, locked: true },
              { id: 'iot-2-8-2', title: 'ZigBee', studied: false, locked: true },
            ],
          },
        ],
      },
      {
        id: 'iot-u3',
        unitNumber: 3,
        title: 'IOT Application and Protocols',
        topics: [
          {
            id: 'iot-3-1',
            title: '3.1 Layer 1 - Things: Sensors and Actuators Layer',
            hours: 0,
            studied: false,
            subtopics: [],
          },
          {
            id: 'iot-3-2',
            title: '3.2 Layer 2 - Communications Network Layer',
            hours: 0,
            studied: false,
            subtopics: [
              { id: 'iot-3-2-1', title: 'Communications Network Layer', studied: false, locked: true },
              { id: 'iot-3-2-2', title: 'Access Network Sublayer', studied: false, locked: true },
            ],
          },
          {
            id: 'iot-3-3',
            title: '3.3 Gateways and Backhaul Sublayer',
            hours: 0,
            studied: false,
            subtopics: [],
          },
          {
            id: 'iot-3-4',
            title: '3.4 Network Transport & IoT Network Management Sublayers',
            hours: 0,
            studied: false,
            subtopics: [
              { id: 'iot-3-4-1', title: 'Network Transport Sublayer', studied: false, locked: true },
              { id: 'iot-3-4-2', title: 'IoT Network Management Sublayer', studied: false, locked: true },
            ],
          },
          {
            id: 'iot-3-5',
            title: '3.5 Layer 3 - Applications and Analytics Layer',
            hours: 0,
            studied: false,
            subtopics: [
              { id: 'iot-3-5-1', title: 'Applications and Analytics Layer', studied: false, locked: true },
              { id: 'iot-3-5-2', title: 'Analytics Vs. Control Applications', studied: false, locked: true },
              { id: 'iot-3-5-3', title: 'Data Vs. Network Analytics', studied: false, locked: true },
            ],
          },
          {
            id: 'iot-3-6',
            title: '3.6 Communication Technologies: A comparison',
            hours: 0,
            studied: false,
            subtopics: [],
          },
          {
            id: 'iot-3-7',
            title: '3.7 Web Communication Protocols for connected devices',
            hours: 0,
            studied: false,
            subtopics: [
              { id: 'iot-3-7-1', title: 'CoRE Environment', studied: false, locked: true },
              { id: 'iot-3-7-2', title: 'CoAP', studied: false, locked: true },
              { id: 'iot-3-7-3', title: 'LWM2M', studied: false, locked: true },
              { id: 'iot-3-7-4', title: 'MQTT', studied: false, locked: true },
              { id: 'iot-3-7-5', title: 'XMPP', studied: false, locked: true },
              { id: 'iot-3-7-6', title: 'HTTP', studied: false, locked: true },
              { id: 'iot-3-7-7', title: 'SOAP Protocols', studied: false, locked: true },
            ],
          },
          {
            id: 'iot-3-8',
            title: '3.8 LPWAN Fundamentals',
            hours: 0,
            studied: false,
            subtopics: [
              { id: 'iot-3-8-1', title: '6LoWPAN', studied: false, locked: true },
              { id: 'iot-3-8-2', title: 'LORA', studied: false, locked: true },
              { id: 'iot-3-8-3', title: 'NB IoT', studied: false, locked: true },
            ],
          },
        ],
      },
      {
        id: 'iot-u4',
        unitNumber: 4,
        title: 'IOT Security Constraints and Design',
        topics: [
          {
            id: 'iot-4-1',
            title: '4.1 Introduction of ESP32 and Node MCU',
            hours: 0,
            studied: false,
            subtopics: [],
          },
          {
            id: 'iot-4-2',
            title: '4.2 IoT Hardware',
            hours: 0,
            studied: false,
            subtopics: [
              { id: 'iot-4-2-1', title: 'Arduino', studied: false, locked: true },
              { id: 'iot-4-2-2', title: 'Raspberry Pi', studied: false, locked: true },
              { id: 'iot-4-2-3', title: 'ESP32', studied: false, locked: true },
              { id: 'iot-4-2-4', title: 'Cloudbit/Littlebits', studied: false, locked: true },
            ],
          },
          {
            id: 'iot-4-3',
            title: '4.3 Particle Photon & Beaglebone Black',
            hours: 0,
            studied: false,
            subtopics: [
              { id: 'iot-4-3-1', title: 'Particle Photon', studied: false, locked: true },
              { id: 'iot-4-3-2', title: 'Beaglebone Black', studied: false, locked: true },
            ],
          },
          {
            id: 'iot-4-4',
            title: '4.4 IoT Software - languages for programming IoT hardware',
            hours: 0,
            studied: false,
            subtopics: [],
          },
          {
            id: 'iot-4-5',
            title: '4.5 Security, privacy, and data integrity issues in IoT and sensor networks',
            hours: 0,
            studied: false,
            subtopics: [],
          },
          {
            id: 'iot-4-6',
            title: '4.6 IoT data characteristics, preprocessing, and analytics for sensor-driven applications',
            hours: 0,
            studied: false,
            subtopics: [],
          },
          {
            id: 'iot-4-7',
            title: '4.7 Comparison of IoT boards and platforms in terms of computing',
            hours: 0,
            studied: false,
            subtopics: [],
          },
        ],
      },
    ],
  },
  {
    id: 'ahw',
    code: 'HS402',
    shortLabel: 'AHW',
    name: 'Ayurveda, Health and Wellness',
    nextTopic: 'Holistic Health',
    classCount: 12,
    iconKey: 'spark',
    instructor: 'Dr. Kavita Sharma',
    credits: 2,
    semester: 'Semester 4 · 2024–25',
    room: 'SH-102',
    notes: [],
    assessmentScheme: {
      theory: {
        cia: { mse: '-', cce: '-' },
        ese: { max: '-' },
        total: { max: '-', min: '-' },
      },
      tutorial: { max: '-', min: '-' },
      practical: {
        ciap: { max: '25' },
        esep: { max: '-' },
        total: { max: '25', min: '10' },
      },
      sla: { max: '-', min: '-' },
    },
    conductMatrix: [
      {
        id: 'ahw-m1',
        assessment: 'Wellness Lifestyle Case Reflection',
        unitsCovered: 'Units 1 – 2',
        format: 'Structured seminar reflection',
        weightage: '40%',
        scheduledDate: '2026-12-23',
      },
      {
        id: 'ahw-m2',
        assessment: 'End-Term Assessment',
        unitsCovered: 'Full Syllabus',
        format: 'Written · 2 hrs',
        weightage: '60%',
        scheduledDate: '2027-01-03',
      },
    ],
    syllabus: [
      {
        id: 'ahw-u1',
        unitNumber: 1,
        title: 'Introduction, History, and Branches of Ayurveda',
        topics: [
          {
            id: 'ahw-1-1',
            title: '1.1 Overview, Basic Concepts & History of Ayurveda',
            hours: 0,
            studied: false,
            subtopics: [
              { id: 'ahw-1-1-1', title: 'An Overview', studied: false, locked: true },
              { id: 'ahw-1-1-2', title: 'Basic concepts of Ayurveda', studied: false, locked: true },
              { id: 'ahw-1-1-3', title: 'History of Ayurveda', studied: false, locked: true },
            ],
          },
          {
            id: 'ahw-1-2',
            title: '1.2 Eight major branches of Ayurveda and their classification according to their areas of specialization',
            hours: 0,
            studied: false,
            subtopics: [],
          },
          {
            id: 'ahw-1-3',
            title: '1.3 Knowledge of life & Lineage of Ayurveda',
            hours: 0,
            studied: false,
            subtopics: [
              { id: 'ahw-1-3-1', title: 'Knowledge of life', studied: false, locked: true },
              { id: 'ahw-1-3-2', title: 'The lineage of Ayurveda', studied: false, locked: true },
            ],
          },
        ],
      },
      {
        id: 'ahw-u2',
        unitNumber: 2,
        title: 'Core Concepts of Health and Physiology in Ayurveda',
        topics: [
          {
            id: 'ahw-2-1',
            title: '2.1 Health and treatment aspects in Ayurveda',
            hours: 0,
            studied: false,
            subtopics: [],
          },
          {
            id: 'ahw-2-2',
            title: '2.2 Gunas, Doshas, Pancha Maha Bhuta & Sapta Dhatu',
            hours: 0,
            studied: false,
            subtopics: [
              { id: 'ahw-2-2-1', title: 'The three gunas and three doshas', studied: false, locked: true },
              { id: 'ahw-2-2-2', title: 'Pancha maha bhuta', studied: false, locked: true },
              { id: 'ahw-2-2-3', title: 'Sapta dhatu', studied: false, locked: true },
            ],
          },
          {
            id: 'ahw-2-3',
            title: '2.3 Agni & Mala',
            hours: 0,
            studied: false,
            subtopics: [
              { id: 'ahw-2-3-1', title: 'The importance of Agni (digestion)', studied: false, locked: true },
              { id: 'ahw-2-3-2', title: 'Mala / Kha-Mala', studied: false, locked: true },
            ],
          },
        ],
      },
      {
        id: 'ahw-u3',
        unitNumber: 3,
        title: 'Lifestyle and Daily Regimens as per Ayurveda',
        topics: [
          {
            id: 'ahw-3-1',
            title: '3.1 Overview of Three Pillars as per Ayurveda',
            hours: 0,
            studied: false,
            subtopics: [],
          },
          {
            id: 'ahw-3-2',
            title: '3.2 Concepts of Ahara, Nidra & Bramhacharya in detail',
            hours: 0,
            studied: false,
            subtopics: [
              { id: 'ahw-3-2-1', title: 'Ahara', studied: false, locked: true },
              { id: 'ahw-3-2-2', title: 'Nidra', studied: false, locked: true },
              { id: 'ahw-3-2-3', title: 'Bramhacharya', studied: false, locked: true },
            ],
          },
          {
            id: 'ahw-3-3',
            title: '3.3 Shad rasas, the healthy regimen to maintain state of wellbeing',
            hours: 0,
            studied: false,
            subtopics: [],
          },
          {
            id: 'ahw-3-4',
            title: '3.4 Daily & Seasonal Regimes',
            hours: 0,
            studied: false,
            subtopics: [
              { id: 'ahw-3-4-1', title: 'Role of Dinacharya', studied: false, locked: true },
              { id: 'ahw-3-4-2', title: 'Ratri charya', studied: false, locked: true },
              { id: 'ahw-3-4-3', title: 'The seasonal regime: Ritu charya', studied: false, locked: true },
            ],
          },
        ],
      },
      {
        id: 'ahw-u4',
        unitNumber: 4,
        title: 'Mind, Yoga, and Therapeutics in Ayurveda',
        topics: [
          {
            id: 'ahw-4-1',
            title: '4.1 Concept of Ayurvedic therapies',
            hours: 0,
            studied: false,
            subtopics: [
              { id: 'ahw-4-1-1', title: 'Shamana', studied: false, locked: true },
              { id: 'ahw-4-1-2', title: 'Shodhana', studied: false, locked: true },
              { id: 'ahw-4-1-3', title: 'Panchakarma', studied: false, locked: true },
            ],
          },
          {
            id: 'ahw-4-2',
            title: '4.2 Concept of Manas in Ayurveda and understanding of Mind-body harmony',
            hours: 0,
            studied: false,
            subtopics: [],
          },
          {
            id: 'ahw-4-3',
            title: '4.3 Connecting Yoga and Ayurveda',
            hours: 0,
            studied: false,
            subtopics: [],
          },
          {
            id: 'ahw-4-4',
            title: '4.4 The Doshas and Yoga',
            hours: 0,
            studied: false,
            subtopics: [],
          },
        ],
      },
    ],
  },
  {
    id: 'rm',
    code: 'GE404',
    shortLabel: 'RM',
    name: 'Research Methodology',
    nextTopic: 'Research Design',
    classCount: 11,
    iconKey: 'letter-r',
    instructor: 'Dr. Priya Menon',
    credits: 2,
    semester: 'Semester 4 · 2024–25',
    room: 'SH-206',
    notes: [],
    assessmentScheme: {
      theory: {
        cia: { mse: '-', cce: '-' },
        ese: { max: '-' },
        total: { max: '-', min: '-' },
      },
      tutorial: { max: '-', min: '-' },
      practical: {
        ciap: { max: '50' },
        esep: { max: '-' },
        total: { max: '50', min: '20' },
      },
      sla: { max: '-', min: '-' },
    },
    conductMatrix: [
      {
        id: 'rm-m1',
        assessment: 'Literature Survey & Proposal Defense',
        unitsCovered: 'Units 1 – 2',
        format: 'Paper submission + 10 min presentation',
        weightage: '50%',
        scheduledDate: '2026-12-26',
      },
      {
        id: 'rm-m2',
        assessment: 'Research Ethics & Writing Test',
        unitsCovered: 'Full Syllabus',
        format: 'Written · 2 hrs',
        weightage: '50%',
        scheduledDate: '2027-01-04',
      },
    ],
    syllabus: [
      {
        id: 'rm-u1',
        unitNumber: 1,
        title: 'Foundations of Research and Literature Review',
        topics: [
          {
            id: 'rm-1-1',
            title: '1.1 Types of Research & Research Databases',
            hours: 0,
            studied: false,
            subtopics: [
              { id: 'rm-1-1-1', title: 'Types of research (qualitative, quantitative, applied, fundamental)', studied: false, locked: true },
              { id: 'rm-1-1-2', title: 'Research databases (IEEE Xplore, Scopus, Google Scholar)', studied: false, locked: true },
            ],
          },
          {
            id: 'rm-1-2',
            title: '1.2 Search Strategies & Literature Review',
            hours: 0,
            studied: false,
            subtopics: [
              { id: 'rm-1-2-1', title: 'Keyword-based search strategies', studied: false, locked: true },
              { id: 'rm-1-2-2', title: 'Literature review process', studied: false, locked: true },
            ],
          },
        ],
      },
      {
        id: 'rm-u2',
        unitNumber: 2,
        title: 'Problem Identification and Research Writing',
        topics: [
          {
            id: 'rm-2-1',
            title: '2.1 Research Problem & Hypotheses',
            hours: 0,
            studied: false,
            subtopics: [
              { id: 'rm-2-1-1', title: 'Defining the research problem', studied: false, locked: true },
              { id: 'rm-2-1-2', title: 'Formulating objectives, research questions, and hypotheses', studied: false, locked: true },
            ],
          },
          {
            id: 'rm-2-2',
            title: '2.2 Research Paper Structure, Writing & Citations',
            hours: 0,
            studied: false,
            subtopics: [
              { id: 'rm-2-2-1', title: 'Structure of a research paper/report (IMRAD format)', studied: false, locked: true },
              { id: 'rm-2-2-2', title: 'Academic writing skills', studied: false, locked: true },
              { id: 'rm-2-2-3', title: 'Formatting and citation practices (APA, IEEE, MLA)', studied: false, locked: true },
              { id: 'rm-2-2-4', title: 'Reference management tools (Zotero, Mendeley)', studied: false, locked: true },
            ],
          },
        ],
      },
      {
        id: 'rm-u3',
        unitNumber: 3,
        title: 'Ethics in Research',
        topics: [
          {
            id: 'rm-3-1',
            title: '3.1 Research Ethics & Plagiarism',
            hours: 0,
            studied: false,
            subtopics: [
              { id: 'rm-3-1-1', title: 'Importance of research ethics', studied: false, locked: true },
              { id: 'rm-3-1-2', title: 'Avoiding plagiarism', studied: false, locked: true },
            ],
          },
          {
            id: 'rm-3-2',
            title: '3.2 Intellectual property rights and copyright',
            hours: 0,
            studied: false,
            subtopics: [],
          },
          {
            id: 'rm-3-3',
            title: '3.3 Data Management & Plagiarism Detection',
            hours: 0,
            studied: false,
            subtopics: [
              { id: 'rm-3-3-1', title: 'Responsible data collection and management', studied: false, locked: true },
              { id: 'rm-3-3-2', title: 'Use of plagiarism detection tools (e.g., Turnitin)', studied: false, locked: true },
            ],
          },
        ],
      },
      {
        id: 'rm-u4',
        unitNumber: 4,
        title: 'Research Presentation and Communication',
        topics: [
          {
            id: 'rm-4-1',
            title: '4.1 Visual communication strategies',
            hours: 0,
            studied: false,
            subtopics: [],
          },
          {
            id: 'rm-4-2',
            title: '4.2 Presentation tools (PowerPoint, Prezi, Canva)',
            hours: 0,
            studied: false,
            subtopics: [],
          },
          {
            id: 'rm-4-3',
            title: '4.3 Creating infographics, charts, and visuals',
            hours: 0,
            studied: false,
            subtopics: [],
          },
          {
            id: 'rm-4-4',
            title: '4.4 Delivering and defending research presentations',
            hours: 0,
            studied: false,
            subtopics: [],
          },
          {
            id: 'rm-4-5',
            title: '4.5 Q&A handling and public speaking tips',
            hours: 0,
            studied: false,
            subtopics: [],
          },
        ],
      },
    ],
  },
  {
    id: 'french',
    code: 'FL401',
    shortLabel: 'FR',
    name: 'French',
    nextTopic: 'Conversation Practice',
    classCount: 13,
    iconKey: 'french',
    instructor: 'Mme. Claire Deschamps',
    credits: 2,
    semester: 'Semester 4 · 2024–25',
    room: 'LH-112',
    notes: [],
    assessmentScheme: {
      theory: {
        cia: { mse: '-', cce: '-' },
        ese: { max: '-' },
        total: { max: '-', min: '-' },
      },
      tutorial: { max: '-', min: '-' },
      practical: {
        ciap: { max: '25' },
        esep: { max: '-' },
        total: { max: '25', min: '10' },
      },
      sla: { max: '-', min: '-' },
    },
    conductMatrix: [
      {
        id: 'fr-m1',
        assessment: 'Oral Dialogue & Listening Assessment',
        unitsCovered: 'Units 1 – 2',
        format: 'Paired oral conversation · 15 mins',
        weightage: '40%',
        scheduledDate: '2026-12-01',
      },
      {
        id: 'fr-m2',
        assessment: 'Written Grammar & Comprehension Test',
        unitsCovered: 'Full A1 Syllabus',
        format: 'Written · 2 hrs',
        weightage: '60%',
        scheduledDate: '2027-01-05',
      },
    ],
    syllabus: [
      {
        id: 'fr-u1',
        unitNumber: 1,
        title: 'Introduction to French Language and Culture',
        topics: [
          {
            id: 'fr-1-1',
            title: '1.1 Overview of France and the French language',
            hours: 0,
            studied: false,
            subtopics: [],
          },
          {
            id: 'fr-1-2',
            title: '1.2 Formal and informal greetings',
            hours: 0,
            studied: false,
            subtopics: [],
          },
          {
            id: 'fr-1-3',
            title: '1.3 Basics & Vocabulary',
            hours: 0,
            studied: false,
            subtopics: [
              { id: 'fr-1-3-1', title: 'Accents', studied: false, locked: true },
              { id: 'fr-1-3-2', title: 'Alphabets', studied: false, locked: true },
              { id: 'fr-1-3-3', title: 'Numbers', studied: false, locked: true },
              { id: 'fr-1-3-4', title: 'Days', studied: false, locked: true },
              { id: 'fr-1-3-5', title: 'Months', studied: false, locked: true },
              { id: 'fr-1-3-6', title: 'Colors', studied: false, locked: true },
              { id: 'fr-1-3-7', title: 'Subject pronouns', studied: false, locked: true },
            ],
          },
          {
            id: 'fr-1-4',
            title: '1.4 Intro to Verbs',
            hours: 0,
            studied: false,
            subtopics: [
              { id: 'fr-1-4-1', title: 'Intro to être', studied: false, locked: true },
              { id: 'fr-1-4-2', title: 'Avoir', studied: false, locked: true },
              { id: 'fr-1-4-3', title: 'Regular ER, IR, RE verbs', studied: false, locked: true },
            ],
          },
        ],
      },
      {
        id: 'fr-u2',
        unitNumber: 2,
        title: 'Essential Grammar and Basic Sentence Formation',
        topics: [
          {
            id: 'fr-2-1',
            title: '2.1 Introduction of Grammar',
            hours: 0,
            studied: false,
            subtopics: [],
          },
          {
            id: 'fr-2-2',
            title: '2.2 Singular, Plural & Adjectives',
            hours: 0,
            studied: false,
            subtopics: [
              { id: 'fr-2-2-1', title: 'Introduction of Singular and Plural', studied: false, locked: true },
              { id: 'fr-2-2-2', title: 'Introduction of Adjectives', studied: false, locked: true },
            ],
          },
          {
            id: 'fr-2-3',
            title: '2.3 Class Interaction & Basic Questions',
            hours: 0,
            studied: false,
            subtopics: [
              { id: 'fr-2-3-1', title: 'Activity - class interaction (use of salutations and ask "Wh" questions)', studied: false, locked: true },
              { id: 'fr-2-3-2', title: "Introduction of What is it? (Qu'est-ce que c'est?)", studied: false, locked: true },
              { id: 'fr-2-3-3', title: 'What is this? (Qui est-ce?)', studied: false, locked: true },
            ],
          },
          {
            id: 'fr-2-4',
            title: '2.4 Articles & Miscellaneous Vocabulary',
            hours: 0,
            studied: false,
            subtopics: [
              { id: 'fr-2-4-1', title: 'Introduction of Definite Articles and Indefinite Articles', studied: false, locked: true },
              { id: 'fr-2-4-2', title: 'Miscellaneous vocabulary', studied: false, locked: true },
            ],
          },
          {
            id: 'fr-2-5',
            title: '2.5 Gender & Negation',
            hours: 0,
            studied: false,
            subtopics: [
              { id: 'fr-2-5-1', title: 'Introduction of Masculine and Feminine', studied: false, locked: true },
              { id: 'fr-2-5-2', title: 'Negative', studied: false, locked: true },
            ],
          },
        ],
      },
      {
        id: 'fr-u3',
        unitNumber: 3,
        title: 'Describing People, Professions, and Nationalities',
        topics: [
          {
            id: 'fr-3-1',
            title: '3.1 Possessive & Demonstrative Adjectives',
            hours: 0,
            studied: false,
            subtopics: [
              { id: 'fr-3-1-1', title: 'Understand and apply possessive adjectives (mon, ma, mes, etc.) to express ownership', studied: false, locked: true },
              { id: 'fr-3-1-2', title: 'Demonstrative adjectives', studied: false, locked: true },
            ],
          },
          {
            id: 'fr-3-2',
            title: '3.2 Form and respond to interrogative questions using words like qui, que, où, quand, comment, and pourquoi',
            hours: 0,
            studied: false,
            subtopics: [],
          },
          {
            id: 'fr-3-3',
            title: '3.3 Write a short, structured paragraph titled "Myself", including name, age, nationality, hobbies, and family',
            hours: 0,
            studied: false,
            subtopics: [],
          },
          {
            id: 'fr-3-4',
            title: '3.4 French Culture, Seasons & Meals',
            hours: 0,
            studied: false,
            subtopics: [
              { id: 'fr-3-4-1', title: 'Identify and describe major festivals of France', studied: false, locked: true },
              { id: 'fr-3-4-2', title: 'Season', studied: false, locked: true },
              { id: 'fr-3-4-3', title: 'French Meals', studied: false, locked: true },
            ],
          },
        ],
      },
      {
        id: 'fr-u4',
        unitNumber: 4,
        title: 'Grammar Expansion, Creative Writing and French Lifestyle',
        topics: [
          {
            id: 'fr-4-1',
            title: '4.1 New Grammar Concepts',
            hours: 0,
            studied: false,
            subtopics: [
              { id: 'fr-4-1-1', title: 'Learning various new concepts in grammar', studied: false, locked: true },
              { id: 'fr-4-1-2', title: 'Introduction of Possessive Adjectives', studied: false, locked: true },
              { id: 'fr-4-1-3', title: 'Introduction of Demonstrative Adjectives', studied: false, locked: true },
              { id: 'fr-4-1-4', title: 'Introduction of Prepositions', studied: false, locked: true },
            ],
          },
          {
            id: 'fr-4-2',
            title: '4.2 Interrogative Questions & Creative Writing',
            hours: 0,
            studied: false,
            subtopics: [
              { id: 'fr-4-2-1', title: 'Introduction to Interrogative Questions', studied: false, locked: true },
              { id: 'fr-4-2-2', title: 'Creative Writing', studied: false, locked: true },
            ],
          },
          {
            id: 'fr-4-3',
            title: '4.3 Myself and vocabulary on Family members',
            hours: 0,
            studied: false,
            subtopics: [],
          },
          {
            id: 'fr-4-4',
            title: '4.4 French Lifestyle, Vocabulary & Articles',
            hours: 0,
            studied: false,
            subtopics: [
              { id: 'fr-4-4-1', title: 'The Festivals of France', studied: false, locked: true },
              { id: 'fr-4-4-2', title: 'The Seasons of France', studied: false, locked: true },
              { id: 'fr-4-4-3', title: 'Vocabulary of Clothes', studied: false, locked: true },
              { id: 'fr-4-4-4', title: 'French Meals', studied: false, locked: true },
              { id: 'fr-4-4-5', title: 'Grammar partitif articles and contracted articles', studied: false, locked: true },
              { id: 'fr-4-4-6', title: 'Revision / week', studied: false, locked: true },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'edl',
    code: 'MG406',
    shortLabel: 'EDL',
    name: 'Entrepreneurship Development Lab',
    nextTopic: 'Business Model Canvas',
    classCount: 10,
    iconKey: 'letter-e',
    instructor: 'Prof. Rajeshwar Kulkarni',
    credits: 2,
    semester: 'Semester 4 · 2024–25',
    room: 'Innovation Studio',
    notes: [],
    assessmentScheme: {
      theory: {
        cia: { mse: '-', cce: '-' },
        ese: { max: '-' },
        total: { max: '-', min: '-' },
      },
      tutorial: { max: '-', min: '-' },
      practical: {
        ciap: { max: '25' },
        esep: { max: '-' },
        total: { max: '25', min: '10' },
      },
      sla: { max: '-', min: '-' },
    },
    conductMatrix: [
      {
        id: 'edl-m1',
        assessment: 'Lean Canvas & Customer Interview Audit',
        unitsCovered: 'Unit 1',
        format: 'Mentor review + validation log',
        weightage: '40%',
        scheduledDate: '2026-12-04',
      },
      {
        id: 'edl-m2',
        assessment: 'Venture Pitch Deck & Jury Presentation',
        unitsCovered: 'Full Lab Outcomes',
        format: 'Live 8-min pitch + Q&A',
        weightage: '60%',
        scheduledDate: '2026-12-27',
      },
    ],
    syllabus: [
      {
        id: 'edl-u1',
        unitNumber: 1,
        title: 'Entrepreneurial Thinking & Problem Discovery',
        topics: [
          {
            id: 'edl-1-1',
            title: '1.1 Entrepreneurial Traits & Innovation',
            hours: 0,
            studied: false,
            subtopics: [
              { id: 'edl-1-1-1', title: 'Traits of entrepreneurs', studied: false, locked: true },
              { id: 'edl-1-1-2', title: 'Innovation types', studied: false, locked: true },
            ],
          },
          {
            id: 'edl-1-2',
            title: '1.2 Design Thinking',
            hours: 0,
            studied: false,
            subtopics: [
              { id: 'edl-1-2-1', title: 'Empathy mapping', studied: false, locked: true },
              { id: 'edl-1-2-2', title: 'SCAMPER', studied: false, locked: true },
              { id: 'edl-1-2-3', title: 'Six Thinking Hats', studied: false, locked: true },
            ],
          },
          {
            id: 'edl-1-3',
            title: '1.3 Market Gap & Root Cause Analysis',
            hours: 0,
            studied: false,
            subtopics: [
              { id: 'edl-1-3-1', title: 'Market gap and pain point analysis', studied: false, locked: true },
              { id: 'edl-1-3-2', title: 'Root cause analysis using 5-ways techniques', studied: false, locked: true },
            ],
          },
          {
            id: 'edl-1-4',
            title: '1.4 Ideation & Brainstorming',
            hours: 0,
            studied: false,
            subtopics: [
              { id: 'edl-1-4-1', title: 'Ideation workshop', studied: false, locked: true },
              { id: 'edl-1-4-2', title: 'Brainstorming techniques', studied: false, locked: true },
            ],
          },
        ],
      },
      {
        id: 'edl-u2',
        unitNumber: 2,
        title: 'Market Validation & MVP Development',
        topics: [
          {
            id: 'edl-2-1',
            title: '2.1 Customer discovery and profiling frameworks',
            hours: 0,
            studied: false,
            subtopics: [],
          },
          {
            id: 'edl-2-2',
            title: '2.2 Market Validation',
            hours: 0,
            studied: false,
            subtopics: [
              { id: 'edl-2-2-1', title: 'Surveys', studied: false, locked: true },
              { id: 'edl-2-2-2', title: 'A/B testing', studied: false, locked: true },
            ],
          },
          {
            id: 'edl-2-3',
            title: '2.3 Lean startup methods and principles',
            hours: 0,
            studied: false,
            subtopics: [],
          },
          {
            id: 'edl-2-4',
            title: '2.4 MVP development and analyzing product-market fit',
            hours: 0,
            studied: false,
            subtopics: [],
          },
        ],
      },
      {
        id: 'edl-u3',
        unitNumber: 3,
        title: 'Business Modeling & Unit Economics',
        topics: [
          {
            id: 'edl-3-1',
            title: '3.1 Business Model Canvas & Case Studies',
            hours: 0,
            studied: false,
            subtopics: [
              { id: 'edl-3-1-1', title: 'Key components of Business Model Canvas', studied: false, locked: true },
              { id: 'edl-3-1-2', title: 'Case studies (Uber, Airbnb)', studied: false, locked: true },
            ],
          },
          {
            id: 'edl-3-2',
            title: '3.2 Revenue Models',
            hours: 0,
            studied: false,
            subtopics: [
              { id: 'edl-3-2-1', title: 'Subscription', studied: false, locked: true },
              { id: 'edl-3-2-2', title: 'Freemium', studied: false, locked: true },
            ],
          },
          {
            id: 'edl-3-3',
            title: '3.3 Cost structure and pricing strategies',
            hours: 0,
            studied: false,
            subtopics: [],
          },
          {
            id: 'edl-3-4',
            title: '3.4 Break-even analysis and financial blueprinting',
            hours: 0,
            studied: false,
            subtopics: [],
          },
        ],
      },
      {
        id: 'edl-u4',
        unitNumber: 4,
        title: 'Go-to-Market Strategy & Startup Ecosystem',
        topics: [
          {
            id: 'edl-4-1',
            title: '4.1 Go-to-market strategies and market entry',
            hours: 0,
            studied: false,
            subtopics: [],
          },
          {
            id: 'edl-4-2',
            title: '4.2 Marketing strategies including digital marketing',
            hours: 0,
            studied: false,
            subtopics: [],
          },
          {
            id: 'edl-4-3',
            title: '4.3 Angel vs. VC funding and early-stage capital',
            hours: 0,
            studied: false,
            subtopics: [],
          },
          {
            id: 'edl-4-4',
            title: '4.4 Government Support & Ecosystem',
            hours: 0,
            studied: false,
            subtopics: [
              { id: 'edl-4-4-1', title: 'MSME', studied: false, locked: true },
              { id: 'edl-4-4-2', title: 'Startup India schemes', studied: false, locked: true },
              { id: 'edl-4-4-3', title: 'Incubators', studied: false, locked: true },
            ],
          },
        ],
      },
    ],
  },
];

export const INITIAL_SUBJECT_EVENTS_SYCM3: SubjectScheduleEvent[] =
  buildTimetableCalendarEvents();

export const INITIAL_TODOS_SYCM3: TodoItem[] = [];

function cloneLabModules(modules: ResourceLabModule[]): ResourceLabModule[] {
  return modules.map((m) => ({
    ...m,
    materials: m.materials.map((item) => ({
      ...item,
      pdfData: item.pdfData ? item.pdfData.slice() : undefined,
    })),
    conductMatrix: m.conductMatrix.map((c) => ({ ...c })),
    assessmentScheme: m.assessmentScheme
      ? {
          theory: {
            cia: { ...m.assessmentScheme.theory.cia },
            ese: { ...m.assessmentScheme.theory.ese },
            total: { ...m.assessmentScheme.theory.total },
          },
          tutorial: { ...m.assessmentScheme.tutorial },
          practical: {
            ciap: { ...m.assessmentScheme.practical.ciap },
            esep: { ...m.assessmentScheme.practical.esep },
            total: { ...m.assessmentScheme.practical.total },
          },
          sla: { ...m.assessmentScheme.sla },
        }
      : undefined,
    syllabus: m.syllabus.map((u) => ({
      ...u,
      topics: u.topics.map((t) => ({
        ...t,
        subtopics: t.subtopics ? t.subtopics.map((sub) => ({ ...sub })) : [],
      })),
    })),
  }));
}

function buildIstSubjectEvents(
  events: SubjectScheduleEvent[],
  todayIso: string
): SubjectScheduleEvent[] {
  if (events.length === 0) return [];
  const [y, m] = todayIso.split('-').map(Number);
  const year = y || 2026;
  const monthIndex = m ? m - 1 : 11;
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const clampDay = (d: number) => toIsoDate(year, monthIndex, Math.min(d, daysInMonth));

  const dayMap: Record<string, string> = {
    'cm2-sev-1': clampDay(1),
    'cm2-sev-2': clampDay(4),
    'cm2-sev-3': clampDay(8),
    'cm2-sev-4': clampDay(11),
    'cm2-sev-5': addDaysToIso(todayIso, 2),
    'cm2-sev-6': addDaysToIso(todayIso, 5),
    'cm2-sev-7': addDaysToIso(todayIso, 8),
    'cm2-sev-8': addDaysToIso(todayIso, 11),
    'cm2-sev-9': addDaysToIso(todayIso, 14),
    'cm2-sev-10': addDaysToIso(todayIso, 17),
  };

  return events.map((ev) => ({
    ...ev,
    date: dayMap[ev.id] ?? ev.date,
  }));
}

function buildIstTodos(todos: TodoItem[], todayIso: string): TodoItem[] {
  const offsets = [3, 6, 4];
  return todos.map((t, idx) => {
    const due = addDaysToIso(todayIso, offsets[idx] ?? 4);
    return {
      ...t,
      addedDate: todayIso,
      submissionDate: due,
    };
  });
}

function cloneWorkspace(
  subjects: Subject[],
  events: SubjectScheduleEvent[],
  todos: TodoItem[]
): ProfileWorkspaceState {
  const istToday = getIndianDateTimeInfo().isoDate;
  return {
    quickLinks: INITIAL_QUICK_ACCESS.map((l) => ({ ...l })),
    resourceLabModules: cloneLabModules(INITIAL_RESOURCE_LAB_MODULES),
    subjects: subjects.map((s) => ({
      ...s,
      notes: s.notes.map((n) => ({ ...n })),
      conductMatrix: s.conductMatrix.map((c) => ({ ...c })),
      assessmentScheme: s.assessmentScheme
        ? {
            theory: {
              cia: { ...s.assessmentScheme.theory.cia },
              ese: { ...s.assessmentScheme.theory.ese },
              total: { ...s.assessmentScheme.theory.total },
            },
            tutorial: { ...s.assessmentScheme.tutorial },
            practical: {
              ciap: { ...s.assessmentScheme.practical.ciap },
              esep: { ...s.assessmentScheme.practical.esep },
              total: { ...s.assessmentScheme.practical.total },
            },
            sla: { ...s.assessmentScheme.sla },
          }
        : undefined,
      syllabus: s.syllabus.map((u) => ({
        ...u,
        topics: u.topics.map((t) => ({
          ...t,
          subtopics: t.subtopics ? t.subtopics.map((sub) => ({ ...sub })) : [],
        })),
      })),
    })),
    subjectEvents: buildIstSubjectEvents(events, istToday),
    todos: buildIstTodos(todos, istToday),
  };
}

export function createInitialWorkspace(): ProfileWorkspaceState {
  return cloneWorkspace(
    INITIAL_SUBJECTS,
    INITIAL_SUBJECT_EVENTS_SYCM3,
    INITIAL_TODOS_SYCM3
  );
}

export function createInitialWorkspaces(): Record<ProfileId, ProfileWorkspaceState> {
  return {
    'cm-3': createInitialWorkspace(),
  };
}
