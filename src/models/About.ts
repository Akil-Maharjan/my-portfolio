import { ObjectId } from 'mongodb';

export interface Experience {
  _id?: ObjectId;
  title: string;
  company: string;
  location: string;
  startDate: string;
  endDate?: string;
  current: boolean;
  description: string[];
  technologies: string[];
}

export interface Education {
  _id?: ObjectId;
  degree: string;
  school: string;
  location: string;
  startDate: string;
  endDate?: string;
  current: boolean;
  description?: string;
  gpa?: string;
}

export interface PersonalInfo {
  name: string;
  title: string;
  bio: string;
  email: string;
  phone?: string;
  location: string;
  avatar?: string;
  resumeUrl?: string;
  socialLinks: {
    github?: string;
    linkedin?: string;
    twitter?: string;
    website?: string;
  };
}

export interface About {
  _id?: ObjectId;
  personalInfo: PersonalInfo;
  experience: Experience[];
  education: Education[];
  skills: ObjectId[];
  interests: string[];
  createdAt?: Date;
  updatedAt?: Date;
}

export interface CreateExperienceInput {
  title: string;
  company: string;
  location: string;
  startDate: string;
  endDate?: string;
  current: boolean;
  description: string[];
  technologies: string[];
}

export interface CreateEducationInput {
  degree: string;
  school: string;
  location: string;
  startDate: string;
  endDate?: string;
  current: boolean;
  description?: string;
  gpa?: string;
}

export interface UpdatePersonalInfoInput {
  name?: string;
  title?: string;
  bio?: string;
  email?: string;
  phone?: string;
  location?: string;
  avatar?: string;
  resumeUrl?: string;
  socialLinks?: {
    github?: string;
    linkedin?: string;
    twitter?: string;
    website?: string;
  };
}

export const validateExperienceInput = (input: CreateExperienceInput): string[] => {
  const errors: string[] = [];

  if (!input.title || input.title.trim().length < 3) {
    errors.push('Title must be at least 3 characters long');
  }

  if (!input.company || input.company.trim().length < 2) {
    errors.push('Company name is required');
  }

  if (!input.location || input.location.trim().length < 2) {
    errors.push('Location is required');
  }

  if (!input.startDate) {
    errors.push('Start date is required');
  }

  if (!Array.isArray(input.description) || input.description.length === 0) {
    errors.push('Description must be a non-empty array');
  }

  if (!Array.isArray(input.technologies)) {
    errors.push('Technologies must be an array');
  }

  return errors;
};

export const validateEducationInput = (input: CreateEducationInput): string[] => {
  const errors: string[] = [];

  if (!input.degree || input.degree.trim().length < 3) {
    errors.push('Degree must be at least 3 characters long');
  }

  if (!input.school || input.school.trim().length < 2) {
    errors.push('School name is required');
  }

  if (!input.location || input.location.trim().length < 2) {
    errors.push('Location is required');
  }

  if (!input.startDate) {
    errors.push('Start date is required');
  }

  return errors;
};

export const validatePersonalInfoInput = (input: UpdatePersonalInfoInput): string[] => {
  const errors: string[] = [];

  if ('name' in input && (!input.name || input.name.trim().length < 2)) {
    errors.push('Name must be at least 2 characters long');
  }

  if ('title' in input && (!input.title || input.title.trim().length < 3)) {
    errors.push('Title must be at least 3 characters long');
  }

  if ('bio' in input && (!input.bio || input.bio.trim().length < 10)) {
    errors.push('Bio must be at least 10 characters long');
  }

  if ('email' in input && input.email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(input.email)) {
      errors.push('Please enter a valid email address');
    }
  }

  return errors;
};
