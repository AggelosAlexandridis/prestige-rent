import { FlatList, Image, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import EStyleSheet from 'react-native-extended-stylesheet';
import Config from '../utils/Config';
import AddIcon from '../assets/plus.svg';
import { queryClient, useAppMutation, useAppQuery } from '../utils/Api';
import { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import Popup from '../components/popups/Popup';
import { toast } from 'react-hot-toast';
import DeleteIcon from '../assets/trash.svg';
import DeleteConfirmationPopup from '../components/popups/DeleteConfirmationPopup';
import { useTranslation } from 'react-i18next';

interface CardType {
  id: number;
  card_holder_name: string;
  cvv: string;
  card_number: string;
  expiry_month: number;
  expiry_year: number;
  last_four_digits: string;
  is_default: boolean;
  billing_address?: string | null;
  billing_city?: string | null;
  billing_zip?: string | null;
  billing_country?: string | null;
  deleted: boolean;
  deleted_date?: Date | null;
  user_id?: number | null;
}

export function Card({ item, index }: { item: CardType; index: number }) {
  const [confirmationVisible, setConfirmationVisible] = useState(false);

  const deleteCardMutation = useAppMutation({
    path: `cards/${item?.id}`,
    method: 'delete',
    mutationOptions: {
      enabled: Object.keys(item || {})?.length > 0,
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['cards'] });
        toast.success('Card deleted successfully!');
      },
      onError: (err: any) => {
        toast.error('Network Error');
      },
    },
  });

  return (
    <View style={cardStyles.container} key={index}>
      <View>
        <View style={cardStyles.header}>
          <Text style={cardStyles.name}>{item.card_holder_name}</Text>
          {item.is_default && <Text style={cardStyles.defaultBadge}>Default</Text>}
        </View>
        <Text style={cardStyles.number}>**** **** **** {item.last_four_digits}</Text>
        <Text style={cardStyles.expiry}>
          Expires {item.expiry_month}/{item.expiry_year}
        </Text>
      </View>
      <Pressable style={cardStyles.rightImageWrapper} onPress={() => setConfirmationVisible(true)}>
        <Image source={{ uri: DeleteIcon }} style={cardStyles.rightArrow} />
      </Pressable>
      <DeleteConfirmationPopup
        onClose={() => setConfirmationVisible(!confirmationVisible)}
        isVisible={confirmationVisible}
        onConfirmation={() => {
          deleteCardMutation.mutate({});
          setConfirmationVisible(false);
        }}
      />
    </View>
  );
}

const cardStyles = EStyleSheet.create({
  container: {
    backgroundColor: '#fff',
    borderRadius: 15,
    padding: 20,
    marginBottom: 15,
    width: '100%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 3,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  name: {
    fontWeight: 'bold',
    fontSize: 16,
  },
  defaultBadge: {
    backgroundColor: Config.ACCENT_COLOR,
    color: '#55c62d',
    paddingHorizontal: 10,
    paddingVertical: 2,
    borderRadius: 12,
    fontSize: 12,
    fontWeight: 'bold',
  },
  number: {
    marginTop: 10,
    fontSize: 14,
    letterSpacing: 2,
  },
  expiry: {
    marginTop: 5,
    fontSize: 12,
    color: '#666',
  },
  rightImageWrapper: {
    alignSelf: 'center',
    justifyContent: 'center',
    padding: 10,
  },
  rightArrow: {
    width: 26,
    height: 26,
    resizeMode: 'contain',
  },
});

