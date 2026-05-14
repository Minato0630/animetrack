const fs = require('fs');
const https = require('https');

const showsFile = '../shows.json';
const shows = JSON.parse(fs.readFileSync(showsFile, 'utf-8'));

const delay = ms => new Promise(resolve => setTimeout(resolve, ms));

function fetchAnimeData(title) {
    return new Promise((resolve, reject) => {
        const url = `https://api.jikan.moe/v4/anime?q=${encodeURIComponent(title)}&limit=1`;
        https.get(url, { headers: { 'User-Agent': 'AniTrack-App' } }, res => {
            let data = '';
            res.on('data', chunk => data += chunk);
            res.on('end', () => {
                try {
                    const parsed = JSON.parse(data);
                    if (parsed.data && parsed.data.length > 0) {
                        resolve(parsed.data[0].images.jpg.large_image_url || parsed.data[0].images.jpg.image_url);
                    } else {
                        resolve(null);
                    }
                } catch(e) {
                    resolve(null);
                }
            });
        }).on('error', () => resolve(null));
    });
}

async function updateImages() {
    console.log("Fetching correct images from Jikan API...");
    for (let i = 0; i < shows.length; i++) {
        console.log(`Fetching image for: ${shows[i].title}...`);
        const imgUrl = await fetchAnimeData(shows[i].title);
        if (imgUrl) {
            shows[i].image = imgUrl;
            console.log(`Success: ${imgUrl}`);
        } else {
            console.log(`Failed to fetch image for ${shows[i].title}. Keeping old image.`);
        }
        await delay(500); // Respect Jikan rate limit
    }
    
    fs.writeFileSync(showsFile, JSON.stringify(shows, null, 2));
    console.log("Updated shows.json with new images!");
}

updateImages();
