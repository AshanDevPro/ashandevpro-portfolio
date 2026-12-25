<?php
declare(strict_types=1);

/*
 * Rebuilds the content from known fields only, so whatever is saved always has
 * the shape described in src/content/types.ts. Keep the two files in step.
 */

const DEVICES = ['phone-portrait', 'phone-landscape', 'monitor', 'laptop', 'browser'];

function clean_content(mixed $input): array
{
    if (!is_array($input)) {
        throw new ApiError(422, 'The content is missing.');
    }
    $categories = clean_list($input['categories'] ?? null, 50, static fn (array $item): array => [
        'id' => clean_id($item['id'] ?? null, 'category'),
        'label' => clean_text($item['label'] ?? null, 60, 'Category name', true),
    ]);
    require_unique_ids($categories, 'categories');
    $categoryIds = array_column($categories, 'id');

    $projects = clean_list($input['projects'] ?? null, 500, static fn (array $item): array => clean_project($item, $categoryIds));
    require_unique_ids($projects, 'projects');
    $projectIds = array_column($projects, 'id');

    $demos = clean_list($input['demos'] ?? null, 500, static fn (array $item): array => clean_demo($item, $projectIds));
    require_unique_ids($demos, 'game demos');

    return [
        'categories' => $categories,
        'projects' => $projects,
        'demos' => $demos,
        'site' => clean_site(is_array($input['site'] ?? null) ? $input['site'] : []),
    ];
}

function clean_project(array $in, array $categoryIds): array
{
    $title = clean_text($in['title'] ?? null, 120, 'Project title', true);
    $ratio = clean_ratio($in['screenRatio'] ?? null);
    $thumbnail = clean_url($in['thumbnail'] ?? null, "$title: thumbnail");
    return [
        'id' => clean_id($in['id'] ?? null, "project \"$title\""),
        'status' => clean_status($in['status'] ?? null),
        'title' => $title,
        'type' => clean_text($in['type'] ?? null, 60, "$title: type"),
        'year' => clean_text($in['year'] ?? null, 20, "$title: year"),
        'role' => clean_text($in['role'] ?? null, 200, "$title: role"),
        'categories' => array_values(array_intersect($categoryIds, is_array($in['categories'] ?? null) ? $in['categories'] : [])),
        'device' => in_array($in['device'] ?? null, DEVICES, true) ? $in['device'] : 'browser',
        ...($ratio === null ? [] : ['screenRatio' => $ratio]),
        ...($thumbnail === '' ? [] : ['thumbnail' => $thumbnail]),
        'summary' => clean_text($in['summary'] ?? null, 400, "$title: summary"),
        'description' => clean_text($in['description'] ?? null, 10000, "$title: description"),
        'features' => clean_strings($in['features'] ?? null, "$title: features"),
        'technologies' => clean_strings($in['technologies'] ?? null, "$title: technologies"),
        'platforms' => clean_strings($in['platforms'] ?? null, "$title: platforms"),
        'media' => clean_list($in['media'] ?? null, 60, static fn (array $item): array => clean_media($item, $title)),
        'links' => clean_list($in['links'] ?? null, 20, static fn (array $item): array => [
            'label' => clean_text($item['label'] ?? null, 60, "$title: link label", true),
            'href' => clean_url($item['href'] ?? null, "$title: link", true),
            'primary' => (bool) ($item['primary'] ?? false),
        ]),
        'featured' => (bool) ($in['featured'] ?? false),
        'latest' => (bool) ($in['latest'] ?? false),
        'placeholder' => (bool) ($in['placeholder'] ?? false),
        'updatedAt' => clean_text($in['updatedAt'] ?? null, 40, "$title: date"),
    ];
}

function clean_media(array $in, string $title): array
{
    $src = clean_url($in['src'] ?? null, "$title: media file");
    $poster = clean_url($in['poster'] ?? null, "$title: video cover image");
    return [
        'type' => ($in['type'] ?? null) === 'video' ? 'video' : 'image',
        'alt' => clean_text($in['alt'] ?? null, 300, "$title: media description"),
        ...($src === '' ? [] : ['src' => $src]),
        ...($poster === '' ? [] : ['poster' => $poster]),
        ...(in_array($in['device'] ?? null, DEVICES, true) ? ['device' => $in['device']] : []),
    ];
}

function clean_demo(array $in, array $projectIds): array
{
    $title = clean_text($in['title'] ?? null, 120, 'Demo title', true);
    $status = clean_status($in['status'] ?? null);
    $url = clean_url($in['url'] ?? null, "$title: game address");
    if ($url !== '' && !preg_match('~^(/|https://)~', $url)) {
        throw new ApiError(422, "$title: the game address must start with https://");
    }
    if ($status === 'published' && $url === '') {
        throw new ApiError(422, "$title: upload a WebGL build or add an embed address before publishing.");
    }
    return [
        'id' => clean_id($in['id'] ?? null, "demo \"$title\""),
        'status' => $status,
        'title' => $title,
        'summary' => clean_text($in['summary'] ?? null, 400, "$title: summary"),
        'description' => clean_text($in['description'] ?? null, 10000, "$title: description"),
        'thumbnail' => clean_url($in['thumbnail'] ?? null, "$title: thumbnail"),
        'url' => $url,
        'aspectRatio' => clean_ratio($in['aspectRatio'] ?? null) ?? round(16 / 9, 4),
        'controls' => clean_list($in['controls'] ?? null, 40, static fn (array $item): array => [
            'input' => clean_text($item['input'] ?? null, 60, "$title: control", true),
            'action' => clean_text($item['action'] ?? null, 120, "$title: control action"),
        ]),
        'touch' => (bool) ($in['touch'] ?? false),
        'projectId' => in_array($in['projectId'] ?? null, $projectIds, true) ? $in['projectId'] : '',
        'updatedAt' => clean_text($in['updatedAt'] ?? null, 40, "$title: date"),
    ];
}

