const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3001;

const ARTICLES_FILE      = path.join(__dirname, 'data/articles.json');
const SITE_CONTENT_FILE  = path.join(__dirname, 'data/site-content.json');
const EDITIONS_FILE      = path.join(__dirname, 'data/editions.json');
const PODCASTS_FILE      = path.join(__dirname, 'data/podcasts.json');
const REGIONS_FILE       = path.join(__dirname, 'data/regions.json');
const RESEARCH_FILE      = path.join(__dirname, 'data/researchPapers.json');

// Root serves reader — must be before static middleware to override index.html
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'reader.html'));
});

// Serve static files (css, js, images) from public/
app.use(express.static(path.join(__dirname, 'public')));

// Public articles API — published only, no auth
app.get('/api/articles/public', (req, res) => {
  try {
    const articles = JSON.parse(fs.readFileSync(ARTICLES_FILE, 'utf8'));
    res.json(articles.filter(a => a.status === 'published'));
  } catch (e) {
    res.status(500).json({ error: 'Could not load articles.' });
  }
});

// Public site content API
app.get('/api/site-content/public', (req, res) => {
  try { res.json(JSON.parse(fs.readFileSync(SITE_CONTENT_FILE, 'utf8'))); }
  catch (e) { res.status(500).json({ error: 'Could not load site content.' }); }
});

// Public editions
app.get('/api/editions/public', (req, res) => {
  try {
    const editions = JSON.parse(fs.readFileSync(EDITIONS_FILE, 'utf8')).filter(e => e.status === 'published');
    const articles = JSON.parse(fs.readFileSync(ARTICLES_FILE, 'utf8'));
    res.json(editions.map(e => ({ ...e, articles: (e.articleIds || []).map(id => articles.find(a => a.id === id)).filter(Boolean) })));
  } catch (e) { res.status(500).json({ error: 'Could not load editions.' }); }
});

// Public podcasts
app.get('/api/podcasts/public', (req, res) => {
  try { res.json(JSON.parse(fs.readFileSync(PODCASTS_FILE, 'utf8')).filter(p => p.status === 'published')); }
  catch (e) { res.status(500).json({ error: 'Could not load podcasts.' }); }
});

// Public research papers
app.get('/api/research-papers/public', (req, res) => {
  try { res.json(JSON.parse(fs.readFileSync(RESEARCH_FILE, 'utf8')).filter(p => p.status === 'published')); }
  catch (e) { res.status(500).json({ error: 'Could not load research papers.' }); }
});

// Public regions
app.get('/api/regions/public', (req, res) => {
  try {
    const regions = JSON.parse(fs.readFileSync(REGIONS_FILE, 'utf8'));
    const articles = JSON.parse(fs.readFileSync(ARTICLES_FILE, 'utf8')).filter(a => a.status === 'published');
    res.json(regions.map(r => ({ ...r, count: articles.filter(a => a.region === r.id).length, articles: articles.filter(a => a.region === r.id).slice(0, 4) })).filter(r => r.count > 0));
  } catch (e) { res.status(500).json({ error: 'Could not load regions.' }); }
});

// All routes serve reader.html
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'reader.html'));
});

app.listen(PORT, () => {
  console.log(`\n  GYEJ Reader Server`);
  console.log(`  Running at: http://localhost:${PORT}\n`);
  console.log(`  Public journal — no auth required\n`);
});
