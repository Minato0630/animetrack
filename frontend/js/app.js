const API = window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1" || window.location.protocol === "file:" ? "http://localhost:5000/api" : "/api";

/* ---------------- AUTH ---------------- */

function checkAuth(){

const token = localStorage.getItem("token")

if(!token){
window.location.href="login.html"
}

}

/* ---------------- NAVBAR ---------------- */

function loadNavbar() {
    const token = localStorage.getItem("token");
    const userEmail = localStorage.getItem("userEmail");
    const area = document.getElementById("authArea");
    const navUl = document.querySelector(".navbar ul");

    if(navUl) {
        let navLinks = `
            <li><a href="home.html">Home</a></li>
            ${userEmail === 'admin@gmail.com' ? '<li><a href="dashboard.html">Dashboard</a></li>' : ''}
            <li><a href="watchlist.html">Watchlist</a></li>
            <li><a href="clubs.html">Clubs</a></li>
            <li><a href="analytics.html">Analytics</a></li>
            <li><a href="profile.html">Profile</a></li>
            <button onclick="toggleTheme()" class="theme-toggle">Theme</button>
        `;
        navUl.innerHTML = navLinks;
    }

    if(!area) return;
    if(token) {
        let username = localStorage.getItem("userName");
        if (!username || username === "undefined") {
            username = userEmail ? userEmail.split('@')[0] : 'User';
        }
        area.innerHTML = `<span style="margin-right: 15px; color: var(--text-main); font-weight: 500;">${username}</span> <button onclick="logout()" class="btn-outline">Logout</button>`;
    } else {
        area.innerHTML = `<button onclick="window.location.href='login.html'" class="btn-outline">Login</button> <button onclick="window.location.href='signup.html'" class="btn-primary" style="margin-left: 10px;">Register</button>`;
    }
}

/* ---------------- LOGIN ---------------- */

async function login(){

const email=document.getElementById("email").value
const password=document.getElementById("password").value

const res=await fetch(API+"/auth/login",{

method:"POST",
headers:{
"Content-Type":"application/json"
},

body:JSON.stringify({email,password})

})

const data=await res.json()

if(data.token){

localStorage.setItem("token",data.token)
localStorage.setItem("userEmail",email)
if (data.name) localStorage.setItem("userName", data.name);

window.location.href="home.html"

}else{
alert("Invalid login")
}

}

async function signup(){

const name = document.getElementById("name").value
const email = document.getElementById("email").value
const password = document.getElementById("password").value

if(!name || !email || !password){

alert("Fill all fields")
return

}

const res = await fetch(API + "/auth/register",{

method:"POST",

headers:{
"Content-Type":"application/json"
},

body:JSON.stringify({
name,
email,
password
})

})

const data = await res.json()

alert(data.msg)

window.location.href="login.html"

}

/* ---------------- LOGOUT ---------------- */

function logout(){

localStorage.removeItem("token")
localStorage.removeItem("userEmail")
localStorage.removeItem("userName")

window.location.href="login.html"

}

/* ---------------- ADD ANIME ---------------- */

async function addAnime(){

const title = document.getElementById("animeTitle").value
const image = document.getElementById("animeImage").value
const episodes = document.getElementById("animeEpisodes").value

await fetch(API + "/shows/add",{

method:"POST",

headers:{
"Content-Type":"application/json"
},

body:JSON.stringify({
title,
image,
episodes
})

})

alert("Anime added")

loadHomeAnime()

}
/* ---------------- LOAD ANIME ---------------- */

let currentPage = 1;
const ITEMS_PER_PAGE = 8;
let filteredAnime = [];

async function loadHomeAnime(){
    const container = document.getElementById("animeGrid");
    if(!container) return;
    try {
        let watchlistIds = [];
        const user = localStorage.getItem("userEmail");
        if(user) {
            try {
                const wRes = await fetch(API + "/watchlist/" + user);
                const wData = await wRes.json();
                watchlistIds = wData.map(w => w.showId);
            } catch(e) {}
        }
        const res = await fetch(API + "/shows/all");
        let anime = await res.json();
        window.allAnime = anime;
        filteredAnime = anime;
        renderAnimeGrid(watchlistIds);
    } catch(err) {
        console.log("Error loading anime:", err);
    }
}

