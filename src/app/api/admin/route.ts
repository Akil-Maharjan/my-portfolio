import { NextRequest, NextResponse } from 'next/server';
import clientPromise from '@/lib/mongodb';

// Simple authentication - in production, use proper auth system
const ADMIN_API_KEY = process.env.ADMIN_API_KEY || 'admin-secret-key';

function authenticate(request: NextRequest) {
  const apiKey = request.headers.get('x-api-key');
  return apiKey === ADMIN_API_KEY;
}

export async function GET(request: NextRequest) {
  if (!authenticate(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    // Fetch all data from MongoDB
    const client = await clientPromise;
    const db = client.db('portfolio');
    
    const [projects, skills, personalInfo, contacts] = await Promise.all([
      db.collection('projects').find({}).sort({ createdAt: -1 }).toArray(),
      db.collection('skills').find({}).sort({ createdAt: -1 }).toArray(),
      db.collection('personal').findOne({}),
      db.collection('contacts').find({}).sort({ createdAt: -1 }).toArray(),
    ]);

    return NextResponse.json({
      projects: projects || [],
      skills: skills || [],
      personalInfo: personalInfo || {},
      contacts: contacts || [],
      stats: {
        totalProjects: projects?.length || 0,
        totalSkills: skills?.length || 0,
        totalContacts: contacts?.length || 0,
        featuredProjects: projects?.filter((p) => p.featured).length || 0,
      },
    });
  } catch (error) {
    console.error('Error fetching admin data:', error);
    return NextResponse.json(
      { error: 'Failed to fetch admin data' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  if (!authenticate(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { type } = body;

    switch (type) {
      case 'project':
        const projectsModule = await import('../projects/route');
        return projectsModule.POST(request);
      case 'skill':
        const skillsModule = await import('../skills/route');
        return skillsModule.POST(request);
      case 'contact':
        const contactModule = await import('../contact/route');
        return contactModule.POST(request);
      default:
        return NextResponse.json({ error: 'Invalid type' }, { status: 400 });
    }
  } catch (error) {
    console.error('Error creating resource:', error);
    return NextResponse.json({ error: 'Failed to create resource' }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  if (!authenticate(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { type } = body;

    switch (type) {
      case 'project':
        const projectsModule = await import('../projects/route');
        return projectsModule.PUT(request);
      case 'skill':
        const skillsModule = await import('../skills/route');
        return skillsModule.PUT(request);
      case 'personal':
        const personalModule = await import('../personal/route');
        return personalModule.PATCH(request);
      case 'contact':
        const contactModule = await import('../contact/route');
        return contactModule.PUT(request);
      default:
        return NextResponse.json({ error: 'Invalid type' }, { status: 400 });
    }
  } catch (error) {
    console.error('Error updating resource:', error);
    return NextResponse.json({ error: 'Failed to update resource' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  if (!authenticate(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { type } = body;

    switch (type) {
      case 'project':
        const projectsModule = await import('../projects/route');
        return projectsModule.DELETE(request);
      case 'skill':
        const skillsModule = await import('../skills/route');
        return skillsModule.DELETE(request);
      case 'contact':
        const contactModule = await import('../contact/route');
        return contactModule.DELETE(request);
      default:
        return NextResponse.json({ error: 'Invalid type' }, { status: 400 });
    }
  } catch (error) {
    console.error('Error deleting resource:', error);
    return NextResponse.json({ error: 'Failed to delete resource' }, { status: 500 });
  }
}
