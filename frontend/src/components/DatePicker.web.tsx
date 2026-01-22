import { useMemo, useState } from 'react';
import { Text, View } from 'react-native';
import Flatpickr from 'react-flatpickr';
import 'flatpickr/dist/flatpickr.min.css';

type Props = {
  value?: { startDate?: Date; endDate?: Date };
  onChange?: (range: { startDate?: Date; endDate?: Date }) => void;
  placeholderStart?: string;
  placeholderEnd?: string;
};

export default function DateRangeBoxes({
  value,
  onChange,
  placeholderStart = 'Start date',
  placeholderEnd = 'End date',
}: Props) {
  const [startDate, setStartDate] = useState<Date | undefined>(value?.startDate);
  const [endDate, setEndDate] = useState<Date | undefined>(value?.endDate);

  const baseOptions = useMemo(
    () => ({
      enableTime: true,
      time_24hr: true,
      dateFormat: 'd-m-Y H:i',
      allowInput: true,
      disableMobile: true,
    }),
    []
  );

  const boxStyle = {
    height: 44,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: '#d0d0d0',
    borderRadius: 10,
    justifyContent: 'center' as const,
    backgroundColor: '#fff',
    minWidth: 160,
  };

  const inputStyle: any = {
    width: '100%',
    height: '100%',
    border: 'none',
    outline: 'none',
    fontSize: 14,
    backgroundColor: 'transparent',
  };

  return (
    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
      <View style={boxStyle}>
        <Flatpickr
          value={startDate}
          options={{
            ...baseOptions,
            minDate: new Date(startDate),
            maxDate: endDate ?? undefined,
          }}
          placeholder={placeholderStart}
          style={inputStyle}
          onChange={(dates: Date[]) => {
            const nextStart = dates?.[0];
            setStartDate(nextStart);

            if (nextStart && endDate && nextStart > endDate) {
              setEndDate(undefined);
              onChange?.({ startDate: nextStart, endDate: undefined });
              return;
            }

            onChange?.({ startDate: nextStart, endDate });
          }}
        />
      </View>

      <Text style={{ marginHorizontal: 10, fontSize: 16, opacity: 0.7 }}>→</Text>

      <View style={boxStyle}>
        <Flatpickr
          value={endDate}
          options={{
            ...baseOptions,
            minDate: startDate ?? undefined,
          }}
          placeholder={placeholderEnd}
          style={inputStyle}
          onChange={(dates: Date[]) => {
            const nextEnd = dates?.[0];
            setEndDate(nextEnd);

            if (nextEnd && startDate && nextEnd < startDate) {
              setStartDate(undefined);
              onChange?.({ startDate: undefined, endDate: nextEnd });
              return;
            }

            onChange?.({ startDate, endDate: nextEnd });
          }}
        />
      </View>
    </View>
  );
}
