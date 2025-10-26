import mongoose, { Schema, Document } from 'mongoose';

// Gate types enum
export enum GateType {
  AND = 'AND',
  OR = 'OR',
  NOT = 'NOT',
  NAND = 'NAND',
  NOR = 'NOR',
  XOR = 'XOR',
  XNOR = 'XNOR',
  INPUT = 'INPUT',
  OUTPUT = 'OUTPUT'
}

// Interface for a circuit gate
export interface IGate {
  id: string;
  type: GateType;
  position: {
    x: number;
    y: number;
  };
  inputs: string[];
  outputs: string[];
  value?: boolean; // For INPUT gates
  label?: string;
}

// Interface for connections between gates
export interface IConnection {
  id: string;
  fromGate: string;
  fromOutput: number;
  toGate: string;
  toInput: number;
}

// Interface for a digital circuit
export interface ICircuit extends Document {
  name: string;
  description?: string;
  gates: IGate[];
  connections: IConnection[];
  createdAt: Date;
  updatedAt: Date;
}

// Gate schema
const GateSchema = new Schema({
  id: { type: String, required: true },
  type: { type: String, enum: Object.values(GateType), required: true },
  position: {
    x: { type: Number, required: true },
    y: { type: Number, required: true }
  },
  inputs: [{ type: String }],
  outputs: [{ type: String }],
  value: { type: Boolean },
  label: { type: String }
});

// Connection schema
const ConnectionSchema = new Schema({
  id: { type: String, required: true },
  fromGate: { type: String, required: true },
  fromOutput: { type: Number, required: true },
  toGate: { type: String, required: true },
  toInput: { type: Number, required: true }
});

// Circuit schema
const CircuitSchema = new Schema({
  name: { type: String, required: true },
  description: { type: String },
  gates: [GateSchema],
  connections: [ConnectionSchema]
}, {
  timestamps: true
});

// Create the model with proper error handling for Next.js
const Circuit = mongoose.models?.Circuit || mongoose.model<ICircuit>('Circuit', CircuitSchema);
export default Circuit;