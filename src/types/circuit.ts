// Types for client-side usage (without mongoose dependencies)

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
  OUTPUT = 'OUTPUT',
  MUX_2TO1 = 'MUX_2TO1',
  MUX_4TO1 = 'MUX_4TO1',
  DEMUX_1TO2 = 'DEMUX_1TO2',
  DEMUX_1TO4 = 'DEMUX_1TO4',
  ENCODER_4TO2 = 'ENCODER_4TO2',
  ENCODER_8TO3 = 'ENCODER_8TO3',
  DECODER_2TO4 = 'DECODER_2TO4',
  DECODER_3TO8 = 'DECODER_3TO8'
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

// Interface for a digital circuit (client-side version without Document)
export interface ICircuitData {
  _id?: string;
  name: string;
  description?: string;
  gates: IGate[];
  connections: IConnection[];
  createdAt?: Date;
  updatedAt?: Date;
}