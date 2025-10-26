import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/dbConnect';
import Circuit from '@/models/Circuit';

// GET /api/circuits - Get all circuits
export async function GET() {
  try {
    await dbConnect();
    const circuits = await Circuit.find({}).sort({ updatedAt: -1 });
    return NextResponse.json(circuits);
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to fetch circuits' },
      { status: 500 }
    );
  }
}

// POST /api/circuits - Create a new circuit
export async function POST(request: NextRequest) {
  try {
    await dbConnect();
    const body = await request.json();
    const circuit = new Circuit(body);
    await circuit.save();
    return NextResponse.json(circuit, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to create circuit' },
      { status: 500 }
    );
  }
}