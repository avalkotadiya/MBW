param(
  [string]$Video = "Shivling Panchamrit and Water.mp4",
  [string]$Logo = "logo.png",
  [string]$Output = "Shivling Panchamrit and Water - MBW logo.mp4"
)

$ErrorActionPreference = "Stop"

$workspace = Split-Path -Parent $MyInvocation.MyCommand.Path
$ffmpeg = Join-Path $workspace "node_modules\ffmpeg-static\ffmpeg.exe"
$videoPath = Join-Path $workspace $Video
$logoPath = Join-Path $workspace $Logo
$outputPath = Join-Path $workspace $Output

if (-not (Test-Path -LiteralPath $ffmpeg)) {
  throw "Local ffmpeg was not found at $ffmpeg. Run: npm install ffmpeg-static"
}

if (-not (Test-Path -LiteralPath $videoPath)) {
  throw "Video was not found at $videoPath"
}

if (-not (Test-Path -LiteralPath $logoPath)) {
  throw "Logo was not found at $logoPath. Save the attached logo as $Logo in this folder, or pass -Logo path\to\logo.png"
}

$filter = "[0:v]delogo=x=1075:y=500:w=190:h=175:show=0[clean];[1:v]crop=290:165:15:75,scale=175:-1,format=rgba,colorkey=0x000000:0.32:0.10[logo];[clean][logo]overlay=x=W-w-42:y=H-h-88:format=auto,format=yuv420p[v]"

& $ffmpeg -y `
  -i $videoPath `
  -i $logoPath `
  -filter_complex $filter `
  -map "[v]" `
  -map 0:a? `
  -c:v libx264 `
  -crf 18 `
  -preset medium `
  -c:a copy `
  -movflags +faststart `
  $outputPath

Write-Host "Saved: $outputPath"
