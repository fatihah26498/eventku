@echo off
start "EventKu Server API 3000" cmd /k "cd /d ""%~dp0server"" && npm start"
start "EventKu Client Mahasiswa 3001" cmd /k "cd /d ""%~dp0client-mahasiswa"" && npm start"
start "EventKu Client Admin 3002" cmd /k "cd /d ""%~dp0client-admin"" && npm start"
