@echo off
title KV Studio Direct Test Launcher
color 0E
echo ===============================================================================
echo              KV STUDIO - DIRECT PORTABLE TEST LAUNCHER
echo ===============================================================================
echo.
cd /d "D:\KV House\Extra Files\VEX Gen Source\release\win-unpacked"
if exist "KV Studio.exe" start "" "D:\KV House\Extra Files\VEX Gen Source\release\win-unpacked\KV Studio.exe"
if not exist "KV Studio.exe" pause
exit /b 0
