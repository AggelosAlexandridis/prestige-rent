import { StyleSheet, Text, View, ImageBackground, Dimensions } from 'react-native';
import TextInput from '../components/TextInput';
import { Controller, useForm } from 'react-hook-form';
import WidthWrapper from '../components/WidthWrapper';
import Button from '../components/CustomButton';
import { useState } from 'react';
import ErrorPopup from '../components/popups/ErrorPopup';
import Api, { useAppMutation } from '../Utils/Api';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import loginImage from '../assets/IMG_4581.jpg';

const { height: screenHeight, width: screenWidth } = Dimensions.get('window');

export default function Login() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [popupVisible, setPopupVisible] = useState(false);

  const { reset, control, handleSubmit } = useForm({
    defaultValues: {
      emailOrUsername: '',
      password: '',
    },
  });

  const loginMut = useAppMutation({
    path: 'login',
    mutationOptions: {
      onSuccess: (result: any) => {
        localStorage.setItem('token', result?.token);
        Api.defaults.headers.common.Authorization = 'Bearer ' + result?.token;
        reset();
        navigate('/');
      },
      onError: () => setPopupVisible(true),
    },
  });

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
                rules={{ required: true }}
                render={({ field: { onChange, value } }) => (
                  <TextInput
                    label={t('email_label')}
                    style={styles.inputs}
                    onChange={onChange}
                    value={value}
                  />
                )}
              />

              <Controller
                control={control}
                name={'password'}
                rules={{ required: true }}
                render={({ field: { onChange, value } }) => (
                  <TextInput
                    secureTextEntry={true}
                    label={t('password_label')}
                    style={styles.inputs}
                    onChange={onChange}
                    value={value}
                  />
                )}
              />
            </View>

            <View style={styles.buttonWrapper}>
              <Button
                text={t('submit_button')}
                onPress={handleSubmit(
                  data => loginMut.mutate(data),
                  () => setPopupVisible(true)
                )}
              />
              <Text style={styles.footerText} onPress={() => navigate('/register')}>
                {t('no_account')}
              </Text>
            </View>
          </View>
        </WidthWrapper>
      </View>

      <ErrorPopup
        onClose={() => setPopupVisible(false)}
        isVisible={popupVisible}
        text={t('error_missing_fields')}
      />
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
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
    alignItems: 'center',
    paddingVertical: 60,
    backgroundColor: '#fff',
    borderRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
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
