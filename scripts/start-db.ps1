$ErrorActionPreference = "Stop"

$binPath = "C:\Program Files\PostgreSQL\18\bin"
$dataPath = "C:\Users\HP\Videos\parul_industries\.postgres-data"
$logPath = "C:\Users\HP\Videos\parul_industries\.postgres-log.txt"
$port = 5433
$pidFile = Join-Path $dataPath "postmaster.pid"

if (-not (Test-Path $dataPath)) {
  Write-Error "Local PostgreSQL data directory not found at $dataPath"
}

# First check process state directly to avoid false stale-PID handling.
& "$binPath\pg_ctl.exe" -D $dataPath status *> $null
$isRunning = $LASTEXITCODE -eq 0

$ready = & "$binPath\pg_isready.exe" -h localhost -p $port 2>$null
if ($isRunning -and $LASTEXITCODE -eq 0) {
  Write-Output "PostgreSQL is already running on port $port."
  exit 0
}

# If the PID file exists but nothing is listening, it is stale from an interrupted shutdown.
if (-not $isRunning -and (Test-Path $pidFile) -and $LASTEXITCODE -ne 0) {
  try {
    Write-Output "Removing stale PostgreSQL PID file..."
    Remove-Item $pidFile -Force
  } catch {
    Write-Error "Unable to remove stale PID file: $pidFile"
  }
}

Write-Output "Starting local PostgreSQL on port $port..."

# Launch pg_ctl detached so this script does not hang in edge startup states.
$pgCtlArgs = @("-D", $dataPath, "-l", $logPath, "-o", "-p $port", "start")
$null = Start-Process -FilePath "$binPath\pg_ctl.exe" -ArgumentList $pgCtlArgs -WindowStyle Hidden -PassThru

$ready = $false
for ($i = 0; $i -lt 20; $i++) {
  Write-Output "Waiting for PostgreSQL... ($($i + 1)/20)"
  Start-Sleep -Milliseconds 750
  & "$binPath\pg_isready.exe" -h localhost -p $port *> $null
  if ($LASTEXITCODE -eq 0) {
    $ready = $true
    break
  }
}

if (-not $ready) {
  Write-Output "Primary startup path failed. Trying direct postgres.exe fallback..."
  $postgresArgs = @("-D", $dataPath, "-p", "$port")
  $null = Start-Process -FilePath "$binPath\postgres.exe" -ArgumentList $postgresArgs -WindowStyle Hidden -PassThru

  for ($i = 0; $i -lt 12; $i++) {
    Write-Output "Waiting for fallback startup... ($($i + 1)/12)"
    Start-Sleep -Milliseconds 750
    & "$binPath\pg_isready.exe" -h localhost -p $port *> $null
    if ($LASTEXITCODE -eq 0) {
      $ready = $true
      break
    }
  }
}

if (-not $ready) {
  if (Test-Path $logPath) {
    Write-Output "PostgreSQL log tail:"
    Get-Content $logPath -Tail 60
  }
  Write-Error "PostgreSQL failed to start on port $port within timeout."
}

Write-Output "PostgreSQL is ready on port $port."
