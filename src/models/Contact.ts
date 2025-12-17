import { ObjectId } from 'mongodb';

export interface Contact {
  _id?: ObjectId;
  name: string;
  email: string;
  subject?: string;
  message: string;
  status: 'unread' | 'read' | 'replied';
  createdAt?: Date;
  updatedAt?: Date;
}

export interface CreateContactInput {
  name: string;
  email: string;
  subject?: string;
  message: string;
}

export interface UpdateContactInput {
  status?: Contact['status'];
  updatedAt?: Date;
}

export const contactStatuses = [
  'unread',
  'read',
  'replied'
] as const;

export const validateContactInput = (input: CreateContactInput | UpdateContactInput): string[] => {
  const errors: string[] = [];

  if ('name' in input && (!input.name || input.name.trim().length < 2)) {
    errors.push('Name must be at least 2 characters long');
  }

  if ('email' in input && input.email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(input.email)) {
      errors.push('Please enter a valid email address');
    }
  }

  if ('message' in input && (!input.message || input.message.trim().length < 10)) {
    errors.push('Message must be at least 10 characters long');
  }

  if ('status' in input && input.status && !contactStatuses.includes(input.status)) {
    errors.push(`Status must be one of: ${contactStatuses.join(', ')}`);
  }

  return errors;
};
