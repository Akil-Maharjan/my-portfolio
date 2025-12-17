import { NextRequest, NextResponse } from 'next/server';
import clientPromise from '@/lib/mongodb';
import { Contact, CreateContactInput, UpdateContactInput, validateContactInput } from '@/models/Contact';
import { ObjectId } from 'mongodb';

export async function POST(request: NextRequest) {
  try {
    const body: CreateContactInput = await request.json();
    
    // Validate input
    const errors = validateContactInput(body);
    if (errors.length > 0) {
      return NextResponse.json(
        { error: 'Validation failed', details: errors },
        { status: 400 }
      );
    }

    const client = await clientPromise;
    const db = client.db('portfolio');
    
    const newContact: Omit<Contact, '_id'> = {
      ...body,
      status: 'unread',
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const result = await db.collection('contacts').insertOne(newContact);
    
    const createdContact = {
      ...newContact,
      _id: result.insertedId,
    };
    
    // TODO: Send email notification using SMTP
    // await sendEmailNotification(body);
    
    const headers = {
      'Access-Control-Allow-Origin': process.env.NEXT_PUBLIC_APP_URL || '*',
    };

    return NextResponse.json(
      { 
        success: true,
        message: 'Contact form submitted successfully',
        contact: createdContact
      }, 
      { status: 201, headers }
    );
  } catch (error) {
    console.error('Error creating contact:', error);
    return NextResponse.json(
      { error: 'Failed to submit contact form' },
      { status: 400 }
    );
  }
}

export async function GET() {
  try {
    const client = await clientPromise;
    const db = client.db('portfolio');
    const contacts = await db.collection('contacts').find({}).sort({ createdAt: -1 }).toArray();
    
    const headers = {
      'Access-Control-Allow-Origin': process.env.NEXT_PUBLIC_APP_URL || '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    };

    return NextResponse.json(contacts, { headers });
  } catch (error) {
    console.error('Error fetching contacts:', error);
    return NextResponse.json(
      { error: 'Failed to fetch contacts' },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body: UpdateContactInput & { id: string } = await request.json();
    const { id, ...updateData } = body;
    
    if (!id) {
      return NextResponse.json(
        { error: 'ID is required' },
        { status: 400 }
      );
    }

    // Validate update data
    const errors = validateContactInput(updateData);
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
    
    const contact = await db.collection('contacts').findOne({ _id: objectId });
    
    if (!contact) {
      return NextResponse.json({ error: 'Contact not found' }, { status: 404 });
    }
    
    const updatedContact: UpdateContactInput = {
      ...updateData,
      updatedAt: new Date(),
    };
    
    await db.collection('contacts').updateOne(
      { _id: objectId }, 
      { $set: updatedContact }
    );
    
    const result = await db.collection('contacts').findOne({ _id: objectId });
    
    const headers = {
      'Access-Control-Allow-Origin': process.env.NEXT_PUBLIC_APP_URL || '*',
    };

    return NextResponse.json(result, { headers });
  } catch (error) {
    console.error('Error updating contact:', error);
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
    
    const contact = await db.collection('contacts').findOne({ _id: objectId });
    if (!contact) {
      return NextResponse.json({ error: 'Contact not found' }, { status: 404 });
    }
    
    await db.collection('contacts').deleteOne({ _id: objectId });
    
    const headers = {
      'Access-Control-Allow-Origin': process.env.NEXT_PUBLIC_APP_URL || '*',
    };

    return NextResponse.json({ message: 'Contact deleted' }, { headers });
  } catch (error) {
    console.error('Error deleting contact:', error);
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
