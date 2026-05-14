git reset --soft origin/main
git rm --cached "REPOTS-DEMONSTRATION/ANITRACK-VIDEO/ANITRACK-VIDEO.mp4"
echo "REPOTS-DEMONSTRATION/ANITRACK-VIDEO/ANITRACK-VIDEO.mp4" >> .gitignore
git add .gitignore
git commit -m "Update project with latest changes (removed large video)"
git push -u origin main
