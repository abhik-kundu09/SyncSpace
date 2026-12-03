export type TaskStatus = "TODO" | "IN_PROGRESS" | "IN_REVIEW" | "DONE";
export type TaskPriority = "LOW" | "MEDIUM" | "HIGH" | "URGENT";

export type DemoProject = {
  id: string;
  workspaceSlug: string;
  name: string;
  description: string;
  status: "ACTIVE" | "ARCHIVED";
  createdAt: string;
  updatedAt: string;
};

export type DemoTask = {
  id: string;
  projectId: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  assigneeId: string | null;
  dueDate: string | null;
  position: number;
  createdAt: string;
  updatedAt: string;
};

export type DemoWorkspaceData = {
  projects: DemoProject[];
  tasks: DemoTask[];
};

export type TaskInput = Pick<
  DemoTask,
  "title" | "description" | "status" | "priority" | "assigneeId" | "dueDate"
>;

export const TASK_STATUSES: { value: TaskStatus; label: string; description: string }[] = [
  { value: "TODO", label: "To do", description: "Planned work" },
  { value: "IN_PROGRESS", label: "In progress", description: "Currently being worked on" },
  { value: "IN_REVIEW", label: "In review", description: "Waiting for review" },
  { value: "DONE", label: "Done", description: "Completed work" },
];

export const TASK_PRIORITIES: { value: TaskPriority; label: string }[] = [
  { value: "LOW", label: "Low" },
  { value: "MEDIUM", label: "Medium" },
  { value: "HIGH", label: "High" },
  { value: "URGENT", label: "Urgent" },
];

export const DEMO_ASSIGNEES = [
  { id: "alex", name: "Alex Kumar", initials: "AK", color: "bg-[#DDE9E3] text-[#28594D]" },
  { id: "sarah", name: "Sarah Kim", initials: "SK", color: "bg-[#E3EBF7] text-[#355E91]" },
  { id: "jordan", name: "Jordan Lee", initials: "JL", color: "bg-[#F4E7DC] text-[#935B36]" },
  { id: "maya", name: "Maya Patel", initials: "MP", color: "bg-[#F2E5EE] text-[#875477]" },
] as const;

export function getAssignee(assigneeId: string | null) {
  return DEMO_ASSIGNEES.find((person) => person.id === assigneeId) ?? null;
}
