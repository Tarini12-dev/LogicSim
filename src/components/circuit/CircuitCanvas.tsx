'use client';

import React, { useState, useCallback, useEffect } from 'react';
import { IGate, IConnection, GateType } from '@/types/circuit';
import GateComponent from './GateComponent';
import ConnectionComponent from './ConnectionComponent';
import DraggableGateButton from './DraggableGateButton';

interface CircuitCanvasProps {
  gates: IGate[];
  connections: IConnection[];
  onGatesChange: (gates: IGate[]) => void;
  onConnectionsChange: (connections: IConnection[]) => void;
  simulationResults?: Record<string, boolean>;
  onInputToggle?: (gateId: string, newValue: boolean) => void;
}

interface ConnectionInProgress {
  fromGate: string;
  fromOutput: number;
  isOutput: boolean;
}

const CircuitCanvas: React.FC<CircuitCanvasProps> = ({
  gates,
  connections,
  onGatesChange,
  onConnectionsChange,
  simulationResults = {},
  onInputToggle
}) => {
  const [selectedGate, setSelectedGate] = useState<string | null>(null);
  const [selectedConnection, setSelectedConnection] = useState<string | null>(null);
  const [connectionInProgress, setConnectionInProgress] = useState<ConnectionInProgress | null>(null);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [draggedGateType, setDraggedGateType] = useState<GateType | null>(null);
  const [isDragOverCanvas, setIsDragOverCanvas] = useState(false);

  // Handle keyboard events for deletion
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Delete' || e.key === 'Backspace') {
        if (selectedGate) {
          // Delete selected gate and all connected wires
          const updatedGates = gates.filter(g => g.id !== selectedGate);
          const updatedConnections = connections.filter(
            c => c.fromGate !== selectedGate && c.toGate !== selectedGate
          );
          onGatesChange(updatedGates);
          onConnectionsChange(updatedConnections);
          setSelectedGate(null);
        } else if (selectedConnection) {
          // Delete selected connection
          const updatedConnections = connections.filter(c => c.id !== selectedConnection);
          onConnectionsChange(updatedConnections);
          setSelectedConnection(null);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedGate, selectedConnection, gates, connections, onGatesChange, onConnectionsChange]);

  const handleGateMove = useCallback((gateId: string, position: { x: number; y: number }) => {
    const updatedGates = gates.map(gate =>
      gate.id === gateId ? { ...gate, position } : gate
    );
    onGatesChange(updatedGates);
  }, [gates, onGatesChange]);

  const handleGateSelect = useCallback((gateId: string) => {
    setSelectedGate(gateId);
    setSelectedConnection(null); // Clear connection selection
    setConnectionInProgress(null); // Cancel any connection in progress
  }, []);

  const handleConnectionSelect = useCallback((connectionId: string) => {
    setSelectedConnection(connectionId);
    setSelectedGate(null); // Clear gate selection
    setConnectionInProgress(null); // Cancel any connection in progress
  }, []);

  const handleStartConnection = useCallback((gateId: string, isOutput: boolean, portIndex: number) => {
    if (connectionInProgress) {
      // Complete connection
      if (isOutput) {
        // Can't connect output to output
        setConnectionInProgress(null);
        return;
      }
      
      // Don't connect to same gate
      if (connectionInProgress.fromGate === gateId) {
        setConnectionInProgress(null);
        return;
      }

      const newConnection: IConnection = {
        id: `connection-${Date.now()}`,
        fromGate: connectionInProgress.fromGate,
        fromOutput: connectionInProgress.fromOutput,
        toGate: gateId,
        toInput: portIndex
      };

      // Check if connection already exists
      const exists = connections.some(conn => 
        conn.fromGate === newConnection.fromGate && 
        conn.toGate === newConnection.toGate &&
        conn.toInput === newConnection.toInput
      );

      if (!exists) {
        onConnectionsChange([...connections, newConnection]);
      }
      
      setConnectionInProgress(null);
    } else {
      // Start new connection (only from outputs)
      if (!isOutput) return;
      
      setConnectionInProgress({
        fromGate: gateId,
        fromOutput: portIndex,
        isOutput: true
      });
    }
  }, [connectionInProgress, connections, onConnectionsChange]);

  const addGate = useCallback((type: GateType, position?: { x: number; y: number }) => {
    const defaultPosition = position || { x: 100 + Math.random() * 200, y: 100 + Math.random() * 200 };
    
    const newGate: IGate = {
      id: `gate-${Date.now()}`,
      type,
      position: defaultPosition,
      inputs: type === GateType.INPUT ? [] : ['input'],
      outputs: type === GateType.OUTPUT ? [] : ['output'],
      value: type === GateType.INPUT ? false : undefined,
      label: type === GateType.INPUT || type === GateType.OUTPUT ? type : undefined
    };

    onGatesChange([...gates, newGate]);
  }, [gates, onGatesChange]);

  const handleCanvasClick = useCallback((e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      setSelectedGate(null);
      setSelectedConnection(null);
      setConnectionInProgress(null);
    }
  }, []);

  const handleCanvasMouseMove = useCallback((e: React.MouseEvent) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setMousePosition({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    });
  }, []);

  const handleDragStart = useCallback((e: React.DragEvent, gateType: GateType) => {
    setDraggedGateType(gateType);
    e.dataTransfer.setData('application/gate-type', gateType);
    e.dataTransfer.effectAllowed = 'copy';
    
    // Create a custom drag image
    const dragImage = document.createElement('div');
    dragImage.className = 'w-16 h-12 bg-blue-500 text-white flex items-center justify-center rounded text-sm font-bold';
    dragImage.textContent = gateType;
    dragImage.style.position = 'absolute';
    dragImage.style.top = '-1000px';
    document.body.appendChild(dragImage);
    e.dataTransfer.setDragImage(dragImage, 32, 24);
    
    // Clean up drag image after a short delay
    setTimeout(() => document.body.removeChild(dragImage), 0);
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'copy';
    setIsDragOverCanvas(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    // Only set to false if we're actually leaving the canvas (not entering a child element)
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX;
    const y = e.clientY;
    
    if (x < rect.left || x > rect.right || y < rect.top || y > rect.bottom) {
      setIsDragOverCanvas(false);
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOverCanvas(false);
    setDraggedGateType(null);
    
    const gateType = e.dataTransfer.getData('application/gate-type') as GateType;
    if (gateType) {
      const rect = e.currentTarget.getBoundingClientRect();
      const dropPosition = {
        x: e.clientX - rect.left - 32, // Center the gate on drop point
        y: e.clientY - rect.top - 24
      };
      
      // Configure inputs and outputs based on gate type
      let inputs: string[] = [];
      let outputs: string[] = [];
      
      switch (gateType) {
        case GateType.INPUT:
          inputs = [];
          outputs = ['output'];
          break;
        case GateType.OUTPUT:
          inputs = ['input'];
          outputs = [];
          break;
        case GateType.NOT:
          inputs = ['input'];
          outputs = ['output'];
          break;
        case GateType.MUX_2TO1:
          inputs = ['in0', 'in1', 'sel'];
          outputs = ['output'];
          break;
        case GateType.MUX_4TO1:
          inputs = ['in0', 'in1', 'in2', 'in3', 'sel0', 'sel1'];
          outputs = ['output'];
          break;
        case GateType.DEMUX_1TO2:
          inputs = ['input', 'sel'];
          outputs = ['out0', 'out1'];
          break;
        case GateType.DEMUX_1TO4:
          inputs = ['input', 'sel0', 'sel1'];
          outputs = ['out0', 'out1', 'out2', 'out3'];
          break;
        case GateType.ENCODER_4TO2:
          inputs = ['in0', 'in1', 'in2', 'in3'];
          outputs = ['out0', 'out1'];
          break;
        case GateType.ENCODER_8TO3:
          inputs = ['in0', 'in1', 'in2', 'in3', 'in4', 'in5', 'in6', 'in7'];
          outputs = ['out0', 'out1', 'out2'];
          break;
        case GateType.DECODER_2TO4:
          inputs = ['in0', 'in1'];
          outputs = ['out0', 'out1', 'out2', 'out3'];
          break;
        case GateType.DECODER_3TO8:
          inputs = ['in0', 'in1', 'in2'];
          outputs = ['out0', 'out1', 'out2', 'out3', 'out4', 'out5', 'out6', 'out7'];
          break;
        default:
          // Default for basic gates (AND, OR, NAND, NOR, XOR, XNOR)
          inputs = ['input1', 'input2'];
          outputs = ['output'];
      }
      
      const newGate: IGate = {
        id: `gate-${Date.now()}`,
        type: gateType,
        position: dropPosition,
        inputs,
        outputs,
        value: gateType === GateType.INPUT ? false : undefined,
        label: gateType === GateType.INPUT || gateType === GateType.OUTPUT ? gateType : undefined
      };

      onGatesChange([...gates, newGate]);
    }
  }, [gates, onGatesChange]);

  const deleteSelectedGate = useCallback(() => {
    if (selectedGate) {
      const updatedGates = gates.filter(gate => gate.id !== selectedGate);
      const updatedConnections = connections.filter(
        conn => conn.fromGate !== selectedGate && conn.toGate !== selectedGate
      );
      onGatesChange(updatedGates);
      onConnectionsChange(updatedConnections);
      setSelectedGate(null);
    }
  }, [selectedGate, gates, connections, onGatesChange, onConnectionsChange]);

  const deleteConnection = useCallback((connectionId: string) => {
    const updatedConnections = connections.filter(conn => conn.id !== connectionId);
    onConnectionsChange(updatedConnections);
  }, [connections, onConnectionsChange]);

  const renderTempConnection = () => {
    if (!connectionInProgress) return null;

    const fromGate = gates.find(g => g.id === connectionInProgress.fromGate);
    if (!fromGate) return null;

    // Calculate the exact pin position for the starting point
    const gateWidth = 64;
    const gateHeight = 48;
    
    let fromX, fromY;
    if (connectionInProgress.isOutput) {
      // Output pin on the right side, centered
      fromX = fromGate.position.x + gateWidth;
      fromY = fromGate.position.y + gateHeight / 2;
    } else {
      // Input pin on the left side
      const portIndex = connectionInProgress.fromOutput;
      if (fromGate.type === GateType.NOT || fromGate.type === GateType.OUTPUT) {
        fromY = fromGate.position.y + gateHeight / 2;
      } else {
        fromY = fromGate.position.y + (portIndex === 0 ? 8 : 40);
      }
      fromX = fromGate.position.x;
    }

    const toX = mousePosition.x;
    const toY = mousePosition.y;

    const controlPoint1X = fromX + Math.abs(toX - fromX) * 0.5;
    const controlPoint2X = toX - Math.abs(toX - fromX) * 0.5;
    const path = `M ${fromX} ${fromY} C ${controlPoint1X} ${fromY} ${controlPoint2X} ${toY} ${toX} ${toY}`;

    return (
      <svg className="absolute top-0 left-0 w-full h-full pointer-events-none" style={{ zIndex: 5 }}>
        <path
          d={path}
          stroke="#3B82F6"
          strokeWidth="2"
          fill="none"
          strokeDasharray="5,5"
          className="animate-pulse"
        />
      </svg>
    );
  };

  return (
    <div className="w-full h-full flex">
      {/* Enhanced Toolbar */}
      <div className="w-72 bg-gradient-to-b from-gray-100 to-gray-200 p-4 border-r shadow-lg">
        <h3 className="text-lg font-bold mb-4 text-gray-800">Logic Gates</h3>
        
        <div className="space-y-3 mb-6">
          <div className="text-sm font-medium text-gray-600 mb-2">Input/Output</div>
          <div className="grid grid-cols-2 gap-2">
            <DraggableGateButton
              gateType={GateType.INPUT}
              color="bg-red-400 hover:bg-red-500"
              onDragStart={handleDragStart}
              onClick={() => addGate(GateType.INPUT)}
            >
              Input
            </DraggableGateButton>
            <DraggableGateButton
              gateType={GateType.OUTPUT}
              color="bg-red-400 hover:bg-red-500"
              onDragStart={handleDragStart}
              onClick={() => addGate(GateType.OUTPUT)}
            >
              Output
            </DraggableGateButton>
          </div>
          
          <div className="text-sm font-medium text-gray-600 mb-2 mt-4">Basic Gates</div>
          <div className="grid grid-cols-2 gap-2">
            <DraggableGateButton
              gateType={GateType.AND}
              color="bg-indigo-600 hover:bg-indigo-700"
              onDragStart={handleDragStart}
              onClick={() => addGate(GateType.AND)}
            >
              AND
            </DraggableGateButton>
            <DraggableGateButton
              gateType={GateType.OR}
              color="bg-indigo-600 hover:bg-indigo-700"
              onDragStart={handleDragStart}
              onClick={() => addGate(GateType.OR)}
            >
              OR
            </DraggableGateButton>
            <DraggableGateButton
              gateType={GateType.NOT}
              color="bg-indigo-600 hover:bg-indigo-700"
              onDragStart={handleDragStart}
              onClick={() => addGate(GateType.NOT)}
            >
              NOT
            </DraggableGateButton>
            <DraggableGateButton
              gateType={GateType.XOR}
              color="bg-indigo-600 hover:bg-indigo-700"
              onDragStart={handleDragStart}
              onClick={() => addGate(GateType.XOR)}
            >
              XOR
            </DraggableGateButton>
          </div>
          
          <div className="text-sm font-medium text-gray-600 mb-2 mt-4">Advanced Gates</div>
          <div className="grid grid-cols-2 gap-2">
            <DraggableGateButton
              gateType={GateType.NAND}
              color="bg-indigo-600 hover:bg-indigo-700"
              onDragStart={handleDragStart}
              onClick={() => addGate(GateType.NAND)}
            >
              NAND
            </DraggableGateButton>
            <DraggableGateButton
              gateType={GateType.NOR}
              color="bg-indigo-600 hover:bg-indigo-700"
              onDragStart={handleDragStart}
              onClick={() => addGate(GateType.NOR)}
            >
              NOR
            </DraggableGateButton>
            <DraggableGateButton
              gateType={GateType.XNOR}
              color="bg-indigo-600 hover:bg-indigo-700"
              onDragStart={handleDragStart}
              onClick={() => addGate(GateType.XNOR)}
            >
              XNOR
            </DraggableGateButton>
          </div>

          <div className="text-sm font-medium text-gray-600 mb-2 mt-4">Multiplexers</div>
          <div className="grid grid-cols-2 gap-2">
            <DraggableGateButton
              gateType={GateType.MUX_2TO1}
              color="bg-purple-600 hover:bg-purple-700"
              onDragStart={handleDragStart}
              onClick={() => addGate(GateType.MUX_2TO1)}
            >
              MUX 2:1
            </DraggableGateButton>
            <DraggableGateButton
              gateType={GateType.MUX_4TO1}
              color="bg-purple-600 hover:bg-purple-700"
              onDragStart={handleDragStart}
              onClick={() => addGate(GateType.MUX_4TO1)}
            >
              MUX 4:1
            </DraggableGateButton>
          </div>

          <div className="text-sm font-medium text-gray-600 mb-2 mt-4">Demultiplexers</div>
          <div className="grid grid-cols-2 gap-2">
            <DraggableGateButton
              gateType={GateType.DEMUX_1TO2}
              color="bg-purple-600 hover:bg-purple-700"
              onDragStart={handleDragStart}
              onClick={() => addGate(GateType.DEMUX_1TO2)}
            >
              DEMUX 1:2
            </DraggableGateButton>
            <DraggableGateButton
              gateType={GateType.DEMUX_1TO4}
              color="bg-purple-600 hover:bg-purple-700"
              onDragStart={handleDragStart}
              onClick={() => addGate(GateType.DEMUX_1TO4)}
            >
              DEMUX 1:4
            </DraggableGateButton>
          </div>

          <div className="text-sm font-medium text-gray-600 mb-2 mt-4">Encoders</div>
          <div className="grid grid-cols-2 gap-2">
            <DraggableGateButton
              gateType={GateType.ENCODER_4TO2}
              color="bg-teal-600 hover:bg-teal-700"
              onDragStart={handleDragStart}
              onClick={() => addGate(GateType.ENCODER_4TO2)}
            >
              ENC 4:2
            </DraggableGateButton>
            <DraggableGateButton
              gateType={GateType.ENCODER_8TO3}
              color="bg-teal-600 hover:bg-teal-700"
              onDragStart={handleDragStart}
              onClick={() => addGate(GateType.ENCODER_8TO3)}
            >
              ENC 8:3
            </DraggableGateButton>
          </div>

          <div className="text-sm font-medium text-gray-600 mb-2 mt-4">Decoders</div>
          <div className="grid grid-cols-2 gap-2">
            <DraggableGateButton
              gateType={GateType.DECODER_2TO4}
              color="bg-teal-600 hover:bg-teal-700"
              onDragStart={handleDragStart}
              onClick={() => addGate(GateType.DECODER_2TO4)}
            >
              DEC 2:4
            </DraggableGateButton>
            <DraggableGateButton
              gateType={GateType.DECODER_3TO8}
              color="bg-teal-600 hover:bg-teal-700"
              onDragStart={handleDragStart}
              onClick={() => addGate(GateType.DECODER_3TO8)}
            >
              DEC 3:8
            </DraggableGateButton>
          </div>
        </div>

        {/* Instructions */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-4">
          <h4 className="font-semibold text-blue-800 text-sm mb-2">Instructions:</h4>
          <ul className="text-xs text-blue-700 space-y-1">
            <li>• <strong>Drag & Drop:</strong> Drag gates onto canvas</li>
            <li>• <strong>Connect:</strong> Click output → input ports</li>
            <li>• <strong>Move:</strong> Drag the left bar to reposition</li>
            <li>• <strong>Toggle Input:</strong> Click on input gates</li>
            <li>• <strong>Delete:</strong> Select & press Delete/Backspace</li>
            <li>• <strong>Undo/Redo:</strong> Ctrl+Z / Ctrl+Y</li>
          </ul>
        </div>

        {connectionInProgress && (
          <div className="bg-amber-50 border border-amber-300 rounded-lg p-3 mb-4">
            <div className="flex items-center mb-2">
              <div className="w-2 h-2 bg-amber-500 rounded-full mr-2"></div>
              <p className="text-sm text-amber-800 font-medium">
                Connection in Progress
              </p>
            </div>
            <p className="text-xs text-amber-700 mb-3">
              Click on an input port to complete the connection
            </p>
            <button
              onClick={() => setConnectionInProgress(null)}
              className="w-full text-xs bg-amber-100 hover:bg-amber-200 border border-amber-300 px-2 py-2 rounded transition-colors"
            >
              Cancel Connection
            </button>
          </div>
        )}

        {selectedGate && (
          <div className="bg-emerald-50 border border-emerald-300 rounded-lg p-3 mb-4">
            <div className="flex items-center mb-2">
              <div className="w-2 h-2 bg-emerald-500 rounded-full mr-2"></div>
              <h4 className="font-semibold text-emerald-800 text-sm">Gate Selected</h4>
            </div>
            <p className="text-xs text-emerald-700 mb-3">Press Delete or Backspace to remove this gate</p>
            <button
              onClick={deleteSelectedGate}
              className="w-full p-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-medium text-sm flex items-center justify-center"
            >
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
              Delete Gate
            </button>
          </div>
        )}

        {selectedConnection && (
          <div className="bg-green-50 border border-green-300 rounded-lg p-3 mb-4">
            <h4 className="font-bold text-green-800 text-sm mb-2">Wire Selected</h4>
            <p className="text-xs text-green-700 mb-2">Press Delete or Backspace to remove</p>
            <button
              onClick={() => {
                const updatedConnections = connections.filter(c => c.id !== selectedConnection);
                onConnectionsChange(updatedConnections);
                setSelectedConnection(null);
              }}
              className="w-full p-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors font-medium text-sm"
            >
              🗑️ Delete Wire
            </button>
          </div>
        )}
      </div>

      {/* Enhanced Canvas */}
      <div
        className={`flex-1 relative bg-gradient-to-br from-gray-50 to-gray-100 overflow-hidden transition-all duration-200 ${
          isDragOverCanvas ? 'bg-blue-50 ring-2 ring-blue-300 ring-inset' : ''
        }`}
        onClick={handleCanvasClick}
        onMouseMove={handleCanvasMouseMove}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        style={{ minHeight: '600px' }}
      >
        {/* Drop Zone Indicator */}
        {isDragOverCanvas && (
          <div className="absolute inset-4 border-2 border-dashed border-blue-400 bg-blue-50/50 rounded-lg flex items-center justify-center pointer-events-none z-10">
            <div className="text-center">
              <div className="text-2xl mb-2">📍</div>
              <div className="text-blue-600 font-medium">Drop gate here</div>
              <div className="text-blue-500 text-sm">Release to add to canvas</div>
            </div>
          </div>
        )}

        {/* Grid Pattern */}
        <div 
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage: `
              linear-gradient(rgba(0,0,0,0.1) 1px, transparent 1px),
              linear-gradient(90deg, rgba(0,0,0,0.1) 1px, transparent 1px)
            `,
            backgroundSize: '20px 20px'
          }}
        />

        {/* Render connections */}
        {connections.map(connection => {
          const fromGate = gates.find(g => g.id === connection.fromGate);
          const toGate = gates.find(g => g.id === connection.toGate);
          
          if (!fromGate || !toGate) return null;
          
          const signalValue = simulationResults[connection.fromGate] || false;
          
          return (
            <ConnectionComponent
              key={connection.id}
              connection={connection}
              fromGate={fromGate}
              toGate={toGate}
              isActive={Object.keys(simulationResults).length > 0}
              signalValue={signalValue}
              isSelected={selectedConnection === connection.id}
              onSelect={handleConnectionSelect}
            />
          );
        })}

        {/* Temporary connection */}
        {renderTempConnection()}

        {/* Render gates */}
        {gates.map(gate => (
          <GateComponent
            key={gate.id}
            gate={gate}
            onGateMove={handleGateMove}
            onGateSelect={handleGateSelect}
            onStartConnection={handleStartConnection}
            onInputToggle={onInputToggle}
            isSelected={selectedGate === gate.id}
            isConnecting={connectionInProgress?.fromGate === gate.id}
            outputStates={simulationResults}
          />
        ))}
      </div>
    </div>
  );
};

export default CircuitCanvas;