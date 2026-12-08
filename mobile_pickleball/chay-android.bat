@echo off
setlocal

set "ANDROID_HOME=C:\Users\MSII\AppData\Local\Android\Sdk"
set "ANDROID_SDK_ROOT=C:\Users\MSII\AppData\Local\Android\Sdk"
set "ANDROID_AVD_HOME=D:\Android_Virtual\avd"
set "JAVA_HOME=C:\Program Files\Android\Android Studio\jbr"
set "ADB_VENDOR_KEYS=D:\Android_Virtual\.android\adbkey"
set "PATH=%ANDROID_HOME%\platform-tools;%ANDROID_HOME%\emulator;%ANDROID_HOME%\cmdline-tools\latest\bin;%JAVA_HOME%\bin;%PATH%"

set "ADB=%ANDROID_HOME%\platform-tools\adb.exe"
set "EMULATOR=%ANDROID_HOME%\emulator\emulator.exe"
set "AVD_NAME=Pickleball_Pixel_6_API_36"

"%ADB%" start-server >nul 2>&1
"%ADB%" devices | findstr /R /C:"emulator-.*device" >nul
if errorlevel 1 (
  echo Dang khoi dong Android Emulator %AVD_NAME%...
  start "Pickleball Android Emulator" "%EMULATOR%" -avd "%AVD_NAME%" -gpu auto -skip-adb-auth -prop ro.adb.secure=0 -netdelay none -netspeed full
)

echo Dang cho Android khoi dong hoan tat...
set /a WAIT_COUNT=0

:wait_for_android
set "BOOT_COMPLETED="
for /f "delims=" %%B in ('"%ADB%" shell getprop sys.boot_completed 2^>nul') do set "BOOT_COMPLETED=%%B"
if "%BOOT_COMPLETED%"=="1" goto android_ready
set /a WAIT_COUNT+=1
if %WAIT_COUNT% GEQ 120 goto emulator_timeout
timeout /t 2 /nobreak >nul
goto wait_for_android

:emulator_timeout
echo Android Emulator khong khoi dong xong sau 4 phut.
echo Hay mo Android Studio - Device Manager de kiem tra may ao %AVD_NAME%.
pause
exit /b 1

:android_ready
echo Android da san sang. Dang mo ung dung...
cd /d "%~dp0"
npm run android

endlocal
