import { Pressable, Text, View } from 'react-native';
import EStyleSheet from 'react-native-extended-stylesheet';
import Config from '../../utils/Config';
import { Dropdown } from '../CustomDropdown';
import { RangeSlider } from '@react-native-assets/slider';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { useEffect } from 'react';
import { useAppQuery } from '../../utils/Api';
import TextInput from '../TextInput';
import {
  aspirationChoices,
  categoryChoices,
  colorChoices,
  fuelChoices,
} from '../../utils/DataHelper';

function Thumb({ value, sign }: { value: any; sign?: string }) {
  return (
    <View style={{ alignItems: 'center', transform: [{ translateY: -14 }] }}>
      <View
        style={{
          backgroundColor: '#3b82f6',
          paddingHorizontal: 8,
          paddingVertical: 4,
          borderRadius: 8,
          marginBottom: 6,
          minWidth: 60,
          alignItems: 'center',
        }}
      >
        <Text
          style={{ color: '#fff', fontSize: 12, fontWeight: '600' }}
        >{`${value}${sign || ''}`}</Text>
      </View>
      <View
        style={{
          width: 18,
          height: 18,
          borderRadius: 9,
          backgroundColor: '#3b82f6',
        }}
      />
    </View>
  );
}

interface Props {
  filters: any;
  setFilters: (filters: any) => void;
}

