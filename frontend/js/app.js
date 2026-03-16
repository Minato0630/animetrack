const API = "http://localhost:5000/api";

/* ---------------- AUTH ---------------- */

function checkAuth(){

const token = localStorage.getItem("token")

if(!token){
window.location.href="login.html"
}

}

/* ---------------- NAVBAR ---------------- */

function loadNavbar(){

const token = localStorage.getItem("token")
const area = document.getElementById("authArea")

if(!area) return

if(token){
area.innerHTML=`<button onclick="logout()" class="logout">Logout</button>`
}else{
area.innerHTML=`<a href="login.html">Login</a>`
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

const res = await fetch("http://localhost:5000/api/auth/register",{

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

window.location.href="login.html"

}

/* ---------------- ADD ANIME ---------------- */

async function addAnime(){

const title = document.getElementById("animeTitle").value
const image = document.getElementById("animeImage").value
const episodes = document.getElementById("animeEpisodes").value

await fetch("http://localhost:5000/api/shows/add",{

method:"POST",

headers:{
"Content-Type":"application/json"
},

body:JSON.stringify({
title,
image,
episodes,
streaming
})

})

alert("Anime added")

loadHomeAnime()

}
/* ---------------- LOAD ANIME ---------------- */

async function loadHomeAnime(){

const container = document.getElementById("animeGrid")

if(!container) return

try{

const res = await fetch("http://localhost:5000/api/shows/all")

const anime = await res.json()

container.innerHTML = ""

anime.forEach(a=>{

container.innerHTML += `

<div class="card">

<img src="${a.image}" width="200">

<h3>${a.title}</h3>

<p>Total Episodes: ${a.episodes}</p>
<textarea id="review${a._id}" placeholder="Write review"></textarea>

<button onclick="addReview('${a._id}')">Submit Review</button>

<button id="btn${a._id}"
onclick="addWatchlist('${a._id}','${a.title}','${a.image}',${a.episodes})">

Add Watchlist

</button>

</div>

`

})

}catch(err){

console.log("Error loading anime:",err)

}

}
/* ---------------- WATCHLIST ---------------- */

async function addWatchlist(id,title,image,episodes){

const user = localStorage.getItem("userEmail")

const btn = document.getElementById("btn"+id)

const res = await fetch("http://localhost:5000/api/watchlist/add",{

method:"POST",

headers:{
"Content-Type":"application/json"
},

body:JSON.stringify({

user,
showId:id,
title,
image,
episodes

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
async function loadWatchlist(){

const user = localStorage.getItem("userEmail");

const container = document.getElementById("watchlistGrid");

if(!container) return;

const res = await fetch(API+"/watchlist/"+user);

const list = await res.json();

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

const res = await fetch("http://localhost:5000/api/watchlist/"+user)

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
loadWatchlist()
return
}

const filtered = watchlist.filter(a=>a.status===status)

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

const text = document.getElementById("review"+showId).value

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
function toggleTheme(){
document.body.classList.toggle("light")
}

function shareWatchlist(){

const user = localStorage.getItem("userEmail")

const link = window.location.origin+"/watchlist.html?user="+user

navigator.clipboard.writeText(link)

alert("Link copied")

}
/* ---------------- INIT ---------------- */

loadNavbar()
loadHomeAnime()
loadClubs()
loadWatchlist()
loadAnalytics()