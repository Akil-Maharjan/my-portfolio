import { NextRequest, NextResponse } from 'next/server';
import clientPromise from '@/lib/mongodb';
import { Project, CreateProjectInput, UpdateProjectInput, validateProjectInput, projectCategories, projectStatuses } from '@/models/Project';
import { ObjectId } from 'mongodb';
import { v2 as cloudinary, UploadApiResponse } from 'cloudinary';

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// Helper function to upload project image to Cloudinary
async function uploadProjectImageToCloudinary(imageValue: File | string | null): Promise<string> {
  if (!imageValue) return '';
  
  // If it's already a string (URL), return it
  if (typeof imageValue === 'string') return imageValue;
  
  // If it's a File, upload to Cloudinary
  if (imageValue instanceof File) {
    try {
      const bytes = await imageValue.arrayBuffer();
      const buffer = Buffer.from(bytes);
      
      const result = await new Promise<UploadApiResponse>((resolve, reject) => {
        cloudinary.uploader.upload_stream(
          {
            resource_type: 'image',
            folder: 'portfolio/projects',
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
      console.error('Error uploading project image to Cloudinary:', error);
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
    const collections = await db.listCollections({ name: 'projects' }).toArray();
    let projects: Project[] = [];
    
    if (collections.length > 0) {
      projects = await db.collection('projects').find({}).sort({ createdAt: -1 }).toArray() as Project[];
    }
    
    const headers = {
      'Access-Control-Allow-Origin': process.env.NEXT_PUBLIC_APP_URL || '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    };

    return NextResponse.json(projects, { headers });
  } catch (error) {
    console.error('Error fetching projects:', error);
    // Return empty array instead of error to prevent frontend crashes
    const headers = {
      'Access-Control-Allow-Origin': process.env.NEXT_PUBLIC_APP_URL || '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    };
    return NextResponse.json([] as Project[], { headers });
  }
}

export async function POST(request: NextRequest) {
  try {
    let body: CreateProjectInput;
    
    // Check if request is multipart form data
    const contentType = request.headers.get('content-type') || '';
    
    if (contentType.includes('multipart/form-data')) {
      // Handle multipart form data
      const formData = await request.formData();
      
      // Extract values from entries to avoid FormData consumption issues
      const entries = Array.from(formData.entries());
      const titleEntry = entries.find(([key]) => key === 'title');
      const descriptionEntry = entries.find(([key]) => key === 'description');
      const longDescriptionEntry = entries.find(([key]) => key === 'longDescription');
      const imageEntry = entries.find(([key]) => key === 'image');
      const liveUrlEntry = entries.find(([key]) => key === 'liveUrl');
      const githubUrlEntry = entries.find(([key]) => key === 'githubUrl');
      const technologiesEntry = entries.find(([key]) => key === 'technologies');
      const categoryEntry = entries.find(([key]) => key === 'category');
      const featuredEntry = entries.find(([key]) => key === 'featured');
      const statusEntry = entries.find(([key]) => key === 'status');
      const tagsEntry = entries.find(([key]) => key === 'tags');
      
      const titleValue = titleEntry ? titleEntry[1] : null;
      const descriptionValue = descriptionEntry ? descriptionEntry[1] as string : null;
      const longDescriptionValue = longDescriptionEntry ? longDescriptionEntry[1] as string : null;
      const imageValue = imageEntry ? imageEntry[1] : null;
      const liveUrlValue = liveUrlEntry ? liveUrlEntry[1] as string : null;
      const githubUrlValue = githubUrlEntry ? githubUrlEntry[1] as string : null;
      const technologiesValue = technologiesEntry ? technologiesEntry[1] as string : null;
      const categoryValue = categoryEntry ? categoryEntry[1] as string : null;
      const featuredValue = featuredEntry ? featuredEntry[1] as string : null;
      const statusValue = statusEntry ? statusEntry[1] as string : null;
      const tagsValue = tagsEntry ? tagsEntry[1] as string : null;
      
      const category: Project['category'] = categoryValue && projectCategories.includes(categoryValue as Project['category']) 
        ? categoryValue as Project['category'] 
        : 'Web App';
      
      const status: Project['status'] = statusValue && projectStatuses.includes(statusValue as Project['status'])
        ? statusValue as Project['status']
        : 'planned';
      
      // Upload image to Cloudinary if it's a file
      const image = await uploadProjectImageToCloudinary(imageValue);
      
      body = {
        title: titleValue as string,
        description: descriptionValue as string,
        longDescription: longDescriptionValue || undefined,
        image: image,
        liveUrl: liveUrlValue || undefined,
        githubUrl: githubUrlValue || undefined,
        technologies: technologiesValue ? technologiesValue.split(',').map(tech => tech.trim()) : [],
        category: category,
        featured: featuredValue === 'true',
        status: status,
        tags: tagsValue ? tagsValue.split(',').map(tag => tag.trim()) : [],
      };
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
    const errors = validateProjectInput(body);
    if (errors.length > 0) {
      return NextResponse.json(
        { error: 'Validation failed', details: errors },
        { status: 400 }
      );
    }

    const client = await clientPromise;
    const db = client.db('portfolio');
    
    const newProject: Omit<Project, '_id'> = {
      ...body,
      featured: body.featured || false,
      status: body.status || 'planned',
      tags: body.tags || [],
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const result = await db.collection('projects').insertOne(newProject);
    
    const createdProject = {
      ...newProject,
      _id: result.insertedId,
    };
    
    const headers = {
      'Access-Control-Allow-Origin': process.env.NEXT_PUBLIC_APP_URL || '*',
    };

    return NextResponse.json(createdProject, { status: 201, headers });
  } catch (error) {
    console.error('Error creating project:', error);
    return NextResponse.json(
      { error: 'Invalid request' },
      { status: 400 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    let body: UpdateProjectInput & { id: string };
    
    // Check if request is multipart form data
    const contentType = request.headers.get('content-type') || '';
    
    if (contentType.includes('multipart/form-data')) {
      // Handle multipart form data
      const formData = await request.formData();
      
      // Extract values from entries to avoid FormData consumption issues
      const entries = Array.from(formData.entries());
      const idEntry = entries.find(([key]) => key === 'id');
      const titleEntry = entries.find(([key]) => key === 'title');
      const descriptionEntry = entries.find(([key]) => key === 'description');
      const longDescriptionEntry = entries.find(([key]) => key === 'longDescription');
      const imageEntry = entries.find(([key]) => key === 'image');
      const liveUrlEntry = entries.find(([key]) => key === 'liveUrl');
      const githubUrlEntry = entries.find(([key]) => key === 'githubUrl');
      const technologiesEntry = entries.find(([key]) => key === 'technologies');
      const categoryEntry = entries.find(([key]) => key === 'category');
      const featuredEntry = entries.find(([key]) => key === 'featured');
      const statusEntry = entries.find(([key]) => key === 'status');
      const tagsEntry = entries.find(([key]) => key === 'tags');
      
      const idValue = idEntry ? idEntry[1] as string : null;
      const titleValue = titleEntry ? titleEntry[1] : null;
      const descriptionValue = descriptionEntry ? descriptionEntry[1] as string : null;
      const longDescriptionValue = longDescriptionEntry ? longDescriptionEntry[1] as string : null;
      const imageValue = imageEntry ? imageEntry[1] : null;
      const liveUrlValue = liveUrlEntry ? liveUrlEntry[1] as string : null;
      const githubUrlValue = githubUrlEntry ? githubUrlEntry[1] as string : null;
      const technologiesValue = technologiesEntry ? technologiesEntry[1] as string : null;
      const categoryValue = categoryEntry ? categoryEntry[1] as string : null;
      const featuredValue = featuredEntry ? featuredEntry[1] as string : null;
      const statusValue = statusEntry ? statusEntry[1] as string : null;
      const tagsValue = tagsEntry ? tagsEntry[1] as string : null;
      
      if (!idValue) {
        return NextResponse.json(
          { error: 'ID is required' },
          { status: 400 }
        );
      }
      
      let category: Project['category'] | undefined;
      if (categoryValue && projectCategories.includes(categoryValue as Project['category'])) {
        category = categoryValue as Project['category'];
      }
      
      let status: Project['status'] | undefined;
      if (statusValue && projectStatuses.includes(statusValue as Project['status'])) {
        status = statusValue as Project['status'];
      }
      
      // Upload image to Cloudinary if it's a file
      const image = await uploadProjectImageToCloudinary(imageValue);
      
      body = {
        id: idValue,
        title: titleValue && typeof titleValue === 'string' ? titleValue : undefined,
        description: descriptionValue || undefined,
        longDescription: longDescriptionValue || undefined,
        image: image,
        liveUrl: liveUrlValue || undefined,
        githubUrl: githubUrlValue || undefined,
        technologies: technologiesValue ? technologiesValue.split(',').map(tech => tech.trim()) : undefined,
        category: category,
        featured: featuredValue === 'true' ? true : undefined,
        status: status,
        tags: tagsValue ? tagsValue.split(',').map(tag => tag.trim()) : undefined,
      };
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
    const errors = validateProjectInput(filteredUpdateData);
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
        { error: 'Invalid ID dead format' },
        { status: 400 }
      );
    }
    
    const project = await db.collection('projects').findOne({ _id: objectId });
    
    if (!project) {
      return NextResponse.json({ error: 'Project not found' }, { status: 404 });
    }
    
    await db.collection('projects').updateOne(
      { _id: objectId }, 
      { 
        $set: {
          ...filteredUpdateData,
          updatedAt: new Date(),
        }
      }
    );
    
    const result = await db.collection('projects').findOne({ _id: objectId });
    
    const headers = {
      'Access-Control-Allow-Origin': process.env.NEXT_PUBLIC_APP_URL || '*',
    };

    return NextResponse.json(result, { headers });
  } catch (error) {
    console.error('Error updating project:', error);
    return NextResponse.json(
      { error: 'Invalid request' },
      { status: 400 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body: UpdateProjectInput & { id: string } = await request.json();
    const { id, ...updateData } = body;
    
    if (!id) {
      return NextResponse.json(
        { error: 'ID is required' },
        { status: 400 }
      );
    }

    // Validate update data
    const errors = validateProjectInput(updateData);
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
    
    const project = await db.collection('projects').findOne({ _id: objectId });
    
    if (!project) {
      return NextResponse.json({ error: 'Project not found' }, { status: 404 });
    }
    
    const updatedProject: UpdateProjectInput = {
      ...updateData,
      updatedAt: new Date(),
    };
    
    await db.collection('projects').updateOne(
      { _id: objectId }, 
      { $set: updatedProject }
    );
    
    const result = await db.collection('projects').findOne({ _id: objectId });
    
    const headers = {
      'Access-Control-Allow-Origin': process.env.NEXT_PUBLIC_APP_URL || '*',
    };

    return NextResponse.json(result, { headers });
  } catch (error) {
    console.error('Error updating project:', error);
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
    
    const project = await db.collection('projects').findOne({ _id: objectId });
    if (!project) {
      return NextResponse.json({ error: 'Project not found' }, { status: 404 });
    }
    
    await db.collection('projects').deleteOne({ _id: objectId });
    
    const headers = {
      'Access-Control-Allow-Origin': process.env.NEXT_PUBLIC_APP_URL || '*',
    };

    return NextResponse.json({ message: 'Project deleted' }, { headers });
  } catch (error) {
    console.error('Error deleting project:', error);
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
