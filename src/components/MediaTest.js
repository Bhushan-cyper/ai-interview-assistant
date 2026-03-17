import React, { useState, useRef, useEffect } from 'react';
import { Mic, MicOff, Video, VideoOff, Camera } from 'lucide-react';

const MediaTest = () => {
  const [isRecording, setIsRecording] = useState(false);
  const [videoEnabled, setVideoEnabled] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [error, setError] = useState('');
  const [devices, setDevices] = useState({ video: [], audio: [] });
  
  const videoRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const recognitionRef = useRef(null);
  const streamRef = useRef(null);

  useEffect(() => {
    // Check available devices
    navigator.mediaDevices.enumerateDevices()
      .then(deviceInfos => {
        const videos = deviceInfos.filter(device => device.kind === 'videoinput');
        const audios = deviceInfos.filter(device => device.kind === 'audioinput');
        setDevices({ video: videos, audio: audios });
        console.log('Available devices:', { videos: videos.length, audios: audios.length });
      })
      .catch(err => console.error('Error enumerating devices:', err));

    // Initialize speech recognition
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = true;
      recognitionRef.current.interimResults = true;
      recognitionRef.current.lang = 'en-US';

      recognitionRef.current.onresult = (event) => {
        let finalTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript + ' ';
          }
        }
        if (finalTranscript) {
          setTranscript(prev => prev + finalTranscript);
        }
      };

      recognitionRef.current.onerror = (event) => {
        console.error('Speech recognition error:', event.error);
        setError(`Speech recognition error: ${event.error}`);
      };
    } else {
      setError('Speech recognition not supported in this browser');
    }
  }, []);

  const startMedia = async () => {
    try {
      setError('');
      
      // Check if we're on HTTPS or localhost
      if (window.location.protocol !== 'https:' && window.location.hostname !== 'localhost') {
        setError('Camera and microphone access require HTTPS or localhost');
        return;
      }
      
      console.log('Requesting media access...');
      
      // Request camera and microphone
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: true, 
        video: { 
          width: { ideal: 1280 },
          height: { ideal: 720 }
        } 
      });
      
      streamRef.current = stream;
      console.log('Media access granted!');
      
      // Set video stream
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
        setVideoEnabled(true);
      }
      
      // Start speech recognition
      if (recognitionRef.current) {
        recognitionRef.current.start();
        console.log('Speech recognition started');
      }
      
      // Start recording
      mediaRecorderRef.current = new MediaRecorder(stream);
      mediaRecorderRef.current.start();
      setIsRecording(true);
      
    } catch (err) {
      console.error('Error accessing media:', err);
      let errorMessage = 'Unknown error';
      
      if (err.name === 'NotAllowedError') {
        errorMessage = 'Camera/microphone access denied. Please allow permissions in your browser.';
      } else if (err.name === 'NotFoundError') {
        errorMessage = 'No camera or microphone found. Please connect devices.';
      } else if (err.name === 'NotReadableError') {
        errorMessage = 'Camera/microphone is already in use by another application.';
      } else if (err.name === 'OverconstrainedError') {
        errorMessage = 'Camera does not meet the required constraints.';
      } else {
        errorMessage = `Error: ${err.message}`;
      }
      
      setError(errorMessage);
    }
  };

  const stopMedia = () => {
    try {
      // Stop speech recognition
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      
      // Stop media recorder
      if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
        mediaRecorderRef.current.stop();
      }
      
      // Stop media tracks
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
      
      // Clear video
      if (videoRef.current) {
        videoRef.current.srcObject = null;
        setVideoEnabled(false);
      }
      
      setIsRecording(false);
      console.log('Media stopped');
      
    } catch (err) {
      console.error('Error stopping media:', err);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="bg-white rounded-xl shadow-lg p-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">🎥 Camera & Microphone Test</h1>
        <p className="text-gray-600 mb-6">Test your camera and microphone functionality</p>
        
        {/* Device Info */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          <div className="bg-blue-50 p-4 rounded-lg">
            <h3 className="font-semibold text-blue-900">📹 Cameras Found</h3>
            <p className="text-2xl font-bold text-blue-600">{devices.video.length}</p>
          </div>
          <div className="bg-green-50 p-4 rounded-lg">
            <h3 className="font-semibold text-green-900">🎤 Microphones Found</h3>
            <p className="text-2xl font-bold text-green-600">{devices.audio.length}</p>
          </div>
        </div>

        {/* Error Display */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-lg mb-6">
            <p className="font-semibold">⚠️ {error}</p>
          </div>
        )}

        {/* Video Preview */}
        <div className="mb-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-3">Camera Preview</h3>
          <div className="aspect-video bg-gray-900 rounded-lg flex items-center justify-center relative overflow-hidden">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="w-full h-full object-cover"
              style={{ display: videoEnabled ? 'block' : 'none' }}
            />
            {!videoEnabled && (
              <div className="text-center">
                <Camera className="w-16 h-16 text-gray-600 mx-auto mb-3" />
                <p className="text-gray-400">Camera preview will appear here</p>
              </div>
            )}
            
            {isRecording && (
              <div className="absolute top-4 left-4 flex items-center space-x-2 bg-red-600 text-white px-3 py-1 rounded-full">
                <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
                <span className="text-sm font-medium">Recording</span>
              </div>
            )}
          </div>
        </div>

        {/* Controls */}
        <div className="flex justify-center space-x-4 mb-6">
          <button
            onClick={isRecording ? stopMedia : startMedia}
            className={`px-6 py-3 rounded-lg font-medium transition-all transform hover:scale-105 ${
              isRecording 
                ? 'bg-red-600 hover:bg-red-700 text-white' 
                : 'bg-green-600 hover:bg-green-700 text-white'
            }`}
          >
            {isRecording ? (
              <>
                <MicOff className="inline w-5 h-5 mr-2" />
                Stop Recording
              </>
            ) : (
              <>
                <Mic className="inline w-5 h-5 mr-2" />
                Start Camera & Microphone
              </>
            )}
          </button>
        </div>

        {/* Speech Transcription */}
        <div className="mb-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-3">🎤 Speech Transcription</h3>
          <div className="bg-gray-50 rounded-lg p-4 h-32 overflow-y-auto">
            <p className="text-gray-700 whitespace-pre-wrap">
              {transcript || 'Start speaking to see transcription...'}
            </p>
          </div>
        </div>

        {/* Status */}
        <div className="grid grid-cols-3 gap-4">
          <div className="text-center p-3 bg-gray-50 rounded-lg">
            <div className={`w-3 h-3 rounded-full mx-auto mb-2 ${isRecording ? 'bg-green-500 animate-pulse' : 'bg-gray-300'}`}></div>
            <p className="text-sm font-medium text-gray-700">Microphone</p>
            <p className="text-xs text-gray-500">{isRecording ? 'Recording' : 'Inactive'}</p>
          </div>
          <div className="text-center p-3 bg-gray-50 rounded-lg">
            <div className={`w-3 h-3 rounded-full mx-auto mb-2 ${videoEnabled ? 'bg-green-500 animate-pulse' : 'bg-gray-300'}`}></div>
            <p className="text-sm font-medium text-gray-700">Camera</p>
            <p className="text-xs text-gray-500">{videoEnabled ? 'Active' : 'Inactive'}</p>
          </div>
          <div className="text-center p-3 bg-gray-50 rounded-lg">
            <div className="w-3 h-3 bg-blue-500 rounded-full mx-auto mb-2 animate-pulse"></div>
            <p className="text-sm font-medium text-gray-700">Speech Recognition</p>
            <p className="text-xs text-gray-500">Ready</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MediaTest;
