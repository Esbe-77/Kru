# Plays the recorded lines to Windows' own speech recogniser and lists the ones it mishears. -dir = the check folder made by voice.py
param([string]$dir,[int]$part=0,[int]$parts=1)
Add-Type -AssemblyName System.Speech
$lines=[IO.File]::ReadAllLines("$dir\lines.txt",[Text.Encoding]::UTF8)
$r=New-Object System.Speech.Recognition.SpeechRecognitionEngine([Globalization.CultureInfo]([System.Speech.Recognition.SpeechRecognitionEngine]::InstalledRecognizers()[0].Culture))
$plain={param($t) (($t -replace '[^A-Za-z ]','') -replace ' +',' ').Trim().ToLower()}
$known=if(Test-Path "$dir\all.txt"){[IO.File]::ReadAllLines("$dir\all.txt",[Text.Encoding]::UTF8)}else{$lines}
$all=$known|%{& $plain $_}|Select-Object -Unique
$g=New-Object System.Speech.Recognition.GrammarBuilder; $g.Culture=$r.RecognizerInfo.Culture; $g.Append((New-Object System.Speech.Recognition.Choices(,[string[]]$all)))
$r.LoadGrammar((New-Object System.Speech.Recognition.Grammar($g)))
$ok=0;$n=0;$bad=@()
for($i=$part;$i -lt $lines.Count;$i+=$parts){$n++;$want=& $plain $lines[$i];$r.SetInputToWaveFile(("{0}\{1:d4}.wav" -f $dir,$i));$x=$null;try{$x=$r.Recognize()}catch{};$got=if($x){$x.Text}else{'(nothing)'};if($got -eq $want){$ok++}else{$bad+="$i $want => $got"}}
"heard right: $ok of $n"; $bad
