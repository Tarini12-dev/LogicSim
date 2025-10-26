import { IGate, IConnection, GateType } from '@/types/circuit';

export class CircuitSimulator {
  private gates: Map<string, IGate>;
  private connections: IConnection[];
  private values: Map<string, boolean>;

  constructor(gates: IGate[], connections: IConnection[]) {
    this.gates = new Map(gates.map(gate => [gate.id, gate]));
    this.connections = connections;
    this.values = new Map();
  }

  // Simulate the circuit and return output values
  simulate(inputValues: Map<string, boolean>): Map<string, boolean> {
    this.values.clear();
    
    // Set input values
    inputValues.forEach((value, gateId) => {
      this.values.set(gateId, value);
    });

    // Topological sort to determine evaluation order
    const sorted = this.topologicalSort();
    
    // Evaluate gates in topological order
    for (const gateId of sorted) {
      const gate = this.gates.get(gateId);
      if (gate && gate.type !== GateType.INPUT) {
        this.evaluateGate(gate);
      }
    }

    // Return all gate values (for wire visualization and LEDs)
    return new Map(this.values);
  }

  private evaluateGate(gate: IGate): void {
    const inputValues: boolean[] = [];
    
    // Get input values from connected gates
    for (const connection of this.connections) {
      if (connection.toGate === gate.id) {
        const inputValue = this.values.get(connection.fromGate);
        if (inputValue !== undefined) {
          inputValues[connection.toInput] = inputValue;
        }
      }
    }

    // Apply gate logic
    let output: boolean | boolean[];
    switch (gate.type) {
      case GateType.AND:
        output = inputValues.every(val => val === true);
        break;
      case GateType.OR:
        output = inputValues.some(val => val === true);
        break;
      case GateType.NOT:
        output = !inputValues[0];
        break;
      case GateType.NAND:
        output = !inputValues.every(val => val === true);
        break;
      case GateType.NOR:
        output = !inputValues.some(val => val === true);
        break;
      case GateType.XOR:
        output = inputValues.filter(val => val === true).length % 2 === 1;
        break;
      case GateType.XNOR:
        output = inputValues.filter(val => val === true).length % 2 === 0;
        break;
      case GateType.OUTPUT:
        output = inputValues[0] || false;
        break;
      
      // Multiplexers
      case GateType.MUX_2TO1: {
        const in0 = inputValues[0] || false;
        const in1 = inputValues[1] || false;
        const sel = inputValues[2] || false;
        output = sel ? in1 : in0;
        break;
      }
      case GateType.MUX_4TO1: {
        const in0 = inputValues[0] || false;
        const in1 = inputValues[1] || false;
        const in2 = inputValues[2] || false;
        const in3 = inputValues[3] || false;
        const sel0 = inputValues[4] || false;
        const sel1 = inputValues[5] || false;
        const selValue = (sel1 ? 2 : 0) + (sel0 ? 1 : 0);
        output = [in0, in1, in2, in3][selValue];
        break;
      }
      
      // Demultiplexers (need to handle multiple outputs differently)
      case GateType.DEMUX_1TO2: {
        const input = inputValues[0] || false;
        const sel = inputValues[1] || false;
        // Store as single value for now, connection component will handle routing
        output = input;
        break;
      }
      case GateType.DEMUX_1TO4: {
        const input = inputValues[0] || false;
        output = input;
        break;
      }
      
      // Encoders
      case GateType.ENCODER_4TO2: {
        // Priority encoder - highest input has priority
        const in0 = inputValues[0] || false;
        const in1 = inputValues[1] || false;
        const in2 = inputValues[2] || false;
        const in3 = inputValues[3] || false;
        
        let encoded = 0;
        if (in3) encoded = 3;
        else if (in2) encoded = 2;
        else if (in1) encoded = 1;
        else if (in0) encoded = 0;
        
        // Store as single value representing the encoded number
        output = encoded > 0;
        break;
      }
      case GateType.ENCODER_8TO3: {
        // Priority encoder for 8 inputs
        let encoded = 0;
        for (let i = 7; i >= 0; i--) {
          if (inputValues[i]) {
            encoded = i;
            break;
          }
        }
        output = encoded > 0;
        break;
      }
      
      // Decoders  
      case GateType.DECODER_2TO4: {
        const in0 = inputValues[0] || false;
        const in1 = inputValues[1] || false;
        const value = (in1 ? 2 : 0) + (in0 ? 1 : 0);
        // Store decoded value
        output = value > 0;
        break;
      }
      case GateType.DECODER_3TO8: {
        const in0 = inputValues[0] || false;
        const in1 = inputValues[1] || false;
        const in2 = inputValues[2] || false;
        const value = (in2 ? 4 : 0) + (in1 ? 2 : 0) + (in0 ? 1 : 0);
        output = value > 0;
        break;
      }
      
      default:
        output = false;
    }

    // For gates with single output, store the value
    if (typeof output === 'boolean') {
      this.values.set(gate.id, output);
    }
  }

  private topologicalSort(): string[] {
    const visited = new Set<string>();
    const visiting = new Set<string>();
    const result: string[] = [];

    const visit = (gateId: string): void => {
      if (visiting.has(gateId)) {
        throw new Error('Circuit contains a cycle');
      }
      if (visited.has(gateId)) {
        return;
      }

      visiting.add(gateId);
      
      // Visit all gates that this gate depends on
      for (const connection of this.connections) {
        if (connection.toGate === gateId) {
          visit(connection.fromGate);
        }
      }

      visiting.delete(gateId);
      visited.add(gateId);
      result.push(gateId);
    };

    // Visit all gates
    this.gates.forEach((gate, id) => {
      if (!visited.has(id)) {
        visit(id);
      }
    });

    return result;
  }
}