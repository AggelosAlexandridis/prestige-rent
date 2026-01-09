import Config from './Config';

export function listenForAvailabilityUpdates(onUpdate: () => void) {
  console.log('[SSE] listener created');

  const source = new EventSource(`${Config.API_BASE_URL}events`);

  source.addEventListener('availability-updated', () => {
    console.log('[SSE] EVENT RECEIVED');
    onUpdate();
  });

  return () => {
    console.log('[SSE] listener closed');
    source.close();
  };
}
