$ErrorActionPreference = "Stop"

$repoRoot = Split-Path -Parent $MyInvocation.MyCommand.Path
$frontendDir = Join-Path $repoRoot "Core/Src/Frontend"
$frontendUrl = "http://127.0.0.1:5500/index.html"

$pythonCandidates = @(
    "C:/Users/Megan/AppData/Local/Microsoft/WindowsApps/python3.13.exe",
    "C:/Users/rmleb/AppData/Local/Python/bin/python.exe",
    "C:/msys64/ucrt64/bin/python.exe",
    "python3",
    "python"
)

$pythonExe = $null
foreach ($candidate in $pythonCandidates) {
    try {
        if ($candidate -eq "python") {
            $cmd = Get-Command python -ErrorAction Stop
            if ($cmd -and $cmd.Source) {
                $pythonExe = $cmd.Source
                break
            }
        } elseif (Test-Path $candidate) {
            $pythonExe = $candidate
            break
        }
    } catch {
        # Try next candidate.
    }
}

if (-not $pythonExe) {
    throw "Could not find a Python interpreter."
}

Write-Host "Using Python: $pythonExe"

$backendArgs = "-m uvicorn server.main:app --host 127.0.0.1 --port 8000"
$frontendArgs = "-m http.server 5500 --directory `"$frontendDir`""

# Stop stale Python uvicorn processes so a fresh backend always starts.
$oldBackends = Get-CimInstance Win32_Process |
    Where-Object { $_.Name -match "python" -and $_.CommandLine -match "uvicorn" }

foreach ($proc in $oldBackends) {
    try {
        Stop-Process -Id $proc.ProcessId -Force -ErrorAction Stop
    } catch {
        # Ignore failures for already-exited processes.
    }
}

if ($oldBackends.Count -gt 0) {
    Write-Host "Stopped $($oldBackends.Count) existing backend process(es)."
}

Start-Process powershell -ArgumentList @(
    "-NoExit",
    "-Command",
    "Set-Location '$repoRoot'; & '$pythonExe' $backendArgs"
) | Out-Null

Start-Sleep -Milliseconds 700

Start-Process powershell -ArgumentList @(
    "-NoExit",
    "-Command",
    "Set-Location '$repoRoot'; & '$pythonExe' $frontendArgs"
) | Out-Null

Start-Sleep -Milliseconds 700
Start-Process $frontendUrl | Out-Null

Write-Host "Launched backend, frontend, and browser."
Write-Host "Backend health: http://127.0.0.1:8000/api/health"
Write-Host "Main page: $frontendUrl"
