@echo off
setlocal

cd /d "%~dp0"
set "EXPO_USER="
for /f "usebackq delims=" %%U in (`npx expo whoami 2^>nul`) do set "EXPO_USER=%%U"

if not defined EXPO_USER goto expo_login
if /I "%EXPO_USER%"=="Not logged in" goto expo_login
goto expo_ready

:expo_login
echo Ban chua dang nhap Expo CLI.
echo Sao chep lien ket Expo hien ra va mo trong trinh duyet de dang nhap.
set "BROWSER=none"
npx expo login --browser
if errorlevel 1 (
  echo Dang nhap Expo khong thanh cong.
  pause
  exit /b 1
)
for /f "usebackq delims=" %%U in (`npx expo whoami 2^>nul`) do set "EXPO_USER=%%U"

:expo_ready
echo Expo CLI dang dang nhap voi tai khoan: %EXPO_USER%
echo Hay dang nhap dung tai khoan nay trong Expo Go tren iPhone.
echo Dam bao iPhone va laptop dang dung chung mang Wi-Fi.
echo Mo Expo Go tren iPhone va quet ma QR hien trong cua so nay.
npx expo start --lan

endlocal
