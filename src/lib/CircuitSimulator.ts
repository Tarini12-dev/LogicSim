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
    let output: boolean;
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
      default:
        output = false;
    }

    this.values.set(gate.id, output);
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