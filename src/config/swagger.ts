import swaggerJsdoc from 'swagger-jsdoc';

const options: swaggerJsdoc.Options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Gambling Backend API',
      version: '1.0.0',
      description: 'A comprehensive gambling platform backend API with authentication, wallet management, casino games, and session management.',
      contact: {
        name: 'API Support',
        email: 'support@gambling-api.com',
      },
      license: {
        name: 'MIT',
        url: 'https://opensource.org/licenses/MIT',
      },
    },
    servers: [
      {
        url: 'http://localhost:3000',
        description: 'Development server',
      },
      {
        url: 'https://api.gambling-platform.com',
        description: 'Production server',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'Enter JWT token',
        },
      },
      schemas: {
        Error: {
          type: 'object',
          properties: {
            success: {
              type: 'boolean',
              example: false,
            },
            message: {
              type: 'string',
              example: 'Error message',
            },
            error: {
              type: 'object',
              properties: {
                code: {
                  type: 'string',
                  example: 'VALIDATION_ERROR',
                },
                details: {
                  type: 'array',
                  items: {
                    type: 'string',
                  },
                  example: ['Field is required'],
                },
              },
            },
          },
        },
        User: {
          type: 'object',
          properties: {
            id: {
              type: 'string',
              format: 'uuid',
              example: '123e4567-e89b-12d3-a456-426614174000',
            },
            email: {
              type: 'string',
              format: 'email',
              example: 'user@example.com',
            },
            username: {
              type: 'string',
              example: 'johndoe',
            },
            firstName: {
              type: 'string',
              example: 'John',
            },
            lastName: {
              type: 'string',
              example: 'Doe',
            },
            role: {
              type: 'string',
              enum: ['USER', 'ADMIN', 'MODERATOR'],
              example: 'USER',
            },
            status: {
              type: 'string',
              enum: ['ACTIVE', 'SUSPENDED', 'BANNED'],
              example: 'ACTIVE',
            },
            isEmailVerified: {
              type: 'boolean',
              example: true,
            },
            isKycVerified: {
              type: 'boolean',
              example: false,
            },
            createdAt: {
              type: 'string',
              format: 'date-time',
              example: '2023-01-01T00:00:00.000Z',
            },
            updatedAt: {
              type: 'string',
              format: 'date-time',
              example: '2023-01-01T00:00:00.000Z',
            },
          },
        },
        Wallet: {
          type: 'object',
          properties: {
            id: {
              type: 'string',
              format: 'uuid',
              example: '123e4567-e89b-12d3-a456-426614174000',
            },
            balance: {
              type: 'number',
              format: 'float',
              example: 1000.50,
            },
            bonusBalance: {
              type: 'number',
              format: 'float',
              example: 50.00,
            },
            currency: {
              type: 'string',
              example: 'USD',
            },
            isActive: {
              type: 'boolean',
              example: true,
            },
          },
        },
        Transaction: {
          type: 'object',
          properties: {
            id: {
              type: 'string',
              format: 'uuid',
              example: '123e4567-e89b-12d3-a456-426614174000',
            },
            type: {
              type: 'string',
              enum: ['DEPOSIT', 'WITHDRAWAL', 'BET', 'WIN', 'REFUND', 'BONUS', 'PENALTY'],
              example: 'DEPOSIT',
            },
            amount: {
              type: 'number',
              format: 'float',
              example: 100.00,
            },
            balanceBefore: {
              type: 'number',
              format: 'float',
              example: 900.50,
            },
            balanceAfter: {
              type: 'number',
              format: 'float',
              example: 1000.50,
            },
            description: {
              type: 'string',
              nullable: true,
              example: 'Deposit via credit card',
            },
            status: {
              type: 'string',
              enum: ['PENDING', 'PROCESSING', 'COMPLETED', 'FAILED', 'CANCELLED'],
              example: 'COMPLETED',
            },
            createdAt: {
              type: 'string',
              format: 'date-time',
              example: '2023-01-01T00:00:00.000Z',
            },
          },
        },
        GameSession: {
          type: 'object',
          properties: {
            id: {
              type: 'string',
              format: 'uuid',
              example: '123e4567-e89b-12d3-a456-426614174000',
            },
            gameType: {
              type: 'string',
              enum: ['SLOTS', 'BLACKJACK', 'ROULETTE'],
              example: 'SLOTS',
            },
            betAmount: {
              type: 'number',
              format: 'float',
              example: 10.00,
            },
            winAmount: {
              type: 'number',
              format: 'float',
              example: 25.00,
            },
            status: {
              type: 'string',
              enum: ['ACTIVE', 'COMPLETED', 'CANCELLED'],
              example: 'COMPLETED',
            },
            gameData: {
              type: 'object',
              description: 'Game-specific data',
            },
            result: {
              type: 'object',
              description: 'Game result data',
            },
            startedAt: {
              type: 'string',
              format: 'date-time',
              example: '2023-01-01T00:00:00.000Z',
            },
          },
        },
        Session: {
          type: 'object',
          properties: {
            id: {
              type: 'string',
              example: 'sess_1234567890',
            },
            userId: {
              type: 'string',
              format: 'uuid',
              example: '123e4567-e89b-12d3-a456-426614174000',
            },
            deviceInfo: {
              type: 'string',
              example: 'Chrome 120.0.0 on Windows 10',
            },
            ipAddress: {
              type: 'string',
              example: '192.168.1.1',
            },
            isActive: {
              type: 'boolean',
              example: true,
            },
            lastActivity: {
              type: 'string',
              format: 'date-time',
              example: '2023-01-01T00:00:00.000Z',
            },
            createdAt: {
              type: 'string',
              format: 'date-time',
              example: '2023-01-01T00:00:00.000Z',
            },
          },
        },
        Pagination: {
          type: 'object',
          properties: {
            page: {
              type: 'integer',
              example: 1,
            },
            limit: {
              type: 'integer',
              example: 20,
            },
            total: {
              type: 'integer',
              example: 100,
            },
            totalPages: {
              type: 'integer',
              example: 5,
            },
          },
        },
      },
    },
    security: [
      {
        bearerAuth: [],
      },
    ],
    tags: [
      {
        name: 'Authentication',
        description: 'User authentication and authorization endpoints',
      },
      {
        name: 'Users',
        description: 'User profile and KYC management',
      },
      {
        name: 'Wallet',
        description: 'Wallet balance, deposits, withdrawals, and transactions',
      },
      {
        name: 'Casino',
        description: 'Casino games including slots, blackjack, and roulette',
      },
      {
        name: 'Sessions',
        description: 'User session management',
      },
      {
        name: 'Admin',
        description: 'Administrative management endpoints',
      },
      {
        name: 'Health',
        description: 'Health check and API information',
      },
    ],
    paths: {
      '/health': {
        get: {
          summary: 'Health check',
          description: 'Check if the server is running and healthy',
          tags: ['Health'],
          responses: {
            '200': {
              description: 'Server is healthy',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      success: { type: 'boolean', example: true },
                      message: { type: 'string', example: 'Server is healthy' },
                      timestamp: { type: 'string', format: 'date-time' },
                      uptime: { type: 'number' },
                      environment: { type: 'string' }
                    }
                  }
                }
              }
            }
          }
        }
      },
      '/api/v1': {
        get: {
          summary: 'API information',
          description: 'Get information about the API and available endpoints',
          tags: ['Health'],
          responses: {
            '200': {
              description: 'API information retrieved successfully',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      success: { type: 'boolean', example: true },
                      message: { type: 'string', example: 'Gambling Backend API v1' },
                      documentation: { type: 'string', example: '/api-docs' },
                      endpoints: {
                        type: 'object',
                        properties: {
                          auth: { type: 'string', example: '/api/v1/auth' },
                          users: { type: 'string', example: '/api/v1/users' },
                          wallet: { type: 'string', example: '/api/v1/wallet' },
                          casino: { type: 'string', example: '/api/v1/casino' },
                          sessions: { type: 'string', example: '/api/v1/sessions' }
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        }
      },
      '/api/v1/auth/register': {
        post: {
          summary: 'Register a new user',
          description: 'Create a new user account with email verification',
          tags: ['Authentication'],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['email', 'username', 'firstName', 'lastName', 'password', 'confirmPassword', 'dateOfBirth', 'country'],
                  properties: {
                    email: { type: 'string', format: 'email', example: 'john.doe@example.com' },
                    username: { type: 'string', minLength: 3, maxLength: 20, example: 'johndoe123' },
                    firstName: { type: 'string', minLength: 1, maxLength: 50, example: 'John' },
                    lastName: { type: 'string', minLength: 1, maxLength: 50, example: 'Doe' },
                    password: { type: 'string', minLength: 8, maxLength: 100, example: 'SecurePass123!' },
                    confirmPassword: { type: 'string', example: 'SecurePass123!' },
                    dateOfBirth: { type: 'string', format: 'date', example: '1990-01-01' },
                    country: { type: 'string', minLength: 2, maxLength: 3, example: 'US' },
                    phoneNumber: { type: 'string', example: '+1234567890' }
                  }
                }
              }
            }
          },
          responses: {
            '201': {
              description: 'User registered successfully',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      success: { type: 'boolean', example: true },
                      message: { type: 'string', example: 'User registered successfully' },
                      data: {
                        type: 'object',
                        properties: {
                          user: { $ref: '#/components/schemas/User' },
                          tokens: {
                            type: 'object',
                            properties: {
                              accessToken: { type: 'string', example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' },
                              refreshToken: { type: 'string', example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' },
                              expiresIn: { type: 'number', example: 3600 }
                            }
                          }
                        }
                      }
                    }
                  }
                }
              }
            },
            '400': {
              description: 'Validation error',
              content: {
                'application/json': {
                  schema: { $ref: '#/components/schemas/Error' }
                }
              }
            },
            '409': {
              description: 'User already exists',
              content: {
                'application/json': {
                  schema: { $ref: '#/components/schemas/Error' }
                }
              }
            }
          }
        }
      },
      '/api/v1/auth/login': {
        post: {
          summary: 'Login user',
          description: 'Authenticate user and return access and refresh tokens',
          tags: ['Authentication'],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['email', 'password'],
                  properties: {
                    email: { type: 'string', format: 'email', example: 'john.doe@example.com' },
                    password: { type: 'string', example: 'SecurePass123!' }
                  }
                }
              }
            }
          },
          responses: {
            '200': {
              description: 'Login successful',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      success: { type: 'boolean', example: true },
                      message: { type: 'string', example: 'Login successful' },
                      data: {
                        type: 'object',
                        properties: {
                          user: { $ref: '#/components/schemas/User' },
                          tokens: {
                            type: 'object',
                            properties: {
                              accessToken: { type: 'string', example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' },
                              refreshToken: { type: 'string', example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' },
                              expiresIn: { type: 'number', example: 3600 }
                            }
                          }
                        }
                      }
                    }
                  }
                }
              }
            },
            '400': {
              description: 'Validation error',
              content: {
                'application/json': {
                  schema: { $ref: '#/components/schemas/Error' }
                }
              }
            },
            '401': {
              description: 'Invalid credentials',
              content: {
                'application/json': {
                  schema: { $ref: '#/components/schemas/Error' }
                }
              }
            }
          }
        }
      },
      '/api/v1/auth/refresh': {
        post: {
          summary: 'Refresh access token',
          description: 'Get a new access token using a valid refresh token',
          tags: ['Authentication'],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['refreshToken'],
                  properties: {
                    refreshToken: { type: 'string', example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' }
                  }
                }
              }
            }
          },
          responses: {
            '200': {
              description: 'Token refreshed successfully',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      success: { type: 'boolean', example: true },
                      message: { type: 'string', example: 'Token refreshed successfully' },
                      data: {
                        type: 'object',
                        properties: {
                          accessToken: { type: 'string', example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' },
                          expiresIn: { type: 'number', example: 3600 }
                        }
                      }
                    }
                  }
                }
              }
            },
            '400': {
              description: 'Invalid refresh token',
              content: {
                'application/json': {
                  schema: { $ref: '#/components/schemas/Error' }
                }
              }
            },
            '401': {
              description: 'Refresh token expired or invalid',
              content: {
                'application/json': {
                  schema: { $ref: '#/components/schemas/Error' }
                }
              }
            }
          }
        }
      },
      '/api/v1/auth/logout': {
        post: {
          summary: 'Logout user',
          description: 'Logout user and invalidate refresh token',
          tags: ['Authentication'],
          security: [{ bearerAuth: [] }],
          responses: {
            '200': {
              description: 'Logout successful',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      success: { type: 'boolean', example: true },
                      message: { type: 'string', example: 'Logout successful' }
                    }
                  }
                }
              }
            },
            '401': {
              description: 'Unauthorized',
              content: {
                'application/json': {
                  schema: { $ref: '#/components/schemas/Error' }
                }
              }
            }
          }
        }
      },
      '/api/v1/auth/profile': {
        get: {
          summary: 'Get current user profile',
          description: 'Retrieve the authenticated user\'s profile information',
          tags: ['Authentication'],
          security: [{ bearerAuth: [] }],
          responses: {
            '200': {
              description: 'Profile retrieved successfully',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      success: { type: 'boolean', example: true },
                      message: { type: 'string', example: 'Profile retrieved successfully' },
                      data: {
                        type: 'object',
                        properties: {
                          user: { $ref: '#/components/schemas/User' }
                        }
                      }
                    }
                  }
                }
              }
            },
            '401': {
              description: 'Unauthorized',
              content: {
                'application/json': {
                  schema: { $ref: '#/components/schemas/Error' }
                }
              }
            }
          }
        }
      },
      '/api/v1/auth/change-password': {
        put: {
          summary: 'Change user password',
          description: 'Change the authenticated user\'s password',
          tags: ['Authentication'],
          security: [{ bearerAuth: [] }],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['currentPassword', 'newPassword', 'confirmPassword'],
                  properties: {
                    currentPassword: { type: 'string', example: 'CurrentPass123!' },
                    newPassword: { type: 'string', minLength: 8, maxLength: 100, example: 'NewPass123!' },
                    confirmPassword: { type: 'string', example: 'NewPass123!' }
                  }
                }
              }
            }
          },
          responses: {
            '200': {
              description: 'Password changed successfully',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      success: { type: 'boolean', example: true },
                      message: { type: 'string', example: 'Password changed successfully' }
                    }
                  }
                }
              }
            },
            '400': {
              description: 'Validation error or invalid current password',
              content: {
                'application/json': {
                  schema: { $ref: '#/components/schemas/Error' }
                }
              }
            },
            '401': {
              description: 'Unauthorized',
              content: {
                'application/json': {
                  schema: { $ref: '#/components/schemas/Error' }
                }
              }
            }
          }
        }
      },
      '/api/v1/auth/forgot-password': {
        post: {
          summary: 'Send password reset email',
          description: 'Send a password reset email to the user',
          tags: ['Authentication'],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['email'],
                  properties: {
                    email: { type: 'string', format: 'email', example: 'john.doe@example.com' }
                  }
                }
              }
            }
          },
          responses: {
            '200': {
              description: 'Password reset email sent successfully',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      success: { type: 'boolean', example: true },
                      message: { type: 'string', example: 'Password reset email sent successfully' }
                    }
                  }
                }
              }
            },
            '400': {
              description: 'Validation error',
              content: {
                'application/json': {
                  schema: { $ref: '#/components/schemas/Error' }
                }
              }
            },
            '404': {
              description: 'User not found',
              content: {
                'application/json': {
                  schema: { $ref: '#/components/schemas/Error' }
                }
              }
            }
          }
        }
      },
      '/api/v1/auth/reset-password': {
        post: {
          summary: 'Reset password with token',
          description: 'Reset user password using a valid reset token',
          tags: ['Authentication'],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['token', 'newPassword', 'confirmPassword'],
                  properties: {
                    token: { type: 'string', example: 'reset_token_here' },
                    newPassword: { type: 'string', minLength: 8, maxLength: 100, example: 'NewPass123!' },
                    confirmPassword: { type: 'string', example: 'NewPass123!' }
                  }
                }
              }
            }
          },
          responses: {
            '200': {
              description: 'Password reset successfully',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      success: { type: 'boolean', example: true },
                      message: { type: 'string', example: 'Password reset successfully' }
                    }
                  }
                }
              }
            },
            '400': {
              description: 'Validation error or invalid token',
              content: {
                'application/json': {
                  schema: { $ref: '#/components/schemas/Error' }
                }
              }
            },
            '401': {
              description: 'Invalid or expired token',
              content: {
                'application/json': {
                  schema: { $ref: '#/components/schemas/Error' }
                }
              }
            }
          }
        }
      },
      '/api/v1/auth/verify-email': {
        post: {
          summary: 'Verify email address',
          description: 'Verify user email address using verification token',
          tags: ['Authentication'],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['token'],
                  properties: {
                    token: { type: 'string', example: 'verification_token_here' }
                  }
                }
              }
            }
          },
          responses: {
            '200': {
              description: 'Email verified successfully',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      success: { type: 'boolean', example: true },
                      message: { type: 'string', example: 'Email verified successfully' }
                    }
                  }
                }
              }
            },
            '400': {
              description: 'Validation error or invalid token',
              content: {
                'application/json': {
                  schema: { $ref: '#/components/schemas/Error' }
                }
              }
            },
            '401': {
              description: 'Invalid or expired token',
              content: {
                'application/json': {
                  schema: { $ref: '#/components/schemas/Error' }
                }
              }
            }
          }
        }
      },
      '/api/v1/users/profile': {
        get: {
          summary: 'Get user profile',
          description: 'Retrieve the authenticated user\'s profile information',
          tags: ['Users'],
          security: [{ bearerAuth: [] }],
          responses: {
            '200': {
              description: 'Profile retrieved successfully',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      success: { type: 'boolean', example: true },
                      message: { type: 'string', example: 'Profile retrieved successfully' },
                      data: { $ref: '#/components/schemas/User' }
                    }
                  }
                }
              }
            },
            '401': {
              description: 'Unauthorized',
              content: {
                'application/json': {
                  schema: { $ref: '#/components/schemas/Error' }
                }
              }
            }
          }
        },
        put: {
          summary: 'Update user profile',
          description: 'Update the authenticated user\'s profile information',
          tags: ['Users'],
          security: [{ bearerAuth: [] }],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    firstName: { type: 'string', minLength: 1, maxLength: 50, example: 'John' },
                    lastName: { type: 'string', minLength: 1, maxLength: 50, example: 'Doe' },
                    username: { type: 'string', minLength: 3, maxLength: 20, example: 'johndoe123' },
                    phoneNumber: { type: 'string', example: '+1234567890' },
                    country: { type: 'string', minLength: 2, maxLength: 3, example: 'US' },
                    city: { type: 'string', maxLength: 100, example: 'New York' },
                    address: { type: 'string', maxLength: 200, example: '123 Main St' },
                    postalCode: { type: 'string', maxLength: 20, example: '10001' },
                    language: { type: 'string', maxLength: 10, example: 'en' },
                    timezone: { type: 'string', maxLength: 50, example: 'America/New_York' },
                    currency: { type: 'string', maxLength: 3, example: 'USD' },
                    notifications: { type: 'object', example: { email: true, sms: false } }
                  }
                }
              }
            }
          },
          responses: {
            '200': {
              description: 'Profile updated successfully',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      success: { type: 'boolean', example: true },
                      message: { type: 'string', example: 'Profile updated successfully' },
                      data: { $ref: '#/components/schemas/User' }
                    }
                  }
                }
              }
            },
            '400': {
              description: 'Validation error',
              content: {
                'application/json': {
                  schema: { $ref: '#/components/schemas/Error' }
                }
              }
            },
            '401': {
              description: 'Unauthorized',
              content: {
                'application/json': {
                  schema: { $ref: '#/components/schemas/Error' }
                }
              }
            }
          }
        }
      },
      '/api/v1/users/kyc': {
        post: {
          summary: 'Submit KYC documents',
          description: 'Submit Know Your Customer documents for verification',
          tags: ['Users'],
          security: [{ bearerAuth: [] }],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['documents'],
                  properties: {
                    documents: {
                      type: 'array',
                      minItems: 1,
                      items: {
                        type: 'object',
                        required: ['type', 'number'],
                        properties: {
                          type: { type: 'string', enum: ['PASSPORT', 'DRIVER_LICENSE', 'ID_CARD', 'UTILITY_BILL'], example: 'PASSPORT' },
                          number: { type: 'string', example: 'A12345678' },
                          issuedAt: { type: 'string', format: 'date', example: '2020-01-01' },
                          expiresAt: { type: 'string', format: 'date', example: '2030-01-01' },
                          attachments: { type: 'array', items: { type: 'string' }, example: ['doc1.pdf', 'doc2.jpg'] }
                        }
                      }
                    }
                  }
                }
              }
            }
          },
          responses: {
            '200': {
              description: 'KYC submitted successfully',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      success: { type: 'boolean', example: true },
                      message: { type: 'string', example: 'KYC submitted successfully' },
                      data: {
                        type: 'object',
                        properties: {
                          id: { type: 'string', format: 'uuid', example: '123e4567-e89b-12d3-a456-426614174000' },
                          kycStatus: { type: 'string', enum: ['PENDING', 'IN_PROGRESS', 'APPROVED', 'REJECTED'], example: 'IN_PROGRESS' },
                          isKycVerified: { type: 'boolean', example: false },
                          kycDocuments: { type: 'array', items: { type: 'object' } }
                        }
                      }
                    }
                  }
                }
              }
            },
            '400': {
              description: 'Validation error',
              content: {
                'application/json': {
                  schema: { $ref: '#/components/schemas/Error' }
                }
              }
            },
            '401': {
              description: 'Unauthorized',
              content: {
                'application/json': {
                  schema: { $ref: '#/components/schemas/Error' }
                }
              }
            }
          }
        }
      },
      '/api/v1/sessions': {
        get: {
          summary: 'List active sessions',
          description: 'Get all active sessions for the authenticated user',
          tags: ['Sessions'],
          security: [{ bearerAuth: [] }],
          responses: {
            '200': {
              description: 'Sessions retrieved successfully',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      success: { type: 'boolean', example: true },
                      message: { type: 'string', example: 'Sessions retrieved successfully' },
                      data: {
                        type: 'object',
                        properties: {
                          sessions: {
                            type: 'array',
                            items: { $ref: '#/components/schemas/Session' }
                          }
                        }
                      }
                    }
                  }
                }
              }
            },
            '401': {
              description: 'Unauthorized',
              content: {
                'application/json': {
                  schema: { $ref: '#/components/schemas/Error' }
                }
              }
            }
          }
        }
      },
      '/api/v1/sessions/{sessionId}': {
        delete: {
          summary: 'Revoke a session',
          description: 'Revoke a specific session by ID',
          tags: ['Sessions'],
          security: [{ bearerAuth: [] }],
          parameters: [
            {
              in: 'path',
              name: 'sessionId',
              required: true,
              schema: { type: 'string' },
              description: 'Session ID to revoke',
              example: 'sess_1234567890'
            }
          ],
          responses: {
            '200': {
              description: 'Session revoked successfully',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      success: { type: 'boolean', example: true },
                      message: { type: 'string', example: 'Session revoked successfully' },
                      data: {
                        type: 'object',
                        properties: {
                          revoked: { type: 'boolean', example: true }
                        }
                      }
                    }
                  }
                }
              }
            },
            '401': {
              description: 'Unauthorized',
              content: {
                'application/json': {
                  schema: { $ref: '#/components/schemas/Error' }
                }
              }
            },
            '404': {
              description: 'Session not found',
              content: {
                'application/json': {
                  schema: { $ref: '#/components/schemas/Error' }
                }
              }
            }
          }
        }
      },
      '/api/v1/sessions/revoke-all': {
        post: {
          summary: 'Revoke all sessions',
          description: 'Revoke all active sessions for the authenticated user',
          tags: ['Sessions'],
          security: [{ bearerAuth: [] }],
          responses: {
            '200': {
              description: 'All sessions revoked successfully',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      success: { type: 'boolean', example: true },
                      message: { type: 'string', example: 'All sessions revoked successfully' },
                      data: {
                        type: 'object',
                        properties: {
                          count: { type: 'integer', example: 3 }
                        }
                      }
                    }
                  }
                }
              }
            },
            '401': {
              description: 'Unauthorized',
              content: {
                'application/json': {
                  schema: { $ref: '#/components/schemas/Error' }
                }
              }
            }
          }
        }
      },
      '/api/v1/wallet/balance': {
        get: {
          summary: 'Get wallet balance',
          description: 'Retrieve the current wallet balance and bonus balance',
          tags: ['Wallet'],
          security: [{ bearerAuth: [] }],
          responses: {
            '200': {
              description: 'Balance retrieved successfully',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      success: { type: 'boolean', example: true },
                      message: { type: 'string', example: 'Balance retrieved successfully' },
                      data: {
                        type: 'object',
                        properties: {
                          wallet: { $ref: '#/components/schemas/Wallet' }
                        }
                      }
                    }
                  }
                }
              }
            },
            '401': {
              description: 'Unauthorized',
              content: {
                'application/json': {
                  schema: { $ref: '#/components/schemas/Error' }
                }
              }
            }
          }
        }
      },
      '/api/v1/wallet/deposit': {
        post: {
          summary: 'Deposit funds',
          description: 'Deposit funds into the user\'s wallet',
          tags: ['Wallet'],
          security: [{ bearerAuth: [] }],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['amount', 'paymentMethod'],
                  properties: {
                    amount: { type: 'number', minimum: 0.01, maximum: 10000, example: 100.00 },
                    currency: { type: 'string', default: 'USD', example: 'USD' },
                    paymentMethod: { type: 'string', example: 'credit_card' }
                  }
                }
              }
            }
          },
          responses: {
            '200': {
              description: 'Deposit successful',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      success: { type: 'boolean', example: true },
                      message: { type: 'string', example: 'Deposit successful' },
                      data: {
                        type: 'object',
                        properties: {
                          transaction: { $ref: '#/components/schemas/Transaction' }
                        }
                      }
                    }
                  }
                }
              }
            },
            '400': {
              description: 'Validation error',
              content: {
                'application/json': {
                  schema: { $ref: '#/components/schemas/Error' }
                }
              }
            },
            '401': {
              description: 'Unauthorized',
              content: {
                'application/json': {
                  schema: { $ref: '#/components/schemas/Error' }
                }
              }
            }
          }
        }
      },
      '/api/v1/wallet/withdraw': {
        post: {
          summary: 'Withdraw funds',
          description: 'Withdraw funds from the user\'s wallet to a bank account',
          tags: ['Wallet'],
          security: [{ bearerAuth: [] }],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['amount', 'bankAccount'],
                  properties: {
                    amount: { type: 'number', minimum: 0.01, maximum: 5000, example: 50.00 },
                    currency: { type: 'string', default: 'USD', example: 'USD' },
                    bankAccount: { type: 'string', example: '****1234' }
                  }
                }
              }
            }
          },
          responses: {
            '200': {
              description: 'Withdrawal successful',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      success: { type: 'boolean', example: true },
                      message: { type: 'string', example: 'Withdrawal successful' },
                      data: {
                        type: 'object',
                        properties: {
                          transaction: { $ref: '#/components/schemas/Transaction' }
                        }
                      }
                    }
                  }
                }
              }
            },
            '400': {
              description: 'Validation error or insufficient balance',
              content: {
                'application/json': {
                  schema: { $ref: '#/components/schemas/Error' }
                }
              }
            },
            '401': {
              description: 'Unauthorized',
              content: {
                'application/json': {
                  schema: { $ref: '#/components/schemas/Error' }
                }
              }
            }
          }
        }
      },
      '/api/v1/wallet/transfer': {
        post: {
          summary: 'Transfer funds',
          description: 'Transfer funds to another user',
          tags: ['Wallet'],
          security: [{ bearerAuth: [] }],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['amount', 'recipientId'],
                  properties: {
                    toUserId: { type: 'string', format: 'uuid', example: '123e4567-e89b-12d3-a456-426614174000' },
                    amount: { type: 'number', minimum: 0.01, maximum: 1000, example: 25.00 },
                    currency: { type: 'string', example: 'USD' },
                    description: { type: 'string', example: 'Transfer to friend' }
                  }
                }
              }
            }
          },
          responses: {
            '200': {
              description: 'Transfer successful',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      success: { type: 'boolean', example: true },
                      message: { type: 'string', example: 'Transfer successful' },
                      data: {
                        type: 'object',
                        properties: {
                          transaction: { $ref: '#/components/schemas/Transaction' }
                        }
                      }
                    }
                  }
                }
              }
            },
            '400': {
              description: 'Validation error or insufficient balance',
              content: {
                'application/json': {
                  schema: { $ref: '#/components/schemas/Error' }
                }
              }
            },
            '401': {
              description: 'Unauthorized',
              content: {
                'application/json': {
                  schema: { $ref: '#/components/schemas/Error' }
                }
              }
            }
          }
        }
      },
      '/api/v1/wallet/transactions': {
        get: {
          summary: 'Get transaction history',
          description: 'Retrieve the user\'s transaction history with pagination',
          tags: ['Wallet'],
          security: [{ bearerAuth: [] }],
          parameters: [
            {
              in: 'query',
              name: 'page',
              schema: { type: 'integer', minimum: 1, default: 1 },
              description: 'Page number'
            },
            {
              in: 'query',
              name: 'limit',
              schema: { type: 'integer', minimum: 1, maximum: 100, default: 20 },
              description: 'Number of items per page'
            },
            {
              in: 'query',
              name: 'type',
              schema: { type: 'string', enum: ['DEPOSIT', 'WITHDRAWAL', 'BET', 'WIN', 'REFUND', 'BONUS', 'PENALTY'] },
              description: 'Filter by transaction type'
            },
            {
              in: 'query',
              name: 'status',
              schema: { type: 'string', enum: ['PENDING', 'PROCESSING', 'COMPLETED', 'FAILED', 'CANCELLED'] },
              description: 'Filter by transaction status'
            }
          ],
          responses: {
            '200': {
              description: 'Transaction history retrieved successfully',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      success: { type: 'boolean', example: true },
                      message: { type: 'string', example: 'Transaction history retrieved successfully' },
                      data: {
                        type: 'object',
                        properties: {
                          transactions: {
                            type: 'array',
                            items: { $ref: '#/components/schemas/Transaction' }
                          },
                          pagination: { $ref: '#/components/schemas/Pagination' }
                        }
                      }
                    }
                  }
                }
              }
            },
            '401': {
              description: 'Unauthorized',
              content: {
                'application/json': {
                  schema: { $ref: '#/components/schemas/Error' }
                }
              }
            }
          }
        }
      },
      '/api/v1/casino/slots/spin': {
        post: {
          summary: 'Spin the slots',
          description: 'Play a spin on the slot machine',
          tags: ['Casino'],
          security: [{ bearerAuth: [] }],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['betAmount', 'lines'],
                  properties: {
                    betAmount: { type: 'number', minimum: 0.01, maximum: 1000, example: 10.00 },
                    lines: { type: 'integer', minimum: 1, maximum: 25, example: 20 }
                  }
                }
              }
            }
          },
          responses: {
            '200': {
              description: 'Spin successful',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      success: { type: 'boolean', example: true },
                      message: { type: 'string', example: 'Spin successful' },
                      data: {
                        type: 'object',
                        properties: {
                          session: { $ref: '#/components/schemas/GameSession' },
                          result: {
                            type: 'object',
                            properties: {
                              reels: {
                                type: 'array',
                                items: {
                                  type: 'array',
                                  items: { type: 'integer' }
                                },
                                example: [[1, 2, 3], [4, 5, 6], [7, 8, 9]]
                              },
                              paylines: {
                                type: 'array',
                                items: {
                                  type: 'object',
                                  properties: {
                                    line: { type: 'integer' },
                                    symbols: { type: 'array', items: { type: 'integer' } },
                                    payout: { type: 'number' }
                                  }
                                }
                              },
                              totalPayout: { type: 'number', example: 25.00 },
                              bonusFeatures: {
                                type: 'object',
                                properties: {
                                  freeSpins: { type: 'integer' },
                                  multipliers: { type: 'array', items: { type: 'number' } }
                                }
                              }
                            }
                          }
                        }
                      }
                    }
                  }
                }
              }
            },
            '400': {
              description: 'Validation error or insufficient balance',
              content: {
                'application/json': {
                  schema: { $ref: '#/components/schemas/Error' }
                }
              }
            },
            '401': {
              description: 'Unauthorized',
              content: {
                'application/json': {
                  schema: { $ref: '#/components/schemas/Error' }
                }
              }
            }
          }
        }
      },
      '/api/v1/casino/history': {
        get: {
          summary: 'Get game history',
          description: 'Retrieve the user\'s casino game history',
          tags: ['Casino'],
          security: [{ bearerAuth: [] }],
          parameters: [
            {
              in: 'query',
              name: 'page',
              schema: { type: 'integer', minimum: 1, default: 1 },
              description: 'Page number'
            },
            {
              in: 'query',
              name: 'limit',
              schema: { type: 'integer', minimum: 1, maximum: 100, default: 20 },
              description: 'Number of items per page'
            },
            {
              in: 'query',
              name: 'gameType',
              schema: { type: 'string', enum: ['SLOTS', 'BLACKJACK', 'ROULETTE'] },
              description: 'Filter by game type'
            }
          ],
          responses: {
            '200': {
              description: 'Game history retrieved successfully',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      success: { type: 'boolean', example: true },
                      message: { type: 'string', example: 'Game history retrieved successfully' },
                      data: {
                        type: 'object',
                        properties: {
                          sessions: {
                            type: 'array',
                            items: { $ref: '#/components/schemas/GameSession' }
                          },
                          pagination: { $ref: '#/components/schemas/Pagination' }
                        }
                      }
                    }
                  }
                }
              }
            },
            '401': {
              description: 'Unauthorized',
              content: {
                'application/json': {
                  schema: { $ref: '#/components/schemas/Error' }
                }
              }
            }
          }
        }
      },
      '/api/v1/admin/metrics': {
        get: {
          summary: 'Get platform metrics summary',
          description: 'Retrieve system-wide summary metrics for the admin dashboard',
          tags: ['Admin'],
          security: [{ bearerAuth: [] }],
          responses: {
            '200': {
              description: 'Metrics retrieved',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      success: { type: 'boolean', example: true },
                      message: { type: 'string', example: 'Metrics retrieved' },
                      data: {
                        type: 'object',
                        properties: {
                          users: { type: 'integer', example: 1200 },
                          wallets: { type: 'integer', example: 1180 },
                          transactions: { type: 'integer', example: 32450 },
                          activeSessions: { type: 'integer', example: 85 }
                        }
                      }
                    }
                  }
                }
              }
            },
            '401': { description: 'Unauthorized' },
            '403': { description: 'Forbidden' }
          }
        }
      },
      '/api/v1/admin/users': {
        get: {
          summary: 'List users',
          description: 'List users with filters and pagination',
          tags: ['Admin'],
          security: [{ bearerAuth: [] }],
          parameters: [
            { in: 'query', name: 'page', schema: { type: 'integer', default: 1 } },
            { in: 'query', name: 'limit', schema: { type: 'integer', default: 20 } },
            { in: 'query', name: 'role', schema: { type: 'string', enum: ['ADMIN','OPERATOR','PLAYER'] } },
            { in: 'query', name: 'status', schema: { type: 'string', enum: ['ACTIVE','SUSPENDED','BANNED'] } },
            { in: 'query', name: 'search', schema: { type: 'string' } },
            { in: 'query', name: 'isBlocked', schema: { type: 'boolean' } },
            { in: 'query', name: 'startDate', schema: { type: 'string', format: 'date-time' } },
            { in: 'query', name: 'endDate', schema: { type: 'string', format: 'date-time' } },
            { in: 'query', name: 'sortBy', schema: { type: 'string', enum: ['createdAt','email','lastLoginAt'], default: 'createdAt' } },
            { in: 'query', name: 'sortDir', schema: { type: 'string', enum: ['asc','desc'], default: 'desc' } }
          ],
          responses: {
            '200': { description: 'Users retrieved' },
            '401': { description: 'Unauthorized' },
            '403': { description: 'Forbidden' }
          }
        }
      },
      '/api/v1/admin/users/{userId}': {
        patch: {
          summary: 'Update user admin properties',
          description: 'Update role, status, or block flag for a user',
          tags: ['Admin'],
          security: [{ bearerAuth: [] }],
          parameters: [
            { in: 'path', name: 'userId', required: true, schema: { type: 'string', format: 'uuid' } }
          ],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    role: { type: 'string', enum: ['ADMIN','OPERATOR','PLAYER'] },
                    status: { type: 'string', enum: ['ACTIVE','SUSPENDED','BANNED'] },
                    isBlocked: { type: 'boolean' }
                  }
                }
              }
            }
          },
          responses: {
            '200': { description: 'User updated' },
            '401': { description: 'Unauthorized' },
            '403': { description: 'Forbidden' },
            '404': { description: 'User not found' }
          }
        }
      },
      '/api/v1/admin/wallet/adjust': {
        post: {
          summary: 'Adjust wallet balance',
          description: 'Admin credit/debit a wallet with an audit reason',
          tags: ['Admin'],
          security: [{ bearerAuth: [] }],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['userId','type','amount'],
                  properties: {
                    userId: { type: 'string', format: 'uuid' },
                    type: { type: 'string', enum: ['CREDIT','DEBIT'] },
                    amount: { type: 'number', minimum: 0.01 },
                    reason: { type: 'string' },
                    currency: { type: 'string', example: 'USD' }
                  }
                }
              }
            }
          },
          responses: {
            '200': { description: 'Wallet adjusted' },
            '400': { description: 'Validation error' },
            '401': { description: 'Unauthorized' },
            '403': { description: 'Forbidden' },
            '404': { description: 'Wallet not found' }
          }
        }
      },
      '/api/v1/admin/transactions': {
        get: {
          summary: 'List transactions',
          description: 'List transactions with filters and pagination',
          tags: ['Admin'],
          security: [{ bearerAuth: [] }],
          parameters: [
            { in: 'query', name: 'page', schema: { type: 'integer', default: 1 } },
            { in: 'query', name: 'limit', schema: { type: 'integer', default: 20 } },
            { in: 'query', name: 'userId', schema: { type: 'string', format: 'uuid' } },
            { in: 'query', name: 'type', schema: { type: 'string', enum: ['DEPOSIT','WITHDRAWAL','BET','WIN','REFUND','BONUS','PENALTY'] } },
            { in: 'query', name: 'status', schema: { type: 'string', enum: ['PENDING','PROCESSING','COMPLETED','FAILED','CANCELLED'] } },
            { in: 'query', name: 'minAmount', schema: { type: 'number' } },
            { in: 'query', name: 'maxAmount', schema: { type: 'number' } },
            { in: 'query', name: 'startDate', schema: { type: 'string', format: 'date-time' } },
            { in: 'query', name: 'endDate', schema: { type: 'string', format: 'date-time' } },
            { in: 'query', name: 'sortBy', schema: { type: 'string', enum: ['createdAt','amount'], default: 'createdAt' } },
            { in: 'query', name: 'sortDir', schema: { type: 'string', enum: ['asc','desc'], default: 'desc' } }
          ],
          responses: {
            '200': { description: 'Transactions retrieved' },
            '401': { description: 'Unauthorized' },
            '403': { description: 'Forbidden' }
          }
        }
      },
      '/api/v1/admin/sessions': {
        get: {
          summary: 'List sessions',
          description: 'List sessions with optional user filter',
          tags: ['Admin'],
          security: [{ bearerAuth: [] }],
          parameters: [
            { in: 'query', name: 'page', schema: { type: 'integer', default: 1 } },
            { in: 'query', name: 'limit', schema: { type: 'integer', default: 20 } },
            { in: 'query', name: 'userId', schema: { type: 'string', format: 'uuid' } },
            { in: 'query', name: 'isActive', schema: { type: 'boolean' } },
            { in: 'query', name: 'startDate', schema: { type: 'string', format: 'date-time' } },
            { in: 'query', name: 'endDate', schema: { type: 'string', format: 'date-time' } }
          ],
          responses: {
            '200': { description: 'Sessions retrieved' },
            '401': { description: 'Unauthorized' },
            '403': { description: 'Forbidden' }
          }
        }
      },
      '/api/v1/admin/sessions/{sessionId}': {
        delete: {
          summary: 'Revoke a session (admin)',
          description: 'Revoke a session by ID as an administrator',
          tags: ['Admin'],
          security: [{ bearerAuth: [] }],
          parameters: [
            { in: 'path', name: 'sessionId', required: true, schema: { type: 'string' } }
          ],
          responses: {
            '200': { description: 'Session revoked' },
            '401': { description: 'Unauthorized' },
            '403': { description: 'Forbidden' },
            '404': { description: 'Session not found' }
          }
        }
      }
    }
  },
  apis: [], // No JSDoc comments for now - using static definition
};

export const swaggerSpec = swaggerJsdoc(options);
