import re

with open('frontend/js/app.js', 'r', encoding='utf-8') as f:
    code = f.read()

# Update loadNavbar
code = re.sub(
    r'function loadNavbar\(\)\{.*?\}',
    '''function loadNavbar() {
    const token = localStorage.getItem("token");
    const area = document.getElementById("authArea");
    if(!area) return;
    if(token) {
        area.innerHTML = `<button onclick="logout()" class="btn-outline">Logout</button>`;
    } else {
        area.innerHTML = `<button onclick="window.location.href='login.html'" class="btn-outline">Login</button> <button onclick="window.location.href='signup.html'" class="btn-primary">Register</button>`;
    }
}''',
    code, flags=re.DOTALL
)

# Replace loadHomeAnime and loadAnimeDetails and searchAnime Filters logic
# We'll append it to the file and rewrite them.
