import React, { useState, useEffect, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { Mic, MicOff, Video, VideoOff, MessageSquare, BarChart3, Clock, User } from 'lucide-react';

const InterviewDashboard = ({ socket, interviewData, currentInterview }) => {
  const { id } = useParams();
  const [isRecording, setIsRecording] = useState(false);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [notes, setNotes] = useState('');
  const [scores, setScores] = useState({
    confidence: 0.5,
    clarity: 0.5,
    relevance: 0.5,
    overall: 0.5
  });
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);

  useEffect(() => {
    if (currentInterview) {
      setScores(interviewData.analysis);
    }
  }, [interviewData, currentInterview]);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorderRef.current = new MediaRecorder(stream);
      audioChunksRef.current = [];

      mediaRecorderRef.current.ondataavailable = (event) => {
        audioChunksRef.current.push(event.data);
      };

      mediaRecorderRef.current.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/wav' });
        processAudioData(audioBlob);
      };

      mediaRecorderRef.current.start();
      setIsRecording(true);
      
      // Simulate real-time transcription with mock data
      const mockTranscriptions = [
        'I have extensive experience in full-stack development',
        'I worked on several projects using React and Node.js',
        'I am passionate about learning new technologies',
        'I believe in collaborative teamwork and communication'
      ];
      
      let index = 0;
      const interval = setInterval(() => {
        if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording' && index < mockTranscriptions.length) {
          const mockText = mockTranscriptions[index];
          socket.emit('speech-data', {
            interviewId: id,
            text: mockText
          });
          index++;
        } else {
          clearInterval(interval);
        }
      }, 4000);
      
    } catch (error) {
      console.error('Error accessing microphone:', error);
      alert('Please allow microphone access for interview analysis.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const processAudioData = async (audioBlob) => {
    // In production, send to speech-to-text API
    console.log('Processing audio data...');
  };

  const generateMockTranscription = () => {
    const phrases = [
      'I believe I have strong problem-solving skills',
      'In my previous experience I worked with similar technologies',
      'I am confident in my ability to contribute to the team',
      'I enjoy learning new programming languages',
      'I think collaboration is very important in development'
    ];
    return phrases[Math.floor(Math.random() * phrases.length)];
  };

  const nextQuestion = () => {
    if (currentQuestionIndex < (currentInterview?.questions?.length - 1)) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    }
  };

  const previousQuestion = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1);
    }
  };

  const saveInterview = async () => {
    try {
      const interviewData = {
        candidateName: currentInterview.candidateName,
        position: currentInterview.position,
        startTime: currentInterview.startTime,
        endTime: new Date(),
        questions: currentInterview.questions,
        answers: ['Mock answer 1', 'Mock answer 2'], // In production, get actual answers
        scores: scores,
        transcription: interviewData.transcription,
        sentiment: interviewData.analysis.sentiment
      };

      const response = await fetch('http://localhost:5000/api/save-interview', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(interviewData)
      });

      if (response.ok) {
        alert('Interview saved successfully!');
      }
    } catch (error) {
      console.error('Error saving interview:', error);
    }
  };

  if (!currentInterview) {
    return <div className="text-center py-8">Loading interview...</div>;
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Main Interview Area */}
      <div className="lg:col-span-2 space-y-6">
        {/* Video Feed */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-xl font-semibold text-gray-900">Candidate Feed</h3>
            <div className="flex space-x-2">
              <button
                onClick={isRecording ? stopRecording : startRecording}
                className={`p-3 rounded-full transition-colors ${
                  isRecording 
                    ? 'bg-red-500 hover:bg-red-600 text-white' 
                    : 'bg-gray-200 hover:bg-gray-300 text-gray-700'
                }`}
              >
                {isRecording ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
              </button>
              <button className="p-3 bg-gray-200 hover:bg-gray-300 rounded-full text-gray-700">
                <Video className="w-5 h-5" />
              </button>
            </div>
          </div>
          
          <div className="aspect-video bg-gray-900 rounded-lg flex items-center justify-center">
            <div className="text-center">
              <User className="w-16 h-16 text-gray-600 mx-auto mb-2" />
              <p className="text-gray-400">Camera feed would appear here</p>
            </div>
          </div>
        </div>

        {/* Current Question */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-xl font-semibold text-gray-900">Current Question</h3>
            <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium">
              Question {currentQuestionIndex + 1} of {currentInterview.questions.length}
            </span>
          </div>
          
          <div className="mb-6">
            <p className="text-lg text-gray-800 leading-relaxed">
              {currentInterview.questions[currentQuestionIndex]}
            </p>
          </div>

          <div className="flex justify-between">
            <button
              onClick={previousQuestion}
              disabled={currentQuestionIndex === 0}
              className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 disabled:bg-gray-100 disabled:text-gray-400 transition-colors"
            >
              Previous Question
            </button>
            <button
              onClick={nextQuestion}
              disabled={currentQuestionIndex === currentInterview.questions.length - 1}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 transition-colors"
            >
              Next Question
            </button>
          </div>
        </div>

        {/* Live Transcription */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-xl font-semibold text-gray-900">Live Transcription</h3>
            <MessageSquare className="w-5 h-5 text-gray-500" />
          </div>
          
          <div className="bg-gray-50 rounded-lg p-4 h-40 overflow-y-auto">
            <p className="text-gray-700 whitespace-pre-wrap">
              {interviewData.transcription || 'Transcription will appear here...'}
            </p>
          </div>
        </div>
      </div>

      {/* Sidebar */}
      <div className="space-y-6">
        {/* Real-time Analytics */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-xl font-semibold text-gray-900">Live Analytics</h3>
            <BarChart3 className="w-5 h-5 text-gray-500" />
          </div>
          
          <div className="space-y-4">
            <div>
              <div className="flex justify-between items-center mb-1">
                <span className="text-sm font-medium text-gray-700">Confidence</span>
                <span className="text-sm text-gray-600">{Math.round(scores.confidence * 100)}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-green-500 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${scores.confidence * 100}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center mb-1">
                <span className="text-sm font-medium text-gray-700">Clarity</span>
                <span className="text-sm text-gray-600">{Math.round(scores.clarity * 100)}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-blue-500 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${scores.clarity * 100}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center mb-1">
                <span className="text-sm font-medium text-gray-700">Sentiment</span>
                <span className="text-sm text-gray-600">{Math.round(interviewData.analysis.sentiment * 100)}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-purple-500 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${interviewData.analysis.sentiment * 100}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Interview Timer */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-xl font-semibold text-gray-900">Session Info</h3>
            <Clock className="w-5 h-5 text-gray-500" />
          </div>
          
          <div className="space-y-3">
            <div>
              <p className="text-sm text-gray-600">Candidate</p>
              <p className="font-medium text-gray-900">{currentInterview.candidateName}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Position</p>
              <p className="font-medium text-gray-900">{currentInterview.position}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Duration</p>
              <p className="font-medium text-gray-900">{currentInterview.duration} minutes</p>
            </div>
          </div>
        </div>

        {/* Notes */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h3 className="text-xl font-semibold text-gray-900 mb-4">Interview Notes</h3>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="w-full h-32 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
            placeholder="Add your notes about the candidate..."
          />
        </div>

        {/* Actions */}
        <div className="space-y-3">
          <button
            onClick={saveInterview}
            className="w-full px-4 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium"
          >
            Save Interview
          </button>
          <button className="w-full px-4 py-3 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors font-medium">
            End Interview
          </button>
        </div>
      </div>
    </div>
  );
};

export default InterviewDashboard;
