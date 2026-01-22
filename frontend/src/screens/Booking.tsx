import { Image, Pressable, Text, View } from 'react-native';
import EStyleSheet from 'react-native-extended-stylesheet';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { queryClient, useAppMutation, useAppQuery } from '../utils/Api';
import Config from '../utils/Config';
import { Controller, useForm } from 'react-hook-form';
import DateRangePicker from '../components/DatePicker.web';
import LocationAutocompleteField from '../components/LocationAutocompleteField';
import { showMessage } from 'react-native-flash-message';
import { useEffect } from 'react';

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
  const { booking_id } = useParams();
  const location = useLocation();
  const car_id = location.state?.car_id;
  const navigate = useNavigate();

  const { control, handleSubmit, watch, reset } = useForm<FormData>({
    defaultValues: {
      range: [new Date(), null],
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

  const bookingReady = !booking_id || booking?.data;

  // TODO fix loading from the bookings tab
  useEffect(() => {
    if (bookingReady && booking?.data) {
      reset({
        range: [new Date(booking.data.from_date), new Date(booking.data.to_date)],
        pickupLocation: booking.data.pickup_location?.formattedAddress || '',
        dropoffLocation: booking.data.dropoff_location?.formattedAddress || '',
      });
    }
  }, [bookingReady, booking?.data, reset]);

  const car = useAppQuery({
    path: `cars/${car_id}`,
    queryOptions: {
      enabled: !booking_id,
    },
  });

  const bookingMut = useAppMutation({
    path: '/bookings',
    params: { car_id: car_id },
    mutationOptions: {
      onSuccess: (result: any) => {
        console.log(result);
        queryClient.invalidateQueries({ queryKey: ['cars'] });
        queryClient.invalidateQueries({ queryKey: ['bookings'] });
        navigate('/bookings');
      },
      onError: (err: any) => {
        showMessage({
          message: 'Error',
          description: 'Network Error',
          type: 'danger',
          duration: 2000,
        });
      },
    },
  });

  const onSubmit = (data: FormData) => {
    bookingMut.mutate({
      from_date: data.range[0],
      to_date: data.range[1],
      pickup_location: data.pickupLocation,
      dropoff_location: data.dropoffLocation,
      price: (getHoursDifference(data.range) * Number(car?.data?.hourly_price)).toFixed(2),
    });
  };

  const watchedRange = watch('range');
  const watchedPickup = watch('pickupLocation');
  const watchedDropoff = watch('dropoffLocation');

  const isFormValid = watchedRange?.length === 2 && watchedPickup && watchedDropoff;

  return (
    <View style={styles.container}>
      <View style={styles.innerContainer}>
        <Text style={styles.title}>
          {`${car?.data?.brand} ${car?.data?.model} - ${car?.data?.year}`}
        </Text>
        <Image source={{ uri: car?.data?.path }} style={styles.carImage} />

        <View style={styles.infoGrid}>
          <Controller
            control={control}
            name="range"
            render={({ field: { value, onChange } }) => (
              <View style={styles.dateRange}>
                <Text style={styles.dateRangeText}>Book from...</Text>
                <DateRangePicker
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
                label="Pickup Location"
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
                label="Drop-off Location"
                placeholder="Enter drop-off address"
                style={styles.locationInput}
              />
            )}
          />
        </View>

        <Pressable
          style={[styles.bookButton, !isFormValid && { backgroundColor: Config.DISABLE_COLOR }]}
          onPress={handleSubmit(onSubmit)}
          disabled={!isFormValid}
        >
          <Text selectable={false} style={styles.bookButtonText}>
            {`Book now ${!isFormValid ? '' : `for ${(getHoursDifference(watchedRange) * Number(car?.data?.hourly_price)).toFixed(2)}€`}`}
          </Text>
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
    fontSize: 20,
  },
});
