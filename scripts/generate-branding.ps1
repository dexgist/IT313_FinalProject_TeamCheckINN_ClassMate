Add-Type -AssemblyName System.Drawing

$assetDirectory = Join-Path $PSScriptRoot '../assets/images'

function New-RoundedRectanglePath($x, $y, $width, $height, $radius) {
  $path = [System.Drawing.Drawing2D.GraphicsPath]::new()
  $diameter = $radius * 2
  $path.AddArc($x, $y, $diameter, $diameter, 180, 90)
  $path.AddArc(($x + $width - $diameter), $y, $diameter, $diameter, 270, 90)
  $path.AddArc(($x + $width - $diameter), ($y + $height - $diameter), $diameter, $diameter, 0, 90)
  $path.AddArc($x, ($y + $height - $diameter), $diameter, $diameter, 90, 90)
  $path.CloseFigure()
  return $path
}

function Save-ClassMateIcon($name, $size, $background, $monochrome) {
  $bitmap = [System.Drawing.Bitmap]::new($size, $size)
  $graphics = [System.Drawing.Graphics]::FromImage($bitmap)
  $graphics.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
  $graphics.ScaleTransform(($size / 1024), ($size / 1024))
  if ($background) { $graphics.Clear([System.Drawing.ColorTranslator]::FromHtml('#4361EE')) }
  $white = [System.Drawing.SolidBrush]::new([System.Drawing.Color]::White)
  $blue = [System.Drawing.SolidBrush]::new([System.Drawing.ColorTranslator]::FromHtml('#4361EE'))
  $ink = if ($monochrome) { [System.Drawing.SolidBrush]::new([System.Drawing.Color]::Transparent) } else { $blue }
  $calendar = New-RoundedRectanglePath 250 278 524 496 76
  $graphics.FillPath($white, $calendar)
  $calendar.Dispose()
  if ($monochrome) { $graphics.CompositingMode = [System.Drawing.Drawing2D.CompositingMode]::SourceCopy }
  $header = New-RoundedRectanglePath 314 389 396 24 12
  $graphics.FillPath($ink, $header)
  $header.Dispose()
  foreach ($x in @(355, 485, 615)) {
    $binding = New-RoundedRectanglePath $x 231 46 102 23
    $graphics.FillPath($white, $binding)
    $binding.Dispose()
  }
  foreach ($point in @(@(336, 467), @(465, 467), @(336, 592), @(465, 592))) {
    $square = New-RoundedRectanglePath $point[0] $point[1] 68 68 18
    $graphics.FillPath($ink, $square)
    $square.Dispose()
  }
  $penColor = if ($monochrome) { [System.Drawing.Color]::Transparent } else { [System.Drawing.ColorTranslator]::FromHtml('#4361EE') }
  $pen = [System.Drawing.Pen]::new($penColor, 22)
  $pen.StartCap = [System.Drawing.Drawing2D.LineCap]::Round
  $pen.EndCap = [System.Drawing.Drawing2D.LineCap]::Round
  $pen.LineJoin = [System.Drawing.Drawing2D.LineJoin]::Round
  $graphics.DrawLines($pen, [System.Drawing.Point[]]@([System.Drawing.Point]::new(589, 619), [System.Drawing.Point]::new(614, 644), [System.Drawing.Point]::new(669, 587)))
  $pen.Dispose()
  $bitmap.Save((Join-Path $assetDirectory $name), [System.Drawing.Imaging.ImageFormat]::Png)
  if ($monochrome) { $ink.Dispose() }
  $white.Dispose(); $blue.Dispose(); $graphics.Dispose(); $bitmap.Dispose()
}

Save-ClassMateIcon 'icon.png' 1024 $true $false
Save-ClassMateIcon 'android-icon-foreground.png' 1024 $false $false
Save-ClassMateIcon 'android-icon-monochrome.png' 1024 $false $true
Save-ClassMateIcon 'splash-icon.png' 1024 $false $false
Save-ClassMateIcon 'favicon.png' 64 $true $false
