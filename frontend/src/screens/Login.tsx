import { Dimensions, ImageBackground, Text, View } from 'react-native';
import TextInput from '../components/TextInput';
import { Controller, useForm } from 'react-hook-form';
import WidthWrapper from '../components/WidthWrapper';
import Button from '../components/CustomButton';
import Api, { useAppMutation } from '../utils/Api';
import { useNavigate } from 'react-router-dom';
import CustomCheckbox from '../components/CustomCheckbox';
import { toast } from 'react-hot-toast';
import { useTranslation } from 'react-i18next';
import loginImage from '../assets/IMG_4581.jpg';
import EStyleSheet from 'react-native-extended-stylesheet';

const { height: screenHeight, width: screenWidth } = Dimensions.get('window');

export default function Login() {
  const navigate = useNavigate();
  const { t } = useTranslation();

  const loginMut = useAppMutation({
    path: 'login',
    mutationOptions: {
      onSuccess: (result: any) => {
        localStorage.setItem('token', result?.token);
        Api.defaults.headers.common.Authorization = 'Bearer ' + result?.token;
        reset();
        navigate('/');
      },
      onError: (error: any) => {
        console.error('Login error:', error);
        toast.error('Network Error');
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
      toast.error(`Login failed: ${firstError.message}`);
    }
  };

  return (
    <ImageBackground source={loginImage} style={styles.background} resizeMode="cover">
      <View style={styles.overlay}>
        <WidthWrapper width={500}>
          <View style={styles.container}>
            <Text style={styles.header}>{t('login_header')}</Text>
            <View style={styles.inputsWrapper}>
              <Controller
                control={control}
                name={'emailOrUsername'}
                rules={{ required: 'Email or Username is required' }}
                render={({ field: { onChange, value, onBlur } }) => (
                  <TextInput
                    label={t('email_label')}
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
                    label={t('password_label')}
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
                    {/*TODO add translation*/}
                    <CustomCheckbox value={value} onChange={onChange} label="Keep me logged in?" />
                  </View>
                )}
              />
            </View>
            <View style={styles.buttonWrapper}>
              <Button text={t('submit_button')} onPress={handleSubmit(onSubmit, onError)} />
              <Text style={styles.footerText} onPress={() => navigate('/register')}>
                {t('no_account')}
              </Text>
            </View>
          </View>
        </WidthWrapper>
      </View>
    </ImageBackground>
  );
}

const styles = EStyleSheet.create({
  background: {
    width: screenWidth,
    height: screenHeight,
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  container: {
    justifyContent: 'space-evenly',
    alignItems: 'center',
    paddingVertical: 60,
    backgroundColor: '#fff',
    borderRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    minHeight: 650,
  },
  header: {
    color: '#006fff',
    fontSize: 60,
    fontWeight: 'bold',
    marginBottom: 40,
  },
  inputsWrapper: {
    gap: 25,
  },
  inputs: {
    width: 400,
    borderRadius: 20,
  },
  checkboxWrapper: {
    width: 400,
    alignItems: 'center',
  },
  buttonWrapper: {
    marginTop: 30,
    alignItems: 'center',
    gap: 15,
  },
  footerText: {
    cursor: 'pointer',
    color: '#333',
    fontWeight: '600',
  },
});