export default function Cards() {
  const { t } = useTranslation();
  const [editCard, setEditCard] = useState(undefined);

  const cards = useAppQuery({ path: 'cards' });

  const addCardMutation = useAppMutation({
    path: 'cards',
    mutationOptions: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['cards'] });
        setEditCard(undefined);
        reset();
        toast.success('Card added successfully!');
      },
      onError: (err: any) => {
        toast.error('Network Error');
      },
    },
  });

  const editCardMutation = useAppMutation({
    path: `cards/${editCard?.id}`,
    method: 'put',
    mutationOptions: {
      enabled: Object.keys(editCard || {})?.length > 0,
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['cards'] });
        setEditCard(undefined);
        reset();
        toast.success('Card updated successfully!');
      },
      onError: (err: any) => {
        toast.error('Network Error');
      },
    },
  });

  const { control, reset, handleSubmit } = useForm({
    defaultValues: {
      card_holder_name: '',
      card_number: '',
      cvv: '',
      expiry_month: '',
      expiry_year: '',
      billing_address: null,
      billing_city: null,
      billing_zip: null,
      billing_country: null,
      is_default: false,
    },
  });

  const onSave = (data: any) => {
    console.log('DATA', data);
    if (!!editCard) {
      editCardMutation.mutate(data);
    } else {
      addCardMutation.mutate(data);
    }
  };

  useEffect(() => {
    console.log('DAD', editCard);
    reset(editCard);
  }, [editCard]);

  return (
    <>
      <View style={styles.container}>
        <Text style={styles.title}>{t('cards')}</Text>
        <FlatList
          refreshing={cards.isPending}
          style={styles.list}
          contentContainerStyle={styles.contentContainer}
          data={cards.data || []}
          keyExtractor={(item: any) => item.id.toString()}
          renderItem={({ item, index }) => (
            <Pressable
              onPress={() => {
                console.log('ITEM', item);
                setEditCard(item);
              }}
            >
              <Card item={item} index={index} />
            </Pressable>
          )}
        />

        <Pressable aria-label="addButton" style={styles.addButton} onPress={() => setEditCard({})}>
          <Image source={{ uri: AddIcon }} style={styles.addImage} />
        </Pressable>
      </View>
      <Popup
        onClose={() => setEditCard(undefined)}
        isVisible={!!editCard}
        onSave={handleSubmit(onSave)}
        showCancel={true}
        popupContext={
          <View style={modalStyles.modal}>
            <Text style={modalStyles.title}>{editCard ? 'Edit Card' : 'Add New Card'}</Text>
            <ScrollView contentContainerStyle={modalStyles.scroll}>
              <Controller
                control={control}
                rules={{
                  required: 'Card Holder Name is required',
                }}
                name="card_holder_name"
                render={({ field: { onChange, onBlur, value }, fieldState: { error } }) => (
                  <>
                    <TextInput
                      placeholder="Card Holder Name"
                      value={value}
                      onBlur={onBlur}
                      onChangeText={onChange}
                      style={[modalStyles.input, error && modalStyles.inputError]}
                    />
                    {error && <Text style={modalStyles.errorText}>{error.message}</Text>}
                  </>
                )}
              />
              <Controller
                control={control}
                name="card_number"
                rules={{
                  required: 'Card number is required',
                  pattern: { value: /^\d{16}$/, message: 'Card number must be 16 digits' },
                }}
                render={({ field: { onChange, onBlur, value }, fieldState: { error } }) => (
                  <>
                    <TextInput
                      placeholder="Card Number"
                      value={value}
                      onBlur={onBlur}
                      onChangeText={v => onChange(v.replace(/\D/g, '').slice(0, 16))}
                      style={[modalStyles.input, error && modalStyles.inputError]}
                      keyboardType="numeric"
                      maxLength={16}
                    />
                    {error && <Text style={modalStyles.errorText}>{error.message}</Text>}
                  </>
                )}
              />
              <Controller
                control={control}
                name="cvv"
                rules={{
                  required: 'CVV is required',
                  pattern: { value: /^\d{3,4}$/, message: 'CVV must be 3 or 4 digits' },
                }}
                render={({ field: { onChange, onBlur, value }, fieldState: { error } }) => (
                  <>
                    <TextInput
                      placeholder="CVV"
                      value={value}
                      onBlur={onBlur}
                      onChangeText={v => onChange(v.replace(/\D/g, '').slice(0, 4))}
                      style={[modalStyles.input, error && modalStyles.inputError]}
                      keyboardType="numeric"
                      maxLength={4}
                      secureTextEntry
                    />
                    {error && <Text style={modalStyles.errorText}>{error.message}</Text>}
                  </>
                )}
              />
              <Controller
                control={control}
                name="expiry_month"
                rules={{
                  required: 'Expiry month is required',
                  min: { value: 1, message: 'Invalid month' },
                  max: { value: 12, message: 'Invalid month' },
                }}
                render={({ field: { onChange, onBlur, value }, fieldState: { error } }) => (
                  <>
                    <TextInput
                      placeholder="Expiry Month (MM)"
                      value={value}
                      onBlur={onBlur}
                      onChangeText={v => onChange(v.replace(/\D/g, '').slice(0, 2))}
                      style={[modalStyles.input, error && modalStyles.inputError]}
                      keyboardType="numeric"
                      maxLength={2}
                    />
                    {error && <Text style={modalStyles.errorText}>{error.message}</Text>}
                  </>
                )}
              />
              <Controller
                control={control}
                name="expiry_year"
                rules={{
                  required: 'Expiry year is required',
                  min: { value: new Date().getFullYear(), message: 'Card has expired' },
                  max: { value: new Date().getFullYear() + 20, message: 'Invalid year' },
                }}
                render={({ field: { onChange, onBlur, value }, fieldState: { error } }) => (
                  <>
                    <TextInput
                      placeholder="Expiry Year (YYYY)"
                      value={value}
                      onBlur={onBlur}
                      onChangeText={v => onChange(v.replace(/\D/g, '').slice(0, 4))}
                      style={[modalStyles.input, error && modalStyles.inputError]}
                      keyboardType="numeric"
                      maxLength={4}
                    />
                    {error && <Text style={modalStyles.errorText}>{error.message}</Text>}
                  </>
                )}
              />
              <Controller
                control={control}
                name="billing_address"
                render={({ field: { onChange, onBlur, value } }) => (
                  <TextInput
                    placeholder="Billing Address"
                    value={value}
                    onBlur={onBlur}
                    onChangeText={onChange}
                    style={modalStyles.input}
                  />
                )}
              />
              <Controller
                control={control}
                name="billing_city"
                render={({ field: { onChange, onBlur, value } }) => (
                  <TextInput
                    placeholder="Billing City"
                    value={value}
                    onBlur={onBlur}
                    onChangeText={onChange}
                    style={modalStyles.input}
                  />
                )}
              />
              <Controller
                control={control}
                name="billing_zip"
                render={({ field: { onChange, onBlur, value } }) => (
                  <TextInput
                    placeholder="Billing ZIP"
                    value={value}
                    onBlur={onBlur}
                    onChangeText={onChange}
                    style={modalStyles.input}
                  />
                )}
              />
              <Controller
                control={control}
                name="billing_country"
                render={({ field: { onChange, onBlur, value } }) => (
                  <TextInput
                    placeholder="Billing Country"
                    value={value}
                    onBlur={onBlur}
                    onChangeText={onChange}
                    style={modalStyles.input}
                  />
                )}
              />
            </ScrollView>
          </View>
        }
      />
    </>
  );
}

