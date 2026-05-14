const fs = require('fs');
const https = require('https');

const showsFile = '../shows.json';
const shows = JSON.parse(fs.readFileSync(showsFile, 'utf-8'));

function fetchKitsuImage(title) {
    return new Promise((resolve) => {
        const url = `https://kitsu.io/api/edge/anime?filter[text]=${encodeURIComponent(title)}`;
        https.get(url, res => {
            let data = '';
            res.on('data', chunk => data += chunk);
            res.on('end', () => {
                try {
                    const parsed = JSON.parse(data);
                    if (parsed.data && parsed.data.length > 0) {
                        resolve(parsed.data[0].attributes.posterImage.original || parsed.data[0].attributes.posterImage.large);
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

const delay = ms => new Promise(r => setTimeout(r, ms));

async function updateImages() {
    console.log("Fetching bomb-proof images from Kitsu API...");
    for (let i = 0; i < shows.length; i++) {
        const imgUrl = await fetchKitsuImage(shows[i].title);
        if (imgUrl) {
            shows[i].image = imgUrl;
        } else {
            // Ultimate fallback
            shows[i].image = `https://placehold.co/400x600/1b1b22/6cf2ff?text=${encodeURIComponent(shows[i].title)}`;
        }
        await delay(100);
    }
    
    fs.writeFileSync(showsFile, JSON.stringify(shows, null, 2));
    console.log("Finished updating shows.json with Kitsu images!");
}

updateImages();
