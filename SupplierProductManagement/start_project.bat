@echo off
echo Starting Backend API...
start cmd /k "cd /d %~dp0src\backend\SupplierProduct.API && dotnet run"

echo Starting Frontend Application...
start cmd /k "cd /d %~dp0src\frontend && npm run dev"

echo Both services are starting!
