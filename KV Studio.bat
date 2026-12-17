@echo off
title KV Studio (By Kahan Vala)
color 0E

echo ===============================================================================
echo            KV STUDIO (BY KAHAN VALA) - PROCEDURAL VFX SUITE
echo               Procedural Canvas * Project Tracker * 4K HDRI * AI VEX
echo ===============================================================================
echo.

cd /d "%~dp0"

if exist "%~dp0KV Studio.exe" goto launch_root
if exist "D:\KV Studio\KV Studio.exe" goto launch_d_studio
if exist "%LOCALAPPDATA%\Programs\KV Studio\KV Studio.exe" goto launch_localappdata
if exist "%LOCALAPPDATA%\Programs\kv-studio\KV Studio.exe" goto launch_localappdata_alt
if exist "%~dp0KV Studio Setup.exe" goto launch_setup

echo KV Studio executable not found.
pause
exit /b 1

:launch_root
start "" "%~dp0KV Studio.exe"
exit /b 0

:launch_d_studio
start "" "D:\KV Studio\KV Studio.exe"
exit /b 0

:launch_localappdata
start "" "%LOCALAPPDATA%\Programs\KV Studio\KV Studio.exe"
exit /b 0

:launch_localappdata_alt
start "" "%LOCALAPPDATA%\Programs\kv-studio\KV Studio.exe"
exit /b 0

:launch_setup
start "" "%~dp0KV Studio Setup.exe"
exit /b 0
