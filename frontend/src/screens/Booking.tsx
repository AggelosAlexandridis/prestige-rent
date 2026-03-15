import { Image, Pressable, Text, View } from 'react-native';
import EStyleSheet from 'react-native-extended-stylesheet';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { queryClient, useAppMutation, useAppQuery } from '../utils/Api';
import Config from '../utils/Config';
import { Controller, useForm } from 'react-hook-form';
import DateRangePicker from '../components/DatePicker.web';
import LocationAutocompleteField from '../components/LocationAutocompleteField';
import { useEffect, useState } from 'react';
import { toast } from 'react-hot-toast';
import { useTranslation } from 'react-i18next';

function getHoursDifference(range?: [Date, Date]): number {
  if (!range || !range[0] || !range[1]) return 0;

  const diffMs = range[1].getTime() - range[0].getTime();
  return diffMs / (1000 * 60 * 60);
}

type FormData = {
  range: [Date, Date];
  pickupLocation: string;
  dropoffLocation: string;
};

export default function Booking() {
  const { t } = useTranslation();
  const { booking_id } = useParams();
  const booked = booking_id !== 'new';
  const location = useLocation();
  const car_id = location.state?.car_id;
  const navigate = useNavigate();

  const [carData, setCarData] = useState(undefined);

  const { control, handleSubmit, watch, reset } = useForm<FormData>({
    defaultValues: {
      range: [new Date(), null] as unknown as [Date, Date],
      pickupLocation: '',
      dropoffLocation: '',
    },
  });

  const booking = useAppQuery({
    path: `bookings/${booking_id}`,
    queryOptions: {
      enabled: !car_id,
    },
  });

  useEffect(() => {
    if (!booking?.data) return;

    console.log('from:', booking.data.from_date, '→', new Date(booking.data.from_date));
    console.log('to:  ', booking.data.to_date, '→', new Date(booking.data.to_date));

    reset({
      range: [new Date(booking.data.from_date), new Date(booking.data.to_date)],
      pickupLocation: booking.data.pickup_location?.formattedAddress || '',
      dropoffLocation: booking.data.dropoff_location?.formattedAddress || '',
    });
  }, [booking?.data]);

  const car = useAppQuery({
    path: `cars/${car_id}`,
    queryOptions: {
      enabled: !booked,
    },
  });

  useEffect(() => {
    if (booked) {
      setCarData(booking?.data?.car);
    } else {
      setCarData(car?.data);
    }
  }, [car, booking, booking_id]);

  const bookingMut = useAppMutation({
    path: '/bookings',
    params: { car_id: car_id },
    mutationOptions: {
      onSuccess: (result: any) => {
        queryClient.invalidateQueries({ queryKey: ['cars'] });
        queryClient.invalidateQueries({ queryKey: ['bookings'] });
        navigate('/bookings');
      },
      onError: (err: any) => {
        toast.error('Network Error');
      },
    },
  });

  const onSubmit = (data: FormData) => {
    bookingMut.mutate({
      from_date: data.range[0],
      to_date: data.range[1],
      pickup_location: data.pickupLocation,
      dropoff_location: data.dropoffLocation,
      price: (getHoursDifference(data.range) * Number(carData?.hourly_price)).toFixed(2),
    });
  };

  const watchedRange = watch('range');
  const watchedPickup = watch('pickupLocation');
  const watchedDropoff = watch('dropoffLocation');

  const isFormValid = watchedRange?.length === 2 && watchedPickup && watchedDropoff;

  return (
    <View style={styles.container}>
      <View style={styles.innerContainer}>
        <Text style={styles.title}>{`${carData?.brand} ${carData?.model} - ${carData?.year}`}</Text>
        <Image source={{ uri: carData?.path }} style={styles.carImage} />

        <View style={styles.infoGrid}>
          <Controller
            control={control}
            name="range"
            render={({ field: { value, onChange } }) => (
              <View style={styles.dateRange}>
                <Text style={styles.dateRangeText}>{`${t('book_from')}...`}</Text>
                <DateRangePicker
                  viewMode={!!booked}
                  value={{ startDate: value[0], endDate: value[1] }}
                  onChange={({ startDate, endDate }) => onChange([startDate, endDate])}
                />
              </View>
            )}
          />

          <Controller
            control={control}
            name="pickupLocation"
            render={({ field: { value, onChange } }) => (
              <LocationAutocompleteField
                value={value}
                onChange={onChange}
                label={t('pickup_location')}
                placeholder="Enter pickup address"
                style={styles.locationInput}
              />
            )}
          />

          <Controller
            control={control}
            name="dropoffLocation"
            render={({ field: { value, onChange } }) => (
              <LocationAutocompleteField
                value={value}
                onChange={onChange}
                label={t('dropoff_location')}
                placeholder="Enter drop-off address"
                style={styles.locationInput}
              />
            )}
          />
        </View>

        <Pressable
          style={[
            styles.bookButton,
            (!isFormValid || !!booked) && { backgroundColor: Config.DISABLE_COLOR },
          ]}
          onPress={handleSubmit(onSubmit)}
          disabled={!isFormValid || !!booked}
        >
          {!booked ? (
            <Text selectable={false} style={styles.bookButtonText}>
              {`${!isFormValid ? t('book_now') : `${t('book_now_for')} ${(getHoursDifference(watchedRange) * Number(carData?.hourly_price)).toFixed(2)}€`}`}
            </Text>
          ) : (
            <Text selectable={false} style={styles.bookButtonText}>
              {`${t('booked_for')} ${booking?.data?.booking_price}€`}
            </Text>
          )}
        </Pressable>
      </View>
    </View>
  );
}

const styles = EStyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    padding: 20,
  },
  innerContainer: {
    width: 550,
    minHeight: 700,
    borderWidth: 1,
    borderColor: '#c8c8c8',
    flexDirection: 'column',
    borderRadius: 16,
    padding: 20,
    gap: 15,
    alignItems: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    alignSelf: 'center',
  },
  carImage: {
    height: 250,
    width: '100%',
    resizeMode: 'contain',
    marginVertical: 20,
  },
  infoGrid: {
    width: '100%',
    flexDirection: 'column',
    gap: 15,
    paddingVertical: 5,
    position: 'relative',
    zIndex: 1,
  },
  dateRange: {
    width: '100%',
  },
  dateRangeText: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 8,
    color: '#374151',
  },
  locationInput: {
    width: '100%',
  },
  bookButton: {
    backgroundColor: Config.PRIMARY_COLOR,
    width: 250,
    height: 45,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 16,
    marginVertical: 20,
  },
  bookButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
  },
});
