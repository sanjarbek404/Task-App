export type Category = 'Work' | 'Personal' | 'Health' | 'Finance' | 'Learning' | 'Other';
export type Priority = 'Low' | 'Medium' | 'High';

export interface DateRange {
  start?: number;
  end?: number;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  isCompleted: boolean;
  category: Category;
  priority: Priority;
  createdAt: number;
  dueDate?: number;
}
