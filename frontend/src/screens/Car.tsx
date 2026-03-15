import { Image, Pressable, Text, View } from 'react-native';
import EStyleSheet from 'react-native-extended-stylesheet';
import { useAppQuery } from '../utils/Api';
import { useNavigate, useParams } from 'react-router-dom';
import Config from '../utils/Config';
import { useTranslation } from 'react-i18next';

interface Props {
  title?: string;
  value?: string;
}

function TextField(props: Props) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 5 }}>
      <Text style={styles.titleText}>{props?.title}</Text>
      <Text style={styles.valueText}>{props?.value || '-'}</Text>
    </View>
  );
}

export default function Car() {
  const { car_id } = useParams();
  const navigate = useNavigate();
  const { t } = useTranslation();

  const car = useAppQuery({
    path: `cars/${car_id}`,
  });

  // TODO maybe on the image viewer receive many image uris from the backend in an array and on hover enable left and right arrows
  // that will update a state and based on the state number it'll show the equivalent image from the array at that index
  return (
    <View style={styles.container}>
      <View style={styles.innerContainer}>
        <Text style={styles.title}>{`${car?.data?.brand} ${car?.data?.model}`}</Text>
        <Image source={{ uri: car?.data?.path }} style={styles.carImage} />
        <View style={styles.infoGrid}>
          <View style={styles.col}>
            <TextField title={t('car_brand')} value={car?.data?.brand} />
            <TextField title={t('car_year')} value={car?.data?.year} />
            <TextField title={t('car_transmission')} value={car?.data?.transmission} />
            <TextField title={t('car_seats')} value={car?.data?.seats} />
            <TextField title={t('car_millage')} value={car?.data?.millage} />
            <TextField
              title={t('car_fuel_types')}
              value={car?.data?.fuel_types?.map((i: any) => i?.fuel_type)?.join(', ')}
            />
          </View>
          <View style={styles.col}>
            <TextField title={t('car_model')} value={car?.data?.model} />
            <TextField title={t('car_hp')} value={car?.data?.horsepower} />
            <TextField title={t('car_aspiration')} value={car?.data?.aspiration} />
            <TextField title={t('car_color')} value={car?.data?.color} />
            <TextField title={t('car_license_plate')} value={car?.data?.license_plate} />
            <TextField
              title={t('car_type_category')}
              value={car?.data?.categories?.map((i: any) => i?.category)?.join(', ')}
            />
          </View>
        </View>

        <Pressable
          style={[
            styles.bookButton,
            !car?.data?.available && { backgroundColor: Config.DISABLE_COLOR },
          ]}
          onPress={() => navigate('/bookings/new', { state: { car_id } })}
        >
          <Text selectable={false} style={styles.bookButtonText}>
            {`${t('book_now_for')}\n`}
            {`${car?.data?.hourly_price}€ /${t('hour')}`}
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
    width: 600,
    height: 730,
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
    height: 230,
    width: '100%',
    resizeMode: 'contain',
    marginVertical: 40,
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
  infoGrid: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 5,
    paddingVertical: 5,
  },
  col: {
    flexDirection: 'column',
    gap: 20,
    paddingHorizontal: 30,
    flexShrink: 1,
  },
  titleText: {
    fontSize: 14,
    color: 'gray',
  },
  valueText: {
    fontSize: 18,
    fontWeight: 500,
  },
  dateRange: {
    paddingVertical: 20,
    gap: 5,
  },
  dateRangeText: {
    fontSize: 16,
    fontWeight: 'bold',
  },
});
