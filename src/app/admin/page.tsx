'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

interface Lesson {
  id: number;
  title: string;
  duration: string;
  content: string;
  imageUrl?: string;
  videoUrl?: string;
}

interface Course {
  id: number;
  title: string;
  description: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  lessonsCount: number;
  topics: string[];
  lessons: Lesson[];
}

export default function AdminPage() {
  const router = useRouter();
  const [courses, setCourses] = useState<Course[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const [showLessonModal, setShowLessonModal] = useState(false);
  const [selectedCourseId, setSelectedCourseId] = useState<number | null>(null);
  const [showCourseManagement, setShowCourseManagement] = useState(false);

  useEffect(() => {
    // Check if user is admin
    const userStr = localStorage.getItem('user');
    if (!userStr) {
      router.push('/login');
      return;
    }
    const user = JSON.parse(userStr);
    if (!user.isAdmin) {
      router.push('/dashboard');
      return;
    }

    // Load courses from localStorage
    const savedCourses = localStorage.getItem('admin_courses');
    if (savedCourses) {
      setCourses(JSON.parse(savedCourses));
    } else {
      // Initialize with default courses
      const defaultCourses: Course[] = [
        {
          id: 1,
          title: "Introduction to Logic Gates",
          description: "Learn the basics of digital logic gates including AND, OR, and NOT gates",
          difficulty: "Beginner",
          lessonsCount: 5,
          topics: ["AND Gate", "OR Gate", "NOT Gate", "Truth Tables", "Basic Circuits"],
          lessons: [
            { id: 1, title: "What are Logic Gates?", duration: "5 min", content: "Logic gates are the building blocks of digital circuits. They perform basic logical operations on binary inputs (0s and 1s) to produce a single binary output.", imageUrl: "", videoUrl: "" },
            { id: 2, title: "The AND Gate", duration: "4 min", content: "An AND gate outputs 1 (HIGH) only when ALL inputs are 1. Otherwise, it outputs 0 (LOW). Think of it like a series circuit - all switches must be ON for current to flow.", imageUrl: "", videoUrl: "" },
            { id: 3, title: "The OR Gate", duration: "4 min", content: "An OR gate outputs 1 (HIGH) when ANY input is 1. It only outputs 0 when ALL inputs are 0. Think of it like parallel switches - any switch ON allows current to flow.", imageUrl: "", videoUrl: "" },
            { id: 4, title: "The NOT Gate", duration: "3 min", content: "A NOT gate (inverter) has only one input and outputs the opposite. If input is 1, output is 0, and vice versa. It flips the signal.", imageUrl: "", videoUrl: "" },
            { id: 5, title: "Understanding Truth Tables", duration: "6 min", content: "Truth tables show all possible input combinations and their corresponding outputs. They help us understand and verify gate behavior systematically.", imageUrl: "", videoUrl: "" }
          ]
        },
        {
          id: 2,
          title: "Building Your First Circuit",
          description: "Create simple circuits using basic gates and learn connection techniques",
          difficulty: "Beginner",
          lessonsCount: 4,
          topics: ["Circuit Planning", "Gate Placement", "Connections", "Testing", "Debugging"],
          lessons: [
            { id: 1, title: "Planning Your Circuit", duration: "5 min", content: "Before building, plan your circuit. Identify inputs, outputs, and the logic needed. Draw a simple diagram showing gate connections.", imageUrl: "", videoUrl: "" },
            { id: 2, title: "Placing Gates on Canvas", duration: "4 min", content: "Drag gates from the toolbar onto the workspace. Position them logically - inputs on the left, outputs on the right. Leave space for connections.", imageUrl: "", videoUrl: "" },
            { id: 3, title: "Making Connections", duration: "5 min", content: "Connect gates by clicking output pins and dragging to input pins. Green wires indicate HIGH (1), red indicates LOW (0). Connections update in real-time.", imageUrl: "", videoUrl: "" },
            { id: 4, title: "Testing and Debugging", duration: "6 min", content: "Toggle input switches and observe LED outputs. Check if the circuit behaves as expected. Use truth tables to verify correctness.", imageUrl: "", videoUrl: "" }
          ]
        },
        {
          id: 3,
          title: "Understanding NAND and NOR Gates",
          description: "Explore universal gates and learn why they're fundamental to digital logic",
          difficulty: "Intermediate",
          lessonsCount: 6,
          topics: ["NAND Gate", "NOR Gate", "Universal Gates", "Gate Equivalence", "Circuit Minimization"],
          lessons: [
            { id: 1, title: "The NAND Gate", duration: "5 min", content: "NAND (NOT-AND) outputs 0 only when ALL inputs are 1. It's the inverse of AND. NAND is a universal gate - you can build any logic circuit using only NAND gates.", imageUrl: "", videoUrl: "" },
            { id: 2, title: "The NOR Gate", duration: "5 min", content: "NOR (NOT-OR) outputs 1 only when ALL inputs are 0. It's the inverse of OR. Like NAND, NOR is also a universal gate.", imageUrl: "", videoUrl: "" },
            { id: 3, title: "Why Universal Gates Matter", duration: "6 min", content: "Universal gates can implement any Boolean function. This simplifies circuit design and manufacturing - you only need one type of gate.", imageUrl: "", videoUrl: "" },
            { id: 4, title: "Building AND from NAND", duration: "5 min", content: "Connect NAND output to a NOT gate (or another NAND with both inputs tied together) to create an AND gate. Practice this construction.", imageUrl: "", videoUrl: "" },
            { id: 5, title: "Building OR from NAND", duration: "5 min", content: "Invert all inputs to a NAND gate to create an OR gate. Use NOT gates on each input, then feed to NAND.", imageUrl: "", videoUrl: "" },
            { id: 6, title: "Practical Applications", duration: "7 min", content: "NAND and NOR gates are widely used in real circuits due to their simplicity and versatility. They're easier and cheaper to manufacture.", imageUrl: "", videoUrl: "" }
          ]
        },
        {
          id: 4,
          title: "XOR and XNOR Gates",
          description: "Master exclusive gates and their applications in digital systems",
          difficulty: "Intermediate",
          lessonsCount: 5,
          topics: ["XOR Gate", "XNOR Gate", "Parity Checkers", "Comparators", "Error Detection"],
          lessons: [
            { id: 1, title: "The XOR Gate", duration: "5 min", content: "XOR (Exclusive OR) outputs 1 when inputs are DIFFERENT. If both inputs are the same (both 0 or both 1), output is 0.", imageUrl: "", videoUrl: "" },
            { id: 2, title: "The XNOR Gate", duration: "5 min", content: "XNOR (Exclusive NOR) outputs 1 when inputs are the SAME. It's the inverse of XOR and acts as an equality checker.", imageUrl: "", videoUrl: "" },
            { id: 3, title: "Building a Parity Checker", duration: "7 min", content: "Use XOR gates to detect if the number of 1s in a binary sequence is odd (parity = 1) or even (parity = 0). Used for error detection.", imageUrl: "", videoUrl: "" },
            { id: 4, title: "Building a Comparator", duration: "6 min", content: "Use XNOR gates to compare binary numbers. If all bits are equal, output is 1. Combine multiple XNOR outputs with AND gates.", imageUrl: "", videoUrl: "" },
            { id: 5, title: "XOR Applications", duration: "7 min", content: "XOR is used in adders, encryption, and error correction. It's fundamental to many digital systems and arithmetic operations.", imageUrl: "", videoUrl: "" }
          ]
        },
        {
          id: 5,
          title: "Building Adder Circuits",
          description: "Learn to build half adders, full adders, and multi-bit addition circuits",
          difficulty: "Advanced",
          lessonsCount: 6,
          topics: ["Half Adder", "Full Adder", "Ripple Carry Adder", "Binary Addition", "Carry Propagation"],
          lessons: [
            { id: 1, title: "Binary Addition Basics", duration: "6 min", content: "Understanding binary addition rules: 0+0=0, 0+1=1, 1+0=1, 1+1=10 (0 with carry 1). This is the foundation of digital arithmetic.", imageUrl: "", videoUrl: "" },
            { id: 2, title: "Half Adder Circuit", duration: "8 min", content: "A half adder adds two single bits and produces a sum and carry. Use XOR for sum (A⊕B) and AND for carry (A•B).", imageUrl: "", videoUrl: "" },
            { id: 3, title: "Full Adder Circuit", duration: "10 min", content: "A full adder adds three bits (A, B, carry-in). Chain two half adders and an OR gate. This is the foundation of multi-bit adders.", imageUrl: "", videoUrl: "" },
            { id: 4, title: "4-bit Ripple Carry Adder", duration: "12 min", content: "Chain four full adders to add two 4-bit numbers. Carry ripples from LSB to MSB. Build and test this circuit.", imageUrl: "", videoUrl: "" },
            { id: 5, title: "Carry Propagation Delay", duration: "8 min", content: "Understand why ripple carry adders are slow - carry must propagate through all bits. Learn about faster adder designs.", imageUrl: "", videoUrl: "" },
            { id: 6, title: "Subtractor Circuits", duration: "10 min", content: "Build subtractor circuits using adders and two's complement. Learn how computers perform subtraction using addition.", imageUrl: "", videoUrl: "" }
          ]
        },
        {
          id: 6,
          title: "Multiplexers and Demultiplexers",
          description: "Master data routing circuits - the building blocks of computer systems",
          difficulty: "Advanced",
          lessonsCount: 7,
          topics: ["Multiplexer", "Demultiplexer", "Data Selection", "Signal Routing", "Bus Systems"],
          lessons: [
            { id: 1, title: "What is a Multiplexer?", duration: "6 min", content: "A multiplexer (MUX) selects one of multiple inputs and routes it to a single output using select lines. Think of it as a digital switch.", imageUrl: "", videoUrl: "" },
            { id: 2, title: "2-to-1 Multiplexer", duration: "8 min", content: "Build a 2-to-1 MUX using AND, OR, and NOT gates. One select line chooses between two inputs.", imageUrl: "", videoUrl: "" },
            { id: 3, title: "4-to-1 Multiplexer", duration: "10 min", content: "Expand to 4 inputs with 2 select lines. Use additional gates to decode select signals and route the chosen input.", imageUrl: "", videoUrl: "" },
            { id: 4, title: "What is a Demultiplexer?", duration: "6 min", content: "A demultiplexer (DEMUX) routes one input to one of multiple outputs based on select lines. The inverse of a multiplexer.", imageUrl: "", videoUrl: "" },
            { id: 5, title: "1-to-4 Demultiplexer", duration: "8 min", content: "Build a DEMUX that routes one input to one of four outputs. Use select lines to control which output is active.", imageUrl: "", videoUrl: "" },
            { id: 6, title: "Cascading Multiplexers", duration: "10 min", content: "Build larger multiplexers by cascading smaller ones. Create an 8-to-1 MUX using two 4-to-1 MUXes.", imageUrl: "", videoUrl: "" },
            { id: 7, title: "Real-world Applications", duration: "8 min", content: "Learn how MUX/DEMUX circuits are used in computer buses, memory systems, and data transmission.", imageUrl: "", videoUrl: "" }
          ]
        },
        {
          id: 7,
          title: "Encoders and Decoders",
          description: "Learn binary encoding and decoding - essential for memory addressing",
          difficulty: "Advanced",
          lessonsCount: 6,
          topics: ["Binary Encoder", "Priority Encoder", "Binary Decoder", "BCD Decoder", "7-Segment Display"],
          lessons: [
            { id: 1, title: "Introduction to Encoders", duration: "6 min", content: "Encoders convert one-hot input (one active line) to binary output. Used in keyboards, sensors, and priority encoding.", imageUrl: "", videoUrl: "" },
            { id: 2, title: "4-to-2 Binary Encoder", duration: "8 min", content: "Build an encoder that converts 4 input lines to 2-bit binary output. Only one input should be active at a time.", imageUrl: "", videoUrl: "" },
            { id: 3, title: "Priority Encoder", duration: "10 min", content: "A priority encoder handles multiple active inputs by encoding the highest priority input. Used in interrupt systems.", imageUrl: "", videoUrl: "" },
            { id: 4, title: "Introduction to Decoders", duration: "6 min", content: "Decoders convert binary input to one-hot output. With n inputs, activate exactly one of 2^n outputs.", imageUrl: "", videoUrl: "" },
            { id: 5, title: "2-to-4 Binary Decoder", duration: "8 min", content: "Build a decoder that converts 2-bit binary input to 4 output lines. Used in memory addressing and chip selection.", imageUrl: "", videoUrl: "" },
            { id: 6, title: "BCD to 7-Segment Decoder", duration: "12 min", content: "Design a decoder that converts Binary Coded Decimal to 7-segment display signals. Learn how digital displays work.", imageUrl: "", videoUrl: "" }
          ]
        },
        {
          id: 8,
          title: "Sequential Logic - Latches and Flip-Flops",
          description: "Introduction to memory elements and sequential circuit design",
          difficulty: "Advanced",
          lessonsCount: 8,
          topics: ["SR Latch", "D Latch", "D Flip-Flop", "JK Flip-Flop", "Clock Signals", "Edge Triggering"],
          lessons: [
            { id: 1, title: "Introduction to Sequential Logic", duration: "7 min", content: "Unlike combinational circuits, sequential circuits have memory. Their outputs depend on both current inputs and previous states.", imageUrl: "", videoUrl: "" },
            { id: 2, title: "SR Latch with NOR Gates", duration: "8 min", content: "Build the simplest memory element using two NOR gates cross-coupled. Set and Reset inputs control the stored bit.", imageUrl: "", videoUrl: "" },
            { id: 3, title: "SR Latch with NAND Gates", duration: "8 min", content: "Construct an SR latch using NAND gates. Understand the difference in input polarity compared to NOR-based latches.", imageUrl: "", videoUrl: "" },
            { id: 4, title: "D Latch", duration: "8 min", content: "A D latch stores the input value when enabled. Uses a data input and enable signal. Prevents invalid states of SR latch.", imageUrl: "", videoUrl: "" },
            { id: 5, title: "Clock Signals and Timing", duration: "9 min", content: "Learn about clock signals, edge triggering, and why synchronous circuits are more reliable than asynchronous ones.", imageUrl: "", videoUrl: "" },
            { id: 6, title: "D Flip-Flop", duration: "10 min", content: "Edge-triggered memory element. Updates output only on clock edge (rising or falling). More reliable than latches for synchronous systems.", imageUrl: "", videoUrl: "" },
            { id: 7, title: "JK Flip-Flop", duration: "10 min", content: "A versatile flip-flop that can set, reset, toggle, or hold. No invalid states. Can be built from SR flip-flop with feedback.", imageUrl: "", videoUrl: "" },
            { id: 8, title: "T Flip-Flop", duration: "8 min", content: "Toggle flip-flop changes state on each clock pulse when T=1. Essential for building counters and frequency dividers.", imageUrl: "", videoUrl: "" }
          ]
        },
        {
          id: 9,
          title: "Counters and Registers",
          description: "Build counting circuits and data storage systems",
          difficulty: "Advanced",
          lessonsCount: 7,
          topics: ["Binary Counter", "Ripple Counter", "Synchronous Counter", "Shift Register", "Ring Counter"],
          lessons: [
            { id: 1, title: "Introduction to Counters", duration: "7 min", content: "Counters are sequential circuits that go through a predetermined sequence of states. Used for counting, timing, and sequencing.", imageUrl: "", videoUrl: "" },
            { id: 2, title: "2-bit Ripple Counter", duration: "10 min", content: "Build a simple counter using T flip-flops. Each flip-flop divides frequency by 2. Count from 0 to 3.", imageUrl: "", videoUrl: "" },
            { id: 3, title: "4-bit Ripple Counter", duration: "12 min", content: "Extend to 4 bits to count from 0 to 15. Understand ripple delay and why it limits speed.", imageUrl: "", videoUrl: "" },
            { id: 4, title: "Synchronous Counter", duration: "12 min", content: "Build a counter where all flip-flops change simultaneously. Faster than ripple counters with no cascading delay.", imageUrl: "", videoUrl: "" },
            { id: 5, title: "Up/Down Counter", duration: "10 min", content: "Design a counter that can count both up and down based on a control input. Used in reversible operations.", imageUrl: "", videoUrl: "" },
            { id: 6, title: "Shift Registers", duration: "12 min", content: "Chain flip-flops to shift data left or right. Used for serial-to-parallel and parallel-to-serial conversion.", imageUrl: "", videoUrl: "" },
            { id: 7, title: "Ring Counter", duration: "10 min", content: "Create a circular shift register where the output feeds back to input. Used for sequence generation.", imageUrl: "", videoUrl: "" }
          ]
        },
        {
          id: 10,
          title: "State Machines and Control Logic",
          description: "Design finite state machines for complex digital systems",
          difficulty: "Advanced",
          lessonsCount: 6,
          topics: ["FSM Design", "State Diagrams", "State Tables", "Moore Machines", "Mealy Machines", "Control Systems"],
          lessons: [
            { id: 1, title: "Introduction to State Machines", duration: "10 min", content: "Finite State Machines (FSM) are sequential circuits that move between states based on inputs. Foundation of digital control systems.", imageUrl: "", videoUrl: "" },
            { id: 2, title: "State Diagrams", duration: "12 min", content: "Learn to draw state diagrams showing states, transitions, and outputs. Visual representation of system behavior.", imageUrl: "", videoUrl: "" },
            { id: 3, title: "State Tables and Encoding", duration: "10 min", content: "Convert state diagrams to state tables. Choose binary encoding for states. Determine next state logic.", imageUrl: "", videoUrl: "" },
            { id: 4, title: "Moore vs Mealy Machines", duration: "12 min", content: "Moore machines: outputs depend only on state. Mealy machines: outputs depend on state AND inputs. Understand the differences.", imageUrl: "", videoUrl: "" },
            { id: 5, title: "Designing a Simple FSM", duration: "15 min", content: "Design a traffic light controller using FSM principles. Combine flip-flops and combinational logic for state storage and transitions.", imageUrl: "", videoUrl: "" },
            { id: 6, title: "Sequence Detector", duration: "14 min", content: "Build an FSM that detects a specific binary sequence. Learn pattern recognition in digital systems.", imageUrl: "", videoUrl: "" }
          ]
        },
        {
          id: 11,
          title: "Boolean Algebra Fundamentals",
          description: "Master the mathematical foundation of digital logic circuits",
          difficulty: "Beginner",
          lessonsCount: 5,
          topics: ["Boolean Laws", "De Morgan's Theorem", "Logic Simplification", "Karnaugh Maps", "Sum of Products"],
          lessons: [
            { id: 1, title: "Introduction to Boolean Algebra", duration: "8 min", content: "Boolean algebra is the mathematics of digital logic. Learn the basic operations AND, OR, NOT and their properties.", imageUrl: "", videoUrl: "" },
            { id: 2, title: "Boolean Laws and Theorems", duration: "10 min", content: "Master commutative, associative, distributive laws. Learn identity, null, and complement laws for circuit simplification.", imageUrl: "", videoUrl: "" },
            { id: 3, title: "De Morgan's Theorems", duration: "8 min", content: "Learn De Morgan's theorems for converting between AND/OR operations. Essential for circuit transformation and optimization.", imageUrl: "", videoUrl: "" },
            { id: 4, title: "Logic Expression Simplification", duration: "12 min", content: "Apply Boolean algebra to simplify complex logic expressions. Reduce gate count and improve circuit efficiency.", imageUrl: "", videoUrl: "" },
            { id: 5, title: "Sum of Products and Product of Sums", duration: "10 min", content: "Convert truth tables to standard forms. Learn canonical and minimal forms for circuit implementation.", imageUrl: "", videoUrl: "" }
          ]
        },
        {
          id: 12,
          title: "Karnaugh Maps and Optimization",
          description: "Learn advanced circuit minimization techniques",
          difficulty: "Intermediate",
          lessonsCount: 6,
          topics: ["K-Maps", "2-Variable Maps", "3-Variable Maps", "4-Variable Maps", "Don't Care Conditions", "Prime Implicants"],
          lessons: [
            { id: 1, title: "Introduction to Karnaugh Maps", duration: "8 min", content: "K-maps are visual tools for minimizing Boolean expressions. More intuitive than algebraic methods for up to 4 variables.", imageUrl: "", videoUrl: "" },
            { id: 2, title: "2-Variable K-Maps", duration: "10 min", content: "Start with simple 2-variable maps. Learn to identify groups and write minimized expressions.", imageUrl: "", videoUrl: "" },
            { id: 3, title: "3-Variable K-Maps", duration: "12 min", content: "Expand to 3 variables. Master the art of grouping 1s, 2s, 4s, and 8s for optimal minimization.", imageUrl: "", videoUrl: "" },
            { id: 4, title: "4-Variable K-Maps", duration: "14 min", content: "Handle complex 4-variable problems. Learn wraparound grouping and corner cases.", imageUrl: "", videoUrl: "" },
            { id: 5, title: "Don't Care Conditions", duration: "10 min", content: "Use don't care (X) conditions to achieve better minimization. Optimize circuits when certain inputs never occur.", imageUrl: "", videoUrl: "" },
            { id: 6, title: "Prime Implicants and Essential Terms", duration: "12 min", content: "Identify prime implicants and essential prime implicants. Ensure complete and minimal circuit coverage.", imageUrl: "", videoUrl: "" }
          ]
        },
        {
          id: 13,
          title: "Combinational Logic Design",
          description: "Master the design process for combinational circuits",
          difficulty: "Intermediate",
          lessonsCount: 7,
          topics: ["Design Process", "Problem Analysis", "Truth Tables", "Logic Minimization", "Circuit Implementation", "Verification"],
          lessons: [
            { id: 1, title: "Combinational Circuit Design Process", duration: "10 min", content: "Learn the systematic approach: problem statement, truth table, Boolean expression, minimization, implementation, verification.", imageUrl: "", videoUrl: "" },
            { id: 2, title: "Problem Analysis and Specification", duration: "8 min", content: "Break down requirements into inputs, outputs, and logic relationships. Define clear specifications before design.", imageUrl: "", videoUrl: "" },
            { id: 3, title: "Creating Truth Tables", duration: "10 min", content: "Construct complete truth tables from problem specifications. Handle multiple outputs and complex conditions.", imageUrl: "", videoUrl: "" },
            { id: 4, title: "Deriving Boolean Expressions", duration: "12 min", content: "Extract Boolean expressions from truth tables using SOP or POS forms. Choose the most efficient representation.", imageUrl: "", videoUrl: "" },
            { id: 5, title: "Circuit Minimization", duration: "14 min", content: "Apply K-maps or Boolean algebra to minimize expressions. Balance between gate count and circuit levels.", imageUrl: "", videoUrl: "" },
            { id: 6, title: "Circuit Implementation", duration: "12 min", content: "Convert minimized expressions to gate-level circuits. Consider gate availability and fan-in limitations.", imageUrl: "", videoUrl: "" },
            { id: 7, title: "Testing and Verification", duration: "10 min", content: "Verify circuit correctness using simulation. Test all input combinations and edge cases.", imageUrl: "", videoUrl: "" }
          ]
        },
        {
          id: 14,
          title: "Memory Systems and RAM",
          description: "Understand how computer memory is built from logic gates",
          difficulty: "Advanced",
          lessonsCount: 8,
          topics: ["Memory Cells", "RAM Architecture", "ROM", "Address Decoding", "Memory Timing", "Cache Basics"],
          lessons: [
            { id: 1, title: "Introduction to Memory", duration: "8 min", content: "Memory stores binary information. Learn about volatile vs non-volatile, RAM vs ROM, and memory hierarchy.", imageUrl: "", videoUrl: "" },
            { id: 2, title: "Basic Memory Cell", duration: "10 min", content: "Build a 1-bit memory cell using flip-flops. Understand read and write operations with enable signals.", imageUrl: "", videoUrl: "" },
            { id: 3, title: "Memory Array Organization", duration: "12 min", content: "Organize memory cells into arrays. Learn about word lines, bit lines, and 2D array structures.", imageUrl: "", videoUrl: "" },
            { id: 4, title: "Address Decoding", duration: "14 min", content: "Use decoders to select specific memory locations. Understand how addresses map to physical memory cells.", imageUrl: "", videoUrl: "" },
            { id: 5, title: "RAM Architecture", duration: "16 min", content: "Design complete RAM systems with address decoders, memory arrays, and control logic. Learn read/write timing.", imageUrl: "", videoUrl: "" },
            { id: 6, title: "ROM and Programmable Logic", duration: "12 min", content: "Understand Read-Only Memory structure. Learn about PROM, EPROM, and EEPROM technologies.", imageUrl: "", videoUrl: "" },
            { id: 7, title: "Memory Timing and Access", duration: "10 min", content: "Study memory access time, cycle time, and timing diagrams. Understand setup and hold time requirements.", imageUrl: "", videoUrl: "" },
            { id: 8, title: "Cache Memory Basics", duration: "14 min", content: "Introduction to cache memory concepts. Learn about memory hierarchy and the need for faster memory systems.", imageUrl: "", videoUrl: "" }
          ]
        },
        {
          id: 15,
          title: "ALU Design - Arithmetic Logic Unit",
          description: "Build the core computational component of a CPU",
          difficulty: "Advanced",
          lessonsCount: 7,
          topics: ["ALU Architecture", "Arithmetic Operations", "Logic Operations", "Shifters", "Comparators", "Status Flags"],
          lessons: [
            { id: 1, title: "What is an ALU?", duration: "8 min", content: "The ALU performs arithmetic and logic operations. It's the computational heart of every processor.", imageUrl: "", videoUrl: "" },
            { id: 2, title: "1-bit ALU Slice", duration: "12 min", content: "Design a 1-bit ALU that can perform AND, OR, ADD operations. Use multiplexers to select operations.", imageUrl: "", videoUrl: "" },
            { id: 3, title: "Multi-bit ALU Design", duration: "16 min", content: "Build a 4-bit ALU by cascading 1-bit slices. Handle carry propagation for arithmetic operations.", imageUrl: "", videoUrl: "" },
            { id: 4, title: "Arithmetic Operations", duration: "14 min", content: "Implement addition, subtraction (using 2's complement), and increment/decrement operations.", imageUrl: "", videoUrl: "" },
            { id: 5, title: "Logic Operations", duration: "12 min", content: "Add AND, OR, NOT, XOR operations to your ALU. Implement bitwise logic functions.", imageUrl: "", videoUrl: "" },
            { id: 6, title: "Shift and Rotate", duration: "14 min", content: "Design shifter circuits for left/right shift and rotate operations. Essential for multiplication and bit manipulation.", imageUrl: "", videoUrl: "" },
            { id: 7, title: "Status Flags", duration: "10 min", content: "Generate zero, carry, overflow, and negative flags. Learn how flags are used in conditional operations.", imageUrl: "", videoUrl: "" }
          ]
        },
        {
          id: 16,
          title: "Digital Circuit Troubleshooting",
          description: "Learn to identify and fix common circuit problems",
          difficulty: "Beginner",
          lessonsCount: 5,
          topics: ["Common Errors", "Testing Methods", "Debugging Tools", "Signal Tracing", "Verification Techniques"],
          lessons: [
            { id: 1, title: "Common Circuit Errors", duration: "8 min", content: "Learn about typical mistakes: incorrect wiring, floating inputs, race conditions, and timing issues.", imageUrl: "", videoUrl: "" },
            { id: 2, title: "Systematic Testing Approach", duration: "10 min", content: "Use divide-and-conquer to isolate problems. Test subsystems individually before integration.", imageUrl: "", videoUrl: "" },
            { id: 3, title: "Using Truth Tables for Verification", duration: "8 min", content: "Compare actual circuit behavior to expected truth table. Identify discrepancies systematically.", imageUrl: "", videoUrl: "" },
            { id: 4, title: "Signal Tracing Techniques", duration: "10 min", content: "Follow signals through the circuit. Use LED indicators to visualize logic levels in real-time.", imageUrl: "", videoUrl: "" },
            { id: 5, title: "Debugging Complex Circuits", duration: "12 min", content: "Break down complex problems. Use simulation to identify issues before physical implementation.", imageUrl: "", videoUrl: "" }
          ]
        },
        {
          id: 17,
          title: "Timing and Propagation Delay",
          description: "Understand speed limitations and timing analysis in digital circuits",
          difficulty: "Intermediate",
          lessonsCount: 6,
          topics: ["Propagation Delay", "Setup Time", "Hold Time", "Clock Skew", "Critical Path", "Hazards and Glitches"],
          lessons: [
            { id: 1, title: "Introduction to Timing", duration: "8 min", content: "Digital circuits aren't instantaneous. Signals take time to propagate through gates. Learn why timing matters.", imageUrl: "", videoUrl: "" },
            { id: 2, title: "Gate Propagation Delay", duration: "10 min", content: "Each gate has a delay from input change to output change. Understand tpd (propagation delay) specifications.", imageUrl: "", videoUrl: "" },
            { id: 3, title: "Setup and Hold Times", duration: "12 min", content: "Flip-flops need stable inputs before and after clock edge. Learn setup and hold time requirements.", imageUrl: "", videoUrl: "" },
            { id: 4, title: "Clock Skew and Distribution", duration: "10 min", content: "Clock signals don't arrive simultaneously everywhere. Understand clock skew and its impact on timing.", imageUrl: "", videoUrl: "" },
            { id: 5, title: "Critical Path Analysis", duration: "14 min", content: "Find the longest delay path in your circuit. This determines maximum operating frequency.", imageUrl: "", videoUrl: "" },
            { id: 6, title: "Hazards and Glitches", duration: "12 min", content: "Unequal delays can cause temporary incorrect outputs. Learn about static and dynamic hazards.", imageUrl: "", videoUrl: "" }
          ]
        },
        {
          id: 18,
          title: "Introduction to Microprocessor Design",
          description: "Build a simple CPU from basic components",
          difficulty: "Advanced",
          lessonsCount: 8,
          topics: ["CPU Architecture", "Instruction Set", "Control Unit", "Datapath", "Fetch-Decode-Execute", "Assembly Language"],
          lessons: [
            { id: 1, title: "CPU Components Overview", duration: "10 min", content: "A CPU contains ALU, registers, control unit, and buses. Learn how these work together to execute instructions.", imageUrl: "", videoUrl: "" },
            { id: 2, title: "Instruction Set Architecture", duration: "12 min", content: "Define a simple instruction set: load, store, add, subtract, jump. Learn instruction encoding.", imageUrl: "", videoUrl: "" },
            { id: 3, title: "Register File Design", duration: "14 min", content: "Build a set of registers for temporary data storage. Implement read and write operations.", imageUrl: "", videoUrl: "" },
            { id: 4, title: "Datapath Construction", duration: "16 min", content: "Connect ALU, registers, and memory with buses. Design data flow paths for instruction execution.", imageUrl: "", videoUrl: "" },
            { id: 5, title: "Control Unit Design", duration: "18 min", content: "Build the control unit using FSM principles. Generate control signals for each instruction.", imageUrl: "", videoUrl: "" },
            { id: 6, title: "Fetch-Decode-Execute Cycle", duration: "14 min", content: "Implement the basic CPU cycle: fetch instruction, decode it, execute operation, store result.", imageUrl: "", videoUrl: "" },
            { id: 7, title: "Memory Interface", duration: "12 min", content: "Connect CPU to memory system. Handle address generation and data transfer.", imageUrl: "", videoUrl: "" },
            { id: 8, title: "Simple Program Execution", duration: "16 min", content: "Write and execute simple assembly programs. See how instructions flow through your CPU design.", imageUrl: "", videoUrl: "" }
          ]
        }
      ];
      setCourses(defaultCourses);
      localStorage.setItem('admin_courses', JSON.stringify(defaultCourses));
    }
  }, [router]);

  const saveCourses = (updatedCourses: Course[]) => {
    setCourses(updatedCourses);
    localStorage.setItem('admin_courses', JSON.stringify(updatedCourses));
  };

  const handleAddCourse = () => {
    setEditingCourse({
      id: Date.now(),
      title: "",
      description: "",
      difficulty: "Beginner",
      lessonsCount: 0,
      topics: [],
      lessons: []
    });
    setShowModal(true);
  };

  const handleEditCourse = (course: Course) => {
    setEditingCourse(course);
    setShowModal(true);
  };

  const handleDeleteCourse = (id: number) => {
    if (confirm('Are you sure you want to delete this course?')) {
      saveCourses(courses.filter(c => c.id !== id));
    }
  };

  const handleSaveCourse = (course: Course) => {
    const existingIndex = courses.findIndex(c => c.id === course.id);
    if (existingIndex >= 0) {
      const updated = [...courses];
      updated[existingIndex] = course;
      saveCourses(updated);
    } else {
      saveCourses([...courses, course]);
    }
    setShowModal(false);
    setEditingCourse(null);
  };

  const handleManageLessons = (courseId: number) => {
    setSelectedCourseId(courseId);
    setShowLessonModal(true);
  };

  const handleLogout = () => {
    localStorage.removeItem('user');
    router.push('/login');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
              <p className="text-sm text-gray-600">Welcome back, Administrator</p>
            </div>
            <button
              onClick={handleLogout}
              className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
            >
              Logout
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {!showCourseManagement ? (
          <>
            {/* Hero Section */}
            <div className="text-center mb-12">
              <h2 className="text-4xl font-bold text-gray-900 mb-4">Choose Your Mode</h2>
              <p className="text-xl text-gray-600">What would you like to do today?</p>
            </div>

            {/* Mode Selection Cards */}
            <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
              {/* Sandbox Mode */}
              <div 
                onClick={() => router.push('/editor')}
                className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-2xl shadow-xl p-8 cursor-pointer transform transition-all hover:scale-105 hover:shadow-2xl text-white"
              >
                <div className="flex items-center mb-6">
                  <div className="p-4 bg-white bg-opacity-20 rounded-full mr-4">
                    <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
                    </svg>
                  </div>
                  <h2 className="text-3xl font-bold">Sandbox Mode</h2>
                </div>
                <p className="text-purple-100 mb-6 text-lg">
                  Build and experiment with digital circuits in a free workspace
                </p>
                <ul className="space-y-3 text-purple-100">
                  <li className="flex items-center">
                    <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                    Full circuit editor access
                  </li>
                  <li className="flex items-center">
                    <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                    Real-time simulation
                  </li>
                  <li className="flex items-center">
                    <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                    Save and share circuits
                  </li>
                  <li className="flex items-center">
                    <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                    Create example circuits for teaching
                  </li>
                </ul>
              </div>

              {/* Teach Mode */}
              <div 
                onClick={() => setShowCourseManagement(true)}
                className="bg-gradient-to-br from-indigo-500 to-indigo-600 rounded-2xl shadow-xl p-8 cursor-pointer transform transition-all hover:scale-105 hover:shadow-2xl text-white"
              >
                <div className="flex items-center mb-6">
                  <div className="p-4 bg-white bg-opacity-20 rounded-full mr-4">
                    <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                    </svg>
                  </div>
                  <h2 className="text-3xl font-bold">Teach Mode</h2>
                </div>
                <p className="text-indigo-100 mb-6 text-lg">
                  Manage courses, lessons, and educational content
                </p>
                <ul className="space-y-3 text-indigo-100">
                  <li className="flex items-center">
                    <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                    Create and edit courses
                  </li>
                  <li className="flex items-center">
                    <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                    Add lessons with multimedia
                  </li>
                  <li className="flex items-center">
                    <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                    Organize topics and difficulty
                  </li>
                  <li className="flex items-center">
                    <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                    Preview as student
                  </li>
                </ul>
              </div>
            </div>
          </>
        ) : (
          <>
            {/* Back Button */}
            <div className="mb-6">
              <button
                onClick={() => setShowCourseManagement(false)}
                className="flex items-center text-gray-600 hover:text-gray-800 transition-colors"
              >
                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                </svg>
                Back to Dashboard
              </button>
            </div>

            {/* Stats */}
            <div className="grid md:grid-cols-3 gap-6 mb-8">
              <div className="bg-white rounded-lg shadow-md p-6">
                <h3 className="text-gray-600 text-sm font-medium mb-2">Total Courses</h3>
                <p className="text-3xl font-bold text-indigo-600">{courses.length}</p>
              </div>
              <div className="bg-white rounded-lg shadow-md p-6">
                <h3 className="text-gray-600 text-sm font-medium mb-2">Total Lessons</h3>
                <p className="text-3xl font-bold text-purple-600">
                  {courses.reduce((sum, c) => sum + c.lessons.length, 0)}
                </p>
              </div>
              <div className="bg-white rounded-lg shadow-md p-6">
                <h3 className="text-gray-600 text-sm font-medium mb-2">Difficulty Levels</h3>
                <p className="text-3xl font-bold text-pink-600">3</p>
              </div>
            </div>

            {/* Course Management Section Title */}
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-2">Course Management</h2>
                <p className="text-gray-600">Add, edit, or delete courses and their lessons</p>
              </div>
              <button
                onClick={() => router.push('/learning')}
                className="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition-colors"
              >
                Preview as Student
              </button>
            </div>

            {/* Add Course Button */}
            <div className="mb-6">
              <button
                onClick={handleAddCourse}
                className="px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors font-medium shadow-md"
              >
                + Add New Course
              </button>
            </div>

            {/* Courses Table */}
            <div className="bg-white rounded-lg shadow-md overflow-hidden">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Course
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Difficulty
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Lessons
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {courses.map((course) => (
                    <tr key={course.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4">
                        <div>
                          <div className="text-sm font-medium text-gray-900">{course.title}</div>
                          <div className="text-sm text-gray-500">{course.description}</div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                          course.difficulty === 'Beginner' ? 'bg-green-100 text-green-800' :
                          course.difficulty === 'Intermediate' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-red-100 text-red-800'
                        }`}>
                          {course.difficulty}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {course.lessons.length}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                        <button
                          onClick={() => handleManageLessons(course.id)}
                          className="text-purple-600 hover:text-purple-900"
                        >
                          Lessons
                        </button>
                        <button
                          onClick={() => handleEditCourse(course)}
                          className="text-indigo-600 hover:text-indigo-900"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDeleteCourse(course.id)}
                          className="text-red-600 hover:text-red-900"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </main>

      {/* Course Edit Modal */}
      {showModal && editingCourse && (
        <CourseModal
          course={editingCourse}
          onSave={handleSaveCourse}
          onClose={() => {
            setShowModal(false);
            setEditingCourse(null);
          }}
        />
      )}

      {/* Lesson Management Modal */}
      {showLessonModal && selectedCourseId && (
        <LessonModal
          course={courses.find(c => c.id === selectedCourseId)!}
          onSave={(updatedCourse) => {
            const updated = courses.map(c => c.id === updatedCourse.id ? updatedCourse : c);
            saveCourses(updated);
          }}
          onClose={() => {
            setShowLessonModal(false);
            setSelectedCourseId(null);
          }}
        />
      )}
    </div>
  );
}

// Course Modal Component
function CourseModal({ course, onSave, onClose }: { 
  course: Course; 
  onSave: (course: Course) => void; 
  onClose: () => void;
}) {
  const [formData, setFormData] = useState(course);
  const [topicInput, setTopicInput] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  const addTopic = () => {
    if (topicInput.trim()) {
      setFormData({
        ...formData,
        topics: [...formData.topics, topicInput.trim()]
      });
      setTopicInput('');
    }
  };

  const removeTopic = (index: number) => {
    setFormData({
      ...formData,
      topics: formData.topics.filter((_, i) => i !== index)
    });
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6">
        <h2 className="text-2xl font-bold mb-4">
          {course.id ? 'Edit Course' : 'Add New Course'}
        </h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
              rows={3}
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Difficulty</label>
            <select
              value={formData.difficulty}
              onChange={(e) => setFormData({ ...formData, difficulty: e.target.value as any })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
            >
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Topics</label>
            <div className="flex space-x-2 mb-2">
              <input
                type="text"
                value={topicInput}
                onChange={(e) => setTopicInput(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addTopic())}
                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                placeholder="Add a topic"
              />
              <button
                type="button"
                onClick={addTopic}
                className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
              >
                Add
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {formData.topics.map((topic, index) => (
                <span
                  key={index}
                  className="px-3 py-1 bg-indigo-100 text-indigo-800 rounded-full text-sm flex items-center space-x-2"
                >
                  <span>{topic}</span>
                  <button
                    type="button"
                    onClick={() => removeTopic(index)}
                    className="text-indigo-600 hover:text-indigo-900"
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          </div>

          <div className="flex justify-end space-x-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
            >
              Save Course
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// Lesson Modal Component
function LessonModal({ course, onSave, onClose }: {
  course: Course;
  onSave: (course: Course) => void;
  onClose: () => void;
}) {
  const [lessons, setLessons] = useState(course.lessons);
  const [editingLesson, setEditingLesson] = useState<Lesson | null>(null);
  const [showLessonForm, setShowLessonForm] = useState(false);

  const handleSave = () => {
    onSave({
      ...course,
      lessons: lessons,
      lessonsCount: lessons.length
    });
    onClose();
  };

  const handleAddLesson = () => {
    setEditingLesson({
      id: Date.now(),
      title: '',
      duration: '',
      content: '',
      imageUrl: '',
      videoUrl: ''
    });
    setShowLessonForm(true);
  };

  const handleEditLesson = (lesson: Lesson) => {
    setEditingLesson(lesson);
    setShowLessonForm(true);
  };

  const handleDeleteLesson = (id: number) => {
    if (confirm('Delete this lesson?')) {
      setLessons(lessons.filter(l => l.id !== id));
    }
  };

  const handleSaveLesson = (lesson: Lesson) => {
    const existingIndex = lessons.findIndex(l => l.id === lesson.id);
    if (existingIndex >= 0) {
      const updated = [...lessons];
      updated[existingIndex] = lesson;
      setLessons(updated);
    } else {
      setLessons([...lessons, lesson]);
    }
    setShowLessonForm(false);
    setEditingLesson(null);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto p-6">
        <h2 className="text-2xl font-bold mb-4">Manage Lessons: {course.title}</h2>
        
        <button
          onClick={handleAddLesson}
          className="mb-4 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
        >
          + Add Lesson
        </button>

        <div className="space-y-3 mb-6">
          {lessons.map((lesson, index) => (
            <div key={lesson.id} className="border rounded-lg p-4 hover:bg-gray-50">
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <h3 className="font-bold text-gray-900">
                    Lesson {index + 1}: {lesson.title}
                  </h3>
                  <p className="text-sm text-gray-600">{lesson.duration}</p>
                  <p className="text-sm text-gray-500 mt-1">{lesson.content.substring(0, 100)}...</p>
                  <div className="flex space-x-2 mt-2">
                    {lesson.imageUrl && (
                      <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded text-xs flex items-center">
                        🖼️ Image
                      </span>
                    )}
                    {lesson.videoUrl && (
                      <span className="px-2 py-1 bg-purple-100 text-purple-700 rounded text-xs flex items-center">
                        🎥 Video
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex space-x-2">
                  <button
                    onClick={() => handleEditLesson(lesson)}
                    className="text-indigo-600 hover:text-indigo-900 text-sm"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDeleteLesson(lesson.id)}
                    className="text-red-600 hover:text-red-900 text-sm"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="flex justify-end space-x-3 pt-4 border-t">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
          >
            Save All Changes
          </button>
        </div>

        {/* Lesson Form Modal */}
        {showLessonForm && editingLesson && (
          <LessonForm
            lesson={editingLesson}
            onSave={handleSaveLesson}
            onClose={() => {
              setShowLessonForm(false);
              setEditingLesson(null);
            }}
          />
        )}
      </div>
    </div>
  );
}

// Lesson Form Component
function LessonForm({ lesson, onSave, onClose }: {
  lesson: Lesson;
  onSave: (lesson: Lesson) => void;
  onClose: () => void;
}) {
  const [formData, setFormData] = useState(lesson);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6">
        <h3 className="text-xl font-bold mb-4">
          {lesson.id ? 'Edit Lesson' : 'Add Lesson'}
        </h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Lesson Title</label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Duration</label>
            <input
              type="text"
              value={formData.duration}
              onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
              placeholder="e.g., 5 min"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Content</label>
            <textarea
              value={formData.content}
              onChange={(e) => setFormData({ ...formData, content: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
              rows={6}
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Image URL (optional)
            </label>
            <input
              type="url"
              value={formData.imageUrl || ''}
              onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
              placeholder="https://example.com/image.jpg"
            />
            <p className="text-xs text-gray-500 mt-1">
              Enter a direct URL to an image (JPG, PNG, GIF, etc.)
            </p>
            {formData.imageUrl && (
              <div className="mt-2">
                <img 
                  src={formData.imageUrl} 
                  alt="Preview" 
                  className="max-w-full h-32 object-cover rounded border"
                  onError={(e) => {
                    e.currentTarget.src = '';
                    e.currentTarget.style.display = 'none';
                  }}
                />
              </div>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Video URL (optional)
            </label>
            <input
              type="url"
              value={formData.videoUrl || ''}
              onChange={(e) => setFormData({ ...formData, videoUrl: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
              placeholder="https://www.youtube.com/watch?v=... or https://vimeo.com/..."
            />
            <p className="text-xs text-gray-500 mt-1">
              Supports YouTube, Vimeo, or direct video file URLs (.mp4, .webm, etc.)
            </p>
          </div>

          <div className="flex justify-end space-x-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
            >
              Save Lesson
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
