import { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import dotenv from 'dotenv';

dotenv.config();

export default async function placesRoutes(fastify: FastifyInstance) {
  fastify.get<{
    Querystring: { input: string };
  }>(
    '/autocomplete',
    async (req: FastifyRequest<{ Querystring: { input: string } }>, res: FastifyReply) => {
      const { input } = req.query;

      if (!input || input.length < 3) {
        return res.send({ status: 'ok', data: { suggestions: [] } });
      }

      try {
        const response = await fetch('https://places.googleapis.com/v1/places:autocomplete', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-Goog-Api-Key': process.env.GOOGLE_API_KEY!,
          },
          body: JSON.stringify({
            input: input,
          }),
        });

        const data = await response.json();
        return res.send({ status: 'ok', data });
      } catch (error) {
        console.error('Error fetching predictions:', error);
        return res.status(500).send({ error: 'Failed to fetch predictions' });
      }
    }
  );

  fastify.post<{ Body: { place: string } }>(
    '/details',
    async (req: FastifyRequest<{ Body: { place: string } }>, res: FastifyReply) => {
      const { place } = req.body;

      if (!place) {
        return res.status(400).send({
          status: 'error',
          message: 'place is required',
        });
      }

      try {
        const placeResource = place.startsWith('places/') ? place : `places/${place}`;
        const response = await fetch(`https://places.googleapis.com/v1/${placeResource}`, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            'X-Goog-Api-Key': process.env.GOOGLE_API_KEY!,
            'X-Goog-FieldMask': 'id,displayName,formattedAddress,location',
          },
        });

        const text = await response.text();

        if (!response.ok) {
          console.error('Google error:', text);
          return res.status(500).send({
            status: 'error',
            message: 'Google Places API error',
            raw: text,
          });
        }

        const data = JSON.parse(text);
        return res.send({ status: 'ok', data });
      } catch (err) {
        console.error('Place details fetch failed:', err);
        return res.status(500).send({
          status: 'error',
          message: 'Failed to fetch place details',
        });
      }
    }
  );
}
