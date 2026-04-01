'use strict';

const swaggerJsdoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title:       'Finance Data Processing API',
      version:     '1.0.0',
      description: 'A production-grade REST API for financial data processing with RBAC and JWT authentication.',
      contact: {
        name:  'Finance API Support',
        email: 'support@financeapi.com',
      },
      license: {
        name: 'MIT',
      },
    },
    servers: [
      {
        url:         `http://localhost:${process.env.PORT || 5000}`,
        description: 'Development server',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type:         'http',
          scheme:       'bearer',
          bearerFormat: 'JWT',
          description:  'Enter JWT token from /api/auth/login',
        },
      },
      schemas: {
        User: {
          type: 'object',
          properties: {
            _id:      { type: 'string' },
            name:     { type: 'string' },
            email:    { type: 'string' },
            role:     { type: 'string', enum: ['viewer', 'analyst', 'admin'] },
            isActive: { type: 'boolean' },
            createdAt: { type: 'string', format: 'date-time' },
            updatedAt: { type: 'string', format: 'date-time' },
          },
        },
        Record: {
          type: 'object',
          properties: {
            _id:      { type: 'string' },
            userId:   { type: 'string' },
            amount:   { type: 'number' },
            type:     { type: 'string', enum: ['income', 'expense'] },
            category: { type: 'string' },
            date:     { type: 'string', format: 'date-time' },
            notes:    { type: 'string' },
            createdAt: { type: 'string', format: 'date-time' },
            updatedAt: { type: 'string', format: 'date-time' },
          },
        },
        ApiResponse: {
          type: 'object',
          properties: {
            success: { type: 'boolean' },
            message: { type: 'string' },
            data:    { type: 'object' },
          },
        },
        ErrorResponse: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: false },
            message: { type: 'string' },
            errors:  { type: 'array', items: { type: 'object' } },
          },
        },
      },
    },
    security: [{ bearerAuth: [] }],
  },
  apis: ['./src/routes/*.js'],
};

const swaggerSpec = swaggerJsdoc(options);
module.exports = swaggerSpec;
