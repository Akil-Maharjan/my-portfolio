import { NextRequest, NextResponse } from 'next/server';
import clientPromise from '@/lib/mongodb';
import { Skill, CreateSkillInput, UpdateSkillInput, validateSkillInput, skillCategories } from '@/models/Skill';
import { ObjectId } from 'mongodb';
import { v2 as cloudinary, UploadApiResponse } from 'cloudinary';

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// Helper function to upload icon to Cloudinary
async function uploadIconToCloudinary(iconValue: File | string | null): Promise<string> {
  if (!iconValue) return '';
  
  // If it's already a string (URL), return it
  if (typeof iconValue === 'string') return iconValue;
  
  // If it's a File, upload to Cloudinary
  if (iconValue instanceof File) {
    try {
      const bytes = await iconValue.arrayBuffer();
      const buffer = Buffer.from(bytes);
      
      const result = await new Promise<UploadApiResponse>((resolve, reject) => {
        cloudinary.uploader.upload_stream(
          {
            resource_type: 'image',
            folder: 'portfolio/skills',
            format: 'webp',
            quality: 'auto',
            fetch_format: 'auto',
          },
          (error, result) => {
            if (error) reject(error);
            else if (result) resolve(result);
            else reject(new Error('Upload failed'));
          }
        ).end(buffer);
      });
      
      return result.secure_url;
    } catch (error) {
      console.error('Error uploading icon to Cloudinary:', error);
      return '';
    }
  }
  
  return '';
}

