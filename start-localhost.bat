@echo off
echo Starting Puru Sir AI Localhost Fix...
echo.

echo Step 1: Kill any existing Node.js processes...
taskkill /F /IM node.exe /T 2>NUL

echo Step 2: Wait 3 seconds...
timeout /T 3 /NOBREAK >NUL

echo Step 3: Clear browser cache instructions...
echo.
echo PLEASE FOLLOW THESE STEPS:
echo.
echo 1. OPEN BROWSER (Chrome/Firefox/Edge)
echo 2. OPEN DEVELOPER TOOLS (F12)
echo 3. GO TO APPLICATION TAB
echo 4. CLICK "CLEAR STORAGE" OR "CLEAR SITE DATA"
echo 5. CLOSE ALL BROWSER TABS
echo 6. OPEN NEW TAB
echo 7. GO TO: http://localhost:3000
echo.

echo Step 4: Starting development server...
cd /d "c:\Users\hp\Desktop\Puru Sir.AI\puru-sir-ai"
start cmd /k "npm run dev"

echo.
echo ========================================
echo SERVER WILL START IN 30 SECONDS
echo THEN OPEN: http://localhost:3000
echo ========================================
echo.
pause
