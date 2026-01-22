import { useNavigate } from 'react-router-dom';
import { useAppQuery } from '../utils/Api';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import interactionPlugin from '@fullcalendar/interaction';
import tippy from 'tippy.js';
import 'tippy.js/dist/tippy.css';
import { useEffect } from 'react';

export default function Bookings() {
  const navigate = useNavigate();

  const bookings = useAppQuery({
    path: 'bookings',
  });

  useEffect(() => {
    bookings.refetch();
  }, []);

  const events = bookings?.data?.map((booking: any) => ({
    id: booking.id,
    title: booking?.title || '-',
    start: booking.from_date.split('T')[0],
    end: booking.to_date.split('T')[0],
    allDay: true,
    extendedProps: booking,
  }));

  return (
    <FullCalendar
      plugins={[dayGridPlugin, interactionPlugin]}
      initialView="dayGridMonth"
      height="100vh"
      events={events}
      eventClick={info => {
        const bookingId = info.event.id;
        navigate(`/bookings/${bookingId}`);
      }}
      eventDidMount={info => {
        tippy(info.el, {
          content: `
            <strong>${info.event.title}</strong><br/>
            From: ${new Date(info.event.start).toLocaleString()} <br/>
            To: ${new Date(info.event.end).toLocaleString()}<br/>
            Price: ${info.event.extendedProps.price}€
          `,
          allowHTML: true,
        });
      }}
    />
  );
}