function renderAnimeGrid(watchlistIds = []) {
    const container = document.getElementById("animeGrid");
    const paginationArea = document.getElementById("paginationArea");
    if(!container) return;
    
    container.innerHTML = "";
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    const end = start + ITEMS_PER_PAGE;
    const paginated = filteredAnime.slice(start, end);

    paginated.forEach(a => {
        const rating = a.rating ? parseFloat(a.rating).toFixed(1) : 'N/A';
        const type = a.type || (a.episodes > 1 ? 'TV' : 'MOVIE');
        
        container.innerHTML += `
        <div class="card">
            <span class="status-badge">${a.status || 'AIRING'}</span>
            <a href="anime.html?id=${a._id}" style="text-decoration:none; color:inherit; display:block; cursor:pointer;">
                <img src="${a.image}" alt="${a.title}">
                <h3>${a.title}</h3>
            </a>
            <div class="card-meta">
                <span class="type">${type}</span>
                <span class="rating">★ ${rating}</span>
            </div>
            <p>Total Episodes: ${a.episodes}</p>
            <select id="status${a._id}">
                <option value="Watching">Watching</option>
                <option value="Completed">Completed</option>
                <option value="Planning">Planning</option>
                <option value="On Hold">On Hold</option>
                <option value="Dropped">Dropped</option>
            </select>
            <button id="btn${a._id}" onclick="addWatchlist('${a._id}','${a.title}','${a.image}',${a.episodes})">Add Watchlist</button>
        </div>`;
    });

    if(paginationArea) {
        const totalPages = Math.ceil(filteredAnime.length / ITEMS_PER_PAGE);
        let pagesHtml = "";
        for(let i=1; i<=totalPages; i++) {
            pagesHtml += `<button class="${i === currentPage ? 'active' : ''}" onclick="changePage(${i})">${i}</button>`;
        }
        if(currentPage < totalPages) {
            pagesHtml += `<button onclick="changePage(${currentPage + 1})">›</button>`;
        }
        paginationArea.innerHTML = pagesHtml;
    }
}

function changePage(page) {
    currentPage = page;
    renderAnimeGrid();
    document.getElementById('animeGrid').scrollIntoView({behavior: 'smooth'});
}
/* ---------------- WATCHLIST ---------------- */

async function addWatchlist(id,title,image,episodes){

const user = localStorage.getItem("userEmail")
if(!user) {
    alert("Please login first to add to your watchlist!");
    window.location.href = "login.html";
    return;
}

const btn = document.getElementById("btn"+id)
const statusElement = document.getElementById("status"+id);
const status = statusElement ? statusElement.value : "Watching";

const res = await fetch(API + "/watchlist/add",{

method:"POST",

headers:{
"Content-Type":"application/json"
},

body:JSON.stringify({

user,
showId:id,
title,
image,
episodes,
status

})

})

const data = await res.json()

/* if already added */

if(data.msg === "already"){

alert("Already added")

btn.innerText="Added"
btn.style.background="red"

return

}

/* success */

btn.innerText="Added"
btn.style.background="red"

}
/* ---------------- LOAD CLUBS ---------------- */

async function loadClubs(){

const container = document.getElementById("clubs");

if(!container) return;

const res = await fetch(API+"/clubs/all");

const clubs = await res.json();

container.innerHTML="";

clubs.forEach(c=>{

container.innerHTML += `

<div class="card">

<h3>${c.name}</h3>

<p>${c.description}</p>

<p>Members: ${c.members.length}</p>

<button onclick="joinClub('${c._id}')">
Join
</button>

</div>

`;

});

}

/* ---------------- CREATE CLUB ---------------- */

