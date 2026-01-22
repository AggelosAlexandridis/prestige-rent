import { StyleSheet, Text, View } from 'react-native';
import TextInput from '../components/TextInput';
import { Controller, useForm } from 'react-hook-form';
import WidthWrapper from '../components/WidthWrapper';
import Button from '../components/CustomButton';
import Api, { useAppMutation } from '../utils/Api';
import { useNavigate } from 'react-router-dom';
import { showMessage } from 'react-native-flash-message';
import CustomCheckbox from '../components/CustomCheckbox';

export default function Login() {
  const navigate = useNavigate();

  const loginMut = useAppMutation({
    path: 'login',
    mutationOptions: {
      onSuccess: (result: any) => {
        console.log(result);
        localStorage.setItem('token', result?.token);
        Api.defaults.headers.common.Authorization = 'Bearer ' + result?.token;
        reset();
        navigate('/');
      },
      onError: (error: any) => {
        showMessage({
          message: 'Error',
          description: 'Network Error',
          type: 'danger',
          duration: 2000,
        });
      },
    },
  });

  const { reset, control, handleSubmit } = useForm({
    defaultValues: {
      emailOrUsername: '',
      password: '',
      rememberMe: false,
    },
  });

  const onSubmit = (data: any) => {
    loginMut.mutate(data);
  };

  const onError = (err: any) => {
    const firstError = Object.values(err)[0] as any;

    if (firstError?.message) {
      showMessage({
        message: 'Error',
        description: `Login failed: ${firstError.message}`,
        type: 'danger',
        duration: 2000,
      });
    }
  };

  return (
    <View>
      <WidthWrapper width={500}>
        <View style={styles.container}>
          <Text style={styles.header}>{'Login'}</Text>
          <View style={styles.inputsWrapper}>
            <Controller
              control={control}
              name={'emailOrUsername'}
              rules={{ required: 'Email or Username is required' }}
              render={({ field: { onChange, value, onBlur } }) => (
                <TextInput
                  label={'Email or Username'}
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
              rules={{ required: 'Password is required' }}
              render={({ field: { onChange, value, onBlur } }) => (
                <TextInput
                  secureTextEntry={true}
                  label={'Password'}
                  style={styles.inputs}
                  onChange={onChange}
                  value={value}
                  onBlur={onBlur}
                />
              )}
            />
            <Controller
              control={control}
              name={'rememberMe'}
              render={({ field: { onChange, value } }) => (
                <View style={styles.checkboxWrapper}>
                  <CustomCheckbox value={value} onChange={onChange} label="Keep me logged in?" />
                </View>
              )}
            />
          </View>
          <View style={styles.buttonWrapper}>
            <Button text={'Submit'} onPress={handleSubmit(onSubmit, onError)} />
            <Text style={styles.footerText} onPress={() => navigate('/register')}>
              {"Don't have an account? Sign up."}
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
  checkboxWrapper: {
    width: 400,
    alignItems: 'center',
  },
  buttonWrapper: {
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 20,
    gap: 10,
  },
  footerText: {},
});
