'use client';

import React, { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';

interface Lesson {
  id: number;
  title: string;
  duration: string;
  content: string;
  completed: boolean;
  imageUrl?: string;
  videoUrl?: string;
}

interface CourseData {
  id: number;
  title: string;
  description: string;
  difficulty: string;
  lessons: Lesson[];
}

export default function CoursePage() {
  const router = useRouter();
  const params = useParams();
  const courseId = parseInt(params.id as string);
  
  const [selectedLesson, setSelectedLesson] = useState<number>(1);
  const [completedLessons, setCompletedLessons] = useState<Set<number>>(new Set());
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    // Check if user is admin
    const userStr = localStorage.getItem('user');
    if (userStr) {
      const user = JSON.parse(userStr);
      setIsAdmin(user.isAdmin || false);
    }
  }, []);

  // Load courses from admin storage or use defaults
  const getDefaultCourses = (): Record<number, CourseData> => ({
    1: {
      id: 1,
      title: "Introduction to Logic Gates",
      description: "Learn the basics of digital logic gates",
      difficulty: "Beginner",
      lessons: [
        { id: 1, title: "What are Logic Gates?", duration: "5 min", completed: false, content: "Logic gates are the building blocks of digital circuits. They perform basic logical operations on binary inputs (0s and 1s) to produce a single binary output." },
        { id: 2, title: "The AND Gate", duration: "4 min", completed: false, content: "An AND gate outputs 1 (HIGH) only when ALL inputs are 1. Otherwise, it outputs 0 (LOW). Think of it like a series circuit - all switches must be ON for current to flow." },
        { id: 3, title: "The OR Gate", duration: "4 min", completed: false, content: "An OR gate outputs 1 (HIGH) when ANY input is 1. It only outputs 0 when ALL inputs are 0. Think of it like parallel switches - any switch ON allows current to flow." },
        { id: 4, title: "The NOT Gate", duration: "3 min", completed: false, content: "A NOT gate (inverter) has only one input and outputs the opposite. If input is 1, output is 0, and vice versa. It flips the signal." },
        { id: 5, title: "Understanding Truth Tables", duration: "6 min", completed: false, content: "Truth tables show all possible input combinations and their corresponding outputs. They help us understand and verify gate behavior systematically." }
      ]
    },
    2: {
      id: 2,
      title: "Building Your First Circuit",
      description: "Create simple circuits using basic gates",
      difficulty: "Beginner",
      lessons: [
        { id: 1, title: "Planning Your Circuit", duration: "5 min", completed: false, content: "Before building, plan your circuit. Identify inputs, outputs, and the logic needed. Draw a simple diagram showing gate connections." },
        { id: 2, title: "Placing Gates on Canvas", duration: "4 min", completed: false, content: "Drag gates from the toolbar onto the workspace. Position them logically - inputs on the left, outputs on the right. Leave space for connections." },
        { id: 3, title: "Making Connections", duration: "5 min", completed: false, content: "Connect gates by clicking output pins and dragging to input pins. Green wires indicate HIGH (1), red indicates LOW (0). Connections update in real-time." },
        { id: 4, title: "Testing and Debugging", duration: "6 min", completed: false, content: "Toggle input switches and observe LED outputs. Check if the circuit behaves as expected. Use truth tables to verify correctness." }
      ]
    },
    3: {
      id: 3,
      title: "Understanding NAND and NOR Gates",
      description: "Explore universal gates",
      difficulty: "Intermediate",
      lessons: [
        { id: 1, title: "The NAND Gate", duration: "5 min", completed: false, content: "NAND (NOT-AND) outputs 0 only when ALL inputs are 1. It's the inverse of AND. NAND is a universal gate - you can build any logic circuit using only NAND gates." },
        { id: 2, title: "The NOR Gate", duration: "5 min", completed: false, content: "NOR (NOT-OR) outputs 1 only when ALL inputs are 0. It's the inverse of OR. Like NAND, NOR is also a universal gate." },
        { id: 3, title: "Why Universal Gates Matter", duration: "6 min", completed: false, content: "Universal gates can implement any Boolean function. This simplifies circuit design and manufacturing - you only need one type of gate." },
        { id: 4, title: "Building AND from NAND", duration: "5 min", completed: false, content: "Connect NAND output to a NOT gate (or another NAND with both inputs tied together) to create an AND gate. Practice this construction." },
        { id: 5, title: "Building OR from NAND", duration: "5 min", completed: false, content: "Invert all inputs to a NAND gate to create an OR gate. Use NOT gates on each input, then feed to NAND." },
        { id: 6, title: "Practical Applications", duration: "7 min", completed: false, content: "NAND and NOR gates are widely used in real circuits due to their simplicity and versatility. They're easier and cheaper to manufacture." }
      ]
    },
    4: {
      id: 4,
      title: "XOR and XNOR Gates",
      description: "Master exclusive gates",
      difficulty: "Intermediate",
      lessons: [
        { id: 1, title: "The XOR Gate", duration: "5 min", completed: false, content: "XOR (Exclusive OR) outputs 1 when inputs are DIFFERENT. If both inputs are the same (both 0 or both 1), output is 0." },
        { id: 2, title: "The XNOR Gate", duration: "5 min", completed: false, content: "XNOR (Exclusive NOR) outputs 1 when inputs are the SAME. It's the inverse of XOR and acts as an equality checker." },
        { id: 3, title: "Building a Parity Checker", duration: "7 min", completed: false, content: "Use XOR gates to detect if the number of 1s in a binary sequence is odd (parity = 1) or even (parity = 0). Used for error detection." },
        { id: 4, title: "Building a Comparator", duration: "6 min", completed: false, content: "Use XNOR gates to compare binary numbers. If all bits are equal, output is 1. Combine multiple XNOR outputs with AND gates." },
        { id: 5, title: "XOR Applications", duration: "7 min", completed: false, content: "XOR is used in adders, encryption, and error correction. It's fundamental to many digital systems and arithmetic operations." }
      ]
    },
    5: {
      id: 5,
      title: "Building Complex Circuits",
      description: "Combine gates for advanced circuits",
      difficulty: "Advanced",
      lessons: [
        { id: 1, title: "Half Adder Circuit", duration: "8 min", completed: false, content: "A half adder adds two single bits and produces a sum and carry. Use XOR for sum (A⊕B) and AND for carry (A•B)." },
        { id: 2, title: "Full Adder Circuit", duration: "10 min", completed: false, content: "A full adder adds three bits (A, B, carry-in). Chain two half adders and an OR gate. This is the foundation of multi-bit adders." },
        { id: 3, title: "4-bit Ripple Carry Adder", duration: "12 min", completed: false, content: "Chain four full adders to add two 4-bit numbers. Carry ripples from LSB to MSB. Build and test this circuit." },
        { id: 4, title: "2-to-1 Multiplexer", duration: "8 min", completed: false, content: "A multiplexer selects one of multiple inputs based on select lines. Use AND, OR, and NOT gates to route the selected input to output." },
        { id: 5, title: "4-to-1 Multiplexer", duration: "10 min", completed: false, content: "Expand to 4 inputs with 2 select lines. Use additional gates to decode select signals and route the chosen input." },
        { id: 6, title: "1-to-4 Demultiplexer", duration: "8 min", completed: false, content: "A demultiplexer routes one input to one of multiple outputs based on select lines. The inverse of a multiplexer." },
        { id: 7, title: "2-to-4 Decoder", duration: "8 min", completed: false, content: "A decoder converts binary input to one-hot output. With 2 inputs, activate exactly one of 4 outputs. Used in memory addressing." },
        { id: 8, title: "4-to-2 Encoder", duration: "8 min", completed: false, content: "An encoder is the inverse of decoder. Converts one-hot input (one active line) to binary output. Used in keyboards and priority encoding." }
      ]
    },
    6: {
      id: 6,
      title: "Sequential Logic Circuits",
      description: "Introduction to memory and state machines",
      difficulty: "Advanced",
      lessons: [
        { id: 1, title: "Introduction to Sequential Logic", duration: "7 min", completed: false, content: "Unlike combinational circuits, sequential circuits have memory. Their outputs depend on both current inputs and previous states." },
        { id: 2, title: "SR Latch", duration: "8 min", completed: false, content: "The simplest memory element. Uses two NOR or NAND gates cross-coupled. Set and Reset inputs control the stored bit." },
        { id: 3, title: "D Latch", duration: "8 min", completed: false, content: "A D latch stores the input value when enabled. Uses a data input and enable signal. Prevents invalid states of SR latch." },
        { id: 4, title: "D Flip-Flop", duration: "9 min", completed: false, content: "Edge-triggered memory element. Updates output only on clock edge (rising or falling). More reliable than latches for synchronous systems." },
        { id: 5, title: "JK Flip-Flop", duration: "9 min", completed: false, content: "A versatile flip-flop that can set, reset, toggle, or hold. No invalid states. Can be built from SR flip-flop with feedback." },
        { id: 6, title: "Building a Counter", duration: "12 min", completed: false, content: "Chain flip-flops to create binary counters. Each flip-flop divides frequency by 2. Build a 4-bit counter that counts 0-15." },
        { id: 7, title: "State Machines", duration: "14 min", completed: false, content: "Design circuits that transition between states based on inputs. Use flip-flops for state storage and combinational logic for next state and outputs." }
      ]
    }
  });

  const loadCourses = (): Record<number, CourseData> => {
    const saved = localStorage.getItem('admin_courses');
    if (saved) {
      const adminCourses = JSON.parse(saved);
      const coursesMap: Record<number, CourseData> = {};
      adminCourses.forEach((course: any) => {
        coursesMap[course.id] = course;
      });
      return coursesMap;
    }
    return getDefaultCourses();
  };

  const courses = loadCourses();
  const currentCourse = courses[courseId];

  useEffect(() => {
    // Load progress from localStorage
    const saved = localStorage.getItem(`course_${courseId}_progress`);
    if (saved) {
      setCompletedLessons(new Set(JSON.parse(saved)));
    }
  }, [courseId]);

  const handleLessonComplete = () => {
    const newCompleted = new Set(completedLessons);
    newCompleted.add(selectedLesson);
    setCompletedLessons(newCompleted);
    localStorage.setItem(`course_${courseId}_progress`, JSON.stringify([...newCompleted]));
    
    // Move to next lesson if available
    if (selectedLesson < currentCourse.lessons.length) {
      setSelectedLesson(selectedLesson + 1);
    }
  };

  if (!currentCourse) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Course not found</h1>
          <Link href="/learning" className="text-indigo-600 hover:underline">
            Back to Learning Center
          </Link>
        </div>
      </div>
    );
  }

  const progress = (completedLessons.size / currentCourse.lessons.length) * 100;
  const currentLessonData = currentCourse.lessons[selectedLesson - 1];

  // Convert YouTube/Vimeo URLs to embeddable format
  const getEmbedUrl = (url: string): string | null => {
    if (!url) return null;
    
    // YouTube
    const youtubeMatch = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&\s]+)/);
    if (youtubeMatch) {
      return `https://www.youtube.com/embed/${youtubeMatch[1]}`;
    }
    
    // Vimeo
    const vimeoMatch = url.match(/vimeo\.com\/(\d+)/);
    if (vimeoMatch) {
      return `https://player.vimeo.com/video/${vimeoMatch[1]}`;
    }
    
    // Direct video file
    if (url.match(/\.(mp4|webm|ogg)$/i)) {
      return url;
    }
    
    return null;
  };

  const embedUrl = currentLessonData?.videoUrl ? getEmbedUrl(currentLessonData.videoUrl) : null;
  const isDirectVideo = embedUrl && embedUrl.match(/\.(mp4|webm|ogg)$/i);

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => router.push('/learning')}
                className="text-gray-600 hover:text-gray-800"
              >
                ← Back to Courses
              </button>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">{currentCourse.title}</h1>
                <p className="text-sm text-gray-600">{currentCourse.difficulty} Level</p>
              </div>
            </div>
            <Link
              href="/editor"
              className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
            >
              Practice in Sandbox
            </Link>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Progress Bar */}
        <div className="mb-8 bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-700">Course Progress</span>
            <span className="text-sm font-medium text-gray-700">
              {completedLessons.size} of {currentCourse.lessons.length} lessons completed
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-3">
            <div 
              className="bg-indigo-600 h-3 rounded-full transition-all duration-500" 
              style={{ width: `${progress}%` }}
            ></div>
          </div>
        </div>

        <div className="grid grid-cols-12 gap-6">
          {/* Lesson List Sidebar */}
          <div className="col-span-12 lg:col-span-4">
            <div className="bg-white rounded-lg shadow-md p-6 sticky top-8">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Lessons</h3>
              <div className="space-y-2">
                {currentCourse.lessons.map((lesson) => (
                  <button
                    key={lesson.id}
                    onClick={() => setSelectedLesson(lesson.id)}
                    className={`w-full text-left p-3 rounded-lg transition-all ${
                      selectedLesson === lesson.id
                        ? 'bg-indigo-600 text-white'
                        : completedLessons.has(lesson.id)
                        ? 'bg-green-50 text-green-800 hover:bg-green-100'
                        : 'bg-gray-50 text-gray-800 hover:bg-gray-100'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        {completedLessons.has(lesson.id) && (
                          <span className="text-green-600">✓</span>
                        )}
                        <span className="font-medium">Lesson {lesson.id}</span>
                      </div>
                      <span className="text-xs opacity-75">{lesson.duration}</span>
                    </div>
                    <p className="text-sm mt-1 opacity-90">{lesson.title}</p>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Lesson Content */}
          <div className="col-span-12 lg:col-span-8">
            <div className="bg-white rounded-lg shadow-md p-8">
              <div className="mb-6">
                <div className="flex items-center justify-between mb-2">
                  <h2 className="text-3xl font-bold text-gray-900">
                    {currentLessonData.title}
                  </h2>
                  {completedLessons.has(selectedLesson) && (
                    <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-medium">
                      Completed ✓
                    </span>
                  )}
                </div>
                <p className="text-gray-600">Lesson {selectedLesson} • {currentLessonData.duration}</p>
              </div>

              <div className="prose max-w-none mb-8">
                <div className="text-gray-700 text-lg leading-relaxed bg-gray-50 p-6 rounded-lg">
                  {currentLessonData.content}
                </div>
                
                {/* Image Display */}
                {currentLessonData.imageUrl && (
                  <div className="mt-6">
                    <img 
                      src={currentLessonData.imageUrl} 
                      alt={currentLessonData.title}
                      className="w-full rounded-lg shadow-md"
                      onError={(e) => {
                        e.currentTarget.style.display = 'none';
                      }}
                    />
                  </div>
                )}

                {/* Video Display */}
                {embedUrl && (
                  <div className="mt-6">
                    {isDirectVideo ? (
                      <video 
                        controls 
                        className="w-full rounded-lg shadow-md"
                        src={embedUrl}
                      >
                        Your browser does not support the video tag.
                      </video>
                    ) : (
                      <div className="relative" style={{ paddingBottom: '56.25%', height: 0 }}>
                        <iframe
                          src={embedUrl}
                          className="absolute top-0 left-0 w-full h-full rounded-lg shadow-md"
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                          allowFullScreen
                        ></iframe>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Try it in Sandbox */}
              <div className="bg-purple-50 border-2 border-purple-200 rounded-lg p-6 mb-6">
                <h3 className="text-lg font-bold text-purple-900 mb-2">🧪 Practice Time!</h3>
                <p className="text-purple-800 mb-4">
                  Open the sandbox to practice building circuits with what you've learned in this lesson.
                </p>
                <Link
                  href={`/editor?courseId=${courseId}&lessonId=${selectedLesson}`}
                  className="inline-block px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors font-medium"
                >
                  Open Sandbox →
                </Link>
              </div>

              {/* Navigation Buttons */}
              <div className="flex items-center justify-between pt-6 border-t">
                <button
                  onClick={() => setSelectedLesson(Math.max(1, selectedLesson - 1))}
                  disabled={selectedLesson === 1}
                  className="px-6 py-3 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium"
                >
                  ← Previous
                </button>

                <div className="flex space-x-3">
                  {!completedLessons.has(selectedLesson) && (
                    <button
                      onClick={handleLessonComplete}
                      className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium"
                    >
                      Mark Complete ✓
                    </button>
                  )}
                  <button
                    onClick={() => setSelectedLesson(Math.min(currentCourse.lessons.length, selectedLesson + 1))}
                    disabled={selectedLesson === currentCourse.lessons.length}
                    className="px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium"
                  >
                    Next →
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
