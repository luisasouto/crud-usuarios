<?php

/**
 * Plugin Name: MTN CRUD
 * Description: CRUD de usuários com CPT + ACF + REST API
 * Version: 1.0.0
 */

if (!defined('ABSPATH')) exit;


// ==============================
// CORS
// ==============================
function mtn_add_cors_headers()
{
    header('Access-Control-Allow-Origin: *');
    header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
    header('Access-Control-Allow-Headers: Content-Type, Authorization, X-WP-Nonce');
}
add_action('rest_api_init', function () {
    remove_filter('rest_pre_serve_request', 'rest_send_cors_headers');
    add_filter('rest_pre_serve_request', function ($served) {
        mtn_add_cors_headers();
        return $served;
    });
}, 15);



// ==============================
// CPT USUARIOS
// ==============================
function mtn_register_post_type()
{
    register_post_type('usuarios', [
        'labels' => [
            'name' => 'Usuários',
            'singular_name' => 'Usuário',
        ],
        'public' => true,
        'show_in_rest' => true,
        'rest_base' => 'usuarios',
        'supports' => ['title'],
    ]);
}
add_action('init', 'mtn_register_post_type');


// ==============================
// ACF FIELDS
// ==============================
function mtn_register_acf_fields()
{
    if (!function_exists('acf_add_local_field_group')) return;

    acf_add_local_field_group([
        'key' => 'group_usuarios',
        'title' => 'Dados do Usuário',
        'location' => [[
            [
                'param' => 'post_type',
                'operator' => '==',
                'value' => 'usuarios',
            ]
        ]],
        'fields' => [
            [
                'key' => 'field_nome',
                'label' => 'Nome',
                'name' => 'nome',
                'type' => 'text',
                'required' => 1,
            ],
            [
                'key' => 'field_email',
                'label' => 'Email',
                'name' => 'email',
                'type' => 'email',
                'required' => 1,
            ],
            [
                'key' => 'field_senha',
                'label' => 'Senha',
                'name' => 'senha',
                'type' => 'password',
                'required' => 1,
            ],
            [
                'key' => 'field_cpf',
                'label' => 'CPF',
                'name' => 'cpf',
                'type' => 'text',
                'required' => 1,
            ],
            [
                'key' => 'field_data_nascimento',
                'label' => 'Data de Nascimento',
                'name' => 'data_nascimento',
                'type' => 'date_picker',
                'display_format' => 'd/m/Y',
                'return_format' => 'Y-m-d',
                'required' => 1,
            ],
            [
                'key' => 'field_foto',
                'label' => 'Foto',
                'name' => 'foto',
                'type' => 'image',
                'return_format' => 'url',
                'required' => 0,
            ],
        ],
    ]);
}
add_action('acf/init', 'mtn_register_acf_fields');


// ==============================
// REST ROUTES
// ==============================
add_action('rest_api_init', function () {

    register_rest_route('mtn/v1', '/usuarios', [
        'methods'  => 'OPTIONS',
        'callback' => '__return_true',
        'permission_callback' => '__return_true',
    ]);

    register_rest_route('mtn/v1', '/usuarios/(?P<id>\d+)', [
        'methods'  => 'OPTIONS',
        'callback' => '__return_true',
        'permission_callback' => '__return_true',
    ]);

    // CREATE
    register_rest_route('mtn/v1', '/usuarios', [
        'methods'  => 'POST',
        'callback' => 'mtn_create_usuario',
        'permission_callback' => '__return_true',
    ]);

    // READ
    register_rest_route('mtn/v1', '/usuarios', [
        'methods'  => 'GET',
        'callback' => 'mtn_get_usuarios',
        'permission_callback' => '__return_true',
    ]);

    // UPDATE
    register_rest_route('mtn/v1', '/usuarios/(?P<id>\d+)', [
        'methods'  => 'PUT',
        'callback' => 'mtn_update_usuario',
        'permission_callback' => '__return_true',
    ]);

    // DELETE
    register_rest_route('mtn/v1', '/usuarios/(?P<id>\d+)', [
        'methods'  => 'DELETE',
        'callback' => 'mtn_delete_usuario',
        'permission_callback' => '__return_true',
    ]);
});


// ==============================
// CREATE USER
// ==============================
function mtn_create_usuario(WP_REST_Request $request)
{
    $params = $request->get_json_params();

    $post_id = wp_insert_post([
        'post_type'   => 'usuarios',
        'post_status' => 'publish',
        'post_title'  => $params['nome'] ?? 'Sem nome',
    ]);

    if (is_wp_error($post_id)) {
        return [
            'success' => false,
            'message' => 'Erro ao criar usuário'
        ];
    }

    $saved = mtn_save_fields($post_id, $params);

    if (is_wp_error($saved)) {
        wp_delete_post($post_id, true);

        return [
            'success' => false,
            'message' => $saved->get_error_message()
        ];
    }

    return [
        'success' => true,
        'id' => $post_id
    ];
}


