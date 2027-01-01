<?php
// ugojoe.studio: countdown image for email offers.
// timer.php?d=<deadline as a Unix timestamp> shows the hours and minutes left, worked out
// each time the email is opened. After the deadline it shows a "time is up" card.
declare(strict_types=1);
$d = isset($_GET['d']) ? (int) $_GET['d'] : 0;
$left = $d > 0 ? intdiv(max(0, $d - time()) + 59, 60) : 0; // minutes, rounded up
if ($left > 1440) { $left = 1440; }
$file = __DIR__ . '/assets/timer/m' . str_pad((string) $left, 4, '0', STR_PAD_LEFT) . '.png';
if (!is_file($file)) { http_response_code(404); exit; }
header('Content-Type: image/png');
header('Content-Length: ' . filesize($file));
header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');
header('Pragma: no-cache');
header('Expires: Thu, 01 Jan 1970 00:00:00 GMT');
readfile($file);
