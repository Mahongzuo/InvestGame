@echo off
echo ===========================================
echo Wealth Wave 2020-2026 Launcher
echo ===========================================
echo.

if not exist "node_modules" (
    echo Installing dependencies...
    call npm install
)

if not exist "dist" (
    echo Building project...
    call npm run build
)

echo.
echo Starting Local Game Server...
echo Your default browser should open immediately.
echo.
echo [NOTE] Keep this window open while playing.
echo.

:: Use npx serve which is more appropriate for production builds than vite preview
call npx serve dist
pause