// ==============================
// GET USERS
// ==============================
function mtn_get_usuarios()
{
    $posts = get_posts([
        'post_type' => 'usuarios',
        'numberposts' => -1,
        'post_status' => 'publish'
    ]);

    $data = [];

    foreach ($posts as $post) {

        $data[] = [
            'id' => $post->ID,
            'nome' => $post->post_title,
            'acf' => function_exists('get_fields')
                ? get_fields($post->ID)
                : []
        ];
    }

    return $data;
}


// ==============================
// UPDATE USER
// ==============================
function mtn_update_usuario(WP_REST_Request $request)
{
    $id = $request['id'];
    $params = $request->get_json_params();

    $post = get_post($id);

    if (!$post || $post->post_type !== 'usuarios') {

        return [
            'success' => false,
            'message' => 'Usuário não encontrado'
        ];
    }

    if (isset($params['nome'])) {

        wp_update_post([
            'ID' => $id,
            'post_title' => $params['nome']
        ]);
    }

    $saved = mtn_save_fields($id, $params);

    if (is_wp_error($saved)) {
        return [
            'success' => false,
            'message' => $saved->get_error_message()
        ];
    }

    return [
        'success' => true
    ];
}


// ==============================
// DELETE USER
// ==============================
function mtn_delete_usuario(WP_REST_Request $request)
{
    $id = $request['id'];

    $post = get_post($id);

    if (!$post || $post->post_type !== 'usuarios') {

        return [
            'success' => false,
            'message' => 'Usuário não encontrado'
        ];
    }

    wp_delete_post($id, true);

    return [
        'success' => true
    ];
}


// ==============================
// SAVE ACF FIELDS
// ==============================
function mtn_save_fields($post_id, $params)
{
    $fields = [
        'nome',
        'email',
        'senha',
        'cpf',
        'data_nascimento',
        'foto'
    ];

    foreach ($fields as $field) {

        if (!isset($params[$field])) {
            continue;
        }

        $value = $params[$field];

        if ($field === 'senha') {
            if (empty($value)) {
                continue;
            }

            $value = password_hash($value, PASSWORD_DEFAULT);
        }

        if ($field === 'foto') {
            if (empty($value)) {
                continue;
            }

            if (is_array($value) && !empty($value['data'])) {
                $attachment_id = mtn_create_attachment_from_base64($value, $post_id);

                if (is_wp_error($attachment_id)) {
                    return $attachment_id;
                }

                $value = $attachment_id;
            }
        }

        if (function_exists('update_field')) {
            update_field($field, $value, $post_id);
            continue;
        }

        update_post_meta($post_id, $field, $value);
    }

    return true;
}


// ==============================
// CREATE MEDIA FROM BASE64
// ==============================
function mtn_create_attachment_from_base64($file, $post_id)
{
    if (empty($file['data']) || empty($file['name'])) {
        return new WP_Error('invalid_file', 'Arquivo de foto inválido');
    }

    if (!preg_match('/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/', $file['data'], $matches)) {
        return new WP_Error('invalid_file_type', 'Envie um arquivo de imagem válido');
    }

    $mime_type = $matches[1];
    $file_data = base64_decode($matches[2]);

    if ($file_data === false) {
        return new WP_Error('invalid_file_data', 'Não foi possível processar a foto');
    }

    $file_name = sanitize_file_name($file['name']);
    $upload = wp_upload_bits($file_name, null, $file_data);

    if (!empty($upload['error'])) {
        return new WP_Error('upload_error', $upload['error']);
    }

    $file_type = wp_check_filetype($upload['file']);

    if (empty($file_type['type']) || strpos($file_type['type'], 'image/') !== 0 || $file_type['type'] !== $mime_type) {
        wp_delete_file($upload['file']);
        return new WP_Error('invalid_file_type', 'Envie um arquivo de imagem válido');
    }

    $attachment_id = wp_insert_attachment([
        'post_mime_type' => $file_type['type'],
        'post_title' => sanitize_text_field(pathinfo($file_name, PATHINFO_FILENAME)),
        'post_content' => '',
        'post_status' => 'inherit',
    ], $upload['file'], $post_id);

    if (is_wp_error($attachment_id)) {
        wp_delete_file($upload['file']);
        return $attachment_id;
    }

    require_once ABSPATH . 'wp-admin/includes/image.php';

    $metadata = wp_generate_attachment_metadata($attachment_id, $upload['file']);
    wp_update_attachment_metadata($attachment_id, $metadata);

    return $attachment_id;
}
