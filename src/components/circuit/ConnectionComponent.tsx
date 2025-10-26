'use client';

import React from 'react';
import { IConnection, GateType, IGate } from '@/types/circuit';

interface ConnectionProps {
  connection: IConnection;
  fromGate: IGate;
  toGate: IGate;
  isActive?: boolean;
  signalValue?: boolean;
  isSelected?: boolean;
  onSelect?: (connectionId: string) => void;
}

const ConnectionComponent: React.FC<ConnectionProps> = ({
  connection,
  fromGate,
  toGate,
  isActive = false,
  signalValue = false,
  isSelected = false,
  onSelect
}) => {
  // Calculate the exact pin positions based on gate type and port index
  const calculatePinPosition = (gate: IGate, isOutput: boolean, portIndex: number) => {
    const gateWidth = 64;
    const gateHeight = 48;
    const baseX = gate.position.x;
    const baseY = gate.position.y;
    
    if (isOutput) {
      // Output pins on the right side
      const outputCount = gate.outputs.length;
      if (outputCount === 0) return { x: baseX + gateWidth, y: baseY + gateHeight / 2 };
      
      if (outputCount === 1) {
        return {
          x: baseX + gateWidth,
          y: baseY + gateHeight / 2
        };
      } else {
        // Multiple outputs - distribute evenly
        const yOffset = (gateHeight / (outputCount + 1)) * (portIndex + 1);
        return {
          x: baseX + gateWidth,
          y: baseY + yOffset
        };
      }
    } else {
      // Input pins on the left side
      const inputCount = gate.inputs.length;
      if (inputCount === 0) return { x: baseX, y: baseY + gateHeight / 2 };
      
      if (inputCount === 1) {
        return {
          x: baseX,
          y: baseY + gateHeight / 2
        };
      } else {
        // Multiple inputs - distribute evenly
        const yOffset = (gateHeight / (inputCount + 1)) * (portIndex + 1);
        return {
          x: baseX,
          y: baseY + yOffset
        };
      }
    }
  };

  const fromPin = calculatePinPosition(fromGate, true, connection.fromOutput);
  const toPin = calculatePinPosition(toGate, false, connection.toInput);

  // Create SVG path for the connection
  const controlPoint1X = fromPin.x + Math.abs(toPin.x - fromPin.x) * 0.5;
  const controlPoint2X = toPin.x - Math.abs(toPin.x - fromPin.x) * 0.5;
  const path = `M ${fromPin.x} ${fromPin.y} C ${controlPoint1X} ${fromPin.y} ${controlPoint2X} ${toPin.y} ${toPin.x} ${toPin.y}`;

  // Determine wire color based on signal value
  const getWireColor = () => {
    if (!isActive) return '#9CA3AF'; // Gray for inactive
    return signalValue ? '#10B981' : '#EF4444'; // Green for HIGH (ON), Red for LOW (OFF)
  };

  const wireColor = getWireColor();
  const strokeWidth = isSelected ? 4 : (isActive && signalValue ? 3 : 2);

  return (
    <svg
      className="absolute top-0 left-0 w-full h-full"
      style={{ zIndex: 1, pointerEvents: 'none' }}
    >
      <defs>
        <marker
          id={`arrowhead-${connection.id}`}
          markerWidth="10"
          markerHeight="7"
          refX="9"
          refY="3.5"
          orient="auto"
        >
          <polygon
            points="0 0, 10 3.5, 0 7"
            fill={isSelected ? '#10B981' : wireColor}
          />
        </marker>
        
        {/* Animated flow for HIGH signals */}
        {isActive && signalValue && (
          <linearGradient id={`signal-${connection.id}`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={wireColor} stopOpacity="0.3">
              <animate 
                attributeName="stop-opacity" 
                values="0.3;1;0.3" 
                dur="1s" 
                repeatCount="indefinite"
              />
            </stop>
            <stop offset="50%" stopColor={wireColor} stopOpacity="1">
              <animate 
                attributeName="stop-opacity" 
                values="1;0.3;1" 
                dur="1s" 
                repeatCount="indefinite"
              />
            </stop>
            <stop offset="100%" stopColor={wireColor} stopOpacity="0.3">
              <animate 
                attributeName="stop-opacity" 
                values="0.3;1;0.3" 
                dur="1s" 
                repeatCount="indefinite"
              />
            </stop>
          </linearGradient>
        )}
      </defs>
      
      {/* Extra wide invisible path for easier clicking anywhere on the wire */}
      <path
        d={path}
        stroke="transparent"
        strokeWidth="20"
        fill="none"
        className="cursor-pointer hover:stroke-green-200 hover:stroke-opacity-30"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          onSelect?.(connection.id);
        }}
        onMouseEnter={(e) => {
          (e.currentTarget as SVGPathElement).style.stroke = 'rgba(16, 185, 129, 0.2)';
        }}
        onMouseLeave={(e) => {
          (e.currentTarget as SVGPathElement).style.stroke = 'transparent';
        }}
        style={{ pointerEvents: 'all' }}
      />
      
      {/* Main wire */}
      <path
        d={path}
        stroke={isSelected ? '#10B981' : (isActive && signalValue ? `url(#signal-${connection.id})` : wireColor)}
        strokeWidth={strokeWidth}
        fill="none"
        markerEnd={`url(#arrowhead-${connection.id})`}
        className={`${isActive && signalValue ? 'drop-shadow-sm' : ''} ${isSelected ? 'drop-shadow-lg' : ''} pointer-events-none`}
      />
      
      {/* Wire glow effect for HIGH signals or selection */}
      {(isActive && signalValue || isSelected) && (
        <path
          d={path}
          stroke={isSelected ? '#10B981' : wireColor}
          strokeWidth={strokeWidth + 2}
          fill="none"
          opacity="0.3"
          className={isSelected ? 'animate-pulse' : 'animate-pulse'}
          style={{ pointerEvents: 'none' }}
        />
      )}
    </svg>
  );
};

export default ConnectionComponent;