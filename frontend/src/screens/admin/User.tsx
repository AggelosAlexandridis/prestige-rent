import { Pressable, Text, View } from 'react-native';
import EStyleSheet from 'react-native-extended-stylesheet';
import { useNavigate, useOutletContext, useParams } from 'react-router-dom';
import { queryClient, useAppMutation, useAppQuery } from '../../utils/Api';
import { Controller, useForm } from 'react-hook-form';
import TextInput from '../../components/TextInput';
import { Dropdown } from '../../components/CustomDropdown';
import FileUpload from '../../components/FileUpload';
import Config from '../../utils/Config';
import { useEffect } from 'react';
import useAccount from '../../hooks/Account';
import { showMessage } from 'react-native-flash-message';

type LayoutContext = {
  viewMode: boolean;
  setViewMode: (viewMode: boolean) => void;
  setShowViewMode: (showViewMode: boolean) => void;
};

export default function AdminUser() {
  const { user_id } = useParams();
  const { viewMode, setViewMode, setShowViewMode } = useOutletContext<LayoutContext>();
  const navigate = useNavigate();
  const account = useAccount();

  useEffect(() => {
    setViewMode(user_id !== 'new');
    setShowViewMode(user_id !== 'new');
  }, [user_id]);

  const user = useAppQuery({
    path: `admin/users/${user_id}`,
    queryOptions: {
      enabled: user_id !== 'new',
    },
  });

  const saveUser = useAppMutation({
    path: 'admin/users',
    method: 'post',
    mutationOptions: {
      onSuccess: (data: any) => {
        reset({});
        queryClient.invalidateQueries({ queryKey: ['admin'] });
        showMessage({
          message: 'Success',
          description: 'User created successfully',
          type: 'success',
          duration: 2000,
        });
        navigate(`/admin/users/${data?.data?.id}`);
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

  const updateUser = useAppMutation({
    path: `admin/users/${user_id}`,
    method: 'put',
    mutationOptions: {
      enabled: user_id !== 'new',
      onSuccess: (data: any) => {
        reset({});
        if (account.id === Number(user_id)) {
          queryClient.invalidateQueries({ queryKey: ['account'] });
        }
        queryClient.invalidateQueries({ queryKey: ['admin'] });
        setViewMode(true);
        showMessage({
          message: 'Success',
          description: 'User updated successfully',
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
      role: null,
      first_name: '',
      last_name: '',
      age: null,
      driving_license_id: '',
      path: '',
    },
    values: user?.data || {},
  });

  const onSubmit = (data: any) => {
    if (user_id === 'new') {
      saveUser.mutate(data);
    } else {
      updateUser.mutate(data);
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
          <Controller
            control={control}
            name={'role'}
            render={({ field: { onChange, value, onBlur } }) => (
              <Dropdown
                placeholder={'Role'}
                items={[
                  { label: 'Admin', value: 'admin' },
                  { label: 'Client', value: 'client' },
                ]}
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
