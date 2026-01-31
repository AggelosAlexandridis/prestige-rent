import { Dimensions, ImageBackground, Text, View } from 'react-native';
import TextInput from '../components/TextInput';
import { Controller, useForm, useWatch } from 'react-hook-form';
import WidthWrapper from '../components/WidthWrapper';
import Button from '../components/CustomButton';
import { useAppMutation } from '../utils/Api';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import loginImage from '../assets/IMG_4581.jpg';
import { toast } from 'react-hot-toast';
import EStyleSheet from 'react-native-extended-stylesheet';

const { height: screenHeight, width: screenWidth } = Dimensions.get('window');

export default function Register() {
  const navigate = useNavigate();
  const { t } = useTranslation();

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
    <ImageBackground source={loginImage} style={styles.background} resizeMode="cover">
      <View style={styles.overlay}>
        <WidthWrapper width={500}>
          <View style={styles.container}>
            <Text style={styles.header}>{t('register_header')}</Text>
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
                    label={t('password_label')}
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
                    label={t('retype_password_label')}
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
              <Button text={t('submit_button')} onPress={handleSubmit(onSubmit, onError)} />
              <Text style={styles.footerText} onPress={() => navigate('/login')}>
                {t('already_have_account')}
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
