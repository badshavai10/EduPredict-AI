import { NextResponse } from 'next/server';

const OPENAPI_SPEC = {
  openapi: '3.0.3',
  info: {
    title: 'EduPredict-AI API',
    version: '1.0.0',
    description: 'Academic Risk Prediction, SHAP Explainability, and Analytics API',
  },
  paths: {
    '/api/health': {
      get: {
        summary: 'Health check',
        responses: { '200': { description: 'Service status (db & ml)' } },
      },
    },
    '/api/predict': {
      post: {
        summary: 'Run What-If pass probability prediction',
        responses: {
          '200': { description: 'Prediction result' },
          '400': { description: 'Validation error' },
          '429': { description: 'Rate limit exceeded' },
        },
      },
    },
    '/api/explain': {
      post: {
        summary: 'Compute SHAP feature contributions',
        responses: {
          '200': { description: 'SHAP values array' },
          '429': { description: 'Rate limit exceeded' },
        },
      },
    },
    '/api/analytics': {
      get: {
        summary: 'Fetch aggregated student risk analytics',
        responses: { '200': { description: 'Filtered student cohort' } },
      },
    },
    '/api/data/upload': {
      post: {
        summary: 'Bulk validate and import CSV student records',
        responses: {
          '200': { description: 'Inserted count and diff' },
          '422': { description: 'Row validation errors' },
        },
      },
    },
  },
};

export async function GET() {
  return NextResponse.json(OPENAPI_SPEC);
}
