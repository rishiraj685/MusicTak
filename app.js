const express = require('express');
const cors = require('cors');
const path = require('path');
const ytSearch = require('yt-search');

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname)));

function formatTrack(video, index = 0) {
    const gradients = [
        'from-purple-600 via-fuchsia-600 to-emerald-500',
        'from-pink-600 via-rose-500 to-purple-700',
        'from-emerald-500 via-teal-600 to-cyan-700',
        'from-indigo-600 via-blue-600 to-cyan-500',
        'from-amber-500 via-orange-600 to-rose-600',
        'from-violet-600 via-purple-600 to-indigo-700'
    ];

    return {
        id: index,
        videoId: video.videoId,
        title: video.title,
        artist: (video.author && video.author.name) || 'Unknown Artist',
        album: 'YouTube Music',
        genre: 'YouTube',
        durationSec: video.seconds || 0,
        durationStr: video.timestamp || '0:00',
        thumbnail: video.thumbnail || '',
        views: video.views || 0,
        gradient: gradients[index % gradients.length],
        icon: 'music',
        liked: false,
        url: video.url
    };
}

app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', service: 'SoundWave YouTube Backend' });
});

app.get('/api/search', async (req, res) => {
    try {
        const query = (req.query.q || '').trim();
        if (!query) {
            return res.status(400).json({ error: 'Query parameter "q" is required.' });
        }
        const result = await ytSearch(`${query} music audio`);
        const tracks = (result.videos || []).slice(0, 12).map(formatTrack);
        res.json({ query, count: tracks.length, tracks });
    } catch (error) {
        console.error('Search error:', error);
        res.status(500).json({ error: 'Failed to search YouTube.' });
    }
});

app.get('/api/recommendations', async (req, res) => {
    try {
        const seed = (req.query.q || 'lofi synthwave chill beats').trim();
        const result = await ytSearch(`${seed} playlist`);
        const tracks = (result.videos || []).slice(0, 12).map(formatTrack);
        res.json({ seed, count: tracks.length, tracks });
    } catch (error) {
        console.error('Recommendations error:', error);
        res.status(500).json({ error: 'Failed to fetch recommendations.' });
    }
});

app.get('/api/track/:videoId', async (req, res) => {
    try {
        const { videoId } = req.params;
        if (!videoId) {
            return res.status(400).json({ error: 'videoId parameter is required.' });
        }
        const video = await ytSearch({ videoId });
        if (!video) {
            return res.status(404).json({ error: 'Track not found.' });
        }
        res.json({ track: formatTrack(video, 0) });
    } catch (error) {
        console.error('Track lookup error:', error);
        res.status(500).json({ error: 'Failed to load track metadata.' });
    }
});

app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

module.exports = app;
