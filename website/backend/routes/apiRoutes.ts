import { Router } from 'express';
import {
  busByIdHandler,
  busesHandler,
  calculateFareHandler,
  citiesHandler,
  createSpottedHandler,
  deleteSpottedHandler,
  fareRatesHandler,
  healthHandler,
  inquiriesHandler,
  listSpottedHandler,
  popularTripsHandler,
  stopsHandler,
} from '../controllers/transitController';

export const apiRouter = Router();

apiRouter.get('/health', healthHandler);
apiRouter.get('/stops', stopsHandler);
apiRouter.get('/cities', citiesHandler);
apiRouter.get('/popular-trips', popularTripsHandler);
apiRouter.get('/buses', busesHandler);
apiRouter.get('/buses/:id', busByIdHandler);
apiRouter.get('/fare/rates', fareRatesHandler);
apiRouter.post('/fare/calculate', calculateFareHandler);
apiRouter.get('/inquiries', inquiriesHandler);
apiRouter.get('/spotted', listSpottedHandler);
apiRouter.post('/spotted', createSpottedHandler);
apiRouter.delete('/spotted/:id', deleteSpottedHandler);
