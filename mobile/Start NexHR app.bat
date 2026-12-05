@echo off
rem Opens the NexHR app for Expo Go. Scan the QR code that appears with your phone.
cd /d "%~dp0"
echo Starting NexHR... a QR code will appear below. Keep this window open while you use the app.
call npx expo start --tunnel
pause
