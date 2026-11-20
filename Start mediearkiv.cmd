@echo off
cd /d "%~dp0"
if not exist node_modules\sharp call npm install
if errorlevel 1 goto error
node scripts/prepare-images.cjs
if errorlevel 1 goto error
node scripts/build.cjs
if errorlevel 1 goto error
node scripts/serve.cjs
goto end
:error
echo Kunne ikke bygge mediearkivet.
pause
:end
