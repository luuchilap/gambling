import { Request, Response, NextFunction } from 'express';
import { ZodSchema, ZodError } from 'zod';
import { CustomError } from './errorHandler';

export const validateRequest = (schema: {
  body?: ZodSchema;
  query?: ZodSchema;
  params?: ZodSchema;
}) => {
  return (req: Request, _res: Response, next: NextFunction): void => {
    try {
      if (schema.body) {
        req.body = schema.body.parse(req.body);
      }
      if (schema.query) {
        req.query = schema.query.parse(req.query);
      }
      if (schema.params) {
        req.params = schema.params.parse(req.params);
      }
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        const errorMessage = error.errors
          .map(err => `${err.path.join('.')}: ${err.message}`)
          .join(', ');
        throw new CustomError(`Validation Error: ${errorMessage}`, 400);
      }
      next(error);
    }
  };
};

export const validateBody = (schema: ZodSchema) => {
  return validateRequest({ body: schema });
};

export const validateQuery = (schema: ZodSchema) => {
  return validateRequest({ query: schema });
};

export const validateParams = (schema: ZodSchema) => {
  return validateRequest({ params: schema });
};
