@echo off
echo Running tests with coverage...
call npm run test:coverage

echo.
echo Running Sonar analysis...
call npm run sonar

echo.
echo Sonar analysis complete!
pause