import React, { useState, useRef, useEffect } from 'react';
import { Camera, Mic, AlertCircle, CheckCircle } from 'lucide-react';

const CameraDebug = () => {
  const [devices, setDevices] = useState({ video: [], audio: [] });
  const [stream, setStream] = useState(null);
  const [error, setError] = useState('');
  const [logs, setLogs] = useState([]);
  const videoRef = useRef(null);

  const addLog = (message) => {
    setLogs(prev => [...prev, `${new Date().toLocaleTimeString()}: ${message}`]);
  };

  useEffect(() => {
    checkDevices();
    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  const checkDevices = async () => {
    try {
      addLog('Checking available devices...');
      const deviceList = await navigator.mediaDevices.enumerateDevices();
      const videoDevices = deviceList.filter(device => device.kind === 'videoinput');
      const audioDevices = deviceList.filter(device => device.kind === 'audioinput');
      
      setDevices({ video: videoDevices, audio: audioDevices });
      addLog(`Found ${videoDevices.length} cameras and ${audioDevices.length} microphones`);
      
      videoDevices.forEach((device, index) => {
        addLog(`Camera ${index + 1}: ${device.label || 'Unknown'}`);
      });
      
      audioDevices.forEach((device, index) => {
        addLog(`Microphone ${index + 1}: ${device.label || 'Unknown'}`);
      });
      
    } catch (error) {
      addLog(`Error checking devices: ${error.message}`);
      setError(error.message);
    }
  };

  const testCamera = async () => {
    try {
      setError('');
      addLog('Requesting camera access...');
      
      const constraints = {
        video: {
          width: { ideal: 1280 },
          height: { ideal: 720 },
          facingMode: 'user'
        },
        audio: false
      };
      
      const mediaStream = await navigator.mediaDevices.getUserMedia(constraints);
      addLog('Camera access granted!');
      addLog(`Stream active: ${mediaStream.active}`);
      addLog(`Video tracks: ${mediaStream.getVideoTracks().length}`);
      
      setStream(mediaStream);
      
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
        addLog('Video stream attached to element');
      }
      
      const videoTrack = mediaStream.getVideoTracks()[0];
      if (videoTrack) {
        const settings = videoTrack.getSettings();
        addLog(`Video settings: ${settings.width}x${settings.height}, ${settings.frameRate}fps`);
      }
      
    } catch (error) {
      addLog(`Camera error: ${error.name} - ${error.message}`);
      setError(`${error.name}: ${error.message}`);
    }
  };

  const testMicrophone = async () => {
    try {
      setError('');
      addLog('Requesting microphone access...');
      
      const constraints = {
        video: false,
        audio: true
      };
      
      const mediaStream = await navigator.mediaDevices.getUserMedia(constraints);
      addLog('Microphone access granted!');
      addLog(`Audio tracks: ${mediaStream.getAudioTracks().length}`);
      
      const audioTrack = mediaStream.getAudioTracks()[0];
      if (audioTrack) {
        const settings = audioTrack.getSettings();
        addLog(`Audio settings: ${settings.sampleRate}Hz, ${settings.channelCount} channels`);
      }
      
      // Stop microphone stream immediately (we just wanted to test access)
      mediaStream.getTracks().forEach(track => track.stop());
      addLog('Microphone test completed');
      
    } catch (error) {
      addLog(`Microphone error: ${error.name} - ${error.message}`);
      setError(`${error.name}: ${error.message}`);
    }
  };

  const testBoth = async () => {
    try {
      setError('');
      addLog('Requesting camera AND microphone access...');
      
      const constraints = {
        video: {
          width: { ideal: 1280 },
          height: { ideal: 720 },
          facingMode: 'user'
        },
        audio: true
      };
      
      const mediaStream = await navigator.mediaDevices.getUserMedia(constraints);
      addLog('Both devices access granted!');
      addLog(`Video tracks: ${mediaStream.getVideoTracks().length}`);
      addLog(`Audio tracks: ${mediaStream.getAudioTracks().length}`);
      
      setStream(mediaStream);
      
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
        addLog('Video stream attached to element');
      }
      
    } catch (error) {
      addLog(`Combined error: ${error.name} - ${error.message}`);
      setError(`${error.name}: ${error.message}`);
    }
  };

  const stopStream = () => {
    if (stream) {
      stream.getTracks().forEach(track => {
        addLog(`Stopping ${track.kind} track`);
        track.stop();
      });
      setStream(null);
      if (videoRef.current) {
        videoRef.current.srcObject = null;
      }
      addLog('All streams stopped');
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="bg-white rounded-xl shadow-lg p-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">🔍 Camera & Microphone Debug</h1>
        <p className="text-gray-600 mb-6">Advanced debugging for media devices</p>

        {/* Device Summary */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          <div className="bg-blue-50 p-4 rounded-lg">
            <div className="flex items-center space-x-2">
              <Camera className="w-5 h-5 text-blue-600" />
              <h3 className="font-semibold text-blue-900">Cameras</h3>
            </div>
            <p className="text-2xl font-bold text-blue-600">{devices.video.length}</p>
          </div>
          <div className="bg-green-50 p-4 rounded-lg">
            <div className="flex items-center space-x-2">
              <Mic className="w-5 h-5 text-green-600" />
              <h3 className="font-semibold text-green-900">Microphones</h3>
            </div>
            <p className="text-2xl font-bold text-green-600">{devices.audio.length}</p>
          </div>
        </div>

        {/* Error Display */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-lg mb-6">
            <div className="flex items-center space-x-2">
              <AlertCircle className="w-5 h-5" />
              <p className="font-semibold">{error}</p>
            </div>
          </div>
        )}

        {/* Video Preview */}
        <div className="mb-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-3">Video Preview</h3>
          <div className="aspect-video bg-gray-900 rounded-lg flex items-center justify-center overflow-hidden">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="w-full h-full object-cover"
            />
            {!stream && (
              <div className="text-center">
                <Camera className="w-16 h-16 text-gray-600 mx-auto mb-3" />
                <p className="text-gray-400">Camera preview will appear here</p>
              </div>
            )}
          </div>
        </div>

        {/* Test Controls */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <button
            onClick={testCamera}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Test Camera
          </button>
          <button
            onClick={testMicrophone}
            className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
          >
            Test Microphone
          </button>
          <button
            onClick={testBoth}
            className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
          >
            Test Both
          </button>
          <button
            onClick={stopStream}
            disabled={!stream}
            className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:bg-gray-400 transition-colors"
          >
            Stop Stream
          </button>
        </div>

        {/* Debug Logs */}
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-3">Debug Logs</h3>
          <div className="bg-gray-900 text-green-400 rounded-lg p-4 h-64 overflow-y-auto font-mono text-sm">
            {logs.length === 0 ? (
              <p className="text-gray-500">No logs yet. Click a test button to start debugging.</p>
            ) : (
              logs.map((log, index) => (
                <div key={index} className="mb-1">
                  {log}
                </div>
              ))
            )}
          </div>
        </div>

        {/* Browser Info */}
        <div className="mt-6 bg-gray-50 p-4 rounded-lg">
          <h3 className="font-semibold text-gray-900 mb-2">Browser Information</h3>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="font-medium">User Agent:</span>
              <p className="text-gray-600 break-all">{navigator.userAgent}</p>
            </div>
            <div>
              <span className="font-medium">Protocol:</span>
              <p className="text-gray-600">{window.location.protocol}</p>
            </div>
            <div>
              <span className="font-medium">Hostname:</span>
              <p className="text-gray-600">{window.location.hostname}</p>
            </div>
            <div>
              <span className="font-medium">Secure Context:</span>
              <p className="text-gray-600">{window.isSecureContext ? 'Yes' : 'No'}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CameraDebug;
