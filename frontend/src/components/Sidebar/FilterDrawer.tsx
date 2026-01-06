import { Pressable, Text, View } from 'react-native';
import EStyleSheet from 'react-native-extended-stylesheet';
import Config from '../../Utils/Config';
import { Dropdown } from '../CustomDropdown';
import { useState } from 'react';
import { RangeSlider } from '@react-native-assets/slider';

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

export default function FilterDrawer() {
  const [brand, setBrand] = useState<string>();
  const [model, setModel] = useState<string>();
  const [range, setRange] = useState<[number, number]>([0, 200]);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>{'Filters'}</Text>
        <Pressable style={styles.resetButton} onPress={() => {}}>
          <Text style={styles.resetButtonText}>{'Reset'}</Text>
        </Pressable>
      </View>
      <View style={styles.brandsDropdowns}>
        <Dropdown
          value={brand}
          placeholder={'Car Brand'}
          containerStyle={styles.brandContainerDropdown}
          items={[{ label: 'test', value: 'test' }]}
          onChange={setBrand}
        />
        <Dropdown
          value={model}
          disabled={!brand}
          placeholder={'Car Model'}
          containerStyle={styles.brandContainerDropdown}
          items={[{ label: 'test', value: 'test' }]}
          onChange={setModel}
        />
      </View>
      <View style={styles.priceRangeContainer}>
        <Text style={styles.priceRangeText}>{'Price range per hour'}</Text>
        <RangeSlider
          style={{ paddingHorizontal: 30, marginVertical: 35 }}
          range={range}
          step={1}
          minimumRange={0}
          minimumValue={0}
          maximumValue={200}
          crossingAllowed={false}
          thumbSize={10}
          thumbStyle={styles.thumb}
          onValueChange={setRange}
          CustomThumb={Thumb}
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
    backgroundColor: 'rgba(226,227,226,0.66)',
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
});
