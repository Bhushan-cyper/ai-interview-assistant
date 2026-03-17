const https = require('https');
const fs = require('fs');
const express = require('express');
const { createServer } = require('http');
const socketIo = require('socket.io');
const cors = require('cors');
require('dotenv').config();

const app = express();
const server = createServer(app);
const io = socketIo(server, {
  cors: {
    origin: ["http://localhost:3000", "https://localhost:3000"],
    methods: ["GET", "POST"]
  }
});

// Middleware
app.use(cors());
app.use(express.json());

// Socket.IO connection handling
io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  socket.on('join-interview', (interviewId) => {
    socket.join(interviewId);
    console.log(`User joined interview: ${interviewId}`);
  });

  socket.on('speech-data', (data) => {
    socket.to(data.interviewId).emit('transcription', data.text);
    
    const analysis = analyzeSpeech(data.text);
    socket.to(data.interviewId).emit('analysis-update', analysis);
  });

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });
});

function analyzeSpeech(text) {
  const positiveWords = ['good', 'great', 'excellent', 'confident', 'sure', 'definitely', 'experience', 'passionate'];
  const negativeWords = ['bad', 'difficult', 'unsure', 'maybe', 'confused', 'struggle'];
  
  let sentiment = 0.5;
  let confidence = 0.5;
  
  const words = text.toLowerCase().split(' ');
  
  words.forEach(word => {
    if (positiveWords.includes(word)) {
      sentiment += 0.1;
      confidence += 0.05;
    }
    if (negativeWords.includes(word)) {
      sentiment -= 0.1;
      confidence -= 0.05;
    }
  });
  
  const clarity = text.length > 10 ? 0.7 : 0.4;
  
  return {
    sentiment: Math.max(0, Math.min(1, sentiment)),
    confidence: Math.max(0, Math.min(1, confidence)),
    clarity: clarity,
    timestamp: new Date()
  };
}

// API Routes
app.post('/api/generate-questions', async (req, res) => {
  try {
    const { position, experience } = req.body;
    const questions = generateQuestionsForPosition(position, experience);
    res.json({ questions });
  } catch (error) {
    console.error('Error generating questions:', error);
    res.status(500).json({ error: 'Failed to generate questions' });
  }
});

function generateQuestionsForPosition(position, experience) {
  const questionBank = {
    'software-developer': [
      'Tell me about your experience with programming languages.',
      'Describe a challenging technical problem you solved.',
      'How do you approach debugging complex code?',
      'What programming projects are you most proud of?',
      'How do you stay updated with new technologies?'
    ],
    'data-analyst': [
      'What data analysis tools are you proficient with?',
      'Describe a data analysis project you worked on.',
      'How do you handle missing or incomplete data?',
      'What statistical methods do you commonly use?',
      'How do you present your findings to non-technical stakeholders?'
    ],
    'general': [
      'Tell me about yourself.',
      'Why are you interested in this position?',
      'What are your strengths and weaknesses?',
      'How do you handle pressure and deadlines?',
      'Where do you see yourself in 5 years?'
    ]
  };
  
  return questionBank[position] || questionBank['general'];
}

app.post('/api/save-interview', async (req, res) => {
  try {
    console.log('Saving interview data:', req.body);
    res.json({ success: true, interviewId: Date.now() });
  } catch (error) {
    console.error('Error saving interview:', error);
    res.status(500).json({ error: 'Failed to save interview' });
  }
});

app.get('/api/interviews', async (req, res) => {
  try {
    res.json([]);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch interviews' });
  }
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`For camera/microphone access, use: https://localhost:${PORT}`);
});
