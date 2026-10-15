<?php

/*
|--------------------------------------------------------------------------
| Role → permission map (single source of truth)
|--------------------------------------------------------------------------
|
| Routes ("permission:" middleware), policies, form requests and the SPA (via
| GET /auth/me "permissions") all read this table. super_admin is granted
| everything by a Gate::before hook and is therefore not listed.
|
*/

return [
    'roles' => [
        'operations_manager' => [
            'analytics.view',
            'bookings.view',
            'bookings.manage',
            'bookings.delete',
            'b2b.manage',
            'packages.view',
            'packages.manage',
        ],

        // Reservations staff read the catalog through the public /packages endpoints.
        'booking_agent' => [
            'bookings.view',
            'bookings.manage',
        ],

        'content_editor' => [
            'packages.view',
            'packages.manage',
            'destinations.manage',
            'offers.manage',
            'blog.manage',
            'reviews.manage',
            'faq.manage',
        ],

        'seo_specialist' => [
            'seo.manage',
        ],

        'customer' => [
            'portal.access',
        ],
    ],

    // Every permission the application checks; super_admin receives all of them.
    'all' => [
        'analytics.view',
        'bookings.view',
        'bookings.manage',
        'bookings.delete',
        'b2b.manage',
        'packages.view',
        'packages.manage',
        'destinations.manage',
        'offers.manage',
        'blog.manage',
        'reviews.manage',
        'faq.manage',
        'seo.manage',
        'users.manage',
        'portal.access',
    ],
];
