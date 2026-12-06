# Regenerate the UI/UX gallery from the owner's PNG exports. Requires FFmpeg.
$ErrorActionPreference = 'Stop'
$root = Split-Path $PSScriptRoot -Parent
$source = Join-Path $root 'Portofolio design website'
$output = Join-Path $root 'public/img/designs'
$pages = @{ 'Home' = 'home'; 'About' = 'about'; 'Contact' = 'contact'; 'Product' = 'products'; 'Detail Product' = 'detail'; 'Product Detail' = 'detail' }

foreach ($file in (Get-ChildItem -LiteralPath $source -Recurse -File -Filter '*.png')) {
  $project = $file.Directory.Name.ToLowerInvariant().Replace(' ', '-')
  $dest = Join-Path $output $project
  if ($file.BaseName -match '^Brand .+ - (Desktop|Mobile) (.+) Page$' -and $pages.ContainsKey($Matches[2])) {
    $screen = $Matches[1].ToLowerInvariant() + '-' + $pages[$Matches[2]]
  } elseif ($file.BaseName -eq 'First Design UIUX Website') {
    $screen = 'primary'
  } elseif ($file.BaseName -eq 'First Design UIUX Website Alternative') {
    $screen = 'alternative'
  } else {
    throw "Unrecognized design export: $($file.Name)"
  }
  New-Item -ItemType Directory -Force $dest | Out-Null
  ffmpeg -nostdin -loglevel error -y -i $file.FullName -frames:v 1 -c:v libwebp -quality 84 "$dest/$screen.webp"
  if ($LASTEXITCODE) { throw "Could not convert $($file.Name)" }
  $proofWidth = if ($screen.StartsWith('mobile-')) { 144 } else { 320 }
  ffmpeg -nostdin -loglevel error -y -i $file.FullName -vf "scale=${proofWidth}:-1:flags=lanczos" -frames:v 1 -c:v libwebp -quality 76 "$dest/$screen-proof.webp"
  if ($LASTEXITCODE) { throw "Could not make overview for $($file.Name)" }

  if ($screen -in 'desktop-home', 'primary', 'alternative', 'mobile-home') {
    $crop = if ($screen -eq 'mobile-home') { 'crop=iw:680:0:0' } else { 'crop=iw:1120:0:0,scale=960:-1:flags=lanczos' }
    ffmpeg -nostdin -loglevel error -y -i $file.FullName -vf $crop -frames:v 1 -c:v libwebp -quality 83 "$dest/$screen-cover.webp"
    if ($LASTEXITCODE) { throw "Could not crop $($file.Name)" }
    $width = if ($screen -eq 'mobile-home') { 256 } else { 896 }
    ffmpeg -nostdin -loglevel error -y -i $file.FullName -vf "scale=${width}:-1:flags=lanczos" -frames:v 1 -c:v libwebp -quality 74 "$dest/$screen-strip.webp"
    if ($LASTEXITCODE) { throw "Could not scale $($file.Name)" }
  }
}
