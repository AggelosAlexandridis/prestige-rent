import { useMemo } from 'react';
import { Text, View } from 'react-native';
import Flatpickr from 'react-flatpickr';
import 'flatpickr/dist/flatpickr.min.css';

type Props = {
  value?: { startDate?: Date; endDate?: Date };
  onChange?: (range: { startDate?: Date; endDate?: Date }) => void;
  placeholderStart?: string;
  placeholderEnd?: string;
  viewMode?: boolean;
};

export default function DateRangeBoxes({
  value,
  onChange,
  placeholderStart = 'Start date',
  placeholderEnd = 'End date',
  viewMode = false,
}: Props) {
  const startDate = value?.startDate;
  const endDate = value?.endDate;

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
          disabled={viewMode}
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

            if (nextStart && endDate && nextStart > endDate) {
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
          disabled={viewMode}
          value={endDate}
          options={{
            ...baseOptions,
            minDate: startDate ?? undefined,
          }}
          placeholder={placeholderEnd}
          style={inputStyle}
          onChange={(dates: Date[]) => {
            const nextEnd = dates?.[0];

            if (nextEnd && startDate && nextEnd < startDate) {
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
