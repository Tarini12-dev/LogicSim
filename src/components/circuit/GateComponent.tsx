'use client';

import React, { useState } from 'react';
import { IGate, GateType } from '@/types/circuit';

interface GateComponentProps {
  gate: IGate;
  onGateMove: (gateId: string, position: { x: number; y: number }) => void;
  onGateSelect: (gateId: string) => void;
  onStartConnection: (gateId: string, isOutput: boolean, portIndex: number) => void;
  onInputToggle?: (gateId: string, newValue: boolean) => void;
  isSelected: boolean;
  isConnecting: boolean;
  outputStates?: Record<string, boolean>;
}

const GateComponent: React.FC<GateComponentProps> = ({
  gate,
  onGateMove,
  onGateSelect,
  onStartConnection,
  onInputToggle,
  isSelected,
  isConnecting,
  outputStates = {}
}) => {
  const [isDragging, setIsDragging] = useState(false);

  const handleDragHandleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    onGateSelect(gate.id);
    setIsDragging(true);
    
    const startX = e.clientX - gate.position.x;
    const startY = e.clientY - gate.position.y;

    const handleMouseMove = (e: MouseEvent) => {
      const newX = e.clientX - startX;
      const newY = e.clientY - startY;
      onGateMove(gate.id, { x: newX, y: newY });
    };

    const handleMouseUp = () => {
      setIsDragging(false);
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
  };

  const handleGateClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    
    // Only handle click if not dragging
    if (!isDragging) {
      onGateSelect(gate.id);
      
      // Toggle input gate on click
      if (gate.type === GateType.INPUT && onInputToggle) {
        onInputToggle(gate.id, !gate.value);
      }
    }
  };

  const handleConnectionClick = (e: React.MouseEvent, isOutput: boolean, portIndex: number) => {
    e.preventDefault();
    e.stopPropagation();
    onStartConnection(gate.id, isOutput, portIndex);
  };

  const getGateColor = () => {
    const baseColor = 'bg-indigo-600 hover:bg-indigo-700'; // All gates same base color
    
    switch (gate.type) {
      case GateType.INPUT:
        return gate.value 
          ? 'bg-green-500 shadow-green-500/50 shadow-lg' // ON = Green with glow
          : 'bg-red-400 hover:bg-red-500'; // OFF = Red
      case GateType.OUTPUT:
        const isHigh = outputStates[gate.id] || false;
        return isHigh 
          ? 'bg-green-500 shadow-green-500/50 shadow-lg' // ON = Green with glow
          : 'bg-red-400'; // OFF = Red
      case GateType.AND:
      case GateType.NAND:
      case GateType.OR:
      case GateType.NOR:
      case GateType.NOT:
      case GateType.XOR:
      case GateType.XNOR:
        const gateOutput = outputStates[gate.id];
        return gateOutput 
          ? `${baseColor} shadow-green-500/50 shadow-lg` // ON = Glow
          : baseColor; // OFF = Normal
      default:
        return baseColor;
    }
  };

  const getGateSymbol = () => {
    switch (gate.type) {
      case GateType.AND:
        return '&';
      case GateType.OR:
        return '≥1';
      case GateType.NOT:
        return '1';
      case GateType.NAND:
        return '⊼';
      case GateType.NOR:
        return '⊽';
      case GateType.XOR:
        return '⊕';
      case GateType.XNOR:
        return '⊙';
      case GateType.INPUT:
        return 'IN';
      case GateType.OUTPUT:
        return 'OUT';
      default:
        return '?';
    }
  };

  const renderInputPorts = () => {
    if (gate.type === GateType.INPUT) return null;
    
    const inputCount = gate.type === GateType.NOT || gate.type === GateType.OUTPUT ? 1 : 2;
    const ports = [];
    
    for (let i = 0; i < inputCount; i++) {
      const yOffset = inputCount === 1 ? 24 : (i * 32) + 8;
      ports.push(
        <div
          key={`input-${i}`}
          className="absolute w-3 h-3 bg-gray-700 rounded-full border border-white cursor-pointer hover:bg-gray-600 hover:scale-110 transition-all"
          style={{
            left: -6,
            top: yOffset - 6,
          }}
          onClick={(e) => handleConnectionClick(e, false, i)}
          title={`Input ${i + 1}`}
        />
      );
    }
    
    return ports;
  };

  const renderOutputPorts = () => {
    // All gates except OUTPUT gate should have output ports
    if (gate.type === GateType.OUTPUT) return null;
    
    return (
      <div
        className="absolute w-3 h-3 bg-gray-700 rounded-full border border-white cursor-pointer hover:bg-gray-600 hover:scale-110 transition-all"
        style={{
          right: -6,
          top: 24 - 6, // Center vertically (48px height / 2 - 6px for centering)
        }}
        onClick={(e) => handleConnectionClick(e, true, 0)}
        title="Output"
      />
    );
  };

  const renderLED = () => {
    if (gate.type !== GateType.OUTPUT) return null;
    
    const isHigh = outputStates[gate.id] || false;
    
    return (
      <div className="absolute -top-8 left-1/2 transform -translate-x-1/2">
        <div 
          className={`w-6 h-6 rounded-full border-2 transition-all duration-300 ${
            isHigh 
              ? 'bg-green-500 border-green-600 shadow-lg shadow-green-500/50 animate-pulse' // ON = Green
              : 'bg-red-400 border-red-500' // OFF = Red
          }`}
        >
          {isHigh && (
            <div className="absolute inset-1 bg-green-300 rounded-full opacity-80"></div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div
      className={`absolute w-16 h-12 rounded border-2 transition-all duration-200 ${
        isSelected ? 'border-yellow-400 shadow-lg' : 'border-gray-300'
      } ${getGateColor()} text-white flex items-center justify-center select-none text-sm font-bold ${
        isDragging ? 'scale-105' : ''
      } ${isConnecting ? 'ring-2 ring-blue-400' : ''}`}
      style={{
        left: gate.position.x,
        top: gate.position.y,
        zIndex: isSelected ? 10 : 1,
        cursor: gate.type === GateType.INPUT ? 'pointer' : 'default',
      }}
      onClick={handleGateClick}
    >
      {/* Drag Handle - always on the left side */}
      <div
        className="absolute left-0 top-0 bottom-0 w-2 bg-gray-700/30 hover:bg-gray-700/50 cursor-grab active:cursor-grabbing border-r border-gray-400/50"
        onMouseDown={handleDragHandleMouseDown}
        title="Drag to move"
      />
      
      {/* Gate Symbol */}
      {getGateSymbol()}
      
      {/* Input Ports */}
      {renderInputPorts()}
      
      {/* Output Port */}
      {renderOutputPorts()}
      
      {/* LED for Output Gates */}
      {renderLED()}
      
      {/* Gate Label */}
      {gate.label && (
        <div className="absolute -bottom-6 left-0 right-0 text-center text-xs text-black bg-white/80 rounded px-1">
          {gate.label}
        </div>
      )}
      
      {/* Connection Indicator */}
      {isConnecting && (
        <div className="absolute -inset-2 border-2 border-blue-400 border-dashed rounded animate-pulse"></div>
      )}
    </div>
  );
};

export default GateComponent;