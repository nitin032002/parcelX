$backendScript = Join-Path $PSScriptRoot "parcelx-spring-boot-backend\run-with-env.ps1"
if (-not (Test-Path $backendScript)) {
    throw "Backend launcher not found: $backendScript"
}

& $backendScript
