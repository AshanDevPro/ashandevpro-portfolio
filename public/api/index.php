<?php
declare(strict_types=1);

/*
 * The admin dashboard's server side. Every request is
 * /api/index.php?action=<name>: GET to read, POST to change something.
 */

if (PHP_VERSION_ID < 80100) {
    http_response_code(500);
    header('Content-Type: application/json');
    echo '{"error":"The dashboard needs PHP 8.1 or newer. In cPanel, open \\"Select PHP Version\\" and choose a newer version."}';
    exit;
}

require __DIR__ . '/lib/storage.php';
require __DIR__ . '/lib/validate.php';
require __DIR__ . '/lib/auth.php';
require __DIR__ . '/lib/uploads.php';

ini_set('display_errors', '0');
set_error_handler(static function (int $level, string $message, string $file, int $line): bool {
    if (!(error_reporting() & $level)) {
        return false; // Silenced with @.
    }
    throw new ErrorException($message, 0, $level, $file, $line);
});

function session_info(): array
{
    $admin = read_json(admin_file());
    if ($admin === null) {
        setup_code(); // Makes sure the file is there for the owner to read.
    }
    $signedIn = is_signed_in($admin);
    return [
        'configured' => $admin !== null,
        'signedIn' => $signedIn,
        'csrf' => $signedIn ? $_SESSION['csrf'] : '',
        'chunkSize' => chunk_size(),
    ];
}

function json_body(): array
{
    // Other sites can only send this content type with permission, which they do not have.
    if (!str_starts_with((string) ($_SERVER['CONTENT_TYPE'] ?? ''), 'application/json')) {
        throw new ApiError(415, 'The request is not valid.');
    }
    $body = json_decode((string) file_get_contents('php://input'), true);
    if (!is_array($body)) {
        throw new ApiError(400, 'The request is not valid.');
    }
    return $body;
}

function handle(string $request): array
{
    switch ($request) {
        case 'GET session':
            return session_info();

        case 'POST setup':
            $body = json_body();
            if (read_json(admin_file()) !== null) {
                throw new ApiError(409, 'A password has already been set. Reload the page to sign in.');
            }
            $code = strtoupper(trim((string) ($body['code'] ?? '')));
            check_secret(static fn (): bool => hash_equals(setup_code(), $code), 'That setup code is not correct.');
            sign_in(set_password((string) ($body['password'] ?? '')));
            @unlink(data_dir() . '/setup-code.txt');
            return session_info();

        case 'POST login':
            $body = json_body();
            $admin = read_json(admin_file());
            check_secret(
                static fn (): bool => $admin !== null && password_verify((string) ($body['password'] ?? ''), $admin['hash']),
                'That password is not correct.',
            );
            sign_in($admin);
            return session_info();
    }

    require_admin();
    if ($request === 'POST logout') {
        sign_out();
        return session_info();
    }
    if ($request === 'POST password') {
        $body = json_body();
        $admin = read_json(admin_file());
        check_secret(
            static fn (): bool => password_verify((string) ($body['current'] ?? ''), $admin['hash']),
            'Your current password is not correct.',
        );
        sign_in(set_password((string) ($body['next'] ?? '')));
        return session_info();
    }

    session_write_close(); // Lets a long upload run without blocking other requests.
    switch ($request) {
        case 'GET content':
            return load_content();
        case 'POST save':
            $body = json_body();
            return save_content(clean_content($body['content'] ?? null), (int) ($body['revision'] ?? -1));
        case 'GET backups':
            return ['backups' => list_backups()];
        case 'POST restore':
            $body = json_body();
            return restore_backup((int) ($body['backup'] ?? -1), (int) ($body['revision'] ?? -1));
        case 'POST upload-chunk':
            return receive_chunk();
        case 'POST upload-finish':
            return finish_upload(json_body());
        case 'GET uploads':
            return ['uploads' => list_uploads()];
        case 'POST delete-upload':
            delete_upload(json_body()['url'] ?? null);
            return ['deleted' => true];
    }
    throw new ApiError(404, 'Unknown request.');
}

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');

try {
    start_admin_session();
    $answer = handle($_SERVER['REQUEST_METHOD'] . ' ' . (string) ($_GET['action'] ?? ''));
} catch (ApiError $error) {
    http_response_code($error->status);
    $answer = ['error' => $error->getMessage()];
} catch (Throwable $error) {
    error_log('Admin API: ' . $error);
    http_response_code(500);
    $answer = ['error' => 'Something went wrong on the server. The details are in the PHP error log in cPanel.'];
}
echo encode_json($answer);
