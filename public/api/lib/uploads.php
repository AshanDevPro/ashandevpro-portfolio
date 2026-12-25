<?php
declare(strict_types=1);

const MAX_UPLOAD_BYTES = 1024 * 1024 * 1024;
const MAX_BUILD_BYTES = 2 * 1024 * 1024 * 1024;
const MAX_BUILD_FILES = 10000;

/** Largest piece one request may carry on this server. Bigger files are sent in several pieces. */
function chunk_size(): int
{
    $limits = [4 * 1024 * 1024];
    foreach (['upload_max_filesize' => 0, 'post_max_size' => 64 * 1024] as $setting => $overhead) {
        $bytes = ini_bytes((string) ini_get($setting));
        if ($bytes > 0) {
            $limits[] = $bytes - $overhead;
        }
    }
    return max(64 * 1024, min($limits));
}

function ini_bytes(string $value): int
{
    $units = ['k' => 1024, 'm' => 1024 ** 2, 'g' => 1024 ** 3];
    return (int) ((float) $value * ($units[strtolower(substr(trim($value), -1))] ?? 1));
}

function partial_file(mixed $uploadId): string
{
    if (!is_string($uploadId) || !preg_match('/^[a-f0-9]{32}$/D', $uploadId)) {
        throw new ApiError(422, 'The upload is not valid.');
    }
    return data_dir('incoming') . "/$uploadId.part";
}

function receive_chunk(): array
{
    $file = partial_file($_POST['uploadId'] ?? null);
    $offset = (int) ($_POST['offset'] ?? -1);
    $chunk = $_FILES['chunk'] ?? null;
    if (!is_array($chunk) || $chunk['error'] !== UPLOAD_ERR_OK || !is_uploaded_file($chunk['tmp_name'])) {
        throw new ApiError(422, 'Part of the file did not arrive. Please try again.');
    }
    if ($offset === 0) {
        remove_stale_uploads();
    }

    clearstatcache();
    $received = is_file($file) ? filesize($file) : 0;
    if ($offset + $chunk['size'] === $received) {
        return ['received' => $received]; // A repeat of a piece whose answer got lost.
    }
    if ($offset !== $received) {
        throw new ApiError(422, 'The upload was interrupted. Please start it again.');
    }
    if ($received + $chunk['size'] > MAX_UPLOAD_BYTES) {
        @unlink($file);
        throw new ApiError(413, 'Files can be up to 1 GB.');
    }

    $from = fopen($chunk['tmp_name'], 'rb');
    $to = fopen($file, 'ab');
    $copied = $from && $to ? stream_copy_to_stream($from, $to) : false;
    if ($from) {
        fclose($from);
    }
    if ($to) {
        fclose($to);
    }
    if ($copied !== $chunk['size']) {
        @unlink($file);
        throw new ApiError(500, 'The server could not store the file. The hosting account may be out of disk space.');
    }
    return ['received' => $received + $copied];
}

function remove_stale_uploads(): void
{
    foreach (glob(data_dir('incoming') . '/*.part') ?: [] as $file) {
        if (filemtime($file) < time() - 86400) {
            @unlink($file);
        }
    }
}

function finish_upload(array $body): array
{
    $file = partial_file($body['uploadId'] ?? null);
    if (!is_file($file) || filesize($file) !== (int) ($body['size'] ?? -1)) {
        throw new ApiError(422, 'The upload is not complete. Please try again.');
    }
    $name = file_slug((string) ($body['name'] ?? ''));
    try {
        return match ($body['kind'] ?? null) {
            'image' => store_media($file, $name, image_extension($file)),
            'video' => store_media($file, $name, video_extension($file)),
            'webgl' => extract_build($file, $name),
            default => throw new ApiError(422, 'This kind of file is not supported.'),
        };
    } finally {
        @unlink($file);
    }
}

function file_slug(string $name): string
{
    $slug = trim((string) preg_replace('/[^a-z0-9]+/', '-', strtolower(pathinfo($name, PATHINFO_FILENAME))), '-');
    return $slug === '' ? 'file' : rtrim(substr($slug, 0, 50), '-');
}

function store_media(string $file, string $name, string $extension): array
{
    $folder = gmdate('Y-m');
    $target = "$name-" . bin2hex(random_bytes(4)) . ".$extension";
    $size = filesize($file);
    $path = uploads_dir("media/$folder") . "/$target";
    if (!rename($file, $path)) {
        throw new ApiError(500, 'The server could not store the file.');
    }
    chmod($path, 0644);
    return ['url' => "/uploads/media/$folder/$target", 'size' => $size];
}

