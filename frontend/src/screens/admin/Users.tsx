import { FlatList, Image, Pressable, Text, View } from 'react-native';
import { queryClient, useAppMutation, useAppQuery } from '../../utils/Api';
import EStyleSheet from 'react-native-extended-stylesheet';
import Config from '../../utils/Config';
import AccountImage from '../../assets/account.svg';
import AddIcon from '../../assets/plus.svg';
import DeleteIcon from '../../assets/trash.svg';
import { useNavigate } from 'react-router-dom';
import { showMessage } from 'react-native-flash-message';
import useAccount from '../../hooks/Account';
import DeleteConfirmationPopup from '../../components/popups/DeleteConfirmationPopup';
import { useState } from 'react';

function LabeledText({ label, text }: { label: string; text: string }) {
  return (
    !!text.trim() && (
      <View style={labelTextStyle.labelTextContainer}>
        <Text selectable={false} style={labelTextStyle.label}>
          {label + ': '}
        </Text>
        <Text selectable={false} style={labelTextStyle.text}>
          {text}
        </Text>
      </View>
    )
  );
}

const labelTextStyle = EStyleSheet.create({
  labelTextContainer: {
    flexDirection: 'row',
    gap: 5,
    alignItems: 'center',
  },
  label: {
    fontSize: 14,
    color: Config.DISABLE_COLOR,
  },
  text: {
    fontSize: 18,
  },
});

function UserItem({ item, index }: { item: any; index: number }) {
  const navigate = useNavigate();
  const account = useAccount();
  const [confirmationVisible, setConfirmationVisible] = useState(false);

  const canDelete = account.id != item.id;

  const deleteMut = useAppMutation({
    path: `admin/users/${item.id}`,
    method: 'delete',
    mutationOptions: {
      enabled: canDelete,
      onSuccess: result => {
        queryClient.invalidateQueries({ queryKey: ['admin', 'users'] });
        showMessage({
          message: 'Success',
          description: 'User deleted successfully',
          type: 'success',
          duration: 2000,
        });
      },
      onError: error => {
        showMessage({
          message: 'Error',
          description: 'Network Error',
          type: 'danger',
          duration: 2000,
        });
      },
    },
  });

  return (
    <>
      {' '}
      <Pressable
        key={index}
        style={styles.item}
        onPress={() => navigate('/admin/users/' + item.id)}
      >
        <View style={styles.innerItemWrapper}>
          <View style={styles.leftWrapper}>
            <View style={styles.imageWrapper}>
              <Image source={{ uri: item.path || AccountImage }} style={styles.profileImage} />
            </View>
            <View style={styles.labelsWrapper}>
              <LabeledText
                label={'Name'}
                text={`${item?.first_name || ''} ${item?.last_name || ''}`}
              />
              <LabeledText label={'Email'} text={item?.email || ''} />
              <LabeledText label={'Username'} text={item?.username || ''} />
              <LabeledText label={'Role'} text={item?.role || ''} />
            </View>
          </View>
          <View style={styles.rightWrapper}>
            {canDelete && (
              <Pressable
                style={styles.rightImageWrapper}
                onPress={() => setConfirmationVisible(true)}
              >
                <Image source={{ uri: DeleteIcon }} style={styles.rightArrow} />
              </Pressable>
            )}
          </View>
        </View>
      </Pressable>
      <DeleteConfirmationPopup
        onClose={() => setConfirmationVisible(!confirmationVisible)}
        isVisible={confirmationVisible}
        onConfirmation={() => {
          deleteMut.mutate({});
          setConfirmationVisible(false);
        }}
      />
    </>
  );
}

export default function AdminUsers() {
  const navigate = useNavigate();

  const users = useAppQuery({
    path: 'admin/users',
  });

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{'Users'}</Text>
      <FlatList
        refreshing={users.isPending}
        scrollEnabled={true}
        style={styles.list}
        contentContainerStyle={styles.contentContainer}
        data={users?.data || []}
        keyExtractor={item => item.id}
        renderItem={({ item, index }) => <UserItem item={item} index={index} />}
      />
      <Pressable style={styles.addButton} onPress={() => navigate('/admin/users/new')}>
        <Image source={{ uri: AddIcon }} style={styles.addImage} />
      </Pressable>
    </View>
  );
}

const styles = EStyleSheet.create({
  container: { flex: 1, paddingVertical: 20, paddingHorizontal: 40 },
  title: {
    paddingVertical: 8,
    fontSize: 22,
    fontWeight: 500,
  },
  list: {},
  contentContainer: {
    gap: 20,
    padding: 10,
  },
  item: {
    minHeight: 130,
    padding: 15,
    paddingHorizontal: 20,
    backgroundColor: Config.ACCENT_COLOR,
    borderRadius: 10,
  },
  innerItemWrapper: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  leftWrapper: {
    flexDirection: 'row',
    gap: 20,
    alignItems: 'center',
  },
  imageWrapper: {
    width: 82,
    height: 82,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: Config.DISABLE_COLOR,
  },
  profileImage: {
    width: 64,
    height: 64,
    resizeMode: 'contain',
  },
  labelsWrapper: {
    flexDirection: 'column',
    gap: 5,
  },
  rightWrapper: {
    flexDirection: 'column',
    alignSelf: 'center',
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
  addButton: {
    position: 'absolute',
    bottom: 40,
    right: 80,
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
