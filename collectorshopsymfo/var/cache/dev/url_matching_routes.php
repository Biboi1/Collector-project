<?php

/**
 * This file has been auto-generated
 * by the Symfony Routing Component.
 */

return [
    false, // $matchHost
    [ // $staticRoutes
        '/api/items' => [
            [['_route' => 'api_items_list', '_controller' => 'App\\Controller\\ItemController::index'], null, ['GET' => 0], null, false, false, null],
            [['_route' => 'api_items_create', '_controller' => 'App\\Controller\\ItemController::create'], null, ['POST' => 0], null, false, false, null],
        ],
    ],
    [ // $regexpList
        0 => '{^(?'
                .'|/api/items/(?'
                    .'|([^/]++)(?'
                        .'|(*:32)'
                    .')'
                    .'|health(*:46)'
                .')'
            .')/?$}sDu',
    ],
    [ // $dynamicRoutes
        32 => [
            [['_route' => 'api_items_show', '_controller' => 'App\\Controller\\ItemController::show'], ['id'], ['GET' => 0], null, false, true, null],
            [['_route' => 'api_items_update', '_controller' => 'App\\Controller\\ItemController::update'], ['id'], ['PUT' => 0], null, false, true, null],
            [['_route' => 'api_items_delete', '_controller' => 'App\\Controller\\ItemController::delete'], ['id'], ['DELETE' => 0], null, false, true, null],
        ],
        46 => [
            [['_route' => 'api_health', '_controller' => 'App\\Controller\\ItemController::health'], [], ['GET' => 0], null, false, false, null],
            [null, null, null, null, false, false, 0],
        ],
    ],
    null, // $checkCondition
];
