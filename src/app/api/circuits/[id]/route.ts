import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/dbConnect';
import Circuit from '@/models/Circuit';

// GET /api/circuits/[id] - Get a specific circuit
export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await dbConnect();
    const { id } = await params;
    const circuit = await Circuit.findById(id);
    
    if (!circuit) {
      return NextResponse.json(
        { error: 'Circuit not found' },
        { status: 404 }
      );
    }
    
    return NextResponse.json(circuit);
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to fetch circuit' },
      { status: 500 }
    );
  }
}

// PUT /api/circuits/[id] - Update a circuit
export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await dbConnect();
    const body = await request.json();
    const { id } = await params;
    
    const circuit = await Circuit.findByIdAndUpdate(
      id,
      body,
      { new: true, runValidators: true }
    );
    
    if (!circuit) {
      return NextResponse.json(
        { error: 'Circuit not found' },
        { status: 404 }
      );
    }
    
    return NextResponse.json(circuit);
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to update circuit' },
      { status: 500 }
    );
  }
}

// DELETE /api/circuits/[id] - Delete a circuit
export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await dbConnect();
    const { id } = await params;
    const circuit = await Circuit.findByIdAndDelete(id);
    
    if (!circuit) {
      return NextResponse.json(
        { error: 'Circuit not found' },
        { status: 404 }
      );
    }
    
    return NextResponse.json({ message: 'Circuit deleted successfully' });
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to delete circuit' },
      { status: 500 }
    );
  }
}