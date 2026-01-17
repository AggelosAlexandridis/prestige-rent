import { StyleSheet, Text, View } from 'react-native';
import TextInput from '../components/TextInput';
import { Controller, useForm, useWatch } from 'react-hook-form';
import WidthWrapper from '../components/WidthWrapper';
import Button from '../components/CustomButton';
import { useState } from 'react';
import ErrorPopup from '../components/popups/ErrorPopup';
import { useAppMutation } from '../Utils/Api';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

export default function Register() {
  const navigate = useNavigate();
  const { t } = useTranslation();

  const [popupVisible, setPopupVisible] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const regMut = useAppMutation({
    path: 'register',
    mutationOptions: {
      onSuccess: () => {
        reset();
        navigate('/login');
      },
      onError: (error: any) => {
        console.log('Error', error);
        setPopupVisible(true);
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

  const onError = (err: any) => {
    const firstError = Object.values(err)[0] as any;

    if (firstError?.message) {
      setErrorMessage(firstError.message);
      console.log('ERROR MESSAGE:', firstError.message);
    }

    setPopupVisible(true);
  };

  return (
    <View>
      <WidthWrapper width={500}>
        <View style={styles.container}>
          <Text style={styles.header}>{t('register_header')}</Text>
          <View style={styles.inputsWrapper}>
            <Controller
              control={control}
              name={'email'}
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
              name={'username'}
              rules={{ required: true }}
              render={({ field: { onChange, value } }) => (
                <TextInput
                  label={t('username_label')}
                  style={styles.inputs}
                  onChange={onChange}
                  value={value}
                />
              )}
            />

            <Controller
              control={control}
              name={'password'}
              rules={{ required: true, minLength: 6 }}
              render={({ field: { onChange, value } }) => (
                <TextInput
                  label={t('password_label')}
                  secureTextEntry={true}
                  style={styles.inputs}
                  onChange={onChange}
                  value={value}
                />
              )}
            />

            <Controller
              control={control}
              name={'password_confirmation'}
              rules={{
                required: true,
                minLength: 6,
                validate: value => value === password,
              }}
              render={({ field: { onChange, value } }) => (
                <TextInput
                  label={t('retype_password_label')}
                  secureTextEntry={true}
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
              onPress={handleSubmit(data => regMut.mutate(data), onError)}
            />
            <Text style={styles.footerText} onPress={() => navigate('/login')}>
              {t('already_have_account')}
            </Text>
          </View>
        </View>
      </WidthWrapper>

      <ErrorPopup
        onClose={() => setPopupVisible(false)}
        isVisible={popupVisible}
        text={errorMessage}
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