function clean_site(array $in): array
{
    $part = static fn (string $name): array => is_array($in[$name] ?? null) ? $in[$name] : [];
    [$notice, $hero, $availability, $contact] = [$part('notice'), $part('hero'), $part('availability'), $part('contact')];
    return [
        'notice' => [
            'enabled' => (bool) ($notice['enabled'] ?? false),
            'title' => clean_text($notice['title'] ?? null, 80, 'Notice title'),
            'text' => clean_text($notice['text'] ?? null, 80, 'Notice text'),
        ],
        'hero' => [
            'title' => clean_text($hero['title'] ?? null, 200, 'Headline', true),
            'text' => clean_text($hero['text'] ?? null, 1000, 'Introduction'),
        ],
        'focusAreas' => clean_list($in['focusAreas'] ?? null, 12, static fn (array $item): array => [
            'icon' => clean_text($item['icon'] ?? null, 8, 'Focus area symbol'),
            'label' => clean_text($item['label'] ?? null, 80, 'Focus area', true),
        ]),
        'stats' => clean_list($in['stats'] ?? null, 8, static fn (array $item): array => [
            'value' => clean_text($item['value'] ?? null, 20, 'Statistic value', true),
            'label' => clean_text($item['label'] ?? null, 60, 'Statistic label'),
        ]),
        'availability' => [
            'enabled' => (bool) ($availability['enabled'] ?? false),
            'title' => clean_text($availability['title'] ?? null, 40, 'Availability'),
            'text' => clean_text($availability['text'] ?? null, 60, 'Availability text'),
        ],
        'brands' => clean_list($in['brands'] ?? null, 20, static fn (array $item): array => [
            'name' => clean_text($item['name'] ?? null, 80, 'Brand name', true),
            'description' => clean_text($item['description'] ?? null, 600, 'Brand description'),
            'location' => clean_text($item['location'] ?? null, 100, 'Brand location'),
            'logo' => clean_url($item['logo'] ?? null, 'Brand logo'),
        ]),
        'contact' => [
            'title' => clean_text($contact['title'] ?? null, 100, 'Contact title'),
            'text' => clean_text($contact['text'] ?? null, 600, 'Contact text'),
            'email' => clean_text($contact['email'] ?? null, 200, 'Contact email'),
            'items' => clean_list($contact['items'] ?? null, 20, static fn (array $item): array => [
                'icon' => clean_text($item['icon'] ?? null, 8, 'Contact symbol'),
                'label' => clean_text($item['label'] ?? null, 60, 'Contact label', true),
                'value' => clean_text($item['value'] ?? null, 200, 'Contact text', true),
                'href' => clean_url($item['href'] ?? null, 'Contact link'),
            ]),
        ],
        'footer' => clean_text($in['footer'] ?? null, 200, 'Footer'),
    ];
}

function clean_text(mixed $value, int $max, string $field, bool $required = false): string
{
    $text = is_string($value) || is_int($value) || is_float($value) ? (string) $value : '';
    // Control characters have no place in page text. Tabs and line breaks do.
    $text = trim((string) preg_replace('/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/', '', str_replace("\r\n", "\n", $text)));
    if ($required && $text === '') {
        throw new ApiError(422, "$field cannot be empty.");
    }
    if (preg_match_all('/./us', $text) > $max) {
        throw new ApiError(422, "$field is too long. The limit is $max characters.");
    }
    return $text;
}

function clean_strings(mixed $value, string $field): array
{
    $strings = [];
    foreach (array_slice(is_array($value) ? array_values($value) : [], 0, 60) as $item) {
        $text = clean_text($item, 200, $field);
        if ($text !== '' && !in_array($text, $strings, true)) {
            $strings[] = $text;
        }
    }
    return $strings;
}

function clean_list(mixed $value, int $max, callable $cleanItem): array
{
    $items = is_array($value) ? array_values(array_filter($value, 'is_array')) : [];
    if (count($items) > $max) {
        throw new ApiError(422, "A list has too many entries. The limit is $max.");
    }
    return array_map($cleanItem, $items);
}

function clean_id(mixed $value, string $field): string
{
    if (!is_string($value) || !preg_match('/^[a-z0-9]+(-[a-z0-9]+)*$/D', $value) || strlen($value) > 80) {
        throw new ApiError(422, "The web address of $field may only contain a-z, 0-9 and single dashes.");
    }
    return $value;
}

function require_unique_ids(array $items, string $what): void
{
    foreach (array_count_values(array_column($items, 'id')) as $id => $count) {
        if ($count > 1) {
            throw new ApiError(422, "Two $what use the web address \"$id\". Choose a different one.");
        }
    }
}

function clean_status(mixed $value): string
{
    return $value === 'published' ? 'published' : 'draft';
}

function clean_ratio(mixed $value): ?float
{
    return is_numeric($value) && $value >= 0.2 && $value <= 5 ? round((float) $value, 4) : null;
}

/** Allows web, mail and phone links plus addresses on this site. Blocks javascript: and similar. */
function clean_url(mixed $value, string $field, bool $required = false): string
{
    $url = clean_text($value, 2000, $field, $required);
    if ($url === '') {
        return '';
    }
    if (!preg_match('~^(https?://[^\s/]|mailto:|tel:|#|/(?![/\\\\]))[^\s\\\\]*$~iD', $url)) {
        throw new ApiError(422, "$field: use a full address such as https://example.com");
    }
    return $url;
}