async function createClub(){

const user = localStorage.getItem("userEmail");
if(!user){
    alert("Please login to create a club");
    return;
}

const name=document.getElementById("clubName").value
const description=document.getElementById("clubDesc").value

await fetch(API+"/clubs/create",{

method:"POST",

headers:{
"Content-Type":"application/json"
},

body:JSON.stringify({

name,
description,
members:[]

})

})

loadClubs()

}

/* ---------------- JOIN CLUB ---------------- */

async function joinClub(id){

const user = localStorage.getItem("userEmail");
if(!user){
    alert("Please login to join a club");
    return;
}

await fetch(API+"/clubs/join",{

method:"POST",

headers:{
"Content-Type":"application/json"
},

body:JSON.stringify({

clubId:id,
user:localStorage.getItem("userEmail")

})

});

loadClubs();

}
/* ---------------- LOAD WATCHLIST ---------------- */
let globalWatchlist = [];
async function loadWatchlist(){

const user = localStorage.getItem("userEmail");

const container = document.getElementById("watchlistGrid");

if(!container) return;

const res = await fetch(API+"/watchlist/"+user);

const list = await res.json();
globalWatchlist = list;
renderWatchlist(list);

}

function renderWatchlist(list) {
const container = document.getElementById("watchlistGrid");
if(!container) return;
container.innerHTML="";

list.forEach(a=>{

container.innerHTML += `

<div class="card">

<img src="${a.image}" width="200">

<h3>${a.title}</h3>

<p>${a.watched}/${a.episodes}</p>

<input type="number"
id="ep${a._id}"
min="0"
max="${a.episodes}"
placeholder="Episodes watched">

<button onclick="updateEpisodes('${a._id}',${a.episodes})">

Update

</button>

</div>

`

});
}
/* ---------------- UPDATE EPISODES ---------------- */
async function updateEpisodes(id,total){

const watched = document.getElementById("ep"+id).value

if(watched > total){

alert("Cannot exceed total episodes")

return

}

await fetch(API+"/watchlist/update",{

method:"POST",

headers:{
"Content-Type":"application/json"
},

body:JSON.stringify({

id,
watched

})

})

loadWatchlist()
loadAnalytics()

}
/* ---------------- ANALYTICS ---------------- */
async function loadAnalytics(){

const user = localStorage.getItem("userEmail")

const res = await fetch(API + "/watchlist/"+user)

const list = await res.json()

let totalAnime = list.length
let finished = 0
let episodesWatched = 0

list.forEach(a=>{

episodesWatched += a.watched

if(a.status === "Completed"){
finished++
}

})

document.getElementById("totalAnime").innerText = totalAnime
document.getElementById("finishedAnime").innerText = finished
document.getElementById("episodesWatched").innerText = episodesWatched

}
function filterStatus(status){

if(status==="All"){
renderWatchlist(globalWatchlist)
return
}

const filtered = globalWatchlist.filter(a=>a.status===status)

renderWatchlist(filtered)

}

/*----------------- Admin -----------------*/
async function loadAdmin(){

const users = await fetch(API+"/admin/users")
const userData = await users.json()

const shows = await fetch(API+"/shows/all")
const showData = await shows.json()

const userDiv = document.getElementById("users")
const showDiv = document.getElementById("adminShows")

if(userDiv){

userDiv.innerHTML=""

userData.forEach(u=>{
userDiv.innerHTML+=`<p>${u.email}</p>`
})

}

if(showDiv){

showDiv.innerHTML=""

showData.forEach(s=>{
showDiv.innerHTML+=`

<div class="card">

<h3>${s.title}</h3>

<button onclick="deleteShow('${s._id}')">Delete</button>

</div>

`
})

}

}

