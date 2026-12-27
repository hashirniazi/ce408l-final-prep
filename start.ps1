param(
    [int]$Port = 8080
)

$ErrorActionPreference = "Stop"
Set-Location -Path $PSScriptRoot

$py = $null
if (Get-Command python -ErrorAction SilentlyContinue) {
    $py = "python"
} elseif (Get-Command py -ErrorAction SilentlyContinue) {
    $py = "py"
} elseif (Get-Command python3 -ErrorAction SilentlyContinue) {
    $py = "python3"
} else {
    Write-Error "Python 3 is required. Install from https://www.python.org/downloads/ and retry."
    exit 1
}

$url = "http://localhost:$Port"
Write-Host "CE408L Final Prep running at $url" -ForegroundColor Cyan
Write-Host "Press Ctrl+C to stop." -ForegroundColor DarkGray

Start-Job -ScriptBlock { param($u) Start-Sleep -Milliseconds 800; Start-Process $u } -ArgumentList $url | Out-Null
& $py -m http.server $Port --bind 127.0.0.1
