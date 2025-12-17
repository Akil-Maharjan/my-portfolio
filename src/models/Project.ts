import { ObjectId } from 'mongodb';

export interface Project {
  _id?: ObjectId;
  title: string;
  description: string;
  longDescription?: string;
  image: string;
  subImages?: string[]; // Array of additional images for rotation
  imageUrl?: string;
  liveUrl?: string;
  githubUrl?: string;
  technologies: string[];
  category: 'Web App' | 'Mobile App' | 'API' | 'Tool' | 'Other';
  featured: boolean;
  status: 'completed' | 'in-progress' | 'planned';
  tags: string[];
  createdAt?: Date;
  updatedAt?: Date;
}

export interface CreateProjectInput {
  title: string;
  description: string;
  longDescription?: string;
  image: string;
  subImages?: string[];
  imageUrl?: string;
  liveUrl?: string;
  githubUrl?: string;
  technologies: string[];
  category: Project['category'];
  featured?: boolean;
  status?: Project['status'];
  tags?: string[];
}

export interface UpdateProjectInput {
  title?: string;
  description?: string;
  longDescription?: string;
  image?: string;
  subImages?: string[];
  imageUrl?: string;
  liveUrl?: string;
  githubUrl?: string;
  technologies?: string[];
  category?: Project['category'];
  featured?: boolean;
  status?: Project['status'];
  tags?: string[];
  updatedAt?: Date;
}

export const projectCategories = [
  'Web App',
  'Mobile App', 
  'API',
  'Tool',
  'Other'
] as const;

export const projectStatuses = [
  'completed',
  'in-progress',
  'planned'
] as const;

export const validateProjectInput = (input: CreateProjectInput | UpdateProjectInput): string[] => {
  const errors: string[] = [];

  if ('title' in input && (!input.title || input.title.trim().length < 3)) {
    errors.push('Title must be at least 3 characters long');
  }

  if ('description' in input && (!input.description || input.description.trim().length < 10)) {
    errors.push('Description must be at least 10 characters long');
  }

  if ('category' in input && input.category && !projectCategories.includes(input.category)) {
    errors.push(`Category must be one of: ${projectCategories.join(', ')}`);
  }

  if ('status' in input && input.status && !projectStatuses.includes(input.status)) {
    errors.push(`Status must be one of: ${projectStatuses.join(', ')}`);
  }

  if ('technologies' in input && input.technologies && !Array.isArray(input.technologies)) {
    errors.push('Technologies must be an array');
  }

  if ('tags' in input && input.tags && !Array.isArray(input.tags)) {
    errors.push('Tags must be an array');
  }

  if ('featured' in input && input.featured !== undefined && typeof input.featured !== 'boolean') {
    errors.push('Featured must be a boolean');
  }

  return errors;
};