export default function FilterDrawer(props: Props) {
  const { control, reset, getValues } = useForm({
    defaultValues: {
      search: '',
      brand: null,
      model: null,
      price_range: null,
      horsepower: null,
      millage_from: null,
      millage_to: null,
      displacement_from: null,
      displacement_to: null,
      fuel_types: null,
      categories: null,
      colors: null,
      aspirations: null,
    },
  });

  const brand = useWatch({
    control,
    name: 'brand',
  });

  const watchFilters = useWatch({ control });

  useEffect(() => {
    const t = setTimeout(() => {
      props.setFilters(watchFilters);
    }, 300);

    return () => clearTimeout(t);
  }, [watchFilters]);

  const brands = useAppQuery({
    path: 'cars/brands',
  });

  const models = useAppQuery({
    path: 'cars/models',
    params: { brand: getValues()?.brand },
    queryOptions: {
      enabled: !!brand,
    },
  });

  const mileageOptions = [
    { label: '0 km', value: '0' },
    { label: '10,000 km', value: '10000' },
    { label: '20,000 km', value: '20000' },
    { label: '30,000 km', value: '30000' },
    { label: '50,000 km', value: '50000' },
    { label: '75,000 km', value: '75000' },
    { label: '100,000 km', value: '100000' },
    { label: '150,000 km', value: '150000' },
    { label: '200,000 km', value: '200000' },
  ];

  const displacementOptions = [
    { label: '0.8 L', value: '0.8' },
    { label: '1.0 L', value: '1.0' },
    { label: '1.2 L', value: '1.2' },
    { label: '1.4 L', value: '1.4' },
    { label: '1.6 L', value: '1.6' },
    { label: '1.8 L', value: '1.8' },
    { label: '2.0 L', value: '2.0' },
    { label: '2.5 L', value: '2.5' },
    { label: '3.0 L', value: '3.0' },
    { label: '3.5 L', value: '3.5' },
    { label: '4.0 L', value: '4.0' },
    { label: '5.0 L', value: '5.0' },
  ];

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>{'Filters'}</Text>
        <Pressable style={styles.resetButton} onPress={() => reset({})}>
          <Text style={styles.resetButtonText}>{'Reset'}</Text>
        </Pressable>
      </View>
      <Controller
        control={control}
        name={'search'}
        render={({ field: { onChange, value, onBlur } }) => (
          <TextInput
            style={styles.inputs}
            labelStyle={{ color: '#000' }}
            isRequired={false}
            showClear={true}
            label={'Search...'}
            value={value}
            onChange={onChange}
            onBlur={onBlur}
          />
        )}
      />

      <View style={styles.brandsDropdowns}>
        <Controller
          control={control}
          name={'brand'}
          render={({ field: { onChange, value } }) => (
            <Dropdown
              value={value}
              placeholder={'Car Brand'}
              containerStyle={styles.brandContainerDropdown}
              items={brands.data || []}
              onChange={onChange}
            />
          )}
        />
        <Controller
          control={control}
          name={'model'}
          render={({ field: { onChange, value } }) => (
            <Dropdown
              value={value}
              disabled={!brand}
              placeholder={'Car Model'}
              containerStyle={styles.brandContainerDropdown}
              items={models.data || []}
              onChange={onChange}
            />
          )}
        />
      </View>
      <View style={styles.priceRangeContainer}>
        <Text style={styles.priceRangeText}>{'Price range per hour'}</Text>
        <Controller
          control={control}
          name={'price_range'}
          render={({ field: { onChange, value } }) => (
            <RangeSlider
              style={{ paddingHorizontal: 30, marginVertical: 35 }}
              range={value}
              step={1}
              minimumRange={0}
              minimumValue={0}
              maximumValue={500}
              crossingAllowed={false}
              thumbSize={10}
              thumbStyle={styles.thumb}
              onValueChange={onChange}
              CustomThumb={(props: any) => <Thumb {...props} sign={'€'} />}
            />
          )}
        />
      </View>
      <View style={styles.priceRangeContainer}>
        <Text style={styles.priceRangeText}>{'Horsepower'}</Text>
        <Controller
          control={control}
          name={'horsepower'}
          render={({ field: { onChange, value } }) => (
            <RangeSlider
              style={{ paddingHorizontal: 30, marginVertical: 35 }}
              range={value}
              step={1}
              minimumRange={0}
              minimumValue={0}
              maximumValue={1500}
              crossingAllowed={false}
              thumbSize={10}
              thumbStyle={styles.thumb}
              onValueChange={onChange}
              CustomThumb={(props: any) => <Thumb {...props} sign={' hp'} />}
            />
          )}
        />
      </View>

      <View style={{ padding: 10, gap: 10 }}>
        <Text style={styles.priceRangeText}>{'Millage'}</Text>
        <View style={styles.brandsDropdowns}>
          <Controller
            control={control}
            name={'millage_from'}
            render={({ field: { onChange, value } }) => (
              <Dropdown
                placeholder="From km"
                items={mileageOptions}
                value={value}
                onChange={onChange}
              />
            )}
          />
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Text style={{ color: '#6b7280' }}>—</Text>
          </View>
          <Controller
            control={control}
            name={'millage_to'}
            render={({ field: { onChange, value } }) => (
              <Dropdown
                placeholder="To km"
                items={mileageOptions}
                value={value}
                onChange={onChange}
              />
            )}
          />
        </View>
      </View>

      <View style={{ padding: 10, gap: 10 }}>
        <Text style={styles.priceRangeText}>{'Displacement'}</Text>
        <View style={styles.brandsDropdowns}>
          <Controller
            control={control}
            name={'displacement_from'}
            render={({ field: { onChange, value } }) => (
              <Dropdown
                placeholder="From L"
                items={displacementOptions}
                value={value}
                onChange={onChange}
              />
            )}
          />
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Text style={{ color: '#6b7280' }}>—</Text>
          </View>
          <Controller
            control={control}
            name={'displacement_to'}
            render={({ field: { onChange, value } }) => (
              <Dropdown
                placeholder="To L"
                items={displacementOptions}
                value={value}
                onChange={onChange}
              />
            )}
          />
        </View>
      </View>

      <View style={styles.brandsDropdowns}>
        <Controller
          control={control}
          name={'aspirations'}
          render={({ field: { onChange, value, onBlur } }) => (
            <Dropdown
              placeholder={'Aspiration'}
              items={aspirationChoices}
              onChange={onChange}
              value={value}
              multiple={true}
            />
          )}
        />
        <Controller
          control={control}
          name={'fuel_types'}
          render={({ field: { onChange, value, onBlur } }) => (
            <Dropdown
              placeholder={'Fuel Type'}
              items={fuelChoices}
              onChange={onChange}
              value={value}
              multiple={true}
            />
          )}
        />
      </View>
      <View style={styles.brandsDropdowns}>
        <Controller
          control={control}
          name={'categories'}
          render={({ field: { onChange, value, onBlur } }) => (
            <Dropdown
              placeholder={'Categories'}
              items={categoryChoices}
              onChange={onChange}
              value={value}
              multiple={true}
            />
          )}
        />
        <Controller
          control={control}
          name={'colors'}
          render={({ field: { onChange, value, onBlur } }) => (
            <Dropdown
              placeholder={'Color'}
              items={colorChoices}
              onChange={onChange}
              value={value}
              multiple={true}
            />
          )}
        />
      </View>
    </View>
  );
}

const styles = EStyleSheet.create({
  container: {
    width: 320,
    marginVertical: 15,
    borderRadius: 10,
    padding: 10,
    paddingVertical: 20,
    backgroundColor: Config.ACCENT_COLOR,
    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.12)',
    gap: 15,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  resetButton: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 60,
    height: 40,
  },
  resetButtonText: {
    fontSize: 14,
    fontWeight: 500,
    color: Config.PRIMARY_COLOR,
  },
  brandsDropdowns: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    width: '100%',
    zIndex: 999999,
  },
  brandContainerDropdown: { width: 140, borderRadius: 10 },
  priceRangeContainer: {
    paddingTop: 15,
    flexDirection: 'column',
    marginBottom: -20,
  },
  priceRangeText: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  thumb: {
    backgroundColor: Config.PRIMARY_COLOR,
  },
  inputs: {
    backgroundColor: '#FFFFFF',
  },
});
