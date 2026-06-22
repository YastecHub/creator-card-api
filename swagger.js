const swaggerJsdoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Creator Card API',
      version: '1.0.0',
      description:
        'A microservice API for publishing shareable creator profile cards with link-in-bio and rate card support.',
    },
    servers: [
      {
        url: '/',
        description: 'Root (no versioning)',
      },
    ],
    components: {
      schemas: {
        CreatorCard: {
          type: 'object',
          properties: {
            id: { type: 'string', description: 'ULID identifier' },
            title: { type: 'string' },
            description: { type: 'string', nullable: true },
            slug: { type: 'string' },
            creator_reference: { type: 'string' },
            links: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  title: { type: 'string' },
                  url: { type: 'string' },
                },
              },
            },
            service_rates: {
              type: 'object',
              nullable: true,
              properties: {
                currency: { type: 'string', enum: ['NGN', 'USD', 'GBP', 'GHS'] },
                rates: {
                  type: 'array',
                  items: {
                    type: 'object',
                    properties: {
                      name: { type: 'string' },
                      description: { type: 'string' },
                      amount: { type: 'integer' },
                    },
                  },
                },
              },
            },
            status: { type: 'string', enum: ['draft', 'published'] },
            access_type: { type: 'string', enum: ['public', 'private'] },
            access_code: { type: 'string', nullable: true },
            created: { type: 'number', description: 'Unix epoch ms' },
            updated: { type: 'number', description: 'Unix epoch ms' },
            deleted: { type: 'number', nullable: true, description: 'Unix epoch ms or null' },
          },
        },
        ErrorResponse: {
          type: 'object',
          properties: {
            status: { type: 'string', example: 'error' },
            message: { type: 'string', example: 'Slug is already taken' },
            code: { type: 'string', example: 'SL02' },
          },
        },
      },
    },
  },
  apis: ['./endpoints/creator-cards/*.js'],
};

module.exports = swaggerJsdoc(options);
