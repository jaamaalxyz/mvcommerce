
import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import User from '@/lib/models/User';
import { auth } from '@/lib/auth';

// GET a single address
export async function GET(request, { params }) {
  try {
    const resolvedParams = await params;
    await connectDB();
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const user = await User.findById(session.user.id);
    const address = user.addresses.id(resolvedParams.id);

    if (!address) {
      return NextResponse.json({ error: 'Address not found' }, { status: 404 });
    }

    return NextResponse.json(address);
  } catch (error) {
    console.error('Error fetching address:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

// PUT (update) an address
export async function PUT(request, { params }) {
  try {
    const resolvedParams = await params;
    await connectDB();
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const user = await User.findById(session.user.id);
    const address = user.addresses.id(resolvedParams.id);

    if (!address) {
      return NextResponse.json({ error: 'Address not found' }, { status: 404 });
    }

    // If this is the new default address, set others to false
    if (body.isDefault) {
      user.addresses.forEach(addr => (addr.isDefault = false));
    }

    Object.assign(address, body);
    await user.save();

    return NextResponse.json(address);
  } catch (error) {
    console.error('Error updating address:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

// DELETE an address
export async function DELETE(request, { params }) {
  try {
    const resolvedParams = await params;
    await connectDB();
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const user = await User.findById(session.user.id);
    const address = user.addresses.id(resolvedParams.id);

    if (!address) {
      return NextResponse.json({ error: 'Address not found' }, { status: 404 });
    }

    address.remove();
    await user.save();

    return new Response(null, { status: 204 }); // No Content
  } catch (error) {
    console.error('Error deleting address:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
