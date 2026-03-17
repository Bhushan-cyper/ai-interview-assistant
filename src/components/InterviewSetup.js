import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Mic, Users, Briefcase, Clock } from 'lucide-react';

const InterviewSetup = ({ socket, setCurrentInterview }) => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    candidateName: '',
    position: 'software-developer',
    experience: 'entry-level',
    duration: 30
  });
  const [questions, setQuestions] = useState([]);
  const [isGenerating, setIsGenerating] = useState(false);

  const positions = [
    { value: 'software-developer', label: 'Software Developer' },
    { value: 'data-analyst', label: 'Data Analyst' },
    { value: 'product-manager', label: 'Product Manager' },
    { value: 'ui-designer', label: 'UI/UX Designer' },
    { value: 'marketing', label: 'Marketing Specialist' }
  ];

  const experienceLevels = [
    { value: 'entry-level', label: 'Entry Level (0-2 years)' },
    { value: 'mid-level', label: 'Mid Level (2-5 years)' },
    { value: 'senior-level', label: 'Senior Level (5+ years)' }
  ];

  const generateQuestions = async () => {
    setIsGenerating(true);
    try {
      const response = await fetch('http://localhost:5000/api/generate-questions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          position: formData.position,
          experience: formData.experience
        })
      });
      
      const data = await response.json();
      setQuestions(data.questions);
    } catch (error) {
      console.error('Error generating questions:', error);
      // Fallback questions
      setQuestions([
        'Tell me about yourself and your experience.',
        'Why are you interested in this position?',
        'Describe a challenging project you worked on.',
        'How do you handle tight deadlines?',
        'What are your career goals?'
      ]);
    } finally {
      setIsGenerating(false);
    }
  };

  const startInterview = () => {
    const interviewId = `interview-${Date.now()}`;
    const interview = {
      id: interviewId,
      ...formData,
      questions,
      startTime: new Date()
    };
    
    setCurrentInterview(interview);
    socket.emit('join-interview', interviewId);
    
    // Navigate to interviewer dashboard
    navigate(`/interview/${interviewId}`);
    
    // Also open candidate interface in new window for testing
    setTimeout(() => {
      window.open(`/candidate/${interviewId}`, '_blank');
    }, 1000);
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="bg-white rounded-xl shadow-lg p-8">
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-2">Setup Interview Session</h2>
          <p className="text-gray-600">Configure your AI-powered interview session</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Users className="inline w-4 h-4 mr-1" />
              Candidate Name
            </label>
            <input
              type="text"
              value={formData.candidateName}
              onChange={(e) => setFormData({...formData, candidateName: e.target.value})}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Enter candidate name"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Briefcase className="inline w-4 h-4 mr-1" />
              Position
            </label>
            <select
              value={formData.position}
              onChange={(e) => setFormData({...formData, position: e.target.value})}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              {positions.map(pos => (
                <option key={pos.value} value={pos.value}>{pos.label}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Experience Level
            </label>
            <select
              value={formData.experience}
              onChange={(e) => setFormData({...formData, experience: e.target.value})}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              {experienceLevels.map(level => (
                <option key={level.value} value={level.value}>{level.label}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Clock className="inline w-4 h-4 mr-1" />
              Duration (minutes)
            </label>
            <select
              value={formData.duration}
              onChange={(e) => setFormData({...formData, duration: parseInt(e.target.value)})}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value={15}>15 minutes</option>
              <option value={30}>30 minutes</option>
              <option value={45}>45 minutes</option>
              <option value={60}>60 minutes</option>
            </select>
          </div>
        </div>

        <div className="mb-8">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Interview Questions</h3>
            <button
              onClick={generateQuestions}
              disabled={isGenerating || !formData.position}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 transition-colors"
            >
              {isGenerating ? 'Generating...' : 'Generate AI Questions'}
            </button>
          </div>
          
          {questions.length > 0 && (
            <div className="space-y-3">
              {questions.map((question, index) => (
                <div key={index} className="flex items-start space-x-3 p-3 bg-gray-50 rounded-lg">
                  <span className="flex-shrink-0 w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-xs font-medium">
                    {index + 1}
                  </span>
                  <p className="text-gray-700">{question}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="flex justify-between items-center">
          <div className="flex items-center space-x-2 text-sm text-gray-600">
            <Mic className="w-4 h-4" />
            <span>Microphone and camera will be enabled</span>
          </div>
          
          <button
            onClick={startInterview}
            disabled={!formData.candidateName || questions.length === 0}
            className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:bg-gray-400 transition-colors font-medium"
          >
            Start Interview Session
          </button>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-lg p-4 text-center">
          <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-2">
            <Mic className="w-6 h-6 text-blue-600" />
          </div>
          <h4 className="font-semibold text-gray-900">Voice Analysis</h4>
          <p className="text-sm text-gray-600 mt-1">Real-time speech pattern analysis</p>
        </div>
        
        <div className="bg-white rounded-lg p-4 text-center">
          <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-2">
            <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
          </div>
          <h4 className="font-semibold text-gray-900">Smart Scoring</h4>
          <p className="text-sm text-gray-600 mt-1">AI-powered candidate evaluation</p>
        </div>
        
        <div className="bg-white rounded-lg p-4 text-center">
          <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-2">
            <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
            </svg>
          </div>
          <h4 className="font-semibold text-gray-900">Live Analytics</h4>
          <p className="text-sm text-gray-600 mt-1">Real-time performance metrics</p>
        </div>
      </div>

      <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <div>
            <h4 className="font-semibold text-blue-900">Test Your Camera & Microphone</h4>
            <p className="text-blue-700 text-sm">Before starting an interview, test your media devices to ensure they work properly.</p>
          </div>
        </div>
        <button
          onClick={() => window.location.href = '/test-media'}
          className="mt-3 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          Test Camera & Microphone
        </button>
        <button
          onClick={() => window.location.href = '/debug-camera'}
          className="mt-2 px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors"
        >
          Advanced Debug
        </button>
      </div>
    </div>
  );
};

export default InterviewSetup;
