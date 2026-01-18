import { Pressable, Text, View } from 'react-native';
import EStyleSheet from 'react-native-extended-stylesheet';
import { useOutletContext } from 'react-router-dom';
import { useEffect } from 'react';
import { queryClient, useAppMutation, useAppQuery } from '../utils/Api';
import { Controller, useForm } from 'react-hook-form';
import TextInput from '../components/TextInput';
import FileUpload from '../components/FileUpload';
import Config from '../utils/Config';
import { showMessage } from 'react-native-flash-message';

type LayoutContext = {
  viewMode: boolean;
  setViewMode: (viewMode: boolean) => void;
};

export default function Profile() {
  const { viewMode, setViewMode } = useOutletContext<LayoutContext>();

  useEffect(() => {
    setViewMode(true);
  }, []);

  const user = useAppQuery({
    path: `account`,
  });

  const updateUser = useAppMutation({
    path: `account`,
    method: 'put',
    mutationOptions: {
      onSuccess: (data: any) => {
        reset({});
        queryClient.invalidateQueries({ queryKey: ['account'] });
        setViewMode(true);
        showMessage({
          message: 'Success',
          description: 'Account information updated successfully',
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
      username: '',
      email: '',
      first_name: '',
      last_name: '',
      age: null,
      driving_license_id: '',
      path: '',
    },
    values: user?.data || {},
  });

  const onSubmit = (data: any) => {
    updateUser.mutate(data);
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
            name={'path'}
            render={({ field: { onChange, value } }) => (
              <FileUpload
                path={'upload/pfp'}
                value={value}
                onChange={onChange}
                label="Upload Profile Image"
                accept="image/*"
                maxSize={5}
                viewMode={viewMode}
              />
            )}
          />
          <Controller
            control={control}
            name={'username'}
            rules={{ required: 'Username is required' }}
            render={({ field: { onChange, value, onBlur } }) => (
              <TextInput
                style={styles.inputs}
                labelStyle={{ color: '#000' }}
                isRequired={true}
                showClear={true}
                label={'Username'}
                value={value}
                onChange={onChange}
                onBlur={onBlur}
                viewMode={viewMode}
              />
            )}
          />
          <Controller
            control={control}
            name={'email'}
            rules={{
              required: 'Email is required',
              pattern: {
                value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                message: 'Invalid email address',
              },
            }}
            render={({ field: { onChange, value, onBlur } }) => (
              <TextInput
                style={styles.inputs}
                labelStyle={{ color: '#000' }}
                isRequired={true}
                showClear={true}
                label={'Email'}
                value={value}
                onChange={onChange}
                onBlur={onBlur}
                viewMode={viewMode}
              />
            )}
          />
          <Controller
            control={control}
            name={'first_name'}
            render={({ field: { onChange, value, onBlur } }) => (
              <TextInput
                style={styles.inputs}
                labelStyle={{ color: '#000' }}
                isRequired={false}
                showClear={true}
                label={'First Name'}
                value={value}
                onChange={onChange}
                onBlur={onBlur}
                viewMode={viewMode}
              />
            )}
          />
          <Controller
            control={control}
            name={'last_name'}
            render={({ field: { onChange, value, onBlur } }) => (
              <TextInput
                style={styles.inputs}
                labelStyle={{ color: '#000' }}
                isRequired={false}
                showClear={true}
                label={'Last Name'}
                value={value}
                onChange={onChange}
                onBlur={onBlur}
                viewMode={viewMode}
              />
            )}
          />
          <Controller
            control={control}
            name={'age'}
            rules={{
              validate: value => value >= 21 || 'You must be at lease 21',
            }}
            render={({ field: { onChange, value, onBlur } }) => (
              <TextInput
                style={styles.inputs}
                labelStyle={{ color: '#000' }}
                isRequired={true}
                showClear={true}
                label={'Age'}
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

          {/*TODO add license validation*/}
          <Controller
            control={control}
            name={'driving_license_id'}
            render={({ field: { onChange, value, onBlur } }) => (
              <TextInput
                style={styles.inputs}
                labelStyle={{ color: '#000' }}
                isRequired={false}
                showClear={true}
                label={'License ID'}
                value={value}
                onChange={onChange}
                onBlur={onBlur}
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
