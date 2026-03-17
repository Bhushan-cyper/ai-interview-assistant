import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import io from 'socket.io-client';
import InterviewDashboard from './components/InterviewDashboard';
import CandidateInterface from './components/CandidateInterface';
import InterviewSetup from './components/InterviewSetup';
import MediaTest from './components/MediaTest';
import CameraDebug from './components/CameraDebug';
import './App.css';

const socket = io('http://localhost:5000');

function App() {
  const [currentInterview, setCurrentInterview] = useState(null);
  const [interviewData, setInterviewData] = useState({
    transcription: '',
    analysis: {
      sentiment: 0.5,
      confidence: 0.5,
      clarity: 0.5
    }
  });

  useEffect(() => {
    socket.on('transcription', (text) => {
      setInterviewData(prev => ({
        ...prev,
        transcription: prev.transcription + ' ' + text
      }));
    });

    socket.on('analysis-update', (analysis) => {
      setInterviewData(prev => ({
        ...prev,
        analysis: analysis
      }));
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  return (
    <Router>
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
        <header className="bg-white shadow-sm border-b border-gray-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center py-4">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
                <h1 className="text-2xl font-bold text-gray-900">AI Interview Assistant</h1>
              </div>
              <div className="flex items-center space-x-2">
                <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-medium">
                  Live
                </span>
              </div>
            </div>
          </div>
        </header>

        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Routes>
            <Route 
              path="/" 
              element={<InterviewSetup socket={socket} setCurrentInterview={setCurrentInterview} />} 
            />
            <Route 
              path="/test-media" 
              element={<MediaTest />} 
            />
            <Route 
              path="/debug-camera" 
              element={<CameraDebug />} 
            />
            <Route 
              path="/interview/:id" 
              element={
                <InterviewDashboard 
                  socket={socket} 
                  interviewData={interviewData}
                  currentInterview={currentInterview}
                />
              } 
            />
            <Route 
              path="/candidate/:id" 
              element={
                <CandidateInterface 
                  socket={socket}
                  interviewData={interviewData}
                />
              } 
            />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
