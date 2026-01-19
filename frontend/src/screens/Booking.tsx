import { Image, Pressable, Text, View } from 'react-native';
import EStyleSheet from 'react-native-extended-stylesheet';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { queryClient, useAppMutation, useAppQuery } from '../utils/Api';
import Config from '../utils/Config';
import { useState } from 'react';
import DateRangePicker from '../components/DatePicker.web';
import LocationAutocompleteField from '../components/LocationAutocompleteField';

function getHoursDifference(range?: [Date, Date]): number {
  if (!range || !range[0] || !range[1]) return 0;

  const diffMs = range[1].getTime() - range[0].getTime();
  return diffMs / (1000 * 60 * 60);
}

export default function Booking() {
  const { booking_id } = useParams();
  const location = useLocation();
  const car_id = location.state?.car_id;
  const navigate = useNavigate();

  const [range, setRange] = useState<[Date, Date]>();
  const [pickupLocation, setPickupLocation] = useState('');
  const [dropoffLocation, setDropoffLocation] = useState('');

  const car = useAppQuery({
    path: `cars/${car_id}`,
  });

  const bookingMut = useAppMutation({
    path: '/bookings',
    params: { car_id: car_id },
    mutationOptions: {
      onSuccess: (result: any) => {
        console.log(result);
        queryClient.invalidateQueries({ queryKey: ['cars'] });
        navigate('/bookings');
      },
      onError: (err: any) => {
        console.log('MUT ERR', err);
      },
    },
  });

  const isFormValid = range?.length === 2 && pickupLocation && dropoffLocation;

  return (
    <View style={styles.container}>
      <View style={styles.innerContainer}>
        <Text
          style={styles.title}
        >{`${car?.data?.brand} ${car?.data?.model} - ${car?.data?.year}`}</Text>
        <Image source={{ uri: car?.data?.path }} style={styles.carImage} />

        <View style={styles.infoGrid}>
          <View style={styles.dateRange}>
            <Text style={styles.dateRangeText}>{'Book from...'}</Text>
            <DateRangePicker
              value={{ startDate: new Date() }}
              onChange={({ startDate, endDate }) => {
                setRange([startDate, endDate]);
              }}
            />
          </View>

          <LocationAutocompleteField
            value={pickupLocation}
            onChange={setPickupLocation}
            label="Pickup Location"
            placeholder="Enter pickup address"
            style={styles.locationInput}
            onPlaceSelect={details => {
              console.log('Pickup location details:', details);
            }}
          />

          <LocationAutocompleteField
            value={dropoffLocation}
            onChange={setDropoffLocation}
            label="Drop-off Location"
            placeholder="Enter drop-off address"
            style={styles.locationInput}
            onPlaceSelect={details => {
              console.log('Drop-off location details:', details);
            }}
          />
        </View>

        <Pressable
          style={[styles.bookButton, !isFormValid && { backgroundColor: Config.DISABLE_COLOR }]}
          onPress={() => {
            bookingMut.mutate({
              from_date: range?.[0],
              to_date: range?.[1],
              pickup_location: pickupLocation,
              dropoff_location: dropoffLocation,
              price: (getHoursDifference(range) * Number(car?.data?.hourly_price)).toFixed(2),
            });
          }}
          disabled={!isFormValid}
        >
          <Text selectable={false} style={styles.bookButtonText}>
            {`Book now ${!isFormValid ? '' : `for ${(getHoursDifference(range) * Number(car?.data?.hourly_price)).toFixed(2)}€`}`}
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
