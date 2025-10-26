'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

interface Course {
  id: number;
  title: string;
  description: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  lessonsCount: number;
  topics: string[];
}

export default function LearningPage() {
  const router = useRouter();
  const [courses, setCourses] = useState<Course[]>([]);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    // Check if user is admin
    const userStr = localStorage.getItem('user');
    if (userStr) {
      const user = JSON.parse(userStr);
      setIsAdmin(user.isAdmin || false);
    }

    // Load courses from admin storage or use defaults
    const savedCourses = localStorage.getItem('admin_courses');
    if (savedCourses) {
      const adminCourses = JSON.parse(savedCourses);
      setCourses(adminCourses.map((c: any) => ({
        id: c.id,
        title: c.title,
        description: c.description,
        difficulty: c.difficulty,
        lessonsCount: c.lessons?.length || c.lessonsCount || 0,
        topics: c.topics
      })));
    } else {
      // Use default courses
      setCourses([
        {
          id: 1,
          title: "Introduction to Logic Gates",
          description: "Learn the basics of digital logic gates including AND, OR, and NOT gates. Understand how binary inputs produce outputs.",
          difficulty: "Beginner",
          lessonsCount: 5,
          topics: ["AND Gate", "OR Gate", "NOT Gate", "Truth Tables", "Basic Circuits"]
        },
        {
          id: 2,
          title: "Building Your First Circuit",
          description: "Create simple circuits using basic gates. Learn how to connect gates, test your circuits, and understand signal flow.",
          difficulty: "Beginner",
          lessonsCount: 4,
          topics: ["Circuit Planning", "Gate Placement", "Connections", "Testing", "Debugging"]
        },
        {
          id: 3,
          title: "Understanding NAND and NOR Gates",
          description: "Explore universal gates and how they can be used to build any logic circuit. Master the concept of gate equivalence.",
          difficulty: "Intermediate",
          lessonsCount: 6,
          topics: ["NAND Gate", "NOR Gate", "Universal Gates", "Gate Equivalence", "Circuit Minimization"]
        },
        {
          id: 4,
          title: "XOR and XNOR Gates",
          description: "Master exclusive gates and their applications in digital circuits. Build parity checkers and comparators.",
          difficulty: "Intermediate",
          lessonsCount: 5,
          topics: ["XOR Gate", "XNOR Gate", "Parity Checkers", "Comparators", "Error Detection"]
        },
        {
          id: 5,
          title: "Building Adder Circuits",
          description: "Learn to build half adders, full adders, and multi-bit addition circuits for binary arithmetic.",
          difficulty: "Advanced",
          lessonsCount: 6,
          topics: ["Half Adder", "Full Adder", "Ripple Carry Adder", "Binary Addition", "Carry Propagation"]
        },
        {
          id: 6,
          title: "Multiplexers and Demultiplexers",
          description: "Master data routing circuits - the building blocks of computer systems and communication.",
          difficulty: "Advanced",
          lessonsCount: 7,
          topics: ["Multiplexer", "Demultiplexer", "Data Selection", "Signal Routing", "Bus Systems"]
        },
        {
          id: 7,
          title: "Encoders and Decoders",
          description: "Learn binary encoding and decoding - essential for memory addressing and display systems.",
          difficulty: "Advanced",
          lessonsCount: 6,
          topics: ["Binary Encoder", "Priority Encoder", "Binary Decoder", "BCD Decoder", "7-Segment Display"]
        },
        {
          id: 8,
          title: "Sequential Logic - Latches and Flip-Flops",
          description: "Introduction to memory elements and sequential circuit design with latches and flip-flops.",
          difficulty: "Advanced",
          lessonsCount: 8,
          topics: ["SR Latch", "D Latch", "D Flip-Flop", "JK Flip-Flop", "Clock Signals", "Edge Triggering"]
        },
        {
          id: 9,
          title: "Counters and Registers",
          description: "Build counting circuits and data storage systems using flip-flops and sequential logic.",
          difficulty: "Advanced",
          lessonsCount: 7,
          topics: ["Binary Counter", "Ripple Counter", "Synchronous Counter", "Shift Register", "Ring Counter"]
        },
        {
          id: 10,
          title: "State Machines and Control Logic",
          description: "Design finite state machines for complex digital systems and control applications.",
          difficulty: "Advanced",
          lessonsCount: 6,
          topics: ["FSM Design", "State Diagrams", "State Tables", "Moore Machines", "Mealy Machines", "Control Systems"]
        }
      ]);
    }
  }, []);

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'Beginner':
        return 'bg-green-100 text-green-800';
      case 'Intermediate':
        return 'bg-yellow-100 text-yellow-800';
      case 'Advanced':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => router.push(isAdmin ? '/admin' : '/dashboard')}
                className="text-gray-600 hover:text-gray-800"
              >
                ← Back
              </button>
              <h1 className="text-2xl font-bold text-gray-900">Learning Center</h1>
            </div>
            <Link
              href="/editor"
              className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
            >
              Open Sandbox
            </Link>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold text-gray-900 mb-4">Master Digital Logic</h2>
          <p className="text-xl text-gray-600">Choose a course to start learning</p>
        </div>

        {/* Courses Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {courses.map((course) => (
            <div
              key={course.id}
              className="bg-white rounded-xl shadow-md p-6 cursor-pointer transform transition-all hover:scale-105 hover:shadow-xl border-2 border-transparent hover:border-indigo-500"
              onClick={() => router.push(`/learning/course/${course.id}`)}
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center space-x-2">
                  <span className="text-2xl font-bold text-indigo-600">#{course.id}</span>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${getDifficultyColor(course.difficulty)}`}>
                    {course.difficulty}
                  </span>
                </div>
                <span className="text-sm text-gray-500">{course.lessonsCount} lessons</span>
              </div>

              <h3 className="text-xl font-bold text-gray-900 mb-2">{course.title}</h3>
              <p className="text-gray-600 text-sm mb-4">{course.description}</p>

              <div className="mb-4">
                <h4 className="text-xs font-semibold text-gray-700 mb-2">Topics Covered:</h4>
                <div className="flex flex-wrap gap-2">
                  {course.topics.map((topic, index) => (
                    <span
                      key={index}
                      className="px-2 py-1 bg-indigo-50 text-indigo-700 rounded text-xs"
                    >
                      {topic}
                    </span>
                  ))}
                </div>
              </div>

              <button className="w-full bg-indigo-600 text-white py-2 rounded-lg hover:bg-indigo-700 transition-colors font-medium">
                Start Course →
              </button>
            </div>
          ))}
        </div>

        {/* Quick Tips Section */}
        <div className="mt-12 bg-white rounded-xl shadow-md p-8">
          <h3 className="text-2xl font-bold text-gray-900 mb-6">💡 Quick Tips</h3>
          <div className="grid md:grid-cols-2 gap-6">
            <div className="flex items-start">
              <div className="flex-shrink-0 w-8 h-8 bg-green-100 rounded-full flex items-center justify-center mr-4">
                <span className="text-green-600 font-bold">1</span>
              </div>
              <div>
                <h4 className="font-bold text-gray-900 mb-2">Start with the Basics</h4>
                <p className="text-gray-600 text-sm">Begin with simple gates before moving to complex circuits</p>
              </div>
            </div>
            <div className="flex items-start">
              <div className="flex-shrink-0 w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center mr-4">
                <span className="text-blue-600 font-bold">2</span>
              </div>
              <div>
                <h4 className="font-bold text-gray-900 mb-2">Practice Regularly</h4>
                <p className="text-gray-600 text-sm">Use the sandbox to experiment with what you've learned</p>
              </div>
            </div>
            <div className="flex items-start">
              <div className="flex-shrink-0 w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center mr-4">
                <span className="text-purple-600 font-bold">3</span>
              </div>
              <div>
                <h4 className="font-bold text-gray-900 mb-2">Understand Truth Tables</h4>
                <p className="text-gray-600 text-sm">Master truth tables to predict circuit behavior</p>
              </div>
            </div>
            <div className="flex items-start">
              <div className="flex-shrink-0 w-8 h-8 bg-yellow-100 rounded-full flex items-center justify-center mr-4">
                <span className="text-yellow-600 font-bold">4</span>
              </div>
              <div>
                <h4 className="font-bold text-gray-900 mb-2">Test Your Circuits</h4>
                <p className="text-gray-600 text-sm">Always verify your designs with real-time simulation</p>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
