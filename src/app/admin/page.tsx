'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

interface Lesson {
  id: number;
  title: string;
  duration: string;
  content: string;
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
          description: "Learn the basics of digital logic gates",
          difficulty: "Beginner",
          lessonsCount: 5,
          topics: ["AND Gate", "OR Gate", "NOT Gate", "Truth Tables", "Basic Circuits"],
          lessons: [
            { id: 1, title: "What are Logic Gates?", duration: "5 min", content: "Logic gates are the building blocks of digital circuits." },
            { id: 2, title: "The AND Gate", duration: "4 min", content: "An AND gate outputs 1 only when ALL inputs are 1." },
            { id: 3, title: "The OR Gate", duration: "4 min", content: "An OR gate outputs 1 when ANY input is 1." },
            { id: 4, title: "The NOT Gate", duration: "3 min", content: "A NOT gate inverts the input signal." },
            { id: 5, title: "Understanding Truth Tables", duration: "6 min", content: "Truth tables show all possible input/output combinations." }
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
              <p className="text-sm text-gray-600">Manage Courses & Content</p>
            </div>
            <div className="flex space-x-4">
              <button
                onClick={() => router.push('/learning')}
                className="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition-colors"
              >
                View as Student
              </button>
              <button
                onClick={handleLogout}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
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
      content: ''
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
                <div>
                  <h3 className="font-bold text-gray-900">
                    Lesson {index + 1}: {lesson.title}
                  </h3>
                  <p className="text-sm text-gray-600">{lesson.duration}</p>
                  <p className="text-sm text-gray-500 mt-1">{lesson.content.substring(0, 100)}...</p>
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
      <div className="bg-white rounded-lg max-w-2xl w-full p-6">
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
