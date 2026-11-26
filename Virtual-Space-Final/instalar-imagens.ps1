$ErrorActionPreference = 'Stop'
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
$root = $PSScriptRoot
New-Item -ItemType Directory -Force (Join-Path $root 'assets'),(Join-Path $root 'libs') | Out-Null
# Prepara os diretorios e habilita TLS 1.2 para os downloads HTTPS.
function Test-Asset($path,$kind) {
  if (!(Test-Path -LiteralPath $path -PathType Leaf)) { return $false }
  $b = [IO.File]::ReadAllBytes($path)
  if ($b.Length -lt 100) { return $false }
  if ($kind -eq 'jpg') { return ($b[0] -eq 255 -and $b[1] -eq 216) }
  if ($kind -eq 'png') { return ($b[0] -eq 137 -and $b[1] -eq 80 -and $b[2] -eq 78 -and $b[3] -eq 71) }
  $head = [Text.Encoding]::UTF8.GetString($b,0,[Math]::Min(200,$b.Length)).TrimStart()
  return !($head -match '^\s*<(?:!doctype|html|head|body)' -or $head -match '^404:')
}
# Verifica a assinatura dos arquivos e rejeita paginas de erro HTML.
function Get-Asset($relative,$kind,$urls) {
  $path = Join-Path $root $relative
  if (Test-Asset $path $kind) { Write-Host "OK (local): $relative"; return $true }
  foreach ($url in $urls) {
    try {
      Write-Host "Baixando $relative ..."
      Invoke-WebRequest -UseBasicParsing -Uri $url -OutFile "$path.part" -TimeoutSec 45
      if (!(Test-Asset "$path.part" $kind)) { throw 'Arquivo invalido' }
      Move-Item -Force "$path.part" $path
      Write-Host "OK: $relative"; return $true
    } catch { Write-Host "Falha: $url" }
  }
  Remove-Item "$path.part" -ErrorAction SilentlyContinue
  Write-Warning "Indisponivel: $relative"; return $false
}
# Baixa somente recursos ausentes ou invalidos e salva o arquivo apos a verificacao.
$missing = @()
if (!(Get-Asset 'libs/aframe.min.js' 'js' @('https://aframe.io/releases/1.6.0/aframe.min.js','https://cdn.jsdelivr.net/npm/aframe@1.6.0/dist/aframe-master.min.js'))) {$missing += 'A-Frame'}
if (!(Get-Asset 'libs/aframe-ar.js' 'js' @('https://raw.githubusercontent.com/AR-js-org/AR.js/3.4.7/aframe/build/aframe-ar.js','https://raw.githack.com/AR-js-org/AR.js/3.4.7/aframe/build/aframe-ar.js','https://cdn.jsdelivr.net/gh/AR-js-org/AR.js@3.4.7/aframe/build/aframe-ar.js'))) {$missing += 'AR.js'}
foreach ($file in 'camera_para.dat','patt.hiro') {
  if (!(Get-Asset "assets/$file" 'data' @("https://raw.githubusercontent.com/AR-js-org/AR.js/3.4.7/data/data/$file","https://raw.githubusercontent.com/AR-js-org/AR.js/master/data/data/$file","https://raw.githubusercontent.com/AR-js-org/AR.js/master/three.js/data/data/$file"))) {$missing += $file}
}
if (!(Get-Asset 'assets/hiro.png' 'png' @('https://raw.githubusercontent.com/AR-js-org/AR.js/master/data/images/hiro.png','https://raw.githubusercontent.com/AR-js-org/AR.js/master/three.js/data/images/hiro.png'))) {$missing += 'hiro.png'}
# Instala o motor grafico, o rastreador e os arquivos de calibracao do marcador.
foreach ($name in 'mercury','venus_atmosphere','earth_daymap','mars','jupiter','saturn','uranus','neptune','sun','earth_clouds') {
  $file = "2k_$name.jpg"
  if (!(Get-Asset "assets/$file" 'jpg' @("https://www.solarsystemscope.com/textures/download/$file","https://cdn.solarsystemscope.com/textures/download/$file"))) {$missing += $file}
}
$file = '2k_saturn_ring_alpha.png'
if (!(Get-Asset "assets/$file" 'png' @("https://www.solarsystemscope.com/textures/download/$file","https://cdn.solarsystemscope.com/textures/download/$file"))) {$missing += $file}
if (!(Get-Asset 'assets/milky-way.jpg' 'jpg' @('https://www.eso.org/public/archives/images/screen/eso0932a.jpg'))) {$missing += 'milky-way.jpg'}
# Tenta mapas maiores sem impedir a execução caso o fornecedor não os disponibilize.
foreach ($name in 'mercury','earth_daymap','mars','jupiter','saturn','sun','earth_clouds') {
  $file = "8k_$name.jpg"
  $null = Get-Asset "assets/$file" 'jpg' @("https://www.solarsystemscope.com/textures/download/$file","https://cdn.solarsystemscope.com/textures/download/$file")
}
# Os mapas 2K obrigatórios permanecem como alternativa local.
if ($missing.Count) { throw ('Recursos ausentes: ' + ($missing -join ', ') + '. Verifique a internet e execute INICIAR.bat novamente.') }
Write-Host 'Todos os recursos previstos estao presentes.'
