import { Pressable, Text, View } from 'react-native';
import EStyleSheet from 'react-native-extended-stylesheet';
import { useNavigate, useOutletContext, useParams } from 'react-router-dom';
import { queryClient, useAppMutation, useAppQuery } from '../../utils/Api';
import { Controller, useForm } from 'react-hook-form';
import TextInput from '../../components/TextInput';
import { Dropdown } from '../../components/CustomDropdown';
import {
  aspirationChoices,
  categoryChoices,
  colorChoices,
  drivetrainChoices,
  fuelChoices,
  transmissionChoices,
} from '../../utils/DataHelper';
import FileUpload from '../../components/FileUpload';
import Config from '../../utils/Config';
import { useEffect } from 'react';
import { showMessage } from 'react-native-flash-message';

type LayoutContext = {
  viewMode: boolean;
  setViewMode: (viewMode: boolean) => void;
  setShowViewMode: (showViewMode: boolean) => void;
};

export default function AdminCar() {
  const { car_id } = useParams();
  const { viewMode, setViewMode, setShowViewMode } = useOutletContext<LayoutContext>();
  const navigate = useNavigate();

  useEffect(() => {
    setViewMode(car_id !== 'new');
    setShowViewMode(car_id !== 'new');
  }, [car_id]);

  const car = useAppQuery({
    path: `admin/cars/${car_id}`,
    queryOptions: {
      enabled: car_id !== 'new',
    },
  });

  const saveCar = useAppMutation({
    path: 'admin/cars',
    method: 'post',
    mutationOptions: {
      onSuccess: (data: any) => {
        reset({});
        queryClient.invalidateQueries({ queryKey: ['cars'] });
        queryClient.invalidateQueries({ queryKey: ['admin'] });
        console.log(data);
        navigate(`/admin/cars/${data?.data?.id}`);
        showMessage({
          message: 'Success',
          description: 'Car created successfully',
          type: 'success',
          duration: 2000,
        });
      },
      onError: (err: any) => {
        console.error(err);
        showMessage({
          message: 'Error',
          description: 'Network Error',
          type: 'danger',
          duration: 2000,
        });
      },
    },
  });

  const updateCar = useAppMutation({
    path: `admin/cars/${car_id}`,
    method: 'put',
    mutationOptions: {
      enabled: car_id !== 'new',
      onSuccess: (data: any) => {
        reset({});
        queryClient.invalidateQueries({ queryKey: ['cars'] });
        queryClient.invalidateQueries({ queryKey: ['admin', 'cars'] });
        console.log(data);
        setViewMode(true);
        showMessage({
          message: 'Success',
          description: 'Car updated successfully',
          type: 'success',
          duration: 2000,
        });
      },
      onError: (err: any) => {
        console.error(err);
        showMessage({
          message: 'Error',
          description: 'Network Error',
          type: 'danger',
          duration: 2000,
        });
      },
    },
  });

  const { control, reset, handleSubmit } = useForm({
    defaultValues: {
      brand: '',
      model: '',
      year: new Date().getFullYear(),
      horsepower: null,
      aspiration: null,
      displacement: null,
      hourly_price: 0,
      millage: 0,
      color: null,
      categories: null,
      fuel_types: null,
      seats: 5,
      transmission: null,
      drivetrain: null,
      license_plate: '',
      path: '',
    },
    values: car?.data || {},
  });

  const onSubmit = (data: any) => {
    if (car_id === 'new') {
      saveCar.mutate(data);
    } else {
      updateCar.mutate(data);
    }
  };

  const onError = (err: any) => {
    const firstError = Object.values(err)[0] as any;

    if (firstError?.message) {
      showMessage({
        message: 'Error',
        description: `Error: ${firstError.message}`,
        type: 'danger',
        duration: 2000,
      });
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.row}>
        <View style={styles.col}>
          <Controller
            control={control}
            name={'brand'}
            render={({ field: { onChange, value, onBlur } }) => (
              <TextInput
                style={styles.inputs}
                labelStyle={{ color: '#000' }}
                isRequired={false}
                showClear={true}
                label={'Brand'}
                value={value}
                onChange={onChange}
                onBlur={onBlur}
                viewMode={viewMode}
              />
            )}
          />
          <Controller
            control={control}
            name={'model'}
            render={({ field: { onChange, value, onBlur } }) => (
              <TextInput
                style={styles.inputs}
                labelStyle={{ color: '#000' }}
                isRequired={false}
                showClear={true}
                label={'Model'}
                value={value}
                onChange={onChange}
                onBlur={onBlur}
                viewMode={viewMode}
              />
            )}
          />
          <Controller
            control={control}
            name={'year'}
            rules={{
              validate: value => value > 0 || 'Year must be greater than 0',
            }}
            render={({ field: { onChange, value, onBlur } }) => (
              <TextInput
                style={styles.inputs}
                labelStyle={{ color: '#000' }}
                isRequired={false}
                showClear={true}
                label={'Year'}
                value={value}
                onChange={text => {
                  const num = parseInt(text);
                  onChange(isNaN(num) ? null : num);
                }}
                onBlur={onBlur}
                keyboardType={'numeric'}
                viewMode={viewMode}
              />
            )}
          />
          <Controller
            control={control}
            name={'hourly_price'}
            rules={{
              validate: value => value > 0 || 'Hourly price must be greater than 0',
            }}
            render={({ field: { onChange, value, onBlur } }) => (
              <TextInput
                style={styles.inputs}
                labelStyle={{ color: '#000' }}
                isRequired={false}
                showClear={true}
                label={'Hourly Price'}
                value={value}
                onChange={text => {
                  const num = parseInt(text);
                  onChange(isNaN(num) ? null : num);
                }}
                onBlur={onBlur}
                keyboardType={'numeric'}
                viewMode={viewMode}
              />
            )}
          />
          <Controller
            control={control}
            name={'millage'}
            rules={{
              validate: value => value >= 0 || 'Millage must be greater than 0',
            }}
            render={({ field: { onChange, value, onBlur } }) => (
              <TextInput
                style={styles.inputs}
                labelStyle={{ color: '#000' }}
                isRequired={false}
                showClear={true}
                label={'Millage'}
                value={value}
                onChange={text => {
                  const num = parseInt(text);
                  onChange(isNaN(num) ? null : num);
                }}
                onBlur={onBlur}
                keyboardType={'numeric'}
                viewMode={viewMode}
              />
            )}
          />
          <Controller
            control={control}
            name={'horsepower'}
            rules={{
              validate: value => value > 0 || 'Horsepower must be greater than 0',
            }}
            render={({ field: { onChange, value, onBlur } }) => (
              <TextInput
                style={styles.inputs}
                labelStyle={{ color: '#000' }}
                isRequired={false}
                showClear={true}
                label={'Horsepower'}
                value={value}
                onChange={text => {
                  const num = parseInt(text);
                  onChange(isNaN(num) ? null : num);
                }}
                onBlur={onBlur}
                keyboardType={'numeric'}
                viewMode={viewMode}
              />
            )}
          />
          <Controller
            control={control}
            name={'aspiration'}
            render={({ field: { onChange, value, onBlur } }) => (
              <Dropdown
                placeholder={'Aspiration'}
                items={aspirationChoices}
                onChange={onChange}
                value={value}
                viewMode={viewMode}
              />
            )}
          />
          <Controller
            control={control}
            name={'displacement'}
            rules={{
              validate: value => value > 0 || 'Displacement must be greater than 0',
            }}
            render={({ field: { onChange, value, onBlur } }) => (
              <TextInput
                style={styles.inputs}
                labelStyle={{ color: '#000' }}
                isRequired={false}
                showClear={true}
                label={'Displacement (L)'}
                value={value}
                onChange={text => {
                  if (text === '') {
                    onChange(null);
                    return;
                  }
                  if (/^\d*\.?\d*$/.test(text)) {
                    if (text.endsWith('.')) {
                      onChange(text);
                    } else {
                      const num = parseFloat(text);
                      onChange(isNaN(num) ? null : num);
                    }
                  }
                }}
                onBlur={onBlur}
                keyboardType={'decimal-pad'}
                viewMode={viewMode}
              />
            )}
          />
          <Controller
            control={control}
            name={'color'}
            render={({ field: { onChange, value, onBlur } }) => (
              <Dropdown
                placeholder={'Color'}
                items={colorChoices}
                onChange={onChange}
                value={value}
                viewMode={viewMode}
              />
            )}
          />
        </View>
        <View style={styles.col}>
          <Controller
            control={control}
            name={'categories'}
            render={({ field: { onChange, value, onBlur } }) => (
              <Dropdown
                placeholder={'Categories'}
                items={categoryChoices}
                onChange={onChange}
                value={value}
                viewMode={viewMode}
                multiple={true}
                //TODO make it take multiple values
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
                viewMode={viewMode}
                multiple={true}

                //TODO make it take multiple values
              />
            )}
          />
          <Controller
            control={control}
            name={'seats'}
            rules={{
              validate: value => (value >= 0 && value <= 9) || 'Millage must be greater than 0',
            }}
            render={({ field: { onChange, value, onBlur } }) => (
              <TextInput
                style={styles.inputs}
                labelStyle={{ color: '#000' }}
                isRequired={false}
                showClear={true}
                label={'Seats'}
                value={value}
                onChange={text => {
                  const num = parseInt(text);
                  onChange(isNaN(num) ? null : num);
                }}
                onBlur={onBlur}
                keyboardType={'numeric'}
                viewMode={viewMode}
              />
            )}
          />
          <Controller
            control={control}
            name={'transmission'}
            render={({ field: { onChange, value, onBlur } }) => (
              <Dropdown
                placeholder={'Transmission'}
                items={transmissionChoices}
                onChange={onChange}
                value={value}
                viewMode={viewMode}
              />
            )}
          />
          <Controller
            control={control}
            name={'drivetrain'}
            render={({ field: { onChange, value, onBlur } }) => (
              <Dropdown
                placeholder={'Drivetrain'}
                items={drivetrainChoices}
                onChange={onChange}
                value={value}
                viewMode={viewMode}
              />
            )}
          />
          <Controller
            control={control}
            name={'license_plate'}
            render={({ field: { onChange, value, onBlur } }) => (
              <TextInput
                style={styles.inputs}
                labelStyle={{ color: '#000' }}
                isRequired={false}
                showClear={true}
                label={'License Plate'}
                value={value}
                onChange={onChange}
                onBlur={onBlur}
                viewMode={viewMode}
              />
            )}
          />
          <Controller
            control={control}
            name={'path'}
            render={({ field: { onChange, value } }) => (
              <FileUpload
                path={'upload/cars'}
                value={value}
                onChange={onChange}
                label="Upload Car Image"
                accept="image/*"
                maxSize={5}
                viewMode={viewMode}
              />
            )}
          />
        </View>
      </View>
      {!viewMode && (
        <View style={styles.buttonWrapper}>
          <Pressable style={styles.button} onPress={handleSubmit(onSubmit, onError)}>
            <Text style={styles.buttonText}>{'Save'}</Text>
          </Pressable>
        </View>
      )}
    </View>
  );
}

const styles = EStyleSheet.create({
  container: { flex: 1, padding: 20, justifyContent: 'space-between' },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-evenly',
  },
  col: {
    flex: 1,
    flexDirection: 'column',
    maxWidth: '48%',
    gap: 20,
  },
  inputs: {},
  buttonWrapper: {
    alignSelf: 'center',
    alignItems: 'center',
  },
  button: {
    justifyContent: 'center',
    alignItems: 'center',
    width: 250,
    height: 50,
    backgroundColor: Config.PRIMARY_COLOR,
    borderRadius: 15,
    marginBottom: 40,
  },
  buttonText: {
    fontSize: 22,
    fontWeight: 'bold',
    color: 'white',
  },
});
