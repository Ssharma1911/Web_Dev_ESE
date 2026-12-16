$ErrorActionPreference = "Stop"

$busyPorts = Get-NetTCPConnection -LocalPort 5000, 5173 -State Listen -ErrorAction SilentlyContinue
if ($busyPorts) {
    throw "Ports 5000 or 5173 are already in use. Close the existing app windows, then try again."
}

$mongoService = Get-CimInstance Win32_Service -ErrorAction SilentlyContinue |
    Where-Object {
        $_.Name -match "mongo" -or
        $_.DisplayName -match "MongoDB"
    } |
    Select-Object -First 1

if (-not $mongoService) {
    throw "MongoDB Community Server was not found. Install it, then run this launcher again."
}

if ($mongoService.State -ne "Running") {
    Start-Service -Name $mongoService.Name
}

for ($attempt = 0; $attempt -lt 20; $attempt++) {
    $client = New-Object System.Net.Sockets.TcpClient

    try {
        $client.Connect("127.0.0.1", 27017)
        $client.Close()
        exit 0
    } catch {
        $client.Dispose()
        Start-Sleep -Seconds 1
    }
}

throw "MongoDB did not start listening on port 27017."