/** The extension comes from the file's contents, never from its name. */
function image_extension(string $file): string
{
    $info = @getimagesize($file);
    $extension = $info ? ([
        IMAGETYPE_JPEG => 'jpg',
        IMAGETYPE_PNG => 'png',
        IMAGETYPE_GIF => 'gif',
        IMAGETYPE_WEBP => 'webp',
        19 => 'avif', // IMAGETYPE_AVIF, which older PHP versions do not define.
    ][$info[2]] ?? null) : null;
    return $extension ?? throw new ApiError(422, 'This is not a supported image. Use JPG, PNG, WebP, GIF or AVIF.');
}

function video_extension(string $file): string
{
    $start = (string) file_get_contents($file, false, null, 0, 12);
    if (substr($start, 4, 4) === 'ftyp' && substr($start, 8, 4) !== 'qt  ') {
        return 'mp4';
    }
    if (substr($start, 0, 4) === "\x1A\x45\xDF\xA3") {
        return 'webm';
    }
    throw new ApiError(422, 'This is not a supported video. Use MP4 (H.264) or WebM.');
}

/** Unpacks a WebGL build into its own folder and returns the address of its start page. */
function extract_build(string $file, string $name): array
{
    if (!class_exists('ZipArchive')) {
        throw new ApiError(500, 'ZIP support is turned off on this server. In cPanel, open "Select PHP Version" and turn on the "zip" extension.');
    }
    @set_time_limit(300);
    ignore_user_abort(true);

    $zip = new ZipArchive();
    if ($zip->open($file) !== true) {
        throw new ApiError(422, 'This is not a valid ZIP file. Zip your WebGL build folder and upload that.');
    }
    $folder = "$name-" . bin2hex(random_bytes(4));
    $target = uploads_dir('games') . "/$folder";
    try {
        [$entries, $skipped] = plan_build($zip);
        ensure_dir($target, 0755);
        foreach ($entries as $path => $entry) {
            extract_entry($zip, $entry, "$target/$path");
        }
        $size = fit_unity_page("$target/index.html");
        return [
            'url' => "/uploads/games/$folder/index.html",
            'size' => array_sum(array_column($entries, 'size')),
            'files' => count($entries),
            'skipped' => $skipped,
            'aspectRatio' => $size,
        ];
    } catch (Throwable $error) {
        remove_folder($target);
        throw $error;
    } finally {
        $zip->close();
    }
}

/**
 * Decides which files to unpack, with paths relative to the folder that holds index.html.
 *
 * @return array{0: array<string, array{index: int, size: int}>, 1: int}
 */
function plan_build(ZipArchive $zip): array
{
    if ($zip->numFiles > MAX_BUILD_FILES) {
        throw new ApiError(422, 'This ZIP holds too many files. The limit is ' . MAX_BUILD_FILES . '.');
    }
    $files = [];
    $skipped = 0;
    $total = 0;
    $root = null;
    for ($index = 0; $index < $zip->numFiles; $index++) {
        $stat = $zip->statIndex($index);
        // Windows tools sometimes write backslashes.
        $path = $stat ? str_replace('\\', '/', $stat['name']) : '';
        if ($path === '' || str_ends_with($path, '/') || str_starts_with($path, '__MACOSX/')) {
            continue;
        }
        if (!is_safe_path($path)) {
            $skipped++;
            continue;
        }
        $total += $stat['size'];
        if ($total > MAX_BUILD_BYTES) {
            throw new ApiError(422, 'This build is larger than 2 GB when unpacked.');
        }
        $files[$path] = ['index' => $index, 'size' => $stat['size']];
        if (basename($path) === 'index.html') {
            $parent = substr($path, 0, -strlen('index.html'));
            if ($root === null || substr_count($parent, '/') < substr_count($root, '/')) {
                $root = $parent;
            }
        }
    }
    if ($root === null) {
        throw new ApiError(422, 'No index.html found in this ZIP. Zip the whole folder that Unity (or your engine) created for the WebGL build.');
    }
    $entries = [];
    foreach ($files as $path => $entry) {
        if ($root === '' || str_starts_with((string) $path, $root)) {
            $entries[substr((string) $path, strlen($root))] = $entry;
        }
    }
    return [$entries, $skipped];
}

/** Rejects paths that leave the folder, hidden files, and anything a web server might run. */
function is_safe_path(string $path): bool
{
    if (str_starts_with($path, '/') || preg_match('/[\x00-\x1F:*?"<>|]/', $path)) {
        return false;
    }
    foreach (explode('/', $path) as $part) {
        if ($part === '' || $part[0] === '.' || strlen($part) > 200) {
            return false;
        }
    }
    return !preg_match('/\.(php\d*|phtml|phar|phps|pht|cgi|pl|py|rb|sh|asp|aspx|jsp|shtml)(\.|$)/i', basename($path));
}

