import { ObjectId } from 'mongodb';

export interface Skill {
  _id?: ObjectId;
  name: string;
  level: number; // 0-100
  category: 'Frontend' | 'Backend' | 'Database' | 'DevOps' | 'Language' | 'Tool' | 'Framework';
  icon: string;
  color: string;
  description?: string;
  featured?: boolean;
  tags?: string[];
  createdAt?: Date;
  updatedAt?: Date;
}

export interface CreateSkillInput {
  name: string;
  level: number;
  category: Skill['category'];
  icon: string;
  color: string;
  description?: string;
  featured?: boolean;
  tags?: string[];
}

export interface UpdateSkillInput {
  name?: string;
  level?: number;
  category?: Skill['category'];
  icon?: string;
  color?: string;
  description?: string;
  featured?: boolean;
  tags?: string[];
  updatedAt?: Date;
}

export const skillCategories = [
  'Frontend',
  'Backend', 
  'Database',
  'DevOps',
  'Language',
  'Tool',
  'Framework'
] as const;

export const validateSkillInput = (input: CreateSkillInput | UpdateSkillInput): string[] => {
  const errors: string[] = [];

  if ('name' in input && (!input.name || input.name.trim().length < 2)) {
    errors.push('Name must be at least 2 characters long');
  }

  if ('level' in input && (input.level !== undefined && (input.level < 0 || input.level > 100))) {
    errors.push('Level must be between 0 and 100');
  }

  if ('category' in input && input.category && !skillCategories.includes(input.category)) {
    errors.push(`Category must be one of: ${skillCategories.join(', ')}`);
  }

  if ('color' in input && input.color && !/^#[0-9A-F]{6}$/i.test(input.color)) {
    errors.push('Color must be a valid hex color (e.g., #FF5733)');
  }

  if ('tags' in input && input.tags && !Array.isArray(input.tags)) {
    errors.push('Tags must be an array');
  }

  return errors;
};
