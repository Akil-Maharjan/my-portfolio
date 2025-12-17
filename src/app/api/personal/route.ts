import { NextRequest, NextResponse } from 'next/server';
import clientPromise from '@/lib/mongodb';
import { ObjectId } from 'mongodb';

export async function GET() {
  try {
    const client = await clientPromise;
    const db = client.db('portfolio');
    const personalInfo = await db.collection('personal').findOne({});
    
        
    const headers = {
      'Access-Control-Allow-Origin': process.env.NEXT_PUBLIC_APP_URL || '*',
      'Access-Control-Allow-Methods': 'GET, POST, PATCH, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    };

    return NextResponse.json(personalInfo || {}, { headers });
  } catch (error) {
    console.error('Error fetching personal info:', error);
    return NextResponse.json(
      { error: 'Failed to fetch personal info' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const client = await clientPromise;
    const db = client.db('portfolio');
    
    // Check if personal info already exists
    const existing = await db.collection('personal').findOne({});
    if (existing) {
      return NextResponse.json(
        { error: 'Personal info already exists. Use PATCH to update.' },
        { status: 409 }
      );
    }
    
    // Remove skills handling since skills have their own section
    const newBody = { ...body };
    delete newBody.skills;
    
    // Create new
    const newPersonalInfo = {
      ...newBody,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    
    const result = await db.collection('personal').insertOne(newPersonalInfo);
    const created = {
      ...newPersonalInfo,
      _id: result.insertedId,
    };
    
        
    const headers = {
      'Access-Control-Allow-Origin': process.env.NEXT_PUBLIC_APP_URL || '*',
    };
    
    return NextResponse.json(created, { status: 201, headers });
  } catch (error) {
    console.error('Error creating personal info:', error);
    return NextResponse.json(
      { error: 'Invalid request' },
      { status: 400 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const client = await clientPromise;
    const db = client.db('portfolio');
    
    // Auto-populate skills from skills collection if not provided
    const updatedBody = { ...body };
    if (!updatedBody.skills) {
      const allSkills = await db.collection('skills').find({}).toArray();
      updatedBody.skills = allSkills.map(skill => skill._id);
    }
    
    // Check if personal info already exists
    const existing = await db.collection('personal').findOne({});
    
    if (existing) {
      // Update existing
      await db.collection('personal').updateOne(
        { _id: existing._id },
        { 
          $set: { 
            ...updatedBody,
            updatedAt: new Date()
          } 
        }
      );
      const updated = await db.collection('personal').findOne({ _id: existing._id });
      
      // Populate skills for response
      if (updated && updated.skills && Array.isArray(updated.skills)) {
        const skillObjectIds = updated.skills.map((skillId: ObjectId | string) => 
          typeof skillId === 'string' ? new ObjectId(skillId) : skillId
        );
        
        const skills = await db.collection('skills')
          .find({ _id: { $in: skillObjectIds } })
          .toArray();
        
        updated.skills = skills;
      }
      
      const headers = {
        'Access-Control-Allow-Origin': process.env.NEXT_PUBLIC_APP_URL || '*',
      };
      
      return NextResponse.json(updated, { headers });
    } else {
      // Create new
      const newPersonalInfo = {
        ...updatedBody,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      
      const result = await db.collection('personal').insertOne(newPersonalInfo);
      const created = {
        ...newPersonalInfo,
        _id: result.insertedId,
      };
      
      // Populate skills for response
      if (created && created.skills && Array.isArray(created.skills)) {
        const skillObjectIds = created.skills.map((skillId: ObjectId | string) => 
          typeof skillId === 'string' ? new ObjectId(skillId) : skillId
        );
        
        const skills = await db.collection('skills')
          .find({ _id: { $in: skillObjectIds } })
          .toArray();
        
        created.skills = skills;
      }
      
      const headers = {
        'Access-Control-Allow-Origin': process.env.NEXT_PUBLIC_APP_URL || '*',
      };
      
      return NextResponse.json(created, { status: 201, headers });
    }
  } catch (error) {
    console.error('Error updating personal info:', error);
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
    'Access-Control-Allow-Methods': 'GET, POST, PATCH, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  };

  return new NextResponse(null, { status: 200, headers });
}