const styles = EStyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    width: 625,
    marginVertical: 40,
    backgroundColor: Config.ACCENT_COLOR,
    borderRadius: 15,
    alignSelf: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 30,
    elevation: 10,
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 20,
    alignSelf: 'flex-start',
  },
  list: {
    width: '100%',
  },
  contentContainer: {
    paddingBottom: 20,
  },
  addButton: {
    position: 'absolute',
    bottom: 40,
    right: 40,
    backgroundColor: Config.PRIMARY_COLOR,
    padding: 10,
    borderRadius: 80,
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0 8px 30px rgba(0,0,0,0.2)',
  },
  addImage: {
    width: 36,
    height: 36,
    resizeMode: 'contain',
    filter: 'brightness(0) invert(1)',
  },
});

const modalStyles = EStyleSheet.create({
  modal: { backgroundColor: '#fff', borderRadius: 20, padding: 20, width: 500, maxHeight: '90%' },
  scroll: { paddingBottom: 20 },
  title: { fontSize: 20, fontWeight: 'bold', marginBottom: 20 },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 10,
    padding: 10,
    marginBottom: 10,
  },
  button: {
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
  },
  buttonText: { color: '#fff', fontWeight: 'bold' },
  inputError: {
    borderColor: 'red',
  },
  errorText: {
    color: 'red',
    fontSize: 12,
    marginBottom: 8,
    marginTop: -6,
  },
});
