'use client';

import React, { useState, useCallback, useEffect, useRef } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { IGate, IConnection, GateType } from '@/types/circuit';
import CircuitCanvas from '@/components/circuit/CircuitCanvas';
import { CircuitSimulator } from '@/lib/CircuitSimulator';

interface CircuitState {
  gates: IGate[];
  connections: IConnection[];
}

export default function CircuitEditor() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const courseId = searchParams.get('courseId');
  const lessonId = searchParams.get('lessonId');
  
  const [circuitName, setCircuitName] = useState('New Circuit');
  const [gates, setGates] = useState<IGate[]>([]);
  const [connections, setConnections] = useState<IConnection[]>([]);
  const [simulationResults, setSimulationResults] = useState<Record<string, boolean>>({});
  const [currentCircuitId, setCurrentCircuitId] = useState<string | null>(null);
  
  // History management for undo/redo
  const [history, setHistory] = useState<CircuitState[]>([{ gates: [], connections: [] }]);
  const [historyIndex, setHistoryIndex] = useState(0);
  const isUndoRedoAction = useRef(false);

  // Load circuit from library if present
  useEffect(() => {
    const circuitToLoad = localStorage.getItem('circuit_to_load');
    if (circuitToLoad) {
      try {
        const circuit = JSON.parse(circuitToLoad);
        setCircuitName(circuit.name || 'Loaded Circuit');
        setGates(circuit.gates || []);
        setConnections(circuit.connections || []);
        setCurrentCircuitId(circuit.id || null);
        localStorage.removeItem('circuit_to_load');
      } catch (error) {
        console.error('Error loading circuit:', error);
      }
    }
  }, []);

  // Real-time simulation effect
  useEffect(() => {
    const simulateCircuit = () => {
      if (gates.length === 0) {
        setSimulationResults({});
        return;
      }

      try {
        const simulator = new CircuitSimulator(gates, connections);
        
        // Get input values from input gates
        const inputMap = new Map<string, boolean>();
        gates.forEach(gate => {
          if (gate.type === GateType.INPUT) {
            inputMap.set(gate.id, gate.value || false);
          }
        });
        
        const outputs = simulator.simulate(inputMap);
        
        // Convert Map to object and include all gate outputs
        const results: Record<string, boolean> = {};
        outputs.forEach((value, key) => {
          results[key] = value;
        });
        
        // Also include intermediate gate outputs for wire visualization
        gates.forEach(gate => {
          if (gate.type !== GateType.INPUT && gate.type !== GateType.OUTPUT) {
            // For non-input/output gates, we need to get their computed values
            // This will be handled by the simulator's internal state
            if (outputs.has(gate.id)) {
              results[gate.id] = outputs.get(gate.id) || false;
            }
          }
        });
        
        setSimulationResults(results);
      } catch (error) {
        console.warn('Simulation error:', error);
        setSimulationResults({});
      }
    };

    // Simulate whenever gates or connections change
    simulateCircuit();
  }, [gates, connections]);

  // Track changes for undo/redo (but not during undo/redo operations)
  useEffect(() => {
    if (isUndoRedoAction.current) {
      isUndoRedoAction.current = false;
      return;
    }

    const currentState = { gates, connections };
    const lastState = history[historyIndex];
    
    // Only add to history if state actually changed
    if (JSON.stringify(currentState) !== JSON.stringify(lastState)) {
      const newHistory = history.slice(0, historyIndex + 1);
      newHistory.push(currentState);
      
      // Limit history to 50 states
      if (newHistory.length > 50) {
        newHistory.shift();
      } else {
        setHistoryIndex(historyIndex + 1);
      }
      
      setHistory(newHistory);
    }
  }, [gates, connections]);

  const undo = useCallback(() => {
    if (historyIndex > 0) {
      isUndoRedoAction.current = true;
      const newIndex = historyIndex - 1;
      setHistoryIndex(newIndex);
      setGates(history[newIndex].gates);
      setConnections(history[newIndex].connections);
    }
  }, [historyIndex, history]);

  const redo = useCallback(() => {
    if (historyIndex < history.length - 1) {
      isUndoRedoAction.current = true;
      const newIndex = historyIndex + 1;
      setHistoryIndex(newIndex);
      setGates(history[newIndex].gates);
      setConnections(history[newIndex].connections);
    }
  }, [historyIndex, history]);

  // Keyboard shortcuts for undo/redo
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'z' && !e.shiftKey) {
        e.preventDefault();
        undo();
      } else if ((e.ctrlKey || e.metaKey) && (e.key === 'y' || (e.key === 'z' && e.shiftKey))) {
        e.preventDefault();
        redo();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [undo, redo]);

  // Handle input gate value changes
  const handleInputValueChange = useCallback((gateId: string, value: boolean) => {
    setGates(prevGates => 
      prevGates.map(gate => 
        gate.id === gateId ? { ...gate, value } : gate
      )
    );
  }, []);

  const handleSaveCircuit = useCallback(async () => {
    // Prompt for circuit name
    const name = prompt('Enter a name for your circuit:', circuitName);
    
    // If user cancelled or entered empty name, don't save
    if (!name || name.trim() === '') {
      return;
    }
    
    const circuitData = {
      name: name.trim(),
      gates,
      connections
    };

    try {
      const response = await fetch('/api/circuits', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(circuitData),
      });

      if (response.ok) {
        setCircuitName(name.trim()); // Update the circuit name on successful save
        alert('Circuit saved successfully!');
      } else {
        alert('Failed to save circuit');
      }
    } catch (error) {
      console.error('Error saving circuit:', error);
      alert('Error saving circuit');
    }
  }, [circuitName, gates, connections]);

  const inputGates = gates.filter(gate => gate.type === GateType.INPUT);
  const outputGates = gates.filter(gate => gate.type === GateType.OUTPUT);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            {courseId && (
              <button
                onClick={() => router.push(`/learning/course/${courseId}`)}
                className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors font-medium flex items-center space-x-2"
              >
                <span>←</span>
                <span>Back to Course</span>
              </button>
            )}
            <h1 className="text-2xl font-bold text-gray-800">Digital Logic Circuit Editor</h1>
          </div>
          
          <div className="flex items-center space-x-2">
            {/* Undo/Redo Buttons */}
            <div className="flex items-center space-x-1 mr-4 border-r pr-4">
              <button
                onClick={undo}
                disabled={historyIndex === 0}
                className={`px-3 py-2 rounded flex items-center space-x-1 transition-colors ${
                  historyIndex === 0
                    ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                    : 'bg-blue-100 text-blue-700 hover:bg-blue-200'
                }`}
                title="Undo (Ctrl+Z)"
              >
                <span className="text-lg">↶</span>
                <span className="text-sm font-medium">Undo</span>
              </button>
              <button
                onClick={redo}
                disabled={historyIndex >= history.length - 1}
                className={`px-3 py-2 rounded flex items-center space-x-1 transition-colors ${
                  historyIndex >= history.length - 1
                    ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                    : 'bg-blue-100 text-blue-700 hover:bg-blue-200'
                }`}
                title="Redo (Ctrl+Y)"
              >
                <span className="text-lg">↷</span>
                <span className="text-sm font-medium">Redo</span>
              </button>
              <span className="text-xs text-gray-500 ml-2">
                {historyIndex}/{history.length - 1}
              </span>
            </div>
            
            {/* Clear and Save Buttons */}
            <button
              onClick={() => {
                if (confirm('Are you sure you want to clear the entire circuit? This cannot be undone.')) {
                  setGates([]);
                  setConnections([]);
                  setSimulationResults({});
                  setHistory([{ gates: [], connections: [] }]);
                  setHistoryIndex(0);
                  setCircuitName('New Circuit');
                  setCurrentCircuitId(null);
                }
              }}
              className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 flex items-center space-x-2"
              title="Clear all gates and connections"
            >
              <span>🗑️</span>
              <span>Clear</span>
            </button>
            <button
              onClick={() => router.push('/library')}
              className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 flex items-center space-x-2"
              title="View your saved circuits"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
              </svg>
              <span>Library</span>
            </button>
            <button
              onClick={handleSaveCircuit}
              className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
            >
              Save Circuit
            </button>
          </div>
        </div>
      </div>

      <div className="flex h-screen">
        {/* Main Circuit Canvas */}
        <div className="flex-1">
          <CircuitCanvas
            gates={gates}
            connections={connections}
            onGatesChange={setGates}
            onConnectionsChange={setConnections}
            simulationResults={simulationResults}
            onInputToggle={handleInputValueChange}
          />
        </div>

        {/* Simulation Panel */}
        <div className="w-80 bg-white border-l p-4 overflow-y-auto">
          <h3 className="text-lg font-bold mb-4">Simulation</h3>
          
          {/* Input Controls */}
          {inputGates.length > 0 && (
            <div className="mb-6">
              <h4 className="font-semibold mb-2">Inputs:</h4>
              <div className="space-y-2">
                {inputGates.map(gate => (
                  <div key={gate.id} className="flex items-center justify-between">
                    <span className="text-sm">{gate.label || gate.id}</span>
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        checked={gate.value || false}
                        onChange={(e) => handleInputValueChange(gate.id, e.target.checked)}
                        className="mr-2"
                      />
                      <span className="text-sm">
                        {gate.value ? 'HIGH' : 'LOW'}
                      </span>
                    </label>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Output Display */}
          {outputGates.length > 0 && (
            <div className="mb-6">
              <h4 className="font-semibold mb-2">Outputs:</h4>
              <div className="space-y-2">
                {outputGates.map(gate => (
                  <div key={gate.id} className="flex items-center justify-between">
                    <span className="text-sm">{gate.label || gate.id}</span>
                    <div className={`px-2 py-1 rounded text-xs ${
                      simulationResults[gate.id] 
                        ? 'bg-green-200 text-green-800' 
                        : 'bg-red-200 text-red-800'
                    }`}>
                      {simulationResults[gate.id] ? 'HIGH' : 'LOW'}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Circuit Info */}
          <div>
            <h4 className="font-semibold mb-2">Circuit Info:</h4>
            <div className="text-sm space-y-1">
              <div>Gates: {gates.length}</div>
              <div>Connections: {connections.length}</div>
              <div>Inputs: {inputGates.length}</div>
              <div>Outputs: {outputGates.length}</div>
            </div>
          </div>

          {/* Truth Table */}
          {inputGates.length > 0 && inputGates.length <= 4 && outputGates.length > 0 && (
            <div className="mt-6">
              <h4 className="font-semibold mb-2">Truth Table:</h4>
              <div className="text-xs border rounded overflow-x-auto">
                {/* Header */}
                <div className="bg-gray-100 p-2 font-semibold flex">
                  <div className="flex-1">
                    {inputGates.map((gate, idx) => (
                      <span key={gate.id} className="inline-block w-8 text-center">
                        I{idx}
                      </span>
                    ))}
                  </div>
                  <div className="flex-1 border-l pl-2">
                    {outputGates.map((gate, idx) => (
                      <span key={gate.id} className="inline-block w-8 text-center">
                        O{idx}
                      </span>
                    ))}
                  </div>
                </div>
                {/* Generate all possible input combinations */}
                {Array.from({ length: Math.pow(2, inputGates.length) }, (_, i) => {
                  const binaryString = i.toString(2).padStart(inputGates.length, '0');
                  
                  // Create temporary gates with the current input combination
                  const tempGates = gates.map(gate => {
                    const inputIndex = inputGates.findIndex(ig => ig.id === gate.id);
                    if (inputIndex !== -1) {
                      return { ...gate, value: binaryString[inputIndex] === '1' };
                    }
                    return gate;
                  });
                  
                  // Simulate with this input combination
                  const simulator = new CircuitSimulator(tempGates, connections);
                  const inputValues = new Map<string, boolean>();
                  inputGates.forEach((gate, idx) => {
                    inputValues.set(gate.id, binaryString[idx] === '1');
                  });
                  const results = simulator.simulate(inputValues);
                  
                  return (
                    <div key={i} className="p-2 border-t flex hover:bg-gray-50">
                      <div className="flex-1">
                        {binaryString.split('').map((bit, idx) => (
                          <span 
                            key={idx} 
                            className={`inline-block w-8 text-center font-mono ${
                              bit === '1' ? 'text-green-600 font-bold' : 'text-red-500'
                            }`}
                          >
                            {bit}
                          </span>
                        ))}
                      </div>
                      <div className="flex-1 border-l pl-2">
                        {outputGates.map((gate, idx) => {
                          const outputValue = results.get(gate.id) || false;
                          return (
                            <span 
                              key={gate.id}
                              className={`inline-block w-8 text-center font-mono ${
                                outputValue ? 'text-green-600 font-bold' : 'text-red-500'
                              }`}
                            >
                              {outputValue ? '1' : '0'}
                            </span>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Truth Table Info Messages */}
          {inputGates.length > 4 && (
            <div className="mt-6 p-3 bg-yellow-50 border border-yellow-200 rounded text-xs">
              <p className="text-yellow-800">
                Truth table not shown: Too many inputs ({inputGates.length}). 
                Maximum is 4 inputs (16 rows).
              </p>
            </div>
          )}
          {inputGates.length > 0 && outputGates.length === 0 && (
            <div className="mt-6 p-3 bg-blue-50 border border-blue-200 rounded text-xs">
              <p className="text-blue-800">
                Add OUTPUT gates to see the truth table.
              </p>
            </div>
          )}
          {inputGates.length === 0 && gates.length > 0 && (
            <div className="mt-6 p-3 bg-blue-50 border border-blue-200 rounded text-xs">
              <p className="text-blue-800">
                Add INPUT gates to generate a truth table.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}