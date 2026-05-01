import { NextRequest, NextResponse } from 'next/server';
import { getAuthUser } from '@/lib/auth/middleware';
import { storageAdapter } from '@/lib/adapters';
import { repositories } from '@/lib/repositories';

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await getAuthUser(request);
    if (!user) return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
    const { id } = await params;
    const formData = await request.formData();
    const file = formData.get('image') as File | null;
    if (!file) return NextResponse.json({ error: 'No image provided' }, { status: 400 });

    const bytes = await file.arrayBuffer();
    const result = await storageAdapter.upload(Buffer.from(bytes), file.name, file.type);

    if (result.success) {
      await repositories.tickets.update(id, { imageUrl: result.url });
      return NextResponse.json({ success: true, imageUrl: result.url, message: result.message });
    }
    return NextResponse.json({ error: 'Image upload failed' }, { status: 500 });
  } catch (error) {
    console.error('Image upload error:', error);
    return NextResponse.json({ error: 'Failed to upload image' }, { status: 500 });
  }
}

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await getAuthUser(request);
    if (!user) return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
    const { id } = await params;
    const ticket = await repositories.tickets.findById(id);
    if (!ticket) return NextResponse.json({ error: 'Ticket not found' }, { status: 404 });
    return NextResponse.json({ imageUrl: ticket.imageUrl, message: ticket.imageUrl ? 'Image available (stub)' : 'No image attached' });
  } catch (error) {
    console.error('Get image error:', error);
    return NextResponse.json({ error: 'Failed to get image' }, { status: 500 });
  }
}
