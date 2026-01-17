import { StyleSheet, Text, View } from 'react-native';
import TextInput from '../components/TextInput';
import { Controller, useForm } from 'react-hook-form';
import WidthWrapper from '../components/WidthWrapper';
import Button from '../components/CustomButton';
import { useState } from 'react';
import ErrorPopup from '../components/popups/ErrorPopup';
import Api, { useAppMutation } from '../Utils/Api';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

export default function Login() {
  const navigate = useNavigate();
  const { t } = useTranslation();

  const [popupVisible, setPopupVisible] = useState(false);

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
        console.log('Error', error);
        setPopupVisible(true);
      },
    },
  });

  const { reset, control, handleSubmit } = useForm({
    defaultValues: {
      emailOrUsername: '',
      password: '',
    },
  });

  const onError = (data: any) => {
    setPopupVisible(true);
    console.log('ERROR', data);
  };

  return (
    <View>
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
              onPress={handleSubmit(data => loginMut.mutate(data), onError)}
            />
            <Text style={styles.footerText} onPress={() => navigate('/register')}>
              {t('no_account')}
            </Text>
          </View>
        </View>
      </WidthWrapper>

      <ErrorPopup
        onClose={() => setPopupVisible(false)}
        isVisible={popupVisible}
        text={t('error_missing_fields')}
      />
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
  footerText: {
    cursor: 'pointer',
  },
});
