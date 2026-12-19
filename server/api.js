import { handlePlanRequest, planStatus } from './plans.js';

export async function routeApi(request, env) {
  const path = new URL(request.url).pathname;
  if (path === '/api/plan/status' && request.method === 'GET') return planStatus(env);
  if (path === '/api/plan') return handlePlanRequest(request, env);
  return Response.json({ error: 'API route was not found.' }, { status: 404 });
}
