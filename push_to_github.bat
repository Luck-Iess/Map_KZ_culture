@echo off
cd /d %~dp0
git add .
set /p commit_msg=Введите сообщение коммита: 
git commit -m "%commit_msg%"
git push origin main
pause