async function deleteShow(id){

await fetch(API+"/admin/show/"+id,{
method:"DELETE"
})

loadAdmin()

}
/*----------------- addreview -----------------*/
async function addReview(showId){

const user = localStorage.getItem("userEmail");
if(!user){
    alert("Please login to submit a review");
    return;
}

const textInput = document.getElementById("review"+showId) || document.getElementById("reviewInput");
if(!textInput || !textInput.value) {
    alert("Please write a review first.");
    return;
}
const text = textInput.value;

await fetch(API+"/reviews/add",{

method:"POST",
headers:{"Content-Type":"application/json"},

body:JSON.stringify({
showId,
user:localStorage.getItem("userEmail"),
rating:5,
comment:text
})

})

alert("Review added")
textInput.value = "";
if(window.location.pathname.includes("anime.html")) {
    loadAnimeDetails(); // refresh reviews
}
}

/*----------------- Anime Details Page -----------------*/
async function loadAnimeDetails() {
    const urlParams = new URLSearchParams(window.location.search);
    const id = urlParams.get('id');
    const container = document.getElementById("detailsContainer");
    
    if(!id || !container) return;
    
    try {
        const showRes = await fetch(API + "/shows/" + id);
        const show = await showRes.json();
        
        const reviewsRes = await fetch(API + "/reviews/" + id);
        const reviews = await reviewsRes.json();
        
        let reviewsHtml = reviews.map(r => `
            <div class="reply-card">
                <h4>${r.user}</h4>
                <div class="meta">Rating: ${r.rating || 5}/5</div>
                <p>${r.comment}</p>
            </div>
        `).join('');
        
        if(reviews.length === 0) {
            reviewsHtml = `
            <div class="empty-state">
                <div style="font-size: 48px; margin-bottom: 15px;">📄</div>
                <p>No reviews yet. Be the first!</p>
            </div>`;
        }

        const type = show.type || (show.episodes > 1 ? 'TV' : 'MOVIE');
        const rating = show.rating || '9.1';

        container.innerHTML = `
            <div class="anime-details-header">
                <img src="${show.image}" class="anime-poster">
                <div class="anime-info">
                    <h1>${show.title}</h1>
                    <div class="tags-container">
                        <span class="tag">ANIME</span>
                        <span class="tag">${show.status || 'COMPLETED'}</span>
                        <span class="tag">${show.year || '2009'}</span>
                        <span class="tag">${type}</span>
                        <span class="tag" style="background: var(--accent); color: #000; font-weight: bold;">★ ${rating}</span>
                    </div>
                    
                    <div class="episodes-block">
                        <h2>${show.episodes}</h2>
                        <span>EPISODES</span>
                    </div>
                    
                    <div class="meta-info">
                        Studio: <strong>${show.studio || 'Bones'}</strong>
                    </div>
                    
                    <div class="genres-container">
                        <span class="genre-tag">Action</span>
                        <span class="genre-tag">Adventure</span>
                        <span class="genre-tag">Drama</span>
                        <span class="genre-tag">Fantasy</span>
                    </div>
                    
                    <div class="synopsis">
                        ${show.description || "Two brothers search for a Philosophers Stone after an attempt to revive their deceased mother goes wrong."}
                    </div>
                    
                    <div class="action-buttons">
                        <button class="btn-watchlist" onclick="addWatchlist('${show._id}','${show.title}','${show.image}',${show.episodes})">+ Add to Watchlist</button>
                        <button class="btn-discuss" onclick="window.location.href='discuss.html?id=${show._id}'">💬 Discuss</button>
                    </div>
                </div>
            </div>
            
            <div class="tabs">
                <div class="tab active" onclick="switchTab('reviews')">Reviews</div>
                <div class="tab" onclick="window.location.href='discuss.html?id=${show._id}'">Discussions</div>
            </div>
            
            <div class="reviews-header" style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
                <h2 style="color: var(--accent);">Scout Reports</h2>
                <button class="btn-outline" onclick="document.getElementById('reviewInputSection').style.display='block'">Write Report</button>
            </div>
            
            <div id="reviewInputSection" class="card" style="display:none; margin-bottom: 30px; border-color: var(--accent);">
                <h3 style="color: var(--accent); margin-bottom: 15px;">File Your Report</h3>
                <textarea id="reviewInput" placeholder="Detail your findings here..." style="width: 100%; height: 100px; padding: 12px; border-radius: 8px; border: 1px solid rgba(255,255,255,0.1); background: rgba(0,0,0,0.3); color: white; margin-bottom: 15px; font-family: 'Inter', sans-serif;"></textarea>
                <div style="display: flex; justify-content: flex-end;">
                  <button class="btn-primary" onclick="addReview('${show._id}')">Submit Report</button>
                </div>
            </div>
            
            <div id="reviewsList">
                ${reviewsHtml}
            </div>
        `;
        
    } catch(err) {
        container.innerHTML = "<h2 style='text-align:center;'>Error loading anime details.</h2>";
        console.error(err);
    }
}
function switchTab(tab) {
    // Only handling visual active state since Discussions redirects
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    event.target.classList.add('active');
}
/*create poll*/
async function createPoll(){

const question = document.getElementById("pollQuestion").value

await fetch(API+"/polls/create",{

method:"POST",
headers:{"Content-Type":"application/json"},

body:JSON.stringify({
question,
options:["Yes","No"],
votes:[0,0]
})

})

alert("Poll created")

}

