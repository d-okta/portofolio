# Regenerate publishable artwork only; the supplied PNGs stay in the source folder.
param([string]$Source = 'D:\PORTO DESAIN')
$ErrorActionPreference = 'Stop'
$output = Join-Path (Split-Path $PSScriptRoot -Parent) 'public/img/graphics'
New-Item -ItemType Directory -Force $output | Out-Null

$files = [ordered]@{
  'feed sb (1)' = 'smekten-panorama'; '1' = 'jurnalistik'; '2' = 'donor-darah'; '3' = 'tahun-baru';
  'es lumut (1)' = 'es-lumut'; 'FEED IG CB (1)' = 'character-building'; 'IDC SB (4)' = 'media-crew';
  'OPEN RECRUITMENT (4)' = 'black-broadcast'; 'PRINTKU (1)' = 'warung-print'
}
foreach ($n in 1,2,5,6,7,16,18,19,20,21,22,23) { $files["FEED IG SMEKTEN/$n"] = "smekten-$n" }

# Paid-order and recruitment posters contain printed contact details. Mask before either resize.
$masks = @{
  'es-lumut' = 'drawbox=x=iw*.736:y=ih*.929:w=iw*.222:h=ih*.027:color=white:t=fill';
  'black-broadcast' = 'drawbox=x=iw*.403:y=ih*.927:w=iw*.231:h=ih*.04:color=0x111110:t=fill';
  'warung-print' = 'drawbox=x=iw*.231:y=ih*.942:w=iw*.21:h=ih*.033:color=0x192846:t=fill,drawbox=x=iw*.435:y=ih*.505:w=iw*.5:h=ih*.197:color=0x21435F:t=fill,drawbox=x=iw*.11:y=ih*.832:w=iw*.038:h=ih*.019:color=0x131413:t=fill'
}
foreach ($entry in $files.GetEnumerator()) {
  $id = $entry.Value
  $sourceFile = (Get-Item -LiteralPath (Join-Path $Source ($entry.Key + '.png'))).FullName
  foreach ($size in 720,2400) {
    $scale = "scale=w='min(iw,$size)':h='min(ih,$size)':force_original_aspect_ratio=decrease:flags=lanczos"
    $filter = if ($masks[$id]) { $masks[$id] + ',' + $scale } else { $scale }
    $name = if ($size -eq 720) { "$id-small" } else { $id }
    ffmpeg -nostdin -hide_banner -loglevel error -y -i $sourceFile -vf $filter -frames:v 1 -map_metadata -1 -c:v libwebp -quality 90 "$output/$name.webp"
    if ($LASTEXITCODE) { throw "Failed to export $name" }
  }
}
