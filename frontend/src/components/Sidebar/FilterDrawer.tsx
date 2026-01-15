import { Pressable, Text, View } from 'react-native';
import EStyleSheet from 'react-native-extended-stylesheet';
import Config from '../../utils/Config';
import { Dropdown } from '../CustomDropdown';
import { RangeSlider } from '@react-native-assets/slider';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { useEffect } from 'react';
import { useAppQuery } from '../../utils/Api';
import TextInput from '../TextInput';

function Thumb({ value }: { value: number }) {
  return (
    <View style={{ alignItems: 'center', transform: [{ translateY: -14 }] }}>
      <View
        style={{
          backgroundColor: '#3b82f6',
          paddingHorizontal: 8,
          paddingVertical: 4,
          borderRadius: 8,
          marginBottom: 6,
        }}
      >
        <Text style={{ color: '#fff', fontSize: 12, fontWeight: '600' }}>${value}</Text>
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
  const { control, handleSubmit, reset, getValues } = useForm({
    defaultValues: {
      search: '',
      brand: '',
      model: '',
      price_range: [0, 500],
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
              CustomThumb={Thumb}
            />
          )}
        />
      </View>
    </View>
  );
}

const styles = EStyleSheet.create({
  container: {
    minWidth: 300,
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
    paddingVertical: 15,
    flexDirection: 'column',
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
