<?php
declare(strict_types=1);

const SESSION_HOURS = 12;
const MAX_FAILURES = 5;
const LOCKOUT_SECONDS = 900;
const MIN_PASSWORD_LENGTH = 10;

function admin_file(): string
{
    return data_dir() . '/admin.json';
}

function start_admin_session(): void
{
    $secure = ($_SERVER['HTTPS'] ?? 'off') !== 'off' && ($_SERVER['HTTPS'] ?? '') !== '';
    ini_set('session.use_strict_mode', '1');
    ini_set('session.gc_maxlifetime', (string) (SESSION_HOURS * 3600));
    ini_set('session.gc_probability', '1');
    ini_set('session.gc_divisor', '100');
    session_save_path(data_dir('sessions'));
    session_name('ashandev_admin');
    session_set_cookie_params([
        'lifetime' => 0,
        'path' => '/api/',
        'secure' => $secure,
        'httponly' => true,
        'samesite' => 'Strict',
    ]);
    session_start();
}

function is_signed_in(?array $admin): bool
{
    return $admin !== null
        && isset($_SESSION['version'], $_SESSION['since'])
        && hash_equals($admin['version'], $_SESSION['version'])
        && time() - $_SESSION['since'] < SESSION_HOURS * 3600;
}

function sign_in(array $admin): void
{
    session_regenerate_id(true);
    $_SESSION = ['version' => $admin['version'], 'since' => time(), 'csrf' => bin2hex(random_bytes(32))];
}

function sign_out(): void
{
    $_SESSION = [];
    session_regenerate_id(true);
}

/** Stops the request unless it comes from the signed-in dashboard. */
function require_admin(): void
{
    if (!is_signed_in(read_json(admin_file()))) {
        throw new ApiError(401, 'Your session has ended. Please sign in again.');
    }
    if ($_SERVER['REQUEST_METHOD'] === 'POST'
        && !hash_equals($_SESSION['csrf'], (string) ($_SERVER['HTTP_X_CSRF_TOKEN'] ?? ''))) {
        throw new ApiError(401, 'This page is out of date. Please sign in again.');
    }
}

/**
 * The code proves that whoever creates the password can read files on the
 * hosting account, so a stranger cannot claim a freshly deployed dashboard.
 */
function setup_code(): string
{
    $file = data_dir() . '/setup-code.txt';
    if (!is_file($file)) {
        write_file($file, strtoupper(implode('-', str_split(bin2hex(random_bytes(10)), 5))) . "\n", 0600);
    }
    return trim((string) file_get_contents($file));
}

function set_password(string $password): array
{
    if (strlen($password) < MIN_PASSWORD_LENGTH) {
        throw new ApiError(422, 'Use a password of at least ' . MIN_PASSWORD_LENGTH . ' characters.');
    }
    if (strlen($password) > 72) {
        throw new ApiError(422, 'Use a password of at most 72 characters.');
    }
    // A new version signs out every other device.
    $admin = ['hash' => password_hash($password, PASSWORD_BCRYPT), 'version' => bin2hex(random_bytes(16))];
    write_file(admin_file(), encode_json($admin), 0600);
    return $admin;
}

/** Runs a password or code check, and blocks an address after too many wrong tries. */
function check_secret(callable $check, string $message): void
{
    $file = data_dir() . '/attempts.json';
    $key = hash('sha256', (string) ($_SERVER['REMOTE_ADDR'] ?? ''));

    // Count the try before checking it, so parallel guesses cannot slip past the limit.
    with_lock(function () use ($file, $key): void {
        $recent = array_filter(read_attempts($file), static fn (array $entry): bool => $entry['at'] > time() - LOCKOUT_SECONDS);
        if (($recent[$key]['count'] ?? 0) >= MAX_FAILURES) {
            throw new ApiError(429, 'Too many wrong tries. Wait 15 minutes, then try again.');
        }
        $recent[$key] = ['count' => ($recent[$key]['count'] ?? 0) + 1, 'at' => time()];
        write_file($file, encode_json($recent), 0600);
    });

    if (!$check()) {
        throw new ApiError(403, $message);
    }

    with_lock(function () use ($file, $key): void {
        $attempts = read_attempts($file);
        unset($attempts[$key]);
        write_file($file, encode_json($attempts), 0600);
    });
}

function read_attempts(string $file): array
{
    $attempts = is_file($file) ? json_decode((string) file_get_contents($file), true) : [];
    return is_array($attempts) ? $attempts : [];
}
