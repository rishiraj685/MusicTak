require('dotenv').config();
const http = require('http');
const app = require('./app');

const PORT = process.env.PORT || 3000;
const server = http.createServer(app);

server.listen(PORT, () => {
    console.log(`SoundWave server running at http://localhost:${PORT}`);
    console.log(`API Health Check: http://localhost:${PORT}/api/health`);
    console.log(`Recommendations:  http://localhost:${PORT}/api/recommendations?q=lofi+beats`);
});

server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
        console.error(`Port ${PORT} is already in use. Set a different PORT in .env.`);
    } else {
        console.error('Server error:', err);
    }
    process.exit(1);
});