export async function GET() {
  try {
    const client = await clientPromise;
    const db = client.db('portfolio');
    
    // Check if collection exists, if not create it or return empty array
    const collections = await db.listCollections({ name: 'skills' }).toArray();
    let skills: Skill[] = [];
    
    if (collections.length > 0) {
      skills = await db.collection('skills').find({}).sort({ createdAt: -1 }).toArray() as Skill[];
    }
    
    const headers = {
      'Access-Control-Allow-Origin': process.env.NEXT_PUBLIC_APP_URL || '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    };

    return NextResponse.json(skills, { headers });
  } catch (error) {
    console.error('Error fetching skills:', error);
    // Return empty array instead of error to prevent frontend crashes
    const headers = {
      'Access-Control-Allow-Origin': process.env.NEXT_PUBLIC_APP_URL || '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    };
    return NextResponse.json([] as Skill[], { headers });
  }
}

export async function POST(request: NextRequest) {
  try {
    let body: CreateSkillInput;
    
    // Check if request is multipart form data
    const contentType = request.headers.get('content-type') || '';
    
    if (contentType.includes('multipart/form-data')) {
      // Handle multipart form data
      const formData = await request.formData();
      
      // Extract values from entries to avoid FormData consumption issues
      const entries = Array.from(formData.entries());
      const nameEntry = entries.find(([key]) => key === 'name');
      const categoryEntry = entries.find(([key]) => key === 'category');
      const iconEntry = entries.find(([key]) => key === 'icon');
      const levelEntry = entries.find(([key]) => key === 'level');
      const colorEntry = entries.find(([key]) => key === 'color');
      const descriptionEntry = entries.find(([key]) => key === 'description');
      const featuredEntry = entries.find(([key]) => key === 'featured');
      const tagsEntry = entries.find(([key]) => key === 'tags');
      
      const nameValue = nameEntry ? nameEntry[1] : null;
      const categoryValue = categoryEntry ? categoryEntry[1] as string : null;
      const iconValue = iconEntry ? iconEntry[1] : null;
      const levelValue = levelEntry ? levelEntry[1] as string : null;
      const colorValue = colorEntry ? colorEntry[1] as string : null;
      const descriptionValue = descriptionEntry ? descriptionEntry[1] as string : null;
      const featuredValue = featuredEntry ? featuredEntry[1] as string : null;
      const tagsValue = tagsEntry ? tagsEntry[1] as string : null;
      
      const category: Skill['category'] = categoryValue && skillCategories.includes(categoryValue as Skill['category']) 
        ? categoryValue as Skill['category'] 
        : 'Frontend';
      
      // Upload icon to Cloudinary if it's a file
      const icon = await uploadIconToCloudinary(iconValue);
      
      body = {
        name: nameValue as string,
        level: levelValue ? parseInt(levelValue) : 0,
        category: category,
        icon: icon,
        color: colorValue as string,
        description: descriptionValue || undefined,
        featured: featuredValue === 'true',
        tags: tagsValue ? tagsValue.split(',').map(tag => tag.trim()) : undefined,
      };
    } else {
      // Handle JSON data
      try {
        const text = await request.text();
        console.log('Raw request body:', text);
        console.log('Request body length:', text.length);
        console.log('Content-Type:', contentType);
        
        if (!text.trim()) {
          return NextResponse.json(
            { error: 'Request body is empty' },
            { status: 400 }
          );
        }
        body = JSON.parse(text);
      } catch (parseError) {
        console.error('JSON parsing error:', parseError);
        const errorMessage = parseError instanceof Error ? parseError.message : 'Unknown parsing error';
        return NextResponse.json(
          { error: 'Invalid JSON format in request body', details: errorMessage },
          { status: 400 }
        );
      }
    }
    
    // Validate input
    const errors = validateSkillInput(body);
    if (errors.length > 0) {
      return NextResponse.json(
        { error: 'Validation failed', details: errors },
        { status: 400 }
      );
    }

    const client = await clientPromise;
    const db = client.db('portfolio');
    
    const newSkill: Omit<Skill, '_id'> = {
      ...body,
      level: Math.min(100, Math.max(0, body.level)), // Validate level is between 0-100
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const result = await db.collection('skills').insertOne(newSkill);
    
    const createdSkill = {
      ...newSkill,
      _id: result.insertedId,
    };
    
    const headers = {
      'Access-Control-Allow-Origin': process.env.NEXT_PUBLIC_APP_URL || '*',
    };

    return NextResponse.json(createdSkill, { status: 201, headers });
  } catch (error) {
    console.error('Error creating skill:', error);
    return NextResponse.json(
      { error: 'Invalid request' },
      { status: 400 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    let body: UpdateSkillInput & { id: string };
    
    // Check if request is multipart form data
    const contentType = request.headers.get('content-type') || '';
    
    if (contentType.includes('multipart/form-data')) {
      // Handle multipart form data
      const formData = await request.formData();
      
      // Debug logging
      console.log('PATCH Form data entries:');
      const entries = Array.from(formData.entries());
      console.log('Total entries:', entries.length);
      console.log('Raw entries array:', entries);
      console.log('Entries details:');
      entries.forEach(([key, value], index) => {
        console.log(`Entry ${index}: key="${key}", value=${JSON.stringify(value)}, type=${typeof value}`);
      });
      
      // Extract values from entries to avoid FormData consumption issues
      const nameEntry = entries.find(([key]) => key === 'name');
      console.log('Name entry search result:', nameEntry);
      const idEntry = entries.find(([key]) => key === 'id');
      console.log('ID entry search result:', idEntry);
      const categoryEntry = entries.find(([key]) => key === 'category');
      const iconEntry = entries.find(([key]) => key === 'icon');
      const levelEntry = entries.find(([key]) => key === 'level');
      const colorEntry = entries.find(([key]) => key === 'color');
      const descriptionEntry = entries.find(([key]) => key === 'description');
      const featuredEntry = entries.find(([key]) => key === 'featured');
      const tagsEntry = entries.find(([key]) => key === 'tags');
      
      const nameValue = nameEntry ? nameEntry[1] : null;
      const idValue = idEntry ? idEntry[1] as string : null;
      const categoryValue = categoryEntry ? categoryEntry[1] as string : null;
      const iconValue = iconEntry ? iconEntry[1] : null;
      const levelValue = levelEntry ? levelEntry[1] as string : null;
      const colorValue = colorEntry ? colorEntry[1] as string : null;
      const descriptionValue = descriptionEntry ? descriptionEntry[1] as string : null;
      const featuredValue = featuredEntry ? featuredEntry[1] as string : null;
      const tagsValue = tagsEntry ? tagsEntry[1] as string : null;
      
      console.log('Extracted name value:', nameValue, 'Type:', typeof nameValue);
      console.log('Extracted id value:', idValue);
      
      if (!idValue) {
        return NextResponse.json(
          { error: 'ID is required' },
          { status: 400 }
        );
      }
      console.log('Raw name value:', nameValue, 'Length:', nameValue && typeof nameValue === 'string' ? nameValue.length : undefined);
      
      let category: Skill['category'] | undefined;
      if (categoryValue && skillCategories.includes(categoryValue as Skill['category'])) {
        category = categoryValue as Skill['category'];
      }
      
      // Upload icon to Cloudinary if it's a file
      const icon = await uploadIconToCloudinary(iconValue);
      
      const updateBody: UpdateSkillInput & { id: string } = {
        id: idValue,
        name: nameValue && typeof nameValue === 'string' ? nameValue : undefined,
        level: levelValue ? parseInt(levelValue) : undefined,
        category: category,
        icon: icon,
        color: colorValue || undefined,
        description: descriptionValue || undefined,
        featured: featuredValue === 'true' ? true : undefined,
        tags: tagsValue ? tagsValue.split(',').map(tag => tag.trim()) : undefined,
      };
      
      body = updateBody;
    } else {
      // Handle JSON data
      try {
        const text = await request.text();
        if (!text.trim()) {
          return NextResponse.json(
            { error: 'Request body is empty' },
            { status: 400 }
          );
        }
        body = JSON.parse(text);
        body.updatedAt = new Date();
      } catch (parseError) {
        console.error('JSON parsing error:', parseError);
        const errorMessage = parseError instanceof Error ? parseError.message : 'Unknown parsing error';
        return NextResponse.json(
          { error: 'Invalid JSON format in request body', details: errorMessage },
          { status: 400 }
        );
      }
    }
    
    const { id, ...updateData } = body;
    
    // Filter out undefined values to prevent null overwrites
    const filteredUpdateData = Object.fromEntries(
      Object.entries(updateData).filter(([, value]) => value !== undefined)
    );
    
    if (!id) {
      return NextResponse.json(
        { error: 'ID is required' },
        { status: 400 }
      );
    }

    // Validate update data
    const errors = validateSkillInput(filteredUpdateData);
    if (errors.length > 0) {
      return NextResponse.json(
        { error: 'Validation failed', details: errors },
        { status: 400 }
      );
    }

    const client = await clientPromise;
    const db = client.db('portfolio');
    
    let objectId: ObjectId;
    try {
      objectId = new ObjectId(id);
    } catch {
      return NextResponse.json(
        { error: 'Invalid ID format' },
        { status: 400 }
      );
    }

    // Check if skill exists
    const existingSkill = await db.collection('skills').findOne({ _id: objectId });
    if (!existingSkill) {
      return NextResponse.json(
        { error: 'Skill not found' },
        { status: 404 }
      );
    }

    // Update skill
    const result = await db.collection('skills').updateOne(
      { _id: objectId },
      { 
        $set: filteredUpdateData,
        $currentDate: { updatedAt: true }
      }
    );

    if (result.matchedCount === 0) {
      return NextResponse.json(
        { error: 'Skill not found' },
        { status: 404 }
      );
    }

    const headers = {
      'Access-Control-Allow-Origin': process.env.NEXT_PUBLIC_APP_URL || '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    };

    return NextResponse.json(
      { 
        success: true, 
        message: 'Skill updated successfully',
        data: { ...existingSkill, ...updateData, updatedAt: new Date() }
      },
      { headers }
    );

  } catch (error) {
    console.error('Error updating skill:', error);
    return NextResponse.json(
      { error: 'Failed to update skill' },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    let body: UpdateSkillInput & { id: string };
    
    // Check if request is multipart form data
    const contentType = request.headers.get('content-type') || '';
    
    if (contentType.includes('multipart/form-data')) {
      // Handle multipart form data
      const formData = await request.formData();
      
      // Debug logging
      console.log('Form data entries:');
      for (const [key, value] of formData.entries()) {
        console.log(`${key}:`, value, typeof value);
      }
      
      const idValue = formData.get('id') as string;
      if (!idValue) {
        return NextResponse.json(
          { error: 'ID is required' },
          { status: 400 }
        );
      }
      
      const nameValue = formData.get('name');
      console.log('Raw name value:', nameValue, 'Length:', nameValue && typeof nameValue === 'string' ? nameValue.length : undefined);
      
      const categoryValue = formData.get('category') as string;
      let category: Skill['category'] | undefined;
      if (categoryValue && skillCategories.includes(categoryValue as Skill['category'])) {
        category = categoryValue as Skill['category'];
      }
      
      const iconValue = formData.get('icon');
      const icon = iconValue && typeof iconValue === 'string' ? iconValue : undefined;
      
      const updateBody: UpdateSkillInput & { id: string } = {
        id: idValue,
        name: nameValue && typeof nameValue === 'string' ? nameValue : undefined,
        level: formData.get('level') ? parseInt(formData.get('level') as string) : undefined,
        category: category,
        icon: icon,
        color: formData.get('color') as string || undefined,
        description: formData.get('description') as string || undefined,
        featured: formData.get('featured') === 'true' ? true : undefined,
        tags: formData.get('tags') ? (formData.get('tags') as string).split(',').map(tag => tag.trim()) : undefined,
        updatedAt: new Date(),
      };
      
      body = updateBody;
    } else {
      // Handle JSON data
      try {
        const text = await request.text();
        if (!text.trim()) {
          return NextResponse.json(
            { error: 'Request body is empty' },
            { status: 400 }
          );
        }
        body = JSON.parse(text);
        body.updatedAt = new Date();
      } catch (parseError) {
        console.error('JSON parsing error:', parseError);
        const errorMessage = parseError instanceof Error ? parseError.message : 'Unknown parsing error';
        return NextResponse.json(
          { error: 'Invalid JSON format in request body', details: errorMessage },
          { status: 400 }
        );
      }
    }
    
    const { id, ...updateData } = body;
    
    if (!id) {
      return NextResponse.json(
        { error: 'ID is required' },
        { status: 400 }
      );
    }

    // Validate update data
    const errors = validateSkillInput(updateData);
    if (errors.length > 0) {
      return NextResponse.json(
        { error: 'Validation failed', details: errors },
        { status: 400 }
      );
    }

    const client = await clientPromise;
    const db = client.db('portfolio');
    
    let objectId: ObjectId;
    try {
      objectId = new ObjectId(id);
    } catch {
      return NextResponse.json(
        { error: 'Invalid ID format' },
        { status: 400 }
      );
    }
    
    const skill = await db.collection('skills').findOne({ _id: objectId });
    
    if (!skill) {
      return NextResponse.json({ error: 'Skill not found' }, { status: 404 });
    }
    
    // Validate level if provided
    if (updateData.level !== undefined) {
      updateData.level = Math.min(100, Math.max(0, updateData.level));
    }
    
    const updatedSkill: UpdateSkillInput = {
      ...updateData,
      updatedAt: new Date(),
    };
    
    await db.collection('skills').updateOne(
      { _id: objectId }, 
      { $set: updatedSkill }
    );
    
    const result = await db.collection('skills').findOne({ _id: objectId });
    
    const headers = {
      'Access-Control-Allow-Origin': process.env.NEXT_PUBLIC_APP_URL || '*',
    };

    return NextResponse.json(result, { headers });
  } catch (error) {
    console.error('Error updating skill:', error);
    return NextResponse.json(
      { error: 'Invalid request' },
      { status: 400 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    
    if (!id) {
      return NextResponse.json(
        { error: 'ID is required' },
        { status: 400 }
      );
    }

    const client = await clientPromise;
    const db = client.db('portfolio');
    
    let objectId: ObjectId;
    try {
      objectId = new ObjectId(id);
    } catch {
      return NextResponse.json(
        { error: 'Invalid ID format' },
        { status: 400 }
      );
    }
    
    const skill = await db.collection('skills').findOne({ _id: objectId });
    if (!skill) {
      return NextResponse.json({ error: 'Skill not found' }, { status: 404 });
    }
    
    await db.collection('skills').deleteOne({ _id: objectId });
    
    const headers = {
      'Access-Control-Allow-Origin': process.env.NEXT_PUBLIC_APP_URL || '*',
    };

    return NextResponse.json({ message: 'Skill deleted' }, { headers });
  } catch (error) {
    console.error('Error deleting skill:', error);
    return NextResponse.json(
      { error: 'Invalid request' },
      { status: 400 }
    );
  }
}

// Handle OPTIONS requests for CORS
export async function OPTIONS() {
  const headers = {
    'Access-Control-Allow-Origin': process.env.NEXT_PUBLIC_APP_URL || '*',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  };

  return new NextResponse(null, { status: 200, headers });
}
