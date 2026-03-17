import React, { useState, useEffect, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { Mic, MicOff, Video, VideoOff, MessageSquare, Clock } from 'lucide-react';

const CandidateInterface = ({ socket, interviewData }) => {
  const { id } = useParams();
  const [isRecording, setIsRecording] = useState(false);
  const [currentQuestion, setCurrentQuestion] = useState('');
  const [transcript, setTranscript] = useState('');
  const [timeRemaining, setTimeRemaining] = useState(1800); // 30 minutes in seconds
  const mediaRecorderRef = useRef(null);
  const recognitionRef = useRef(null);
  const videoRef = useRef(null);
  const streamRef = useRef(null);

  useEffect(() => {
    // Initialize Web Speech API for real-time transcription
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = true;
      recognitionRef.current.interimResults = true;
      recognitionRef.current.lang = 'en-US';

      recognitionRef.current.onresult = (event) => {
        let finalTranscript = '';
        let interimTranscript = '';

        for (let i = event.resultIndex; i < event.results.length; i++) {
          const transcript = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            finalTranscript += transcript + ' ';
          } else {
            interimTranscript += transcript;
          }
        }

        setTranscript(prev => prev + finalTranscript);
        
        // Send to server for analysis
        if (finalTranscript) {
          socket.emit('speech-data', {
            interviewId: id,
            text: finalTranscript
          });
        }
      };

      recognitionRef.current.onerror = (event) => {
        console.error('Speech recognition error:', event.error);
      };
    }

    // Mock current question
    setCurrentQuestion('Tell me about yourself and your experience relevant to this position.');

    // Timer countdown
    const timer = setInterval(() => {
      setTimeRemaining(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    // Cleanup function
    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
      if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
        mediaRecorderRef.current.stop();
      }
      clearInterval(timer);
    };
  }, [id, socket]);

  const startRecording = async () => {
    try {
      // Check if we're on HTTPS or localhost (required for media access)
      if (window.location.protocol !== 'https:' && window.location.hostname !== 'localhost') {
        alert('Camera and microphone access require HTTPS or localhost. Please use https://localhost:3000 or run on localhost.');
        return;
      }
      
      console.log('Starting camera and microphone...');
      
      // Request microphone and camera access
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: true, 
        video: { 
          width: { ideal: 1280 },
          height: { ideal: 720 },
          facingMode: 'user'
        } 
      });
      
      console.log('Media stream obtained:', stream);
      streamRef.current = stream;
      
      // Set video stream to video element
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play().catch(err => console.error('Video play error:', err));
        videoRef.current.style.display = 'block';
        // Hide placeholder
        const placeholder = document.getElementById('videoPlaceholder');
        if (placeholder) {
          placeholder.style.display = 'none';
        }
      }
      
      // Start speech recognition
      if (recognitionRef.current) {
        recognitionRef.current.start();
        console.log('Speech recognition started');
      }

      // Start audio recording for analysis
      mediaRecorderRef.current = new MediaRecorder(stream);
      mediaRecorderRef.current.stream = stream;

      mediaRecorderRef.current.ondataavailable = (event) => {
        console.log('Audio data available for analysis');
      };

      mediaRecorderRef.current.start();
      setIsRecording(true);
      console.log('Recording started successfully');
      
    } catch (error) {
      console.error('Error accessing media devices:', error);
      let errorMessage = 'Unknown error occurred';
      
      if (error.name === 'NotAllowedError') {
        errorMessage = 'Camera and microphone access were denied. Please allow access in your browser settings and refresh the page.';
      } else if (error.name === 'NotFoundError') {
        errorMessage = 'No camera or microphone found. Please connect your devices and try again.';
      } else if (error.name === 'NotReadableError') {
        errorMessage = 'Camera or microphone is already in use by another application.';
      } else if (error.name === 'OverconstrainedError') {
        errorMessage = 'Camera does not meet the required constraints.';
      } else {
        errorMessage = `Error: ${error.message}`;
      }
      
      alert(errorMessage);
    }
  };

  const stopRecording = () => {
    console.log('Stopping recording...');
    
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      console.log('Speech recognition stopped');
    }
    
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      mediaRecorderRef.current.stop();
      console.log('Media recorder stopped');
    }
    
    // Stop all media tracks
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => {
        track.stop();
        console.log('Media track stopped:', track.kind);
      });
      streamRef.current = null;
    }
    
    // Hide video
    if (videoRef.current) {
      videoRef.current.srcObject = null;
      videoRef.current.style.display = 'none';
    }
    // Show placeholder
    const placeholder = document.getElementById('videoPlaceholder');
    if (placeholder) {
      placeholder.style.display = 'block';
    }
    
    setIsRecording(false);
    console.log('Recording stopped completely');
  };

  const formatTime = (seconds) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    
    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${minutes}:${secs.toString().padStart(2, '0')}`;
  };

  const getTimerColor = () => {
    if (timeRemaining < 300) return 'text-red-600'; // Less than 5 minutes
    if (timeRemaining < 600) return 'text-yellow-600'; // Less than 10 minutes
    return 'text-gray-700';
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="bg-white rounded-xl shadow-lg overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white p-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold">AI Interview Session</h1>
              <p className="text-blue-100 mt-1">Stay calm and speak clearly</p>
            </div>
            <div className="text-right">
              <div className={`text-3xl font-bold ${getTimerColor()}`}>
                {formatTime(timeRemaining)}
              </div>
              <p className="text-sm text-blue-100">Time Remaining</p>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="p-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Video Feed */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-3">Your Video Feed</h3>
              <div className="aspect-video bg-gray-900 rounded-lg flex items-center justify-center relative">
                <video
                  ref={videoRef}
                  autoPlay
                  muted
                  playsInline
                  className="w-full h-full rounded-lg object-cover"
                  style={{ display: 'none' }}
                />
                <div id="videoPlaceholder" className="text-center">
                  <div className="w-20 h-20 bg-gray-700 rounded-full flex items-center justify-center mx-auto mb-3">
                    <svg className="w-12 h-12 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                  </div>
                  <p className="text-gray-400">Camera preview</p>
                  <p className="text-xs text-gray-500 mt-2">Click microphone to enable camera & mic</p>
                </div>
                
                {/* Recording Indicator */}
                {isRecording && (
                  <div className="absolute top-4 left-4 flex items-center space-x-2 bg-red-600 text-white px-3 py-1 rounded-full">
                    <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
                    <span className="text-sm font-medium">Recording</span>
                  </div>
                )}
              </div>

              {/* Media Controls */}
              <div className="flex justify-center space-x-4 mt-4">
                <button
                  onClick={isRecording ? stopRecording : startRecording}
                  className={`p-4 rounded-full transition-all transform hover:scale-105 ${
                    isRecording 
                      ? 'bg-red-500 hover:bg-red-600 text-white' 
                      : 'bg-gray-200 hover:bg-gray-300 text-gray-700'
                  }`}
                >
                  {isRecording ? <MicOff className="w-6 h-6" /> : <Mic className="w-6 h-6" />}
                </button>
                <button className="p-4 bg-gray-200 hover:bg-gray-300 rounded-full text-gray-700 transition-all transform hover:scale-105">
                  <Video className="w-6 h-6" />
                </button>
              </div>
            </div>

            {/* Question Panel */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-3">Current Question</h3>
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="flex items-start space-x-3">
                  <div className="flex-shrink-0 w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm font-bold">
                    Q
                  </div>
                  <p className="text-gray-800 leading-relaxed">
                    {currentQuestion}
                  </p>
                </div>
              </div>

              {/* Tips */}
              <div className="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                <h4 className="font-medium text-yellow-800 mb-2">💡 Interview Tips:</h4>
                <ul className="text-sm text-yellow-700 space-y-1">
                  <li>• Speak clearly and at a moderate pace</li>
                  <li>• Use specific examples from your experience</li>
                  <li>• Take a moment to think before answering</li>
                  <li>• Maintain eye contact with the camera</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Live Transcription */}
          <div className="mt-6">
            <div className="flex justify-between items-center mb-3">
              <h3 className="text-lg font-semibold text-gray-900">Live Transcription</h3>
              <MessageSquare className="w-5 h-5 text-gray-500" />
            </div>
            <div className="bg-gray-50 rounded-lg p-4 h-40 overflow-y-auto">
              <p className="text-gray-700 whitespace-pre-wrap">
                {transcript || 'Your speech will be transcribed here in real-time...'}
              </p>
            </div>
          </div>

          {/* Status Bar */}
          <div className="mt-6 grid grid-cols-3 gap-4">
            <div className="text-center p-3 bg-gray-50 rounded-lg">
              <div className={`w-3 h-3 rounded-full mx-auto mb-2 ${isRecording ? 'bg-green-500 animate-pulse' : 'bg-gray-300'}`}></div>
              <p className="text-sm font-medium text-gray-700">Microphone</p>
              <p className="text-xs text-gray-500">{isRecording ? 'Active' : 'Inactive'}</p>
            </div>
            <div className="text-center p-3 bg-gray-50 rounded-lg">
              <div className="w-3 h-3 bg-gray-300 rounded-full mx-auto mb-2"></div>
              <p className="text-sm font-medium text-gray-700">Camera</p>
              <p className="text-xs text-gray-500">Ready</p>
            </div>
            <div className="text-center p-3 bg-gray-50 rounded-lg">
              <div className="w-3 h-3 bg-green-500 rounded-full mx-auto mb-2 animate-pulse"></div>
              <p className="text-sm font-medium text-gray-700">AI Analysis</p>
              <p className="text-xs text-gray-500">Active</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CandidateInterface;
