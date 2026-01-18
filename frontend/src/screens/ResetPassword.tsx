import { queryClient, useAppMutation } from '../utils/Api';
import { showMessage } from 'react-native-flash-message';
import { Controller, useForm, useWatch } from 'react-hook-form';
import EStyleSheet from 'react-native-extended-stylesheet';
import { Pressable, Text, View } from 'react-native';
import TextInput from '../components/TextInput';
import Config from '../utils/Config';
import useLogout from '../hooks/Logout';

export default function ResetPassword() {
  const logout = useLogout();

  const updatePassword = useAppMutation({
    path: `account/password-reset`,
    method: 'put',
    mutationOptions: {
      onSuccess: (data: any) => {
        reset({});
        queryClient.invalidateQueries({ queryKey: ['account'] });
        showMessage({
          message: 'Success',
          description: 'Password updated successfully',
          type: 'success',
          duration: 2000,
        });
        logout();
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
      current_password: '',
      new_password: '',
      repeat_password: '',
    },
    values: {},
  });

  const password = useWatch({
    control,
    name: 'new_password',
  });

  const onSubmit = (data: any) => {
    updatePassword.mutate(data);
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
      <View style={styles.wrapper}>
        <Controller
          control={control}
          name={'current_password'}
          rules={{
            required: 'Old password is required',
            minLength: {
              value: 6,
              message: 'Old password must be at least 6 characters',
            },
          }}
          render={({ field: { onChange, value, onBlur } }) => (
            <TextInput
              style={styles.inputs}
              secureTextEntry={true}
              labelStyle={{ color: '#000' }}
              isRequired={true}
              showClear={true}
              label={'Old Password'}
              value={value}
              onChange={onChange}
              onBlur={onBlur}
              viewMode={false}
            />
          )}
        />
        <Controller
          control={control}
          name={'new_password'}
          rules={{
            required: "New password can't be empty",
            minLength: {
              value: 6,
              message: 'New password must be at least 6 characters',
            },
          }}
          render={({ field: { onChange, value, onBlur } }) => (
            <TextInput
              style={styles.inputs}
              labelStyle={{ color: '#000' }}
              secureTextEntry={true}
              isRequired={true}
              showClear={true}
              label={'New Password'}
              value={value}
              onChange={onChange}
              onBlur={onBlur}
              viewMode={false}
            />
          )}
        />
        <Controller
          control={control}
          name={'repeat_password'}
          rules={{
            required: 'Repeat password is required',
            minLength: {
              value: 6,
              message: 'Repeated password must be at least 6 characters',
            },
            validate: value => value === password || "Passwords don't match",
          }}
          render={({ field: { onChange, value, onBlur } }) => (
            <TextInput
              style={styles.inputs}
              labelStyle={{ color: '#000' }}
              secureTextEntry={true}
              isRequired={true}
              showClear={true}
              label={'Repeat Password'}
              value={value}
              onChange={onChange}
              onBlur={onBlur}
              viewMode={false}
            />
          )}
        />
      </View>
      <View style={styles.buttonWrapper}>
        <Pressable style={styles.button} onPress={handleSubmit(onSubmit, onError)}>
          <Text style={styles.buttonText}>{'Save'}</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = EStyleSheet.create({
  container: { flex: 1, padding: 20, justifyContent: 'center', gap: 40 },
  wrapper: {
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 20,
  },
  inputs: {
    width: 350,
  },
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
