import { StyleSheet, Text, View } from 'react-native-web';
import TextInput from '../components/TextInput';
import { Controller, useForm } from 'react-hook-form';
import WidthWrapper from '../components/WidthWrapper';
import Button from '../components/CustomButton';
import { useState } from 'react';
import ErrorPopup from '../components/popups/ErrorPopup';
import { useAppMutation } from '../Utils/Api';
import { useNavigate } from 'react-router-dom';

export default function Register() {
  const navigate = useNavigate();

  const [popupVisible, setPopupVisible] = useState(false);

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
          <Text style={styles.header}>{'Register'}</Text>
          <View style={styles.inputsWrapper}>
            <Controller
              control={control}
              name={'email'}
              rules={{ required: 'Email is required' }}
              render={({ field: { onChange, value } }) => (
                <TextInput
                  label={'Email'}
                  style={styles.inputs}
                  onChange={onChange}
                  value={value}
                />
              )}
            />

            <Controller
              control={control}
              name={'username'}
              rules={{ required: 'Username is required' }}
              render={({ field: { onChange, value } }) => (
                <TextInput
                  label={'Username'}
                  style={styles.inputs}
                  onChange={onChange}
                  value={value}
                />
              )}
            />

            <Controller
              control={control}
              name={'password'}
              rules={{ required: 'Email or Username is required' }}
              render={({ field: { onChange, value } }) => (
                <TextInput
                  label={'Password'}
                  style={styles.inputs}
                  onChange={onChange}
                  value={value}
                />
              )}
            />
          </View>
          <View style={styles.buttonWrapper}>
            <Button text={'Submit'} onPress={handleSubmit(regMut.mutate, onError)} />
            <Text style={styles.footerText} onPress={() => navigate('/login')}>
              {'Already have an account? Login.'}
            </Text>
          </View>
        </View>
      </WidthWrapper>

      <ErrorPopup
        onClose={() => setPopupVisible(false)}
        isVisible={popupVisible}
        text={'Missing required fields'}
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
  footerText: {},
});
