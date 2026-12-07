"""Configuración pública del tablero: landings y catálogo de eventos del sitio.
Las notas internas (píxeles, públicos, errores, mejoras, historial) NO están aquí: llegan en la
variable privada MKT_NOTAS de Cloudflare (o en _mkt/notas.json, que no se sube a GitHub)."""

true, false, null = True, False, None  # el bloque de abajo está en formato JSON

BRANDS = {
    'abutex': {
        "name": "Abutex",
        "owner": "Importadora Abutex Ltda.",
        "domain": "www.abutex.cl",
        "dashboard": "mkt.abutex.cl",
        "accent": "#1748c9",
        "meta_account": "1413492597204691",
        "campaign_regex": ".*",
        "currency": "CLP",
        "landings": [
            {
                "url": "/aseo",
                "purpose": "Línea Aseo (paños y traperos)",
                "index": true
            },
            {
                "url": "/hoteleria",
                "purpose": "Línea Hotelería",
                "index": true
            },
            {
                "url": "/bebe",
                "purpose": "Línea Bebé Challatin + descarga de catálogo",
                "index": true
            },
            {
                "url": "/contacto",
                "purpose": "Contacto y cotizaciones",
                "index": true
            }
        ],
        "events": [
            [
                "Visitas",
                [
                    [
                        "PageView ★",
                        "Cada página.",
                        "Público 'todos los visitantes' por línea."
                    ],
                    [
                        "ViewContent ★",
                        "Al abrir /aseo, /hoteleria o /bebe.",
                        "Interesados por línea."
                    ],
                    [
                        "VerAseo · VerHoteleria · VerBebe · VerInicio · VerEmpresa · VerContacto",
                        "Al abrir cada página.",
                        "Públicos por línea."
                    ]
                ]
            ],
            [
                "Intención y contacto",
                [
                    [
                        "Contact ★",
                        "Clic en WhatsApp, teléfono o correo.",
                        "Evento por el que optimizan las 3 campañas."
                    ],
                    [
                        "ContactoAseo · ContactoHoteleria · ContactoBebe",
                        "El mismo contacto, por línea.",
                        "Conversiones personalizadas por línea."
                    ],
                    [
                        "CotizarProducto",
                        "Clic en 'cotizar' de un producto (incluye cuál).",
                        "Productos más pedidos."
                    ],
                    [
                        "Search ★ · FiltroHoteleria",
                        "Filtro del catálogo de hotelería.",
                        "Categorías que interesan."
                    ],
                    [
                        "ClicCatalogo · ClicTiendaChallatin · ClicLinea · ClicRedSocial",
                        "Navegación.",
                        "Mayorista vs. detalle."
                    ]
                ]
            ],
            [
                "Formularios",
                [
                    [
                        "FormularioIniciadoCotizacion · FormularioIniciadoCatalogo",
                        "Empieza un formulario.",
                        "Público 'empezó y no envió'."
                    ],
                    [
                        "Lead ★ + Contact · CotizacionFormulario",
                        "Envía una cotización.",
                        "Conversión principal."
                    ],
                    [
                        "Lead ★ + CompleteRegistration ★ · DescargaCatalogo",
                        "Descarga el catálogo Challatin.",
                        "Lead de tiendas mayoristas."
                    ],
                    [
                        "LeadAseo · LeadHoteleria · LeadBebe",
                        "El lead, por línea.",
                        "Conversiones por línea."
                    ]
                ]
            ],
            [
                "Interés y lectura",
                [
                    [
                        "VerProductos · VerCotizar · VerPreguntas · VerCobertura · VerCatalogo · VerAMedida",
                        "Sección en pantalla.",
                        "Públicos por interés."
                    ],
                    [
                        "VerPregunta",
                        "Abre una pregunta frecuente (incluye cuál).",
                        "Dudas frecuentes para anuncios."
                    ],
                    [
                        "Scroll25 · Scroll50 · Scroll75 · Scroll90",
                        "Recorrió ese % de la página.",
                        "Separar visitas reales de rebotes."
                    ],
                    [
                        "Tiempo30s · Tiempo90s · Tiempo3min",
                        "Permaneció ese tiempo en la página.",
                        "Calidad del tráfico de cada campaña."
                    ],
                    [
                        "VisitanteComprometido",
                        "Más de 90 segundos en la página.",
                        "Público tibio para remarketing y similares."
                    ]
                ]
            ]
        ]
    },
}
