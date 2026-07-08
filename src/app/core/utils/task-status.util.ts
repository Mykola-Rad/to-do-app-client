export interface OverdueCheckable {
  dueDate: string | null;
  isCompleted: boolean;
}

export function isTaskOverdue(task: OverdueCheckable): boolean {
  if (!task.dueDate || task.isCompleted) {
    return false;
  }

  return new Date(task.dueDate).getTime() < Date.now();
}
