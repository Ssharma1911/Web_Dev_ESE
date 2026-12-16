$ErrorActionPreference = "Stop"

Add-Type -AssemblyName System.IO.Compression
Add-Type -AssemblyName System.IO.Compression.FileSystem

$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$archivePath = Join-Path $root "FindIt-share.zip"

if (Test-Path $archivePath) {
    Remove-Item -LiteralPath $archivePath
}

$archive = [System.IO.Compression.ZipFile]::Open(
    $archivePath,
    [System.IO.Compression.ZipArchiveMode]::Create
)

try {
    Get-ChildItem -LiteralPath $root -Recurse -File -Force | ForEach-Object {
        $relativePath = $_.FullName.Substring($root.Length).TrimStart("\") -replace "\\", "/"
        $segments = $relativePath -split "/"
        $excluded = $segments -contains ".git" -or
            $segments -contains "node_modules" -or
            $segments -contains "dist" -or
            $segments -contains ".env" -or
            $relativePath.StartsWith("server/uploads/", [System.StringComparison]::OrdinalIgnoreCase) -or
            $_.FullName -eq $archivePath

        if (-not $excluded) {
            [System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile(
                $archive,
                $_.FullName,
                $relativePath,
                [System.IO.Compression.CompressionLevel]::Optimal
            ) | Out-Null
        }
    }
} finally {
    $archive.Dispose()
}

Write-Output "Shareable project created at $archivePath"
