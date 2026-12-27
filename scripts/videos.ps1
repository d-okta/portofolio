$ErrorActionPreference = 'Stop'
$root = Split-Path $PSScriptRoot -Parent
$source = Join-Path $root 'media-src\portofolio'
$out = Join-Path $root 'public\video'
New-Item -ItemType Directory -Path $out -Force | Out-Null

# Web slug, original filename, start and poster offset (seconds).
$clips = @(
  @('campaign', 'CAMPAIGN.mp4', 12, 4),
  @('soc', 'SOC Final.mp4', 10, 3),
  @('cinematic-landscape', 'CINEMATIC LANDSCAPE.mp4', 8, 1.6),
  @('speech-contest', 'SPEECH CONTEST.mp4', 102, 4),
  @('ade', 'ADE.mp4', 28, 4),
  @('ade-2', 'ADE (2).mp4', 203, 4),
  @('hold-video', 'HOLD VIDEO(6).mp4', 0, 2.8),
  @('ultah-nabil', 'ULTAH NABIL (2 MINUTE VERSION).mp4', 38, 4),
  @('konten-bc', 'Konten BC.mp4', 4, 2.6),
  @('islc', 'ISLC FINAL.mp4', 50, 4),
  @('ruang-talks-2', 'RUANG TALKS #2.mp4', 18, 5),
  @('nia', 'VIDEO 1 - NIA.mp4', 2, 4),
  @('ai-perspective', '1208(1).mp4', 12, 4),
  @('its-creafest', 'video ITS CREAFEST.mp4', 60, 4)
)
$encode = @('-an', '-map_metadata', '-1', '-c:v', 'libx264', '-crf', '25', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-movflags', '+faststart')
foreach ($clip in $clips) {
  $slug, $file, $start, $poster = $clip
  $path = Join-Path $source $file
  if (!(Test-Path -LiteralPath $path)) { throw "Missing $file" }
  ffmpeg -nostdin -v error -y -ss $start -i $path -t 8 -map 0:v:0 -vf "fps=24,scale='min(iw,1280)':'min(ih,1280)':force_original_aspect_ratio=decrease:force_divisible_by=2,setsar=1" @encode "$out\$slug.mp4"
  if ($LASTEXITCODE) { throw "Could not encode $file" }
  ffmpeg -nostdin -v error -y -ss $poster -i "$out\$slug.mp4" -frames:v 1 -c:v libwebp -quality 83 "$out\$slug.webp"
  if ($LASTEXITCODE) { throw "Could not make poster for $file" }
  Write-Output $slug
}

ffmpeg -nostdin -v error -y -i "$out\campaign.mp4" -vf "fps=1/2,scale=128:72,tile=4x1:padding=4:color=0x0E0E0E" -frames:v 1 -c:v libwebp -quality 82 "$out\campaign-strip.webp"
if ($LASTEXITCODE) { throw 'Could not make the campaign filmstrip' }

# Group portrait shots to preserve their framing in the landscape reel.
$inputs = @()
$graph = ''
for ($i=0; $i -lt $clips.Count; $i++) {
  $inputs += @('-ss', '1', '-t', '2', '-i', "$out\$($clips[$i][0]).mp4")
  $box = if ($i -lt 8) { '1280:720' } else { '400:720' }
  $graph += "[${i}:v]scale=${box}:force_original_aspect_ratio=decrease:force_divisible_by=2,pad=${box}:(ow-iw)/2:(oh-ih)/2:color=0x0E0E0E,setsar=1,setpts=PTS-STARTPTS[s$i];"
}
$graph += '[s8][s9][s10]hstack=inputs=3,pad=1280:720:40:0:color=0x0E0E0E[portrait1];'
$graph += '[s11][s12][s13]hstack=inputs=3,pad=1280:720:40:0:color=0x0E0E0E[portrait2];'
$graph += '[s0][s1][portrait1][s3][s4][s5][portrait2][s6][s7][s2]concat=n=10:v=1:a=0[reel]'
ffmpeg -nostdin -v error -y @inputs -filter_complex $graph -map '[reel]' @encode "$out\showreel.mp4"
if ($LASTEXITCODE) { throw 'Could not encode showreel' }
ffmpeg -nostdin -v error -y -ss 2 -i "$out\cinematic-landscape.mp4" -frames:v 1 -c:v libwebp -quality 83 "$out\showreel.webp"
if ($LASTEXITCODE) { throw 'Could not make showreel poster' }
