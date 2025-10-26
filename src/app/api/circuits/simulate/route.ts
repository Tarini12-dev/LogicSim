import { NextRequest, NextResponse } from 'next/server';
import { CircuitSimulator } from '@/lib/CircuitSimulator';
import { IGate, IConnection } from '@/types/circuit';

// POST /api/circuits/simulate - Simulate a circuit
export async function POST(request: NextRequest) {
  try {
    const { gates, connections, inputValues } = await request.json();
    
    if (!gates || !connections || !inputValues) {
      return NextResponse.json(
        { error: 'Missing required parameters: gates, connections, inputValues' },
        { status: 400 }
      );
    }

    const simulator = new CircuitSimulator(gates, connections);
    const inputMap = new Map<string, boolean>();
    Object.entries(inputValues).forEach(([key, value]) => {
      inputMap.set(key, Boolean(value));
    });
    const outputs = simulator.simulate(inputMap);
    
    // Convert Map to object for JSON response
    const outputObject = Object.fromEntries(outputs);
    
    return NextResponse.json({ outputs: outputObject });
  } catch (error) {
    console.error('Simulation error:', error);
    return NextResponse.json(
      { error: 'Failed to simulate circuit' },
      { status: 500 }
    );
  }
}