function toggleSpoiler(el){
el.classList.toggle("show")
}
function toggleTheme() {
    document.body.classList.toggle("light");
    if(document.body.classList.contains("light")) {
        localStorage.setItem("theme", "light");
    } else {
        localStorage.setItem("theme", "dark");
    }
}

function applyTheme() {
    const theme = localStorage.getItem("theme");
    if(theme === "light") {
        document.body.classList.add("light");
    } else {
        document.body.classList.remove("light");
    }
}

function shareWatchlist(){

const user = localStorage.getItem("userEmail")

const link = window.location.origin+"/watchlist.html?user="+user

navigator.clipboard.writeText(link)

alert("Link copied")

}

/* ---------------- DOODLES ---------------- */
function addDoodles() {
    const doodle1 = document.createElement("img");
    doodle1.src = "https://cdn-icons-png.flaticon.com/512/2832/2832126.png"; // Abstract shape
    doodle1.className = "floating-doodle";
    doodle1.style.top = "10%";
    doodle1.style.left = "5%";
    doodle1.style.width = "120px";

    const doodle2 = document.createElement("img");
    doodle2.src = "https://cdn-icons-png.flaticon.com/512/3253/3253246.png"; // Abstract shape
    doodle2.className = "floating-doodle";
    doodle2.style.top = "60%";
    doodle2.style.right = "8%";
    doodle2.style.width = "150px";
    
    document.body.appendChild(doodle1);
    document.body.appendChild(doodle2);
}

/* ---------------- SEARCH ANIME ---------------- */
function searchAnimeFilters() {
    const query = document.getElementById("searchInput") ? document.getElementById("searchInput").value.toLowerCase() : "";
    const type = document.getElementById("typeFilter") ? document.getElementById("typeFilter").value : "All";
    const status = document.getElementById("statusFilter") ? document.getElementById("statusFilter").value : "All";
    
    if(!window.allAnime) return;
    
    filteredAnime = window.allAnime.filter(a => {
        const matchTitle = a.title.toLowerCase().includes(query);
        const aType = a.type || (a.episodes > 1 ? 'TV' : 'Movie');
        const matchType = type === "All" || aType.toUpperCase() === type.toUpperCase();
        const aStatus = a.status || 'AIRING';
        const matchStatus = status === "All" || aStatus.toUpperCase() === status.toUpperCase();
        
        return matchTitle && matchType && matchStatus;
    });
    
    currentPage = 1;
    renderAnimeGrid();
}
/* ---------------- INIT ---------------- */

applyTheme()
addDoodles()
loadNavbar()
loadHomeAnime()
loadClubs()
loadWatchlist()
loadAnalytics()
loadAdmin()
loadAnimeDetails()