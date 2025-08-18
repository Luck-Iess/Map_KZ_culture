@echo off
cd /d %~dp0
git add .
set /p commit_msg=Please commit push: 
git commit -m "%commit_msg%"
git push origin main
pause
