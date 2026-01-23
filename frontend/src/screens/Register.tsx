import { StyleSheet, Text, View } from 'react-native';
import TextInput from '../components/TextInput';
import { Controller, useForm, useWatch } from 'react-hook-form';
import WidthWrapper from '../components/WidthWrapper';
import Button from '../components/CustomButton';
import { useAppMutation } from '../utils/Api';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';

export default function Register() {
  const navigate = useNavigate();

  const regMut = useAppMutation({
    path: 'register',
    mutationOptions: {
      onSuccess: () => {
        reset();
        navigate('/login');
      },
      onError: (error: any) => {
        toast.error('Network Error');
      },
    },
  });

  const { reset, control, handleSubmit } = useForm({
    defaultValues: {
      email: '',
      username: '',
      password: '',
      password_confirmation: '',
    },
  });

  const password = useWatch({
    control,
    name: 'password',
  });

  const onSubmit = (data: any) => {
    regMut.mutate(data);
  };

  const onError = (err: any) => {
    const firstError = Object.values(err)[0] as any;

    if (firstError?.message) {
      toast.error(`Registration failed: ${firstError.message}`);
    }
  };

  return (
    <View>
      <WidthWrapper width={500}>
        <View style={styles.container}>
          <Text style={styles.header}>{'Register'}</Text>
          <View style={styles.inputsWrapper}>
            <Controller
              control={control}
              name={'email'}
              rules={{ required: 'Email is required' }}
              render={({ field: { onChange, value, onBlur } }) => (
                <TextInput
                  label={'Email'}
                  style={styles.inputs}
                  onChange={onChange}
                  value={value}
                  onBlur={onBlur}
                />
              )}
            />

            <Controller
              control={control}
              name={'username'}
              rules={{
                required: 'Username is required',
              }}
              render={({ field: { onChange, value, onBlur } }) => (
                <TextInput
                  label={'Username'}
                  style={styles.inputs}
                  onChange={onChange}
                  value={value}
                  onBlur={onBlur}
                />
              )}
            />

            <Controller
              control={control}
              name={'password'}
              rules={{
                required: 'Password is required',
                minLength: {
                  value: 6,
                  message: 'Password must be at least 6 characters',
                },
              }}
              render={({ field: { onChange, value, onBlur } }) => (
                <TextInput
                  label={'Password'}
                  secureTextEntry={true}
                  style={styles.inputs}
                  onChange={onChange}
                  value={value}
                  onBlur={onBlur}
                />
              )}
            />

            <Controller
              control={control}
              name={'password_confirmation'}
              rules={{
                required: 'Password is required',
                minLength: {
                  value: 6,
                  message: 'Password must be at least 6 characters',
                },
                validate: value => value === password || "Passwords don't match",
              }}
              render={({ field: { onChange, value, onBlur } }) => (
                <TextInput
                  label={'Retype password'}
                  secureTextEntry={true}
                  style={styles.inputs}
                  onChange={onChange}
                  value={value}
                  onBlur={onBlur}
                />
              )}
            />
          </View>
          <View style={styles.buttonWrapper}>
            <Button text={'Submit'} onPress={handleSubmit(onSubmit, onError)} />
            <Text style={styles.footerText} onPress={() => navigate('/login')}>
              {'Already have an account? Login.'}
            </Text>
          </View>
        </View>
      </WidthWrapper>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'gray',
    gap: 20,
    paddingVertical: 60,
    backgroundColor: 'rgba(255,255,255,0.15)',
    boxShadow: '0 0 20px 5px rgba(0, 0, 0, 0.3)',
  },
  inputs: {
    width: 400,
    borderRadius: 20,
  },
  header: {
    color: '#006fff',
    fontSize: 70,
    fontWeight: 'bold',
    paddingBottom: 80,
  },
  inputsWrapper: {
    flexDirection: 'column',
    gap: 30,
  },
  buttonWrapper: {
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 40,
    gap: 10,
  },
  footerText: {},
});