function extract_entry(ZipArchive $zip, array $entry, string $path): void
{
    ensure_dir(dirname($path), 0755);
    // Copying the contents (rather than extractTo) also means links inside the ZIP are never followed.
    $from = $zip->getStream((string) $zip->getNameIndex($entry['index']));
    $to = $from ? fopen($path, 'wb') : false;
    $copied = $to ? stream_copy_to_stream($from, $to, $entry['size'] + 1) : false;
    if ($from) {
        fclose($from);
    }
    if ($to) {
        fclose($to);
    }
    if ($copied !== $entry['size']) {
        throw new ApiError(422, 'The ZIP file is damaged, or the hosting account is out of disk space.');
    }
    chmod($path, 0644);
}

/**
 * Unity's standard page shows the game at a fixed size with a footer below it.
 * This makes the game fill the player instead. Other pages are left alone.
 *
 * @return ?float The width / height set in Unity, when known.
 */
function fit_unity_page(string $path): ?float
{
    $html = (string) file_get_contents($path);
    if (!str_contains($html, 'id="unity-canvas"')) {
        return null;
    }
    $style = '<style>html,body{margin:0;height:100%;overflow:hidden;background:#000}'
        . '#unity-container{position:fixed!important;inset:0!important;width:100%!important;height:100%!important;transform:none!important}'
        . '#unity-canvas{width:100%!important;height:100%!important}'
        . '#unity-footer{display:none!important}</style>';
    $changed = preg_replace('~</head>~i', $style . '</head>', $html, 1, $count);
    if ($count === 1 && is_string($changed)) {
        file_put_contents($path, $changed);
    }
    if (preg_match('~<canvas[^>]*\bid="unity-canvas"[^>]*>~i', $html, $canvas)
        && preg_match('~\bwidth="?(\d+)~', $canvas[0], $width)
        && preg_match('~\bheight="?(\d+)~', $canvas[0], $height)
        && $height[1] > 0) {
        return clean_ratio($width[1] / $height[1]);
    }
    return null;
}

function remove_folder(string $path): void
{
    if (!is_dir($path)) {
        return;
    }
    $items = new RecursiveIteratorIterator(
        new RecursiveDirectoryIterator($path, FilesystemIterator::SKIP_DOTS),
        RecursiveIteratorIterator::CHILD_FIRST,
    );
    foreach ($items as $item) {
        $item->isDir() && !$item->isLink() ? @rmdir($item->getPathname()) : @unlink($item->getPathname());
    }
    @rmdir($path);
}

function list_uploads(): array
{
    $uploads = [];
    foreach (glob(uploads_dir('media') . '/*/*') ?: [] as $file) {
        $uploads[] = [
            'url' => '/uploads/media/' . basename(dirname($file)) . '/' . basename($file),
            'kind' => preg_match('/\.(mp4|webm)$/', $file) ? 'video' : 'image',
            'size' => filesize($file),
            'modified' => gmdate('c', filemtime($file)),
        ];
    }
    foreach (glob(uploads_dir('games') . '/*', GLOB_ONLYDIR) ?: [] as $folder) {
        $size = 0;
        foreach (new RecursiveIteratorIterator(new RecursiveDirectoryIterator($folder, FilesystemIterator::SKIP_DOTS)) as $file) {
            $size += $file->getSize();
        }
        $uploads[] = [
            'url' => '/uploads/games/' . basename($folder) . '/index.html',
            'kind' => 'webgl',
            'size' => $size,
            'modified' => gmdate('c', filemtime($folder)),
        ];
    }
    usort($uploads, static fn (array $a, array $b): int => $b['modified'] <=> $a['modified']);
    return $uploads;
}

function delete_upload(mixed $url): void
{
    $isMedia = is_string($url) && preg_match('~^/uploads/media/\d{4}-\d{2}/[a-z0-9-]+\.[a-z0-9]+$~D', $url);
    $isGame = is_string($url) && preg_match('~^/uploads/games/[a-z0-9-]+/index\.html$~D', $url);
    if (!$isMedia && !$isGame) {
        throw new ApiError(422, 'This file cannot be deleted.');
    }
    $address = $isGame ? dirname($url) . '/' : $url;
    with_lock(function () use ($address, $isGame): void {
        if (str_contains(encode_json(load_content()['content']), $address)) {
            throw new ApiError(409, 'This file is still used on your site. Remove it from the project or demo first.');
        }
        $path = web_root() . rtrim($address, '/');
        if ($isGame) {
            remove_folder($path);
        } else {
            @unlink($path);
        }
        if (file_exists($path)) {
            throw new ApiError(500, 'The server could not delete the file.');
        }
    });
}
