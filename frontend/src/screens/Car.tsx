import { Image, Pressable, Text, View } from 'react-native';
import EStyleSheet from 'react-native-extended-stylesheet';
import { queryClient, useAppMutation, useAppQuery } from '../Utils/Api';
import { useNavigate, useParams } from 'react-router-dom';
import { useEffect, useState } from 'react';
import Config from '../Utils/Config';
import DateRangePicker from '../components/DatePicker.web';
import { useTranslation } from 'react-i18next';

interface Props {
  title?: string;
  value?: string;
}

function TextField(props: Props) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
      <Text style={styles.titleText}>{props?.title}</Text>
      <Text style={styles.valueText}>{props?.value || '-'}</Text>
    </View>
  );
}

function getHoursDifference(range?: [Date, Date]): number {
  if (!range || !range[0] || !range[1]) return 0;

  const diffMs = range[1].getTime() - range[0].getTime();
  return diffMs / (1000 * 60 * 60);
}

export default function Car() {
  const { car_id } = useParams();
  const navigate = useNavigate();
  const { t } = useTranslation();

  const [range, setRange] = useState<[Date, Date]>();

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

  useEffect(() => {
    console.log('CAR', car);
  }, [car]);

  return (
    <View style={styles.container}>
      <View style={styles.innerContainer}>
        <Text style={styles.title}>{`${car?.data?.brand} ${car?.data?.model}`}</Text>
        <Image source={{ uri: car?.data?.path }} style={styles.carImage} />

        <View style={styles.infoGrid}>
          <View style={styles.col}>
            <TextField title={t('car_brand')} value={car?.data?.brand} />
            <TextField title={t('car_year')} value={car?.data?.year} />
          </View>
          <View style={styles.col}>
            <TextField title={t('car_model')} value={car?.data?.model} />
            <TextField title={t('car_hp')} value={car?.data?.hp} />
          </View>
        </View>

        <View style={styles.dateRange}>
          <Text style={styles.dateRangeText}>{t('book_from')}</Text>
          <DateRangePicker
            value={{ startDate: new Date() }}
            onChange={({ startDate, endDate }) => {
              setRange([startDate, endDate]);
            }}
          />
        </View>

        <Pressable
          style={[
            styles.bookButton,
            range?.length !== 2 && { backgroundColor: Config.DISABLE_COLOR },
          ]}
          onPress={() => {
            bookingMut.mutate({
              from_date: range?.[0],
              to_date: range?.[1],
              price: (getHoursDifference(range) * Number(car?.data?.hourly_price)).toFixed(2),
            });
          }}
          disabled={range?.length !== 2}
        >
          <Text selectable={false} style={styles.bookButtonText}>
            {range?.length !== 2
              ? t('book_now')
              : `${t('book_now_for')} ${(getHoursDifference(range) * Number(car?.data?.hourly_price)).toFixed(2)}€`}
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
    minWidth: 450,
    maxWidth: 600,
    height: 700,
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
  carImage: { height: 250, width: '100%', resizeMode: 'contain', marginVertical: 40 },
  bookButton: {
    backgroundColor: Config.PRIMARY_COLOR,
    width: 250,
    height: 45,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 16,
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
    paddingHorizontal: 40,
  },
  titleText: {
    fontSize: 14,
    color: 'gray',
  },
  valueText: {
    fontSize: 18,
    fontWeight: '500',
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
