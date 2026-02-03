@echo off
echo Starting Academic Portal Server...
echo.

REM Kill any processes using port 5000
echo Checking for processes on port 5000...
taskkill /f /im node.exe >nul 2>&1

REM Start the server
echo Starting server...
cd server
node server.js

pause