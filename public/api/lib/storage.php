<?php
declare(strict_types=1);

const BACKUPS_TO_KEEP = 40;

/** An error whose message is safe to show in the dashboard. */
final class ApiError extends RuntimeException
{
    public function __construct(public readonly int $status, string $message)
    {
        parent::__construct($message);
    }
}

function web_root(): string
{
    return dirname(__DIR__, 2);
}

/** Private files live next to the web root, never inside it, so they have no public address. */
function data_dir(string $folder = ''): string
{
    $base = getenv('ASHANDEV_DATA_DIR') ?: dirname(web_root()) . '/ashandevpro-data';
    return ensure_dir($folder === '' ? $base : "$base/$folder", 0700);
}

function uploads_dir(string $folder = ''): string
{
    return ensure_dir(web_root() . '/uploads' . ($folder === '' ? '' : "/$folder"), 0755);
}

function ensure_dir(string $path, int $mode): string
{
    if (!is_dir($path) && !@mkdir($path, $mode, true) && !is_dir($path)) {
        throw new ApiError(500, 'The server cannot create the folder "' . basename($path) . '". Check the folder permissions in cPanel.');
    }
    return $path;
}

function encode_json(mixed $value): string
{
    return json_encode($value, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE | JSON_THROW_ON_ERROR);
}

function read_json(string $path): ?array
{
    if (!is_file($path)) {
        return null;
    }
    $value = json_decode((string) file_get_contents($path), true);
    if (!is_array($value)) {
        throw new ApiError(500, 'The file "' . basename($path) . '" is damaged. Restore it from a backup.');
    }
    return $value;
}

/** Writes to a temporary file first, so readers never see half a file. */
function write_file(string $path, string $data, int $mode): void
{
    $temporary = $path . '.' . bin2hex(random_bytes(4)) . '.tmp';
    if (@file_put_contents($temporary, $data) !== strlen($data)) {
        @unlink($temporary);
        throw new ApiError(500, 'The server could not save the file. The hosting account may be out of disk space.');
    }
    chmod($temporary, $mode);
    if (!rename($temporary, $path)) {
        @unlink($temporary);
        throw new ApiError(500, 'The server could not replace "' . basename($path) . '".');
    }
}

function with_lock(callable $work): mixed
{
    $handle = fopen(data_dir() . '/lock', 'c');
    if (!$handle || !flock($handle, LOCK_EX)) {
        throw new ApiError(500, 'The server could not lock the content file.');
    }
    try {
        return $work();
    } finally {
        flock($handle, LOCK_UN);
        fclose($handle);
    }
}

/** @return array{revision: int, savedAt: ?string, content: ?array} */
function load_content(): array
{
    return read_json(data_dir() . '/content.json') ?? ['revision' => 0, 'savedAt' => null, 'content' => null];
}

function save_content(array $content, int $expectedRevision): array
{
    return with_lock(function () use ($content, $expectedRevision): array {
        $current = load_content();
        if ($current['revision'] !== $expectedRevision) {
            throw new ApiError(409, 'The content was changed in another tab or device. Reload the dashboard, then make this change again.');
        }
        if ($current['content'] !== null) {
            write_file(data_dir('backups') . sprintf('/r%08d.json', $current['revision']), encode_json($current), 0600);
            $backups = backup_files();
            foreach (array_slice($backups, 0, max(0, count($backups) - BACKUPS_TO_KEEP)) as $old) {
                @unlink($old);
            }
        }
        $next = ['revision' => $current['revision'] + 1, 'savedAt' => gmdate('c'), 'content' => $content];
        write_file(data_dir() . '/content.json', encode_json($next), 0600);
        write_file(uploads_dir() . '/content.json', encode_json(public_content($content)), 0644);
        return $next;
    });
}

/** What visitors receive: published entries only. */
function public_content(array $content): array
{
    $isPublished = static fn (array $item): bool => $item['status'] === 'published';
    $content['projects'] = array_values(array_filter($content['projects'], $isPublished));
    $content['demos'] = array_values(array_filter($content['demos'], $isPublished));
    return $content;
}

/** @return string[] Oldest first. */
function backup_files(): array
{
    $files = glob(data_dir('backups') . '/r*.json') ?: [];
    sort($files);
    return $files;
}

function list_backups(): array
{
    $backups = [];
    foreach (array_reverse(backup_files()) as $file) {
        try {
            $backup = read_json($file);
        } catch (ApiError) {
            continue;
        }
        $backups[] = [
            'revision' => $backup['revision'],
            'savedAt' => $backup['savedAt'],
            'projects' => count($backup['content']['projects']),
            'demos' => count($backup['content']['demos']),
        ];
    }
    return $backups;
}

function restore_backup(int $revision, int $expectedRevision): array
{
    $backup = read_json(data_dir('backups') . sprintf('/r%08d.json', $revision));
    if ($backup === null) {
        throw new ApiError(404, 'That backup no longer exists.');
    }
    return save_content(clean_content($backup['content']), $expectedRevision);
}
