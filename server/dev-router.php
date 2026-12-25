<?php
/*
 * Local development only: `npm run dev:api`.
 * PHP's built-in server ignores .htaccess, so this repeats the one rule that
 * matters locally: the headers for compressed Unity builds.
 */
$path = rawurldecode((string) parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH));
$file = realpath($_SERVER['DOCUMENT_ROOT'] . $path);
$uploads = realpath($_SERVER['DOCUMENT_ROOT'] . '/uploads');

if ($file && $uploads && str_starts_with($file, $uploads . DIRECTORY_SEPARATOR) && preg_match('/\.(\w+)\.(gz|br)$/', $file, $match)) {
    $types = ['wasm' => 'application/wasm', 'js' => 'application/javascript'];
    header('Content-Type: ' . ($types[$match[1]] ?? 'application/octet-stream'));
    header('Content-Encoding: ' . ($match[2] === 'gz' ? 'gzip' : 'br'));
    header('Content-Length: ' . filesize($file));
    readfile($file);
    return true;
}
return false;
