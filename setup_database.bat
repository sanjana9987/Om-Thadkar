@echo off
title Om Thadkar - Database Setup & Seeder
color 0A
cd /d "%~dp0"

echo ==========================================================
echo   OM THADKAR - DATABASE SETUP & SEEDER
echo ==========================================================
echo.
echo Please ensure MySQL is started in XAMPP before proceeding.
echo.
pause
echo.
echo Setting up database tables and seeding all artworks & exhibitions...
echo.
npm run seed
echo.
echo ==========================================================
echo Database setup complete! You can now start the website.
echo ==========================================================
echo.
pause

