<#
  Cài bản riêng đè lên app Denken 3-shuu đã cài sẵn (chỉ thay resources\app.asar).

  Cần quyền admin vì app nằm trong C:\Program Files. Chạy từ một PowerShell thường:

    Start-Process powershell -Verb RunAs -Wait -ArgumentList '-NoProfile -ExecutionPolicy Bypass -File "D:\10_Hoc_tap\denken\Denken-3-shuu\scripts\cai-de.ps1" -Nguon "D:\10_Hoc_tap\denken\Denken-3-shuu\release\win-unpacked\resources"'

  - Lần đầu chạy, bản gốc được giữ lại thành app.asar.goc (và app.asar.unpacked.goc).
    Quay về bản gốc: chạy lại với -VeBanGoc.
  - Dữ liệu học (%APPDATA%\Denken 3-shuu\data.json) không bị đụng tới.
  - Kết quả ghi vào %TEMP%\denken-cai-de.log.
#>
param(
  [string]$Nguon = "",
  [string]$Dich = "C:\Program Files\Denken 3-shuu\resources",
  [switch]$VeBanGoc
)

$ErrorActionPreference = "Stop"
$nhatKy = Join-Path $env:TEMP "denken-cai-de.log"

function Ghi([string]$s) {
  $dong = "{0:yyyy-MM-dd HH:mm:ss}  {1}" -f (Get-Date), $s
  Add-Content -Path $nhatKy -Value $dong -Encoding UTF8
}

try {
  Ghi "Bắt đầu. Nguon=$Nguon Dich=$Dich VeBanGoc=$VeBanGoc"
  if (Get-Process -Name "Denken 3-shuu" -ErrorAction SilentlyContinue) {
    throw "App Denken 3-shuu đang mở. Đóng app rồi chạy lại."
  }

  $asar = Join-Path $Dich "app.asar"
  $unpacked = Join-Path $Dich "app.asar.unpacked"
  $asarGoc = Join-Path $Dich "app.asar.goc"
  $unpackedGoc = Join-Path $Dich "app.asar.unpacked.goc"

  if ($VeBanGoc) {
    if (-not (Test-Path $asarGoc)) { throw "Không có bản gốc app.asar.goc để quay về." }
    Copy-Item $asarGoc $asar -Force
    if (Test-Path $unpackedGoc) {
      if (Test-Path $unpacked) { Remove-Item $unpacked -Recurse -Force }
      Copy-Item $unpackedGoc $unpacked -Recurse
    }
    Ghi "OK: đã quay về bản gốc."
    exit 0
  }

  if (-not $Nguon -or -not (Test-Path (Join-Path $Nguon "app.asar"))) {
    throw "Không thấy app.asar mới trong '$Nguon'."
  }

  # Giữ bản gốc đúng một lần: cài lại nhiều lần cũng không ghi đè bản gốc.
  if (-not (Test-Path $asarGoc)) { Copy-Item $asar $asarGoc; Ghi "Đã giữ bản gốc: $asarGoc" }
  if ((Test-Path $unpacked) -and -not (Test-Path $unpackedGoc)) {
    Copy-Item $unpacked $unpackedGoc -Recurse; Ghi "Đã giữ bản gốc: $unpackedGoc"
  }

  Copy-Item (Join-Path $Nguon "app.asar") $asar -Force
  $unpackedMoi = Join-Path $Nguon "app.asar.unpacked"
  if (Test-Path $unpackedMoi) {
    if (Test-Path $unpacked) { Remove-Item $unpacked -Recurse -Force }
    Copy-Item $unpackedMoi $unpacked -Recurse
  }

  $kichThuoc = (Get-Item $asar).Length
  Ghi "OK: đã cài app.asar mới ($kichThuoc byte)."
  exit 0
}
catch {
  Ghi "LOI: $($_.Exception.Message)"
  exit 1
}
